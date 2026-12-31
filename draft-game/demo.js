// The little looping example on the first screen of /draft-game/ (31 Dec 2026).
// Pictures only: it never touches a real game. Anyone who has asked their phone
// for less motion gets the written steps in the page instead.
(function () {
  'use strict';
  var box = document.getElementById('dg-demo'), steps = document.getElementById('dg-eg-steps');
  if (!box || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function q(s) { return box.querySelector(s); }
  var cap = q('.dm-cap'), item = q('.dm-item'), price = q('.dm-price'), btn = q('.dm-pause');
  var who = [].slice.call(box.querySelectorAll('.dm-p'));
  var SLOTS = [['🔐', '📱', '🤡'], ['🩺', '😴', '🚜'], ['🏉', '🏹', '🦆']];
  function coins(i, n) { who[i].querySelector('small').textContent = n + ' coins'; }
  function slot(i, k, t) { var s = who[i].querySelectorAll('i')[k]; s.textContent = t; s.className = t ? 'on' : ''; }
  function shout(i, n) {
    return function () {
      who.forEach(function (p, x) { p.classList.toggle('is-top', x === i); p.classList.remove('is-shout'); });
      void who[i].offsetWidth;              // so the same bubble can pop twice
      who[i].classList.add('is-shout');
      price.textContent = n + (n === 1 ? ' coin' : ' coins');
    };
  }
  function say(t) { cap.textContent = t; }
  var line = [
    [0, function () {
      who.forEach(function (p, i) { p.className = 'dm-p'; p.querySelector('.dm-pt').textContent = ''; coins(i, 20); for (var k = 0; k < 3; k++) slot(i, k, ''); });
      price.textContent = 'No bids yet'; item.className = 'dm-item on'; say('Something comes up. Read it out.');
    }],
    [2200, function () { say('Want him? Shout “me!” Every shout adds a coin.'); }],
    [2900, shout(0, 1)], [3700, shout(2, 2)], [4400, shout(1, 3)], [5100, shout(0, 4)], [5700, shout(1, 5)], [6300, shout(2, 6)],
    [7700, function () { who[2].classList.remove('is-shout'); say('Last one shouting gets him.'); price.textContent = 'Sold to Jo'; coins(2, 14); slot(2, 0, '🏉'); }],
    [10000, function () { say('Next thing. Keep going till you’ve all got 3.'); item.className = 'dm-item'; price.textContent = ''; who[2].classList.remove('is-top'); }]
  ];
  [[0, 0], [1, 0], [2, 1], [1, 1], [0, 1], [2, 2], [0, 2], [1, 2]].forEach(function (s, n) {
    line.push([10500 + n * 260, function () { slot(s[0], s[1], SLOTS[s[0]][s[1]]); coins(s[0], [[13, 7, 6], [15, 12, 2], [14, 5, 4]][s[0]][s[1]]); }]);
  });
  line.push([13400, function () { say('Whose team survives the longest? Everyone points.'); }]);
  line.push([14700, function () { who[2].querySelector('.dm-pt').textContent = '👇👇'; who[0].querySelector('.dm-pt').textContent = '👇'; }]);
  line.push([16200, function () { who[2].classList.add('is-top'); say('Jo wins. Cue the argument.'); }]);
  var END = 19000, at = 0, next = 0, last = 0, on = true;
  function tick() {
    var now = Date.now(), d = Math.min(now - last, 250);
    last = now;
    if (!on || document.hidden || !box.offsetParent) return;
    at += d;
    while (next < line.length && line[next][0] <= at) line[next++][1]();
    if (at >= END) { at = 0; next = 0; }
  }
  btn.addEventListener('click', function () { on = !on; btn.textContent = on ? 'Pause' : 'Play'; });
  box.hidden = false;
  steps.className = 'visually-hidden';
  last = Date.now();
  tick();
  setInterval(tick, 60);
})();
