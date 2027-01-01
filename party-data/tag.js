// /party-data/: a pitch link such as /party-data/?c=pitch-data-tab carries its
// tag through to every /get/ link on the page, so an install that started in a
// pitch email shows up under that tag on get_visit, as on /play/. Same rule as
// /get/index.html: lowercase a-z, digits and hyphens, 32 characters at most.
// An offer that /js/deal.js has already put on the link stays there, and one of
// the site's own tags (OWN: /js/deal.js, part 6) is not carried: the links keep
// theirs, or the code the visitor brought earlier.
(function () {
  var m = /[?&]c=([a-z0-9-]{1,32})(&|$)/.exec(location.search.toLowerCase());
  var OWN = /^(site|seo|web|app|embed|get|uni|local|lang|ny|draft-game|bet-you-say-it)(-|$)/;
  if (!m || OWN.test(m[1])) return;
  var links = document.querySelectorAll('a[href^="/get/"]');
  for (var i = 0; i < links.length; i++) links[i].setAttribute('href', links[i].getAttribute('href').replace(/\?c=[a-z0-9-]+/, '?c=' + m[1]));
})();
