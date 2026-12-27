// New Year predictions, anticsapp.com/new-year-predictions/ (24 Dec 2026).
//
// One phone, 3 to 12 names, ten Most Likely To questions about the year ahead.
// One tap on a name scores it and moves on; at the end the answers become a
// picture for the group chat. Screens: names, question, the winner's name,
// drumroll, results, plus one small sheet (add someone, stop, clear).
//
// NEXT YEAR: change YEAR here, the year in index.html's words, and add a
// /2028/ short door. No clock decides the year: at twenty past midnight on
// 1 January the game still says 2027.
//
// QUESTIONS: every line in POOL is already published, word for word, on
// /new-years-eve-most-likely-to/ or /most-likely-to-questions/.
// .tools/ny-predictions-check.mjs proves it; run it after any edit.
//
// NAMES never leave the phone. They live in memory and in this tab's
// sessionStorage (so a locked phone or a refresh carries on), reach the page
// through textContent and the picture through fillText, and are never put in
// an address, a beacon, a file name or the console.
//
// MEASUREMENT: no new event names. play_started (Start and Play again) and
// play_wall_reached (the first time a game's results show), the beacon
// /imposter-game/ sends, live site only.
(function () {
  'use strict';

  var YEAR = 2027;
  var MIN = 3, MAX = 12, NAME_MAX = 12, EARLY = 5, WIN_MS = 4000, SETTLE_MS = 450;
  var KEY = 'anticsNyPredictions';
  var SHORT_LINK = 'https://anticsapp.com/' + YEAR + '/';

  // Ten slots, January to Christmas. A game takes one line from each, in order.
  // The first line of slot one always opens a room's first game.
  var POOL = [
    ['Break their New Year’s resolution by the 2nd of January.', 'Sleep through their alarm and miss something huge.'],
    ['Get engaged after three months.', 'Get married in Vegas.', 'Fall in love with a stranger on holiday.', 'Get engaged to someone the group has never met.'],
    ['Get promoted by accident.', 'Become an entrepreneur.', 'Fall for a pyramid scheme and recruit the group.', 'Become a wellness influencer overnight.'],
    ['Lose a fight with a seagull over chips.', 'Lock themselves out twice in one day.', 'Dye their hair at 2am and call it a rebrand.', 'Get stuck in a jumper in public.'],
    ['Get kicked off a plane.', 'Get a tattoo on holiday. Of the holiday.', 'Get upgraded to first class by charm alone.', 'Come back from one weekend away saying “it changed me”.'],
    ['Get married in secret and announce it by accident.', 'Marry someone from the group chat.', 'Get a matching tattoo with someone they’ve known a month.', 'Move cities for someone they’ve known a fortnight.'],
    ['Go viral for the wrong reasons.', 'End up on reality TV.', 'Become famous, for something weird.', 'Get quoted in the local paper for something daft.'],
    ['Forget their best mate’s birthday.', 'Get removed from a group chat.', 'Accidentally give away a surprise party.', 'Ghost their own birthday party.'],
    ['Accidentally join a cult.', 'Win the lottery and lose the ticket.', 'Get elected mayor of a town they don’t live in, somehow.', 'Adopt a pet on impulse and name it something unhinged.'],
    ['Bring a fake partner home for Christmas.', 'Put their Christmas tree up in October.', 'Get a job as a shopping centre Santa.', 'Buy a Christmas tree too big to fit through the door.']
  ];
  var LAST = POOL.length;

  function $(id) { return document.getElementById('nyp-' + id); }
  var root = document.getElementById('nyp');
  if (!root) return;
  var docEl = document.documentElement;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  function show(el, on) { el.hidden = !on; }
  function wipe(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function focusOn(el) { try { el.focus({ preventScroll: true }); } catch (e) {} }
  function points(n) { return n + (n === 1 ? ' point' : ' points'); }

  // --- state ------------------------------------------------------------------
  // qs[i] is [slot line index]; ans[i] is { w: [player indexes], all: true when
  // that was everybody playing at the time }. Points are always counted from
  // the answers, so an undo can never leave a stray one behind.
  function fresh() {
    return { v: 1, year: YEAR, screen: 'names', players: [], qs: [], ans: [], used: POOL.map(function () { return []; }),
      early: false, walled: false, sent: false, kept: false, everDone: false };
  }
  var st = fresh();

  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function forget() { try { sessionStorage.removeItem(KEY); } catch (e) {} }
  function whole(n, max) { return typeof n === 'number' && n % 1 === 0 && n >= 0 && n < max; }
  function restore() {
    var s;
    try { s = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return; }
    if (!s || s.v !== 1 || s.year !== YEAR || ['names', 'question', 'drum', 'results'].indexOf(s.screen) < 0) return;
    if (![s.players, s.qs, s.ans, s.used].every(Array.isArray)) return;
    if (s.players.length > MAX || !s.players.every(function (p) { return typeof p === 'string' && p === tidy(p) && p; })) return;
    if (s.used.length !== LAST || !s.used.every(function (u, i) { return Array.isArray(u) && u.every(function (k) { return whole(k, POOL[i].length); }); })) return;
    if (!s.ans.every(function (a) { return a && Array.isArray(a.w) && a.w.length && a.w.every(function (k) { return whole(k, s.players.length); }); })) return;
    if (s.screen !== 'names') {
      if (s.players.length < MIN || s.qs.length !== LAST || !s.qs.every(function (k, i) { return whole(k, POOL[i].length); })) return;
      if (s.screen === 'question' && s.ans.length >= LAST) return;
      if (s.screen === 'drum' && s.ans.length !== LAST) return;
      if (s.screen === 'results' && (s.ans.length < EARLY || s.ans.length > LAST)) return;
    }
    st = s;
  }

  function line(i) { return POOL[i][st.qs[i]]; }
  function tally() {
    var t = st.players.map(function () { return 0; });
    st.ans.forEach(function (a) { a.w.forEach(function (k) { t[k]++; }); });
    return t;
  }
  function names(list) { return list.map(function (k) { return st.players[k]; }); }

  // --- names --------------------------------------------------------------------
  // Twelve visible characters, cut by whole character so an emoji survives
  function chars(s) {
    if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s), function (x) { return x.segment; });
    return Array.from(s);
  }
  // Characters nobody can see go; the joiners inside an emoji or a Persian name
  // stay, but do not make a name on their own.
  function tidy(s) {
    s = s.replace(/[\u00AD\u115F\u1160\u180E\u200B\u2060-\u2064\u2800\u3164\uFEFF\uFFA0]/g, '').replace(/[\u0000-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!/[^\s\u200C\u200D\uFE00-\uFE0F]/.test(s)) return '';
    return chars(s).slice(0, NAME_MAX).join('').trim();
  }
  function same(a, b) { return a.toLocaleLowerCase() === b.toLocaleLowerCase(); }

  function twinOf(n) { return st.players.filter(function (p) { return same(p, n); })[0]; }
  // "Sam", "Sam and Jo", "Sam, Jo and Mia", "Sam, Jo, Mia and 4 more"
  function spoken(list) {
    if (list.length > 4) list = list.slice(0, 3).concat(list.length - 3 + ' more');
    return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
  }
  // A free name near a taken one that fits the box: Sam B, or Chris B for a Christopher
  function roomy(n) { return chars(n).length <= NAME_MAX - 2; }
  function near(twin) {
    var base = roomy(twin) ? twin : chars(twin).slice(0, 5).join('').replace(/[\s.'’-]+$/, '');
    var all = 'BCDEFGHIJKLMN'.split('').map(function (x) { return base + ' ' + x; });
    return all.filter(function (x) { return !twinOf(x); })[0];
  }

  // Adds what is in a field. Returns the names added; anything left out is said in errEl.
  function take(field, errEl) {
    var added = [], twins = [], over = [];
    field.value.split(',').forEach(function (part) {
      var n = tidy(part);
      if (!n) return;
      var twin = twinOf(n);
      if (twin) { if (twins.indexOf(twin) < 0) twins.push(twin); return; }
      if (st.players.length >= MAX) { over.push(n); return; }
      st.players.push(n);
      added.push(n);
    });
    var one = twins.length === 1 ? twins[0] : '', say = [];
    if (one) say.push('There’s already a ' + one + '. ' + (roomy(one) ? 'Add a letter, like ' : 'Try a shorter one, like ') + near(one) + '.');
    else if (twins.length) say.push(spoken(twins) + ' are already in. Two with the same name? Add a letter, like ' + near(twins[0]) + '.');
    if (over.length) say.push('12 is the most, so no room for ' + spoken(over) + '.');
    errEl.textContent = say.join(' ');
    show(errEl, say.length > 0);
    // One clash stays in the box to be changed: add to a short one, type over a long one
    field.value = one;
    if (one && !roomy(one)) { focusOn(field); field.select(); }
    if (added.length) save();
    return added;
  }
  function watchField(field, onAdd, onType, errEl) {
    field.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.keyCode === 229) return;   // 229: Enter is picking a word, not finishing
      e.preventDefault();
      onAdd();
    });
    function typed() {
      if (field.value.indexOf(',') > -1) { onAdd(); return; }
      var c = chars(field.value), long = c.length > NAME_MAX;
      if (long) field.value = c.slice(0, NAME_MAX).join('');
      if (onType) onType();   // clears the last message, so this one goes after it
      if (long) { errEl.textContent = 'Names stop at 12 letters. Try a shorter one.'; show(errEl, true); }
    }
    // Android keyboards compose every word: what is in the box counts at once,
    // but the box is only rewritten when the word is finished.
    field.addEventListener('input', function (e) {
      if (!e.isComposing) typed();
      else if (onType) onType();
    });
    field.addEventListener('compositionend', typed);
    // A list from Notes, one name a line, is a list of names
    field.addEventListener('paste', function (e) {
      var s = e.clipboardData ? e.clipboardData.getData('text/plain') : '';
      if (!/\S\s*[\r\n]\s*\S/.test(s)) return;
      e.preventDefault();
      s = s.split(/[\r\n]+/).map(function (x) { return x.replace(/^\s*(?:[-*•◦☐☑✓]|\d+[.)])\s+/, ''); }).join(',');
      field.value = field.value.slice(0, field.selectionStart) + s + field.value.slice(field.selectionEnd);
      onAdd();
    });
  }

  var field = $('field'), nameErr = $('name-err'), startBtn = $('start');
  function startLabel() {
    var have = st.players.length, need = MIN - have;
    var typed = tidy(field.value) ? 1 : 0;
    var ready = have + typed >= MIN;
    startBtn.disabled = !ready;
    startBtn.textContent = ready ? 'Start' : need === MIN ? 'Add 3 names to start' : 'Add ' + need + ' more to start';
  }
  function renderNames() {
    var list = $('chips');
    wipe(list);
    st.players.forEach(function (p, i) {
      var li = make('li'), b = make('button', 'nyp-chip');
      b.type = 'button';
      b.setAttribute('aria-label', 'Remove ' + p);
      b.appendChild(make('span', '', p));
      var x = make('span', 'nyp-x', '×');
      x.setAttribute('aria-hidden', 'true');
      b.appendChild(x);
      b.addEventListener('click', function (e) {
        holdSpot(e);
        st.players.splice(i, 1);
        show(nameErr, false);
        save();
        renderNames();
        var left = list.querySelectorAll('button');
        focusOn(left.length ? left[Math.min(i, left.length - 1)] : $('names'));
      });
      li.appendChild(b);
      list.appendChild(li);
    });
    show(list, st.players.length > 0);
    var full = st.players.length >= MAX;
    show($('entry'), !full);
    show($('full'), full);
    startLabel();
  }
  function addTyped() {
    var added = take(field, nameErr);
    if (added.length) renderNames(); else startLabel();
    focusOn(st.players.length < MAX ? field : $('full'));
  }
  watchField(field, addTyped, function () { show(nameErr, false); startLabel(); }, nameErr);
  // Keep the phone keyboard up when Add is tapped
  each([$('add'), $('late-add')], function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); }); });
  $('add').addEventListener('click', addTyped);
  startBtn.addEventListener('click', function () {
    if (tidy(field.value)) {
      take(field, nameErr);
      renderNames();
      if (!nameErr.hidden || st.players.length < MIN) return;
    }
    field.value = '';
    field.blur();
    begin();
  });

  // --- a game ---------------------------------------------------------------------
  // The next line for a slot: unused first, at random; when every line has been
  // seen, the one seen longest ago.
  function deal(slot) {
    var seen = st.used[slot], left = [];
    POOL[slot].forEach(function (_, k) { if (seen.indexOf(k) < 0) left.push(k); });
    var k = !left.length ? seen.shift() : (slot === 0 ? left[0] : left[Math.floor(Math.random() * left.length)]);
    seen.push(k);
    return k;
  }
  function begin() {
    dropPicture();
    st.ans = [];
    st.qs = POOL.map(function (_, i) { return deal(i); });
    st.early = st.walled = st.sent = st.kept = false;
    beacon('play_started', { game: 'mostLikelyTo', names: 'yes', players: st.players.length, deck: 'ny-predictions', code: CODE, lang: 'en' });
    go('question');
  }

  var tying = false, picked = [], news = '';
  function renderQuestion() {
    var i = st.ans.length, n = st.players.length;
    tying = false; picked = [];
    $('step').textContent = i + 1 === LAST ? 'Last one' : (i + 1) + ' of ' + LAST;
    $('q').textContent = line(i);
    $('hint').textContent = news || (i < 2 ? 'Shout three, two, one, POINT! Then tap who got the most.' : '');
    var grid = $('people');
    wipe(grid);
    grid.classList.toggle('is-many', n > 8);
    st.players.forEach(function (p, k) {
      var b = make('button', 'nyp-person');
      b.type = 'button';
      var tick = make('span', 'nyp-tick');
      tick.setAttribute('aria-hidden', 'true');
      b.appendChild(tick);
      b.appendChild(make('span', 'nyp-person-name', p));
      b.addEventListener('click', function (e) { if (tying) holdSpot(e); tapPerson(k); });
      grid.appendChild(b);
    });
    renderFoot();
    fitQuestion();
  }
  function renderFoot() {
    var i = st.ans.length;
    show($('late'), !tying && st.players.length < MAX);
    show($('foot'), !tying);
    show($('tie-foot'), tying);
    show($('swap'), st.used[i].length < POOL[i].length);
    show($('undo'), i > 0);
    $('people').setAttribute('aria-label', tying ? 'Tap everyone who tied' : 'Who got the most?');
    each($('people').children, function (b, k) {
      if (!tying) { b.removeAttribute('aria-pressed'); b.classList.remove('is-on'); return; }
      var on = picked.indexOf(k) > -1;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('is-on', on);
    });
    var go = $('tie-go'), c = picked.length;
    go.disabled = c < 2;
    go.textContent = c < 2 ? 'Tap everyone who tied' : c === 2 ? 'Point to both' : 'Point to all ' + c;
  }
  function tapPerson(k) {
    if (!tying) { score([k]); return; }
    var at = picked.indexOf(k);
    if (at < 0) picked.push(k); else picked.splice(at, 1);
    renderFoot();
  }
  $('tie').addEventListener('click', function (e) { holdSpot(e); tying = true; picked = []; renderFoot(); fitQuestion(); focusOn($('people')); });
  $('tie-off').addEventListener('click', function (e) { holdSpot(e); tying = false; picked = []; renderFoot(); fitQuestion(); focusOn($('tie')); });
  $('tie-go').addEventListener('click', function () { if (picked.length > 1) score(picked.slice().sort(function (a, b) { return a - b; })); });
  $('swap').addEventListener('click', function (e) {
    holdSpot(e);
    var i = st.ans.length;
    st.qs[i] = deal(i);
    save();
    renderQuestion();
    focusOn($('ask'));
  });
  $('undo').addEventListener('click', undo);
  $('drum-undo').addEventListener('click', undo);
  function undo() { stopWin(); st.ans.pop(); dropPicture(); go('question'); }

  // As big as fits: the question gives way first (44 to 22px), then the rows
  // (56 to 44px), then the hint, so nobody scrolls to find their name. On a
  // screen too short even for that (.is-tight) the game scrolls: the question
  // is never cut.
  function fitQuestion() {
    var box = $('ask'), q = $('q'), hint = $('hint');
    if (!box.offsetParent) return;
    root.classList.remove('is-tight');
    function fits() {
      var rows = [56, 52, 48, 44], r, s;
      for (r = 0; r < rows.length; r++) {
        root.style.setProperty('--nyp-row', rows[r] + 'px');
        for (s = 44; s >= 22; s--) {
          q.style.fontSize = s + 'px';
          if (box.scrollHeight <= box.clientHeight && q.scrollWidth <= q.clientWidth && root.scrollHeight <= root.clientHeight + 1) return true;
        }
      }
      return false;
    }
    show(hint, !!hint.textContent);
    if (!fits()) {
      show(hint, false);
      if (!fits()) root.classList.add('is-tight');
    }
    each(root.querySelectorAll('.nyp-person-name'), function (el) { fitWord(el, 17, 11); });
  }
  // Steps a name down until its longest word fits on a line. Only a name too
  // long at the smallest size may break inside a word.
  function fitWord(el, from, floor) {
    el.style.overflowWrap = 'normal';
    for (var s = from; s >= floor; s--) {
      el.style.fontSize = s + 'px';
      if (el.scrollWidth <= el.clientWidth) return;
    }
    el.style.overflowWrap = '';
  }

  // --- the winner's name -------------------------------------------------------
  var winTimer = 0;
  function score(list) {
    news = '';
    st.ans.push({ w: list, all: list.length === st.players.length });
    var next = st.ans.length >= LAST ? 'drum' : 'question';
    st.screen = next;         // a refresh now lands after this answer, not before it
    save();
    var many = list.length > 1, all = list.length === st.players.length, t = tally();
    $('win-top').textContent = many && !all ? 'It’s a tie' : 'It’s';
    var ns = names(list);
    var lines = all ? ['Everyone'] : ns.length > 3 ? [ns[0] + ', ' + ns[1] + ' + ' + (ns.length - 2)] : ns;
    $('win-say').textContent = many ? 'A point each. Explain yourselves.' : points(t[list[0]]) + '. Explain yourself.';
    paint('win');
    // two long names and a count: one name a line
    winLines = [lines, ns.length > 3 && !all ? [ns[0] + ',', ns[1] + ' + ' + (ns.length - 2)] : null];
    drawWinner();
    $('live').textContent = $('win-top').textContent + ' ' + lines.join(' and ') + '. ' + $('win-say').textContent;
    focusOn($('win'));
    armWin();
  }
  var winLines = [[], null];
  function drawWinner() {
    function put(list) {
      var who = $('win-who');
      wipe(who);
      list.forEach(function (n) { who.appendChild(make('span', '', n)); });
      return fitWinner(who, list.length);
    }
    if (!put(winLines[0]) && winLines[1]) put(winLines[1]);
  }
  function fitWinner(who, count) {
    var room = who.clientWidth, mid = who.parentNode, top = count === 1 ? 128 : count === 2 ? 88 : 68;
    var fits = true;
    each(who.children, function (el) {
      for (var s = top; s >= 30; s -= 2) {
        el.style.fontSize = s + 'px';
        if (el.scrollWidth <= room) return;
      }
      el.style.whiteSpace = 'normal';
      fits = false;
    });
    // On its side a phone is short: smaller again until the words fit too
    for (var i = 0; i < 40 && mid.lastElementChild.getBoundingClientRect().bottom - mid.firstElementChild.getBoundingClientRect().top > mid.clientHeight; i++) {
      each(who.children, function (el) { el.style.fontSize = Math.max(24, parseFloat(el.style.fontSize) - 3) + 'px'; });
    }
    return fits;
  }
  function armWin() { clearTimeout(winTimer); winTimer = setTimeout(function () { if (document.activeElement !== $('win-undo')) endWin(); }, WIN_MS); }
  function stopWin() { clearTimeout(winTimer); }
  function endWin() {
    if (shown !== 'win') return;
    stopWin();
    go(st.screen);
  }
  $('win').addEventListener('click', function (e) {
    if ($('win-undo').contains(e.target)) { undo(); return; }
    endWin();
  });
  $('win-undo').addEventListener('blur', function () { if (shown === 'win') armWin(); });

  // --- drumroll, results --------------------------------------------------------
  $('drum-go').addEventListener('click', function () { go('results'); });

  function leaders() {
    var t = tally(), top = Math.max.apply(null, t), w = [];
    t.forEach(function (n, k) { if (n === top) w.push(k); });
    return { top: top, w: w };
  }
  // The top of the results and the lime line on the picture. Everybody who is
  // level gets named; "nobody is safe" is only said when it is everybody.
  function verdict() {
    var L = leaders(), who = names(L.w), level = who.length, each = points(L.top) + ' each.';
    if (level === st.players.length) return { top: 'Too close to call', who: 'Nobody is safe in ' + YEAR, say: 'Everyone’s on ' + points(L.top) + '.', line: 'Nobody is safe in ' + YEAR };
    if (level === 1) return { top: 'The biggest ' + YEAR + ' goes to', who: who[0], say: points(L.top) + '. Good luck with that.', line: who[0] + ' is in for a big ' + YEAR };
    var line = (level > 3 ? who[0] + ', ' + who[1] + ' + ' + (level - 2) + ' more' : who.slice(0, -1).join(', ') + ' and ' + who[level - 1]) + ' are in for a big ' + YEAR;
    if (level > 3) return { top: 'Too close to call', who: 'It’s a ' + level + '-\u2060way tie', say: who.slice(0, -1).join(', ') + ' and ' + who[level - 1] + '. ' + each, line: line };
    return { top: 'The biggest ' + YEAR + ' goes to', who: who.slice(0, -1).join(', ') + ' and ' + who[level - 1], say: each + ' Good luck with that.', line: line };
  }
  // One line down to 40px, then as many as it takes
  function fitResults() {
    var big = $('res-who');
    for (var s = 64; s >= 26; s -= 2) {
      big.style.fontSize = s + 'px';
      big.style.whiteSpace = s >= 40 ? 'nowrap' : '';
      if (big.scrollWidth <= big.clientWidth && big.offsetHeight <= s * 2.2) break;
    }
  }
  function renderResults() {
    var v = verdict(), t = tally();
    $('res-top').textContent = v.top;
    $('res-who').textContent = v.who;
    $('res-say').textContent = v.say;
    fitResults();
    show($('carry'), st.early);
    $('carry').textContent = 'Carry on, ' + (LAST - st.ans.length) + ' to go';
    var list = $('table');
    wipe(list);
    st.players.map(function (p, k) { return [p, t[k]]; })
      .sort(function (a, b) { return b[1] - a[1]; })
      .forEach(function (r) {
        var li = make('li');
        li.appendChild(make('bdi', 'nyp-t-name', r[0]));
        li.appendChild(document.createTextNode(' '));
        li.appendChild(make('strong', '', String(r[1])));
        if (!r[1]) li.appendChild(make('span', 'nyp-t-safe', ', got away with it'));
        list.appendChild(li);
      });
    show($('oops'), false);
    show($('link-say'), false);
    show($('link-too-say'), false);
    renderSend();
    if (!picture) drawSoon();
    if (!st.walled) {
      st.walled = true; st.everDone = true;
      save();
      beacon('play_wall_reached', { game: 'mostLikelyTo', cards: st.ans.length, code: CODE, reason: st.early ? 'early' : 'complete', lang: 'en' });
    }
  }

  // --- the picture ----------------------------------------------------------------
  // Drawn as soon as the last answer is in (behind the drumroll), so the file
  // exists before anybody taps Send: an iPhone can refuse the share sheet when
  // work happens between the tap and the call.
  var picture = null, drawNo = 0;     // { file, url, canSend }
  function dropPicture() {
    drawNo++;
    if (picture) { try { URL.revokeObjectURL(picture.url); } catch (e) {} }
    picture = null;
    var img = $('pic');
    img.removeAttribute('src');
    show(img, false);
  }
  function drawSoon() {
    var mine = ++drawNo;
    var t = tally();
    var d = {
      year: YEAR,
      hero: verdict().line,
      safe: st.players.filter(function (_, k) { return !t[k]; }),
      rows: st.ans.map(function (a, i) { return [a.all ? ['Everyone'] : names(a.w), line(i)]; })
    };
    var waited = new Promise(function (ok) { setTimeout(ok, 1500); });
    var font = document.fonts && document.fonts.load
      ? document.fonts.load('800 100px "Bricolage Grotesque"', 'Our ' + YEAR + st.players.join('')).catch(function () {}) : Promise.resolve();
    Promise.race([font, waited]).then(function () {
      if (mine !== drawNo) return;
      var cv = document.createElement('canvas');
      drawPicture(cv, d);
      cv.toBlob(function (blob) {
        if (mine !== drawNo || !blob) return;
        var file = null, can = false;
        try {
          file = new File([blob], 'our-' + YEAR + '-predictions.png', { type: 'image/png' });
          can = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
        } catch (e) { can = false; }
        picture = { file: file, url: URL.createObjectURL(blob), canSend: can };
        var img = $('pic');
        img.width = cv.width; img.height = cv.height;
        img.src = picture.url;
        show(img, true);
        renderSend();
      }, 'image/png');
    });
  }

  // d = { year, hero, safe:[names on nought], rows:[[names[], 'Published line.'], ...] }, 5 to 10 rows.
  function drawPicture(cv, d) {
    var n = d.rows.length, W = 1080, M = 72, Y0 = 244, TOP = 58, PAD = 12, FOOT = 196;
    var H = Math.max(1080, Y0 + TOP + 93 * n + PAD + FOOT), rh = (H - Y0 - TOP - PAD - FOOT) / n;
    var DISP = '"Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif', BODY = '-apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    var IN = W - 2 * M, BOX = 54, TXT = IN - BOX - 28;
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    c.textBaseline = 'alphabetic';
    try { c.direction = 'ltr'; } catch (e) {}
    function f(size, font, w) { c.font = w + ' ' + size + 'px ' + font; }
    function T(s, x, y, size, col, font, w, align) { f(size, font, w); c.fillStyle = col; c.textAlign = align || 'left'; c.fillText(s, x, y); }
    function fit(s, max, size, floor, font, w) { for (; size > floor; size--) { f(size, font, w); if (c.measureText(s).width <= max) break; } return size; }
    function cut(list, max, pre, last) {   // whole names only: "Sam + Jo", "Sam, Jo + 2"
      var s = pre + (list.length > 1 && last ? list.slice(0, -1).join(', ') + ' + ' + list[list.length - 1] : list.join(', '));
      for (var k = list.length - 1; k > 0 && c.measureText(s).width > max; k--) s = pre + list.slice(0, k).join(', ') + ' + ' + (list.length - k);
      return s;
    }
    // Names shrink before any are left out: the picture is the only record
    function N(list, y, size, floor, col, font, w, pre, last, max) {
      var s;
      for (; size >= floor; size--) { f(size, font, w); s = cut(list, max, pre, last); if (s === cut(list, 1e9, pre, last)) break; }
      T(s, M, y, Math.max(size, floor), col, font, w);
    }
    function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    c.fillStyle = '#0E0A1F'; c.fillRect(0, 0, W, H);
    var t = 'Our ' + d.year + ' predictions';
    T(t, M, 142, fit(t, IN, 100, 60, DISP, 800), '#FFFFFF', DISP, 800);
    T(d.hero, M, 212, fit(d.hero, IN, 50, 22, DISP, 800), '#B8FF3D', DISP, 800);
    c.fillStyle = '#1C1535'; rr(M - 32, Y0, IN + 64, TOP + rh * n + PAD, 28); c.fill();
    T('Who’s most likely to…', M, Y0 + 44, 32, '#D8D3EE', BODY, 600);
    d.rows.forEach(function (r, i) {
      var y = Y0 + TOP + i * rh, o = (rh - 93) / 2, q = r[1].replace(/\.$/, '');
      c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(M, y, IN, 2);
      N(r[0], y + o + 43, 43, 22, '#B8FF3D', DISP, 800, '', true, TXT);
      T(q, M, y + o + 79, fit(q, TXT, 33, 26, BODY, 600), '#FFFFFF', BODY, 600);
      c.strokeStyle = '#BDB6E0'; c.lineWidth = 4; rr(W - M - BOX, y + (rh - BOX) / 2 + 1, BOX, BOX, 12); c.stroke();
    });
    var fy = H - FOOT;
    if (d.safe.length) N(d.safe, fy + 52, 32, 24, '#D8D3EE', BODY, 600, 'Got away with it: ', false, IN);
    T('Tick them off next New Year’s Eve', M, fy + (d.safe.length ? 100 : 78), 32, '#D8D3EE', BODY, 600);
    T('Do yours: anticsapp.com/' + d.year, M, fy + 162, 46, '#FFFFFF', DISP, 800);
    T('ANTICS', W - M, fy + 162, 46, '#FFFFFF', DISP, 800, 'right');
  }

  // --- sending and saving -----------------------------------------------------------
  // The picture goes alone, no text or link with it: chat apps treat text sent
  // with a picture differently, and the picture must never be the part dropped.
  // Its address is drawn on it; once it has gone, a button offers the link too.
  // Nothing says it was SENT: the phone does not tell us which option was picked.
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var send = $('send'), saveLink = $('save'), sending = false;
  function pink(el, on) { el.classList.toggle('btn--ghost', !on); }
  function renderSend() {
    var ready = !!picture, can = ready && picture.canSend;
    show(send, !ready || can);
    send.disabled = !ready;
    send.textContent = ready ? 'Send it to the group' : 'Making your picture…';
    // Once they have the picture, the next thing to play comes up under the button
    var next = st.sent || (st.kept && ready && !can), box = $('app-box');
    pink(send, !next);
    pink($('app'), next);
    show($('link-too'), next);
    if (next) $('link-too-say').after(box); else box.parentNode.insertBefore(box, $('carry'));
    show(saveLink, ready && !IOS);
    pink(saveLink, !can && !next);
    if (ready) { saveLink.href = picture.url; saveLink.setAttribute('download', 'our-' + YEAR + '-predictions.png'); }
    show($('save-say'), ready && !IOS && !can);
    // On an iPhone a press on the picture selects its words instead of offering to
    // save it. The share sheet has Save Image; an in-app browser has neither, so
    // there the picture goes as wide as the phone, ready for a screenshot.
    show($('keep-say'), ready && IOS);
    $('keep-say').classList.toggle('is-main', !can);
    $('keep-say').textContent = can ? 'To keep a copy, tap Send it to the group, then Save Image.' : 'Take a screenshot of the picture, then send it to the group.';
    root.classList.toggle('is-shot', ready && IOS && !can);
    $('oops').textContent = 'That didn’t work. ' + (IOS ? 'Take a screenshot' : 'Save the picture') + ' instead.';
  }
  send.addEventListener('click', function () {
    if (!picture || sending) return;
    sending = true;
    show($('oops'), false);
    var done = function () { sending = false; };
    try {
      navigator.share({ files: [picture.file] }).then(function () {
        done();
        st.sent = st.kept = true;
        save();
        if (shown === 'results') { renderSend(); $('app-box').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'instant' : 'smooth' }); }
      }, function (err) {
        done();
        if (err && (err.name === 'AbortError' || err.name === 'InvalidStateError')) return;
        show($('oops'), true);
      });
    } catch (e) { done(); show($('oops'), true); }
  });
  // After the click has done its work, so the download is not disturbed
  saveLink.addEventListener('click', function () { st.kept = true; save(); setTimeout(function () { if (shown === 'results') renderSend(); }, 300); });

  function invite(say) {
    var text = 'Ten questions about who will do what in ' + YEAR + '. Do yours tonight: ' + SHORT_LINK;
    show(say, false);
    function tell(s) { say.textContent = s; show(say, true); }
    function copy() {
      if (!navigator.clipboard || !navigator.clipboard.writeText) { tell(SHORT_LINK); return; }
      navigator.clipboard.writeText(text).then(function () { tell('Link copied. Paste it in the chat.'); }, function () { tell(SHORT_LINK); });
    }
    if (!navigator.share) { copy(); return; }
    try {
      navigator.share({ text: text }).catch(function (err) {
        if (err && (err.name === 'AbortError' || err.name === 'InvalidStateError')) return;
        copy();
      });
    } catch (e) { copy(); }
  }
  $('invite').addEventListener('click', function () { invite($('link-say')); });
  $('link-too').addEventListener('click', function () { invite($('link-too-say')); });

  // --- going again -------------------------------------------------------------------
  function playAgain() { begin(); }
  function newNames() { dropPicture(); st = fresh(); forget(); field.value = ''; go('names'); }
  function guarded(then) { if (st.kept) then(); else ask('Got your picture? This clears it.', then); }
  function ask(words, then) { $('sheet-clear-h').textContent = words; openSheet('clear', then); }
  // "Show the results" tapped too soon: the rest of the questions are still there
  $('carry').addEventListener('click', function () {
    dropPicture();
    st.early = st.sent = st.kept = false;
    go('question');
  });
  $('again').addEventListener('click', function () { guarded(playAgain); });
  $('reset').addEventListener('click', function () { guarded(newNames); });

  // --- the sheet ----------------------------------------------------------------------
  var sheet = $('sheet'), sheetOpen = '', sheetFrom = null, clearThen = null;
  var page = document.querySelector('.page'), lateField = $('late-field'), lateErr = $('late-err');
  function openSheet(kind, then) {
    if (sheetOpen) return;
    sheetOpen = kind;
    sheetFrom = document.activeElement;
    clearThen = then || null;
    shownAt = Date.now();
    each(['late', 'stop', 'clear'], function (k) { show($('sheet-' + k), k === kind); });
    sheet.setAttribute('aria-labelledby', 'nyp-sheet-' + kind + '-h');
    if (kind === 'stop') {
      var enough = st.ans.length >= EARLY;
      show($('stop-show'), enough);
      show($('stop-say'), !enough);
      pink($('stop-keep'), !enough);
    }
    if (kind === 'late') { lateField.value = ''; show(lateErr, false); lateNames = []; }
    show(sheet, true);
    page.inert = true;
    lock();
    focusOn(kind === 'late' ? lateField : $('sheet-' + kind + '-h'));
  }
  function closeSheet(quiet) {
    if (!sheetOpen) return;
    sheetOpen = '';
    shownAt = Date.now();
    show(sheet, false);
    page.inert = false;
    lock();
    if (!quiet && sheetFrom && document.contains(sheetFrom)) focusOn(sheetFrom);
  }
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  sheet.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
    if (e.key !== 'Tab') return;
    var stops = Array.prototype.filter.call(sheet.querySelectorAll('button, input'), function (el) { return el.offsetParent && !el.disabled; });
    if (!stops.length) return;
    var first = stops[0], last = stops[stops.length - 1], at = stops.indexOf(document.activeElement);
    if (e.shiftKey && at <= 0) { e.preventDefault(); focusOn(last); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); focusOn(first); }
  });
  each(sheet.querySelectorAll('[data-close]'), function (b) { b.addEventListener('click', function () { closeSheet(); }); });

  $('late').addEventListener('click', function () { openSheet('late'); });
  var lateNames = [];
  function addLate() {
    var added = take(lateField, lateErr);
    if (added.length) {      // on the question straight away, even if another name needs changing
      lateNames = lateNames.concat(added);
      news = spoken(lateNames) + (lateNames.length === 1 ? '’s' : ' are') + ' in. No points yet.';
      renderQuestion();
    }
    if (!added.length || !lateErr.hidden) { focusOn(lateField); return; }
    lateField.blur();
    closeSheet(true);
    $('live').textContent = news;
    focusOn($('ask'));
  }
  watchField(lateField, addLate, function () { show(lateErr, false); }, lateErr);
  $('late-add').addEventListener('click', addLate);

  $('stop').addEventListener('click', function () { openSheet('stop'); });
  $('stop-show').addEventListener('click', function () {
    closeSheet(true);
    st.early = st.ans.length < LAST;
    go('results');
  });
  // Start again mid-game keeps the names on the first screen, where each can be
  // taken off with a tap; the answers go.
  $('stop-new').addEventListener('click', function () {
    closeSheet(true);
    focusOn($('stop'));
    function wipeGame() {
      dropPicture();
      st.ans = []; st.qs = [];
      if (!st.everDone) st.used = fresh().used;
      go('names');
    }
    if (st.ans.length) ask('Start again? This clears your answers.', wipeGame); else wipeGame();
  });
  $('clear-yes').addEventListener('click', function () { var then = clearThen; closeSheet(true); if (then) then(); });

  // The phone keyboard covers the foot of the screen: lift the sheet above it
  if (window.visualViewport) {
    var lift = function () {
      var v = window.visualViewport;
      sheet.style.setProperty('--nyp-kb', Math.max(0, Math.round(window.innerHeight - v.height - v.offsetTop)) + 'px');
    };
    window.visualViewport.addEventListener('resize', lift);
    window.visualViewport.addEventListener('scroll', lift);
  }

  // --- moving between screens -------------------------------------------------------------
  var screens = ['names', 'question', 'win', 'drum', 'results'], shown = '';
  // DOUBLE-TAP GUARD, as /imposter-game/dealer.js: until a new screen has been
  // up for a moment the page takes no taps, so the second tap of a double tap
  // can never score the next question or open a link that moved under it.
  var shownAt = 0;
  // The same for a button that changes what is under the finger without a new
  // screen: for that moment only the spot just tapped is dead, so a quick tap on
  // a name elsewhere still counts. Keyboard presses (detail 0) are never held.
  var spot = { t: 0, x: 0, y: 0 };
  function holdSpot(e) { if (e.detail) spot = { t: Date.now(), x: e.clientX, y: e.clientY }; }
  document.addEventListener('click', function (e) {
    var now = Date.now();
    var again = e.detail && now - spot.t < SETTLE_MS && Math.abs(e.clientX - spot.x) < 30 && Math.abs(e.clientY - spot.y) < 24;
    if (now - shownAt >= SETTLE_MS && !again) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  // The same words as the rule in site.css: a phone upright, or on its side
  var phone = window.matchMedia('(max-width: 767px), (max-width: 1023px) and (max-height: 540px)');
  function playing() { return shown === 'question' || shown === 'win' || shown === 'drum'; }
  // On a phone the game covers the page, so the page behind it is switched off
  function lock() {
    var over = playing() && phone.matches;
    docEl.classList.toggle('nyp-lock', over || !!sheetOpen);
    each(document.querySelectorAll('.skip, .crumb, .page-head, .tool-body, .installbar'), function (el) { el.inert = over; });
  }
  function paint(name) {
    shownAt = Date.now();
    shown = name;
    screens.forEach(function (s) { show($(s), s === name); });
    root.classList.toggle('is-play', playing());
    root.classList.toggle('is-win', name === 'win');
    root.classList.toggle('is-results', name === 'results');
    document.querySelector('.tool-wrap').classList.toggle('nyp-loose', name === 'results');
    lock();
    tuckBar();
  }
  function toPanel() {
    var r = root.getBoundingClientRect();
    if (playing() && phone.matches) return;
    if (r.top < 0 || r.top > window.innerHeight * 0.25 || r.bottom > window.innerHeight) {
      window.scrollTo({ top: Math.max(0, r.top + window.pageYOffset - 12), behavior: 'instant' });
    }
  }
  function go(name) {
    st.screen = name;
    save();
    paint(name);
    if (name === 'names') { renderNames(); awake(false); }
    if (name === 'question') { renderQuestion(); news = ''; awake(true); }
    if (name === 'drum' && !picture) drawSoon();
    if (name === 'results') { renderResults(); awake(false); }
    toPanel();
    trail();
    focusOn(name === 'names' ? $('names') : name === 'question' ? $('ask') : name === 'drum' ? $('drum-h') : $('res-head'));
  }

  // THE BACK BUTTON mid-game opens "Stop here?" instead of leaving the page.
  // One history entry, same address, only while a game is on.
  var ignorePop = false;
  function trail() {
    try {
      var on = !!(history.state && history.state.nyp);
      if (playing() && !on) history.pushState({ nyp: 1 }, '');
      else if (!playing() && on) { ignorePop = true; history.back(); }
    } catch (e) {}
  }
  window.addEventListener('popstate', function () {
    if (ignorePop) { ignorePop = false; setTimeout(toPanel, 0); return; }
    if (!playing()) return;
    if (sheetOpen) closeSheet();
    else {
      if (shown === 'win') endWin();
      openSheet('stop');
    }
    trail();
  });

  // Keep the screen on during a game, where the browser can
  var lockHeld = null, wantAwake = false;
  function awake(on) {
    wantAwake = on;
    if (!on) { if (lockHeld) { try { lockHeld.release(); } catch (e) {} lockHeld = null; } return; }
    if (lockHeld || !navigator.wakeLock || document.visibilityState !== 'visible') return;
    try {
      navigator.wakeLock.request('screen').then(function (w) {
        if (!wantAwake || lockHeld) { w.release(); return; }
        lockHeld = w;
        w.addEventListener('release', function () { if (lockHeld === w) lockHeld = null; });
      }, function () {});
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (wantAwake) awake(true); });

  // The install bar tucks away while the panel is in view: the shared tuck()
  // of /js/deal.js, with this page's own word. In view means 40 percent of the
  // panel, or of the screen when the panel is the taller of the two.
  function tuckBar(still) {
    var bar = document.querySelector('.installbar');
    if (!bar) return;
    var r = root.getBoundingClientRect(), h = window.innerHeight;
    var on = playing() || Math.min(r.bottom, h) - Math.max(r.top, 0) >= 0.4 * Math.min(r.height, h);
    var list = (bar.getAttribute('data-tuck') || '').split(' ').filter(Boolean), i = list.indexOf('predictions');
    if (on && i < 0) list.push('predictions');
    if (!on && i > -1) list.splice(i, 1);
    if (list.length) bar.setAttribute('data-tuck', list.join(' '));
    else bar.removeAttribute('data-tuck');
    if (bar.classList.contains('is-tucked') === list.length > 0) return;
    if (still) bar.style.transition = 'none';
    bar.classList.toggle('is-tucked', list.length > 0);
    if (still) { void bar.offsetWidth; bar.style.transition = ''; }
  }
  var queued = false;
  function soon() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; tuckBar(); });
  }
  window.addEventListener('scroll', soon, { passive: true });
  var wide = window.innerWidth;
  window.addEventListener('resize', function () {
    soon();
    lock();
    if (shown === 'question') fitQuestion();
    if (shown === 'win') drawWinner();
    if (shown === 'results') fitResults();
    if (window.innerWidth !== wide) { wide = window.innerWidth; if (playing()) toPanel(); }
  });

  // --- the beacon /imposter-game/ sends: no identifiers, one random id a visit ---------
  // The code is read from the address and never stored, so it cannot change the
  // install tag on another page. ny-picture means they came from the picture.
  var CODE = (/[?&]c=(ny-(?:picture|guy|story|reddit|press))(?:&|$)/.exec(location.search.toLowerCase()) || [])[1] || 'none';   // closed list
  var SID = 'web-' + Math.random().toString(36).slice(2, 10);
  function beacon(name, props) {
    if (!/(^|\.)anticsapp\.com$/.test(location.hostname)) return;   // the live site only
    try {
      fetch('https://amioohsgipjzagmclwle.supabase.co/functions/v1/ingest-events', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', 'x-antics-key': '3ee624f1eea2a9e2b1f6aa66955369e4a4942134f46ac504' },
        body: JSON.stringify({ events: [{ name: name, props: props, ts: new Date().toISOString(), sessionId: SID, appVersion: 'site', platform: 'web' }] })
      }).catch(function () {});
    } catch (e) {}
  }

  // --- open -------------------------------------------------------------------------------
  restore();
  if (st.screen === 'names') { paint('names'); shownAt = 0; renderNames(); tuckBar(true); }
  else {
    go(st.screen);
    shownAt = 0;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (shown === 'question') fitQuestion(); });
  }
})();
