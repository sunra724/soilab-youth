import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const script = readFileSync(new URL('../public/center-measurement.js', import.meta.url), 'utf8');
const host = 'https://www.soilab-youth.kr';
function page(url, cookie = '') {
  const location = new URL(url, host);
  const window = {};
  let listener;
  class Element {
    constructor(href) { this.href = href; }
    closest() { return this; }
  }
  const scripts = [];
  const document = {
    referrer: host + '/newsletter/confirm?token=private',
    cookie, head: { appendChild: tag => scripts.push(tag.src) },
    createElement: () => ({}),
    addEventListener: (name, callback) => { if (name === 'click') listener = callback; },
  };
  vm.runInNewContext(script, { document, window, location, URL, URLSearchParams, Element });
  return {
    scripts, document, window,
    click: href => listener({ target: new Element(href) }),
    events: () => Array.from(window.dataLayer ?? []).filter(a => a[0] === 'event').map(a => a[1]),
  };
}

test('youth radar clicks only count the official library, without forwarding its query', () => {
  const p = page('/');
  p.click('https://radar.soilab-youth.kr/library?utm_source=site&search=private');
  p.click('https://radar.soilab-youth.kr.example.org/library');
  p.click('http://radar.soilab-youth.kr/library');
  p.click('https://radar.soilab-youth.kr/briefs');
  assert.deepEqual(p.events(), ['youth_radar_click']);
  assert.doesNotMatch(JSON.stringify(p.window.dataLayer), /private|utm_source/);
});

test('preview, localhost and private routes never start the tag', () => {
  for (const url of ['http://localhost:3000', 'https://127.0.0.1', 'https://preview.vercel.app',
    '/unsubscribe?email=test', '/newsletter/confirm?token=private', '/morning/voucher/key', '/admin', '/research/review']) {
    const p = page(url);
    assert.deepEqual(p.scripts, []);
    assert.equal(p.window.gtag, undefined);
  }
});
test('public clicks use fixed names with no recipient, body or query', () => {
  const p = page('/?utm_source=naver&utm_medium=social&utm_campaign=december&q=private');
  assert.equal(p.scripts.length, 1);
  p.click('tel:0539419003');
  p.click('mailto:soilabcoop@gmail.com?body=private');
  p.click('mailto:other@example.com');
  assert.deepEqual(p.events(), ['phone_click', 'partnership_click']);
  const serialized = JSON.stringify(p.window.dataLayer);
  assert.ok(serialized.includes('naver'));
  assert.doesNotMatch(serialized, /@|0539419003|private|body=|token=|mailto/);
});

test('external links, guide, subscription and research navigation have distinct events', () => {
  const p = page('/research/statistics');
  for (const href of ['/series/recovery-and-connection/8','/research/support','/newsletter#subscribe',
    'https://forms.gle/ADcNkuMBENKfyuEi8','https://csr.soilab-youth.kr/#inquiry','/partnership',
    'https://example.org/research/support']) p.click(href);
  assert.deepEqual(p.events(), ['research_to_series','support_guide_click','newsletter_signup_click',
    'casebook_click','csr_site_click','partnership_guide_click']);
  const other = page('/');
  other.click('/series');
  assert.deepEqual(other.events(), []);
});
test('a URL alone or a failure cannot generate a new subscription event', () => {
  const flag = 'newsletter_completed=1';
  const done = '/newsletter/confirmed?status=done';
  assert.deepEqual(page(done).events(), []);
  assert.deepEqual(page('/newsletter/confirmed?status=failed', flag).events(), []);
  const p = page(done, flag);
  assert.deepEqual(p.events(), ['newsletter_subscribe']);
  assert.match(p.document.cookie,/Max-Age=0/);
  assert.deepEqual(page(done, p.document.cookie).events(), []);
});
