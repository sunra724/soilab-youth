import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import StatsSection from '@/components/sections/StatsSection';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  path: '/casebook',
  title: '2025 대구 고립·은둔 청년 지원사업 성과 사례집',
  description: '협동조합 소이랩의 2025년 청년 지원사업 성과와 사례집 열람 방법을 안내합니다. 발굴, 등록, 이수와 지역기관 연계 실적을 확인하세요.',
});

export default function CasebookPage() {
  return (
    <>
      <Header />
      <main>
        <section className="mx-auto max-w-4xl break-keep px-5 py-16 sm:py-24">
          <p className="text-sm font-bold text-blue-dark">2025년 대구 고립·은둔 청년 지원사업</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy-dark sm:text-4xl">성과 사례집 열람 안내</h1>
          <p className="mt-6 max-w-2xl leading-8 text-slate-700">지역에서 청년을 만나고 일상 회복과 사회 참여를 지원한 사업입니다. 아래에서 주요 실적을 확인하고, 사례집은 열람 안내 양식을 이용해 주세요.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="https://forms.gle/ADcNkuMBENKfyuEi8" target="_blank" rel="noopener noreferrer" className="rounded-lg bg-navy px-5 py-3 font-bold text-white hover:bg-navy-dark">사례집 열람 양식 열기 ↗</a>
            <Link href="/partnership" className="rounded-lg border border-navy px-5 py-3 font-bold text-navy hover:bg-cream">기관·기업 협력 문의</Link>
          </div>
        </section>
        <StatsSection />
      </main>
      <Footer />
    </>
  );
}
