'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Deliberately keep the full archive (including article bodies) out of the browser bundle.
const stories = [
  { match: /statistics|isolation|loneliness|mental-health/, path: '/series/recovery-and-connection/8', title: '외로움에도 격차가 있습니다 — 처음 두드릴 문이 가까이 있다는 것' },
  { match: /employment|jobs?|work|career|independence/, path: '/series/work-and-workplaces/4', title: '‘쉬었음’ 청년 10명 중 8명은 이미 일해 본 청년입니다' },
  { match: /daegu|local|region|community|city|settlement|mobility/, path: '/series/youth-local-ties/7', title: '청년친화도시, 대구에서 청년과 일하는 소이랩이 짚어본 다섯 가지' },
  { match: /family|support|hikikomori|handbook/, path: '/series/recovery-and-connection/9', title: '연락처를 건넨 다음, 청년은 그곳에 가볼 수 있었을까요?' },
  { match: /.*/, path: '/series/recovery-and-connection/5', title: '한 번 쉬어도 다시 올 수 있는 청년 모임' },
];

export default function ReadingNext() {
  const path = usePathname();
  if (path.startsWith('/research/review')) return null;
  const isStory = path.startsWith('/series');
  const related = isStory
    ? /work-and-workplaces|youth-local-ties/.test(path)
      ? { path: '/research/notes', title: '일경험과 지역 정착을 다룬 연구노트 살펴보기' }
      : { path: '/research/statistics', title: '청년의 관계와 고립을 읽는 통계' }
    : stories.find(story => story.match.test(path))!;
  const action = 'inline-flex min-h-11 items-center justify-between gap-2 border-b border-slate-200 py-3 text-sm font-bold text-navy-dark hover:underline underline-offset-4';
  return (
    <aside aria-label="함께 볼 자료와 문의" className="border-t border-slate-200 bg-white text-slate-900">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:px-6 md:grid-cols-[1.2fr_1fr] md:gap-14">
        <div>
          <p className="text-xs font-bold text-blue-dark">{isStory ? '관련 연구 자료' : '함께 읽는 소이랩 연재'}</p>
          <Link href={related.path} className="mt-3 block max-w-md break-keep text-xl font-bold leading-relaxed tracking-tight hover:underline underline-offset-4">
            {related.title} <span aria-hidden="true">→</span>
          </Link>
          <Link href={isStory ? '/research' : '/series'} className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-navy hover:underline">
            {isStory ? '정책·연구 전체 보기' : '다른 연재 보기'}
          </Link>
        </div>
        <nav aria-label="문의와 구독" className="flex flex-col">
          {path !== '/research/support' && <Link className={action} href="/research/support">청년·가족 지원 문의처 <span aria-hidden="true">→</span></Link>}
          <Link className={action} href="/partnership">기관·기업 협력 문의 <span aria-hidden="true">→</span></Link>
          <Link className={action} href="/newsletter#subscribe">다시봄 뉴스클리핑 이메일 구독 <span aria-hidden="true">→</span></Link>
        </nav>
      </div>
    </aside>
  );
}
