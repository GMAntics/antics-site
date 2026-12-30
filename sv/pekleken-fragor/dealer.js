/* Swedish card dealer for /sv/pekleken-fragor/.
   /js/generator.js has no Swedish strings, and falls back to its English
   widget for data-lang="sv", so this page must not load it. Everything below
   the strings is copied from generator.js's own language widget (28 Dec 2026).
   To fold it in: add SV as INTL.sv there, then load /js/generator.js here. */
(function () {
  var SV = {
    bank: 'ANTICS_FREE_SV',
    games: { mlt: { kicker: 'Vem \u00e4r mest trolig att\u2026' } },
    or: 'eller',
    empty: 'Tryck på knappen för att dra första kortet.',
    draw: 'Dra ett kort', next: 'Nästa kort', again: 'Börja om',
    copy: 'Kopiera', copied: 'Kopierat', copyTitle: 'Kopiera till gruppchatten',
    deck: function () { return 'Gratiskort här. I appen finns det tusentals.'; },
    count: function () { return 'Gratiskort här. I appen finns det tusentals.'; },
    end: function () { return 'Det var alla gratiskort här. I appen finns tusentals till, och nio andra spel.'; },
    endCount: 'Du har sett alla gratiskort här.',
    ctaH: 'Sugna på tusentals kort till och nio andra spel?',
    ctaEnd: 'Vill ni fortsätta? Ladda ner Antics gratis:',
    get: 'Ladda ner Antics gratis',
    alt: 'Spela Imposter gratis',
    altUrl: null,
    group: 'Kort',
    via: '(via anticsapp.com)',
    none: 'Det går inte att dra kort just nu. Listorna finns längre ner.'
  };
  var GET = 'https://anticsapp.com/get/';
  function getUrl(tag) { return GET + '?c=' + tag; }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function dealIn(card) {
    card.classList.remove('is-new');
    void card.offsetWidth;
    card.classList.add('is-new');
  }

  function tuckSet(bar, why, on, still) {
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
  var tuck = { io: null, bar: null, inView: [] };
  function tuckBarFor(el) {
    if (!tuck.io) {
      tuck.bar = document.querySelector('.installbar');
      if (!tuck.bar || !('IntersectionObserver' in window)) return;
      tuck.io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var e = entries[i], k = tuck.inView.indexOf(e.target);
          var on = e.isIntersecting && e.intersectionRatio >= 0.399;
          if (on && k < 0) tuck.inView.push(e.target);
          if (!on && k >= 0) tuck.inView.splice(k, 1);
        }
        tuckSet(tuck.bar, 'generator', tuck.inView.length > 0);
      }, { threshold: [0, 0.4, 1] });
    }
    // On arrival the bar starts where it belongs, with no slide: a tool
    // already on the first screen means a bar that was never there.
    var r = el.getBoundingClientRect();
    var seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    if (r.height > 0 && seen / r.height >= 0.4) tuckSet(tuck.bar, 'generator', true, true);
    tuck.io.observe(el);
  }

  var SUFFIX_FORM = /[A-Za-z\u00C0-\u024F]+\(-[A-Za-z\u00C0-\u024F]+\)|[A-Za-z\u00C0-\u024F]+\/[A-Za-z\u00C0-\u024F]{1,2}(?![A-Za-z\u00C0-\u024F\/])/g;
  function appendText(el, s) {
    var last = 0, m;
    SUFFIX_FORM.lastIndex = 0;
    while ((m = SUFFIX_FORM.exec(s))) {
      if (m.index > last) el.appendChild(document.createTextNode(s.slice(last, m.index)));
      var nw = document.createElement('span');
      nw.className = 'nw';
      nw.textContent = m[0];
      el.appendChild(nw);
      last = m.index + m[0].length;
    }
    if (last < s.length) el.appendChild(document.createTextNode(s.slice(last)));
  }
  function setText(el, s) { el.textContent = ''; appendText(el, s); }

  function fitForms(el) {
    var spans = el.querySelectorAll('.nw, .nw-off');
    if (!spans.length) return;
    var i;
    for (i = 0; i < spans.length; i++) spans[i].className = 'nw-off';
    var cs = getComputedStyle(el);
    var w0 = el.clientWidth;
    var room = w0 - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    for (i = 0; i < spans.length; i++) {
      spans[i].className = 'nw';
      if (el.clientWidth > w0 || spans[i].offsetWidth > room) spans[i].className = 'nw-off';
    }
  }

  function intlPool(L, game) {
    var bank = window[L.bank] || {};
    var g = L.games[game];
    var out = [];
    function str(x) { return typeof x === 'string' && x.length > 0; }
    function add(list, k, fn) {
      if (!Array.isArray(list)) return;
      for (var i = 0; i < list.length; i++) { var t = fn(list[i]); if (t) out.push({ k: k, t: t }); }
    }
    function plain(x) { return str(x) ? x : null; }
    if (game === 'nhie') add(bank.neverHaveIEver, g.kicker, plain);
    else if (game === 'mlt') add(bank.mostLikelyTo, g.kicker, plain);
    else if (game === 'wyr' && Array.isArray(bank.wouldYouRather)) {
      // Two options with the app's divider between them; t is the one-line
      // form for the copy button and the page list.
      for (var w = 0; w < bank.wouldYouRather.length; w++) {
        var x = bank.wouldYouRather[w];
        if (x && str(x.a) && str(x.b)) out.push({ k: g.kicker, t: x.a + ' ' + L.or + ' ' + lc(x.b), a: x.a, b: lc(x.b) });
      }
    }
    else if (game === 'tod') { add(bank.truths, g.truth, plain); add(bank.dares, g.dare, plain); }
    return out;
  }

  function initIntl(root, game, L) {
    var g = L.games[game];
    var pool = g ? intlPool(L, game) : [];
    if (!pool.length) { root.textContent = L.none; return; }
    var ctaTag = 'site-' + root.getAttribute('data-lang') + '-' + game + '-gen';
    var hostTag = (root.getAttribute('data-cta') || '').toLowerCase();
    if (/^[a-z0-9-]{1,32}$/.test(hostTag)) ctaTag = hostTag;
    // idx -1 is the empty "tap the button" card. Pages open on card 1
    // instead (7 Nov 2026); the -1 branch in render() stays as the fallback.
    var total = pool.length, order = shuffle(pool), idx = 0, current = '';

    root.classList.add('agen');
    root.innerHTML =
      '<div class="agen-card" role="status" aria-live="polite"><p class="agen-k"></p><p class="agen-q"></p></div>' +
      '<div class="agen-controls">' +
        '<button class="agen-next" type="button"></button>' +
        '<button class="agen-copy" type="button"></button>' +
      '</div>' +
      '<p class="agen-count"></p>' +
      '<div class="agen-cta">' +
        '<p class="agen-cta-h"></p>' +
        '<a class="agen-btn agen-btn-get" rel="nofollow"></a>' +
        '<a class="agen-btn agen-btn-alt" rel="nofollow"></a>' +
      '</div>';
    var cardEl = root.querySelector('.agen-card');
    var kEl = root.querySelector('.agen-k');
    var qEl = root.querySelector('.agen-q');
    var nextBtn = root.querySelector('.agen-next');
    var copyBtn = root.querySelector('.agen-copy');
    var countEl = root.querySelector('.agen-count');
    var ctaH = root.querySelector('.agen-cta-h');
    var getA = root.querySelector('.agen-btn-get');
    var altA = root.querySelector('.agen-btn-alt');
    copyBtn.title = L.copyTitle;
    getA.href = getUrl(ctaTag);
    getA.textContent = L.get;
    // data-alt (10 Oct 2026): a root-relative path to the page's own Imposter
    // page overrides altUrl; es and pt set none and keep their fixed URL.
    var altUrl = L.altUrl;
    var altAttr = root.getAttribute('data-alt') || '';
    if (/^\/[a-z0-9\/-]+\/$/.test(altAttr)) altUrl = 'https://anticsapp.com' + altAttr;
    if (altUrl) {
      altA.href = altUrl + '?c=' + ctaTag + '-imp';
      altA.textContent = L.alt;
    } else altA.parentNode.removeChild(altA);

    function render() {
      ctaH.textContent = L.ctaH;
      qEl.classList.toggle('agen-q-empty', idx < 0 || idx >= order.length);
      if (idx < 0) {
        kEl.textContent = g.kicker;
        qEl.textContent = L.empty;
        copyBtn.style.visibility = 'hidden';
        nextBtn.textContent = L.draw;
        countEl.textContent = L.deck(total);
        return;
      }
      if (idx >= order.length) {
        kEl.textContent = 'Slut p\u00e5 kort';
        qEl.textContent = L.end(total);
        nextBtn.textContent = L.again;
        copyBtn.style.visibility = 'hidden';
        countEl.textContent = L.endCount;
        ctaH.textContent = L.ctaEnd;
        current = '';
        return;
      }
      var card = order[idx];
      kEl.textContent = card.k;
      if (card.a) {
        qEl.textContent = '';
        var or = document.createElement('span');
        or.className = 'agen-or';
        or.textContent = L.or;
        appendText(qEl, card.a + ' ');
        qEl.appendChild(or);
        appendText(qEl, ' ' + card.b);
      } else setText(qEl, card.t);
      fitForms(qEl);
      current = card.k + ' ' + card.t;
      copyBtn.style.visibility = 'visible';
      copyBtn.textContent = L.copy;
      nextBtn.textContent = L.next;
      countEl.textContent = L.count(idx + 1, total);
    }
    window.addEventListener('resize', function () { fitForms(qEl); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitForms(qEl); });
    nextBtn.addEventListener('click', function () {
      if (idx >= order.length) { order = shuffle(pool); idx = 0; }
      else idx++;
      render();
      dealIn(cardEl);
    });
    copyBtn.addEventListener('click', function () {
      if (!current) return;
      var text = current + '  ' + L.via;
      if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () {
        copyBtn.textContent = L.copied;
        setTimeout(function () { copyBtn.textContent = L.copy; }, 1400);
      });
    });
    render();
    dealIn(cardEl);
    tuckBarFor(root);
  }

  var root = document.getElementById('antics-gen');
  if (root) initIntl(root, 'mlt', SV);
})();
