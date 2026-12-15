import { publicUrl } from './core.ts';
import { YOUTH_POLICY_BRIEFING_NAME } from './briefing-scope.ts';

type Entity = { type: 'bold' | 'text_link'; offset: number; length: number; url?: string };

// Format the immutable claimed copy, including on retries. Keep older and
// manually edited editions as plain text, never interpret third-party HTML.
export function telegramEdition(body: string) {
  if (!body.startsWith(YOUTH_POLICY_BRIEFING_NAME) || !body.includes('\n\n1. [')) return { text: body };
  const [header, ...blocks] = body.split('\n\n');
  const entities: Entity[] = [];
  let text = '';
  function emphasis(value: string, url?: string) {
    // Both Telegram and JS string offsets count UTF-16 code units.
    const range = { offset: text.length, length: value.length };
    entities.push(url ? { type: 'text_link', ...range, url } : { type: 'bold', ...range });
    text += value;
  }
  emphasis(header.split('\n')[0]);
  const labels = new Map([
    ['자료에 명시된 변화', '변화'],
    ['청년에게 갖는 의미 · 해석', '해석'],
    ['지원 현장의 검토점 · 제안', '현장 질문'],
    ['범위와 한계', '확인 범위'],
  ]);
  let references = 0;
  let stories = 0;
  for (const block of blocks) {
    if (block === '────────') continue;
    if (/^\d+\. \[/u.test(block)) {
      text += '\n\n';
      emphasis(block.replace(/^1\. /u, '📌 ').replace(/^2\. /u, '▸ '));
      stories++;
      continue;
    }
    if (block.startsWith('원문 ')) {
      const url = publicUrl(block.slice(3));
      if (!url) return { text: body };
      text += '\n';
      emphasis('원문 보기 ↗', url);
      references++;
      continue;
    }
    const [label, ...lines] = block.split('\n');
    const short = labels.get(label);
    if (short && lines.length) {
      text += short === '해석' ? '\n\n' : '\n';
      emphasis(short);
      text += '  ' + lines.join('\n');
    } else if (label === '확인된 사실') {
      text += '\n' + lines.join('\n');
    } else {
      // Preserve original publication date, reviewed excerpts and partial reads.
      text += '\n' + block.replace(' · 원문 본문 확인\n자료 발행 ', ' · 본문 확인 · ');
    }
  }
  if (references !== stories || !references) return { text: body };
  return { text: text + '\n\nAI 편집 · 사실과 해석 구분', entities };
}
