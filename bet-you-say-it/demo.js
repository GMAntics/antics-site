// The little looping example on the first screen of /bet-you-say-it/ (1 Jan 2027).
// Pictures only: it never touches a real game. Anyone who has asked their phone
// for less motion gets the written steps in the page instead.
(function () {
  'use strict';
  var box = document.getElementById('by-demo'), steps = document.getElementById('by-steps');
  if (!box || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function q(s) { return box.querySelector(s); }
  var cap = q('.dm-cap'), ask = q('.dm-ask'), says = q('.dm-says'), phone = q('.dm-phone'), face = q('.dm-face'), btn = q('.dm-pause');
  var words = [].slice.call(phone.children), WORDS = ['literally', 'my mum', 'to be fair'];
  function say(t) { return function () { cap.textContent = t; }; }
  function bet(i) { return function () { words[i].textContent = WORDS[i]; words[i].className = 'on'; }; }
  function asks(t) { return function () { ask.textContent = t; ask.classList.toggle('on', !!t); says.classList.remove('on'); face.classList.remove('is-talking'); }; }
  // The caught word is marked in the speech bubble as well as on the phone
  function talks(before, word, after) {
    return function () {
      says.textContent = before;
      if (word) { var b = document.createElement('b'); b.textContent = word; says.appendChild(b); says.appendChild(document.createTextNode(after)); }
      says.classList.add('on'); face.classList.add('is-talking');
    };
  }
  function got(i) { return function () { words[i].classList.add('is-got'); phone.classList.add('is-hit'); setTimeout(function () { phone.classList.remove('is-hit'); }, 350); }; }
  var line = [
    [0, function () {
      words.forEach(function (w) { w.textContent = ''; w.className = ''; });
      phone.className = 'dm-phone is-off'; says.classList.remove('on'); face.classList.remove('is-talking');
      asks('')(); say('Jo’s friends each bet on a word she always says.')();
    }],
    [1100, bet(0)], [1900, bet(1)], [2700, bet(2)],
    [4000, function () { say('Jo holds the phone up. She can’t see the words.')(); phone.classList.remove('is-off'); }],
    [6200, say('They ask. She has to answer.')],
    [6800, asks('Worst holiday ever?')],
    [8200, talks('Spain. It ', 'literally', ' rained.')],
    [9100, got(0)],
    [9500, say('She said one! Amy gets a point.')],
    [12000, function () { asks('You always say literally!')(); say('Then she reads them, and has to deny it.')(); words[0].classList.remove('is-got'); }],
    [13900, talks('I ', 'literally', ' never say that!')],
    [14700, got(0)],
    [15300, say('Got her again. Who’s next?')]
  ];
  var END = 18500, at = 0, next = 0, last = Date.now(), on = true;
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
  tick();
  setInterval(tick, 60);
})();
