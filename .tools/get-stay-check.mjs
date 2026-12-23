import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
// THE /get STAY CHECK (6 Dec 2026, delta A-116 in the app repo CONTRACT.md).
// Runs the inline script of get/index.html in a fake DOM with a manual clock
// and proves: the visit row is unchanged, the store hop still fires at 900 ms
// to the same URL, and the one extra stay row is filed only as designed.
//   node .tools/get-stay-check.mjs
const file = process.argv[2] ?? fileURLToPath(new URL("../get/index.html", import.meta.url));
const html = readFileSync(file, 'utf8');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('get_visit'));
function run({ ua, search = '', events = [], languages }) {
  let now = 1_000_000; const timers = []; const posts = []; let replaced = null; const listeners = {};
  const els = {};
  const el = (id) => els[id] ??= { id, hidden: true, textContent: '', href: '', style: {}, listeners: {},
    addEventListener(t, f) { (this.listeners[t] ??= []).push(f); }, querySelector() { return { hidden: false }; },
    cloneNode() { return el(id + '-clone'); }, parentNode: { insertBefore() {} }, nextSibling: null };
  const document = { documentElement: {}, visibilityState: 'visible', referrer: '', getElementById: el,
    addEventListener(t, f) { (listeners['d:' + t] ??= []).push(f); }, getElementsByTagName() { return []; }, head: { appendChild() {} }, createElement() { return {}; } };
  const window = { location: { search, replace(u) { replaced = { u, at: now }; } }, addEventListener(t, f) { (listeners['w:' + t] ??= []).push(f); } };
  const ctx = { window, document, navigator: { userAgent: ua, languages }, location: window.location, URL, Math, JSON, Date: class extends Date { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } },
    setTimeout(f, ms) { timers.push({ f, at: now + ms }); }, fetch(url, o) { posts.push(JSON.parse(o.body).events[0]); return Promise.resolve(); } };
  vm.runInNewContext(src, ctx);
  const advance = (to, frozen = false) => { for (;;) { timers.sort((a, b) => a.at - b.at); const t = timers[0]; if (!t || t.at > to) break; timers.shift(); if (!frozen) now = t.at; t.f(); } now = Math.max(now, to); };
  for (const e of events) {
    if (e.freezeUntil) { now = e.freezeUntil; advance(e.freezeUntil, true); continue; }
    advance(e.at);
    if (e.hide) { document.visibilityState = 'hidden'; (listeners['d:visibilitychange'] ?? []).forEach(f => f()); (listeners['w:pagehide'] ?? []).forEach(f => f()); }
    if (e.tap) el('store').listeners.click?.forEach(f => f());
  }
  advance(now + 10_000);
  return { posts, replaced, els, document };
}
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', AND = 'Mozilla/5.0 (Linux; Android 14)', DESK = 'Mozilla/5.0 (Macintosh)';
// 1. iPhone, stays on screen: visit row, then stay 3s; redirect at 900 ms untouched.
let r = run({ ua: IOS, search: '?c=meta-story1' });
assert.equal(r.posts.length, 2); assert.deepEqual(r.posts[0].props, { code: 'meta-story1', offer: 'none', dest: 'ios' });
assert.equal(r.posts[1].name, 'get_visit'); assert.equal(r.posts[1].props.stay, '3s'); assert.equal(r.posts[1].props.stay_ms, 3000);
assert.notEqual(r.posts[0].sessionId, r.posts[1].sessionId);
assert.match(r.replaced.u, /^https:\/\/apps\.apple\.com\/app\/id6787743558\?ct=meta-story1/);
// 2. iPhone, backs out at 400 ms before the hop: left.
r = run({ ua: IOS, search: '?c=meta-story1', events: [{ at: 1_000_400, hide: true }] });
assert.equal(r.posts.length, 2); assert.equal(r.posts[1].props.stay, 'left'); assert.equal(r.posts[1].props.stay_ms, 400);
// 3. iPhone, store opens after the hop (hidden at 1.2 s): no stay row.
r = run({ ua: IOS, events: [{ at: 1_001_200, hide: true }] });
assert.equal(r.posts.length, 1); assert.equal(r.replaced.at, 1_000_900);
// 4. Tap the button at 300 ms, page hides: not 'left'.
r = run({ ua: IOS, events: [{ at: 1_000_300, tap: true }, { at: 1_000_350, hide: true }] });
assert.equal(r.posts.length, 1);
// 5. Android, page frozen then timers run late: no 3s row.
r = run({ ua: AND, search: '?c=ig-bio', events: [{ freezeUntil: 1_009_000 }] });
assert.equal(r.posts.length, 1); assert.equal(r.posts[0].props.dest, 'android');
// 6. Android stays: 3s row, Play redirect unchanged.
r = run({ ua: AND, search: '?c=ig-bio' });
assert.equal(r.posts[1].props.stay, '3s'); assert.match(r.replaced.u, /^https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.anticsapp\.antics&referrer=/);
// 7. Desktop: one row, no redirect, no stay.
r = run({ ua: DESK });
assert.equal(r.posts.length, 1); assert.equal(r.replaced, null);
// 8. Offer code iPhone: ios-redeem on both rows.
r = run({ ua: IOS, search: '?c=st-leeds-01&o=leeds1' });
assert.equal(r.posts[0].props.dest, 'ios-redeem'); assert.equal(r.posts[1].props.dest, 'ios-redeem'); assert.match(r.replaced.u, /redeem\?ctx=offercodes/);
// 9. Language (24 Dec 2026): words change, and nothing else does. Every language
// gives the same rows, hop and button links as English; unknown ones stay English.
const LANGS = { 'es-MX': 'es-419', 'es-ES': 'es-ES', 'pt-BR': 'pt-BR', 'pt-PT': 'pt-PT', 'de-AT': 'de', 'fr-CA': 'fr', it: 'it', 'nl-BE': 'nl', pl: 'pl', cs: 'cs', 'sv-SE': 'sv' };
const same = (x) => ({ rows: x.posts.map(p => p.props), hop: x.replaced, links: [x.els.store.href, x.els['store-clone']?.href], reassure: x.els.reassure?.hidden ?? true, qr: x.els.qr?.hidden ?? true });
for (const ua of [IOS, AND, DESK]) for (const search of ['', '?c=ig-bio', '?c=st-leeds-01&o=leeds1', '?c=st-kcl-02&o=kcl2']) {
  const en = run({ ua, search, languages: ['en-GB'] });
  for (const [tag, lang] of Object.entries(LANGS)) {
    const x = run({ ua, search, languages: [tag, 'en'] });
    assert.deepEqual(same(x), same(en), `${tag} ${search}`);
    assert.equal(x.document.documentElement.lang, lang);
    for (const id of ['status', 'tag', 'stuck', 'reassure', 'qr-text']) {
      assert.ok(x.els[id].textContent, `${tag}: ${id} empty`);
      assert.notEqual(x.els[id].textContent, en.els[id]?.textContent, `${tag}: ${id} still English`);
    }
    if (ua !== DESK) assert.notEqual(x.els.store.textContent, en.els.store.textContent || 'Get Antics on iPhone');
  }
  for (const languages of [undefined, [], ['ja-JP', 'de'], ['constructor'], ['']]) {
    const x = run({ ua, search, languages });
    assert.deepEqual(same(x), same(en)); assert.equal(x.document.documentElement.lang, undefined);
    assert.equal(x.els.status.textContent, en.els.status.textContent);
  }
}
console.log('PASS: 8 /get stay scenarios, and 11 languages change the words only');
