# Campaign tags (`?c=`) for /get

`/get/` reads `?c=<tag>`, logs it on the `get_visit` event, and passes it to
Apple as `ct=` and to Play as the `utm_campaign` referrer. A visit with no tag
is an install we cannot attribute to anything.

From 6 Dec 2026 (delta A-116 in the app repo's ops/analytics/CONTRACT.md) a
phone visit can file ONE extra `get_visit` row carrying `stay`: `'left'` when
the page was hidden before the hop fired (backed out within about a second),
which is the clean accidental-tap signal, or `'3s'` when the page was still
visible and loaded 3 s after load. `'3s'` is ambiguous: by then the hop has
always been attempted (900 ms plus the 600 ms pixel cap), so it covers a failed
or blocked hop, a store sheet shown over an in-app browser, and the
apps.apple.com web page still loading, which on Meta Story traffic can be the
success case. No stay row means the page was hidden after the hop fired. A
stay row is never a visit: every click count reads rows without `stay`.
`node .tools/get-stay-check.mjs` proves the page still behaves.

Rules for a tag:

- lowercase `a-z`, digits and hyphens only, 32 characters maximum
  (`/get/index.html` sanitises with `/[?&]c=([a-z0-9-]{1,32})(&|$)/`)
- `c=` must be the last parameter or be followed by `&`
- tags are permanent once published: a printed QR or a posted link carries the
  spelling forever, so rename nothing, retire instead
- `?o=` (promoter offer codes) is separate and never edited to add a tag

## What reaches the stores (4 December 2026)

`/get/` turns the tag into Apple's campaign link and Play's install referrer:

- App Store: `https://apps.apple.com/app/id6787743558?ct=<tag>&pt=129126454&mt=8`.
  `pt=129126454` is Antics' App Analytics provider token (read from App Store
  Connect's Campaign Link Generator, 27 Aug 2026); it is the `PT` constant in
  `/get/index.html`, the one place it is set. App Store Connect > Apps >
  Antics > Analytics > Acquisition > Campaigns lists downloads per `ct`, once
  a campaign has five or more.
- Google Play: `...details?id=com.anticsapp.antics&referrer=utm_source%3Dantics_get%26utm_medium%3D<medium>%26utm_campaign%3D<tag>`.
  `utm_source` stays `antics_get` (every earlier row, in Play and in the app's
  `install_attributed` event, groups with the new ones). `utm_medium` is set
  from the tag's prefix (it was `qr` for every link until 4 Dec 2026):

| Prefix | `utm_medium` |
| --- | --- |
| `st-` | `qr` |
| `ig-`, `tt-` | `bio` |
| `meta-` | `paid` |
| `reddit-` | `social` |
| `out-`, `pitch-` | `referral` |
| `app-`, `referral-` | `app` |
| `embed-` | `embed` |
| `site-`, `web-`, `get-` | `web` |
| anything else | `link` |

- The offer-code redeem link (`apps.apple.com/redeem?...&code=`) that a
  promoter `?o=` sends an iPhone to is NEVER tagged: Apple's redeem URL cannot
  carry `ct=`, and its query string is the payload.

### Untagged visits

A visit to `/get/` with no usable `?c=` still reaches the stores tagged, with
a fallback the beacon does not see (it keeps filing `code: 'none'`, so the
sink's untagged count is unchanged):

| Store tag | When |
| --- | --- |
| `get-site-<segment>` | the tap came from a page on anticsapp.com; `<segment>` is the referring page's first path segment (`get-site-home` for `/`, `get-site-party-games`, `get-site-es`), cut to 32 characters |
| `get-ref-other` | the tap came from another website |
| `get-untagged` | no referrer: a typed URL, a bare QR, an app link, a bio link that strips the referrer |

Every link the site itself publishes already carries its own tag, so a
`get-site-*` row in App Store Connect means a page shipped an untagged
`/get/` link: find it and give it a `site-` tag.

### A code a visitor brought

A visit that arrives on any page as `?c=<code>&o=<OFFER>` keeps both for the
tab (sessionStorage `anticsPlayPromo`), and every download link on the page,
the install bar included, then carries them in place of its own tag, as do the
links to `/play/` and the game pages that have a `?c=`. `/js/deal.js` part 6
does it (1 Jan 2027); `/play/`, `/j/`, `/draft-game/`, `/bet-you-say-it/` and
the town and university pages do it in their own scripts. A tag with one of the
site's own prefixes (`site-`, `seo-`, `web-`, `app-`, `embed-`, `uni-`,
`local-`, `lang-`, `ny-`) is not a brought code and is never carried on by
deal.js: give a new kind of site tag one of these prefixes, or add it to `OWN`
in `/js/deal.js`, `/get/index.html`, `/play/index.html`,
`/imposter-game/dealer.js`, `/draft-game/game.js` and `/party-data/tag.js`. The printed QR images on laptop
screens keep the page's own tag.

### Redirect pages

Every page whose script calls `location.replace` (the promoter, bio and
outreach pages, `/get/`, `/r/`, `/room/`, `/host/blag/`, `/j/blag/`,
`404.html`) is checked by `node .tools/redirect-check.mjs`, which runs
`node --check` on every inline script on each one. Run it before committing
any edit to one of them (the 7 Sep 2026 freshers-eve incident).

## Prefixes

| Prefix | Meaning |
| --- | --- |
| `site-` | a link on anticsapp.com itself |
| `embed-` | the generator widget running on somebody else's site |
| `st-` | street team promoter page (`/leeds`, `/pippa`, ...) |
| `out-` | outreach and press placements (`/unifresher`, `/pocketgamer`, `/ph` for Product Hunt) |
| `ig-`, `tt-` | social bio links |
| `web-`, `app-` | the browser demo (`/play`) and the in-app wall (`/room`) |
| `meta-` | Instagram and Facebook ads (the only tags that load the Meta Pixel on `/get/`) |
| `lang-` | a language test page, for a language the app does not have (`lang-ro`, `lang-da`, `lang-no`, `lang-sk`, `lang-el`, 31 Dec 2026). One tag for every link on the page, so the tag's `get_visit` count is the test's result |
| `reddit-` | Reddit posts and comments (`reddit-<sub>`, e.g. `/claude`) |
| `referral-` | `/r/` share links that fell through to `/get/` (`referral-android`, `referral-desktop`) |
| `hostel`, `hostel-` | hostel and pub crawl posters (`/h/<slug>`, `h/README.md`, 16 Dec 2026): `hostel-<slug>` per venue, plain `hostel` on the generic page. `/h/` builds its own store links with `utm_medium=qr`; it does not go through `/get/` |
| `uni-` | the one-time app offer on a university Imposter page (`/uni/<slug>/`, written by `.tools/gen-uni-imposter.mjs`, 31 Dec 2026): `uni-<slug>`, slug 28 characters at most. Slugs: `durham`, `sheffield`, `newcastle`, `liverpool`, `leicester`, `swansea`, `queen-mary`, `warwick`, `keele`, `uea`, `bath`, `bristol`; from 1 Jan 2027 also `aberdeen`, `abertay`, `aberystwyth`, `anglia-ruskin`, `aston`, `bangor`, `birmingham`, `birmingham-city`, `bournemouth`, `bradford`, `brighton`, `brunel`, `cambridge`, `canterbury-christ-church`, `cardiff`, `cardiff-met`, `central-lancashire`, `chester`, `chichester`, `city-st-georges`, `coventry`, `de-montfort`, `derby`, `dundee`, `edge-hill`, `edinburgh`, `edinburgh-napier`, `essex`, `exeter`, `falmouth`, `glasgow`, `glasgow-caledonian`, `gloucestershire`, `goldsmiths`, `greenwich`, `harper-adams`, `heriot-watt`, `hertfordshire`, `huddersfield`, `hull`, `imperial`, `kent`, `kings-college-london`, `kingston`, `lancaster`, `leeds`, `leeds-beckett`, `lincoln`, `liverpool-hope`, `liverpool-john-moores`, `london-south-bank`, `loughborough`, `lse`, `manchester`, `manchester-met`, `middlesex`, `northampton`, `northumbria`, `nottingham`, `nottingham-trent`, `oxford`, `oxford-brookes`, `plymouth`, `portsmouth`, `queens-belfast`, `reading`, `robert-gordon`, `roehampton`, `royal-holloway`, `royal-agricultural`, `salford`, `sheffield-hallam`, `soas`, `solent`, `southampton`, `st-andrews`, `staffordshire`, `stirling`, `strathclyde`, `suffolk`, `sunderland`, `surrey`, `sussex`, `teesside`, `ucl`, `uwe-bristol`, `west-of-scotland`, `winchester`, `wolverhampton`, `worcester`, `wrexham`, `york`, `york-st-john`. If the page is opened with its own `?c=`, that tag goes on the offer link instead |
| `local-` | the one-time app offer on a town Imposter page for hostel guests (`/local/<slug>/`, written by `.tools/gen-uni-imposter.mjs --local`, 31 Dec 2026): `local-<slug>`, slug 26 characters at most, and the same string is the `deck` on `play_started`. Slugs: `quito`, `queenstown`, `ometepe`, `antigua`, `dublin`, `ljubljana`, `budapest`, `porto`, `rio`, `rotorua`. The town only, never a hostel. If the page is opened with its own `?c=`, that tag goes on the offer link instead |
| `get-` | reserved for `/get/`'s own fallback store tags (see "Untagged visits"); never put one on a link |
| `pitch-` | emailed pitches to independent "best apps" pages (`ops/ai-search-pitches-2026-10-05.md` in the app repo): `pitch-feelgood`, `pitch-igeeks`, `pitch-techlog`; and the nine data pitches `pitch-data-sts`, `pitch-data-tab`, `pitch-data-unifresher`, `pitch-data-varsity`, `pitch-data-cherwell`, `pitch-data-boar`, `pitch-data-metro`, `pitch-data-timeout`, `pitch-data-olive` (`/party-data/?c=...`, carried onto every `/get/` link by `/party-data/tag.js`; `ops/data-page-pitches-2026-10-05.md`) |

## Site tags

Set 19 September 2026. Every `site-` link points at `/get/`, which routes the
phone to the right store; there are no direct App Store or Google Play links
left on a content page.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-home-hero` | `/` | the two hero store buttons |
| `site-home-blag` | `/` | the Blag game tile (27 Nov 2026; Blag has no page of its own yet) |
| `site-about` | `/about/` | the two store buttons |
| `site-party-games` | `/party-games/` | the "Get Antics free" button (two store buttons until 23 Dec 2026) |
| `site-party-games-blag` | `/party-games/` | "in the Antics app" in the Blag section |
| `site-nye-blag` | `/new-years-eve-party-games/` | "starts the room in the Antics app" |
| `site-party-games-footer` | `/party-games/` | footer "Get the app" |
| `site-friends-games` | `/games-to-play-with-friends/` | the two store buttons |
| `site-friends-games-footer` | `/games-to-play-with-friends/` | footer "Get the app" |
| `site-nondrink` | `/party-games-without-drinking/` | the two store buttons |
| `site-nondrink-footer` | `/party-games-without-drinking/` | footer "Get the app" |
| `site-nondrink-bar` | `/party-games-without-drinking/` | the phone install bar |
| `site-nondrink-qr` | `/party-games-without-drinking/` | the closing box's QR, laptops and tablets only (`/party-games-without-drinking/qr.png`) |
| `site-uni` | `/party-games-for-uni/` | the two store buttons |
| `site-uni-footer` | `/party-games-for-uni/` | footer "Get the app" |
| `site-uni-bar` | `/party-games-for-uni/` | the phone install bar |
| `site-uni-qr` | `/party-games-for-uni/` | the closing box's QR, laptops and tablets only (`/party-games-for-uni/qr.png`) |
| `site-data` | `/party-data/` | the two store buttons in the closing box |
| `site-data-qr` | `/party-data/` | the closing box QR, laptops and tablets only (`/party-data/qr.png`) |
| `site-data-footer` | `/party-data/` | footer "Get the app" |
| `site-data-bar` | `/party-data/` | the phone install bar |
| `site-drinking-games` | `/drinking-games/` | the two store buttons |
| `site-kings-cup` | `/kings-cup-rules/` | the two store buttons |
| `site-ring-of-fire` | `/ring-of-fire-rules/` | the two store buttons |
| `site-picolo` | `/picolo-alternative/` | the two store buttons |
| `site-picolo-pick` | `/picolo-alternative/` | the "Get Antics free" button under "Why Antics is our pick" (added 29 Oct 2026, SEO batch 1) |
| `site-picolo-footer` | `/picolo-alternative/` | footer "Get the app" (added 29 Oct 2026, SEO batch 1) |
| `site-picolo-bar` | `/picolo-alternative/` | the phone install bar (live before 29 Oct 2026, registered then) |
| `site-best-apps` | `/best-party-game-apps/` | the two store buttons in the closing box |
| `site-best-apps-qr` | `/best-party-game-apps/` | the closing box QR, laptops and tablets only (`/best-party-game-apps/qr.png`) |
| `site-best-apps-footer` | `/best-party-game-apps/` | footer "Get the app" |
| `site-best-apps-bar` | `/best-party-game-apps/` | the phone install bar |
| `site-best-apps-pick` | `/best-party-game-apps/` | the "Get Antics free" button under "Why Antics is our pick" (5 Oct 2026, revision 2; it sat at the end of the Antics section in revision 1) |
| `site-best-imposter` | `/best-imposter-game-apps/` | the two store buttons in the closing box |
| `site-best-imposter-qr` | `/best-imposter-game-apps/` | the closing box QR, laptops and tablets only (`/best-imposter-game-apps/qr.png`) |
| `site-best-imposter-footer` | `/best-imposter-game-apps/` | footer "Get the app" |
| `site-best-imposter-bar` | `/best-imposter-game-apps/` | the phone install bar |
| `site-best-imposter-pick` | `/best-imposter-game-apps/` | the "Get Antics free" button under "Why Antics is our pick" (5 Oct 2026, revision 2; it sat at the end of the Antics section in revision 1) |
| `site-best-tod` | `/best-truth-or-dare-apps/` | the two store buttons in the closing box (added 6 Nov 2026, SEO batch 3) |
| `site-best-tod-qr` | `/best-truth-or-dare-apps/` | the closing box QR, laptops and tablets only (`/best-truth-or-dare-apps/qr.png`) |
| `site-best-tod-footer` | `/best-truth-or-dare-apps/` | footer "Get the app" |
| `site-best-tod-bar` | `/best-truth-or-dare-apps/` | the phone install bar |
| `site-best-tod-pick` | `/best-truth-or-dare-apps/` | the "Get Antics free" button under "Why Antics is our pick" |
| `site-best-nhie` | `/best-never-have-i-ever-apps/` | the two store buttons in the closing box (added 6 Nov 2026, SEO batch 3) |
| `site-best-nhie-qr` | `/best-never-have-i-ever-apps/` | the closing box QR, laptops and tablets only (`/best-never-have-i-ever-apps/qr.png`) |
| `site-best-nhie-footer` | `/best-never-have-i-ever-apps/` | footer "Get the app" |
| `site-best-nhie-bar` | `/best-never-have-i-ever-apps/` | the phone install bar |
| `site-best-nhie-pick` | `/best-never-have-i-ever-apps/` | the "Get Antics free" button under "Why Antics is our pick" |
| `site-imposter` | `/how-to-play-imposter/` | the two store buttons |
| `site-imposter-inline` | `/how-to-play-imposter/` | "Open Imposter in Antics" in the steps |
| `site-imposter-laptop` | `/how-to-play-imposter/` | the "On a laptop?" line |
| `site-imposter-play` | `/imposter-game/` | the wall's "Get Antics free" button (after every third round); a `?c=` on the page URL replaces it, as on `/play/` |
| `site-imposter-play-qr` | `/imposter-game/` | the wall's QR, shown on wide screens only (`/qr-imposter-play.png`) |
| `site-imposter-result` | `/imposter-game/` | the note under "Change settings" on the result screen |
| `site-imposter-faq` | `/imposter-game/` | the FAQ link |
| `site-imposter-end` | `/imposter-game/` | the closing block's button |
| `site-imposter-play-bar` | `/imposter-game/` | the phone install bar |
| `site-imposter-rooms` | `/imposter-online-with-friends/` | the two store buttons in the closing box (added 7 Nov 2026, SEO batch 4) |
| `site-imposter-rooms-laptop` | `/imposter-online-with-friends/` | the "On a laptop?" line |
| `site-imposter-rooms-footer` | `/imposter-online-with-friends/` | footer "Get the app" |
| `site-imposter-rooms-bar` | `/imposter-online-with-friends/` | the phone install bar |
| `site-imposter-rooms-es` | `/es/impostor-online-con-amigos/` | the two store buttons in the closing box ("Descárgala en el App Store", "Disponible en Google Play"; added 7 Nov 2026, SEO batch 4) |
| `site-imposter-rooms-es-laptop` | `/es/impostor-online-con-amigos/` | the "¿Estás en la computadora?" line |
| `site-imposter-rooms-es-footer` | `/es/impostor-online-con-amigos/` | footer "Descarga la app" |
| `site-imposter-rooms-es-bar` | `/es/impostor-online-con-amigos/` | the phone install bar |
| `site-impostor-online-es-host` | `/es/impostor-online-con-amigos/` | the line under "Crea una sala" about hosting the room from the app (28 Dec 2026) |
| `site-imposter-rooms-pt` | `/pt/impostor-online-com-amigos/` | the closing box's one button, "Baixe o Antics grátis" (added 7 Nov 2026, SEO batch 4; the pt footer carries no Get link, so there is no `-footer` tag) |
| `site-imposter-rooms-pt-laptop` | `/pt/impostor-online-com-amigos/` | the "Está no computador?" line |
| `site-imposter-rooms-pt-bar` | `/pt/impostor-online-com-amigos/` | the phone install bar |
| `site-de-imposter-online` | `/de/imposter-online-mit-freunden/` | the closing box button (28 Dec 2026) |
| `site-de-imposter-online-bar` | `/de/imposter-online-mit-freunden/` | the phone install bar (28 Dec 2026) |
| `site-de-imposter-online-laptop` | `/de/imposter-online-mit-freunden/` | the laptop line (28 Dec 2026) |
| `site-fr-imposter-online` | `/fr/imposteur-en-ligne-entre-amis/` | the closing box button (28 Dec 2026) |
| `site-fr-imposter-online-bar` | `/fr/imposteur-en-ligne-entre-amis/` | the phone install bar (28 Dec 2026) |
| `site-fr-imposter-online-laptop` | `/fr/imposteur-en-ligne-entre-amis/` | the laptop line (28 Dec 2026) |
| `site-it-impostore-online` | `/it/impostore-online-con-amici/` | the closing box button (28 Dec 2026) |
| `site-it-impostore-online-bar` | `/it/impostore-online-con-amici/` | the phone install bar (28 Dec 2026) |
| `site-it-impostore-online-laptop` | `/it/impostore-online-con-amici/` | the laptop line (28 Dec 2026) |
| `site-nl-imposter-online` | `/nl/imposter-online-met-vrienden/` | the closing box button (28 Dec 2026) |
| `site-nl-imposter-online-bar` | `/nl/imposter-online-met-vrienden/` | the phone install bar (28 Dec 2026) |
| `site-nl-imposter-online-laptop` | `/nl/imposter-online-met-vrienden/` | the laptop line (28 Dec 2026) |
| `site-pl-impostor-online` | `/pl/impostor-online-ze-znajomymi/` | the closing box button (28 Dec 2026) |
| `site-pl-impostor-online-bar` | `/pl/impostor-online-ze-znajomymi/` | the phone install bar (28 Dec 2026) |
| `site-pl-impostor-online-laptop` | `/pl/impostor-online-ze-znajomymi/` | the laptop line (28 Dec 2026) |
| `site-cs-impostor-online` | `/cs/impostor-online-s-prateli/` | the closing box button (28 Dec 2026) |
| `site-cs-impostor-online-bar` | `/cs/impostor-online-s-prateli/` | the phone install bar (28 Dec 2026) |
| `site-cs-impostor-online-laptop` | `/cs/impostor-online-s-prateli/` | the laptop line (28 Dec 2026) |
| `site-sv-imposter-online` | `/sv/imposter-online-med-vanner/` | the closing box button (28 Dec 2026) |
| `site-sv-imposter-online-bar` | `/sv/imposter-online-med-vanner/` | the phone install bar (28 Dec 2026) |
| `site-sv-imposter-online-laptop` | `/sv/imposter-online-med-vanner/` | the laptop line (28 Dec 2026) |
| `site-fourkings` | `/four-kings-online/` | the two store buttons in the closing box |
| `site-fourkings-qr` | `/four-kings-online/` | the closing box QR, laptops and tablets only (`/four-kings-online/qr.png`) |
| `site-fourkings-bar` | `/four-kings-online/` | the phone install bar |
| `site-fourkings-end` | `/four-kings-online/` | the finish screen's "Get Antics free" button (after the 52nd card); a `?c=` on the page URL replaces it, as on `/play/` |
| `site-fourkings-play` | `/four-kings-online/` | the "Antics app" link under the buttons while a game is being played, under 1024px wide only (30 Dec 2026); a `?c=` on the page URL replaces it |
| `site-imposter-es` | `/es/juego-del-impostor/` | the wall's "Descarga Antics gratis" button (after every third round); a `?c=` on the page URL replaces it, as on `/play/` |
| `site-imposter-es-qr` | `/es/juego-del-impostor/` | the wall's QR, wide screens only (`/qr-imposter-es.png`) |
| `site-imposter-es-bar` | `/es/juego-del-impostor/` | the phone install bar |
| `site-imposter-es-faq` | `/es/juego-del-impostor/` | the app link in the questions section (25 Dec 2026); a `?c=` on the page URL replaces it |
| `site-imposter-pt` | `/pt/jogo-do-impostor/` | the wall's "Baixe o Antics grátis" button (after every third round); a `?c=` on the page URL replaces it |
| `site-imposter-pt-qr` | `/pt/jogo-do-impostor/` | the wall's QR, wide screens only (`/qr-imposter-pt.png`) |
| `site-imposter-pt-bar` | `/pt/jogo-do-impostor/` | the phone install bar |
| `site-imposter-pt-faq` | `/pt/jogo-do-impostor/` | the app link in the questions section (25 Dec 2026); a `?c=` on the page URL replaces it |
| `site-odds` | `/what-are-the-odds/` | the two store buttons |
| `site-odds-laptop` | `/what-are-the-odds/` | the "On a laptop?" line |
| `site-name3` | `/name-3/` | the two store buttons (27 Nov 2026) |
| `site-name3-laptop` | `/name-3/` | the "On a laptop?" line |
| `site-name3-mid` | `/name-3/` | the line under the categories |
| `site-name3-tool` | `/name-3/` | the line under the clock |
| `site-name3-bar` | `/name-3/` | the install bar |
| `site-hen` | `/hen-do-games/` | end CTA |
| `site-hen-gen` | `/hen-do-games/` | the card player's "Get Antics free" (from `js/generator.js`, via `data-cta`; its "Play a free round" carries `site-hen-gen-play`) (11 Dec 2026) |
| `site-girls` | `/girls-night-games/` | end CTA |
| `site-girls-inline` | `/girls-night-games/` | mid-page CTA |
| `site-girls-bar` | `/girls-night-games/` | install bar |
| `site-girls-gen` | `/girls-night-games/` | the card player's "Get Antics free" (from `js/generator.js`, via `data-cta`; "Play a free round" carries `site-girls-gen-play`) (11 Dec 2026) |
| `site-icebreakers` | `/icebreaker-questions/` | end CTA |
| `site-icebreakers-bar` | `/icebreaker-questions/` | install bar |
| `site-icebreakers-gen` | `/icebreaker-questions/` | clean generator CTA |
| `site-picker` | `/which-party-game/` | end CTA |
| `site-picker-bar` | `/which-party-game/` | install bar |
| `site-stag` | `/stag-do-games/` | end CTA |
| `site-stag-gen` | `/stag-do-games/` | the card player's "Get Antics free" (from `js/generator.js`, via `data-cta`; its "Play a free round" carries `site-stag-gen-play`) (11 Dec 2026) |
| `seo-bachelorette` | `/bachelorette-party-games/` | every install link on the page: the card player (its "Play a free round" carries `seo-bachelorette-play`), the mid-page line, the closing box and the install bar (11 Dec 2026) |
| `seo-bachelor` | `/bachelor-party-games/` | every install link on the page: the card player (its "Play a free round" carries `seo-bachelor-play`), the mid-page line, the closing box and the install bar (11 Dec 2026) |
| `seo-21st-birthday` | `/21st-birthday-party-games/` | every install link on the page: the card player (its "Play a free round" carries `seo-21st-birthday-play`), the mid-page line, the closing box and the install bar (11 Dec 2026) |
| `seo-adult-birthday` | `/birthday-party-games-for-adults/` | every install link on the page: the card player (its "Play a free round" carries `seo-adult-birthday-play`), the mid-page line, the closing box and the install bar (11 Dec 2026) |
| `seo-dinner-party` | `/dinner-party-games/` | every install link on the page: the card player (its "Play a free round" carries `seo-dinner-party-play`), the mid-page line, the closing box and the install bar (11 Dec 2026) |
| `seo-bridal-shower` | `/bridal-shower-games/` | every install link on the page: the card player (its "Play a free round" carries `seo-bridal-shower-play`), the mid-page line, the closing box and the install bar (11 Dec 2026) |
| `site-forfeits` | `/forfeit-ideas/` | end CTA |
| `site-forfeits-gen` | `/forfeit-ideas/` | the forfeit picker's "Get Antics free" button (28 Dec 2026) |
| `site-forfeits-laptop` | `/forfeit-ideas/` | the "On a laptop?" line in the closing box (28 Dec 2026) |
| `site-forfeits-bar` | `/forfeit-ideas/` | the phone install bar (live before 28 Dec 2026, registered then) |
| `site-nhie-questions` | `/never-have-i-ever-questions/` | end CTA |
| `site-mlt-questions` | `/most-likely-to-questions/` | end CTA |
| `site-tod-questions` | `/truth-or-dare-questions/` | end CTA |
| `site-wyr-questions` | `/would-you-rather-questions/` | end CTA |
| `site-blog` | `/blog/` | footer "Get the app" |
| `site-blog-freshers` | `/blog/freshers-icebreakers/` | end CTA |
| `site-blog-how-we-write` | `/blog/how-we-write-party-game-questions/` | end CTA |
| `site-blog-running-order` | `/blog/party-games-night-running-order/` | end CTA |
| `site-blog-running-order-bar` | `/blog/party-games-night-running-order/` | the phone install bar |
| `site-blog-halloween` | `/blog/halloween-party-games-for-adults/` | end CTA |
| `site-blog-halloween-bar` | `/blog/halloween-party-games-for-adults/` | the phone install bar |
| `site-blog-imposter-3` | `/blog/how-to-play-imposter-with-3-people/` | end CTA |
| `site-blog-imposter-3-bar` | `/blog/how-to-play-imposter-with-3-people/` | the phone install bar |
| `site-blog-reset` | `/blog/after-party-15-minute-reset/` | end CTA |
| `site-blog-reset-bar` | `/blog/after-party-15-minute-reset/` | the phone install bar |
| `site-blog-christmas` | `/blog/christmas-party-games-for-adults/` | end CTA |
| `site-blog-christmas-bar` | `/blog/christmas-party-games-for-adults/` | the phone install bar |
| `site-christmas-tod` | `/christmas-truth-or-dare/` | the dealer's "Get Antics free" button and its static fallback (added 30 Oct 2026, SEO batch 2; the mount's `data-cta`) |
| `site-christmas-tod-play` | `/christmas-truth-or-dare/` | the dealer's "Play a free round" link to `/play/` (`js/generator.js` adds `-play` to the mount's tag) |
| `site-christmas-tod-foot` | `/christmas-truth-or-dare/` | the footer line |
| `site-christmas-tod-bar` | `/christmas-truth-or-dare/` | the phone install bar |
| `site-llms` | `llms.txt` | the "Get Antics free" line |
| `site-referral-fallback` | `/r/` | the no-JS button, used only when a share token does not resolve |
| `site-jackbox` | `/games-like-jackbox-no-tv/` | the two store buttons in the closing box (23 Dec 2026) |
| `site-jackbox-pick` | `/games-like-jackbox-no-tv/` | the download button under our pick |
| `site-jackbox-bar` | `/games-like-jackbox-no-tv/` | the phone install bar |
| `site-jackbox-footer` | `/games-like-jackbox-no-tv/` | footer "Get the app" |
| `site-psych` | `/games-like-psych/` | the two store buttons in the closing box (23 Dec 2026) |
| `site-psych-pick` | `/games-like-psych/` | the download button under our pick |
| `site-psych-bar` | `/games-like-psych/` | the phone install bar |
| `site-psych-footer` | `/games-like-psych/` | footer "Get the app" |
| `site-hostel-games` | `/hostel-games/` | every install link on the page, the card player included (23 Dec 2026) |

## Imposter word pages

Each category page under `/imposter-game-words/` carries three tags:
`site-imposter-<category>` on the two store buttons, `site-imposter-<category>-laptop`
on the "On a laptop?" line and `site-imposter-<category>-bar` on the phone install bar.
The hub `/imposter-game-words/` carries the same three as `site-imposter-words`.
Categories in use: `food`, `celebrities`, `places`, `everyday-objects`, `brands`,
`sports`, `halloween` and `christmas`.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-imposter-halloween` | `/imposter-game-words/halloween/` | the two store buttons (added 5 Oct 2026, when the page replaced Football) |
| `site-imposter-halloween-laptop` | `/imposter-game-words/halloween/` | the "On a laptop?" line |
| `site-imposter-halloween-bar` | `/imposter-game-words/halloween/` | the phone install bar |
| `site-imposter-christmas` | `/imposter-game-words/christmas/` | the two store buttons (added 29 Oct 2026, SEO batch 1) |
| `site-imposter-christmas-laptop` | `/imposter-game-words/christmas/` | the "On a laptop?" line |
| `site-imposter-christmas-bar` | `/imposter-game-words/christmas/` | the phone install bar |

### Retired

| Tag | Page | Which link |
| --- | --- | --- |
| `site-imposter-football` | the Football words page (removed) | the two store buttons |
| `site-imposter-football-laptop` | the Football words page (removed) | the "On a laptop?" line |
| `site-imposter-football-bar` | the Football words page (removed) | the phone install bar |

Retired 5 October 2026, when the Football words page was taken off the site
(Guy: "actually remove the football one, use a different category on web"; the
Football Imposter deck is parked and is not in the app). Nothing on the site
links to these any more, so a visit carrying one came from an old shared link
or a cached page. Never reuse the spellings.

## Generator tags

Each generator page carries the tag three times: the widget's own CTA button,
the inline link in the "How to play" copy, and the footer line. The widget
rewrites its own button from `js/generator.js`, so the base tag lives there and
the static markup matches it.

| Game | Widget CTA | In-copy link | Footer link | Embedded on another site |
| --- | --- | --- | --- | --- |
| Never Have I Ever | `site-generator-nhie` | `site-generator-nhie-copy` | `site-generator-nhie-foot` | `embed-generator-nhie` |
| Most Likely To | `site-generator-mlt` | `site-generator-mlt-copy` | `site-generator-mlt-foot` | `embed-generator-mlt` |
| Truth or Dare | `site-generator-tod` | `site-generator-tod-copy` | `site-generator-tod-foot` | `embed-generator-tod` |
| Would You Rather | `site-generator-wyr` | `site-generator-wyr-copy` | `site-generator-wyr-foot` | `embed-generator-wyr` |
| What Are The Odds | `site-generator-odds` | `site-generator-odds-copy` | `site-generator-odds-foot` | `embed-generator-odds` |
| Charades (own script, in the page) | `site-generator-charades` | `site-generator-charades-copy` | `site-generator-charades-foot` | `embed-generator-charades` |

Charades also uses `site-generator-charades-imp` (Imposter button), `site-generator-charades-bar` (phone install bar)
and `embed-generator-charades-imp` (Imposter button when embedded).

The random team generator (own script, `random-team-generator/teams.js`) uses `site-generator-teams` (tool button),
`site-generator-teams-imp` (Imposter button), `site-generator-teams-copy`, `site-generator-teams-foot` and
`site-generator-teams-bar` (phone install bar). It has no embed.

## Spanish and Portuguese pages

Set 5 October 2026. Each question page carries five tags; each language home three.
`<g>` is `nhie`, `tod`, `wyr` or `mlt`.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-es-<g>` | `/es/preguntas-.../` | the download box's "Descarga Antics gratis" button |
| `site-es-<g>-qr` | same | the download box's QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-es-<g>-bar` | same | the phone install bar |
| `site-es-<g>-gen` | same | the generator's "Descarga Antics gratis" button (from `js/generator.js`, via `data-cta`) |
| `site-es-<g>-gen-imp` | same | the generator's "Juega al impostor gratis" button: it opens `/es/juego-del-impostor/?c=site-es-<g>-gen-imp`, whose wall then carries this tag (as `-play` does for `/play/`) |
| `site-es-hub` / `-hub-qr` / `-hub-bar` | `/es/` | button, QR, install bar |
| `site-pt-<g>` ... `site-pt-<g>-gen-imp` | `/pt/perguntas-.../` | the same five, Portuguese ("Baixe o Antics grátis", "Jogue o jogo do impostor grátis") |
| `site-pt-hub` / `-hub-qr` / `-hub-bar` | `/pt/` | button, QR, install bar |
| `site-es-palabras` / `-palabras-qr` / `-palabras-bar` | `/es/palabras-juego-del-impostor/` | the download box's button, QR, install bar (generated page; the tag comes from `.tools/word-pages/es.mjs`) |
| `site-pt-palavras` / `-palavras-qr` / `-palavras-bar` | `/pt/palavras-jogo-do-impostor/` | the same three, Portuguese (`.tools/word-pages/pt.mjs`) |

### Occasion, rules and comparison pages (added 23 December 2026)

| Tag | Page | Which link |
| --- | --- | --- |
| `site-es-castigos` | `/es/castigos-para-juegos/` | the closing box download button (23 Dec 2026) |
| `site-es-castigos-bar` | `/es/castigos-para-juegos/` | the phone install bar |
| `site-es-castigos-qr` | `/es/castigos-para-juegos/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-es-cuarto-rey` | `/es/cuarto-rey-reglas/` | the closing box download button (23 Dec 2026) |
| `site-es-cuarto-rey-bar` | `/es/cuarto-rey-reglas/` | the phone install bar |
| `site-es-cuarto-rey-qr` | `/es/cuarto-rey-reglas/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-es-amigos` | `/es/juegos-para-jugar-con-amigos/` | the closing box download button (23 Dec 2026) |
| `site-es-amigos-bar` | `/es/juegos-para-jugar-con-amigos/` | the phone install bar |
| `site-es-mimica-gen` | `/es/palabras-para-mimica/` | the tool's "Descarga Antics gratis" button (23 Dec 2026) |
| `site-es-mimica-gen-imp` | `/es/palabras-para-mimica/` | the tool's "Juega al impostor gratis" button: opens `/es/juego-del-impostor/` |
| `site-es-mimica-copy` | `/es/palabras-para-mimica/` | the "app Antics" link in the questions section |
| `site-es-mimica-foot` | `/es/palabras-para-mimica/` | the footer line |
| `site-es-mimica-bar` | `/es/palabras-para-mimica/` | the phone install bar |
| `embed-es-mimica` | `/es/palabras-para-mimica/` | the download button when the tool is embedded on another site |
| `embed-es-mimica-imp` | `/es/palabras-para-mimica/` | the impostor button when embedded |
| `site-pt-best-apps` | `/pt/melhores-apps-de-jogos-para-festa/` | the closing box download button (23 Dec 2026) |
| `site-pt-best-apps-pick` | `/pt/melhores-apps-de-jogos-para-festa/` | the download button under our pick |
| `site-pt-best-apps-bar` | `/pt/melhores-apps-de-jogos-para-festa/` | the phone install bar |
| `site-pt-prendas` | `/pt/prendas-para-brincadeiras/` | the closing box download button (23 Dec 2026) |
| `site-pt-prendas-gen` | `/pt/prendas-para-brincadeiras/` | the forfeit picker's download button |
| `site-pt-prendas-bar` | `/pt/prendas-para-brincadeiras/` | the phone install bar |
| `site-pt-prendas-qr` | `/pt/prendas-para-brincadeiras/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-pt-mimica-gen` | `/pt/palavras-para-mimica/` | the word dealer's download button (own script, in the page) |
| `site-pt-mimica-gen-imp` | `/pt/palavras-para-mimica/` | the word dealer's Imposter button: it opens `/pt/jogo-do-impostor/` with this tag |
| `site-pt-mimica-copy` | `/pt/palavras-para-mimica/` | "app Antics" in the last FAQ answer |
| `site-pt-mimica-bar` | `/pt/palavras-para-mimica/` | the phone install bar |
| `embed-pt-mimica` | `/pt/palavras-para-mimica/` | the download button when the tool is embedded on somebody else's site |
| `embed-pt-mimica-imp` | `/pt/palavras-para-mimica/` | the Imposter button when embedded |
| `site-pt-sueca` | `/pt/sueca-jogo-de-beber/` | the closing box download button (23 Dec 2026) |
| `site-pt-sueca-bar` | `/pt/sueca-jogo-de-beber/` | the phone install bar |
| `site-pt-sueca-qr` | `/pt/sueca-jogo-de-beber/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |

## German, French, Italian, Dutch, Polish and Czech pages

Set 10 October 2026. Same pattern as Spanish and Portuguese: `<L>` is `de`,
`fr`, `it`, `nl`, `pl` or `cs`; `<g>` is `nhie`, `tod`, `wyr` or `mlt`. Every
page has its own QR in its own folder (`qr.png`), the dealer's included, so no
language has a root `/qr-imposter-<L>.png`.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-<L>-<g>` | each question page | the download box's button |
| `site-<L>-<g>-qr` | same | the download box's QR, laptops and tablets only |
| `site-<L>-<g>-bar` | same | the phone install bar |
| `site-<L>-<g>-gen` | same | the generator's download button (from `js/generator.js`, via `data-cta`) |
| `site-<L>-<g>-gen-imp` | same | the generator's "play Imposter free" button: it opens the language's own Imposter page (`data-alt`) with `?c=site-<L>-<g>-gen-imp`, whose wall then carries this tag |
| `site-<L>-hub` / `-hub-qr` / `-hub-bar` | `/<L>/` | button, QR, install bar |
| `site-imposter-<L>` | the language's Imposter page | the wall's download button (after every third round; also the page's `data-code`); a `?c=` on the page URL replaces it |
| `site-imposter-<L>-qr` | same | the wall's QR, wide screens only (`qr.png` in the page's folder) |
| `site-imposter-<L>-bar` | same | the phone install bar |
| `site-<L>-<w>` / `-<w>-qr` / `-<w>-bar` | the language's printable word page | the download box's button, QR, install bar (generated page; the tag comes from `.tools/word-pages/<L>.mjs`) |

The pages, and `<w>` for each word page:

| Language | Hub | Imposter page | Word page (`<w>`) | `nhie` | `tod` | `mlt` | `wyr` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `de` | `/de/` | `/de/imposter-spiel/` | `/de/imposter-woerter/` (`woerter`) | `/de/ich-hab-noch-nie-fragen/` | `/de/wahrheit-oder-pflicht-fragen/` | `/de/wer-wuerde-eher-fragen/` | `/de/wuerdest-du-eher-fragen/` |
| `fr` | `/fr/` | `/fr/jeu-imposteur/` | `/fr/mots-jeu-imposteur/` (`mots`) | `/fr/questions-je-n-ai-jamais/` | `/fr/questions-action-ou-verite/` | `/fr/questions-qui-est-le-plus-susceptible-de/` | `/fr/questions-tu-preferes/` |
| `it` | `/it/` | `/it/gioco-dell-impostore/` | `/it/parole-gioco-dell-impostore/` (`parole`) | `/it/domande-non-ho-mai/` | `/it/domande-obbligo-o-verita/` | `/it/domande-chi-e-piu-probabile/` | `/it/domande-preferiresti/` |
| `nl` | `/nl/` | `/nl/imposter-spel/` | `/nl/imposter-woorden/` (`woorden`) | `/nl/ik-heb-nog-nooit-vragen/` | `/nl/truth-or-dare-vragen/` | `/nl/most-likely-to-vragen/` | `/nl/zou-je-liever-vragen/` |
| `pl` | `/pl/` | `/pl/gra-w-impostora/` | `/pl/hasla-do-impostora/` (`hasla`) | `/pl/pytania-nigdy-przenigdy/` | `/pl/pytania-prawda-czy-wyzwanie/` | `/pl/pytania-kto-z-nas/` | `/pl/pytania-co-wolisz/` |
| `cs` | `/cs/` | `/cs/impostor-hra/` | `/cs/impostor-hra-slova/` (`slova`) | `/cs/nikdy-jsem-otazky/` | `/cs/pravda-nebo-ukol-otazky/` | `/cs/kdo-by-spis-otazky/` | `/cs/co-bys-radsi-otazky/` |

### Swedish pages, and occasion, rules and comparison pages (added 23 December 2026)

| Tag | Page | Which link |
| --- | --- | --- |
| `site-de-jga` | `/de/jga-spiele/` | the closing box download button (23 Dec 2026) |
| `site-de-jga-inline` | `/de/jga-spiele/` | the mid-page button |
| `site-de-jga-gen` | `/de/jga-spiele/` | the card player's download button (from `js/generator.js`, via `data-cta`) |
| `site-de-jga-gen-imp` | `/de/jga-spiele/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-de-jga-bar` | `/de/jga-spiele/` | the phone install bar |
| `site-de-jga-qr` | `/de/jga-spiele/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-de-kings` | `/de/kings-cup-regeln/` | the closing box download button (23 Dec 2026) |
| `site-de-kings-end` | `/de/kings-cup-regeln/` | the download button when the card dealer runs out |
| `site-de-kings-bar` | `/de/kings-cup-regeln/` | the phone install bar |
| `site-de-kings-qr` | `/de/kings-cup-regeln/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-de-charades` | `/de/pantomime-begriffe/` | the tool's download button (own script, in the page) |
| `site-de-charades-imp` | `/de/pantomime-begriffe/` | the tool's "play Imposter free" button: it opens `/de/imposter-spiel/` with this tag |
| `site-de-charades-copy` | `/de/pantomime-begriffe/` | the app link in the last FAQ answer |
| `site-de-charades-bar` | `/de/pantomime-begriffe/` | the phone install bar |
| `embed-de-charades` | `/de/pantomime-begriffe/?embed=1` | the download button when embedded on another site |
| `embed-de-charades-imp` | `/de/pantomime-begriffe/?embed=1` | the Imposter button when embedded |
| `site-de-name3` | `/de/nenne-3-spiel/` | the closing box download button (23 Dec 2026) |
| `site-de-name3-tool` | `/de/nenne-3-spiel/` | the line under the clock |
| `site-de-name3-mid` | `/de/nenne-3-spiel/` | the line under the categories |
| `site-de-name3-laptop` | `/de/nenne-3-spiel/` | the "On a laptop?" line |
| `site-de-name3-bar` | `/de/nenne-3-spiel/` | the phone install bar |
| `site-fr-gages` | `/fr/idees-de-gages/` | the closing box download button (23 Dec 2026) |
| `site-fr-gages-bar` | `/fr/idees-de-gages/` | the phone install bar |
| `site-fr-gages-qr` | `/fr/idees-de-gages/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-fr-cercle` | `/fr/regles-cercle-de-la-mort/` | the closing box download button (23 Dec 2026) |
| `site-fr-cercle-bar` | `/fr/regles-cercle-de-la-mort/` | the phone install bar |
| `site-fr-cercle-qr` | `/fr/regles-cercle-de-la-mort/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-fr-name3` | `/fr/jeu-cite-3-choses/` | the closing box download button (23 Dec 2026) |
| `site-fr-name3-tool` | `/fr/jeu-cite-3-choses/` | the line under the clock |
| `site-fr-name3-mid` | `/fr/jeu-cite-3-choses/` | the line under the categories |
| `site-fr-name3-laptop` | `/fr/jeu-cite-3-choses/` | the "On a laptop?" line |
| `site-fr-name3-bar` | `/fr/jeu-cite-3-choses/` | the phone install bar |
| `site-fr-mime` | `/fr/mots-a-mimer/` | the closing box download button |
| `site-fr-mime-gen` | `/fr/mots-a-mimer/` | the word dealer's download button (own script, in the page) |
| `site-fr-mime-gen-imp` | `/fr/mots-a-mimer/` | the word dealer's "play Imposter" button: it opens `/fr/jeu-imposteur/` with this tag |
| `site-fr-mime-copy` | `/fr/mots-a-mimer/` | the link in the last FAQ answer |
| `site-fr-mime-laptop` | `/fr/mots-a-mimer/` | the "On a laptop?" line |
| `site-fr-mime-bar` | `/fr/mots-a-mimer/` | the phone install bar |
| `embed-fr-mime` | `/fr/mots-a-mimer/` | the download button when the tool is embedded on another site |
| `embed-fr-mime-imp` | `/fr/mots-a-mimer/` | the Imposter button when embedded |
| `site-it-alcolici` | `/it/giochi-alcolici/` | the closing box download button (23 Dec 2026) |
| `site-it-alcolici-bar` | `/it/giochi-alcolici/` | the phone install bar |
| `site-it-alcolici-qr` | `/it/giochi-alcolici/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-it-best-apps` | `/it/migliori-app-giochi-di-gruppo/` | the closing box download button (23 Dec 2026) |
| `site-it-best-apps-pick` | `/it/migliori-app-giochi-di-gruppo/` | the download button under our pick |
| `site-it-best-apps-bar` | `/it/migliori-app-giochi-di-gruppo/` | the phone install bar |
| `site-it-penitenze` | `/it/penitenze-divertenti/` | the closing box download button (23 Dec 2026) |
| `site-it-penitenze-gen` | `/it/penitenze-divertenti/` | the forfeit picker's download button |
| `site-it-penitenze-bar` | `/it/penitenze-divertenti/` | the phone install bar |
| `site-it-penitenze-qr` | `/it/penitenze-divertenti/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-it-mimi` | `/it/parole-da-mimare/` | the closing box download button (23 Dec 2026) |
| `site-it-mimi-gen` | `/it/parole-da-mimare/` | the tool's download button |
| `site-it-mimi-imp` | `/it/parole-da-mimare/` | the tool's Imposter button |
| `site-it-mimi-copy` | `/it/parole-da-mimare/` | the app link in the questions |
| `site-it-mimi-bar` | `/it/parole-da-mimare/` | the phone install bar |
| `site-it-mimi-qr` | `/it/parole-da-mimare/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `embed-generator-charades-it` | `/it/parole-da-mimare/` | the download button when embedded on another site |
| `embed-generator-charades-it-imp` | `/it/parole-da-mimare/` | the Imposter button when embedded on another site |
| `site-nl-hints` | `/nl/hints-woorden-generator/` | the closing box download button (23 Dec 2026) |
| `site-nl-hints-gen` | `/nl/hints-woorden-generator/` | the generator's download button |
| `site-nl-hints-gen-imp` | `/nl/hints-woorden-generator/` | the generator's Imposter button (opens `/nl/imposter-spel/`) |
| `site-nl-hints-copy` | `/nl/hints-woorden-generator/` | the app link in the questions |
| `site-nl-hints-laptop` | `/nl/hints-woorden-generator/` | the "On a laptop?" line |
| `site-nl-hints-bar` | `/nl/hints-woorden-generator/` | the phone install bar |
| `embed-nl-hints` | `/nl/hints-woorden-generator/` | the download button when embedded on another site |
| `embed-nl-hints-imp` | `/nl/hints-woorden-generator/` | the Imposter button when embedded |
| `site-nl-name3` | `/nl/5-seconden-spel-vragen/` | the closing box download button (23 Dec 2026) |
| `site-nl-name3-tool` | `/nl/5-seconden-spel-vragen/` | the line under the clock |
| `site-nl-name3-mid` | `/nl/5-seconden-spel-vragen/` | the line under the categories |
| `site-nl-name3-laptop` | `/nl/5-seconden-spel-vragen/` | the "On a laptop?" line |
| `site-nl-name3-bar` | `/nl/5-seconden-spel-vragen/` | the phone install bar |
| `site-nl-drankspel` | `/nl/drankspel-app/` | the closing box download button (23 Dec 2026) |
| `site-nl-drankspel-pick` | `/nl/drankspel-app/` | the download button under our pick |
| `site-nl-drankspel-bar` | `/nl/drankspel-app/` | the phone install bar |
| `site-nl-drankspel-qr` | `/nl/drankspel-app/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-nl-zonder-materiaal` | `/nl/spelletjes-zonder-materiaal/` | the closing box download button (23 Dec 2026) |
| `site-nl-zonder-materiaal-bar` | `/nl/spelletjes-zonder-materiaal/` | the phone install bar |
| `site-nl-zonder-materiaal-qr` | `/nl/spelletjes-zonder-materiaal/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-pl-name3` | `/pl/5-sekund-pytania/` | the closing box download button (23 Dec 2026) |
| `site-pl-name3-tool` | `/pl/5-sekund-pytania/` | the line under the clock |
| `site-pl-name3-mid` | `/pl/5-sekund-pytania/` | the line under the categories |
| `site-pl-name3-bar` | `/pl/5-sekund-pytania/` | the phone install bar |
| `site-pl-name3-qr` | `/pl/5-sekund-pytania/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-es-name3` | `/es/juego-5-segundos-preguntas/` | the closing box button, "Descarga Antics gratis" (30 Dec 2026) |
| `site-es-name3-tool` | `/es/juego-5-segundos-preguntas/` | the line under the clock (30 Dec 2026) |
| `site-es-name3-mid` | `/es/juego-5-segundos-preguntas/` | the line under the categories (30 Dec 2026) |
| `site-es-name3-laptop` | `/es/juego-5-segundos-preguntas/` | the "¿Estás en la computadora?" line (no `qr.png`: it opens `/get/`) (30 Dec 2026) |
| `site-es-name3-footer` | `/es/juego-5-segundos-preguntas/` | footer "Descarga la app" (30 Dec 2026) |
| `site-es-name3-bar` | `/es/juego-5-segundos-preguntas/` | the phone install bar, "Descargar gratis" (30 Dec 2026) |
| `site-it-name3` | `/it/gioco-dimmi-3-cose/` | the closing box button, "Scarica Antics gratis" (30 Dec 2026) |
| `site-it-name3-tool` | `/it/gioco-dimmi-3-cose/` | the line under the clock (30 Dec 2026) |
| `site-it-name3-mid` | `/it/gioco-dimmi-3-cose/` | the line under the categories (30 Dec 2026) |
| `site-it-name3-laptop` | `/it/gioco-dimmi-3-cose/` | the "Sei al computer?" line (no `qr.png`: it opens `/get/`) (30 Dec 2026) |
| `site-it-name3-bar` | `/it/gioco-dimmi-3-cose/` | the phone install bar, "Scarica gratis" (30 Dec 2026) |
| `site-cs-name3` | `/cs/rekni-3-veci-za-5-sekund/` | the closing box button, "Stáhni si Antics zdarma" (30 Dec 2026) |
| `site-cs-name3-tool` | `/cs/rekni-3-veci-za-5-sekund/` | the line under the clock (30 Dec 2026) |
| `site-cs-name3-mid` | `/cs/rekni-3-veci-za-5-sekund/` | the line under the categories (30 Dec 2026) |
| `site-cs-name3-laptop` | `/cs/rekni-3-veci-za-5-sekund/` | the "Jsi u počítače?" line (no `qr.png`: it opens `/get/`) (30 Dec 2026) |
| `site-cs-name3-footer` | `/cs/rekni-3-veci-za-5-sekund/` | footer "Stáhnout aplikaci" (30 Dec 2026) |
| `site-cs-name3-bar` | `/cs/rekni-3-veci-za-5-sekund/` | the phone install bar, "Stáhnout zdarma" (30 Dec 2026) |
| `site-pl-bez-niczego` | `/pl/gry-na-impreze-bez-niczego/` | the closing box download button (23 Dec 2026) |
| `site-pl-bez-niczego-bar` | `/pl/gry-na-impreze-bez-niczego/` | the phone install bar |
| `site-pl-bez-niczego-qr` | `/pl/gry-na-impreze-bez-niczego/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-pl-best-apps` | `/pl/najlepsze-gry-imprezowe-na-telefon/` | the closing box download button (23 Dec 2026) |
| `site-pl-best-apps-pick` | `/pl/najlepsze-gry-imprezowe-na-telefon/` | the download button under our pick |
| `site-pl-best-apps-bar` | `/pl/najlepsze-gry-imprezowe-na-telefon/` | the phone install bar |
| `site-pl-kalambury` | `/pl/kalambury-hasla/` | the closing box download button (23 Dec 2026) |
| `site-pl-kalambury-gen` | `/pl/kalambury-hasla/` | the generator's download button |
| `site-pl-kalambury-gen-imp` | `/pl/kalambury-hasla/` | the generator's "play Imposter free" button: it opens `/pl/gra-w-impostora/` with this tag |
| `site-pl-kalambury-faq` | `/pl/kalambury-hasla/` | the link in the last question |
| `site-pl-kalambury-bar` | `/pl/kalambury-hasla/` | the phone install bar |
| `site-pl-kalambury-qr` | `/pl/kalambury-hasla/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `embed-pl-kalambury` | `/pl/kalambury-hasla/` | the download button when another site embeds the page |
| `embed-pl-kalambury-imp` | `/pl/kalambury-hasla/` | the Imposter button when embedded |
| `site-cs-fanty` | `/cs/fanty/` | the closing box download button (23 Dec 2026) |
| `site-cs-fanty-bar` | `/cs/fanty/` | the phone install bar |
| `site-cs-fanty-qr` | `/cs/fanty/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-cs-kings` | `/cs/kings-cup-pravidla/` | the closing box button, "Stáhni si Antics zdarma" (30 Dec 2026) |
| `site-cs-kings-end` | `/cs/kings-cup-pravidla/` | the download button when the card dealer runs out (30 Dec 2026) |
| `site-cs-kings-laptop` | `/cs/kings-cup-pravidla/` | the "Jsi u počítače?" line (30 Dec 2026) |
| `site-cs-kings-footer` | `/cs/kings-cup-pravidla/` | footer "Stáhnout aplikaci" (30 Dec 2026) |
| `site-cs-kings-bar` | `/cs/kings-cup-pravidla/` | the phone install bar, "Stáhnout zdarma" (30 Dec 2026) |
| `site-cs-hry-na-party` | `/cs/hry-na-party/` | the closing box download button (23 Dec 2026) |
| `site-cs-hry-na-party-bar` | `/cs/hry-na-party/` | the phone install bar |
| `site-cs-hry-na-party-qr` | `/cs/hry-na-party/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-cs-rozlucka` | `/cs/hry-na-rozlucku-se-svobodou/` | the closing box download button (23 Dec 2026) |
| `site-cs-rozlucka-gen` | `/cs/hry-na-rozlucku-se-svobodou/` | the card player's download button (from `js/generator.js`, via `data-cta`) |
| `site-cs-rozlucka-gen-imp` | `/cs/hry-na-rozlucku-se-svobodou/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-cs-rozlucka-bar` | `/cs/hry-na-rozlucku-se-svobodou/` | the phone install bar |
| `site-cs-rozlucka-qr` | `/cs/hry-na-rozlucku-se-svobodou/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-hen-es` | `/es/juegos-despedida-de-soltera/` | the closing box button, "Descarga Antics gratis" (30 Dec 2026) |
| `site-hen-es-laptop` | `/es/juegos-despedida-de-soltera/` | the "¿Estás en la computadora?" line (30 Dec 2026) |
| `site-hen-es-footer` | `/es/juegos-despedida-de-soltera/` | footer "Descarga la app" (30 Dec 2026) |
| `site-hen-es-bar` | `/es/juegos-despedida-de-soltera/` | the phone install bar (30 Dec 2026) |
| `site-fr-evjf` | `/fr/jeux-evjf/` | the closing box button (30 Dec 2026) |
| `site-fr-evjf-laptop` | `/fr/jeux-evjf/` | the "Sur ordinateur ?" line (30 Dec 2026) |
| `site-fr-evjf-footer` | `/fr/jeux-evjf/` | footer "Télécharger l’appli" (30 Dec 2026) |
| `site-fr-evjf-bar` | `/fr/jeux-evjf/` | the phone install bar (30 Dec 2026) |
| `site-it-nubilato` | `/it/giochi-addio-al-nubilato/` | the closing box button, "Scarica Antics gratis" (no footer Get link, so no `-footer` tag) (30 Dec 2026) |
| `site-it-nubilato-laptop` | `/it/giochi-addio-al-nubilato/` | the laptop line (30 Dec 2026) |
| `site-it-nubilato-bar` | `/it/giochi-addio-al-nubilato/` | the phone install bar (30 Dec 2026) |
| `site-hen-pl` | `/pl/zabawy-na-wieczor-panienski/` | the closing box button (30 Dec 2026) |
| `site-hen-pl-laptop` | `/pl/zabawy-na-wieczor-panienski/` | the laptop line (30 Dec 2026) |
| `site-hen-pl-footer` | `/pl/zabawy-na-wieczor-panienski/` | the footer link (30 Dec 2026) |
| `site-hen-pl-bar` | `/pl/zabawy-na-wieczor-panienski/` | the phone install bar (30 Dec 2026) |
| `site-hen-pt` | `/pt/jogos-para-despedida-de-solteira/` | the closing box button, "Baixe o Antics grátis" (30 Dec 2026) |
| `site-hen-pt-laptop` | `/pt/jogos-para-despedida-de-solteira/` | the "Está no computador?" line (30 Dec 2026) |
| `site-hen-pt-footer` | `/pt/jogos-para-despedida-de-solteira/` | footer "Baixe o app" (30 Dec 2026) |
| `site-hen-pt-bar` | `/pt/jogos-para-despedida-de-solteira/` | the phone install bar, "Baixar grátis" (30 Dec 2026) |
| `site-hen-nl` | `/nl/vrijgezellenfeest-spelletjes/` | the closing box button, "Download Antics gratis" (30 Dec 2026) |
| `site-hen-nl-laptop` | `/nl/vrijgezellenfeest-spelletjes/` | the "Zit je achter een laptop?" line (30 Dec 2026) |
| `site-hen-nl-footer` | `/nl/vrijgezellenfeest-spelletjes/` | footer "Download de app" (30 Dec 2026) |
| `site-hen-nl-bar` | `/nl/vrijgezellenfeest-spelletjes/` | the phone install bar, "Gratis downloaden" (30 Dec 2026) |
| `site-hen-sv` | `/sv/mohippa-lekar/` | the closing box button, "Ladda ner Antics gratis" (30 Dec 2026) |
| `site-hen-sv-laptop` | `/sv/mohippa-lekar/` | the "Sitter du vid datorn?" line (30 Dec 2026) |
| `site-hen-sv-footer` | `/sv/mohippa-lekar/` | footer "Ladda ner appen" (30 Dec 2026) |
| `site-hen-sv-bar` | `/sv/mohippa-lekar/` | the phone install bar, "Ladda ner gratis" (30 Dec 2026) |
| `site-sv-hub` | `/sv/` | the closing box download button (23 Dec 2026) |
| `site-sv-hub-bar` | `/sv/` | the phone install bar |
| `site-sv-hub-qr` | `/sv/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-imposter-sv` | `/sv/imposter-spel/` | the wall's download button (after every third round; also the page's `data-code`) (23 Dec 2026) |
| `site-imposter-sv-box` | `/sv/imposter-spel/` | the closing box download button |
| `site-imposter-sv-bar` | `/sv/imposter-spel/` | the phone install bar |
| `site-imposter-sv-qr` | `/sv/imposter-spel/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-sv-best-apps` | `/sv/basta-festspel-appar/` | the closing box download button (23 Dec 2026) |
| `site-sv-best-apps-pick` | `/sv/basta-festspel-appar/` | the download button under our pick |
| `site-sv-best-apps-bar` | `/sv/basta-festspel-appar/` | the phone install bar |
| `site-generator-charades-sv` | `/sv/charader-ord/` | the charades tool's own download button |
| `site-generator-charades-sv-imp` | `/sv/charader-ord/` | the tool's "play Imposter free" button, to `/sv/imposter-spel/` |
| `site-generator-charades-sv-copy` | `/sv/charader-ord/` | the app link in the questions |
| `site-generator-charades-sv-box` | `/sv/charader-ord/` | the closing box download button |
| `site-generator-charades-sv-bar` | `/sv/charader-ord/` | the phone install bar |
| `embed-generator-charades-sv` | `/sv/charader-ord/` | the download button when embedded on another site |
| `embed-generator-charades-sv-imp` | `/sv/charader-ord/` | the Imposter button when embedded |
| `site-generator-charades-cs` | `/cs/pantomima-slova/` | the charades tool's own download button; its Impostor button opens the free room, `/j/?host=1`, with no tag (30 Dec 2026) |
| `site-generator-charades-cs-copy` | `/cs/pantomima-slova/` | the app link in the questions (30 Dec 2026) |
| `site-generator-charades-cs-box` | `/cs/pantomima-slova/` | the closing box download button (30 Dec 2026) |
| `site-generator-charades-cs-pc` | `/cs/pantomima-slova/` | the "Jsi u počítače?" line (`-pc` because `-laptop` would pass the 32 character limit) (30 Dec 2026) |
| `site-generator-charades-cs-bar` | `/cs/pantomima-slova/` | the phone install bar (30 Dec 2026) |
| `embed-generator-charades-cs` | `/cs/pantomima-slova/` | the download button when embedded on another site (30 Dec 2026) |
| `site-sv-nhie` | `/sv/jag-har-aldrig-fragor/` | the closing box download button (28 Dec 2026) |
| `site-sv-nhie-gen` | `/sv/jag-har-aldrig-fragor/` | the card player's download button |
| `site-sv-nhie-gen-imp` | `/sv/jag-har-aldrig-fragor/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-sv-nhie-bar` | `/sv/jag-har-aldrig-fragor/` | the phone install bar |
| `site-sv-nhie-qr` | `/sv/jag-har-aldrig-fragor/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-sv-tod` | `/sv/sanning-eller-konsekvens-fragor/` | the closing box download button (28 Dec 2026) |
| `site-sv-tod-gen` | `/sv/sanning-eller-konsekvens-fragor/` | the card player's download button |
| `site-sv-tod-gen-imp` | `/sv/sanning-eller-konsekvens-fragor/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-sv-tod-bar` | `/sv/sanning-eller-konsekvens-fragor/` | the phone install bar |
| `site-sv-tod-qr` | `/sv/sanning-eller-konsekvens-fragor/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-sv-mlt` | `/sv/pekleken-fragor/` | the closing box download button (30 Dec 2026) |
| `site-sv-mlt-gen` | `/sv/pekleken-fragor/` | the card player's download button (30 Dec 2026) |
| `site-sv-mlt-gen-imp` | `/sv/pekleken-fragor/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag (30 Dec 2026) |
| `site-sv-mlt-laptop` | `/sv/pekleken-fragor/` | the laptop line (30 Dec 2026) |
| `site-sv-mlt-footer` | `/sv/pekleken-fragor/` | the footer link (30 Dec 2026) |
| `site-sv-mlt-bar` | `/sv/pekleken-fragor/` | the phone install bar (30 Dec 2026) |
| `site-sv-wyr` | `/sv/skulle-du-hellre-fragor/` | the closing box download button (30 Dec 2026) |
| `site-sv-wyr-gen` | `/sv/skulle-du-hellre-fragor/` | the question player's download button; its Imposter button opens the free room, `/j/?host=1`, with no tag (30 Dec 2026) |
| `site-sv-wyr-laptop` | `/sv/skulle-du-hellre-fragor/` | the laptop line (30 Dec 2026) |
| `site-sv-wyr-footer` | `/sv/skulle-du-hellre-fragor/` | the footer link (30 Dec 2026) |
| `site-sv-wyr-bar` | `/sv/skulle-du-hellre-fragor/` | the phone install bar (30 Dec 2026) |
| `site-sv-wyr-qr` | `/sv/skulle-du-hellre-fragor/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) (30 Dec 2026) |
| `site-sv-ord` | `/sv/imposter-ord/` | the closing box download button (no footer Get link, so no `-footer` tag) (30 Dec 2026) |
| `site-sv-ord-bar` | `/sv/imposter-ord/` | the phone install bar (30 Dec 2026) |
| `site-sv-ord-qr` | `/sv/imposter-ord/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) (30 Dec 2026) |
| `site-de-trinkspiel` | `/de/trinkspiele-app/` | the closing box download button (28 Dec 2026) |
| `site-de-trinkspiel-pick` | `/de/trinkspiele-app/` | the download button after what is free |
| `site-de-trinkspiel-gen` | `/de/trinkspiele-app/` | the card player's download button |
| `site-de-trinkspiel-gen-imp` | `/de/trinkspiele-app/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-de-trinkspiel-bar` | `/de/trinkspiele-app/` | the phone install bar |
| `site-de-trinkspiel-qr` | `/de/trinkspiele-app/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-fr-tod-app` | `/fr/application-action-ou-verite/` | the closing box download button (28 Dec 2026) |
| `site-fr-tod-app-gen` | `/fr/application-action-ou-verite/` | the card player's download button |
| `site-fr-tod-app-gen-imp` | `/fr/application-action-ou-verite/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-fr-tod-app-bar` | `/fr/application-action-ou-verite/` | the phone install bar |
| `site-fr-tod-app-qr` | `/fr/application-action-ou-verite/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-es-tomar` | `/es/juegos-para-tomar-con-amigos/` | the closing box download button (28 Dec 2026) |
| `site-es-tomar-gen` | `/es/juegos-para-tomar-con-amigos/` | the card player's download button |
| `site-es-tomar-gen-imp` | `/es/juegos-para-tomar-con-amigos/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-es-tomar-bar` | `/es/juegos-para-tomar-con-amigos/` | the phone install bar |
| `site-es-tomar-qr` | `/es/juegos-para-tomar-con-amigos/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-pt-beber` | `/pt/jogos-para-beber-com-os-amigos/` | the closing box download button (28 Dec 2026) |
| `site-pt-beber-gen` | `/pt/jogos-para-beber-com-os-amigos/` | the card player's download button |
| `site-pt-beber-gen-imp` | `/pt/jogos-para-beber-com-os-amigos/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-pt-beber-bar` | `/pt/jogos-para-beber-com-os-amigos/` | the phone install bar |
| `site-pt-beber-qr` | `/pt/jogos-para-beber-com-os-amigos/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-pl-alkoholowe` | `/pl/gry-alkoholowe/` | the closing box button, "Pobierz Antics za darmo" (30 Dec 2026) |
| `site-pl-alkoholowe-laptop` | `/pl/gry-alkoholowe/` | the "Jesteś przy komputerze?" line (no `qr.png`: it opens `/get/`) (30 Dec 2026) |
| `site-pl-alkoholowe-footer` | `/pl/gry-alkoholowe/` | footer "Pobierz aplikację" (30 Dec 2026) |
| `site-pl-alkoholowe-bar` | `/pl/gry-alkoholowe/` | the phone install bar, "Pobierz za darmo" (30 Dec 2026) |
| `site-cs-alkohol` | `/cs/alkoholove-hry/` | the closing box button, "Stáhni si Antics zdarma" (30 Dec 2026) |
| `site-cs-alkohol-laptop` | `/cs/alkoholove-hry/` | the "Jsi u počítače?" line (no `qr.png`: it opens `/get/`) (30 Dec 2026) |
| `site-cs-alkohol-footer` | `/cs/alkoholove-hry/` | footer "Stáhnout aplikaci" (30 Dec 2026) |
| `site-cs-alkohol-bar` | `/cs/alkoholove-hry/` | the phone install bar, "Stáhnout zdarma" (30 Dec 2026) |
| `site-sv-dryck` | `/sv/dryckeslekar/` | the closing box button, "Ladda ner Antics gratis" (30 Dec 2026) |
| `site-sv-dryck-laptop` | `/sv/dryckeslekar/` | the "Sitter du vid datorn?" line (no `qr.png`: it opens `/get/`) (30 Dec 2026) |
| `site-sv-dryck-footer` | `/sv/dryckeslekar/` | footer "Ladda ner appen" (30 Dec 2026) |
| `site-sv-dryck-bar` | `/sv/dryckeslekar/` | the phone install bar, "Ladda ner gratis" (30 Dec 2026) |
| `site-de-trinkregeln` | `/de/trinkspiele/` | the closing box button, "Antics gratis laden" (31 Dec 2026) |
| `site-de-trinkregeln-laptop` | `/de/trinkspiele/` | the "Am Laptop?" line (no `qr.png`: it opens `/get/`) (31 Dec 2026) |
| `site-de-trinkregeln-footer` | `/de/trinkspiele/` | footer "App laden" (31 Dec 2026) |
| `site-de-trinkregeln-bar` | `/de/trinkspiele/` | the phone install bar, "Gratis laden" (31 Dec 2026) |
| `site-nl-drankregels` | `/nl/drankspelletjes/` | the closing box button, "Download Antics gratis" (31 Dec 2026) |
| `site-nl-drankregels-laptop` | `/nl/drankspelletjes/` | the "Zit je achter een laptop?" line (no `qr.png`: it opens `/get/`) (31 Dec 2026) |
| `site-nl-drankregels-footer` | `/nl/drankspelletjes/` | footer "Download de app" (31 Dec 2026) |
| `site-nl-drankregels-bar` | `/nl/drankspelletjes/` | the phone install bar, "Gratis downloaden" (31 Dec 2026) |
| `site-pl-tod-app` | `/pl/aplikacja-prawda-czy-wyzwanie/` | the closing box download button (28 Dec 2026) |
| `site-pl-tod-app-gen` | `/pl/aplikacja-prawda-czy-wyzwanie/` | the card player's download button |
| `site-pl-tod-app-gen-imp` | `/pl/aplikacja-prawda-czy-wyzwanie/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-pl-tod-app-bar` | `/pl/aplikacja-prawda-czy-wyzwanie/` | the phone install bar |
| `site-pl-tod-app-qr` | `/pl/aplikacja-prawda-czy-wyzwanie/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-cs-best-apps` | `/cs/nejlepsi-aplikace-na-party/` | the closing box download button (28 Dec 2026) |
| `site-cs-best-apps-pick` | `/cs/nejlepsi-aplikace-na-party/` | the download button under our pick |
| `site-cs-best-apps-bar` | `/cs/nejlepsi-aplikace-na-party/` | the phone install bar |
| `site-cs-tod-app` | `/cs/aplikace-pravda-nebo-ukol/` | the closing box download button (28 Dec 2026) |
| `site-cs-tod-app-gen` | `/cs/aplikace-pravda-nebo-ukol/` | the card player's download button |
| `site-cs-tod-app-gen-imp` | `/cs/aplikace-pravda-nebo-ukol/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-cs-tod-app-bar` | `/cs/aplikace-pravda-nebo-ukol/` | the phone install bar |
| `site-cs-tod-app-qr` | `/cs/aplikace-pravda-nebo-ukol/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-nl-best-apps` | `/nl/beste-party-apps/` | the closing box download button (28 Dec 2026) |
| `site-nl-best-apps-pick` | `/nl/beste-party-apps/` | the download button under our pick |
| `site-nl-best-apps-gen` | `/nl/beste-party-apps/` | the card player's download button |
| `site-nl-best-apps-gen-imp` | `/nl/beste-party-apps/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-nl-best-apps-bar` | `/nl/beste-party-apps/` | the phone install bar |
| `site-it-tod-app` | `/it/app-obbligo-o-verita/` | the closing box download button (28 Dec 2026) |
| `site-it-tod-app-gen` | `/it/app-obbligo-o-verita/` | the card player's download button |
| `site-it-tod-app-gen-imp` | `/it/app-obbligo-o-verita/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-it-tod-app-bar` | `/it/app-obbligo-o-verita/` | the phone install bar |
| `site-it-tod-app-qr` | `/it/app-obbligo-o-verita/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |
| `site-pt-tod-app` | `/pt/app-verdade-ou-desafio/` | the closing box download button (28 Dec 2026) |
| `site-pt-tod-app-gen` | `/pt/app-verdade-ou-desafio/` | the card player's download button |
| `site-pt-tod-app-gen-imp` | `/pt/app-verdade-ou-desafio/` | the card player's "play Imposter free" button: it opens the language's own Imposter page with this tag |
| `site-pt-tod-app-bar` | `/pt/app-verdade-ou-desafio/` | the phone install bar |
| `site-pt-tod-app-qr` | `/pt/app-verdade-ou-desafio/` | the closing box QR, laptops and tablets only (`qr.png` in the page's folder) |

## Deliberately left alone

- Every link that already carried a tag: the 19 promoter and bio redirect
  pages (`st-*`, `ig-bio`, `tt-bio`, `out-*`, `app-wall`), and `/play`'s own
  install buttons (`web-play`).
- `/play/` links from other pages stay untagged. `/play` passes any `?c=` and
  `?o=` it is given straight through to `/get`, and it overwrites the visitor's
  stored promoter offer when it sees a code, so tagging those links could wipe
  a street-team free week. A visitor who goes through `/play` already reaches
  `/get` tagged `web-play`.
- Store URLs inside JSON-LD (`index.html`, `about/index.html`) and in
  `llms.txt`: structured data and machine references should name the real store
  listing, not a redirect.
- `/get/`'s and `/r/`'s own redirect logic.
- `/support/` has no install link at all, so there was nothing to tag. Worth
  adding one later if support traffic is worth measuring.
- `challenge.html` is in `.gitignore` (an unpublished draft kept local only),
  so its direct App Store link was left as it is. If it is ever published,
  route it through `/get/?c=site-challenge`.

## Best drinking game apps (added 6 November 2026, SEO batch 3)

| Tag | Page | Which link |
| --- | --- | --- |
| `site-best-drinking` | `/best-drinking-game-apps/` | the two store buttons in the closing box |
| `site-best-drinking-qr` | `/best-drinking-game-apps/` | the closing box QR, laptops and tablets only (`/best-drinking-game-apps/qr.png`) |
| `site-best-drinking-footer` | `/best-drinking-game-apps/` | footer "Get the app" |
| `site-best-drinking-bar` | `/best-drinking-game-apps/` | the phone install bar |
| `site-best-drinking-pick` | `/best-drinking-game-apps/` | the "Get Antics free" button under "Why Antics is our pick" |

### New Year's Eve games in nine languages (28 Dec 2026)

| Tag | Page | Which link |
| --- | --- | --- |
| `site-de-silvester` | `/de/silvester-spiele/` | the closing box download button |
| `site-de-silvester-blag` | `/de/silvester-spiele/` | the link in the Blag section |
| `site-de-silvester-bar` | `/de/silvester-spiele/` | the phone install bar |
| `site-de-silvester-laptop` | `/de/silvester-spiele/` | the laptop line in the closing box |
| `site-de-silvester-gen` | `/de/silvester-spiele/` | the card player's download button |
| `site-de-silvester-gen-imp` | `/de/silvester-spiele/` | the card player's "play Imposter free" button |
| `site-es-nochevieja` | `/es/juegos-para-nochevieja/` | the closing box download button |
| `site-es-nochevieja-blag` | `/es/juegos-para-nochevieja/` | the link in the Blag section |
| `site-es-nochevieja-bar` | `/es/juegos-para-nochevieja/` | the phone install bar |
| `site-fr-nye` | `/fr/jeux-nouvel-an/` | the closing box download button |
| `site-fr-nye-blag` | `/fr/jeux-nouvel-an/` | the link in the Blag section |
| `site-fr-nye-bar` | `/fr/jeux-nouvel-an/` | the phone install bar |
| `site-fr-nye-laptop` | `/fr/jeux-nouvel-an/` | the laptop line in the closing box |
| `site-it-capodanno` | `/it/giochi-capodanno/` | the closing box download button |
| `site-it-capodanno-blag` | `/it/giochi-capodanno/` | the link in the Blag section |
| `site-it-capodanno-bar` | `/it/giochi-capodanno/` | the phone install bar |
| `site-it-capodanno-qr` | `/it/giochi-capodanno/` | the closing box QR (`qr.png` in the page folder) |
| `site-pt-ano-novo` | `/pt/brincadeiras-para-ano-novo/` | the closing box download button |
| `site-pt-ano-novo-blag` | `/pt/brincadeiras-para-ano-novo/` | the link in the Blag section |
| `site-pt-ano-novo-bar` | `/pt/brincadeiras-para-ano-novo/` | the phone install bar |
| `site-pt-ano-novo-qr` | `/pt/brincadeiras-para-ano-novo/` | the closing box QR (`qr.png` in the page folder) |
| `site-pl-sylwester` | `/pl/gry-na-sylwestra/` | the closing box download button |
| `site-pl-sylwester-blag` | `/pl/gry-na-sylwestra/` | the link in the Blag section |
| `site-pl-sylwester-bar` | `/pl/gry-na-sylwestra/` | the phone install bar |
| `site-pl-sylwester-kings` | `/pl/gry-na-sylwestra/` | the link in The Four Kings section |
| `site-pl-sylwester-laptop` | `/pl/gry-na-sylwestra/` | the laptop line in the closing box |
| `site-nl-oud-en-nieuw` | `/nl/spelletjes-oud-en-nieuw/` | the closing box download button |
| `site-nl-oud-en-nieuw-blag` | `/nl/spelletjes-oud-en-nieuw/` | the link in the Blag section |
| `site-nl-oud-en-nieuw-bar` | `/nl/spelletjes-oud-en-nieuw/` | the phone install bar |
| `site-sv-nye` | `/sv/nyarslekar/` | the closing box download button |
| `site-sv-nye-blag` | `/sv/nyarslekar/` | the link in the Blag section |
| `site-sv-nye-bar` | `/sv/nyarslekar/` | the phone install bar |
| `site-cs-silvestr` | `/cs/hry-na-silvestra/` | the closing box download button |
| `site-cs-silvestr-blag` | `/cs/hry-na-silvestra/` | the link in the Blag section |
| `site-cs-silvestr-bar` | `/cs/hry-na-silvestra/` | the phone install bar |
| `site-cs-silvestr-qr` | `/cs/hry-na-silvestra/` | the closing box QR (`qr.png` in the page folder) |

### Forfeits for a season or a bet (29 Dec 2026)

None of these pages has a `qr.png`: the laptop line opens `/get/`, which shows the QR code.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-fantasy-forfeits` | `/fantasy-football-forfeits/` | the closing box download button |
| `site-fantasy-forfeits-gen` | `/fantasy-football-forfeits/` | the forfeit picker's download button |
| `site-fantasy-forfeits-laptop` | `/fantasy-football-forfeits/` | the laptop line in the closing box |
| `site-fantasy-forfeits-bar` | `/fantasy-football-forfeits/` | the phone install bar |
| `site-losing-a-bet` | `/forfeits-for-losing-a-bet/` | the closing box download button |
| `site-losing-a-bet-gen` | `/forfeits-for-losing-a-bet/` | the forfeit picker's download button |
| `site-losing-a-bet-laptop` | `/forfeits-for-losing-a-bet/` | the laptop line in the closing box |
| `site-losing-a-bet-bar` | `/forfeits-for-losing-a-bet/` | the phone install bar |
| `site-de-strafen` | `/de/strafen-fuer-verlierer/` | the closing box download button |
| `site-de-strafen-gen` | `/de/strafen-fuer-verlierer/` | the forfeit picker's download button |
| `site-de-strafen-laptop` | `/de/strafen-fuer-verlierer/` | the laptop line in the closing box |
| `site-de-strafen-bar` | `/de/strafen-fuer-verlierer/` | the phone install bar |
| `site-pl-fanty` | `/pl/smieszne-kary-dla-przegranego/` | the closing box download button (no footer Get link, so no `-footer` tag) (30 Dec 2026) |
| `site-pl-fanty-laptop` | `/pl/smieszne-kary-dla-przegranego/` | the "Jesteś przy komputerze?" line (30 Dec 2026) |
| `site-pl-fanty-bar` | `/pl/smieszne-kary-dla-przegranego/` | the phone install bar (30 Dec 2026) |
| `site-sv-straff` | `/sv/roliga-straff-till-forloraren/` | the closing box button, "Ladda ner Antics gratis" (30 Dec 2026) |
| `site-sv-straff-laptop` | `/sv/roliga-straff-till-forloraren/` | the "Sitter du vid datorn?" line (30 Dec 2026) |
| `site-sv-straff-footer` | `/sv/roliga-straff-till-forloraren/` | footer "Ladda ner appen" (30 Dec 2026) |
| `site-sv-straff-bar` | `/sv/roliga-straff-till-forloraren/` | the phone install bar, "Ladda ner gratis" (30 Dec 2026) |

### Games to play on a video call (29 Dec 2026)

None of these pages has a `qr.png`: the laptop line opens `/get/`, which shows the QR code.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-videocall` | `/games-to-play-on-video-call/` | the two store buttons in the closing box |
| `site-videocall-laptop` | `/games-to-play-on-video-call/` | the "On a laptop?" line |
| `site-videocall-footer` | `/games-to-play-on-video-call/` | footer "Get the app" |
| `site-videocall-bar` | `/games-to-play-on-video-call/` | the phone install bar |
| `site-videocall-es` | `/es/juegos-por-videollamada/` | the closing box button, "Descarga Antics gratis" |
| `site-videocall-es-laptop` | `/es/juegos-por-videollamada/` | the "¿Estás en la computadora?" line |
| `site-videocall-es-footer` | `/es/juegos-por-videollamada/` | footer "Descarga la app" |
| `site-videocall-es-bar` | `/es/juegos-por-videollamada/` | the phone install bar |
| `site-videocall-pt` | `/pt/jogos-para-videochamada/` | the closing box button, "Baixe o Antics grátis" (no footer Get link, so no `-footer` tag) |
| `site-videocall-pt-laptop` | `/pt/jogos-para-videochamada/` | the "Está no computador?" line |
| `site-videocall-pt-bar` | `/pt/jogos-para-videochamada/` | the phone install bar |
| `site-videocall-de` | `/de/spiele-ueber-videocall/` | the closing box button, "Antics gratis laden" (30 Dec 2026) |
| `site-videocall-de-laptop` | `/de/spiele-ueber-videocall/` | the "Am Laptop?" line (30 Dec 2026) |
| `site-videocall-de-footer` | `/de/spiele-ueber-videocall/` | footer "App laden" (30 Dec 2026) |
| `site-videocall-de-bar` | `/de/spiele-ueber-videocall/` | the phone install bar (30 Dec 2026) |
| `site-videocall-fr` | `/fr/jeux-a-faire-en-appel-video/` | the closing box button, "Télécharge Antics gratuitement" (30 Dec 2026) |
| `site-videocall-fr-laptop` | `/fr/jeux-a-faire-en-appel-video/` | the "Sur ordinateur ?" line (30 Dec 2026) |
| `site-videocall-fr-footer` | `/fr/jeux-a-faire-en-appel-video/` | footer "Télécharger l’appli" (30 Dec 2026) |
| `site-videocall-fr-bar` | `/fr/jeux-a-faire-en-appel-video/` | the phone install bar (30 Dec 2026) |
| `site-videocall-it` | `/it/giochi-da-fare-in-videochiamata/` | the closing box button, "Scarica Antics gratis" (30 Dec 2026) |
| `site-videocall-it-laptop` | `/it/giochi-da-fare-in-videochiamata/` | the "Sei al computer?" line (30 Dec 2026) |
| `site-videocall-it-footer` | `/it/giochi-da-fare-in-videochiamata/` | footer "Scarica l'app" (30 Dec 2026) |
| `site-videocall-it-bar` | `/it/giochi-da-fare-in-videochiamata/` | the phone install bar (30 Dec 2026) |
| `site-videocall-nl` | `/nl/spelletjes-tijdens-videobellen/` | the closing box button, "Download Antics gratis" (30 Dec 2026) |
| `site-videocall-nl-laptop` | `/nl/spelletjes-tijdens-videobellen/` | the "Zit je achter een laptop?" line (30 Dec 2026) |
| `site-videocall-nl-footer` | `/nl/spelletjes-tijdens-videobellen/` | footer "Download de app" (30 Dec 2026) |
| `site-videocall-nl-bar` | `/nl/spelletjes-tijdens-videobellen/` | the phone install bar (30 Dec 2026) |
| `site-videocall-cs` | `/cs/hry-pres-videohovor/` | the closing box button, "Stáhni si Antics zdarma" (30 Dec 2026) |
| `site-videocall-cs-laptop` | `/cs/hry-pres-videohovor/` | the "Jsi u počítače?" line (30 Dec 2026) |
| `site-videocall-cs-footer` | `/cs/hry-pres-videohovor/` | footer "Stáhnout aplikaci" (30 Dec 2026) |
| `site-videocall-cs-bar` | `/cs/hry-pres-videohovor/` | the phone install bar (30 Dec 2026) |
| `site-videocall-pl` | `/pl/gry-przez-wideorozmowe/` | the closing box button, "Pobierz Antics za darmo" (30 Dec 2026) |
| `site-videocall-pl-laptop` | `/pl/gry-przez-wideorozmowe/` | the "Jesteś przy komputerze?" line (30 Dec 2026) |
| `site-videocall-pl-footer` | `/pl/gry-przez-wideorozmowe/` | footer "Pobierz aplikację" (30 Dec 2026) |
| `site-videocall-pl-bar` | `/pl/gry-przez-wideorozmowe/` | the phone install bar, "Pobierz za darmo" (30 Dec 2026) |
| `site-videocall-sv` | `/sv/lekar-over-videosamtal/` | the closing box button, "Ladda ner Antics gratis" (30 Dec 2026) |
| `site-videocall-sv-laptop` | `/sv/lekar-over-videosamtal/` | the "Sitter du vid datorn?" line (30 Dec 2026) |
| `site-videocall-sv-footer` | `/sv/lekar-over-videosamtal/` | footer "Ladda ner appen" (30 Dec 2026) |
| `site-videocall-sv-bar` | `/sv/lekar-over-videosamtal/` | the phone install bar, "Ladda ner gratis" (30 Dec 2026) |

### Games for a sober night in (29 Dec 2026)

None of these pages has a `qr.png`: the laptop line opens `/get/`, which shows the QR code.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-dryjan` | `/dry-january-games/` | the closing box button, "Get Antics free" |
| `site-dryjan-laptop` | `/dry-january-games/` | the "On a laptop?" line |
| `site-dryjan-footer` | `/dry-january-games/` | footer "Get the app" |
| `site-dryjan-bar` | `/dry-january-games/` | the phone install bar, "Get Antics free" |
| `site-dryjan-es` | `/es/juegos-sin-alcohol/` | the closing box button, "Descarga Antics gratis" (30 Dec 2026) |
| `site-dryjan-es-laptop` | `/es/juegos-sin-alcohol/` | the "¿Estás en la computadora?" line (30 Dec 2026) |
| `site-dryjan-es-footer` | `/es/juegos-sin-alcohol/` | footer "Descarga la app" (30 Dec 2026) |
| `site-dryjan-es-bar` | `/es/juegos-sin-alcohol/` | the phone install bar, "Descargar gratis" (30 Dec 2026) |
| `site-dryjan-de` | `/de/partyspiele-ohne-alkohol/` | the closing box button, "Antics gratis laden" (30 Dec 2026) |
| `site-dryjan-de-laptop` | `/de/partyspiele-ohne-alkohol/` | the "Am Laptop?" line (30 Dec 2026) |
| `site-dryjan-de-footer` | `/de/partyspiele-ohne-alkohol/` | footer "App laden" (30 Dec 2026) |
| `site-dryjan-de-bar` | `/de/partyspiele-ohne-alkohol/` | the phone install bar, "Gratis laden" (30 Dec 2026) |
| `site-dryjan-fr` | `/fr/jeux-de-soiree-sans-alcool/` | the closing box button, "Télécharge Antics gratuitement" (30 Dec 2026) |
| `site-dryjan-fr-laptop` | `/fr/jeux-de-soiree-sans-alcool/` | the "Sur ordinateur ?" line (30 Dec 2026) |
| `site-dryjan-fr-footer` | `/fr/jeux-de-soiree-sans-alcool/` | footer "Télécharger l’appli" (30 Dec 2026) |
| `site-dryjan-fr-bar` | `/fr/jeux-de-soiree-sans-alcool/` | the phone install bar, "Télécharger" (30 Dec 2026) |
| `site-dryjan-nl` | `/nl/spelletjes-zonder-alcohol/` | the closing box button, "Download Antics gratis" (30 Dec 2026) |
| `site-dryjan-nl-laptop` | `/nl/spelletjes-zonder-alcohol/` | the "Zit je achter een laptop?" line (30 Dec 2026) |
| `site-dryjan-nl-footer` | `/nl/spelletjes-zonder-alcohol/` | footer "Download de app" (30 Dec 2026) |
| `site-dryjan-nl-bar` | `/nl/spelletjes-zonder-alcohol/` | the phone install bar, "Gratis downloaden" (30 Dec 2026) |
| `site-dryjan-pl` | `/pl/gry-na-impreze-bez-alkoholu/` | the closing box button, "Pobierz Antics za darmo" (30 Dec 2026) |
| `site-dryjan-pl-laptop` | `/pl/gry-na-impreze-bez-alkoholu/` | the "Jesteś przy komputerze?" line (30 Dec 2026) |
| `site-dryjan-pl-footer` | `/pl/gry-na-impreze-bez-alkoholu/` | footer "Pobierz aplikację" (30 Dec 2026) |
| `site-dryjan-pl-bar` | `/pl/gry-na-impreze-bez-alkoholu/` | the phone install bar, "Pobierz za darmo" (30 Dec 2026) |
| `site-dryjan-cs` | `/cs/hry-bez-alkoholu/` | the closing box button, "Stáhni si Antics zdarma" (30 Dec 2026) |
| `site-dryjan-cs-laptop` | `/cs/hry-bez-alkoholu/` | the "Jsi u počítače?" line (30 Dec 2026) |
| `site-dryjan-cs-footer` | `/cs/hry-bez-alkoholu/` | footer "Stáhnout aplikaci" (30 Dec 2026) |
| `site-dryjan-cs-bar` | `/cs/hry-bez-alkoholu/` | the phone install bar, "Stáhnout zdarma" (30 Dec 2026) |
| `site-dryjan-sv` | `/sv/festlekar-utan-alkohol/` | the closing box button, "Ladda ner Antics gratis" (30 Dec 2026) |
| `site-dryjan-sv-laptop` | `/sv/festlekar-utan-alkohol/` | the "Sitter du vid datorn?" line (30 Dec 2026) |
| `site-dryjan-sv-footer` | `/sv/festlekar-utan-alkohol/` | footer "Ladda ner appen" (30 Dec 2026) |
| `site-dryjan-sv-bar` | `/sv/festlekar-utan-alkohol/` | the phone install bar, "Ladda ner gratis" (30 Dec 2026) |
| `site-dryjan-it` | `/it/giochi-senza-alcol/` | the closing box button, "Scarica Antics gratis" (30 Dec 2026) |
| `site-dryjan-it-laptop` | `/it/giochi-senza-alcol/` | the "Sei al computer?" line (30 Dec 2026) |
| `site-dryjan-it-footer` | `/it/giochi-senza-alcol/` | footer "Scarica l'app" (30 Dec 2026) |
| `site-dryjan-it-bar` | `/it/giochi-senza-alcol/` | the phone install bar, "Scarica gratis" (30 Dec 2026) |
| `site-dryjan-pt` | `/pt/brincadeiras-para-festa-sem-alcool/` | the closing box button, "Baixe o Antics grátis" (30 Dec 2026) |
| `site-dryjan-pt-laptop` | `/pt/brincadeiras-para-festa-sem-alcool/` | the "Está no computador?" line (30 Dec 2026) |
| `site-dryjan-pt-footer` | `/pt/brincadeiras-para-festa-sem-alcool/` | footer "Baixe o app" (30 Dec 2026) |
| `site-dryjan-pt-bar` | `/pt/brincadeiras-para-festa-sem-alcool/` | the phone install bar, "Baixar grátis" (30 Dec 2026) |

### Valentine's and Galentine's games (29 Dec 2026)

None of these pages has a `qr.png`: the laptop line opens `/get/`, which shows the QR code. They are nine separate pages, not translations of each other (different games, and the English one is about Galentine's Day), so they carry no hreflang.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-galentines` | `/galentines-day-games/` | the closing box button, "Get Antics free" |
| `site-galentines-laptop` | `/galentines-day-games/` | the "On a laptop?" line |
| `site-galentines-footer` | `/galentines-day-games/` | footer "Get the app" |
| `site-galentines-bar` | `/galentines-day-games/` | the phone install bar, "Get Antics free" |
| `site-sanvalentin-es` | `/es/juegos-para-san-valentin/` | the closing box button, "Descarga Antics gratis" |
| `site-sanvalentin-es-laptop` | `/es/juegos-para-san-valentin/` | the "¿Estás en la computadora?" line |
| `site-sanvalentin-es-footer` | `/es/juegos-para-san-valentin/` | footer "Descarga la app" |
| `site-sanvalentin-es-bar` | `/es/juegos-para-san-valentin/` | the phone install bar |
| `site-saintvalentin-fr` | `/fr/jeux-saint-valentin/` | the closing box button, "Télécharge Antics gratuitement" |
| `site-saintvalentin-fr-laptop` | `/fr/jeux-saint-valentin/` | the "Sur ordinateur ?" line |
| `site-saintvalentin-fr-footer` | `/fr/jeux-saint-valentin/` | footer "Télécharger l’appli" |
| `site-saintvalentin-fr-bar` | `/fr/jeux-saint-valentin/` | the phone install bar |
| `site-sanvalentino-it` | `/it/giochi-san-valentino/` | the closing box button, "Scarica Antics gratis" (30 Dec 2026) |
| `site-sanvalentino-it-laptop` | `/it/giochi-san-valentino/` | the "Sei al computer?" line (30 Dec 2026) |
| `site-sanvalentino-it-footer` | `/it/giochi-san-valentino/` | footer "Scarica l'app" (30 Dec 2026) |
| `site-sanvalentino-it-bar` | `/it/giochi-san-valentino/` | the phone install bar, "Scarica gratis" (30 Dec 2026) |
| `site-valentin-de` | `/de/valentinstag-spiele/` | the closing box button, "Antics gratis laden" (31 Dec 2026) |
| `site-valentin-de-laptop` | `/de/valentinstag-spiele/` | the "Am Laptop?" line (31 Dec 2026) |
| `site-valentin-de-footer` | `/de/valentinstag-spiele/` | footer "App laden" (31 Dec 2026) |
| `site-valentin-de-bar` | `/de/valentinstag-spiele/` | the phone install bar, "Gratis laden" (31 Dec 2026) |
| `site-walentynki-pl` | `/pl/gry-na-walentynki/` | the closing box button, "Pobierz Antics za darmo" (31 Dec 2026) |
| `site-walentynki-pl-laptop` | `/pl/gry-na-walentynki/` | the "Jesteś przy komputerze?" line (31 Dec 2026) |
| `site-walentynki-pl-footer` | `/pl/gry-na-walentynki/` | footer "Pobierz aplikację" (31 Dec 2026) |
| `site-walentynki-pl-bar` | `/pl/gry-na-walentynki/` | the phone install bar, "Pobierz za darmo" (31 Dec 2026) |
| `site-valentyn-cs` | `/cs/hry-na-valentyna/` | the closing box button, "Stáhni si Antics zdarma" (31 Dec 2026) |
| `site-valentyn-cs-laptop` | `/cs/hry-na-valentyna/` | the "Jsi u počítače?" line (31 Dec 2026) |
| `site-valentyn-cs-footer` | `/cs/hry-na-valentyna/` | footer "Stáhnout aplikaci" (31 Dec 2026) |
| `site-valentyn-cs-bar` | `/cs/hry-na-valentyna/` | the phone install bar, "Stáhnout zdarma" (31 Dec 2026) |
| `site-valentijn-nl` | `/nl/valentijnsdag-spelletjes/` | the closing box button, "Download Antics gratis" (31 Dec 2026) |
| `site-valentijn-nl-laptop` | `/nl/valentijnsdag-spelletjes/` | the "Zit je achter een laptop?" line (31 Dec 2026) |
| `site-valentijn-nl-footer` | `/nl/valentijnsdag-spelletjes/` | footer "Download de app" (31 Dec 2026) |
| `site-valentijn-nl-bar` | `/nl/valentijnsdag-spelletjes/` | the phone install bar, "Gratis downloaden" (31 Dec 2026) |
| `site-valentin-sv` | `/sv/alla-hjartans-dag-lekar/` | the closing box button, "Ladda ner Antics gratis" (31 Dec 2026) |
| `site-valentin-sv-laptop` | `/sv/alla-hjartans-dag-lekar/` | the "Sitter du vid datorn?" line (31 Dec 2026) |
| `site-valentin-sv-footer` | `/sv/alla-hjartans-dag-lekar/` | footer "Ladda ner appen" (31 Dec 2026) |
| `site-valentin-sv-bar` | `/sv/alla-hjartans-dag-lekar/` | the phone install bar, "Ladda ner gratis" (31 Dec 2026) |

### Birthday games for adults (31 Dec 2026)

None of these pages has a `qr.png`: the laptop line opens `/get/`, which shows the QR code. They are nine separate pages, with no hreflang: each has its own games. They are not joined to `/birthday-party-games-for-adults/` either: that page deals cards from four Antics games, while these explain the rules of 11 to 13 games, most of them about the birthday person and playable without Antics.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-geburtstag-de` | `/de/geburtstagsspiele-fuer-erwachsene/` | the closing box button, "Antics gratis laden" (31 Dec 2026) |
| `site-geburtstag-de-laptop` | `/de/geburtstagsspiele-fuer-erwachsene/` | the "Am Laptop?" line (31 Dec 2026) |
| `site-geburtstag-de-footer` | `/de/geburtstagsspiele-fuer-erwachsene/` | footer "App laden" (31 Dec 2026) |
| `site-geburtstag-de-bar` | `/de/geburtstagsspiele-fuer-erwachsene/` | the phone install bar, "Gratis laden" (31 Dec 2026) |
| `site-urodziny-pl` | `/pl/zabawy-na-urodziny-dla-doroslych/` | the closing box button, "Pobierz Antics za darmo" (31 Dec 2026) |
| `site-urodziny-pl-laptop` | `/pl/zabawy-na-urodziny-dla-doroslych/` | the "Jesteś przy komputerze?" line (31 Dec 2026) |
| `site-urodziny-pl-footer` | `/pl/zabawy-na-urodziny-dla-doroslych/` | footer "Pobierz aplikację" (31 Dec 2026) |
| `site-urodziny-pl-bar` | `/pl/zabawy-na-urodziny-dla-doroslych/` | the phone install bar, "Pobierz za darmo" (31 Dec 2026) |
| `site-narozeniny-cs` | `/cs/hry-na-narozeniny-pro-dospele/` | the closing box button, "Stáhni si Antics zdarma" (31 Dec 2026) |
| `site-narozeniny-cs-laptop` | `/cs/hry-na-narozeniny-pro-dospele/` | the "Jsi u počítače?" line (31 Dec 2026) |
| `site-narozeniny-cs-footer` | `/cs/hry-na-narozeniny-pro-dospele/` | footer "Stáhnout aplikaci" (31 Dec 2026) |
| `site-narozeniny-cs-bar` | `/cs/hry-na-narozeniny-pro-dospele/` | the phone install bar, "Stáhnout zdarma" (31 Dec 2026) |
| `site-cumple-es` | `/es/juegos-para-cumpleanos-de-adultos/` | the closing box button, "Descarga Antics gratis" (31 Dec 2026) |
| `site-cumple-es-laptop` | `/es/juegos-para-cumpleanos-de-adultos/` | the "¿Estás en la computadora?" line (31 Dec 2026) |
| `site-cumple-es-footer` | `/es/juegos-para-cumpleanos-de-adultos/` | footer "Descarga la app" (31 Dec 2026) |
| `site-cumple-es-bar` | `/es/juegos-para-cumpleanos-de-adultos/` | the phone install bar, "Descargar gratis" (31 Dec 2026) |
| `site-anniversaire-fr` | `/fr/jeux-anniversaire-adulte/` | the closing box button, "Télécharge Antics gratuitement" (31 Dec 2026) |
| `site-anniversaire-fr-laptop` | `/fr/jeux-anniversaire-adulte/` | the "Sur ordinateur ?" line (31 Dec 2026) |
| `site-anniversaire-fr-footer` | `/fr/jeux-anniversaire-adulte/` | footer "Télécharger l’appli" (31 Dec 2026) |
| `site-anniversaire-fr-bar` | `/fr/jeux-anniversaire-adulte/` | the phone install bar, "Télécharger" (31 Dec 2026) |
| `site-compleanno-it` | `/it/giochi-compleanno-adulti/` | the closing box button, "Scarica Antics gratis" (31 Dec 2026) |
| `site-compleanno-it-laptop` | `/it/giochi-compleanno-adulti/` | the "Sei al computer?" line (31 Dec 2026) |
| `site-compleanno-it-footer` | `/it/giochi-compleanno-adulti/` | footer "Scarica l'app" (31 Dec 2026) |
| `site-compleanno-it-bar` | `/it/giochi-compleanno-adulti/` | the phone install bar, "Scarica gratis" (31 Dec 2026) |
| `site-verjaardag-nl` | `/nl/spelletjes-verjaardag-volwassenen/` | the closing box button, "Download Antics gratis" (31 Dec 2026) |
| `site-verjaardag-nl-laptop` | `/nl/spelletjes-verjaardag-volwassenen/` | the "Zit je achter een laptop?" line (31 Dec 2026) |
| `site-verjaardag-nl-footer` | `/nl/spelletjes-verjaardag-volwassenen/` | footer "Download de app" (31 Dec 2026) |
| `site-verjaardag-nl-bar` | `/nl/spelletjes-verjaardag-volwassenen/` | the phone install bar, "Gratis downloaden" (31 Dec 2026) |
| `site-aniversario-pt` | `/pt/brincadeiras-para-aniversario-de-adulto/` | the closing box button, "Baixe o Antics grátis" (31 Dec 2026) |
| `site-aniversario-pt-laptop` | `/pt/brincadeiras-para-aniversario-de-adulto/` | the "Está no computador?" line (31 Dec 2026) |
| `site-aniversario-pt-footer` | `/pt/brincadeiras-para-aniversario-de-adulto/` | footer "Baixe o app" (31 Dec 2026) |
| `site-aniversario-pt-bar` | `/pt/brincadeiras-para-aniversario-de-adulto/` | the phone install bar, "Baixar grátis" (31 Dec 2026) |
| `site-fodelsedag-sv` | `/sv/fodelsedagslekar-vuxna/` | the closing box button, "Ladda ner Antics gratis" (31 Dec 2026) |
| `site-fodelsedag-sv-laptop` | `/sv/fodelsedagslekar-vuxna/` | the "Sitter du vid datorn?" line (31 Dec 2026) |
| `site-fodelsedag-sv-footer` | `/sv/fodelsedagslekar-vuxna/` | footer "Ladda ner appen" (31 Dec 2026) |
| `site-fodelsedag-sv-bar` | `/sv/fodelsedagslekar-vuxna/` | the phone install bar, "Ladda ner gratis" (31 Dec 2026) |

### French, Polish, Romanian and Danish additions (31 Dec 2026)

`/pl/kings-cup-zasady/` joins the Kings Cup hreflang set (en, es, de, fr, cs). `/ro/joc-impostor/` and `/da/imposter-spil/` join the `/imposter-game/` set; they are tests, and the app has neither language. `/fr/jeux-de-soiree-sans-materiel/` has no hreflang: its games are its own.

`/no/imposter-spill/` (Norwegian Bokmål) and `/sk/impostor-hra/` (Slovak) join the same `/imposter-game/` set on the same terms: tests, and the app has neither language.

`/el/paixnidi-imposter/` (Greek) joins it too, on the same terms.

| Tag | Page | Which link |
| --- | --- | --- |
| `site-fr-materiel` | `/fr/jeux-de-soiree-sans-materiel/` | the closing box button, "Télécharge Antics gratuitement" (31 Dec 2026) |
| `site-fr-materiel-laptop` | `/fr/jeux-de-soiree-sans-materiel/` | the "Sur ordinateur ?" line (31 Dec 2026) |
| `site-fr-materiel-footer` | `/fr/jeux-de-soiree-sans-materiel/` | footer "Télécharger l’appli" (31 Dec 2026) |
| `site-fr-materiel-bar` | `/fr/jeux-de-soiree-sans-materiel/` | the phone install bar (31 Dec 2026) |
| `site-pl-kings` | `/pl/kings-cup-zasady/` | the closing box button, "Pobierz Antics za darmo" (31 Dec 2026) |
| `site-pl-kings-end` | `/pl/kings-cup-zasady/` | the download button when the card dealer runs out (31 Dec 2026) |
| `site-pl-kings-laptop` | `/pl/kings-cup-zasady/` | the "Jesteś przy komputerze?" line (31 Dec 2026) |
| `site-pl-kings-footer` | `/pl/kings-cup-zasady/` | footer "Pobierz aplikację" (31 Dec 2026) |
| `site-pl-kings-bar` | `/pl/kings-cup-zasady/` | the phone install bar, "Pobierz za darmo" (31 Dec 2026) |
| `lang-ro` | `/ro/joc-impostor/` | every download link: the button after three rounds, its QR (`qr.png`) and the phone install bar (31 Dec 2026) |
| `lang-da` | `/da/imposter-spil/` | every download link: the button after three rounds, the closing box, both QRs (`qr.png`) and the phone install bar (31 Dec 2026) |
| `lang-no` | `/no/imposter-spill/` | every download link: the button after three rounds, the closing box, both QRs (`qr.png`) and the phone install bar (31 Dec 2026) |
| `lang-sk` | `/sk/impostor-hra/` | every download link: the button after three rounds, the closing box, both QRs (`qr.png`) and the phone install bar (31 Dec 2026) |
| `lang-el` | `/el/paixnidi-imposter/` | every download link: the button after three rounds, the closing box, both QRs (`qr.png`) and the phone install bar (31 Dec 2026) |

### Pub quiz answer slips (23 Dec 2026)

`/quiz/?h=<host>` files one `get_visit` row with code `quiz-<host>` (offer `none`), then opens `/imposter-game/?c=quiz-<host>`. Host slugs: lowercase letters, digits and hyphens, 27 characters at most.
