import Link from 'next/link';
import type { Newsletter } from '@/types/notion';
import { archivePath, clippingPages, newsletterPath, PAGE_SIZE } from '@/lib/newsletter-path';
import { formatDate } from '@/lib/utils';


function monthLabel(value: string) {
  const date = new Date(`${value}T00:00:00+09:00`);
  return Number.isNaN(date.getTime())
    ? '발행일 미정'
    : new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: 'long',
      timeZone: 'Asia/Seoul',
    }).format(date);
}

function groupByMonth(items: Newsletter[]) {
  const groups = new Map<string, Newsletter[]>();
  for (const item of items) {
    const key = monthLabel(item.publishedAt);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()];
}

export default function NewsletterArchive({ items, page = 1 }: { items: Newsletter[]; page?: number }) {
  const pages = clippingPages(items.length);
  const totalPages = pages.length;
  const visibleItems = items.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  if (items.length === 0) {
    return (
      <div className="rounded-xl bg-gray-50 px-5 py-8 text-center text-sm text-gray-500">
        기존 자동발송 회차는 새 공개 기준을 충족하지 않아 비공개했습니다.
        기준을 통과해 새로 발송된 회차부터 이곳에 표시됩니다.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-8">
        {groupByMonth(visibleItems).map(([month, monthItems]) => (
          <section key={month}>
            <h3 className="mb-2 text-sm font-bold text-gray-700">{month}</h3>
            <div className="flex flex-col divide-y divide-gray-100 border-t border-gray-100">
              {monthItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 py-5"
                  data-newsletter-item="clipping"
                >
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-[#248DAC] text-xs font-bold text-white">
                    뉴스
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={newsletterPath(item)}
                      className="text-sm font-semibold text-gray-900 hover:text-[#248DAC] hover:underline"
                    >
                      {item.title}
                    </Link>
                    <div className="mt-0.5 text-xs text-gray-400">
                      {formatDate(item.publishedAt)}
                    </div>
                  </div>
                  <Link
                    href={newsletterPath(item)}
                    className="flex-shrink-0 rounded-lg border border-[#248DAC] px-3 py-2 text-xs font-semibold text-[#248DAC] transition-colors"
                  >
                    보기
                  </Link>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {totalPages > 1 && (
        <nav className="mt-7 flex flex-wrap items-center justify-center gap-2" aria-label="뉴스클리핑 페이지">
          {page > 1 && (
            <Link href={`${archivePath(page - 1)}#clippings`} rel="prev" className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700">
              이전
            </Link>
          )}
          {pages.map(n => n === page ? (
            <span key={n} aria-current="page" className="rounded-lg bg-[#196a83] px-3 py-2 text-sm font-semibold text-white">{n}</span>
          ) : (
            <Link key={n} prefetch={false} href={`${archivePath(n)}#clippings`} aria-label={`${n}페이지`}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:underline">
              {n}
            </Link>
          ))}
          {page < totalPages && (
            <Link href={`${archivePath(page + 1)}#clippings`} rel="next" className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700">
              다음
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
