import Link from 'next/link';

const questions = [
  {
    question: '대구에서 고립·은둔 청년 지원을 알아보려면 어디에 문의하나요?',
    answer: '대구 지역 담당 기관의 연락처와 현재 공고를 확인해 보세요. 이용을 원하는 프로그램의 대상과 접수 기간을 먼저 물어볼 수 있습니다.',
    href: '/research/support', label: '대구 지원 문의처와 공고 보기',
  },
  {
    question: '가족이 먼저 문의할 수 있나요?',
    answer: '가족이 먼저 상담을 받을 수 있는지, 청년 본인이 따로 신청해야 하는지 담당 기관에 문의해 보세요. 사업마다 절차가 다릅니다.',
    href: '/research/support#first-call', label: '가족 문의 예시 보기',
  },
  {
    question: '청년다다름과 청년 탄탄대로에 지금 참여할 수 있나요?',
    answer: '두 사업 모두 2026년 모집은 마감됐습니다. 다음 모집 일정과 참여 조건은 각 사업 담당자에게 확인해 주세요.',
    href: 'https://bridge.soilab-youth.kr/', label: '사업별 운영 안내와 연락처 보기',
  },
  {
    question: '기관이나 기업이 함께할 수 있는 사업은 무엇인가요?',
    answer: '기관은 청년 소모임과 가족지원 프로그램의 기획·운영을, 기업은 일경험과 사회공헌 활동을 협의할 수 있습니다. 운영 지역과 희망 일정, 필요한 역할을 알려주세요.',
    href: '/partnership', label: '협력 방법과 문의처 보기',
  },
];

export default function HomeQuestions() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <h2 id="faq-title" className="mb-6 text-2xl font-bold tracking-tight text-navy-dark">자주 묻는 질문</h2>
      {questions.map(({ question, answer, href, label }) => (
        <details key={href} className="group border-t border-slate-200 last:border-b">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 font-bold text-slate-900">
            <span className="break-keep">{question}</span><span aria-hidden="true" className="text-xl text-navy group-open:rotate-45">+</span>
          </summary>
          <p className="max-w-2xl break-keep text-sm leading-7 text-slate-600">{answer}</p>
          <Link href={href} className="mb-3 inline-flex min-h-11 items-center text-sm font-bold text-navy hover:underline">{label} →</Link>
        </details>
      ))}
    </section>
  );
}
