import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(path.join(root, 'src/data/series-archive.json'), 'utf8'));
test('published archive has complete, distinct articles and accessible media', () => {
  assert.equal(data.series.length, 3);
  const entries = data.series.flatMap(series => series.entries);
  assert.equal(entries.length, 27);
  assert.equal(new Set(entries.map(entry => entry.id)).size, entries.length);
  assert.equal(new Set(entries.map(entry => entry.path)).size, entries.length);
  for (const series of data.series) {
    for (const [index, entry] of series.entries.entries()) {
      assert.equal(entry.number, index + 1);
      assert.equal(entry.path, `/series/${series.slug}/${entry.number}`);
      assert.ok(entry.title && entry.description && entry.body.length > 200);
      assert.doesNotMatch(entry.body, /https?:\/\/[^\s]*(?:\.\.\.|…)/);
      assert.ok(entry.cards.length > 0);
      for (const asset of [...entry.cards.map(card => card.src), ...(entry.download ? [entry.download] : []), ...entry.videos.map(video => video.src)]) {
        assert.ok(asset.startsWith('/series-media/'));
        assert.ok(existsSync(path.join(root, 'public', asset)), `${entry.id}: missing ${asset}`);
      }
      for (const card of entry.cards) assert.ok(card.alt && card.width > 0 && card.height > 0);
      for (const ref of [...entry.related, ...entry.sources]) {
        if (ref.href) assert.ok(/^https?:\/\//.test(ref.href) && !ref.href.includes('...'));
      }
      assert.equal(entry.href, entry.canonicalPath ? `${entry.canonicalPath}#series-cardnews` : entry.path);
    }
  }
});
test('local ties episode 13 includes eight ordered cards and the downloadable manuscript', () => {
  const entry = data.series.find(series => series.slug === 'youth-local-ties').entries[12];
  assert.equal(entry.id, 'Y26');
  assert.equal(entry.cards.length, 8);
  entry.cards.forEach((card, index) => assert.equal(card.src, `/series-media/y26/0${index + 1}.webp`));
  const manuscript = entry.related.find(item => item.href.endsWith('/manuscript.md'));
  const source = readFileSync(path.join(root, 'public', new URL(manuscript.href).pathname), 'utf8');
  assert.ok(source.startsWith(`# ${entry.title}`));
  for (const link of entry.sources) assert.ok(source.includes(link.href));
  assert.ok(entry.related.some(item => item.href.endsWith('/series/youth-local-ties/8')));
});
test('local ties episode 14 includes the seven cards, manuscript and KIET report', () => {
  const entry = data.series.find(series => series.slug === 'youth-local-ties').entries[13];
  assert.equal(entry.id, 'Y27');
  assert.equal(entry.cards.length, 7);
  entry.cards.forEach((card, index) => {
    assert.equal(card.src, `/series-media/y27/0${index + 1}.webp`);
    assert.equal(card.width * 5, card.height * 4);
  });
  const manuscript = entry.related.find(item => item.href.endsWith('/manuscript.md'));
  const source = readFileSync(path.join(root, 'public', new URL(manuscript.href).pathname), 'utf8');
  assert.ok(source.startsWith(`# ${entry.title}`));
  assert.ok(source.includes(entry.sources[0].href));
  assert.ok(entry.cards[4].alt.includes('전국'));
});
test('draft mockups and private working files are excluded from published media', () => {
  const entries = data.series.flatMap(series => series.entries);
  for (const entry of entries) {
    if (entry.id === 'Y25') {
      assert.equal(entry.download, '');
      assert.equal(entry.cards.length, 6);
    } else {
      assert.ok(entry.download.endsWith('/originals.zip'));
    }
    assert.ok(entry.cards.every(card => card.src.endsWith('.webp')));
  }
  if (data.site === 'LAB') {
    assert.equal(entries.find(entry => entry.id === 'L08').cards.length, 1);
    assert.equal(entries.find(entry => entry.id === 'L09').cards.length, 5);
    assert.equal(entries.find(entry => entry.id === 'L12').cards.length, 7);
    assert.equal(entries.find(entry => entry.id === 'L13').cards.length, 6);
  } else {
    assert.equal(entries.find(entry => entry.id === 'Y07').cards.length, 10);
    assert.equal(entries.filter(entry => entry.canonicalPath).length, 2);
  }
});
