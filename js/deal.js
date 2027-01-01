/* /js/deal.js (7 Nov 2026, Direction A "The Deal"). The shared page script,
   loaded with defer on every page that has a tier card, a closing box or the
   install bar. Vanilla, no dependency; with no script nothing is missing.

   1. THE DEAL-IN (css/site.css section 24). A .tier-card or .cta-block gets
      .is-dealt, once, the first time it comes on screen, and the CSS plays
      the deal. One already on screen when the page loads is never dealt (it
      would blink out and back), and under prefers-reduced-motion: reduce
      this part does nothing at all.

   2. THE INSTALL BAR TUCKS while the closing box (.cta-block) or a word
      list's draw button (.wl-draw) is 40 percent or more on screen, so the
      box's own pink "Get Antics free" is the one pink on screen.
      ONE BAR, SEVERAL OWNERS: js/generator.js, imposter-game/dealer.js and
      the Four Kings table tuck it for their own panels too. Each owner
      writes only its own word in the bar's data-tuck list ("page" is this
      script's), and .is-tucked is on while that list is not empty, so one
      owner can never untuck the bar another still needs tucked. All four
      carry the same small tuck() below.

   3. THE LAPTOP CARD AND THE RAIL (review W1): from 1280x740 the bar also
      tucks ("rail") while an "On this page" link sits under its corner, and
      so does the phone bar on a screen 600px tall or less (review DQA-1).

   4. NO GAME CONTROL UNDER THE BAR (1 Jan 2027): on any screen and at any
      text size the bar tucks ("tool") while a game's own button or field is
      where the bar would be. This is the backstop behind every owner above,
      whose 40 percent rule a very tall or barely started tool can miss.

   5. THE HEADLINE AT LARGE TEXT: a run kept on one line wraps after all
      when it is wider than the column, and a headline with a word wider than
      the column is set smaller, so the word is not split.

   6. THE PROMOTER'S CODE (1 Jan 2027): a visitor who brought a code, or a
      free week's offer, keeps it on every download link of the page. */

// 6. A visit that arrives as ?c=<code>&o=<OFFER> (the same params, the same
//    sanitising and the same sessionStorage key as /play/ and
//    /imposter-game/) gets that code and offer on every link that carries a
//    ?c= tag to /get/, /play/ or a game page here, and on a bare store link.
//    With no code nothing is touched: each link keeps its own tag. OWN is the
//    site's own tags (docs/campaign-tags.md): one link here leading to another
//    page is not a code somebody brought. Same list in /get/index.html.
(function () {
  'use strict';
  var OWN = /^(site|seo|web|app|embed|get|uni|local|lang|ny|draft-game|bet-you-say-it)(-|$)/;
  var KEY = 'anticsPlayPromo', code = null, offer = null;
  function read(p) {
    code = p && /^[a-z0-9-]{1,32}$/.test(p.code || '') && !OWN.test(p.code) ? p.code : null;
    offer = p && /^[A-Z0-9]{1,20}$/.test(p.offer || '') ? p.offer : null;
  }
  try {
    var q = location.search.toLowerCase();
    var mc = /[?&]c=([a-z0-9-]{1,32})(&|$)/.exec(q), mo = /[?&]o=([a-z0-9]{1,20})(&|$)/.exec(q);
    var came = { code: mc ? mc[1] : null, offer: mo ? mo[1].toUpperCase() : null };
    read(came);
    if (code || offer) sessionStorage.setItem(KEY, JSON.stringify(came));
    else read(JSON.parse(sessionStorage.getItem(KEY)));
  } catch (e) {}
  if (!code && !offer) return;
  var TAGGED = /^((?:https:\/\/anticsapp\.com)?\/(?:[a-z0-9\/-]*)\?c=)([a-z0-9-]+)(?:&o=[a-z0-9]+)?(#.*)?$/i;
  var STORE = /^https:\/\/(apps\.apple\.com\/app\/id6787743558|play\.google\.com\/store\/apps\/details\?id=com\.anticsapp\.antics)$/;
  function carry() {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var was = a.getAttribute('href'), m = TAGGED.exec(was), now = was;
      if (m) now = m[1] + (code || m[2]) + (offer ? '&o=' + offer : '') + (m[3] || '');
      else if (STORE.test(was)) now = '/get/?' + [code && 'c=' + code, offer && 'o=' + offer].filter(Boolean).join('&');
      if (now !== was) a.setAttribute('href', now);
    });
  }
  carry();
  // Again once the card players have drawn theirs, and as a link is pressed,
  // for one a game drew later still.
  document.addEventListener('DOMContentLoaded', carry);
  document.addEventListener('pointerdown', carry, true);
  document.addEventListener('click', carry, true);
})();

(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  // Shared with js/generator.js, imposter-game/dealer.js, four-kings-online:
  // `still` sets the change with no slide (a bar that was never there).
  function tuck(bar, why, on, still) {
    var list = (bar.getAttribute('data-tuck') || '').split(' ').filter(Boolean);
    var i = list.indexOf(why);
    if (on && i < 0) list.push(why);
    if (!on && i > -1) list.splice(i, 1);
    if (list.length) bar.setAttribute('data-tuck', list.join(' '));
    else bar.removeAttribute('data-tuck');
    if (bar.classList.contains('is-tucked') === list.length > 0) return;
    if (still) bar.style.transition = 'none';
    bar.classList.toggle('is-tucked', list.length > 0);
    if (still) { void bar.offsetWidth; bar.style.transition = ''; }
  }
  function shown(el) {
    var r = el.getBoundingClientRect();
    if (!r.height) return 0;
    return (Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0)) / r.height;
  }

  // 1. The deal-in
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = document.querySelectorAll('.tier-card, .cta-block');
  if (!calm && cards.length) {
    // "At load" lasts until a moment after the load event, so a reload's
    // restored scroll position counts as on screen at load, not as a deal.
    var armed = false;
    var arm = function () { setTimeout(function () { armed = true; }, 100); };
    if (document.readyState === 'complete') arm(); else window.addEventListener('load', arm);
    var deal = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        deal.unobserve(e.target);
        if (armed) e.target.classList.add('is-dealt');
      });
    }, { rootMargin: '0px 0px 24px 0px' });   // dealt just before it shows, so no sliver flashes
    each(cards, function (el) { if (shown(el) <= 0) deal.observe(el); });
  }

  // 5. The headline (the nowrap span .tools/h1-nbsp.mjs writes). 8px of grace:
  //    at 320px "Never Have I Ever:" runs 3px into the gutter on purpose.
  //    Measured at once, and again when the display face has loaded.
  var headlines = function () {
    each(document.querySelectorAll('h1 span[style*="nowrap"]'), function (el) {
      if (el.offsetWidth > el.parentNode.clientWidth + 8) el.style.whiteSpace = 'normal';
    });
    each(document.querySelectorAll('h1'), function (el) {
      var size = function () { return parseFloat(window.getComputedStyle(el).fontSize); };
      el.style.fontSize = '';
      el.style.overflowWrap = 'normal';
      // Up to three goes: the face sets a little wider when smaller.
      for (var i = 0, over; i < 3 && el.clientWidth; i++) {
        over = el.scrollWidth / el.clientWidth;
        if (over <= (i ? 1 : 1.02)) break;
        var want = size() * 0.98 / over;
        el.style.fontSize = '20px';                   // a phone that enlarges text enlarges this too
        el.style.fontSize = want * 20 / size() + 'px';
      }
      el.style.overflowWrap = '';
    });
  };
  headlines();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(headlines);

  // 2. The install bar
  var bar = document.querySelector('.installbar');
  var spots = document.querySelectorAll('.cta-block, .wl-draw, #name3-tool');
  if (bar && spots.length) {
    var inView = [];
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var k = inView.indexOf(e.target), on = e.isIntersecting && e.intersectionRatio >= 0.399;
        if (on && k < 0) inView.push(e.target);
        if (!on && k > -1) inView.splice(k, 1);
      });
      tuck(bar, 'page', inView.length > 0);
    }, { threshold: [0, 0.4, 1] });
    each(spots, function (el) {
      if (shown(el) >= 0.4) tuck(bar, 'page', true, true);
      watch.observe(el);
    });
  }

  // 3. The laptop card and the "On this page" rail. From 1280px wide and
  //    740px tall the bar is a card in the bottom right corner (css/site.css
  //    section 21). Until the rail sticks it sits lower down in its natural
  //    place, so on the first screen its last links can pass under the card
  //    (/forfeit-ideas/ at 1440x900, most rail pages at 1366x768). The bar
  //    tucks ("rail") while any rail link meets the card's corner. The corner
  //    comes from layout (offset sizes, computed right and bottom), never from
  //    the card's own rect, which moves when it tucks.
  //    A phone 600px tall or less (an iPhone SE of 2016) can start with the
  //    "On this page" chip row under the bar (/best-party-game-apps/ at
  //    320x568, review DQA-1): the same rule keeps the bar tucked there until
  //    the row has scrolled clear of it. Taller phones never meet it at load.
  var railLinks = document.querySelectorAll('.toc a');
  var wide = window.matchMedia && window.matchMedia('(min-width: 1280px) and (min-height: 740px), (max-width: 559px) and (max-height: 600px)');
  // 4. The same test for the games: every button and field in a tool's panel,
  //    asked for afresh each time because the tools redraw themselves.
  var TOOLS = '.tool, .tool-wrap, .agen, .idl, .picker';
  var tools = document.querySelectorAll(TOOLS);
  var CONTROLS = TOOLS.split(', ').map(function (t) {
    return ['button', 'input', 'select', 'textarea', 'summary', '.agen-btn'].map(function (c) { return t + ' ' + c; }).join(', ');
  }).join(', ');
  var onRail = bar && wide && railLinks.length > 0;
  if (bar && (onRail || tools.length)) {
    var queued = false;
    var check = function (still) {
      queued = false;
      var w = bar.offsetWidth, h = bar.offsetHeight;
      var cs = window.getComputedStyle(bar), root = document.documentElement;
      var bottom = root.clientHeight - parseFloat(cs.bottom), top = bottom - h - 8;
      var left = bar.offsetLeft - 8, right = bar.offsetLeft + w;
      var under = function (list) {
        if (!w || !h) return false;
        for (var i = 0; i < list.length; i++) {
          var r = list[i].getBoundingClientRect();
          if (r.height > 0 && r.bottom > top && r.top < bottom && r.right > left && r.left < right) return true;
        }
        return false;
      };
      if (onRail) tuck(bar, 'rail', wide.matches && under(railLinks), still);
      if (tools.length) tuck(bar, 'tool', under(document.querySelectorAll(CONTROLS)), still);
    };
    var queue = function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () { check(false); });
    };
    check(true);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if (tools.length && 'ResizeObserver' in window) {   // a card or a step that changed the tool's height
      var grown = new ResizeObserver(queue);
      each(tools, function (el) { grown.observe(el); });
    }
  }
})();
