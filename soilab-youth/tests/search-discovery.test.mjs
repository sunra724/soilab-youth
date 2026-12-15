import assert from 'node:assert/strict';
import { test } from 'node:test';
import { archivePath, clippingPages, isNewsClipping, newsletterPath } from '../src/lib/newsletter-path.ts';
import { pageMetadata, searchExcerpt } from '../src/lib/metadata.ts';

test('archive lists only populated pages and keeps a single first URL', () => {
  assert.deepEqual(clippingPages(0), []);
  assert.deepEqual(clippingPages(20).map(archivePath), ['/newsletter']);
  assert.deepEqual(clippingPages(41).map(archivePath), ['/newsletter', '/newsletter/archive/2', '/newsletter/archive/3']);
  assert.equal(isNewsClipping({ title: '센터 소식', summary: '' }), false);
  const issue = { title: '뉴스클리핑', publishedAt: '2026-09-11', id: 'test' };
  assert.equal(isNewsClipping(issue), true);
  assert.equal(newsletterPath(issue), '/newsletter/2026-09-11');
});

test('public excerpts normalize spacing and preserve Unicode across social cards', () => {
  const description = searchExcerpt('  정책\n 자료  ');
  assert.equal(description, '정책 자료');
  assert.equal(searchExcerpt('가'.repeat(153) + '📘' + '나나'), '가'.repeat(153) + '📘…');
  const meta = pageMetadata({ path: '/research', title: '연구', description });
  assert.equal(meta.openGraph.description, description);
  assert.equal(meta.twitter.description, description);
  assert.equal(meta.alternates.canonical, '/research');
});
