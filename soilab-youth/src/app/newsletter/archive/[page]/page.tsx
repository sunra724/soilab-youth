import { notFound, permanentRedirect } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { pageMetadata } from '@/lib/metadata';
import { getNewsletterList } from '@/lib/notion';
import NewsletterArchive from '../../NewsletterArchive';
import { archivePath, isNewsClipping, PAGE_SIZE } from '@/lib/newsletter-path';
import { cache } from 'react';

export const revalidate = 600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ page: string }> };

function pageNumber(value: string) {
  if (value === '1') permanentRedirect('/newsletter#clippings');
  const page = Number(value);
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(page)) notFound();
  return page;
}

const readArchive = cache(async (page: number) => {
  const items = (await getNewsletterList()).filter(isNewsClipping);
  const visible = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  if (!visible.length) notFound();
  const dates = [...new Set([visible.at(-1)!.publishedAt, visible[0].publishedAt])].join(' ~ ');
  return { items, dates };
});

export async function generateMetadata({ params }: Props) {
  const page = pageNumber((await params).page);
  const { dates } = await readArchive(page);
  return pageMetadata({
    path: archivePath(page),
    title: `다시봄 뉴스클리핑 · ${page}페이지`,
    description: `${dates}에 발행한 다시봄 뉴스클리핑입니다. 고립·은둔 청년과 회복 지원 현장을 다룬 소식을 날짜별로 확인하세요.`,
    image: '/newsletter/opengraph-image',
  });
}

export default async function NewsletterArchivePage({ params }: Props) {
  const page = pageNumber((await params).page);
  const { items, dates } = await readArchive(page);

  return (
    <>
      <Header />
      <main id="clippings" className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-bold text-gray-900">다시봄 뉴스클리핑 · {page}페이지</h1>
        <p className="mb-6 mt-2 text-sm text-gray-600">{dates}</p>
        <NewsletterArchive items={items} page={page} />
      </main>
      <Footer newsletterContact />
    </>
  );
}
