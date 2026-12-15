import assert from 'node:assert/strict';
import test from 'node:test';
import { briefingPriority, compareBriefingItems } from '../src/lib/research/briefing-priority.ts';
import { enrichBriefingSources, readBriefingSource } from '../src/lib/research/briefing-evidence.ts';
import { composeEvidenceBriefing, editEvidenceSource, parseEvidenceNote } from '../src/lib/research/briefing-editor.ts';
import { telegramEdition } from '../src/lib/research/briefing-telegram.ts';
import { prepareDailyDraft, deliverDaily } from '../src/lib/research/daily.ts';

const now = () => new Date('2026-12-15T00:00:00Z');
function item(id, title, text = title, tier = 'news') {
  return { title, url: 'https://example.org/' + id, publisher: '지역신문', tier, excerpt: (text + '. ').repeat(10),
    reviewed_at: now().toISOString(), publication_year: 2025, feed_kind: 'reviewed_reading',
    checked_at: now().toISOString(), published_at: '2026-12-14T01:00:00Z' };
}
const ceremony = item('gift', '가정 밖 청소년 지원 위해 쉼터에 장학금 100만 원 전달',
  '장학금은 가정 밖 청소년의 학업과 자립 준비에 쓰인다. 쉼터는 생활보호, 의료지원과 심리 상담을 제공한다');
const program = item('model', '자립준비청년 200명 대상 취업·학업 지원 프로그램 운영',
  '자립준비청년 200명에게 취업 준비와 금융교육을 함께 지원했다');
const policy = item('new', '가족돌봄청년 지원 대상 확대와 신청 기준 변경');
const survey = item('survey', '고립·은둔 청년 실태조사 결과 발표');
const source = { ...program, evidence_scope: 'article_body', evidence_text: program.excerpt, retrieved_at: now().toISOString(), feed_kind: 'rss_excerpt' };
function note() {
  return { headline: '자립준비청년 취업 준비와 금융교육을 함께 지원',
    facts: [{ text: '자립준비청년 200명이 지원을 받았다.', quote: '자립준비청년 200명에게 취업 준비와 금융교육을 함께 지원했다.' }],
    change: null, youthMeaning: { text: '첫 급여를 관리하는 방법을 취업 전부터 익힐 기회다.', basedOn: [1] },
    fieldQuestion: { text: '취업상담을 마친 뒤에도 금융상담을 연결할 수 있을까?', basedOn: [1] },
    limitation: '취업 후 상담 기간은 확인되지 않는다.' };
}

test('정책 변화와 조사 결과를 우선하고 단순 기탁·행사·협약은 편집하지 않는다', async () => {
  assert.deepEqual([ceremony, program, survey, policy].sort(compareBriefingItems), [policy, survey, program, ceremony]);
  for (const title of ['고립청년 캠페인 개최', '영케어러 돕기 성금 기탁', '자립준비청년 지원 업무협약 체결']) {
    assert.equal(briefingPriority(item('a', title)).rank, 0);
  }
  const { sources, checks } = await enrichBriefingSources([ceremony, program], { now });
  assert.deepEqual(sources.map(row => row.url), [program.url]);
  assert.equal(checks.find(row => row.url === ceremony.url).reason, 'ceremony_only');
  const ranked = await enrichBriefingSources([program, survey, policy], { now });
  assert.deepEqual(ranked.sources.map(row => row.url), [policy.url, survey.url]);
  assert.equal(briefingPriority(item('nation', '청년미래센터 전국 16개 시도로 확대')).rank, 5);
  assert.equal(briefingPriority(item('rate', '자립준비청년 누적 취·창업률 69%')).rank, 4);
  assert.equal(briefingPriority(item('gift2', '고립 은둔 청년 지원사업 후원')).rank, 0);
});

test('수치 오류를 교정할 때 원문 문장별 숫자를 알려 주고 다시 근거를 검증한다', async () => {
  const article = { ...source, evidence_text: '기관은 청년과 함께 사업을 추진한다.자립준비청년 200명에게 취업 준비와 금융교육을 함께 지원했다.' };
  const calls = [];
  const result = await editEvidenceSource(article, async (_system, data, _limit, step) => {
    calls.push(step);
    if (step === 'review') return { supported: true, unsupportedClaims: [] };
    if (calls.length === 1) return { ...note(), facts: [{ text: '12명이 참여했다.', evidenceId: 1 }] };
    assert.equal(data.validationError, 'unsupported_fact_number');
    assert.deepEqual(data.sentenceNumbers, [{ evidenceId: 2, numbers: ['200'] }]);
    assert.equal(data.previousDraft, undefined);
    return { ...note(), facts: [{ text: '자립준비청년 200명이 지원을 받았다.', evidenceId: 2 }] };
  });
  assert.deepEqual(calls, ['draft', 'draft', 'review']);
  assert.match(result.facts[0].quote, /200명/);
  await assert.rejects(editEvidenceSource(article, async () => ({
    ...note(), facts: [{ text: '자립준비청년 200명이 지원을 받았다.', evidenceId: 1 }],
  })), /unsupported_fact_number/);
});

test('전달 기사에 실제 신청 방법이나 지속 지원 구조가 있으면 본문 확인 후 살린다', async () => {
  for (const detail of ['다음 학기 장학생 모집 신청 기간을 안내했다', '매월 생활비를 지급하고 상담을 연계한다']) {
    const candidate = { ...ceremony, excerpt: ceremony.excerpt + detail };
    assert.equal((await enrichBriefingSources([candidate], { now })).sources.length, 1);
  }
  assert.ok(briefingPriority(item('law', '대구시 가정 밖 청소년 지원 조례 개정')).rank > briefingPriority(program).rank);
});

test('단순 후원 소식만 있으면 AI 호출, 저장, 발송 없이 멈춘다', async () => {
  const calls = [];
  const result = await deliverDaily({ api: 'https://archive.example.org/briefings', ingest: 'fixture' }, {
    now, candidates: [ceremony], draft: prepareDailyDraft, fetcher: async (url, init) => {
      calls.push([new URL(url).hostname, init.method]);
      return Response.json({ briefing: null, titles: [] });
    },
  });
  assert.equal(result.reason, 'no_eligible_sources');
  assert.deepEqual(calls, [['archive.example.org','GET'], ['archive.example.org','GET']]);
});

test('국내 새벽 기사는 한국 발행일을 사용하고 수정 시각과 본문 밖 요소는 제외한다', async () => {
  const read = await readBriefingSource({ ...source, published_at: '2026-12-14T14:45:00Z' }, {
    now, resolveHost: async () => ['8.8.8.8'], fetcher: async () => new Response(
      `<meta property="article:published_time" content="2026-12-15T01:02:49+09:00">
       <meta property="article:modified_time" content="2026-12-16T12:00:00+09:00">
       <title>${source.title}</title><article>글자 크기 설정<div class="viewContentWrap">
       <div class="viewContent">${source.excerpt}</div></div></article>`, { headers: { 'content-type': 'text/html' } }),
  });
  assert.ok(!read.evidence_text.includes('글자 크기'));
  assert.equal(read.published_at, '2026-12-14T16:02:49.000Z');
  const preview = composeEvidenceBriefing('2026-12-15', [{ source: read, note: note() }], 'test');
  assert.match(preview.body_text, /자료 발행 2026-12-15/);
  assert.match(telegramEdition(preview.body_text).text, /본문 확인 · 2026-12-15/);
});

test('금액 모순, 제목 속 잘못된 수치, 막연한 해석과 장문은 교정 대상으로 돌린다', () => {
  const donation = note();
  const fact = '장학금 100만 원을 전달했다.';
  donation.facts = [{ text: fact, quote: fact }];
  donation.limitation = '장학금 전달 규모와 선정 기준은 제공하지 않는다.';
  assert.throws(() => parseEvidenceNote(donation, { ...source, evidence_text: fact }), /known_amount/);
  donation.limitation = '1인당 지급액은 확인되지 않는다.';
  assert.doesNotThrow(() => parseEvidenceNote(donation, { ...source, evidence_text: fact }));
  donation.limitation = '11인당 지급액은 확인되지 않는다.';
  assert.throws(() => parseEvidenceNote(donation, { ...source, evidence_text: fact }), /unsupported_headline/);
  assert.throws(() => parseEvidenceNote({ ...note(), headline: '300명 지원' }, source), /unsupported_headline/);
  assert.throws(() => parseEvidenceNote({ ...note(), limitation: '원문 확인 필요' }, source), /generic_editorial/);
  assert.throws(() => parseEvidenceNote({ ...note(), limitation: '가'.repeat(190) }, source), /briefing_too_long/);
});

test('텔레그램은 검증한 문장과 원문 링크를 유지하고 재검토·일부 확인을 구분한다', async () => {
  const copy = composeEvidenceBriefing('2026-12-15', [
    { source: { ...source, evidence_truncated: true }, note: note() },
    { source: { ...survey, evidence_text: survey.excerpt, evidence_scope: 'reviewed_excerpt', retrieved_at: now().toISOString() }, note: note() },
  ], 'test');
  const view = telegramEdition(copy.body_text);
  assert.match(view.text, /원문 본문 일부 확인/);
  assert.match(view.text, /발행 2025 · 신규 발표 아님/);
  assert.match(view.text, /원문 전문 확인 아님/);
  assert.ok(view.text.includes(note().fieldQuestion.text));
  assert.ok(view.text.includes(note().limitation));
  assert.ok(!view.text.includes('https://'));
  const links = view.entities.filter(e => e.type === 'text_link');
  assert.deepEqual(links.map(link => link.url), [program.url, survey.url]);
  for (const link of links) assert.equal(view.text.slice(link.offset, link.offset + link.length), '원문 보기 ↗');
  assert.deepEqual(telegramEdition('이전 발행본'), { text: '이전 발행본' });
  const messages = [];
  await deliverDaily({ api: 'https://archive.example.org/briefings', chat: '@test', bot: 'mock' }, {
    now, fetcher: async (url, init) => {
      if (new URL(url).hostname === 'api.telegram.org') {
        messages.push(JSON.parse(init.body));
        return Response.json({ ok: true, result: { message_id: 4 } });
      }
      return Response.json({ briefing: { delivery_status: 'pending', body_text: init.method === 'PATCH' ? copy.body_text : 'other' } });
    },
  });
  assert.equal(messages.length, 1);
  assert.deepEqual(messages[0], { chat_id: '@test', ...view, link_preview_options: { is_disabled: true } });
});
