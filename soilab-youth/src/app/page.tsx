import { SeriesPreview } from '@/components/series/Archive';
import HomeQuestions from '@/components/sections/HomeQuestions';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/sections/HeroSection';
import AboutSection from '@/components/sections/AboutSection';
import ProgramsSection from '@/components/sections/ProgramsSection';
import FamilyLivingLabPreview from '@/components/livinglab/FamilyLivingLabPreview';
import CsrPreviewSection from '@/components/csr/CsrPreviewSection';
import StatsSection from '@/components/sections/StatsSection';
import CardNewsPreviewSection from '@/components/sections/CardNewsPreviewSection';
import NewsletterPreviewSection from '@/components/sections/NewsletterPreviewSection';
import ContactSection from '@/components/sections/ContactSection';
import InstitutionServicesSection from '@/components/sections/InstitutionServicesSection';

import Link from 'next/link';

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <ProgramsSection />
        <HomeQuestions />
        <aside className="mx-auto max-w-5xl px-5 py-6">
          <Link className="block rounded-2xl bg-slate-50 p-6 text-navy-dark hover:underline" href="/research/notes/first-contact-without-pressure">
            <span className="block text-sm font-semibold">연구노트 · 청년과 가족의 첫 문의</span>
            <span className="mt-2 block break-keep text-xl font-bold">고립·은둔 청년 지원, 첫 연락에서 어디까지 물어야 할까요? →</span>
          </Link>
        </aside>
        <InstitutionServicesSection />
        <AboutSection />
        <FamilyLivingLabPreview />
        <CsrPreviewSection />
        <StatsSection />
        <SeriesPreview />
        <CardNewsPreviewSection />
        <NewsletterPreviewSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
