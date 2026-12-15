import type { BriefingCandidate, ReadSource } from './briefing-evidence.ts';

// Keep source credibility as a tie breaker. A press office may also publish
// ceremonial news, and an outlet may be reporting a real change in eligibility.
type Item = BriefingCandidate | ReadSource;
const compact = (value: string) => value.normalize('NFKC').replace(/[\s·ㆍ‧]/gu, '');
const policy = /법률안|입법예고|시행령|시행규칙|(?:법|조례)(?:개정|제정|시행)|예산(?:안|편성|확정|증액|삭감|반영)|추가경정|추경|지원(?:대상|연령|금액|한도|기준|체계)(?:을|를|이|가)?(?:변경|확대|개편|완화|인상|축소|폐지)|신청자격(?:변경|확대|완화)|기본계획|종합대책|제도개선/u;
const findings = /실태조사|추적조사|조사결과|성과평가|효과분석|성과분석|연구결과|정책연구|연구보고서|패널조사/u;
const expansion = /(?:전국|시도|시군구).{0,14}(?:확대|확충|전면시행)|(?:예산|지원규모).{0,16}(?:확정|증액|삭감|편성)/u;
const outcomes = /(?:취창업률|취업률|복귀율|재참여율|중도탈락률|유지율|수료율).{0,10}\d+(?:\.\d+)?%/u;
const access = /참여자모집|참가자모집|대상자모집|장학생(?:을)?(?:모집|공모)|신청(?:기간|대상|방법|자격|접수|기한|시작)|접수(?:기간|시작|마감)|지원대상확대|시범사업|지원사업(?:을)?(?:신설|시행|개시)|신규사업|상담창구개설/u;
const ceremony = /기탁|기부(?:금|식|했다|하다|에나서)|후원금|성금|전달식|(?:만원|억원|천원|물품)(?:상당)?(?:을|를)?(?:기부|쾌척|후원)|(?:장학금|물품|후원품|기금|지원금).{0,24}(?:전달|기부|쾌척)|(?:업무|지원|협력)협약|협약(?:식|을?체결)|mou체결|기념식|표창|수상(?:했다|식|자|$)|발대식|(?:행사|캠페인|바자회|기념식|간담회|포럼|토론회|세미나)(?:를)?(?:개최|성료|진행)|사진뉴스/iu;
const sustained = /(?:매월|매년|매달|정기적으로|분기별|[1-9]\d*(?:개월|년)간).{0,32}(?:장학금|생활비|주거비|교육비|취업지원|상담|멘토링|사례관리|지급)|(?:사례관리|멘토링|취업상담|주거지원).{0,18}(?:연계해|연계하여|연계한|통합운영)|(?:지원|연계|상담|통합)프로그램(?:을)?(?:신설|운영|도입)|(?:재원|기금)(?:을)?(?:공동조성|공동출연)/u;

export function briefingPriority(item: Item) {
  const title = compact(item.title.replace(/\s+-\s+[^-]+$/u, ''));
  const body = 'evidence_text' in item ? compact(item.evidence_text) : '';
  const lead = title + ' ' + body.slice(0, 450);
  const promotional = ceremony.test(title) || ceremony.test(body.slice(0, 140))
    || /(?:지원사업|지원|돕기|청년)(?:에|을|를)?(?:후원|기부)$|성과공유회|후원식/u.test(title);
  const change = policy.test(lead) || expansion.test(lead);
  const exception = change || findings.test(lead) || outcomes.test(lead) || access.test(title + ' ' + body)
    || sustained.test(title + ' ' + body);
  if (promotional && !exception) return { rank: 0, label: '단순 홍보' };
  if (change) return { rank: 5, label: '정책 동향' };
  if (outcomes.test(lead)) return { rank: 4, label: '사업 성과' };
  if (findings.test(lead) || item.tier === 'research') return { rank: 4, label: '조사·연구' };
  if (access.test(lead) || /모집|공모|신청|접수|사업시행|전국확대/u.test(title)) return { rank: 3, label: '사업 안내' };
  if (sustained.test(lead) || /지원|상담|연계|회복|운영|발굴|자립/u.test(title)) return { rank: 2, label: '현장 사례' };
  return { rank: 1, label: '관련 동향' };
}

export function compareBriefingItems(a: Item, b: Item) {
  const trust = { official: 3, research: 2, news: 1 };
  return briefingPriority(b).rank - briefingPriority(a).rank
    || trust[b.tier] - trust[a.tier]
    || (Date.parse(b.published_at ?? '') || 0) - (Date.parse(a.published_at ?? '') || 0);
}
