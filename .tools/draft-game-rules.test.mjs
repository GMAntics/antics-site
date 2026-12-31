// node --test .tools/draft-game-rules.test.mjs
// The auction rules, the item file and the house wording for /draft-game/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const path = (p) => fileURLToPath(new URL('../' + p, import.meta.url));
const read = (p) => readFileSync(path(p), 'utf8');
const R = createRequire(import.meta.url)(path('draft-game/rules.js'));
const { categories } = JSON.parse(read('draft-game/categories.json'));

function dice(seed) { // mulberry32: the same games every run
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const NAMES = ['Ann', 'Bea', 'Cal', 'Dev', 'Eve', 'Fay'];
const make = (n, seed = 1) => R.setup(NAMES.slice(0, n), categories[0], [], dice(seed));
const bids = (p, n) => Array(n).fill('b' + p);
const buy = (p, n) => [...bids(p, n), 's', 'n'];

function check(set, s) {
  let handed = 0;
  for (const p of s.players) {
    assert.ok(p.coins >= 0 && p.coins <= R.COINS, 'coins ' + p.coins);
    assert.ok(p.team.length <= R.EACH);
    assert.equal(p.coins, R.COINS - p.team.reduce((a, i) => a + i.paid, 0), 'coins spent match the team');
    handed += p.team.length;
  }
  assert.equal(handed, s.at);
  if (s.leader >= 0) assert.ok(s.players[s.leader].coins >= s.bid);
}

test('9,000 random games: 3 items each, nobody below 0 coins, never stuck', () => {
  const seen = { full: 0, broke: 0, free: 0, tie: 0, rest: 0, undo: 0 };
  for (let g = 0; g < 9000; g++) {
    const rnd = dice(g + 1), n = 3 + (g % 4), set = R.setup(NAMES.slice(0, n), categories[g % categories.length], [], rnd);
    const keen = rnd(), moves = [], every = ['s', 'f', 'n', ...set.names.flatMap((_, i) => ['b' + i, 'w' + i])];
    for (let turns = 0; ; turns++) {
      assert.ok(turns < 5000, 'game never ended');
      const s = R.replay(set, moves);
      check(set, s);
      if (s.phase === 'done') break;
      const can = every.filter((m) => R.allowed(set, moves, m));
      assert.ok(can.length, 'stuck in ' + s.phase);
      if (s.phase === 'bid') s.players.forEach((_, i) => { const w = R.blocked(s, i); if (w === 'full') seen.full++; if (w === 'coins') seen.broke++; });
      if (moves.length && rnd() < 0.02) { moves.pop(); seen.undo++; continue; }
      const raise = can.filter((m) => m[0] === 'b'), other = can.filter((m) => m[0] !== 'b');
      const from = raise.length && (rnd() < keen || !other.length) ? raise : other;
      moves.push(from[Math.floor(rnd() * from.length)]);
    }
    const end = R.replay(set, moves);
    end.players.forEach((p) => assert.equal(p.team.length, 3));
    assert.deepEqual(end.players.flatMap((p) => p.team.map((i) => i.text)).sort(), [...set.items].sort(), 'every item handed out once');
    if (end.rest) seen.rest++;
    if (moves.includes('f')) seen.free++;
    if (end.last.tie) seen.tie++;
  }
  for (const k in seen) assert.ok(seen[k] > 50, k + ' hardly came up: ' + seen[k]);
});

test('a bid nobody can afford is refused, and so is one from a full team', () => {
  const set = make(3);
  let m = bids(0, 20);
  assert.equal(R.allowed(set, m, 'b0'), false, 'the leader is all in');
  assert.equal(R.allowed(set, m, 'b1'), false, '21 of 20 coins');
  m = buy(0, 18);
  let s = R.replay(set, [...m, 'b1', 'b1']);
  assert.equal(R.blocked(s, 0), 'coins');
  assert.equal(R.allowed(set, [...m, 'b1', 'b1'], 'b0'), false);
  m = [...buy(0, 1), ...buy(0, 1), ...buy(0, 1)];
  s = R.replay(set, m);
  assert.equal(R.blocked(s, 0), 'full');
  assert.equal(R.allowed(set, m, 'b0'), false);
});

test('sold: the leader pays the bid, and only then', () => {
  const set = make(3), s = R.replay(set, ['b0', 'b1', 'b1', 's']);
  assert.equal(s.players[1].coins, 17);
  assert.equal(s.players[0].coins, 20);
  assert.deepEqual(s.last, { item: { text: set.items[0], paid: 3 }, who: 1, tie: false, skint: false, kept: false });
});

test('the phone: kept by whoever already has it, and skint is not the same as unwanted', () => {
  const set = make(3);
  assert.equal(R.replay(set, [...buy(1, 2), 'b1', 's']).last.kept, true);
  assert.equal(R.replay(set, [...buy(1, 2), 'b0', 's']).last.kept, false);
  assert.equal(R.replay(set, ['f']).last.skint, false);
  assert.equal(R.replay(set, [...buy(0, 20), 'f']).last.skint, false, 'others could have paid');
  // Ann is full with coins to spare; the two who still need items have none
  const m = [...buy(0, 1), ...buy(0, 1), ...buy(0, 1), ...buy(1, 20), ...buy(2, 20)];
  assert.equal(R.replay(set, m).players[0].coins, 17);
  assert.equal(R.replay(set, [...m, 'f']).last.skint, true);
});

test('nobody bids: free to whoever has the fewest, level ones settled by luck', () => {
  const set = make(3);
  const two = [...buy(0, 1), ...buy(1, 1)];
  let s = R.replay(set, [...two, 'f']);
  assert.equal(s.last.who, 2);
  assert.equal(s.last.tie, false);
  assert.equal(s.players[2].coins, 20);
  const won = new Set();
  for (const l of [0, 0.34, 0.99]) { s = R.replay({ ...set, luck: set.luck.map(() => l) }, ['f']); assert.equal(s.last.tie, true); won.add(s.last.who); }
  assert.equal(won.size, 3);
  assert.equal(R.allowed(set, ['b0'], 'f'), false, 'not once there is a bid');
  assert.equal(R.allowed(set, [], 's'), false, 'not before there is one');
});

test('everyone skint: the game still finishes', () => {
  const set = make(3), m = [...buy(0, 20), ...buy(1, 20), ...buy(2, 20)];
  for (;;) {
    const s = R.replay(set, m);
    if (s.phase === 'judge') break;
    if (s.phase === 'bid') { assert.ok([0, 1, 2].every((i) => R.blocked(s, i))); m.push('f'); } else m.push('n');
  }
  R.replay(set, m).players.forEach((p) => { assert.equal(p.team.length, 3); assert.equal(p.coins, 0); });
});

test('the last player with spaces gets everything left, free', () => {
  const set = make(3), m = [0, 0, 0, 1, 1, 1].flatMap((p) => buy(p, 2)), s = R.replay(set, m);
  assert.equal(s.phase, 'rest');
  assert.equal(s.rest.who, 2);
  assert.deepEqual(s.players[2].team.map((i) => i.text), set.items.slice(6));
  assert.equal(s.players[2].coins, 20);
  assert.equal(R.replay(set, [...m, 'n']).phase, 'judge');
});

test('undo is the state one move ago, and cannot re-roll a tie', () => {
  const set = make(4), m = [...buy(0, 3), 'f'], before = R.replay(set, m.slice(0, -1));
  const first = R.replay(set, m);
  m.pop();
  assert.deepEqual(R.replay(set, m), before);
  assert.deepEqual(R.replay(set, [...m, 'f']), first);
});

test('rubbish moves are refused', () => {
  for (const x of ['b9', 'b', 'b-1', 'w0', 'n', 'x', '', 'ss', 'b01', null]) assert.equal(R.allowed(make(3), [], x), false, String(x));
  assert.throws(() => R.replay(make(3), ['n']));
  assert.throws(() => make(2));
  assert.throws(() => R.setup([...NAMES, 'Gus'], categories[0], [], dice(1)));
});

test('items: 3 each, an even mix of grades, unseen ones first', () => {
  for (const c of categories) for (let n = 3; n <= 6; n++) {
    const set = R.setup(NAMES.slice(0, n), c, [], dice(n));
    assert.equal(set.items.length, n * 3);
    for (const g of [1, 2, 3]) assert.equal(set.items.filter((t) => c.items.find((i) => i.text === t).grade === g).length, n);
  }
  const a = R.setup(NAMES.slice(0, 4), categories[0], [], dice(1)), b = R.setup(NAMES.slice(0, 4), categories[0], a.items, dice(2));
  assert.ok(b.items.every((t) => !a.items.includes(t)), 'a second game of four is all new');
});

test('the share text has every team and the link', () => {
  const set = make(3), m = [0, 0, 0, 1, 1, 1].flatMap((p) => buy(p, 1)), s = R.replay(set, [...m, 'n', 'w2']);
  const t = R.shareText(s, 'Title', 'https://x.test/');
  for (const bit of ['Title: ' + categories[0].name, 'Cal won with:', '(free)', 'Ann: ', 'https://x.test/', ...set.items]) assert.ok(t.includes(bit), bit);
});

test('the item file and the page keep the house rules', () => {
  assert.equal(categories.length, 10);
  const every = categories.flatMap((c) => c.items.map((i) => i.text.toLowerCase()));
  assert.equal(new Set(every).size, 240, 'an item appears twice');
  for (const c of categories) {
    assert.ok(c.id && c.name && c.ask);
    assert.equal(new Set(c.items.map((i) => i.text)).size, c.items.length, 'a repeat in ' + c.id);
    for (const g of [1, 2, 3]) assert.ok(c.items.filter((i) => i.grade === g).length >= 6);
    c.items.forEach((i) => assert.ok(i.text.length <= 30, i.text));
  }
  const files = ['index.html', 'game.js', 'game.css', 'rules.js', 'categories.json'].map((f) => read('draft-game/' + f)).join('\n');
  assert.doesNotMatch(files, /[\u2013\u2014]|&[mn]dash;/);
  assert.doesNotMatch(files, /drinking game|\b1[78]\+|\$\s?20|outbid the/i);
  const html = read('draft-game/index.html');
  assert.match(html, /name="robots" content="noindex"/);
  assert.ok(!read('sitemap.xml').includes('/draft-game/'), 'not in the sitemap yet');
  const title = /var TITLE = '([^']+)'/.exec(read('draft-game/game.js'))[1];
  assert.ok(!html.includes(title), 'the title lives in game.js only');
});
