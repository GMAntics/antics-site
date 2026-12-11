/* /js/occasion.js (11 Dec 2026). The game row above an occasion page's card
   players (/hen-do-games/, /stag-do-games/ and the other occasion pages).
   Each game is its own /js/generator.js mount (class "antics-gen"); a
   button with data-show="<mount id>" shows that mount and hides the rest of
   its .occ-play. Vanilla, no dependency, no analytics; without it the first
   mount simply stays in view. */
(function () {
  'use strict';
  var plays = document.querySelectorAll('.occ-play');
  Array.prototype.forEach.call(plays, function (play) {
    var btns = play.querySelectorAll('.occ-game[data-show]');
    function show(id) {
      Array.prototype.forEach.call(btns, function (b) {
        var on = b.getAttribute('data-show') === id;
        var panel = document.getElementById(b.getAttribute('data-show'));
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (panel) panel.hidden = !on;
      });
    }
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-show')); });
    });
  });
})();
