// The auction rules for /draft-game/ (31 Dec 2026). Pure: no page, no clock, no
// dice of its own. Tested by .tools/draft-game-rules.test.mjs.
//
// A game is a setup (names, items in order, one luck number per item) and a list
// of moves. replay() turns the two into the state on screen, so undo is "drop the
// last move" and a reload is "replay the saved moves". The luck numbers settle
// ties and are drawn before the first bid, so undoing cannot re-roll one.
//
// Moves: 'b2' player 2 bids one more coin, 's' sold, 'f' nobody wants it,
//        'n' next, 'w2' player 2's team wins.
// Phases: bid, sold (item just handed over), rest (last player gets what is
//        left), judge (everyone points), done.
// last.skint: it went free because nobody could pay. last.kept: whoever got it
// already had the phone, which passes to each new owner.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.DraftRules = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var COINS = 20, EACH = 3, MIN = 3, MAX = 6, GRADES = 3;

  function shuffle(list, rnd) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Exactly EACH items per player, the same number from each grade (1 awful,
  // 2 decent, 3 brilliant), unseen ones first.
  function drawItems(category, players, seen, rnd) {
    var out = [], total = players * EACH, piles = [];
    for (var g = 1; g <= GRADES; g++) {
      var pile = shuffle(category.items.filter(function (it) { return it.grade === g; }), rnd);
      piles.push(pile.filter(function (it) { return seen.indexOf(it.text) < 0; })
        .concat(pile.filter(function (it) { return seen.indexOf(it.text) >= 0; })));
    }
    for (var k = 0; k < total; k++) {
      var it = piles[k % GRADES].shift();
      if (!it) throw new Error('too few items in ' + category.id);
      out.push(it.text);
    }
    return shuffle(out, rnd);
  }

  function setup(names, category, seen, rnd) {
    if (names.length < MIN || names.length > MAX) throw new Error('3 to 6 players');
    var items = drawItems(category, names.length, seen || [], rnd);
    return {
      names: names.slice(), items: items, luck: items.map(function () { return rnd(); }),
      category: { id: category.id, name: category.name, ask: category.ask }
    };
  }

  function start(set) {
    return {
      phase: 'bid', at: 0, bid: 0, leader: -1, last: null, rest: null, winner: -1, holder: -1,
      items: set.items, luck: set.luck, category: set.category,
      players: set.names.map(function (n) { return { name: n, coins: COINS, team: [] }; })
    };
  }

  // Why this player cannot put in one more coin: '', 'full' or 'coins'.
  function blocked(s, p) {
    var pl = s.players[p];
    if (pl.team.length >= EACH) return 'full';
    return pl.coins < s.bid + 1 ? 'coins' : '';
  }
  function open(s) {
    return s.players.map(function (_, i) { return i; })
      .filter(function (i) { return s.players[i].team.length < EACH; });
  }

  function give(s, p, paid) {
    var item = { text: s.items[s.at], paid: paid };
    s.players[p].coins -= paid;
    s.players[p].team.push(item);
    s.at++; s.bid = 0; s.leader = -1;
    return item;
  }

  // Applies one move to a state this file made; returns false if it is not allowed.
  function step(s, move) {
    var kind = String(move).charAt(0), p = Number(String(move).slice(1));
    if (kind === 'b' || kind === 'w') {
      if (!/^.\d$/.test(move) || !s.players[p]) return false;
    } else if (String(move).length !== 1) return false;

    if (kind === 'b' && s.phase === 'bid' && !blocked(s, p)) {
      s.bid++; s.leader = p;
      return true;
    }
    if (kind === 's' && s.phase === 'bid' && s.leader >= 0) {
      var who = s.leader, paid = s.bid;
      s.last = { item: give(s, who, paid), who: who, tie: false, skint: false, kept: s.holder === who };
      s.holder = who;
      s.phase = 'sold';
      return true;
    }
    if (kind === 'f' && s.phase === 'bid' && s.leader < 0) {
      var few = Math.min.apply(null, s.players.map(function (x) { return x.team.length; }));
      var level = open(s).filter(function (i) { return s.players[i].team.length === few; });
      var lucky = level[Math.min(level.length - 1, Math.floor(s.luck[s.at] * level.length))];
      var skint = open(s).every(function (i) { return s.players[i].coins < 1; });
      s.last = { item: give(s, lucky, 0), who: lucky, tie: level.length > 1, skint: skint, kept: s.holder === lucky };
      s.holder = lucky;
      s.phase = 'sold';
      return true;
    }
    if (kind === 'n' && s.phase === 'sold') {
      var left = open(s);
      if (left.length === 1) {
        s.rest = { who: left[0], items: [] };
        while (s.at < s.items.length) s.rest.items.push(give(s, left[0], 0));
        s.phase = 'rest';
      } else s.phase = left.length ? 'bid' : 'judge';
      return true;
    }
    if (kind === 'n' && s.phase === 'rest') { s.phase = 'judge'; return true; }
    if (kind === 'w' && s.phase === 'judge') { s.winner = p; s.phase = 'done'; return true; }
    return false;
  }

  function replay(set, moves) {
    var s = start(set);
    for (var i = 0; i < moves.length; i++) if (!step(s, moves[i])) throw new Error('bad move ' + moves[i]);
    return s;
  }
  function allowed(set, moves, move) {
    return step(replay(set, moves), move);
  }

  function coins(n) { return n + (n === 1 ? ' coin' : ' coins'); }

  // The message that goes to the group chat.
  function shareText(s, title, url) {
    var w = s.players[s.winner];
    var lines = [title + ': ' + s.category.name, '', w.name + ' won with:'];
    w.team.forEach(function (it) { lines.push('- ' + it.text + ' (' + (it.paid ? coins(it.paid) : 'free') + ')'); });
    lines.push('', 'Who they beat:');
    s.players.forEach(function (p, i) {
      if (i !== s.winner) lines.push(p.name + ': ' + p.team.map(function (it) { return it.text; }).join(' / '));
    });
    lines.push('', 'Robbed? Play it yourselves: ' + url);
    return lines.join('\n');
  }

  return { COINS: COINS, EACH: EACH, MIN: MIN, MAX: MAX, setup: setup, replay: replay, allowed: allowed, blocked: blocked, coins: coins, shareText: shareText };
});
