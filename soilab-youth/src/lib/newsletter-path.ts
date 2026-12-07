import type { Newsletter } from '@/types/notion';

export function newsletterPath(item: Pick<Newsletter, 'id' | 'title' | 'publishedAt'>) {
  const slug = item.title.includes('뉴스클리핑') && item.publishedAt ? item.publishedAt : item.id;
  return `/newsletter/${encodeURIComponent(slug)}`;
}
