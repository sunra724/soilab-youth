import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { buildEmailHtml, buildEmailText } from '../src/lib/emailTemplate.ts';
import { SUPPORT_RESOURCES } from '../src/config/supportResources.js';

const article = {
  title: '청년의 일상과 회복을 위한 공간',
  url: 'https://example.org/news?a=1&n=2',
  publishedAt: '2026-12-14T15:30:00Z',
  source: '지역신문',
  category: '고립·은둔청년',
};
const issueLabel = '2026년 12월 16일';

test('제호가 차단되어도 날짜와 분류별 건수, 원제목 및 원문 링크를 유지한다', () => {
  const items = [
    article,
    { ...article, category: '경계선지능청년', title: '두 번째 주제' },
    { ...article, category: '고립은둔', title: '같은 주제' },
  ];
  const html = buildEmailHtml({ issueLabel, items });
  const $ = load(html);
  assert.equal($('h1 img').attr('alt'), '다시봄 뉴스클리핑');
  $('img').remove();
  assert.match($('body').text(), /2026년 12월 16일 수요일 · 기사 3건/u);
  assert.match($('h2').eq(0).text(), /고립·은둔 청년\s+2건/u);
  assert.match($('h2').eq(1).text(), /경계선지능 청년\s+1건/u);
  assert.deepEqual($('h3 a').map((_, a) => $(a).text()).get(), [article.title, '같은 주제', '두 번째 주제']);
  assert.equal($('h3 a').first().attr('href'), article.url);
  assert.match($('body').text(), /지역신문 · 12월 15일/u);
  assert.doesNotMatch(html, /@font-face|<script|<svg|data:image|오늘은 기사/u);
  assert.ok(Buffer.byteLength(html) < 100 * 1024);
});

test('뉴스레터 이미지는 배포 폴더의 고해상도 PNG를 가리킨다', () => {
  const $ = load(buildEmailHtml({ issueLabel, items: [article] }));
  assert.equal($('img').length, 2);
  for (const img of $('img')) {
    const src = new URL($(img).attr('src'));
    assert.equal(src.origin, 'https://www.soilab-youth.kr');
    assert.match(src.pathname, /^\/newsletter\/dasibom-[a-z]+-v\d+\.png$/);
    const png = readFileSync(new URL('../public' + src.pathname, import.meta.url));
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16), 3 * Number($(img).attr('width')));
  }
});

test('연도를 넘긴 보도일, 지난 기획, 상담 안내와 수신거부 경로를 보존한다', () => {
  const params = { issueLabel: '2027년 1월 2일', items: [{...article, publishedAt:'2026-12-22', pastFeature:true}],
    unsubscribeUrl: 'https://example.org/out?id=7&sig=abc' };
  const $ = load(buildEmailHtml(params));
  assert.match($('body').text(), /2026년 12월 22일/u);
  assert.match($('body').text(), /지난 기획/u);
  assert.equal($('a:contains("뉴스레터 수신거부")').attr('href'), params.unsubscribeUrl);
  const { institutionSearch } = SUPPORT_RESOURCES;
  assert.equal($('a:contains("정신건강복지센터 찾기")').attr('href'), institutionSearch.href);
  assert.ok(!$('body').text().includes(institutionSearch.href));
  assert.ok(buildEmailText(params).includes(institutionSearch.href));
  assert.ok(buildEmailText(params).includes(article.url));
});

test('HTML 특수문자를 이스케이프하고 잘못된 주소를 클릭 링크로 만들지 않는다', () => {
  const title = '<img src=x onerror=alert(1)> & "기사"';
  const html = buildEmailHtml({ issueLabel:'<미리보기>', items: [{ ...article, title,
    category: '<script>', url:'javascript:alert(1)' }], unsubscribeUrl:'data:text/plain,invalid' });
  const $ = load(html);
  assert.equal($('h3').text(), title);
  assert.equal($('h3 a, script, [onerror]').length, 0);
  assert.doesNotMatch(html, /javascript:|data:text/u);
  assert.match($('body').text(), /답장으로 알려주세요/u);
});
