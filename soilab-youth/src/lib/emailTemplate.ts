import {
  SOILAB_COUNSELING_NOTICE,
  SUPPORT_RESOURCES,
} from '../config/supportResources.js';

interface NewsItem {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  category: string;
  pastFeature?: boolean;
}

const CATEGORY_LABELS = new Map([
  ['고립은둔', '고립·은둔 청년'],
  ['고립·은둔청년', '고립·은둔 청년'],
  ['가족돌봄청년', '가족돌봄 청년'],
  ['자립준비청년', '자립준비 청년'],
  ['경계선지능청년', '경계선지능 청년'],
]);

const SITE = 'https://www.soilab-youth.kr';
const FONT = "'Apple SD Gothic Neo','Malgun Gothic','맑은 고딕','Noto Sans KR',sans-serif";
const TABLE = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';

const COPYRIGHT_NOTICE = [
  '본 클리핑은 각 언론사가 공개한 기사의 제목과 원문 링크만을 안내합니다.',
  '기사의 저작권은 각 언론사에 있으며, 본문은 원문 링크에서 확인해 주세요.',
] as const;

const COUNSELING_NOTICE = [
  '힘든 시간을 보내고 계신다면 혼자 견디지 않으셔도 됩니다.',
  `· ${SUPPORT_RESOURCES.suicidePrevention.label} ${SUPPORT_RESOURCES.suicidePrevention.phone} (${SUPPORT_RESOURCES.suicidePrevention.detail})`,
  `· ${SUPPORT_RESOURCES.mentalHealthCrisis.label} ${SUPPORT_RESOURCES.mentalHealthCrisis.phone} (${SUPPORT_RESOURCES.mentalHealthCrisis.detail})`,
  `· ${SUPPORT_RESOURCES.healthAndWelfare.label} ${SUPPORT_RESOURCES.healthAndWelfare.phone} (${SUPPORT_RESOURCES.healthAndWelfare.detail})`,
  `· ${SUPPORT_RESOURCES.institutionSearch.label}: ${SUPPORT_RESOURCES.institutionSearch.href}`,
  SOILAB_COUNSELING_NOTICE,
] as const;

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function safeUrl(value: string) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? escapeHtml(url.toString()) : '';
  } catch {
    return '';
  }
}

function formatPublishedAt(value: string, issueYear?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const fullDate = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  }).format(date);
  return issueYear && fullDate.startsWith(issueYear + '년 ')
    ? fullDate.slice(issueYear.length + 2) : fullDate;
}

// Labels can also be custom strings in the preview script.
function issueDate(label: string) {
  const parts = /^(\d{4})년 (\d{1,2})월 (\d{1,2})일$/u.exec(label);
  if (!parts) return {};
  const [, year, month, day] = parts;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const weekday = new Intl.DateTimeFormat('ko-KR', { weekday: 'long', timeZone: 'Asia/Seoul' }).format(date);
  return { year, weekday };
}

function articleRow(item: NewsItem, index: number, year?: string) {
  const metadata = [item.source, formatPublishedAt(item.publishedAt, year)]
    .filter(Boolean)
    .map(escapeHtml)
    .join(' · ');
  const url = safeUrl(item.url);
  const title = escapeHtml(item.title);
  // Let an ellipsis separate the two phrases when a headline needs to wrap.
  const phrase = 'display:inline-block;max-width:100%;vertical-align:top';
  const headline = title.replace(/^(.+?…)(\s*)(\S.*)$/u,
    `<span style="${phrase}">$1</span>$2<span style="${phrase}">$3</span>`);
  const rule = index ? 'border-top:1px solid #e1e9e6;' : '';
  const link = `href="${url}" target="_blank" rel="noopener noreferrer"`;

  return `
<tr>
  <td style="${rule}padding:16px 0;font-family:${FONT}">
    <table ${TABLE} style="table-layout:fixed">
      <tr>
        <td valign="top" style="font-family:${FONT};word-break:keep-all;overflow-wrap:anywhere;word-wrap:break-word">
          ${item.pastFeature ? '<div style="font-size:13px;line-height:21px;font-weight:700;color:#865023;padding-bottom:4px">지난 기획</div>' : ''}
          <h3 style="margin:0;font-size:17px;line-height:26px;letter-spacing:-0.5px;font-weight:700;color:#1a2a2b;text-wrap:balance">${
            url ? `<a ${link} style="color:#1a2a2b;text-decoration:none;display:block;text-wrap:balance">${headline}</a>` : headline
          }</h3>
          ${metadata ? `<div style="padding-top:5px;font-size:13px;line-height:20px;color:#5c6c6b">${metadata}</div>` : ''}
        </td>
        ${url ? `<td valign="top" align="right" width="24" style="width:24px;font-size:18px;line-height:26px">
          <a ${link} aria-label="${title} 원문 열기" style="font-family:Arial,sans-serif;color:#11695f;text-decoration:none;display:block">&#8599;</a>
        </td>` : ''}
      </tr>
    </table>
  </td>
</tr>`;
}

function articleSections(items: NewsItem[], year?: string) {
  const groups = new Map<string, NewsItem[]>();
  for (const item of items) {
    const category = CATEGORY_LABELS.get(item.category) ?? (item.category || '기타');
    const group = groups.get(category);
    if (group) group.push(item);
    else groups.set(category, [item]);
  }

  return Array.from(groups, ([category, articles], index) => `
<tr><td style="padding-top:${index ? 16 : 0}px">
  <table ${TABLE}>
    <tr>
      <td valign="middle" style="white-space:nowrap;padding-right:12px;font-family:${FONT};color:#11695f">
        <h2 style="font-size:18px;line-height:27px;font-weight:700;letter-spacing:-0.5px;margin:0">${escapeHtml(category)}&nbsp; <span style="font-size:13px;font-weight:400;letter-spacing:0">${articles.length}건</span></h2>
      </td>
      <td width="100%" valign="middle"><div style="border-top:1px solid #a8cbc4;font-size:1px;line-height:1px">&nbsp;</div></td>
    </tr>
  </table>
</td></tr>
${articles.map((article, i) => articleRow(article, i, year)).join('')}`).join('');
}

function supportBlock() {
  const { suicidePrevention, mentalHealthCrisis, healthAndWelfare, institutionSearch } = SUPPORT_RESOURCES;
  const contacts = [suicidePrevention, mentalHealthCrisis, healthAndWelfare].map(resource => `
    <tr><td style="padding:3px 0;font-family:${FONT};font-size:14px;line-height:22px;color:#755c3b;word-break:keep-all">
      <a href="${escapeHtml(resource.href)}" style="color:#65431c;font-weight:700;text-decoration:underline;white-space:nowrap">${escapeHtml(resource.label)} ${escapeHtml(resource.phone)}</a>
      <span style="font-size:13px;display:inline-block;max-width:100%">${escapeHtml(resource.detail)}</span>
    </td></tr>`).join('');

  return `
<tr><td class="gutter" bgcolor="#fff8ed" style="padding:22px 32px 23px;border-top:1px solid #f4e4c9;font-family:${FONT};word-break:keep-all">
  <h2 style="margin:0 0 9px;color:#64441b;font-size:16px;line-height:25px;letter-spacing:-0.4px;font-weight:700;text-wrap:balance">${escapeHtml(COUNSELING_NOTICE[0])}</h2>
  <table ${TABLE} class="contacts">${contacts}</table>
  <div style="padding:10px 0 9px;line-height:23px;font-size:14px">
    <a href="${safeUrl(institutionSearch.href)}" target="_blank" rel="noopener noreferrer" style="color:#11695f;font-weight:700;text-decoration:underline">${escapeHtml(institutionSearch.label)} &#8599;</a>
  </div>
  <div style="font-size:13px;line-height:21px;color:#735c3e">${escapeHtml(SOILAB_COUNSELING_NOTICE).replace('. ', '.<br>')}</div>
</td></tr>`;
}

export function buildEmailHtml(params: {
  issueLabel: string;
  items: NewsItem[];
  previewText?: string;
  unsubscribeUrl?: string;
}) {
  const {
    issueLabel,
    items,
    previewText = '다시봄 뉴스클리핑 - 청년의 일상과 회복을 다룬 언론 보도를 전합니다.',
    unsubscribeUrl,
  } = params;
  const { year, weekday } = issueDate(issueLabel);
  const unsubscribeLink = unsubscribeUrl ? safeUrl(unsubscribeUrl) : '';

  return `<!DOCTYPE html>
<html lang="ko" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<title>다시봄 뉴스클리핑 ${escapeHtml(issueLabel)}</title>
<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<style>
  table { border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt }
  body, td, h1, h2, h3 { font-family:${FONT} }
  a:hover { text-decoration:underline !important }
  @media only screen and (max-width:540px) {
    .outer { padding:0 !important }
    .gutter { padding-left:20px !important;padding-right:20px !important }
    .mast { padding:22px 0 22px 20px !important }
    .art { width:35% !important }
    .tagline { font-size:13px !important;line-height:20px !important }
    .contacts span { display:block !important }
  }
  @media only screen and (max-width:400px) {
    .weekday { display:none !important }
    .mast { padding-left:16px !important }
    .tagline span { display:block }
    .art { width:33% !important }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#eff4f2;font-family:${FONT};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escapeHtml(previewText)}</div>
<table ${TABLE} bgcolor="#eff4f2">
<tr><td class="outer" align="center" style="padding:32px 10px">
  <!--[if mso]><table role="presentation" width="600" border="0" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
  <table ${TABLE} bgcolor="#ffffff" style="width:100%;max-width:600px;table-layout:fixed;text-align:left">
    <tr><td bgcolor="#e6f3ec">
      <table ${TABLE} style="table-layout:fixed">
        <tr>
          <td class="mast" valign="middle" style="padding:26px 0 26px 32px;font-family:${FONT};color:#35645b;word-break:keep-all">
            <div style="font-size:13px;line-height:20px;font-weight:600;letter-spacing:-0.25px">${escapeHtml(issueLabel)}${weekday ? `<span class="weekday"> ${weekday}</span>` : ''} <span style="white-space:nowrap">· 기사 ${items.length}건</span></div>
            <h1 style="margin:12px 0 8px;font-size:20px;color:#10584f;line-height:32px">
              <img src="${SITE}/newsletter/dasibom-title-v1.png" alt="다시봄 뉴스클리핑" width="244" style="display:block;width:244px;max-width:100%;height:auto;border:0;font-family:${FONT};font-size:20px;line-height:32px;font-weight:700;color:#10584f">
            </h1>
            <div class="tagline" style="font-size:14px;line-height:22px;letter-spacing:-0.4px">청년의 일상과 회복을 <span style="white-space:nowrap">함께 살피는 뉴스</span></div>
          </td>
          <td class="art" width="45%" valign="bottom" align="right" style="width:45%;font-size:0;line-height:0">
            <img src="${SITE}/newsletter/dasibom-spring-v1.png" alt="" width="270" style="display:block;width:100%;max-width:270px;height:auto;border:0">
          </td>
        </tr>
      </table>
    </td></tr>
    <tr><td class="gutter" style="padding:26px 32px 14px">
      <table ${TABLE} style="table-layout:fixed">${articleSections(items, year)}</table>
    </td></tr>
    ${supportBlock()}
    <tr><td class="gutter" bgcolor="#f4f8f6" style="padding:22px 32px 26px;font-family:${FONT};color:#536663;word-break:keep-all;overflow-wrap:anywhere">
      <div style="font-size:13px;line-height:21px">${COPYRIGHT_NOTICE.map(escapeHtml).join('<br>')}</div>
      <div style="padding:15px 0 8px;font-size:13px;line-height:22px">
        <a href="${SITE}" style="color:#234b45;font-size:14px;font-weight:700;text-decoration:none">협동조합 소이랩</a><br>
        대구광역시 북구 대현로 3, 2층(대현동)<br>
        뉴스레터 문의 <a href="mailto:youth-news@soilabcoop.kr" style="color:#11695f;text-decoration:underline">youth-news@soilabcoop.kr</a>
      </div>
      <div style="font-size:13px;line-height:23px">
        <a href="${SITE}/newsletter" style="color:#11695f;text-decoration:underline">지난 뉴스클리핑 보기</a>
        ${unsubscribeLink
          ? ` &nbsp;·&nbsp; <a href="${unsubscribeLink}" style="color:#11695f;text-decoration:underline">뉴스레터 수신거부</a>`
          : '<br>수신을 원하지 않으시면 이 메일에 답장으로 알려주세요.'}
      </div>
    </td></tr>
  </table>
  <!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}

export function buildEmailText(params: {
  issueLabel: string;
  items: NewsItem[];
  unsubscribeUrl?: string;
}) {
  const lines = [
    `다시봄 뉴스클리핑 ${params.issueLabel}`,
    '협동조합 소이랩 | www.soilab-youth.kr',
    '',
  ];

  for (const item of params.items) {
    lines.push(`[${item.category}]${item.pastFeature ? ' [지난 기획]' : ''} ${item.title}`);
    lines.push([item.source, formatPublishedAt(item.publishedAt)].filter(Boolean).join(' · '));
    lines.push(item.url);
    lines.push('');
  }

  lines.push(...COUNSELING_NOTICE, '', ...COPYRIGHT_NOTICE, '');

  if (params.unsubscribeUrl) {
    lines.push('수신거부', params.unsubscribeUrl, '');
  }

  lines.push('협동조합 소이랩');
  lines.push('대구광역시 북구 대현로 3, 2층(대현동)');
  lines.push('뉴스레터 문의: youth-news@soilabcoop.kr');
  lines.push('www.soilab-youth.kr');

  return lines.join('\n');
}
