import type { Metadata } from 'next';

export const SITE_NAME = '대구 고립·은둔 청년 지원센터 | 협동조합 소이랩';
export const SITE_DESCRIPTION = '대구 고립·은둔 청년과 가족을 위한 지원 문의처와 청년다다름 대구제작소·청년 탄탄대로 운영 정보를 확인하세요. 정책 연구, 청년지원 사업 위탁과 기업 사회공헌 협력 방법도 안내합니다.';
export const DEFAULT_OG_IMAGE = '/opengraph-image';

export function searchExcerpt(value: string) {
  const chars = Array.from(value.replace(/\s+/g, ' ').trim());
  return chars.length <= 155 ? chars.join('') : chars.slice(0, 154).join('').trimEnd() + '…';
}

interface PageMetadataParams {
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article';
  siteName?: string;
  image?: string;
  imageAlt?: string;
  publishedTime?: string;
}

export function pageMetadata({
  path,
  title,
  description,
  type = 'website',
  siteName = SITE_NAME,
  image = DEFAULT_OG_IMAGE,
  imageAlt = title,
  publishedTime,
}: PageMetadataParams): Metadata {
  const images = [{
    url: image,
    width: 1200,
    height: 630,
    alt: imageAlt,
  }];
  const sharedOpenGraph = {
    locale: 'ko_KR',
    url: path,
    siteName,
    title,
    description,
    images,
  };
  const openGraph: Metadata['openGraph'] = type === 'article'
    ? {
      ...sharedOpenGraph,
      type: 'article',
      ...(publishedTime ? { publishedTime } : {}),
    }
    : {
      ...sharedOpenGraph,
      type: 'website',
    };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
  };
}
