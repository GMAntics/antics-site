#!/usr/bin/env node
// ---------------------------------------------------------------------------
// UNIVERSITY IMPOSTER PAGES (31 Dec 2026). One phone Imposter with words only
// one university's students know, at /uni/<slug>/. Written from one data file:
//
//   .tools/uni-imposter.data.json
//   [{ "slug": "durham", "name": "Durham University", "short": "Durham",
//      "words": [{ "w": "Palace Green", "kind": "place" }, ...] }, ...]
//
//   node .tools/gen-uni-imposter.mjs              pages and word files
//   node .tools/gen-uni-imposter.mjs --pictures   the same, plus each share
//                                                 picture (needs Chrome)
//   --data <file>   read another data file (the sample, for testing)
//   --out <dir>     write under another folder instead of the site root
//   --only <slug>   one university only
//   --local         the ten TOWN pages for hostel guests instead, /local/<slug>/,
//                   from .tools/local-imposter.data.json (see SET and T below).
//                   Name the town only, never a hostel. Guests are tourists:
//                   every town has the same 60 hostel and travel words, then
//                   at most six world famous reasons people come there. Never
//                   a street, bar, market or dish they learn about later, and
//                   every kind is shared by at least six words on the page
//   --sample        allow words that say "placeholder" (only with --out)
//
// Writes uni/<slug>/index.html, uni/<slug>/words.json and, with --pictures,
// img/og/uni-<slug>.png. A page whose picture does not exist yet uses the
// site's own /img/og-card.png, so run --pictures before publishing.
//
// `kind` is what the word is, in a word or two ("place", "society", "slang").
// It is SHOWN: it is the imposter's hint, so it must not give the word away.
//
// The game is /imposter-game/dealer.js, unchanged for every other page; see
// "PAGES WITH NO WALL" at its top. The pages are noindex and stay out of
// sitemap.xml and llms.txt. Nothing is ever deleted: a folder whose slug has
// left the data file is named in a warning.
// ---------------------------------------------------------------------------
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const val = (flag) => {
  if (!has(flag)) return null;
  const v = args[args.indexOf(flag) + 1];
  if (!v || v.startsWith('--')) { console.error(`${flag} needs a value`); process.exit(1); }
  return v;
};
const LOCAL = has('--local');
// folder, tag, deck and picture prefix; the data file; what the log calls them
const SET = LOCAL ? { dir: 'local', data: 'local-imposter.data.json', many: 'towns' } : { dir: 'uni', data: 'uni-imposter.data.json', many: 'universities' };
const DATA = resolve(val('--data') || join(ROOT, '.tools', SET.data));
const OUT = resolve(val('--out') || ROOT);
const ONLY = val('--only');
const SAMPLE = has('--sample');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MAILBOX = 'support@anticsapp.com';

if (SAMPLE && OUT === ROOT) { console.error('--sample needs --out: placeholder words are never written into the site'); process.exit(1); }

// ---- read and check the data; nothing is written unless all of it is good --
const problems = [];
let unis;
try { unis = JSON.parse(readFileSync(DATA, 'utf8')); }
catch (e) { console.error(`${DATA}: ${e.message}`); process.exit(1); }
if (!Array.isArray(unis)) { console.error(`${DATA}: must be a list`); process.exit(1); }

const goodText = (s, max) => typeof s === 'string' && s.trim() === s && s.length > 0 && s.length <= max;
const badChars = /[\u2012-\u2015<>\u0000-\u001f]/;     // long dashes, markup, control characters
const seen = new Set();
unis.forEach((u, i) => {
  const at = (u && u.slug) || `entry ${i + 1}`;
  const say = (m) => problems.push(`${at}: ${m}`);
  if (!u || typeof u !== 'object') { say('not an object'); return; }
  // the install tag is uni-<slug> or local-<slug>, and a tag is 32 characters at most
  if (typeof u.slug !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(u.slug) || u.slug.length > 31 - SET.dir.length) say(`slug must be lowercase letters, digits and single hyphens, ${31 - SET.dir.length} characters at most`);
  if (seen.has(u.slug)) say('slug is used twice');
  seen.add(u.slug);
  if (!goodText(u.name, 80) || badChars.test(u.name)) say('name is missing, over 80 characters, untrimmed, or has a dash or markup in it');
  if (!goodText(u.short, 24) || badChars.test(u.short)) say('short is missing, over 24 characters, untrimmed, or has a dash or markup in it');
  if (!Array.isArray(u.words) || u.words.length < 3) { say('needs at least 3 words'); return; }
  const words = new Set();
  u.words.forEach((x, n) => {
    const w = x && x.w, kind = x && x.kind;
    const label = `word ${n + 1} (${JSON.stringify(w)})`;
    if (!goodText(w, 40) || badChars.test(w)) { say(`${label}: missing, over 40 characters, untrimmed, or has a dash or markup in it`); return; }
    if (!goodText(kind, 24) || badChars.test(kind)) say(`${label}: kind is missing, over 24 characters, untrimmed, or has a dash or markup in it`);
    else {
      // the hint must not hold any word of the answer ("town" for "The Town Moor")
      const bits = (s) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((b) => b.length > 2 && b !== 'the' && b !== 'and');
      const shared = bits(kind).filter((b) => bits(w).includes(b));
      if (shared.length) say(`${label}: its kind says "${shared[0]}", which is in the word, and the imposter sees it`);
    }
    if (words.has(w.toLowerCase())) say(`${label}: listed twice`);
    words.add(w.toLowerCase());
    if (!SAMPLE && /placeholder/i.test(w)) say(`${label}: a placeholder`);
  });
});
if (ONLY && !seen.has(ONLY)) problems.push(`--only ${ONLY}: not in the data`);
if (problems.length) { console.error('gen-uni-imposter: nothing written\n  ' + problems.join('\n  ')); process.exit(1); }

// ---- helpers ---------------------------------------------------------------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&rsquo;');
const the = (name) => (/^(University(?! College)|Universities|London School|Royal(?! Holloway)|Open University)\b/.test(name) ? 'the ' + name : name);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function put(rel, body) {
  const file = join(OUT, rel);
  mkdirSync(dirname(file), { recursive: true });
  if (existsSync(file) && readFileSync(file).equals(Buffer.from(body))) return;
  writeFileSync(file, body);
  console.log('wrote ' + rel);
}

// ---- the words that differ between the two sets --------------------------------
// The town pages are read by travellers who may have little English and may
// not know each other: short plain sentences, no idioms.
function copy(u) {
  const short = esc(u.short), name = esc(the(u.name));
  return LOCAL ? {
    from: '.tools/gen-uni-imposter.mjs --local from .tools/local-imposter.data.json',
    desc: `One phone, one secret word, one imposter. A free game for travellers ${u.slug === 'ometepe' ? 'on' : 'in'} ${short}. The words are about hostels, travel and famous things. Made by Antics.`,
    made: 'Made by Antics, a party games app.',
    lead: `A game for 3 or more people. You need one phone. Everyone sees the same secret word, but one person does not. Find that person. The words are about hostels, travel and famous things. <a class="inline" href="#how-it-works">How to play</a>`,
    peek: 'Everyone else, please look away.',
    caught: 'Did you find the imposter? The imposter gets one guess at the word. Then tap the button.',
    offer: 'Your free week of Premium is attached to that button.',
    share: 'Send this to your group',
    missing: 'Do you have an idea for a new word?',
    tell: 'Tell us',
    subject: `${u.short} Imposter: my idea for a new word`,
    steps: [
      'Choose how many people are playing. Pass the phone round. Each person looks at the phone alone.',
      'Everyone sees the same secret word. Only one person does not see it. That person is the imposter.',
      'Take turns. Say one thing about the word, but do not say the word. The imposter must pretend to know it.',
      'Count to three. Everyone points at the person they think is the imposter.',
      'Did you find the imposter? The imposter can guess the word one time. If the guess is right, the imposter wins.',
      'Tap the button to see the imposter and the word. Then play again with a new word.'
    ]
  } : {
    from: '.tools/gen-uni-imposter.mjs from .tools/uni-imposter.data.json',
    desc: `One phone, one secret word, one imposter. The Imposter game with words ${short} students know. Made by Antics, not by ${name}.`,
    made: `Made by Antics, a party games app. Not made by or linked to ${name}.`,
    lead: `Pass one phone round. Everyone gets the same ${short} word except the imposter, who has to bluff.`,
    peek: 'No peeking, everyone else.',
    caught: 'Caught them? The imposter gets one guess at the secret before you reveal.',
    offer: 'Your free week of Premium from the flyer is attached to that button.',
    share: 'Send this to your flat',
    missing: `Missing a word every ${short} student knows?`,
    tell: 'What did we miss?',
    subject: `${u.short} Imposter: what did we miss?`,
    steps: [
      'Set how many are playing, then pass the phone round. Everyone sees the same secret word, except the imposter.',
      'Go round the circle, one clue each, without saying the word. The imposter bluffs along.',
      'On three, everyone points at their suspect. A caught imposter gets one guess at the word, and a right guess still wins. Then tap reveal.'
    ]
  };
}

// ---- the page ----------------------------------------------------------------
function page(u, picture) {
  const t = copy(u), title = `${esc(u.short)} Imposter`;
  const url = `https://anticsapp.com/${SET.dir}/${u.slug}/`;
  const tag = `${SET.dir}-${u.slug}`;
  const mail = `mailto:${MAILBOX}?subject=${encodeURIComponent(t.subject)}`;
  return `<!DOCTYPE html>
<!-- Written by ${t.from}. Edit those, not this file. -->
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>${title}</title>
  <meta name="robots" content="noindex">
  <meta name="description" content="${t.desc}">
  <link rel="canonical" href="${url}">
  <meta property="og:site_name" content="Antics">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${t.desc}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="https://anticsapp.com${picture}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://anticsapp.com${picture}">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/img/favicon-16.png">
  <link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
  <meta name="theme-color" content="#0E0A1F">
  <link rel="stylesheet" href="/css/site.css">
  <link rel="preload" href="/fonts/bricolage-800-latin.woff2" as="font" type="font/woff2" crossorigin>
  <style>
    .uni-once { display: grid; gap: var(--space-xs); margin-top: var(--space-2xs); padding: var(--space-s); background: var(--bg); border: 1px solid var(--line-strong); border-radius: var(--r-card); }
    .page-head .note { margin: 0 0 var(--space-s); }
    .uni-link { overflow-wrap: anywhere; }
    .tool-note a { display: inline-block; }
  </style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
  <div class="page">
    <nav class="crumb" aria-label="Breadcrumb"><a href="/"><img src="/img/icon-192.png" alt="" width="32" height="32">Antics: the party games app</a> <span class="crumb-step"><span aria-hidden="true">&rsaquo;</span>&nbsp;${title}</span></nav>
  <main class="tool-layout" id="main" tabindex="-1">
    <header class="page-head">
      <h1>${title}</h1>
      <p class="note">${t.made}</p>
      <p class="lead">${t.lead}</p>
    </header>

    <div class="tool-wrap">
      <div class="idl" id="idl" aria-label="Imposter dealer" data-words="/${SET.dir}/${u.slug}/words.json" data-code="${tag}">

        <section class="idl-screen" id="idl-setup">
          <div class="idl-field idl-players">
            <span class="label" id="idl-players-label">How many players?</span>
            <div class="idl-stepper" role="group" aria-labelledby="idl-players-label">
              <button type="button" class="idl-step" id="idl-minus" aria-label="One fewer player">&minus;</button>
              <output class="idl-count" id="idl-count" aria-live="polite">5</output>
              <button type="button" class="idl-step" id="idl-plus" aria-label="One more player">+</button>
            </div>
          </div>
          <input type="radio" name="idl-deck" value="${tag}" checked hidden>
          <label class="idl-switch">
            <input type="checkbox" id="idl-hint" checked>
            <span class="idl-track" aria-hidden="true"></span>
            <span class="idl-switch-text"><strong>Imposter hint</strong><span>The imposter is told what kind of word it is.</span></span>
          </label>
          <button type="button" class="btn" id="idl-deal">Deal the round (5 players)</button>
          <p class="note idl-err" id="idl-err" role="alert" hidden></p>
          <noscript><p class="note">The dealer needs JavaScript switched on.</p></noscript>
        </section>

        <section class="idl-screen" id="idl-pass" hidden>
          <p class="label" id="idl-round">Round 1</p>
          <p class="idl-sub">Pass the phone to</p>
          <p class="idl-name" id="idl-pass-name" tabindex="-1">Player 1</p>
          <p class="note">${t.peek}</p>
          <button type="button" class="btn" id="idl-peek">Tap to see your role</button>
        </section>

        <section class="idl-screen" id="idl-secret" hidden>
          <div class="idl-card" id="idl-card" tabindex="-1"></div>
          <button type="button" class="btn" id="idl-next">Pass to the next player</button>
        </section>

        <section class="idl-screen" id="idl-talk" hidden>
          <p class="idl-title" id="idl-talk-title" tabindex="-1">Talk, then vote</p>
          <p class="idl-body" id="idl-talk-body"></p>
          <p class="idl-starter" id="idl-starter"></p>
          <p class="note">${t.caught}</p>
          <button type="button" class="btn" id="idl-reveal">Reveal the imposter</button>
        </section>

        <section class="idl-screen" id="idl-result" hidden>
          <p class="label">The imposter was</p>
          <p class="idl-name" id="idl-res-name" tabindex="-1"></p>
          <p class="label" id="idl-res-label"></p>
          <p class="idl-word" id="idl-res-word"></p>
          <p class="idl-body" id="idl-res-hint" hidden></p>
          <button type="button" class="btn" id="idl-new">New round</button>
          <div class="uni-once" id="idl-once" hidden>
            <p class="idl-title">Nine more games in the app</p>
            <a class="btn btn--ghost" id="idl-get" href="/get/?c=${tag}">Get Antics free</a>
            <p class="note" id="idl-offer" hidden>${t.offer}</p>
          </div>
          <button type="button" class="btn btn--ghost" id="uni-share">${t.share}</button>
          <p class="note uni-link" id="uni-link" role="status" hidden><span id="uni-copied"></span> <a class="inline" href="${url}">${url.replace('https://', '')}</a></p>
          <button type="button" class="btn btn--ghost" id="idl-settings">Change settings</button>
        </section>

      </div>
      <p class="tool-note">${t.missing} <a href="${esc(mail)}">${t.tell}</a></p>
    </div>

    <div class="tool-body prose">
      <section class="section tone-cyan" id="how-it-works">
        <h2>How to play</h2>
        <ol class="stack steps">
${t.steps.map((x) => `          <li>${x}</li>`).join('\n')}
        </ol>
      </section>

      <footer class="site-foot">
        ${t.made.replace('Antics', '<a href="/">Antics</a>')} · <a href="/privacy.html">Privacy</a>
      </footer>
    </div>
  </main>
  </div>
  <script src="/imposter-game/dealer.js?v=20261231"></script>
  <script>
  // "${t.share}": the phone's share sheet, or the plain link
  // (copied where the browser allows it) when there is no share sheet.
  (function () {
    var btn = document.getElementById('uni-share'), box = document.getElementById('uni-link');
    var url = box.querySelector('a').href, title = document.title;
    function plain() {
      var say = document.getElementById('uni-copied');
      say.textContent = 'Send them this link:';
      box.hidden = false;
      try { navigator.clipboard.writeText(url).then(function () { say.textContent = 'Link copied. Paste it in the chat:'; }, function () {}); } catch (e) {}
    }
    btn.addEventListener('click', function () {
      if (!navigator.share) { plain(); return; }
      try {
        navigator.share({ title: title, text: title + ': one phone, one secret word, one imposter.', url: url })
          .catch(function (e) { if (!e || e.name !== 'AbortError') plain(); });
      } catch (e) { plain(); }
    });
  })();
  </script>
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "66eb3dccc88d447ba345b48a8d5e2bb3"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}

// ---- the share picture, 1200 x 630 ---------------------------------------------
function pictureHtml(u) {
  const font = pathToFileURL(join(ROOT, 'fonts', 'bricolage-800-latin.woff2')).href;
  const longest = Math.max(...`${u.short} Imposter`.split(' ').map((w) => w.length));
  // a two-word name that fits one line ("Queen Mary") keeps clear of the panel
  const oneLine = u.short.includes(' ') && u.short.length <= 12 ? u.short.length : 0;
  const size = Math.min(116, Math.floor(980 / longest), oneLine ? Math.floor(1000 / oneLine) : 116);
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
@font-face{font-family:B;font-weight:800;src:url("${font}") format("woff2")}
*{box-sizing:border-box;margin:0}
html,body{overflow:hidden;background:#0E0A1F}
body{width:1200px;height:630px;color:#fff;position:relative;font-family:B}
h1{position:absolute;left:64px;top:64px;width:600px;font:800 ${size}px/0.98 B;letter-spacing:-0.02em}
.s{position:absolute;left:64px;top:424px;width:560px;font:700 30px/40px Arial,Helvetica,sans-serif;color:#D9D3F0}
.w{position:absolute;left:64px;top:530px;font:800 40px/48px B}
.p{position:absolute;left:688px;top:72px;width:448px;height:486px;border-radius:28px;background:#1C1535;border:2px solid rgba(255,255,255,.12);padding:0 40px;display:flex;flex-direction:column;justify-content:center;text-align:center}
.p b{font:800 66px/66px B;letter-spacing:-0.02em;color:#B8FF3D}
.p span{margin-top:28px;font:700 28px/38px Arial,Helvetica,sans-serif}
</style></head><body>
<h1>${esc(u.short)} Imposter</h1>
<div class="s">One phone. One secret word.<br>Free in your browser.</div><div class="w">ANTICS</div>
<div class="p"><b>You&rsquo;re the imposter</b><span>Everyone else knows the word. ${LOCAL ? 'You do not.' : 'Blend in.'}</span></div>
</body></html>`;
}
function shoot(u) {
  const dir = mkdtempSync(join(tmpdir(), 'uni-og-'));
  try {
    writeFileSync(join(dir, 'card.html'), pictureHtml(u));
    const png = join(dir, 'card.png');
    // One Chrome at a time; it closes itself when the picture is taken.
    const r = spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--force-device-scale-factor=1',
      '--allow-file-access-from-files', '--window-size=1200,630', '--virtual-time-budget=2000', `--user-data-dir=${join(dir, 'prof')}`,
      `--screenshot=${png}`, pathToFileURL(join(dir, 'card.html')).href], { timeout: 60000, encoding: 'utf8' });
    if (!existsSync(png)) throw new Error(`no picture for ${u.slug}: ${r.error || (r.stderr || '').slice(-300)}`);
    const body = readFileSync(png);
    const w = body.readUInt32BE(16), h = body.readUInt32BE(20);
    if (w !== 1200 || h !== 630) throw new Error(`picture for ${u.slug} is ${w} x ${h}, not 1200 x 630`);
    put(`img/og/${SET.dir}-${u.slug}.png`, body);
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

// ---- write -----------------------------------------------------------------------
for (const u of unis) {
  if (ONLY && u.slug !== ONLY) continue;
  if (has('--pictures')) shoot(u);
  const rel = `/img/og/${SET.dir}-${u.slug}.png`;
  const own = existsSync(join(OUT, rel));
  if (!own) console.warn(`${u.slug}: no picture of its own yet, using /img/og-card.png (run with --pictures)`);
  // the name is on every card ("Category: Travel"), so a town must not claim its name there
  put(`${SET.dir}/${u.slug}/words.json`, JSON.stringify({ decks: [{ id: `${SET.dir}-${u.slug}`, name: LOCAL ? 'Travel' : u.short, kind: 'word', words: u.words.map((x) => [x.w.replace(/'/g, '\u2019'), cap(x.kind)]) }] }, null, 1) + '\n');
  put(`${SET.dir}/${u.slug}/index.html`, page(u, own ? rel : '/img/og-card.png'));
}
if (!ONLY && existsSync(join(OUT, SET.dir))) {
  for (const d of readdirSync(join(OUT, SET.dir), { withFileTypes: true })) {
    if (d.isDirectory() && !seen.has(d.name)) console.warn(`${SET.dir}/${d.name}/ is not in the data file any more; it was left alone`);
  }
}
console.log(`${ONLY ? 1 : unis.length} ${SET.many} checked`);
