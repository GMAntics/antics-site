#!/usr/bin/env node
// ---------------------------------------------------------------------------
// PLAYABLE PAGES GENERATOR (11 Dec 2026, feat/playable-pages-1211).
//
// One page per real search ("new year's eve never have i ever", "would you
// rather questions for work"), each one playable in the browser: the same
// /js/generator.js card dealer /christmas-truth-or-dare/ uses, fed a deck
// chosen for that page, plus every card written out as HTML, a short how to
// play, page-specific sections and an FAQ. The layout is copied from
// /christmas-truth-or-dare/ (tool-layout, .agen mount, inline
// window.ANTICS_QUESTIONS, installbar), so nothing new is invented.
//
// Pages are data: .tools/playable-pages/pages.mjs. Each card is a reference,
// never text typed here, so no card can be reworded on the way to the site:
//   nhie:118  mlt:5  wyr:18  truth:253  dare:204   an app card, by index into
//                                                   the app's own source array
//   clean-wyr:4  clean-mlt:5  clean-nhie:3         a card from the site's own
//                                                   public clean pool,
//                                                   js/questions-clean.js
//
// THE CARD RULE (the rule the site's existing pages follow; the build REFUSES
// any page that breaks it, writing nothing):
//   an app card is allowed only if it is NOT retired and NOT a Halloween
//   window card, AND it is one of
//     (a) free:      listed in src/monetization/freeTier.ts FREE_CARDS
//     (b) Christmas: a Christmas window card in src/data/seasonal.ts, free to
//                    every player from 1 Dec to 1 Jan and already published
//                    on /christmas-truth-or-dare/ and the #christmas lists
//     (c) public:    its text already appears on an English page of the site
//                    that this generator did NOT write (so a page can never
//                    vouch for itself)
//   a clean-pool card is public by definition (it ships in js/questions-clean.js).
// Also refused: a card used on two generated pages; a page with fewer than 20
// or more than 40 cards; an em or en dash anywhere in a page; "drinking game",
// "18+" or "17+" anywhere in a page; a card that names a drink; a /get link
// whose ?c= tag is not seo-<tag> or breaks /get's [a-z0-9-]{1,32} rule.
//
// Usage (from anywhere):
//   node .tools/playable-pages/build.mjs                 build every page
//   node .tools/playable-pages/build.mjs --only <slug>   build one page
//   node .tools/playable-pages/build.mjs --check         build in memory, write
//                                                        nothing, exit 1 if any
//                                                        file on disk differs
//   --app <path>   the Antics app repo (default /Users/guymatthews/Antics)
//   --ref <ref>    the app ref to read cards from (default origin/party-only)
//   --date <YYYY-MM-DD>  lastmod for sitemap lines this run ADDS (default:
//                        today in London). Existing sitemap lines are never
//                        touched.
// It reads the app repo with `git show` (never its working tree), writes only
// <slug>/index.html for each page and new <url> lines in sitemap.xml, and
// prints a warning for any page no other page links to yet (link it from a
// hub by hand: the hub edit is a human call, not a generated one).
// ---------------------------------------------------------------------------

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf(name); return i > -1 ? argv[i + 1] : def; };
const APP = opt('--app', '/Users/guymatthews/Antics');
const REF = opt('--ref', 'origin/party-only');
const ONLY = opt('--only', null);
const CHECK = argv.includes('--check');
const TODAY = opt('--date', new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date()));

const { PAGES } = await import(path.join(HERE, 'pages.mjs'));
const fails = [];
const fail = (where, msg) => fails.push(`${where}: ${msg}`);

// ---- 1. The app's card arrays, read from REF through git show -------------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'antics-cards-'));
const APP_FILES = {
  nhie: 'src/data/neverHaveIEver.ts', mlt: 'src/data/mostLikelyTo.ts', wyr: 'src/data/wouldYouRather.ts',
  tod: 'src/data/truthOrDare.ts', free: 'src/monetization/freeTier.ts', seasonal: 'src/data/seasonal.ts',
  retired: 'src/data/retired.ts',
};
// $GIT, else git on PATH, else the Command Line Tools copy (the /usr/bin/git
// shim refuses to run while an Xcode update's licence is unaccepted).
const GIT = process.env.GIT || ['git', '/Library/Developer/CommandLineTools/usr/bin/git'].find((g) => {
  try { execFileSync(g, ['--version'], { stdio: 'ignore' }); return true; } catch { return false; }
});
if (!GIT) { console.error('No working git found: set GIT=/path/to/git'); process.exit(1); }
const mods = {};
for (const [k, rel] of Object.entries(APP_FILES)) {
  const src = execFileSync(GIT, ['-C', APP, 'show', `${REF}:${rel}`], { encoding: 'utf8', maxBuffer: 64 << 20 });
  const out = path.join(tmp, path.basename(rel));
  fs.writeFileSync(out, src);
  mods[k] = await import(out);   // Node's native type stripping (Node 22.6+), as the app's ops tests do
}
fs.rmSync(tmp, { recursive: true, force: true });
const { FREE_CARDS } = mods.free, { SEASONAL_CARDS } = mods.seasonal, { RETIRED_CARDS } = mods.retired;
const DECKS = {
  nhie:  { key: 'neverHaveIEver', arr: mods.nhie.neverHaveIEverPrompts },
  mlt:   { key: 'mostLikelyTo',   arr: mods.mlt.mostLikelyToPrompts },
  wyr:   { key: 'wouldYouRather', arr: mods.wyr.wouldYouRatherPrompts },
  truth: { key: 'truths',         arr: mods.tod.truths },
  dare:  { key: 'dares',          arr: mods.tod.dares },
};
globalThis.window = {};
await import(path.join(ROOT, 'js', 'questions-clean.js'));
const CLEAN = globalThis.window.ANTICS_QUESTIONS_CLEAN;

// ---- 2. The public corpus: English site pages this generator did not write
const GENERATED = new Set(PAGES.map((p) => p.slug));
const LANG_DIRS = new Set(['es', 'pt', 'de', 'fr', 'it', 'nl', 'pl', 'cs', 'sv', '.git', '.tools', 'node_modules', 'docs']);
const norm = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&rsquo;|&lsquo;|&#39;|[‘’]/g, "'")
  .replace(/&ldquo;|&rdquo;|&quot;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
  .toLowerCase().replace(/\s+/g, ' ');
let corpus = '';
(function walk(dir, top) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (top && (LANG_DIRS.has(e.name) || GENERATED.has(e.name))) continue;
      walk(path.join(dir, e.name), false);
    } else if (/\.(html|js)$/.test(e.name)) corpus += fs.readFileSync(path.join(dir, e.name), 'utf8') + '\n';
  }
})(ROOT, true);
const CORPUS = norm(corpus);

// ---- 3. Card text ----------------------------------------------------------
const NEAR = 'the person on your left', NEXT = 'the next person along';
function fill(s) {
  return s.replace(/^\{player\}/, NEAR.charAt(0).toUpperCase() + NEAR.slice(1))
    .replace(/\{player\}/g, NEAR).replace(/\{player2\}/g, NEXT);
}
const lcFirst = (s) => (/^[A-Z][a-z]/.test(s) && !/^(I|Santa|Christmas|New|Netflix|Spotify|Amazon)\b/.test(s)) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
function wyrText(c) {   // the shape js/questions.js and /would-you-rather-questions/ already use
  const a = c.a.replace(/[.?!]+$/, ''), b = c.b.replace(/[.?!]+$/, '');
  return { plain: `${a}, or ${lcFirst(b)}?`, html: `${esc(a)}, <em>or</em> ${esc(lcFirst(b))}?` };
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const status = (deck, i) => {
  const k = DECKS[deck].key;
  if ((RETIRED_CARDS[k] || []).includes(i)) return 'retired';
  if ((FREE_CARDS[k] || []).includes(i)) return 'free';
  const s = SEASONAL_CARDS[k] || {};
  if ((s.halloween || []).includes(i)) return 'halloween';
  if ((s.christmas || []).includes(i)) return 'christmas';
  return 'premium';
};
const DRINK = /\b(drink|drinks|drinking|drunk|shot|shots|pint|pints|beer|wine|vodka|tequila|pre-drinks|hungover|hangover)\b/i;

function resolve(page, ref) {
  const m = /^(clean-)?(nhie|mlt|wyr|truth|dare):(\d+)$/.exec(ref);
  if (!m) { fail(page.slug, `bad card ref ${ref}`); return null; }
  const [, clean, deck, n] = m, i = Number(n);
  let plain, html, kind = deck;
  if (clean) {
    const pool = CLEAN[{ nhie: 'nhie', mlt: 'mlt', wyr: 'wyr', truth: 'tod', dare: 'tod' }[deck]];
    if (!pool || pool[i] == null) { fail(page.slug, `${ref} does not exist`); return null; }
    plain = pool[i]; html = esc(plain);
    if (deck === 'wyr') html = esc(plain).replace(/, or /, ', <em>or</em> ');
  } else {
    const raw = DECKS[deck].arr[i];
    if (raw == null) { fail(page.slug, `${ref} does not exist in ${REF}`); return null; }
    const st = status(deck, i);
    if (st === 'retired' || st === 'halloween') { fail(page.slug, `${ref} is ${st}`); return null; }
    if (deck === 'wyr') ({ plain, html } = wyrText(raw));
    else { plain = fill(raw); html = esc(plain); }
    if (st === 'premium') {
      const probe = norm(deck === 'wyr' ? raw.a : fill(raw)).replace(/[.?!"]+$/, '').trim();
      const probeB = deck === 'wyr' ? norm(lcFirst(raw.b)).replace(/[.?!"]+$/, '').trim() : '';
      if (probe.length < 12 || !CORPUS.includes(probe) || (probeB && !CORPUS.includes(probeB))) {
        fail(page.slug, `${ref} is a premium card not already public on the site: "${plain}"`); return null;
      }
    }
  }
  if (DRINK.test(plain)) fail(page.slug, `${ref} names a drink: "${plain}"`);
  if (deck === 'truth' || deck === 'dare') kind = deck;
  return { ref, deck, kind, plain, html };
}

// The written list follows the site's question pages: the sentence start is
// said once above the list ("Never have I ever…") and each item is the card
// as the app prints it. The widget adds the same start to each dealt card.
const STEM = { nhie: 'Never have I ever&hellip;', wyr: 'Would you rather&hellip;', mlt: 'Who&rsquo;s most likely to&hellip;', tod: '' };

// ---- 4. The page -------------------------------------------------------------
const TONES = ['tone-lime', 'tone-cyan', 'tone-pink', 'tone-orange', 'tone-purple'];
const json = (o) => JSON.stringify(o, null, 2).replace(/\n/g, '\n  ');
function render(p, cards) {
  const url = `https://anticsapp.com/${p.slug}/`;
  const tag = `seo-${p.tag}`;
  const crumbs = [{ name: 'Antics', item: 'https://anticsapp.com/' }];
  if (p.parent) crumbs.push({ name: p.parent.name, item: 'https://anticsapp.com' + p.parent.href });
  crumbs.push({ name: p.crumb, item: url });
  const app = {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: `Antics ${p.crumb}`, url,
    applicationCategory: 'GameApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true, featureList: p.features,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' },
    publisher: { '@type': 'Organization', name: 'Antics', url: 'https://anticsapp.com/' },
  };
  const bc = { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })) };
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') } })) };

  const groups = p.groups || [{ h3: null, kinds: null }];
  const lists = groups.map((g) => {
    const items = cards.filter((c) => !g.kinds || g.kinds.includes(c.kind));
    return (g.h3 ? `        <h3>${g.h3}</h3>\n` : '') + (STEM[p.game] ? `        <p class="copy"><strong>${STEM[p.game]}</strong></p>\n` : '') +
      `        <ol class="stack">\n${items.map((c) => `            <li>${c.html}</li>`).join('\n')}\n        </ol>`;
  }).join('\n');

  let tone = 0;
  const nextTone = () => TONES[tone++ % TONES.length];
  const sections = (p.sections || []).map((s) =>
    `      <section class="section ${nextTone()}" id="${s.id}">\n        <h2>${s.h2}</h2>\n${s.html.trim().split('\n').map((l) => '        ' + l.trim()).join('\n')}\n      </section>`).join('\n\n');

  const crumbHtml = `<a href="/"><img src="/img/icon-192.png" alt="" width="32" height="32">Antics: the party games app</a>` +
    (p.parent ? ` <span class="crumb-step"><span aria-hidden="true">&rsaquo;</span>&nbsp;<a href="${p.parent.href}">${p.parent.name}</a></span>` : '') +
    ` <span class="crumb-step"><span aria-hidden="true">&rsaquo;</span>&nbsp;${p.crumb}</span>`;

  const deck = cards.map((c) => c.plain);
  // Share picture: a page may set ogImage (a path under /img/) and ogImageAlt; the rest use the general card.
  const ogImage = 'https://anticsapp.com' + (p.ogImage || '/img/og-card.png');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="apple-itunes-app" content="app-id=6787743558">
  <title>${p.title} | Antics</title>
  <meta name="description" content="${p.description}">
  <link rel="canonical" href="${url}">
  <meta property="og:site_name" content="Antics">
  <meta property="og:title" content="${p.ogTitle}">
  <meta property="og:description" content="${p.description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">${p.ogImageAlt ? `\n  <meta property="og:image:alt" content="${p.ogImageAlt}">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ogImage}">
  <script type="application/ld+json">
  ${json(app)}
  </script>
  <script type="application/ld+json">
  ${json(bc)}
  </script>
  <script type="application/ld+json">
  ${json(faq)}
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
    <nav class="crumb site-chrome" aria-label="Breadcrumb">${crumbHtml}</nav>
  <main class="tool-layout" id="main" tabindex="-1">
    <header class="page-head site-chrome">
      <h1 class="site-chrome">${p.h1}</h1>
      <p class="lead site-chrome">${p.lead}</p>
    </header>

    <div class="tool-wrap">
      <div id="antics-gen" class="agen" data-game="${p.game}" data-cta="${tag}" data-label="${p.label}"${p.openWith ? ` data-lead="${p.openWith}"` : ''}>
        <div class="agen-card"><p class="agen-q">Tap below to draw your first ${p.label} card.</p></div>
        <div class="agen-controls"><button class="agen-next" type="button">Draw a card</button></div>
        <p class="agen-count">Free cards here. The app has thousands.</p>
        <div class="agen-cta">
          <p class="agen-cta-h">Want thousands more cards and a whole stack more games?</p>
          <a class="agen-btn" href="/get/?c=${tag}">Get Antics free</a>
          <a class="agen-btn" href="/play/">Play a free round</a>
        </div>
      </div>
    </div>

    <div class="site-chrome tool-body prose">
      <section class="section tone-lime" id="list">
        <h2>${p.listH2}</h2>
        <p class="copy">${p.listIntro}</p>
${lists}
      </section>

      <section class="section tone-cyan" id="how-to-play">
        <h2>${p.howToH2}</h2>
        <ol>
${p.howTo.map((s) => `          <li>${s}</li>`).join('\n')}
        </ol>
${p.howToAfter ? `        <p class="copy">${p.howToAfter}</p>\n` : ''}      </section>

${sections}

      <section class="section tone-pink" id="app">
        <h2>${p.appH2}</h2>
        <p class="copy">${p.appCopy}</p>
        <p class="copy"><a class="cta" href="/get/?c=${tag}">Get Antics free</a></p>
      </section>

      <section class="section faq tone-purple" id="faq">
        <h2>${p.faqH2}</h2>
${p.faq.map((f) => `        <h3>${f.q}</h3>\n        <p>${f.a}</p>`).join('\n')}
      </section>

      <nav class="section guides tone-orange" id="more" aria-labelledby="more-h">
        <h2 id="more-h">${p.moreH2}</h2>
        <ul class="link-list chips">
${p.related.map(([href, text]) => `          <li><a class="chip" href="${href}">${text}</a></li>`).join('\n')}
        </ul>
      </nav>

      <footer class="site-foot">
        <p class="foot-line"><a class="inline" href="/">Antics</a> is a party games app for iPhone and Android with free cards to start and no ads. <a class="inline" href="/party-games/">Every game in it</a>.</p>
      </footer>
    </div>
  </main>
  </div>

  <aside class="installbar site-chrome" aria-label="Get the app">
    <img src="/img/icon-192.png" alt="" width="40" height="40">
    <p><strong>Antics</strong><span>The party games app</span></p>
    <a class="btn btn--sm" href="/get/?c=${tag}">Get Antics free</a>
  </aside>
  <script>
  // The dealer's deck: ${cards.length} cards, built by .tools/playable-pages/build.mjs from
  // ${cards.map((c) => c.ref).join(' ')}
  // generator.js shuffles them. Edit .tools/playable-pages/pages.mjs and rebuild; never edit here.
  window.ANTICS_QUESTIONS = {
    "${p.game}": ${JSON.stringify(deck, null, 6).replace(/\n\]$/, '\n    ]')}
  };
  </script>
  <script src="/js/generator.js"></script>
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "66eb3dccc88d447ba345b48a8d5e2bb3"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}

// ---- 5. Build, check, write ------------------------------------------------
const used = new Map();
const built = [];
for (const p of PAGES) {
  if (!/^[a-z0-9-]+$/.test(p.slug)) fail(p.slug, 'slug must be a-z, 0-9 and hyphens');
  if (!/^[a-z0-9-]{1,28}$/.test(p.tag)) fail(p.slug, `tag "${p.tag}" makes seo-${p.tag}, over /get's 32 characters or outside a-z0-9-`);
  const cards = p.cards.map((r) => resolve(p, r)).filter(Boolean);
  if (cards.length < 20 || cards.length > 40) fail(p.slug, `${cards.length} cards; a page needs 20 to 40`);
  for (const c of cards) {
    const key = c.ref.replace(/^clean-/, 'clean-');
    if (used.has(key)) fail(p.slug, `${c.ref} is already on /${used.get(key)}/`);
    else used.set(key, p.slug);
  }
  const html = render(p, cards);
  const bad = [[/[\u2013\u2014]/, 'an em or en dash'], [/drinking game/i, '"drinking game"'], [/\b1[78]\+/, 'an age rating']];
  for (const [re, what] of bad) if (re.test(html)) fail(p.slug, `page contains ${what}`);
  for (const m of html.matchAll(/href="\/get\/\?c=([^"]*)"/g)) if (m[1] !== `seo-${p.tag}`) fail(p.slug, `stray /get tag ${m[1]}`);
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const target = m[1];
    if (target === '/') continue;
    const file = path.join(ROOT, target.endsWith('/') ? target + 'index.html' : target);
    const isGen = GENERATED.has(target.replace(/^\/|\/$/g, ''));
    if (!isGen && !fs.existsSync(file)) fail(p.slug, `link to ${target} does not resolve`);
  }
  built.push({ p, html, n: cards.length });
}

if (fails.length) { console.error('REFUSED, nothing written:\n  ' + fails.join('\n  ')); process.exit(1); }

let differ = 0;
for (const { p, html, n } of built) {
  if (ONLY && p.slug !== ONLY) continue;
  const file = path.join(ROOT, p.slug, 'index.html');
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === html;
  if (CHECK) { if (!same) { differ++; console.log(`DIFFERS ${p.slug}/index.html`); } continue; }
  if (!same) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html); }
  console.log(`${same ? 'same   ' : 'wrote  '} /${p.slug}/  (${n} cards)`);
}

// Sitemap: add a line for each page that has none. Never edits an existing line.
const smPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
const add = built.filter(({ p }) => !ONLY || p.slug === ONLY)
  .filter(({ p }) => !sm.includes(`<loc>https://anticsapp.com/${p.slug}/</loc>`))
  .map(({ p }) => `  <url><loc>https://anticsapp.com/${p.slug}/</loc><lastmod>${TODAY}</lastmod></url>`);
if (add.length) {
  if (CHECK) { differ++; console.log(`DIFFERS sitemap.xml (${add.length} page(s) missing)`); }
  else { sm = sm.replace('</urlset>', add.join('\n') + '\n</urlset>'); fs.writeFileSync(smPath, sm); console.log(`sitemap.xml: added ${add.length} URL(s), lastmod ${TODAY}`); }
}

// Inbound links: every page needs at least one link from a page this generator did not write.
for (const { p } of built) {
  const needle = `href="/${p.slug}/"`;
  if (!corpus.includes(needle)) console.log(`WARN /${p.slug}/ has no inbound link from a hand-written page yet: link it from its hub`);
}
if (CHECK) { console.log(differ ? `${differ} file(s) differ` : 'up to date'); process.exit(differ ? 1 : 0); }
