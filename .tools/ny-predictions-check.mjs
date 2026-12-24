#!/usr/bin/env node
// Checks /new-year-predictions/ (24 Dec 2026). Run after any edit to the page or
// its pool:  node .tools/ny-predictions-check.mjs   (exit 1 on any failure)
//   1. every line in POOL is published, character for character, as a list item
//      on /new-years-eve-most-likely-to/ or /most-likely-to-questions/, once each;
//   2. no em or en dash in the page, its script or the short door;
//   3. every app link is /get/?c=site-ny-predictions;
//   4. the page's FAQ markup says what its FAQ section says;
//   5. the page is in the sitemap and the short door is not.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const read = (p) => readFileSync(fileURLToPath(new URL('../' + p, import.meta.url)), 'utf8');
const bad = [];
const js = read('new-year-predictions/predictions.js'), html = read('new-year-predictions/index.html');
const year = /var YEAR = (\d+);/.exec(js)[1], door = read(year + '/index.html');
const POOL = Function('return ' + /var POOL = (\[[\s\S]*?\n  \]);/.exec(js)[1])();
const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&amp;/g, '&').trim();
const published = new Set(['new-years-eve-most-likely-to', 'most-likely-to-questions']
  .flatMap((p) => [...read(p + '/index.html').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => decode(m[1]))));
const lines = POOL.flat();
if (POOL.length !== 10) bad.push('the pool has ' + POOL.length + ' slots, not 10');
if (new Set(lines).size !== lines.length) bad.push('a line is in the pool twice');
for (const l of lines) if (!published.has(l)) bad.push('not published word for word: ' + l);
for (const [n, s] of [['page', html], ['script', js], ['short door', door]]) if (/[\u2013\u2014]|&[mn]dash;/.test(s)) bad.push('a dash in the ' + n);
for (const m of html.matchAll(/href="(\/get\/[^"]*)"/g)) if (m[1] !== '/get/?c=site-ny-predictions') bad.push('app link ' + m[1]);
const faq = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((o) => o['@type'] === 'FAQPage');
const shown = [...html.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map((m) => decode(m[1]) + '|' + decode(m[2]));
if (faq.mainEntity.map((q) => q.name + '|' + q.acceptedAnswer.text).join('\n') !== shown.join('\n')) bad.push('FAQ markup and FAQ text differ');
const map = read('sitemap.xml');
if (!map.includes('<loc>https://anticsapp.com/new-year-predictions/</loc>')) bad.push('page missing from the sitemap');
if (map.includes(`anticsapp.com/${year}/`)) bad.push('the short door is in the sitemap');
console.log(bad.length ? bad.map((b) => 'FAIL ' + b).join('\n') : `ok: ${lines.length} lines, all published word for word`);
process.exit(bad.length ? 1 : 0);
