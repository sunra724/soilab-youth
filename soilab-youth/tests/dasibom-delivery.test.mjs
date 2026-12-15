import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { runInNewContext } from 'node:vm';
import * as editorial from '../src/lib/publicClipping.ts';
import * as dates from '../src/lib/newsletterBackfillDate.ts';
import * as templates from '../src/lib/emailTemplate.ts';
import * as schema from '../src/lib/notionSchema.ts';

// Exercise the actual entry point. No real SDK, secrets, network or external writers.
function harness(env = {}) {
  const calls = { emails: [], telegram: [], writes: [], list: 0 };
  const options = { CRON_SECRET: 'mock', NOTION_CANDIDATES_COLLECTION: 'queue',
    NOTION_NEWSLETTER_COLLECTION: 'archive', NEWSLETTER_AUTO_SELECT_COUNT: '5',
    RESEND_API_KEY: 'mock', RESEND_SEGMENT_ID: 'mock', ...env };
  const date = dates.kstDateKey(new Date());
  const results = [{ id:'story', properties: {
    '제목':{ title:[{ plain_text:'고립청년의 일상 회복 이야기' }] },
    '원문링크':{ url:'https://www.hani.co.kr/news/sample' },
    '출처':{ rich_text:[{ plain_text:'한겨레' }] },
    '수집일':{ date:{start:date} }, '카테고리':{select:{name:'고립은둔'}},
    '요약':{rich_text:[{plain_text:'편집자만 볼 수 있는 메모'}]},
  }}];
  const mocks = {
    'next/server': { NextResponse: Response },
    'next/cache': { revalidatePath(){}, revalidateTag(){} },
    'resend': { Resend:class {
      batch = { send:async rows => {
        calls.emails.push(...rows);
        return {data:{data:rows.map((_,i)=>({id:String(i)}))}};
      }};
    }},
    '@notionhq/client': { Client:class {
      dataSources = { query:async q=>({ results:q.data_source_id==='queue' &&
        q.filter.and.some(f=>f.property==='발송선택' && f.checkbox.equals===false) ? results : [] }) };
      pages = { update:async q=>calls.writes.push(q), create:async q=>calls.writes.push(q) };
    }},
    '@/lib/newsletterMailer': { mailerMissingConfig:()=>[], newsletterFrom:()=>'sender@example.org',
      newsletterMailTransport:()=>'resend' },
    '@/lib/newsletterSuppression': { recoverResolvedBounceSuppressions:async()=>[] },
    '@/lib/newsletterToken': { createUnsubscribeUrl:email=>'https://example.org/out/'+email,
      createOneClickUnsubscribeUrl:email=>'https://example.org/one/'+email },
    '@/lib/resendContacts': { listNewsletterRecipients:async()=>{
      calls.list++;
      return [{email:'a@example.org'},{email:'b@example.org'},{email:'A@example.org'}];
    }},
    '@/lib/telegram': { sendTelegramDigest:async q=>{
      calls.telegram.push(q);
      return { skipped:false, messageIds:[1] };
    }},
    '@/lib/publicClipping': editorial, '@/lib/newsletterBackfillDate': dates,
    '@/lib/emailTemplate':templates, '@/lib/notionSchema':schema,
  };
  const file = new URL('../src/app/api/send-newsletter/route.ts', import.meta.url);
  const { outputText } = ts.transpileModule(readFileSync(file,'utf8'),
    { compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022 } });
  const exports = {};
  runInNewContext(outputText, {exports, require:id=>{assert.ok(mocks[id],id);return mocks[id];},
    process:{env:options}, URL, console });
  return {calls, invoke:(query='')=>exports.POST(new Request('https://example.org/dispatch'+query,
    {method:'POST', headers:{authorization:'Bearer mock'}}))};
}

test('테스트 주소가 비어 있으면 구독 명단 조회와 모든 발송을 차단한다', async()=>{
  const {calls,invoke}=harness();
  assert.equal((await invoke('?test=1')).status,400);
  assert.deepEqual(calls,{emails:[],telegram:[],writes:[],list:0});
});

test('지정된 테스트 주소만 쓰고 후보와 공개 아카이브를 바꾸지 않는다', async()=>{
  const {calls,invoke}=harness({NEWSLETTER_TEST_TO:'preview@example.org'});
  assert.equal((await invoke('?test=1')).status,200);
  assert.deepEqual(calls.emails.map(e=>e.to),['preview@example.org']);
  assert.equal(calls.telegram[0].testMode,true);
  assert.equal(calls.list,0);
  assert.equal(calls.writes.length,0);
});

test('구독자별 메일, 수신거부 링크, 공개 저장본, 텔레그램을 모의 발송으로 대조한다', async()=>{
  const {calls,invoke}=harness();
  assert.equal((await invoke()).status,200);
  assert.deepEqual(calls.emails.map(e=>e.to),['a@example.org','b@example.org']);
  for (const email of calls.emails) {
    assert.ok(email.headers['List-Unsubscribe'].includes('/one/'+email.to));
    assert.ok(email.text.includes('/out/'+email.to));
    assert.ok(!email.html.includes(email.to==='a@example.org'?'b@example.org':'a@example.org'));
  }
  assert.equal(calls.telegram.length,1);
  assert.equal(calls.writes.length,2);
  assert.equal(calls.telegram[0].items[0].category,'고립·은둔청년');
  assert.ok(!JSON.stringify(calls).includes('편집자만 볼 수 있는 메모'));
});

test('고정 명단 경로도 받는 사람을 섞지 않고 회신 수신거부 방법을 명시한다', async()=>{
  const {calls,invoke}=harness({RESEND_SEGMENT_ID:'',NEWSLETTER_TO:'a@example.org,b@example.org'});
  assert.equal((await invoke()).status,200);
  assert.deepEqual(calls.emails.map(e=>e.to),['a@example.org','b@example.org']);
  assert.ok(calls.emails.every(email=>email.html.includes('답장으로 알려주세요')));
});
