import { assessNewsPolicy, classifyNewsCategory } from '../config/keywords.ts';
import { isSameNewsStory, newsStoryTokens } from './newsletterDedupe.ts';
import { kstDateKey } from './newsletterBackfillDate.ts';

export const CLIPPING_VERSION = '2026-12-15-public-v1';
export const SEARCH_DAYS = 3;
export const REGULAR_DAYS = 7;
export const FEATURE_DAYS = 14;
export const DAILY_LIMIT = 7;

type Story = { title: string; publishedAt: string; url?: string };
export type ClippingCandidate = Story & {
  id: string;
  source: string;
  url: string;
  category: string;
};

const feature = /심층|기획|탐사|연속보도|연재|특집|르포|인터뷰|[①-⑳]/u;
const timely = /모집|신청|접수|참가자|마감|개최|예고|설명회|특강|토크콘서트|공모/u;

export function clippingAge(story: Story, today: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(story.publishedAt) || kstDateKey(story.publishedAt) !== story.publishedAt) return;
  const days = (Date.parse(today) - Date.parse(story.publishedAt)) / 86_400_000;
  if (!Number.isInteger(days) || days < 0 || days > FEATURE_DAYS) return;
  if (days > REGULAR_DAYS && (!feature.test(story.title) || timely.test(story.title))) return;
  return days;
}

function subjects(title: string) {
  const tokens = newsStoryTokens(title);
  const anchors = new Set(tokens.filter(t => !/가구$/u.test(t) && /(?:재단|지원관|미래센터|지원센터|시청|도청|복지관|구청|공단|시|군|구)$/u.test(t)));
  const numbers: string[] = title.match(/\d[\d,.]*\s*(?:명|곳|개소|가구|만원|억원|%)/gu) ?? [];
  const projects = [...title.matchAll(/[‘“'「]([^‘’“”'「」]{4,32})[’”'」]/gu)].map(match => match[1].replace(/\s/g, ''));
  return { tokens, anchors, numbers, projects };
}

// Keep this additional matching local to public clippings. The internal
// policy briefing shares only the baseline similarity function.
export function sameClippingStory(a: Story, b: Story) {
  if (a.url && a.url === b.url) return true;
  if (Math.abs(Date.parse(a.publishedAt) - Date.parse(b.publishedAt)) > 3 * 86_400_000) return false;
  if (a.title === b.title) return true;
  const region = (title: string) => title.match(/^\[?(서울|부산|인천|대구|대전|울산|광주|세종|제주|강원|전북|전남|경북|경남|경기|충북|충남|[가-힣]{2,4}(?:시|군|구))(?=[\s,·\]]|광역시|특별시|시[\s,])/u)?.[1];
  const left = region(a.title), right = region(b.title);
  if (left && right && left !== right) return false;
  if (isSameNewsStory(a, b)) return true;
  const x = subjects(a.title), y = subjects(b.title);
  const agency = [...x.anchors].some(word => y.anchors.has(word));
  const project = x.projects.some(name => y.projects.includes(name));
  const quantity = x.numbers.some(number => y.numbers.includes(number));
  const overlap = x.tokens.filter(word => !x.anchors.has(word) && word.length >= 3 && y.tokens.includes(word));
  if ((agency && (project || (quantity && overlap.length > 0))) || (project && quantity)) return true;
  // A press release and a shop profile can describe the same initiative
  // without sharing its official name. Require a same-day, topic-specific pair.
  const shops = (s: Story) => /고립\s*가구/u.test(s.title) && /가게|상점/u.test(s.title);
  return a.publishedAt === b.publishedAt && shops(a) && shops(b) &&
    /동행\s*가게/u.test(a.title + b.title) && /동네\s*가게|동행\s*가게/u.test(a.title) &&
    /동네\s*가게|동행\s*가게/u.test(b.title) && (!x.anchors.size || !y.anchors.size || agency);
}

export function selectPublicClippings(
  candidates: ClippingCandidate[], today: string, limit: number, previous: Story[] = [],
  manuallySelected = false,
) {
  const ranked = candidates.flatMap(item => {
    const age = clippingAge(item, today);
    if (age == null || item.category === '검수대기' || !item.source.trim() || !item.url.trim()) return [];
    // Selection plus removal of the review label is an explicit editorial decision.
    // Never use an internal Notion note to justify or describe a public headline.
    const policy = assessNewsPolicy({
      title: item.title, source: item.source, url: item.url, requirePublisher: true,
      allowReviewedSensitive: manuallySelected,
    });
    if (policy.status !== 'accepted' || previous.some(p => sameClippingStory(item, p))) return [];
    const category = classifyNewsCategory(item.title);
    const pastFeature = age > REGULAR_DAYS;
    const local = category === '지역사회 대응';
    const recovery = /회복|자립|경험|당사자|인터뷰|연결|일경험|지원|사회참여|복귀|발굴|동행|상담|실태조사/u.test(item.title);
    const score = (age <= SEARCH_DAYS ? 50 : 0) + (recovery ? 12 : 0) - (local ? 24 : 0) - age;
    const { id, title, source, url, publishedAt } = item;
    return [{ score, local, item: { id, title, source, url, publishedAt, category, pastFeature } }];
  }).sort((a,b) => b.score - a.score || a.item.id.localeCompare(b.item.id));

  const chosen: typeof ranked = [];
  for (const entry of ranked) {
    if (chosen.length >= Math.min(DAILY_LIMIT, limit)) break;
    if (chosen.some(other => (entry.local && other.local) ||
      (entry.item.pastFeature && other.item.pastFeature) ||
      sameClippingStory(entry.item, other.item))) continue;
    chosen.push(entry);
  }
  return chosen.map(entry => entry.item);
}

export type PublicClipping = ReturnType<typeof selectPublicClippings>[number];

export function uniqueMailboxes(addresses: string[]) {
  return [...new Set(addresses.map(s => s.trim().toLowerCase()).filter(Boolean))];
}

export function testMailboxes(configured = '') {
  return uniqueMailboxes(configured.split(',')).filter(email => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/u.test(email));
}
