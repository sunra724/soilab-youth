import type { Newsletter } from '@/types/notion';

export const PAGE_SIZE = 20;

export function isNewsClipping(item: Newsletter) {
  return item.title.includes('뉴스클리핑')
    || item.summary.includes('주요 카테고리:')
    || item.summary.includes('주요 뉴스');
}

export function archivePath(page: number) {
  return page === 1 ? '/newsletter' : `/newsletter/archive/${page}`;
}

export function clippingPages(count: number) {
  return Array.from({ length: Math.ceil(count / PAGE_SIZE) }, (_, i) => i + 1);
}

export function newsletterPath(item: Pick<Newsletter, 'id' | 'title' | 'publishedAt'>) {
  const slug = item.title.includes('뉴스클리핑') && item.publishedAt ? item.publishedAt : item.id;
  return `/newsletter/${encodeURIComponent(slug)}`;
}
