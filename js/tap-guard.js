/* /js/tap-guard.js (1 Jan 2027). One card per tap. Loaded with defer on every
   page that has a card tool: a /js/generator.js player, a Swedish dealer, a
   forfeit or charades tool, a word list's draw button, a Name 3 clock, and on
   /play/. Vanilla, no dependency,
   nothing stored, nothing sent.

   A card button changes the card at once, and a shorter or longer card moves
   everything under it. So the second tap of a double tap used to skip a card
   nobody had read, or land on a link that had just moved under the finger and
   leave the page. After a tap on a card button, another tap on the same spot
   within WAIT ms is dropped, whatever is under it now. A tap anywhere else
   counts as usual, and so does every keyboard or script press (detail 0).
   Someone tapping the same button quickly and steadily loses only the tap that
   looks like a double tap: from the fourth quick tap in a row they all count. */
(function () {
  'use strict';
  var WAIT = 350, ROW = 450, NEAR = 40;   // ms, ms, px
  var BUTTONS = '.agen-next, .agen-copy, .agen-mode, .ch-reset, .wl-draw button' +
    ', #name3-clock, #name3-next, #name3-yes, #name3-no' +
    ', .pick-btn[data-game], #start-round-btn, #back-to-picker-btn, #card-hit, #controls button, #end-early-btn, #play-again-btn';
  var at = -WAIT, x = 0, y = 0, key = '';   // the last card button tap that counted
  var last = -WAIT, run = 0;                // the last tap of any kind, and taps in a row, each within ROW ms
  // On window, in the capture phase: before any handler on the page.
  window.addEventListener('click', function (e) {
    if (!e.detail) return;
    var t = e.timeStamp, b = e.target.closest && e.target.closest(BUTTONS);
    var same = Math.abs(e.clientX - x) < NEAR && Math.abs(e.clientY - y) < NEAR;
    var k = b ? b.id || b.className : '';
    run = same && t - last < ROW ? run + 1 : 1;
    last = t;
    if (same && t - at < WAIT && !(run > 3 && k && k === key)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (b) { at = t; x = e.clientX; y = e.clientY; key = k; }
  }, true);
})();
