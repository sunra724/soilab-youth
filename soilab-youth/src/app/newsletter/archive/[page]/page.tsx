import { notFound, permanentRedirect } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { pageMetadata } from '@/lib/metadata';
import { getNewsletterList } from '@/lib/notion';
import NewsletterArchive, { archivePath, isNewsClipping, PAGE_SIZE } from '../../NewsletterArchive';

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

export async function generateMetadata({ params }: Props) {
  const page = pageNumber((await params).page);
  return pageMetadata({
    path: archivePath(page),
    title: `다시봄 뉴스클리핑 · ${page}페이지`,
    description: '고립·은둔 청년과 회복 지원 현장을 다룬 지난 뉴스클리핑을 발행일 순으로 확인하세요.',
    image: '/newsletter/opengraph-image',
  });
}

export default async function NewsletterArchivePage({ params }: Props) {
  const page = pageNumber((await params).page);
  const items = (await getNewsletterList()).filter(isNewsClipping);
  if (page > Math.ceil(items.length / PAGE_SIZE)) notFound();

  return (
    <>
      <Header />
      <main id="clippings" className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">다시봄 뉴스클리핑 · {page}페이지</h1>
        <NewsletterArchive items={items} page={page} />
      </main>
      <Footer newsletterContact />
    </>
  );
}
