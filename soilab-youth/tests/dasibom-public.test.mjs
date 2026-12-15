import assert from 'node:assert/strict';
import test from 'node:test';
import { assessNewsPolicy, classifyNewsCategory } from '../src/config/keywords.ts';
import { buildTelegramMessages, resolveTelegramTarget } from '../src/lib/telegram.ts';
import { buildEmailHtml, buildEmailText } from '../src/lib/emailTemplate.ts';
import { kstDateKey } from '../src/lib/newsletterBackfillDate.ts';
import {
  clippingAge, selectPublicClippings, sameClippingStory, testMailboxes, uniqueMailboxes,
} from '../src/lib/publicClipping.ts';

const today = '2026-12-15';
function article(title, id = 'one', publishedAt = today) {
  return {
    title, id, source: '한국일보', category: '고립은둔', publishedAt,
    url: 'https://www.hankookilbo.com/News/Read/' + id,
    summary: '[검수대기] 내부 메모가 노출되면 안 됩니다.',
  };
}
const pick = (...rows) => selectPublicClippings(rows, today, 5);

test('공개 클리핑은 기존 노션 분류와 관계없이 기사 핵심 주제를 구분한다', () => {
  const examples = [
    ['고립·은둔 청년의 사회관계 회복', '고립·은둔청년'],
    ['가족돌봄 청년 일상 지원', '가족돌봄청년'],
    ['영 케어러 자립 돕는 지역 공동체', '가족돌봄청년'],
    ['자립 준비 청년 임대주택 입주', '자립준비청년'],
    ['가정 밖 청소년의 주거 지원', '탈가정·가정 밖 청년'],
    ['구직단념 청년의 취업 준비', '쉬었음·구직단념'],
    ['청년 NEET 고용 실태', '쉬었음·구직단념'],
    ['‘쉬었음’ 청년 일경험', '쉬었음·구직단념'],
    ['경계선 지능 청년들의 자립', '경계선지능청년'],
    ['청년 심리상담 참여자 모집', '마음건강'],
    ['고립가구 돌보는 주민 모임', '지역사회 대응'],
    ['위기청년 전담 지원기관 설치', '지역사회 대응'],
  ];
  for (const [title, expected] of examples) {
    assert.equal(classifyNewsCategory(title), expected);
    assert.equal(pick(article(title))[0]?.category, expected, title);
  }
});

test('청년과 무관한 동음이의어 및 잘못된 출처는 제외한다', () => {
  for (const title of ['청년 니트 가디건 인기','사회적 고립 노인 실태','폭우로 고립된 청년 등산객','일반 청년 채용 박람회']) {
    assert.equal(pick(article(title)).length, 0, title);
  }
  const base = article('자립준비청년의 일상');
  for (const url of ['', 'javascript:bad()', 'https://n.news.naver.com/a', 'https://www.hani.co.kr/news', 'https://foo@example.com']) {
    assert.deepEqual(pick({ ...base, url }), []);
  }
  assert.deepEqual(pick({ ...base, source: '' }), []);
});

test('낙인이나 사생활 노출은 검수 전까지 제외하고 검수 상태를 자동으로 해제하지 않는다', () => {
  const row = article('쓰레기방 속 은둔 청년, 가족의 고백');
  assert.equal(assessNewsPolicy(row).status, 'review');
  assert.equal(assessNewsPolicy(article('눈높이 높아서 취업 안 한다? 쉬었음 청년 실태')).status, 'review');
  assert.deepEqual(pick(row), []);
  assert.deepEqual(selectPublicClippings([{ ...row, category: '검수대기' }], today, 5, [], true), []);
  assert.equal(selectPublicClippings([row], today, 5, [], true).length, 1);
  assert.deepEqual(selectPublicClippings([article('은둔 청년 투신 사건')], today, 5, [], true), []);
});

test('한국 발행일 기준 7일과 기획 14일을 경계로 오래된 소식과 날짜 오류를 거른다', () => {
  assert.equal(kstDateKey('2026-12-14T15:01Z'), today);
  const title = '가족돌봄청년 지원제도';
  for (const date of ['2026-12-07', '2026-12-16', '2026-11-31', '', 'invalid']) {
    assert.equal(clippingAge(article(title, 'q', date), today), undefined);
  }
  assert.equal(clippingAge(article(title,'q','2026-12-08'), today), 7);
  assert.equal(pick(article('[심층] ' + title,'q','2026-12-01'))[0]?.pastFeature, true);
  assert.equal(pick(article('[심층] ' + title,'q','2026-11-30')).length, 0);
  assert.equal(pick(article('[기획] ' + title + ' 신청 마감','q','2026-12-05')).length, 0);
});

test('제목이 다른 같은 사업을 합치고 다른 지역과 별개의 후속 보도는 보존한다', () => {
  const first = article("고립가구 지원 시민참여형 '아름다운 동행가게' 두 배 늘었다", 'x');
  const second = article('수어로 인사하는 식당, 말 걸어주는 카페…고립가구 지키는 동네 가게', 'y');
  assert.ok(sameClippingStory(first, second));
  assert.equal(pick(first, second).length, 1);
  assert.deepEqual(selectPublicClippings([second], today, 7, [first]), []);
  const third = article("수원시 '동행교실' 고립청년의 시작", 'a');
  assert.ok(sameClippingStory(third,article("수원시 '동행교실' 사회 복귀를 돕다", 'b')));
  assert.ok(!sameClippingStory(third,article("시흥시 '동행교실' 고립청년의 시작", 'c')));
  assert.ok(!sameClippingStory(third,article("수원시 '동행교실' 고립청년의 시작", 'd','2026-12-10')));
});

test('공개 선별은 최신 회복 보도를 우선하고 중복과 내부 메모를 제거한다', () => {
  const a = article('자립준비청년 사회참여 지원', 'a');
  const b = article('은둔 청년 취업 통계', 'b','2026-12-09');
  assert.deepEqual(pick(b,a,a).map(x => x.id), ['a','b']);
  assert.deepEqual(selectPublicClippings([a], today, 0), []);
  assert.ok(!('summary' in pick(a)[0]));
});

test('메일과 텔레그램에 출처와 보도일, 지난 기획 표지만 넣고 원제목과 링크를 보존한다', () => {
  const params = { issueLabel: '2026년 12월 15일', items: [{ ...article('[기획] 청년 마음건강을 지키는 이웃','abc','2026-12-02'), pastFeature:true }] };
  const [telegram] = buildTelegramMessages(params);
  assert.match(telegram, /<b>1\. \[지난 기획\]/u);
  assert.match(telegram, /한국일보 · 2026\.12\.02/u);
  const html = buildEmailHtml({ ...params, unsubscribeUrl:'https://example.org/unsubscribe' });
  assert.match(html,/뉴스레터 수신거부/u);
  for (const text of [telegram, html, buildEmailText(params)]) {
    assert.ok(!text.includes('내부 메모'));
    assert.ok(text.includes(params.items[0].title));
    assert.ok(text.includes(params.items[0].url));
    assert.ok(text.includes('지난 기획'));
  }
});

test('테스트 주소를 명시하지 않으면 수신자를 대체하지 않고 연락처 중복을 제거한다', () => {
  assert.deepEqual(testMailboxes(), []);
  assert.deepEqual(testMailboxes('  ,bad'), []);
  assert.deepEqual(testMailboxes('User@example.org, user@example.org'), ['user@example.org']);
  assert.deepEqual(uniqueMailboxes(['A@example.org','a@example.org','']), ['a@example.org']);
  assert.equal(resolveTelegramTarget(true, { TELEGRAM_ENABLED:'true', TELEGRAM_TEST_CHAT_ID:'@same', TELEGRAM_CHAT_ID:'@same' }).enabled,false);
});
