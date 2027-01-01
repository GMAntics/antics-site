// 1 Jan 2027: load /js/tap-guard.js (one card per tap) on every page that has a card tool: a /js/generator.js player, a
// Swedish dealer, a forfeit or charades tool, a word list's draw button, a Name 3 clock. Idempotent: a second run prints "0 changed".
// The tag goes on its own line straight after the /js/deal.js one, which every such page has (deal-js-tag.mjs).
// The card tables (Kings Cup, The Four Kings) and the team generator keep their own rules and are left alone.
// /play/ has no /js/deal.js, so its tag is written in the page by hand.
import { apply } from './lib.mjs';
const TAG = '<script src="/js/tap-guard.js" defer></script>';
const DEAL = /^([ \t]*)<script src="\/js\/deal\.js[^"]*" defer><\/script>[ \t]*\r?\n/m;
const HAS = /src="\/js\/generator\.js|class="[^"]*\bagen-next\b|class="wl-draw"|data-game="name3"|src="\/sv\/[a-z-]+\/dealer\.js/;
const OWN = /id="antics-teams"|^(four-kings-online|\w+\/kings-cup-[a-z]+)\//;
const res = apply('tap-guard-tag', (rel, s) => {
  if (!HAS.test(s) || OWN.test(rel + s)) return null;
  if (s.includes(TAG)) return s;
  const m = s.match(DEAL);
  if (!m) return { note: 'UNEXPECTED: no /js/deal.js tag, left alone' };
  const end = m.index + m[0].length;
  return s.slice(0, end) + m[1] + TAG + '\n' + s.slice(end);
});
for (const n of res.notes) console.log('  ' + n);
