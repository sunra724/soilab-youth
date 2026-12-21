import Link from 'next/link';

export default function HeroSection() {
  return (
    <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-gradient-to-br from-[#303d81] via-[#384f95] to-[#176f85] text-white">
      <svg aria-hidden="true" viewBox="0 0 600 520" fill="none" className="pointer-events-none absolute -right-12 bottom-0 -z-10 hidden h-full w-1/2 opacity-80 lg:block">
        <circle cx="370" cy="212" r="111" fill="#d2efee" opacity=".09" />
        <circle cx="370" cy="212" r="83" fill="#d2efee" opacity=".14" />
        <circle cx="370" cy="212" r="49" fill="#ffe2a3" />
        <path d="M0 398 Q140 260 278 318 T620 230 V540 H0" fill="#91dfdf" opacity=".20" />
        <path d="M0 455 Q146 382 286 366 T620 317 V540 H0" fill="#87d6e9" opacity=".24" />
        <path d="M350 316 C190 371 520 343 334 411 S152 477 122 533" stroke="#fef2bb" strokeWidth="3" strokeLinecap="round" />
        <path d="M0 506 Q122 431 250 469 T622 396 V540 H0" fill="#8fd8c0" opacity=".25" />
      </svg>
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 lg:py-24">
        <p className="mb-5 text-sm font-bold tracking-wide text-cyan-100">대구 고립·은둔 청년 지원센터</p>
        <h1 id="home-title" className="break-keep text-[clamp(1.75rem,4vw,3.25rem)] font-bold leading-[1.32] tracking-[-0.045em]">
          청년의 속도로,<br />다시 세상과 연결될 수 있도록
        </h1>
        <p className="mt-5 max-w-lg break-keep text-base leading-7 text-white/90 sm:text-lg">
          협동조합 소이랩이 청년의 일상 회복과 가족 지원을 돕고, 지역에서 함께할 기회를 만듭니다.
        </p>
        <div className="mt-8 grid gap-3 sm:flex">
          <Link href="/research/support" className="inline-flex min-h-14 items-center justify-between gap-5 rounded-xl bg-white px-5 py-3 font-bold text-navy-dark hover:bg-cyan-50">
            청년·가족 지원 안내 <span aria-hidden="true">→</span>
          </Link>
          <Link href="/partnership" className="inline-flex min-h-14 items-center justify-between gap-5 rounded-xl border border-white/80 px-5 py-3 font-bold hover:bg-white/10">
            기관·기업 협력 문의 <span aria-hidden="true">→</span>
          </Link>
        </div>
        <a
          href="https://radar.soilab-youth.kr/library?utm_source=www.soilab-youth.kr&utm_medium=referral&utm_campaign=youth_radar_home&utm_content=center_hero"
          className="mt-5 inline-flex min-h-11 max-w-full items-center gap-2 rounded-md text-sm font-semibold text-cyan-100 underline-offset-4 hover:underline focus-visible:outline-2"
        >
          <span className="break-keep"><strong>청년정책레이더</strong>에서 지역별 지원 정책 찾기</span>
          <span aria-hidden="true">↗</span>
        </a>
        <div className="mt-1 flex flex-wrap gap-x-6 text-sm font-medium underline-offset-4">
          <a href="#programs" className="inline-flex min-h-11 items-center hover:underline">진행 중인 사업 보기</a>
          <Link href="/research" className="inline-flex min-h-11 items-center hover:underline">연구·정책 자료 보기</Link>
          <a href="https://forms.gle/ADcNkuMBENKfyuEi8" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center hover:underline">성과 사례집 보기 ↗</a>
        </div>
      </div>
    </section>
  );
}
