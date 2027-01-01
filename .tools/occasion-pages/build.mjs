#!/usr/bin/env node
// ---------------------------------------------------------------------------
// OCCASION PAGES (11 Dec 2026, feat/occasion-playable-1211).
//
// Makes the occasion pages playable the way the New Year's Eve pages are:
// the shared /js/generator.js card dealer, fed an inline
// window.ANTICS_QUESTIONS deck. An occasion suits four games, so each page
// carries four mounts (class "antics-gen", one per game) and a row of game
// buttons above them (/js/occasion.js, css/site.css section 33).
//
//   kind 'existing'  a hand-written page (/hen-do-games/, /stag-do-games/,
//                    /girls-night-games/). Only the text between its
//                    <!-- occasion:player --> and <!-- occasion:deck -->
//                    markers is written; every other line stays as edited
//                    by hand.
//   kind 'new'       a page this script writes whole (<slug>/index.html).
//
// THE CARD RULE: every card is typed in pages.mjs exactly as the site
// already publishes it, and the build REFUSES (writing nothing) any card
// whose text is not already on an English page or in js/questions*.js on
// origin/main. So no card is new and none is reworded. Also refused: a card
// with a drink, kissing or sex word; a card twice on one page; a game with
// fewer than 8 cards; an em or en dash, "drinking game" or an age rating
// anywhere in what the build writes; a drink word anywhere on a new page; a
// link to a page that does not exist; a /get tag outside /get's rule.
//
// DRINK PROSE (11 Dec 2026, Guy: "its fine to talk about drinking on the web
// just the app itself cant tell people to drink"). Page prose, never a card,
// may talk about drinking, but only inside content marked in pages.mjs: a
// section or FAQ item with drinks: true, or a section's drinkNote (html
// appended to that section). The page-wide drink-word and "drinking game"
// checks run on the page built WITHOUT that marked content, so nothing
// unmarked can slip through; the marked content gets its own check (no
// chugging, downing, shots or binge words, no dash, no age rating), and a
// drinks section must link /party-games-without-drinking/. CARD_BAN and the
// card checks are unchanged.
//
//   node .tools/occasion-pages/build.mjs           build and write
//   node .tools/occasion-pages/build.mjs --check   write nothing; exit 1 if
//                                                  any file would change
//   --date <YYYY-MM-DD>  lastmod for the sitemap lines this run adds or
//                        moves (default: today in London)
// ---------------------------------------------------------------------------

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const HERE = path.dirname(fileURLToPath(import.meta.url));   // a checkout path may hold spaces
const ROOT = path.resolve(HERE, '..', '..');
const argv = process.argv.slice(2);
const CHECK = argv.includes('--check');
const di = argv.indexOf('--date');
const TODAY = di > -1 ? argv[di + 1] : new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
const { PAGES } = await import(pathToFileURL(path.join(HERE, 'pages.mjs')).href);
const fails = [];
const fail = (where, msg) => fails.push(`${where}: ${msg}`);

// ---- 1. The public corpus: origin/main, English pages and the site pools --
const GIT = process.env.GIT || 'git';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'occasion-corpus-'));
execFileSync('/bin/sh', ['-c', `"${GIT}" -C "${ROOT}" archive origin/main | tar -x -C "${tmp}"`]);
const SKIP = new Set(['es', 'pt', 'de', 'fr', 'it', 'nl', 'pl', 'cs', 'sv', '.tools', 'docs', 'party-data', 'node_modules']);
const norm = (s) => s.replace(/\\"/g, '"').replace(/<[^>]+>/g, ' ')
  .replace(/&rsquo;|&lsquo;|&#39;|&#x27;|[‘’]/g, "'").replace(/&ldquo;|&rdquo;|&quot;|[“”]/g, '"')
  .replace(/&hellip;/g, '…').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
  .toLowerCase().replace(/\s+/g, ' ');
let raw = '';
(function walk(dir, top) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!(top && SKIP.has(e.name))) walk(path.join(dir, e.name), false); }
    else if (/\.html$/.test(e.name) || /^questions(-clean)?\.js$/.test(e.name)) raw += fs.readFileSync(path.join(dir, e.name), 'utf8') + '\n';
  }
})(tmp, true);
fs.rmSync(tmp, { recursive: true, force: true });
const CORPUS = norm(raw);

// ---- 2. Rules --------------------------------------------------------------
const GAMES = [
  ['mlt', 'Most Likely To'], ['nhie', 'Never Have I Ever'], ['wyr', 'Would You Rather'], ['tod', 'Truth or Dare'],
];
const CARD_BAN = /\b(drink\w*|drunk|sips?|sipping|shots?|down it|chug\w*|pre-?game\w*|pre-?drinks|booze\w*|beers?|wine|pints?|vodka|tequila|cocktails?|hangovers?|hungover|sex\w*|naked|nude|kiss\w*|snog\w*|horny|one-night|body count|onlyfans|strip\w*|twerk\w*)\b/i;
const DRINK_PROSE_BAN = /\b(chug\w*|down it|downing|downed|shots?|binge\w*|wasted|hammered|blackout|pre-?game\w*|fastest|race to)\b/i;
const PAGE_BAN = /\b(drink\w*|drunk|sips?|sipping|shots?|down it|chug\w*|pre-?game\w*|pre-?drinks|booze\w*|hangovers?|hungover)\b/i;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');
const cardHtml = (game, c) => game === 'wyr' ? esc(c).replace(', or ', ', <em>or</em> ') : esc(c);

function checkCards(p) {
  const seen = new Set();
  for (const [g, name] of GAMES) {
    const deck = p.decks[g] || [];
    if (deck.length < 8) fail(p.slug, `${name}: ${deck.length} cards; a game needs 8 or more`);
    for (const c of deck) {
      const n = norm(c).trim();
      if (!CORPUS.includes(n)) fail(p.slug, `not already public on the site: "${c}"`);
      if (CARD_BAN.test(c)) fail(p.slug, `banned word in card: "${c}"`);
      if (/[\u2013\u2014]/.test(c)) fail(p.slug, `dash in card: "${c}"`);
      if (seen.has(n)) fail(p.slug, `card twice on the page: "${c}"`);
      seen.add(n);
    }
  }
}

// ---- 3. The parts every page shares ------------------------------------------
function player(p) {
  const btns = GAMES.map(([g, name], i) =>
    `          <button class="occ-game${i ? '' : ' is-on'}" type="button" data-show="play-${g}" aria-pressed="${i ? 'false' : 'true'}">${name}</button>`).join('\n');
  const mounts = GAMES.map(([g, name], i) =>
    `        <div id="play-${g}" class="antics-gen" data-game="${g}" data-cta="${p.tag}" data-label="${attr(p.label + ' ' + name)}"${i ? ' hidden' : ''}>Loading the cards&hellip;</div>`).join('\n');
  return `<!-- occasion:player -->
    <div class="tool">
      <div class="occ-play" id="play">
        <div class="occ-games" role="group" aria-label="Pick a game">
${btns}
        </div>
${mounts}
      </div>
      <p class="tool-note">${p.toolNote}</p>
    </div>
    <!-- /occasion:player -->`;
}
function deckScript(p) {
  const deck = {};
  for (const [g] of GAMES) deck[g] = p.decks[g];
  const n = GAMES.reduce((a, [g]) => a + p.decks[g].length, 0);
  return `<!-- occasion:deck -->
<script>
// The player's decks: ${n} cards, built by .tools/occasion-pages/build.mjs from
// .tools/occasion-pages/pages.mjs. Every card is already public on the site,
// word for word; generator.js shuffles each game. Edit pages.mjs and rebuild.
window.ANTICS_QUESTIONS = ${JSON.stringify(deck, null, 2)};
</script>
<script src="/js/generator.js"></script>
<script src="/js/occasion.js"></script>
<!-- /occasion:deck -->`;
}
const TONES = ['tone-purple', 'tone-pink', 'tone-lime', 'tone-cyan'];
function cardLists(p) {
  return GAMES.map(([g, name], i) => `      <section class="tier-card ${TONES[i]}" id="cards-${g}" aria-labelledby="cards-${g}-h">
        <h2 id="cards-${g}-h"><span class="tier">FROM THE ANTICS DECK</span> ${esc(p.listHeads[g])}</h2>
        <ol class="stack">
${p.decks[g].map((c) => `          <li>${cardHtml(g, c)}</li>`).join('\n')}
        </ol>
      </section>`).join('\n\n');
}
const ld = (o) => JSON.stringify(o, null, 2).split('\n').map((l) => '  ' + l).join('\n');

// ---- 4. A new page, whole -----------------------------------------------------
// The page without its marked drink prose: what the page-wide checks read.
const dry = (p) => ({ ...p,
  sections: p.sections.filter((s) => !s.drinks).map((s) => ({ ...s, drinkNote: undefined })),
  faq: p.faq.filter((f) => !f.drinks) });
function checkDrinkProse(p) {
  const sections = p.sections || [], faq = p.faq || [];
  const bits = [
    ...sections.filter((s) => s.drinks).map((s) => [s.id, s.h2 + ' ' + s.toc + ' ' + s.html]),
    ...sections.filter((s) => s.drinkNote).map((s) => [s.id + ' note', s.drinkNote]),
    ...faq.filter((f) => f.drinks).map((f) => ['faq', f.q + ' ' + f.a]),
  ];
  if (bits.length && p.kind !== 'new') fail(p.slug, 'drink prose is for new pages only');
  for (const [where, t] of bits) {
    if (DRINK_PROSE_BAN.test(t)) fail(p.slug, `${where}: not on drink prose: ${t.match(DRINK_PROSE_BAN)[0]}`);
    if (/[\u2013\u2014]/.test(t)) fail(p.slug, `${where}: dash in drink prose`);
    if (/\b1[78]\+/.test(t)) fail(p.slug, `${where}: age rating in drink prose`);
  }
  for (const s of sections.filter((x) => x.drinks)) {
    if (!s.html.includes('href="/party-games-without-drinking/"')) fail(p.slug, `${s.id}: a drinks section must link /party-games-without-drinking/`);
  }
}

function page(p) {
  const url = `https://anticsapp.com/${p.slug}/`;
  const toc = [...p.sections.map((s) => [s.id, s.toc]), ['cards-mlt', 'Every card'], ['faq', 'FAQ']];
  const toneAt = (i) => ['tone-cyan', 'tone-orange', 'tone-purple', 'tone-lime', 'tone-pink'][i % 5];
  return `<!DOCTYPE html>
<html lang="${p.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="apple-itunes-app" content="app-id=6787743558">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${attr(p.description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:site_name" content="Antics">
  <meta property="og:title" content="${attr(p.ogTitle)}">
  <meta property="og:description" content="${attr(p.description)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="https://anticsapp.com/img/og-card.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://anticsapp.com/img/og-card.png">
  <script type="application/ld+json">
${ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Antics', item: 'https://anticsapp.com/' },
    { '@type': 'ListItem', position: 2, name: p.crumb, item: url }] })}
  </script>
  <script type="application/ld+json">
${ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map((f) => ({
    '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') } })) })}
  </script>
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/img/favicon-16.png">
  <link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta name="theme-color" content="#0E0A1F">
  <link rel="stylesheet" href="/js/generator.css">
  <link rel="stylesheet" href="/css/site.css">
  <link rel="preload" href="/fonts/bricolage-800-latin.woff2" as="font" type="font/woff2" crossorigin>
  <script src="/js/deal.js" defer></script>
  <script src="/js/tap-guard.js" defer></script>
</head>
<body class="has-installbar">
<a class="skip" href="#main">Skip to content</a>
<div class="page">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/"><img src="/img/icon-192.png" alt="" width="32" height="32">Antics: the party games app</a> <span class="crumb-step"><span aria-hidden="true">›</span>&nbsp;${esc(p.crumb)}</span></nav>
<main id="main" tabindex="-1">
<article>

  <div class="hero">
    <header class="page-head">
      <h1>${esc(p.h1)}</h1>
      <p class="standfirst">${p.lead}</p>
    </header>
    ${player(p)}
  </div>

  <div class="guide-body">
    <nav class="toc" aria-label="On this page">
      <span class="label">On this page</span>
      <ol>
${toc.map(([id, t], i) => `        <li class="${toneAt(i)}"><a href="#${id}">${esc(t)}</a></li>`).join('\n')}
      </ol>
    </nav>

    <div class="prose">
${p.intro.map((x) => `      <p>${x}</p>`).join('\n')}

${p.sections.map((s, i) => `      <section class="section ${toneAt(i)}" id="${s.id}">
        <h2>${esc(s.h2)}</h2>
${(s.html.trim() + (s.drinkNote ? '\n' + s.drinkNote.trim() : '')).split('\n').map((l) => '        ' + l.trim()).join('\n')}
      </section>`).join('\n\n')}

      <p class="midcta tone-pink">${p.midcta} <a href="/get/?c=${p.tag}">Get Antics free</a> on iPhone or Android.</p>

${cardLists(p)}

      <section class="section faq tone-purple" id="faq">
        <h2>Common questions</h2>
${p.faq.map((f) => `        <h3>${esc(f.q)}</h3>\n        <p>${f.a}</p>`).join('\n')}
      </section>

      <div class="cta-block">
        <img class="cta-icon" src="/img/icon-192.png" alt="" width="56" height="56" loading="lazy">
        <h2>${esc(p.ctaH)}</h2>
        <p>${p.ctaP}</p>
        <a class="cta" href="/get/?c=${p.tag}">Get Antics free</a>
      </div>

      <nav class="guides tone-cyan" aria-label="More free guides">
        <strong>More free guides</strong>
        <ul class="link-list">
${p.related.map(([h, t]) => `          <li><a href="${h}">${esc(t)}</a></li>`).join('\n')}
        </ul>
      </nav>
    </div>
  </div>
</article>
</main>

  <footer class="site-foot">
    <a href="/">Antics: the party games app</a> · <a href="/privacy.html">Privacy</a> · <a href="/support/">Support</a>
  </footer>
</div>

<aside class="installbar" aria-label="Get the app">
  <img src="/img/icon-192.png" alt="" width="40" height="40">
  <p><strong>Antics</strong><span>The party games app</span></p>
  <a class="btn btn--sm" href="/get/?c=${p.tag}">Get Antics free</a>
</aside>

<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "66eb3dccc88d447ba345b48a8d5e2bb3"}'></script><!-- End Cloudflare Web Analytics -->
${deckScript(p)}
</body>
</html>
`;
}

// ---- 5. Build, check, write ------------------------------------------------------
const out = [];
for (const p of PAGES) {
  if (!/^[a-z0-9-]+$/.test(p.slug)) fail(p.slug, 'bad slug');
  if (!/^[a-z0-9-]{1,27}$/.test(p.tag)) fail(p.slug, `tag "${p.tag}" breaks /get's rule once generator.js adds -play`);
  checkCards(p);
  checkDrinkProse(p);
  if (fails.length) continue;
  const file = path.join(ROOT, p.slug, 'index.html');
  let html, written, checked;
  if (p.kind === 'existing') {
    html = fs.readFileSync(file, 'utf8');
    const a = /<!-- occasion:player -->[\s\S]*?<!-- \/occasion:player -->/, b = /<!-- occasion:deck -->[\s\S]*?<!-- \/occasion:deck -->/;
    if (!a.test(html) || !b.test(html)) { fail(p.slug, 'markers missing'); continue; }
    html = html.replace(a, () => player(p)).replace(b, () => deckScript(p));
    written = checked = player(p) + deckScript(p);
  } else {
    html = written = page(p);
    checked = page(dry(p));
    const prose = checked.replace(/<script>[\s\S]*?<\/script>/, '');
    if (PAGE_BAN.test(prose)) fail(p.slug, `unmarked drink word on the page: ${prose.match(PAGE_BAN)[0]}`);
  }
  const bad = [[/[\u2013\u2014]/, 'an em or en dash'], [/\b1[78]\+/, 'an age rating']];
  for (const [re, what] of bad) if (re.test(written)) fail(p.slug, `writes ${what}`);
  if (/drinking game/i.test(checked)) fail(p.slug, 'writes "drinking game" outside marked drink prose');
  for (const m of written.matchAll(/href="\/get\/\?c=([^"]*)"/g)) if (m[1] !== p.tag) fail(p.slug, `stray /get tag ${m[1]}`);
  for (const m of written.matchAll(/href="(\/[^"#?]*)/g)) {
    const t = m[1];
    if (t === '/' || PAGES.some((q) => `/${q.slug}/` === t)) continue;
    if (!fs.existsSync(path.join(ROOT, t.endsWith('/') ? t + 'index.html' : t))) fail(p.slug, `link to ${t} does not resolve`);
  }
  out.push({ p, file, html, n: GAMES.map(([g]) => p.decks[g].length) });
}
if (fails.length) { console.error('REFUSED, nothing written:\n  ' + fails.join('\n  ')); process.exit(1); }

let differ = 0;
for (const { p, file, html, n } of out) {
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === html;
  if (CHECK) { if (!same) { differ++; console.log(`DIFFERS ${p.slug}/index.html`); } continue; }
  if (!same) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html); }
  console.log(`${same ? 'same   ' : 'wrote  '} /${p.slug}/  (${GAMES.map(([g], i) => `${g} ${n[i]}`).join(', ')})`);
}

// Sitemap: one line per new page; an existing occasion page's line gets
// today's lastmod once (its main content changed). No other line is touched.
const smPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
const before = sm;
for (const { p } of out) {
  const loc = `<loc>https://anticsapp.com/${p.slug}/</loc>`;
  if (!sm.includes(loc)) sm = sm.replace('</urlset>', `  <url>${loc}<lastmod>${TODAY}</lastmod></url>\n</urlset>`);
  else if (p.kind === 'existing' && p.bumpLastmod) sm = sm.replace(new RegExp(`(${loc.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}<lastmod>)[0-9-]+(</lastmod>)`), `$1${p.bumpLastmod}$2`);
}
if (sm !== before) { if (CHECK) { differ++; console.log('DIFFERS sitemap.xml'); } else { fs.writeFileSync(smPath, sm); console.log('sitemap.xml updated'); } }

// Inbound links from a hand-written page.
for (const { p } of out) {
  if (p.kind !== 'new') continue;
  const NEW = new Set(PAGES.filter((q) => q.kind === 'new').map((q) => path.join(ROOT, q.slug, 'index.html')));
  const linked = execFileSync('/bin/sh', ['-c', `grep -rl --include=index.html 'href="/${p.slug}/"' "${ROOT}" || true`])
    .toString().split('\n').filter((f) => f && !NEW.has(f));
  if (!linked.length) console.log(`WARN /${p.slug}/ has no inbound link from a hand-written page yet`);
}
if (CHECK) { console.log(differ ? `${differ} file(s) differ` : 'up to date'); process.exit(differ ? 1 : 0); }
