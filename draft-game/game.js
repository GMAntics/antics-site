// The page for /draft-game/ (31 Dec 2026). One phone, one auctioneer. The rules
// live in rules.js and the items in categories.json; this file draws them.
//
// A game is saved in sessionStorage as its setup and moves, so a locked phone or a
// reload carries on. Names stay on the phone: no beacon carries one. Everything
// typed or fetched reaches the page through textContent.
//
// MEASUREMENT: no new event names. play_started when an auction starts and
// play_wall_reached when a winner is tapped, both with game 'draft', in /play/'s
// shape. `players` and `deck` are the props /imposter-game/ already sends. A game
// stopped half way sends nothing: only a finished auction counts as played.
(function () {
  'use strict';
  // The working title. Change it here and nowhere else.
  var TITLE = 'The Draft';

  var R = window.DraftRules, KEY = 'anticsDraftGame', TAG = 'draft-game';
  var SHARE_URL = 'https://anticsapp.com/draft-game/?c=' + TAG + '-share';
  var DATA_URL = '/draft-game/categories.json';
  function $(id) { return document.getElementById('dg-' + id); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function el(tag, text) { var e = document.createElement(tag); if (text != null) e.textContent = text; return e; }

  document.title = TITLE + ': a free one-phone game | Antics';
  all('[data-title]').forEach(function (e) { e.textContent = TITLE; });

  // --- where the visit came from --------------------------------------------------
  // Same params and same storage key as /play/, so a promoter's code still reaches
  // the install link. Our own share tag counts arrivals and never becomes one.
  var promo = { code: null, offer: null }, shared = false;
  try {
    var q = location.search.toLowerCase();
    var mc = /[?&]c=([a-z0-9-]{1,32})(&|$)/.exec(q), mo = /[?&]o=([a-z0-9]{1,20})(&|$)/.exec(q);
    shared = !!mc && mc[1].indexOf(TAG) === 0;
    if (mc && !shared) promo.code = mc[1];
    if (mo) promo.offer = mo[1].toUpperCase();
    // One of the site's own tags is not a code somebody brought (OWN: /js/deal.js,
    // part 6), so it never replaces a brought code or offer kept earlier.
    var OWN = /^(site|seo|web|app|embed|get|uni|local|lang|ny|draft-game|bet-you-say-it)(-|$)/;
    var kept = JSON.parse(sessionStorage.getItem('anticsPlayPromo'));
    var brought = kept && (kept.offer || (kept.code && !OWN.test(kept.code)));
    var mine = promo.code && !promo.offer && OWN.test(promo.code);
    if ((promo.code || promo.offer) && !(mine && brought)) sessionStorage.setItem('anticsPlayPromo', JSON.stringify(promo));
    else if (kept) promo = kept;
  } catch (e) {}
  all('[data-get]').forEach(function (a) {
    a.href = '/get/?c=' + (promo.code || TAG) + (promo.offer ? '&o=' + promo.offer : '');
  });

  // --- state -----------------------------------------------------------------------
  var st = { sid: 'web-' + Math.random().toString(36).slice(2, 10), names: [], seen: {}, set: null, moves: [], sent: false };
  var cats = [], state = null;
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  (function load() {
    var s;
    try { s = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return; }
    if (!s || !Array.isArray(s.names) || !s.seen || !s.sid) return;
    try { if (s.set) state = R.replay(s.set, s.moves); } catch (e) { s.set = null; s.moves = []; }
    st = s;
  })();

  // sid lasts as long as the saved game, so a second play_started on the same
  // sessionId is a second game by the same group.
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
    var p = { game: 'draft', code: promo.code || (shared ? TAG + '-share' : 'none'), players: st.names.length, deck: st.set.category.id };
    for (var k in more) p[k] = more[k];
    return p;
  }

  // --- screens --------------------------------------------------------------------
  var SCREENS = ['setup', 'brief', 'bid', 'sold-to', 'judge', 'done'], shown = '';
  function show(name, key) {
    SCREENS.forEach(function (s) { $(s).hidden = s !== name; });
    document.body.classList.toggle('is-playing', name === 'brief' || name === 'bid' || name === 'sold-to' || name === 'judge');
    var was = shown;
    shown = name + key;
    if (was === shown) return;
    window.scrollTo(0, 0);
    if (was) $(name).querySelector('h1, h2').focus({ preventScroll: true });
  }

  // Large text or a short screen: when one item does not fit, the auction first drops
  // the two small lines on the card, then sets tighter, and if it still does not fit its fixed bar lets go, so the bar never hides
  // the names. Worked out per item, and only ever tighter within one, so nothing jumps
  // back under a finger.
  var fitted = '', fitWide = 0;
  function fit() {
    if ($('bid').hidden) { fitted = ''; return; }
    var c = $('bid').classList, root = document.documentElement;
    if (fitted !== shown || fitWide !== window.innerWidth) c.remove('is-snug', 'is-tight', 'is-loose');
    fitted = shown; fitWide = window.innerWidth;
    ['is-snug', 'is-tight', 'is-loose'].forEach(function (k) { if (root.scrollHeight > window.innerHeight + 1) c.add(k); });
  }
  window.addEventListener('resize', fit);

  function render() {
    if (!st.set) { drawSetup(); show('setup', ''); return; }
    var s = state, p = s.phase;
    if (p === 'bid' && !st.moves.length && !st.briefed) {
      $('brief-cat').textContent = s.category.name;
      $('brief-ask').textContent = s.category.ask;
      show('brief', '');
      return;
    }
    if (p === 'bid') drawBid(s);
    else if (p === 'sold') drawSold(s);
    else if (p === 'rest') drawRest(s);
    else if (p === 'judge') drawJudge(s);
    else drawDone(s);
    all('[data-undo]').forEach(function (b) { b.disabled = !st.moves.length; });
    show({ bid: 'bid', sold: 'sold-to', rest: 'sold-to', judge: 'judge', done: 'done' }[p], p + s.at);
    fit();
  }
  // The button in the same spot changes job between screens, so a double tap on
  // "Sold" must not also press "Next item". Bids are never held up.
  var turned = 0;
  function move(m) {
    if (m.charAt(0) !== 'b' && Date.now() - turned < 400) return;
    if (!R.allowed(st.set, st.moves, m)) return;
    st.moves.push(m);
    var was = state.phase;
    state = R.replay(st.set, st.moves);
    if (state.phase !== was) turned = Date.now();
    if (state.phase === 'done' && !st.sent) {
      st.sent = true;     // once a game, even if the winner is undone and tapped again
      beacon('play_wall_reached', props({ cards: state.items.length, reason: 'complete' }));
    }
    save();
    render();
  }
  all('[data-undo]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!st.moves.length) return;
      st.moves.pop();
      state = R.replay(st.set, st.moves);
      save();
      render();
      $('live').textContent = 'Undone.';
    });
  });

  // --- 1: names and category --------------------------------------------------------
  function drawSetup() {
    var list = $('chips');
    list.textContent = '';
    st.names.forEach(function (n, i) {
      var li = el('li'), b = el('button', n), x = el('span', '×');
      b.type = 'button';
      b.setAttribute('aria-label', 'Remove ' + n);
      x.setAttribute('aria-hidden', 'true');
      b.appendChild(x);
      b.addEventListener('click', function () { st.names.splice(i, 1); oops(''); save(); drawSetup(); $('name').focus(); });
      li.appendChild(b);
      list.appendChild(li);
    });
    $('entry').hidden = st.names.length >= R.MAX;
  }
  function oops(text) { $('err').textContent = text; }
  // At most 20 characters, cut between whole ones so an emoji never breaks.
  function clip(s) {
    var c = window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(s), function (x) { return x.segment; }) : Array.from(s);
    return c.slice(0, 20).join('').trim();
  }
  // Takes one name, or a pasted list with commas. True if everyone got in.
  function addNames() {
    var box = $('name'), left = [], over = [], why = '';
    box.value.split(/[\n,]/).forEach(function (raw) {
      var n = clip(raw.replace(/\s+/g, ' ').trim());
      if (!n) return;
      if (st.names.length >= R.MAX) { over.push(n); return; }
      if (st.names.some(function (o) { return o.toLowerCase() === n.toLowerCase(); })) {
        left.push(n); why = 'There’s already a ' + n + '. Give one of them a nickname.'; return;
      }
      st.names.push(n);
    });
    if (over.length) why = 'Six is the most. Take someone out to add ' + over.join(', ') + '.';
    box.value = left.join(', ');
    oops(why);
    save();
    drawSetup();
    return !left.length && !over.length;
  }
  $('entry').addEventListener('submit', function (e) { e.preventDefault(); addNames(); $('name').focus(); });

  function begin(cat) {
    if (!addNames()) { $('name').focus(); return; }     // a typed name nobody pressed Add on still plays
    if (st.names.length < R.MIN) {
      var need = R.MIN - st.names.length;
      oops('You need 3 players. Add ' + need + ' more ' + (need === 1 ? 'name' : 'names') + '.');
      $('name').focus();
      return;
    }
    var seen = st.seen[cat.id] || [];
    st.set = R.setup(st.names, cat, seen, Math.random);
    st.seen[cat.id] = seen.filter(function (t) { return st.set.items.indexOf(t) < 0; }).concat(st.set.items);
    st.moves = [];
    st.briefed = false;
    st.sent = false;
    state = R.replay(st.set, st.moves);
    save();
    beacon('play_started', props({ names: 'yes' }));
    render();
  }
  function loadCats() {
    $('loadfail').hidden = true;
    fetch(DATA_URL).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      cats = d.categories;
      cats.forEach(function (c) {
        var b = el('button', c.name);
        b.type = 'button';
        b.addEventListener('click', function () { begin(c); });
        $('cats').appendChild(b);
      });
    }).catch(function () { $('loadfail').hidden = false; });
  }
  $('reload').addEventListener('click', loadCats);

  $('go').addEventListener('click', function () { st.briefed = true; turned = Date.now(); save(); render(); });

  // --- 2: the auction -----------------------------------------------------------------
  function drawBid(s) {
    var top = s.leader, box = $('people'), stuck = true;
    $('step').textContent = 'Item ' + (s.at + 1) + ' of ' + s.items.length;
    $('cat').textContent = s.category.name;
    $('goal').textContent = 'At the end: ' + s.category.ask;
    $('bid').classList.toggle('is-first', s.at === 0);
    $('bid').classList.toggle('is-many', s.players.length > 4);
    $('item').textContent = s.items[s.at];
    // Tiles are kept between taps, so the finger and the focus stay where they are
    if (box.children.length !== s.players.length) {
      box.textContent = '';
      s.players.forEach(function (_, i) {
        var b = el('button');
        b.type = 'button';
        b.appendChild(el('b'));
        b.appendChild(el('small'));
        b.addEventListener('click', function () { move('b' + i); });
        box.appendChild(b);
      });
    }
    s.players.forEach(function (p, i) {
      var b = box.children[i], why = R.blocked(s, i), togo = R.EACH - p.team.length;
      if (!why) stuck = false;
      b.disabled = !!why;
      b.className = i === top ? 'is-top' : '';
      b.children[0].textContent = p.name;
      b.children[1].textContent = why === 'full' ? 'Team full'
        : i === top ? (why ? 'All in: ' : 'Winning: ') + s.bid + ' of ' + p.coins
        : why ? (p.coins ? 'Only ' + R.coins(p.coins) : 'No coins left')
        : R.coins(p.coins) + ', needs\u00a0' + togo;
    });
    var none = top < 0;
    $('now').textContent = none ? 'No bids yet' : R.coins(s.bid);
    $('now-say').textContent = !none ? s.players[top].name + ' is winning. Anyone else?'
      : stuck ? 'Everyone with a space left is skint, so it goes free.' : 'Read it out. Want it? Shout “me!” Tap whoever shouts: one tap, one coin.';
    $('live').textContent = none ? '' : s.players[top].name + ', ' + R.coins(s.bid);
    var go = $('sold');
    go.textContent = none ? (stuck ? 'Give it away' : 'Nobody wants it') : 'Sold to ' + s.players[top].name;
    go.className = none && !stuck ? 'btn btn--ghost' : 'btn';
  }
  $('sold').addEventListener('click', function () { move(state.leader < 0 ? 'f' : 's'); });

  // --- 3: who got it ------------------------------------------------------------------
  function got(list, items) {
    list.textContent = '';
    items.forEach(function (it) {
      var li = el('li', it.text + ' ');
      li.appendChild(el('small', it.paid ? R.coins(it.paid) : 'free'));
      list.appendChild(li);
    });
  }
  function drawSold(s) {
    var l = s.last, name = s.players[l.who].name, last = s.at >= s.items.length;
    $('sold-step').textContent = 'Item ' + s.at + ' of ' + s.items.length;
    $('sold-label').textContent = l.item.paid ? 'Sold!' : l.skint ? 'Nobody could pay' : 'Nobody wanted it';
    $('sold-who').textContent = l.item.paid ? name + ' got it' : name + (l.skint ? ' gets it free' : ' is stuck with it');
    got($('got'), [l.item]);
    $('why').textContent = (l.item.paid ? '' : l.tie ? 'Picked at random from whoever has the fewest items.' : 'They had the fewest items.')
      + (l.item.paid ? R.coins(s.players[l.who].coins) + ' left.' : '');
    $('pass').textContent = last ? '' : l.kept ? name + ' keeps the phone.' : 'Pass the phone to ' + name + '.';
    $('next').textContent = last ? 'See the teams' : 'Next item';
  }
  function drawRest(s) {
    var name = s.players[s.rest.who].name;
    $('sold-step').textContent = 'That’s everything';
    $('sold-label').textContent = 'Everyone else is full';
    $('sold-who').textContent = name + ' gets the rest, free';
    got($('got'), s.rest.items);
    $('why').textContent = $('pass').textContent = '';
    $('next').textContent = 'See the teams';
  }
  $('next').addEventListener('click', function () { move('n'); });

  // --- 4: the teams -------------------------------------------------------------------
  function drawJudge(s) {
    var box = $('teams');
    $('judge-cat').textContent = s.category.name;
    $('ask').textContent = s.category.ask;
    box.textContent = '';
    s.players.forEach(function (p, i) {
      var b = el('button');
      b.type = 'button';
      b.appendChild(el('b', p.name));
      p.team.forEach(function (it) { b.appendChild(el('span', it.text)); });
      b.addEventListener('click', function () { move('w' + i); });
      box.appendChild(b);
    });
  }

  // --- 5: the result ------------------------------------------------------------------
  function drawDone(s) {
    var w = s.players[s.winner];
    $('done-cat').textContent = s.category.name;
    $('won').textContent = w.name + ' wins';
    got($('won-team'), w.team);
    $('share-say').textContent = '';
    $('copy').hidden = true;
  }
  $('share').addEventListener('click', function () {
    var text = R.shareText(state, TITLE, SHARE_URL), say = $('share-say'), box = $('copy');
    function byHand() { say.textContent = 'Copy this and paste it in the chat.'; box.value = text; box.hidden = false; box.focus(); box.select(); }
    function copy() {
      if (!navigator.clipboard || !navigator.clipboard.writeText) { byHand(); return; }
      navigator.clipboard.writeText(text).then(function () { say.textContent = 'Copied. Paste it in the chat.'; }, byHand);
    }
    if (!navigator.share) { copy(); return; }
    try {
      navigator.share({ text: text }).catch(function (err) {
        if (err && (err.name === 'AbortError' || err.name === 'InvalidStateError')) return;   // they closed the sheet
        copy();
      });
    } catch (e) { copy(); }
  });

  function reset() { st.set = null; st.moves = []; state = null; oops(''); save(); render(); }
  $('again').addEventListener('click', reset);

  // --- stopping half way ---------------------------------------------------------------
  var stop = $('stop');
  all('[data-quit]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (stop.showModal) stop.showModal();
      else if (window.confirm('Stop this game? The teams so far will be lost.')) reset();
    });
  });
  $('keep').addEventListener('click', function () { stop.close(); });
  $('quit').addEventListener('click', function () { stop.close(); reset(); });

  loadCats();
  render();
})();
