// The page for /bet-you-say-it/ (1 Jan 2027). One phone. The rules and the words
// live in rules.js; this file draws the screens and runs the clock.
//
// The whole game sits in sessionStorage after every step, so a locked phone or a
// reload carries on. Names and bets stay on the phone: no beacon carries one.
// Everything typed reaches the page through textContent.
//
// The words are only ever on screen once the Talker is holding the phone away
// from themselves, or after they have been told to read them. Passing, handing
// over and pausing never show one.
//
// MEASUREMENT: no new event names. play_started when a game starts and
// play_wall_reached at the end of its first whole turn, both with game
// 'bet-you-say-it', in /draft-game/'s shape. cards is the number of words bet.
(function () {
  'use strict';
  // The working title. Change it here and nowhere else.
  var TITLE = 'Bet You Say It';

  var R = window.BetRules, KEY = 'anticsBetYouSayIt', TAG = 'bet-you-say-it';
  var SHARE_URL = 'https://anticsapp.com/bet-you-say-it/?c=' + TAG + '-share';
  var UNDO_FROM = 1000, UNDO_TO = 6000;   // ms after a catch: Undo shows once the flash has gone
  function $(id) { return document.getElementById('by-' + id); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }

  document.title = TITLE + ': a free one-phone game | Antics';
  all('[data-title]').forEach(function (e) { e.textContent = TITLE; });

  // --- where the visit came from --------------------------------------------------
  // Same params and storage key as /play/ and /draft-game/, so a promoter's code
  // still reaches the install link. Our own share tag never becomes one.
  var promo = { code: null, offer: null }, shared = false;
  try {
    var q = location.search.toLowerCase();
    var mc = /[?&]c=([a-z0-9-]{1,32})(&|$)/.exec(q), mo = /[?&]o=([a-z0-9]{1,20})(&|$)/.exec(q);
    shared = !!mc && mc[1].indexOf(TAG) === 0;
    if (mc && !shared) promo.code = mc[1];
    if (mo) promo.offer = mo[1].toUpperCase();
    if (promo.code || promo.offer) sessionStorage.setItem('anticsPlayPromo', JSON.stringify(promo));
    else { var kept = sessionStorage.getItem('anticsPlayPromo'); if (kept) promo = JSON.parse(kept) || promo; }
  } catch (e) {}
  all('[data-get]').forEach(function (a) {
    a.href = '/get/?c=' + (promo.code || TAG) + (promo.offer ? '&o=' + promo.offer : '');
  });

  // --- state ------------------------------------------------------------------------
  // phase: start, names, chair, pass, bet, hand, ask, talk, read, up, defend,
  // result, share, done.
  var st = {
    sid: 'web-' + Math.random().toString(36).slice(2, 10), nextId: 1, players: [], playing: false, phase: 'start',
    talker: 0, last: 0, teams: [], at: 0, bets: [], q: 0, asked: [], rescued: [], strip: '', left: 0, paused: false, sent: false
  };
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  try {
    var s = JSON.parse(sessionStorage.getItem(KEY));
    if (s && Array.isArray(s.players) && s.phase && s.sid) { st = s; if (timed()) st.paused = true; }
  } catch (e) {}
  function timed() { return ['ask', 'talk', 'up', 'defend'].indexOf(st.phase) >= 0; }
  function player(id) { return st.players.filter(function (p) { return p.id === id; })[0]; }
  function nameOf(id) { var p = player(id); return p ? p.name : 'Somebody'; }
  function talker() { return nameOf(st.talker); }
  function names(ids) { return R.list(ids.map(nameOf)); }

  function beacon(name, props) {
    if (!/(^|\.)anticsapp\.com$/.test(location.hostname)) return;   // a local copy sends nothing
    try {
      fetch('https://amioohsgipjzagmclwle.supabase.co/functions/v1/ingest-events', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', 'x-antics-key': '3ee624f1eea2a9e2b1f6aa66955369e4a4942134f46ac504' },
        body: JSON.stringify({ events: [{ name: name, props: props, ts: new Date().toISOString(), sessionId: st.sid, appVersion: 'site', platform: 'web' }] })
      }).catch(function () {});
    } catch (e) {}
  }
  function props(more) {
    var p = { game: TAG, code: promo.code || (shared ? TAG + '-share' : 'none'), players: st.players.length };
    for (var k in more) p[k] = more[k];
    return p;
  }

  // --- screens ----------------------------------------------------------------------
  var SCREENS = ['start', 'names', 'chair', 'pass', 'bet', 'hand', 'board', 'paused', 'read', 'result', 'share', 'done'];
  var DRAW = { names: drawNames, chair: drawChair, pass: drawPass, bet: drawBet, hand: drawHand, read: drawRead, result: drawResult, share: drawShare, done: drawDone };
  var shown = '', turned = 0;
  function render() {
    var name = st.paused ? 'paused' : timed() ? 'board' : st.phase, first = !shown;
    if (name === 'board') drawBoard();
    else if (name === 'paused') $('paused-say').textContent = talker() + ', no peeking. Keep it under your chin. A friend taps this.';
    else if (DRAW[name]) DRAW[name]();
    SCREENS.forEach(function (x) { $(x).hidden = x !== name; });
    document.body.classList.toggle('is-playing', ['start', 'names', 'result', 'share', 'done'].indexOf(name) < 0);
    document.body.classList.toggle('is-board', name === 'board');
    if (name === 'board') fitAll();
    guard();
    awake(st.playing && name !== 'done');
    var key = name + st.phase + st.at + st.talker;
    if (key === shown) return;
    shown = key;
    $('live-say').textContent = '';     // or a screen reader could still find the last caught word
    turned = Date.now();
    window.scrollTo(0, 0);
    var h = $(name).querySelector('h1, h2');
    if (h && !first) h.focus({ preventScroll: true });
  }
  function go(phase) { st.phase = phase; save(); render(); }
  // The button in the same spot changes job between screens, so a double tap must
  // not press the next one too.
  function tap(id, fn) { $(id).addEventListener('click', function () { if (Date.now() - turned > 350) fn(); }); }

  // The same for buttons a friend presses while the Talker's thumbs are already on
  // the glass: that finger is a second touch, and a second touch never makes a click.
  function friendTap(id, fn) {
    var e = $(id), downs = {};
    function run() { if (Date.now() - turned > 350) fn(); }
    e.addEventListener('pointerdown', function (ev) { downs[ev.pointerId] = { x: ev.clientX, y: ev.clientY }; });
    e.addEventListener('pointercancel', function (ev) { delete downs[ev.pointerId]; });
    e.addEventListener('pointerup', function (ev) {
      var d = downs[ev.pointerId];
      delete downs[ev.pointerId];
      if (d && ev.pointerType === 'touch' && Math.abs(ev.clientX - d.x) + Math.abs(ev.clientY - d.y) < 40) run();
    });
    e.addEventListener('click', run);
  }

  // --- the back button ----------------------------------------------------------------
  // One spare history entry sits under the game. Going back uses it up: a live clock
  // pauses with the words hidden, and a game asks before it is thrown away.
  function guard() {
    try {
      var on = history.state && history.state.by;
      if (st.phase !== 'start' && !on) history.pushState({ by: 1 }, '');
      else if (st.phase === 'start' && on) history.back();
    } catch (e) {}
  }
  window.addEventListener('popstate', function () {
    if (st.phase === 'start') return;
    if (stop.open) { stop.close(); guard(); return; }
    if ($('fix').open) { $('fix').close(); guard(); return; }
    if (!st.playing) { st.phase = 'start'; save(); render(); return; }
    guard();
    if (st.phase === 'share') go('result');
    else if (st.phase === 'names') { if (enough()) go('chair'); }
    else if (st.phase === 'pass' && !st.at) repick();
    else if (timed() && !st.paused) pause();
    else askStop();
  });

  // --- keeping the screen on -----------------------------------------------------------
  var lock = null;
  function awake(want) {
    if (!navigator.wakeLock) return;
    if (!want) { if (lock) { lock.release().catch(function () {}); lock = null; } return; }
    if (lock && !lock.released) return;
    navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {});
  }

  // --- sounds -------------------------------------------------------------------------
  // Made here, so there is nothing to download. A phone on silent may play none of
  // it, which is why every sound has a flash or a message with it.
  var ac = null;
  function wake() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) {}
  }
  function note(type, hz, at, len, vol) {
    if (!ac) return;
    try {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = type; o.frequency.value = hz;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len);
    } catch (e) {}
  }
  function ding() { note('triangle', 1175, 0, 0.5, 0.6); note('triangle', 1760, 0.09, 0.7, 0.6); }
  function buzz() { note('sawtooth', 140, 0, 0.7, 0.4); note('sawtooth', 147, 0, 0.7, 0.4); }

  // --- 1 and 2: the start and the names -------------------------------------------------
  tap('play', function () { go('names'); $('name').focus(); });
  function drawNames() {
    $('names-h').textContent = st.playing ? 'Who’s in now?' : 'Who’s here?';
    $('names-say').textContent = st.playing ? 'Add whoever’s turned up. They start level with the lowest score. Somebody leaving? Tap their name.'
      : 'Go round in the order you’re sitting.';
    $('ready').textContent = st.playing ? 'Back to the game' : 'That’s everyone';
    $('enough').hidden = !st.playing || !st.players.length;
    var box = $('chips');
    box.textContent = '';
    st.players.forEach(function (p) {
      var li = el('li'), b = el('button', p.name), x = el('span', '×');
      b.type = 'button';
      b.setAttribute('aria-label', 'Remove ' + p.name);
      x.setAttribute('aria-hidden', 'true');
      b.appendChild(x);
      b.addEventListener('click', function () {
        if (st.playing && !window.confirm('Take ' + p.name + ' out?')) return;
        st.players = st.players.filter(function (o) { return o !== p; });
        oops(''); save(); drawNames();
      });
      li.appendChild(b);
      box.appendChild(li);
    });
    $('entry').hidden = st.players.length >= R.MAX;
    if (st.players.length >= R.MAX) oops('That’s the lot. 10 is the most.');
  }
  function oops(text) { $('name-err').textContent = text; }
  // One name, or a pasted list with commas. True if the box ends up empty.
  function addNames() {
    var box = $('name'), left = [], why = '';
    box.value.split(/[\n,]/).forEach(function (raw) {
      var n = R.tidy(raw).slice(0, 14).trim();
      if (!n) return;
      if (st.players.length >= R.MAX) { why = 'That’s the lot. 10 is the most.'; return; }
      if (st.players.some(function (p) { return p.name.toLowerCase() === n.toLowerCase(); })) {
        left.push(n); why = 'There’s already a ' + n + '. Give one of them a nickname.'; return;
      }
      var low = st.playing && st.players.length ? Math.min.apply(null, st.players.map(function (p) { return p.pts; })) : 0;
      st.players.push({ id: st.nextId++, name: n, pts: low, turns: 0 });
    });
    box.value = left.join(', ');
    oops(why);
    save();
    drawNames();
    return !left.length;
  }
  $('entry').addEventListener('submit', function (e) { e.preventDefault(); addNames(); $('name').focus(); });
  tap('ready', function () {
    if (!addNames()) { $('name').focus(); return; }      // a typed name nobody pressed Add on still plays
    if (!enough()) { $('name').focus(); return; }
    if (!st.playing) newGame(); else go('chair');
  });
  function enough() {
    if (st.players.length >= R.MIN) return true;
    oops(st.playing ? 'You need at least 3 to keep playing.' : 'You need at least 3.');
    return false;
  }
  tap('enough', function () { go('done'); });
  function newGame() {
    st.players.forEach(function (p) { p.pts = 0; p.turns = 0; });
    st.playing = true; st.sent = false; st.last = st.talker = 0; st.bets = [];
    beacon('play_started', props({ names: 'yes' }));
    go('chair');
  }

  // --- 3: who talks -----------------------------------------------------------------------
  function drawChair() {
    var last = player(st.last), box = $('people');
    $('chair-h').textContent = last ? last.name + ', who’s next?' : 'Who’s brave?';
    $('chair-say').textContent = last ? 'Pick somebody. They’re allowed to say no.' : 'One of you answers questions. The rest bet on what you’ll say. You get a point just for doing it.';
    box.textContent = '';
    st.players.forEach(function (p) {
      if (p === last) return;
      var b = el('button');
      b.type = 'button';
      b.appendChild(el('b', p.name));
      if (last) b.appendChild(el('small', p.turns ? 'Been up ' + (p.turns === 1 ? 'once' : p.turns === 2 ? 'twice' : p.turns + ' times') : 'Not been up yet'));
      b.addEventListener('click', function () {
        if (Date.now() - turned < 350) return;
        st.talker = p.id;
        st.teams = R.teams(st.players.map(function (x) { return x.id; }), p.id);
        st.at = 0; st.bets = [];
        go('pass');
      });
      box.appendChild(b);
    });
  }

  // --- 4 and 5: the bets --------------------------------------------------------------------
  function step(id) { $(id).textContent = 'Bet ' + (st.at + 1) + ' of ' + st.teams.length; }
  function drawPass() {
    var t = st.teams[st.at], many = t.ids.length > 1;
    step('pass-step');
    $('pass-on').textContent = 'We’re betting on ' + talker();
    $('pass-to').textContent = 'Pass the phone to ' + names(t.ids) + '.';
    $('pass-say').textContent = (st.at ? '' : talker() + ', stay there. Everybody else, keep this screen away from them. ')
      + (many ? 'You’re a team. Whisper, then agree on one word.' : '');
    $('swap').hidden = st.at > 0;
    $('swap').textContent = 'Not ' + talker() + '? Pick somebody else';
    $('im').textContent = many ? 'That’s us' : 'I’m ' + nameOf(t.ids[0]);
  }
  // Wrong name tapped, or they said no. Only before the first bet is in.
  function repick() { st.talker = 0; st.teams = []; go('chair'); }
  tap('swap', repick);
  tap('im', function () { ideaAt = Math.floor(Math.random() * R.IDEAS.length); go('bet'); });

  var ideaAt = 0;
  function boxes() { return all('#by-boxes input'); }
  function drawBet() {
    var t = st.teams[st.at], holder = $('boxes');
    step('bet-step');
    $('bet-h').textContent = 'What does ' + talker() + ' always say?';
    $('bet-say').textContent = 'A phrase, a word, a name they never shut up about. You score if they say it this turn.';
    $('bet-go').textContent = t.words > 1 ? 'Bet on both' : 'Bet on it';
    $('bet-err').textContent = '';
    holder.textContent = '';
    for (var i = 0; i < t.words; i++) {
      var b = el('input');
      b.type = 'text'; b.maxLength = 30;
      b.placeholder = i ? 'And another' : 'Type it here';
      b.setAttribute('aria-label', t.words > 1 ? 'Bet ' + (i + 1) : 'Your bet');
      b.setAttribute('aria-describedby', 'by-bet-err');
      b.setAttribute('autocomplete', 'off'); b.setAttribute('autocorrect', 'off'); b.setAttribute('autocapitalize', 'off');
      b.spellcheck = false;
      b.setAttribute('enterkeyhint', i < t.words - 1 ? 'next' : 'done');
      if (i < t.words - 1) b.addEventListener('keydown', function (e) {   // on to the second box, not a telling off
        if (e.key !== 'Enter' || e.isComposing || !this.value.trim()) return;
        e.preventDefault(); this.nextSibling.focus();
      });
      holder.appendChild(b);
    }
    drawIdeas();
  }
  function drawIdeas() {
    var box = $('ideas'), taken = st.bets.map(function (b) { return R.same(b.w); });
    var free = R.IDEAS.filter(function (w) { return taken.indexOf(R.same(w)) < 0; });
    box.textContent = '';
    for (var i = 0; i < 6; i++) (function (w) {
      var b = el('button', w);
      b.type = 'button';
      b.addEventListener('click', function () {
        // Fills the first empty box, or swaps the last one
        var bs = boxes(), into = bs.filter(function (x) { return !x.value.trim(); })[0] || bs[bs.length - 1];
        into.value = w;
        $('bet-err').textContent = '';
      });
      box.appendChild(b);
    })(free[(ideaAt + i) % free.length]);
  }
  $('more').addEventListener('click', function () { ideaAt += 6; drawIdeas(); });
  $('bet-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (Date.now() - turned < 350) return;
    var taken = st.bets.map(function (b) { return b.w; }), mine = [], bs = boxes();
    for (var i = 0; i < bs.length; i++) {
      var w = R.tidy(bs[i].value), why = R.problem(w, taken.concat(mine));
      if (why) {
        $('bet-err').textContent = !w ? (bs.length > 1 ? 'You need two. Stuck? Tap one below.' : 'Type something, or tap one below.') : {
          short: 'A bit longer than that.', long: 'Three words at most.', letters: 'Too long to read under a chin. Try something shorter.',
          common: 'Everybody says that. Try something more ' + talker() + '.',
          taken: mine.some(function (m) { return R.same(m) === R.same(w); }) ? 'That’s the same one twice. Pick another.' : 'Somebody’s already got that one. Pick another.',
          rude: 'Not that one. Pick something you’d say to their face.'
        }[why];
        bs[i].focus();
        return;
      }
      mine.push(w);
    }
    mine.forEach(function (w) { st.bets.push({ w: w, team: st.teams[st.at].ids.slice(), n: 0, lit: false }); });
    bs.forEach(function (b) { b.value = ''; b.blur(); });
    if (++st.at < st.teams.length) go('pass');
    else { st.at = 0; go('hand'); }
  });

  // --- 6: hand it over --------------------------------------------------------------------------
  function drawHand() {
    $('hand-h').textContent = 'Give the phone to ' + talker() + '.';
    $('hand-1').textContent = talker() + ', hold it under your chin, screen facing everyone. Fingers on the edges. No peeking.';
    $('hand-2').textContent = 'Everybody else, ask questions to get the words out of them. Don’t say one yourself.';
    $('hand-3').textContent = 'Whoever’s nearest taps a word when ' + talker() + ' says it.';
    $('go-say').textContent = 'A friend taps this once the phone is up.';
  }
  friendTap('go', function () {
    wake();
    st.q = R.pick(R.QUESTIONS.length, st.asked, Math.random);
    st.rescued = [];
    st.bets.forEach(function (b) { b.n = 0; b.lit = false; });
    begin('ask');
  });

  // --- 7, 8 and 10: the board ---------------------------------------------------------------------
  function begin(phase) {
    st.left = R.SECS[phase] * 1000;
    st.strip = phase === 'talk' ? R.QUESTIONS[st.q] : phase === 'defend' ? talker() + ': “I don’t say that!”' : '';
    if (phase === 'defend') st.bets.forEach(function (b) { b.lit = false; });
    beat = Date.now();
    go(phase);
  }
  var caught = null, hint = 0, over = 0;
  function drawBoard() {
    var box = $('words'), live = st.phase === 'talk' || st.phase === 'defend';
    caught = null;
    hint = st.phase === 'talk' && st.left > 44000 ? Date.now() + 4000 : 0;
    $('over').hidden = true;
    box.textContent = '';
    box.className = 'by-words' + (live ? '' : ' is-big');
    if (!live) { box.appendChild(el('p')).appendChild(el('span', st.phase === 'ask' ? R.QUESTIONS[st.q] : '3')); }
    else st.bets.forEach(function (b, i) {
      var e = el('button');
      e.type = 'button';
      e.appendChild(el('span', b.w));
      tappable(e, i);
      box.appendChild(e);
    });
    drawClock();
    drawLit();
  }
  function drawLit() {
    st.bets.forEach(function (b, i) {
      var e = $('words').children[i];
      if (!e || e.tagName !== 'BUTTON') return;
      e.className = b.lit ? 'is-lit' : '';
      e.setAttribute('aria-pressed', b.lit ? 'true' : 'false');
    });
  }
  function drawClock() {
    var s = Math.max(0, Math.ceil(st.left / 1000));
    if ($('clock').textContent !== String(s)) $('clock').textContent = s;
    $('clock').className = (st.phase === 'talk' || st.phase === 'defend') && s <= 5 ? 'is-low' : '';
    var say = st.phase === 'ask' ? 'Somebody ask:' : st.phase === 'up' ? talker() + ', phone back under your chin.'
      : Date.now() < hint ? 'Tap a word when they say it.' : st.strip;
    if ($('strip').textContent !== say) $('strip').textContent = say;
    var ago = caught ? Date.now() - caught.at : 0, undo = ago > UNDO_FROM && ago < UNDO_TO;
    $('undo').hidden = !undo;
    $('strip').hidden = undo;
    if (st.phase === 'up') {
      var big = $('words').querySelector('span');
      if (big && big.textContent !== String(Math.max(1, s))) big.textContent = Math.max(1, s);
    }
  }
  // The Talker's thumbs rest on both sides of the screen the whole time, which
  // makes the friend's finger a second touch, and a second touch never makes a
  // click. So this follows each finger itself: short, still and away from the
  // edges is a tap. Clicks are only heard from a keyboard or a screen reader.
  function tappable(e, i) {
    var downs = {};
    e.addEventListener('pointerdown', function (ev) {
      if (ev.target.releasePointerCapture) { try { ev.target.releasePointerCapture(ev.pointerId); } catch (x) {} }
      downs[ev.pointerId] = { x: ev.clientX, y: ev.clientY, t: Date.now() };
    });
    e.addEventListener('pointercancel', function (ev) { delete downs[ev.pointerId]; });
    e.addEventListener('pointerup', function (ev) {
      var d = downs[ev.pointerId], edge = Math.max(30, window.innerWidth * 0.09);
      delete downs[ev.pointerId];
      if (!d || Date.now() - d.t > 700 || Math.abs(ev.clientX - d.x) + Math.abs(ev.clientY - d.y) > 40) return;
      if (ev.pointerType === 'touch' && (d.x < edge || d.x > window.innerWidth - edge)) return;
      hit(i);
    });
    e.addEventListener('click', function (ev) { if (ev.detail === 0) hit(i); });
    e.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  }
  function hit(i) {
    if (st.phase !== 'talk' && st.phase !== 'defend') return;
    var b = st.bets[i];
    // Already caught: friends often tap the same word twice, or a beat apart, and
    // that must never cost anybody the point. Undo is its own button.
    if (b.lit) return;
    b.lit = true; b.n++; caught = { i: i, at: Date.now() };
    ding();
    flash(b.w, 'GOT YOU', 1000);
    $('live-say').textContent = b.w + ', got you.';
    drawClock();
    save();
    drawLit();
    if (st.bets.every(function (x) { return x.lit; })) ended('', 'Every single one.');
  }
  friendTap('undo', function () {
    var b = caught && st.bets[caught.i];
    if (!b || !b.lit || !timed()) return;
    b.lit = false; b.n--; caught = null;
    $('live-say').textContent = b.w + ', undone.';
    save();
    drawLit();
    drawClock();
  });
  // Fills the screen but lets taps through, so a second word is never missed.
  function flash(small, big, ms) {
    var o = $('over');
    o.children[0].textContent = small;
    o.children[1].textContent = big;
    o.classList.toggle('is-end', !ms);
    o.hidden = false;
    o.classList.remove('is-on'); void o.offsetWidth; o.classList.add('is-on');
    clearTimeout(over);
    over = ms ? setTimeout(function () { o.hidden = true; }, ms) : 0;
  }
  // The next screen is saved straight away, and shown after two seconds.
  function ended(small, big) {
    var first = st.phase === 'talk';
    st.phase = first ? 'read' : 'result';
    save();
    if (!st.sent && !first) { st.sent = true; save(); beacon('play_wall_reached', props({ cards: st.bets.length, reason: 'complete' })); }
    buzz();
    setTimeout(function () {
      flash(small, big, 0);
    }, big === 'Every single one.' ? 900 : 0);
    setTimeout(render, big === 'Every single one.' ? 2900 : 2000);
  }

  var beat = Date.now(), saved = 0;
  setInterval(function () {
    var now = Date.now(), d = now - beat;
    beat = now;
    if (!timed() || st.paused || document.hidden) return;
    if (d > 2000) { pause(); return; }           // the phone slept
    var was = st.left;
    st.left -= d;
    if (st.phase === 'talk') [30000, 15000].forEach(function (at) {
      if (was > at && st.left <= at) st.strip = R.RESCUES[R.pick(R.RESCUES.length, st.rescued, Math.random)];
    });
    if (st.left <= 0) {
      if (st.phase === 'ask') begin('talk');
      else if (st.phase === 'up') begin('defend');
      else if (st.phase === 'talk') ended('Time!', talker() + ', turn it round.');
      else ended('That’s it.', 'Sit down.');
      return;
    }
    drawClock();
    if (now - saved > 1000) { saved = now; save(); }
  }, 100);

  function pause() { if (!timed() || st.paused) return; st.paused = true; save(); render(); }
  friendTap('pause', pause);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pause();
    else awake(st.playing && st.phase !== 'done');
  });
  friendTap('carry', function () {
    wake();
    st.paused = false;
    if (st.phase === 'ask' || st.phase === 'up') st.left = R.SECS[st.phase] * 1000;
    beat = Date.now();
    save();
    render();
  });

  // The biggest letters that fit each block, without ever splitting a word.
  function fitAll() {
    Array.prototype.forEach.call($('words').children, function (e) {
      var t = e.firstChild, w = e.clientWidth - 24, h = e.clientHeight - 12, lo = 14, hi = 320;
      if (!t || w < 1 || h < 1) return;
      while (hi - lo > 1) {
        var mid = (lo + hi) >> 1;
        t.style.fontSize = mid + 'px';
        if (t.scrollWidth <= w && t.offsetWidth <= w && t.offsetHeight <= h) lo = mid; else hi = mid;
      }
      t.style.fontSize = lo + 'px';
    });
  }
  window.addEventListener('resize', function () { if (!$('board').hidden) fitAll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!$('board').hidden) fitAll(); });

  // --- 9: read them out --------------------------------------------------------------------------------
  function wordList(box) {
    box.textContent = '';
    st.bets.forEach(function (b) {
      var li = el('li', null, b.n ? 'is-got' : ''), w = el('div');
      w.appendChild(el('b', b.w));
      w.appendChild(el('small', names(b.team)));
      li.appendChild(w);
      if (b.n) li.appendChild(el('em', b.n > 1 ? 'GOT YOU TWICE' : 'GOT YOU'));
      box.appendChild(li);
    });
  }
  function drawRead() { $('read-step').textContent = 'Just ' + talker() + ' now'; wordList($('read-list')); }
  tap('chin', function () { wake(); begin('up'); });

  // --- 11: the result -----------------------------------------------------------------------------------
  function scores(box, turn) {
    box.textContent = '';
    st.players.map(function (p) { return { name: p.name, now: turn[p.id] || 0, pts: p.pts + (turn[p.id] || 0) }; })
      .sort(function (a, b) { return b.pts - a.pts; })
      .forEach(function (p) {
        var li = el('li');
        li.appendChild(el('span', p.name));
        if (p.now) li.appendChild(el('small', '+' + p.now));
        li.appendChild(el('b', p.pts));
        box.appendChild(li);
      });
  }
  function drawResult() {
    $('head').textContent = R.headline(st.bets, talker(), nameOf);
    wordList($('result-list'));
    scores($('scores'), R.points(st.bets, st.talker));
    $('film').textContent = 'Filmed it? Ask ' + talker() + ' before you post it.';
  }
  function commit() {
    var turn = R.points(st.bets, st.talker);
    st.players.forEach(function (p) { p.pts += turn[p.id] || 0; if (p.id === st.talker) p.turns++; });
    st.last = st.talker; st.talker = 0; st.bets = []; st.teams = []; st.at = 0;
  }
  tap('again', function () { commit(); go('chair'); });
  tap('change', function () { commit(); oops(''); go('names'); });
  tap('end', function () { commit(); go('done'); });
  tap('send', function () { go('share'); });

  var fix = $('fix');
  function drawFix() {
    var box = $('fixes');
    box.textContent = '';
    st.bets.forEach(function (b) {
      var li = el('li'), less = el('button', '−'), more = el('button', '+');
      less.type = more.type = 'button';
      less.setAttribute('aria-label', 'One fewer for ' + b.w); more.setAttribute('aria-label', 'One more for ' + b.w);
      less.disabled = b.n < 1; more.disabled = b.n > 1;
      function by(d) { return function () { b.n += d; save(); drawFix(); drawResult(); }; }
      less.addEventListener('click', by(-1)); more.addEventListener('click', by(1));
      [el('span', b.w), less, el('b', b.n), more].forEach(function (x) { li.appendChild(x); });
      box.appendChild(li);
    });
  }
  tap('missed', function () { drawFix(); if (fix.showModal) fix.showModal(); else fix.setAttribute('open', ''); });
  $('fixed').addEventListener('click', function () { if (fix.close) fix.close(); else fix.removeAttribute('open'); });

  // --- 12: the picture ------------------------------------------------------------------------------------
  // Drawn on the phone and given to the phone's own share menu. Never uploaded.
  var blob = null;
  function drawShare() {
    $('share-h').textContent = talker() + ', happy for this to go out?';
    $('share-who').textContent = 'Only ' + talker() + ' gets to say yes.';
    $('share-say').textContent = '';
    $('copy').hidden = true;
    blob = null;
    var fonts = document.fonts && document.fonts.load ? document.fonts.load('800 80px "Bricolage Grotesque"') : Promise.resolve();
    fonts.catch(function () {}).then(function () {
      if (st.phase !== 'share') return;
      var c = paint();
      $('pic').src = c.toDataURL('image/png');
      $('pic').alt = R.shareText(st.bets, talker(), 'anticsapp.com');
      c.toBlob(function (b) { blob = b; }, 'image/png');
    });
  }
  function paint() {
    var c = el('canvas'), x, W = 1080, H = 1350, y = 110, face = '"Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif';
    c.width = W; c.height = H;
    x = c.getContext('2d');
    x.fillStyle = '#0E0A1F'; x.fillRect(0, 0, W, H);
    x.textBaseline = 'middle';
    function size(text, max, width) { var s = max; do { x.font = '800 ' + s + 'px ' + face; s -= 2; } while (x.measureText(text).width > width && s > 20); return s + 2; }
    x.fillStyle = '#25E5FF';
    size('What ' + talker() + ' always says,', 92, W - 160); x.fillText('What ' + talker() + ' always says,', 80, y);
    x.fillStyle = '#FFFFFF';
    size('according to friends', 92, W - 160); x.fillText('according to friends', 80, y + 100);
    var top = 290, each = (H - 150 - top) / st.bets.length;
    st.bets.forEach(function (b, i) {
      var t = top + i * each, h = each - 24;
      x.fillStyle = b.n ? '#B8FF3D' : '#261D47';
      if (x.roundRect) { x.beginPath(); x.roundRect(60, t, W - 120, h, 36); x.fill(); } else x.fillRect(60, t, W - 120, h);
      x.fillStyle = b.n ? '#0E0A1F' : '#FFFFFF';
      size(b.w, Math.min(130, h * 0.5), W - 220); x.fillText(b.w, 110, t + h * (b.n ? 0.4 : 0.5));
      if (b.n) { x.font = '800 40px ' + face; x.fillText(b.n > 1 ? 'GOT YOU. TWICE.' : 'GOT YOU', 112, t + h * 0.78); }
    });
    x.fillStyle = '#FFFFFF';
    size('What would they bet on you? anticsapp.com', 48, W - 160); x.fillText('What would they bet on you? anticsapp.com', 80, H - 80);
    return c;
  }
  tap('no', function () { go('result'); });
  tap('yes', function () {
    var text = R.shareText(st.bets, talker(), SHARE_URL), say = $('share-say'), box = $('copy');
    function byHand() { say.textContent = 'Copy this and paste it in the chat.'; box.value = text; box.hidden = false; box.focus(); box.select(); }
    function copy() {
      if (!navigator.clipboard || !navigator.clipboard.writeText) { byHand(); return; }
      navigator.clipboard.writeText(text).then(function () { say.textContent = 'Copied as words. Want the picture too? Press and hold it to save it.'; }, byHand);
    }
    if (!navigator.share) { copy(); return; }
    var what = { text: text }, file = null;
    try { file = blob && new File([blob], 'bet-you-say-it.png', { type: 'image/png' }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file], text: text })) what.files = [file];
    try {
      navigator.share(what).catch(function (err) {
        if (err && (err.name === 'AbortError' || err.name === 'InvalidStateError')) return;   // they closed the sheet
        copy();
      });
    } catch (e) { copy(); }
  });

  // --- 14: the end -------------------------------------------------------------------------------------------
  function drawDone() {
    var w = R.winners(st.players);
    $('champ').textContent = w.names.length > 1 ? R.list(w.names) + ' share it with ' + w.pts + '.' : w.names[0] + ' wins with ' + w.pts + '.';
    scores($('final'), {});
  }
  tap('replay', function () { if (st.players.length < R.MIN) { st.playing = false; go('names'); enough(); } else newGame(); });
  tap('others', function () { st.playing = false; oops(''); go('names'); });

  // --- stopping half way ----------------------------------------------------------------------------------------
  var stop = $('stop');
  function quit() {
    st.playing = false; st.paused = false; st.bets = []; st.talker = st.last = 0; st.at = 0;
    st.players.forEach(function (p) { p.pts = 0; p.turns = 0; });
    go('names');
  }
  function askStop() {
    if (stop.showModal) stop.showModal();
    else if (window.confirm('Stop this game? The scores will be lost.')) quit();
  }
  all('[data-quit]').forEach(function (b) { b.addEventListener('click', askStop); });
  $('keep').addEventListener('click', function () { stop.close(); });
  $('quit').addEventListener('click', function () { stop.close(); quit(); });

  render();
})();
