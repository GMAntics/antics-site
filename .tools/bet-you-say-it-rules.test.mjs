// node --test .tools/bet-you-say-it-rules.test.mjs
// The rules, the words and the house wording for /bet-you-say-it/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const path = (p) => fileURLToPath(new URL('../' + p, import.meta.url));
const R = createRequire(import.meta.url)(path('bet-you-say-it/rules.js'));
const ids = (n) => Array.from({ length: n }, (_, i) => i + 1);

test('everybody but the Talker bets, and the board holds 3 or 4 words', () => {
  for (let n = R.MIN; n <= R.MAX; n++) for (const t of ids(n)) {
    const teams = R.teams(ids(n), t);
    assert.deepEqual(teams.flatMap((x) => x.ids).sort((a, b) => a - b), ids(n).filter((i) => i !== t));
    const words = teams.reduce((a, x) => a + x.words, 0);
    assert.equal(words, { 3: 4, 5: 4 }[n] || 3, n + ' players');
    const sizes = teams.map((x) => x.ids.length);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, 'fair teams');
    assert.equal(teams[0].ids[0], (t % n) + 1, 'the phone starts next to the Talker');
  }
});
test('bets that go in, and bets that do not', () => {
  for (const ok of ['literally', 'Tenerife', 'my mum', 'Karen from payroll', 'fuck', 'you know what', 'café', 'Pakistan']) assert.equal(R.problem(ok, []), '', ok);
  for (const i of R.IDEAS) assert.equal(R.problem(i, []), '', i);
  for (const [t, why] of [['', 'short'], ['ok', 'short'], ['!!! 7', 'short'], ['the', 'common'], ['Like', 'common'], ["don't", 'common'], ['and then I said', 'long'], ['one two three four', 'long'], ['supercalifragilistic', 'letters']]) assert.equal(R.problem(t, []), why, t);
  assert.equal(R.problem('MUMS', ['mum']), 'taken');
  assert.equal(R.problem('mum\'s', ['Mum']), 'taken');
  assert.equal(R.problem("I'm not being funny", []), '');
  assert.equal(R.problem('mother', ['mum']), '');
  assert.equal(R.problem('ergneq'.replace(/[a-z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)), []), 'rude');
});
test('the worked example in the design', () => {
  const bets = [{ w: 'literally', team: [1], n: 2 }, { w: 'Tenerife', team: [2], n: 0 }, { w: 'mate', team: [3], n: 1 }, { w: 'my mum', team: [4], n: 1 }];
  assert.deepEqual(R.points(bets, 5), { 1: 2, 2: 0, 3: 1, 4: 1, 5: 1 });
  assert.equal(R.headline(bets, 'Dev', (i) => ['', 'Amy', 'Ben', 'Chidi', 'Ella'][i]), 'Amy got Dev twice.');
});
test('headlines', () => {
  const h = (...n) => R.headline(n.map((x, i) => ({ w: 'w' + i, team: [i], n: x })), 'Dev', () => 'Amy');
  assert.equal(h(0, 0, 0), 'Nobody got Dev. Annoying.');
  assert.equal(h(1, 2, 1), 'Dev said the lot.');
  assert.equal(h(1, 1, 0), 'Dev said 2 of them.');
  assert.equal(h(1, 0, 0), 'Dev said one of them.');
});
test('60 questions, each once before any repeat', () => {
  assert.equal(new Set(R.QUESTIONS).size, 60);
  const used = [], got = new Set();
  for (let i = 0; i < 60; i++) got.add(R.pick(60, used, Math.random));
  assert.equal(got.size, 60);
  assert.ok(R.pick(60, used, Math.random) >= 0);
  assert.equal(used.length, 1);
});
test('winners and ties', () => {
  assert.deepEqual(R.winners([{ name: 'A', pts: 3 }, { name: 'B', pts: 3 }, { name: 'C', pts: 1 }]), { pts: 3, names: ['A', 'B'] });
});
test('no dashes, no drinking, no straight apostrophes in the words people read', () => {
  const words = [...R.QUESTIONS, ...R.RESCUES, ...R.IDEAS].join('\n');
  assert.doesNotMatch(words, /[–—']/);
  for (const f of ['index.html', 'game.js', 'demo.js', 'game.css']) assert.doesNotMatch(readFileSync(path('bet-you-say-it/' + f), 'utf8'), /[–—]/, f);
  assert.doesNotMatch(words + readFileSync(path('bet-you-say-it/index.html'), 'utf8'), /\b(drink|drunk|beer|shots?|pint)\b/i);
});
