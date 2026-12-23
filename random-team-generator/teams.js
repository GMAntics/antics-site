/* Random team generator. The page says names never leave the browser, so this
   file must never make a network request or put a name in a URL. The list is
   kept in sessionStorage (this tab only) and "Clear names" removes it.
   Funny team names are read from the list on the page (#tg-names), so a name
   is added or removed in one place only. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = $('antics-teams');
  if (!root) return;
  var STORE = 'antics-teams', MAX_NAMES = 100, MAX_TEAMS = 20;
  var TONES = ['tone-lime', 'tone-cyan', 'tone-orange', 'tone-purple', 'tone-pink'];
  var FUNNY = Array.prototype.map.call($('tg-names').children, function (li) { return li.textContent; });
  var input = $('tg-input'), sum = $('tg-sum'), live = $('tg-live'), play = $('tg-play');
  var modeBtns = root.querySelectorAll('.agen-mode');

  // by: 'teams' or 'size'. num keeps one number for each. apart: keys of the
  // people to split up. teams: the last result, [{ name, people }].
  var s = { text: '', by: 'teams', num: { teams: 2, size: 4 }, apart: [], funny: true, teams: null };

  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(s)); } catch (e) {} }

  function rand(n) {                       // 0 to n-1, evenly
    if (!(window.crypto && crypto.getRandomValues)) return Math.floor(Math.random() * n);
    var a = new Uint32Array(1), top = Math.floor(4294967296 / n) * n;
    do { crypto.getRandomValues(a); } while (a[0] >= top);
    return a[0] % n;
  }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = rand(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // The people in the box. Two people called Sam get two keys: sam#1, sam#2.
  function people() {
    var seen = Object.create(null);
    return s.text.split(/[\n\r,;\t]+/).map(function (n) {
      n = n.replace(/^\s*(?:\d+\s*[.)]|[-*\u2022])\s*/, '').replace(/\s+/g, ' ').trim();
      return Array.from(n).slice(0, 80).join('');   // whole characters, so an emoji is never cut in half
    }).filter(Boolean).map(function (n) {
      var k = n.toLowerCase();
      seen[k] = (seen[k] || 0) + 1;
      return { name: n, key: k + '#' + seen[k] };
    });
  }
  function teamCount(n) {
    // As close to the asked size as it goes. A tie goes to fewer, bigger teams,
    // so five people in pairs is a 3 and a 2. There are always at least two
    // teams, so three people in pairs is a 2 and a 1.
    return s.by === 'teams' ? s.num.teams : Math.max(2, Math.ceil(n / s.num.size - 0.5));
  }
  function sizes(n, t) {
    var small = Math.floor(n / t), extra = n % t;
    var say = function (c, size) { return c + (c === 1 ? ' team of ' : ' teams of ') + size; };
    return extra ? say(extra, small + 1) + ' and ' + say(t - extra, small) : say(t, small);
  }
  // What the split will be, or what is missing. ok says whether it can be made.
  function plan() {
    var all = people(), n = Math.min(all.length, MAX_NAMES), t = teamCount(n);
    if (n === 0) return { ok: false, text: 'Add at least two names.' };
    if (n === 1) return { ok: false, text: 'One name so far. Add at least one more.' };
    if (t > n) return { ok: false, text: t + ' teams need at least ' + t + ' names. You have ' + n + '.' };
    return { ok: true, list: all.slice(0, MAX_NAMES), t: t,
      text: (all.length > MAX_NAMES ? 'Using the first ' + MAX_NAMES + ' names: ' : n + ' names: ') + sizes(n, t) + '.' };
  }

  function drawSetup() {
    var p = plan(), all = people().slice(0, MAX_NAMES), num = s.num[s.by];
    sum.textContent = p.text;
    sum.classList.remove('is-err');
    $('tg-clear').hidden = !s.text;
    $('tg-count').textContent = num;
    $('tg-minus').disabled = num <= 2;
    $('tg-plus').disabled = num >= MAX_TEAMS;
    $('tg-stepper').setAttribute('aria-label', s.by === 'teams' ? 'Number of teams' : 'People in each team');
    $('tg-funny').checked = s.funny;
    Array.prototype.forEach.call(modeBtns, function (b) {
      var on = b.getAttribute('data-by') === s.by;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('tg-apart-note').textContent = all.length > 1 ? 'Tap everyone who should be split up.' : 'Add some names first, then tap anyone who should be split up.';
    var box = $('tg-chips');
    box.textContent = '';
    box.hidden = all.length < 2;
    all.forEach(function (who) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tg-chip'; b.textContent = who.name;
      b.setAttribute('aria-pressed', s.apart.indexOf(who.key) > -1 ? 'true' : 'false');
      b.addEventListener('click', function () {
        var i = s.apart.indexOf(who.key);
        if (i > -1) s.apart.splice(i, 1); else s.apart.push(who.key);
        b.setAttribute('aria-pressed', i > -1 ? 'false' : 'true');
        save();
      });
      box.appendChild(b);
    });
  }

  // Shuffle, then deal round the teams. People to keep apart are dealt first,
  // so they spread out as far as the number of teams allows, and team sizes
  // still never differ by more than one. The teams are then put in a random
  // order, so the extra player and the first turn are down to chance too.
  function deal(list, t) {
    var first = [], rest = [], teams = [];
    list.forEach(function (w) { (s.apart.indexOf(w.key) > -1 ? first : rest).push(w); });
    for (var i = 0; i < t; i++) teams.push([]);
    shuffle(first).concat(shuffle(rest)).forEach(function (w, k) { teams[k % t].push(w); });
    return shuffle(teams.map(shuffle));
  }
  // The same teams in another order count as the same split.
  function print(teams) {
    return JSON.stringify(teams.map(function (g) { return g.map(function (w) { return w.key; }).sort(); }).map(String).sort());
  }
  function freshNames(t) {
    var bag = s.funny ? shuffle(FUNNY) : [], out = [];
    for (var i = 0; i < t; i++) out.push(bag[i] || 'Team ' + (i + 1));
    return out;
  }
  function make() {
    var p = plan();
    if (!p.ok) { sum.classList.add('is-err'); if (p.text.indexOf('Add') > -1) input.focus(); return false; }
    var before = s.teams ? print(s.teams.map(function (g) { return g.people; })) : '';
    var teams, tries = 0;
    do { teams = deal(p.list, p.t); } while (print(teams) === before && ++tries < 40);
    var names = freshNames(p.t);
    s.teams = teams.map(function (g, i) { return { name: names[i], people: g }; });
    save();
    return true;
  }

  function drawResult() {
    var t = s.teams.length, n = 0, box = $('tg-teams');
    box.textContent = '';
    s.teams.forEach(function (team, i) {
      n += team.people.length;
      var li = document.createElement('li'), h = document.createElement('h3'), ul = document.createElement('ul');
      li.className = 'tg-team ' + TONES[i % TONES.length];
      h.textContent = team.name;
      team.people.forEach(function (w) { var x = document.createElement('li'); x.textContent = w.name; ul.appendChild(x); });
      li.appendChild(h); li.appendChild(ul);
      if (s.funny) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'tg-link'; b.textContent = 'New name';
        b.setAttribute('aria-label', 'New name for ' + team.name);
        b.addEventListener('click', function () {
          var used = s.teams.map(function (g) { return g.name; });
          var free = FUNNY.filter(function (f) { return used.indexOf(f) < 0; });
          if (!free.length) { live.textContent = 'Every funny name is already in use.'; return; }
          team.name = h.textContent = free[rand(free.length)];
          b.setAttribute('aria-label', 'New name for ' + team.name);
          live.textContent = 'Now called ' + team.name + '.';
          if (i === 0) first();
          save();
        });
        li.appendChild(b);
      }
      box.appendChild(li);
    });
    $('tg-h').textContent = n + ' people, ' + t + ' teams';
    first();
    // Charades needs exactly two teams and at least four people. Name 3 works
    // with any number of teams.
    var charades = t === 2 && n >= 4;
    play.href = charades ? '/charades-generator/?mode=teams' : '/name-3/';
    play.textContent = charades ? 'Play charades' : 'Play Name 3';
    live.textContent = '';
  }
  // Who starts, plus a note if there were too few teams to keep everyone apart.
  function first() {
    var marked = 0, t = s.teams.length;
    s.teams.forEach(function (g) {
      g.people.forEach(function (w) { if (s.apart.indexOf(w.key) > -1) marked++; });
    });
    $('tg-first').textContent = 'First up: ' + s.teams[0].name + '.' + (marked > t ?
      ' You picked ' + marked + ' people to keep apart but there are only ' + t + ' teams, so some are together.' : '');
  }

  function screen(result, move) {
    $('tg-setup').hidden = result;
    $('tg-result').hidden = !result;
    if (result) drawResult(); else drawSetup();
    if (!move) return;
    if (root.getBoundingClientRect().top < 0 || result) root.scrollIntoView({ block: 'start' });
    if (result) $('tg-h').focus({ preventScroll: true }); else input.focus({ preventScroll: true });
  }

  input.addEventListener('input', function () { s.text = input.value; drawSetup(); save(); });
  Array.prototype.forEach.call(modeBtns, function (b) {
    b.addEventListener('click', function () { s.by = b.getAttribute('data-by'); drawSetup(); save(); });
  });
  function step(d) {
    s.num[s.by] = Math.min(MAX_TEAMS, Math.max(2, s.num[s.by] + d));
    drawSetup(); save();
  }
  $('tg-minus').addEventListener('click', function () { step(-1); });
  $('tg-plus').addEventListener('click', function () { step(1); });
  $('tg-funny').addEventListener('change', function () { s.funny = this.checked; save(); });
  $('tg-clear').addEventListener('click', function () {
    s.text = input.value = ''; s.apart = []; s.teams = null;
    try { sessionStorage.removeItem(STORE); } catch (e) {}
    drawSetup(); input.focus();
  });
  $('tg-make').addEventListener('click', function () { if (make()) screen(true, true); });
  $('tg-again').addEventListener('click', function () {
    if (!make()) return;
    drawResult();
    live.textContent = 'Reshuffled.';
  });
  $('tg-edit').addEventListener('click', function () { screen(false, true); });

  $('tg-copy').addEventListener('click', function () {
    var text = s.teams.map(function (g) {
      return g.name + ': ' + g.people.map(function (w) { return w.name; }).join(', ');
    }).join('\n') + '\n(teams by anticsapp.com/random-team-generator)';
    var done = function (ok) { live.textContent = ok ? 'Copied. Paste it in the group chat.' : 'Copying is blocked here. Take a screenshot instead.'; };
    var old = function () {
      var a = document.createElement('textarea'), ok = false;
      a.value = text; a.style.position = 'fixed'; a.style.opacity = '0';
      document.body.appendChild(a); a.select();
      try { ok = document.execCommand('copy'); } catch (e) {}
      a.remove(); $('tg-copy').focus({ preventScroll: true }); done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, old);
    else old();
  });

  // Pick up where this tab left off (a refresh, or Back from a game).
  try {
    var saved = JSON.parse(sessionStorage.getItem(STORE));
    if (saved && typeof saved.text === 'string' && saved.num && Array.isArray(saved.apart)) s = saved;
  } catch (e) {}
  input.value = s.text;
  screen(!!(s.teams && s.teams.length), false);

  // The install bar tucks while the tool is on screen: the same data-tuck
  // contract as /js/deal.js and /js/generator.js, with our own word in it.
  var bar = document.querySelector('.installbar');
  if (bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var on = es[es.length - 1].intersectionRatio >= 0.399;
      var list = (bar.getAttribute('data-tuck') || '').split(' ').filter(function (x) { return x && x !== 'teams'; });
      if (on) list.push('teams');
      if (list.length) bar.setAttribute('data-tuck', list.join(' ')); else bar.removeAttribute('data-tuck');
      bar.classList.toggle('is-tucked', list.length > 0);
    }, { threshold: [0, 0.4, 1] }).observe(root);
  }
})();
