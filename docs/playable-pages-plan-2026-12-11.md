# Playable pages: 100 search targets, ranked (11 Dec 2026)

Branch `feat/playable-pages-1211`, local only. Nothing here is pushed or
submitted to Google; a site push needs Guy's yes naming it.

## What a playable page is

One page per real search. Each page is the `/christmas-truth-or-dare/` layout:
the `/js/generator.js` card dealer at the top (draw a card, no download), every
card written out underneath (20 to 40), a short how to play, two sections
written for that search only, an FAQ, one "Get Antics free" link tagged
`?c=seo-<tag>`, a sitemap line and at least one link in from a hand-written hub.

Built by `.tools/playable-pages/build.mjs` from `.tools/playable-pages/pages.mjs`.
How to add page 13 onward is at the end.

## The card rule (enforced by the build, not by memory)

A page may only deal a card that is one of:

- free in the app (`src/monetization/freeTier.ts` FREE_CARDS),
- a Christmas window card (`src/data/seasonal.ts`), free to every player from
  1 Dec to 1 Jan and already published on the site's Christmas lists,
- already published, word for word, on an English page of this site that the
  generator did not write (so a generated page can never vouch for itself),
- or a card from the site's own clean pool, `js/questions-clean.js`.

Retired and Halloween window cards are refused outright. This is the rule the
existing pages follow (`js/questions.js` header: "Sourced from the
already-public guide pages"; `/christmas-truth-or-dare/` deals the ruled
Christmas cards). No card was written or reworded for these pages.

Consequence worth knowing: because every card must already be public, most
cards on a new page also appear somewhere else on the site (usually a section
of the parent question page). What makes each page unique is the selection,
the framing sections and the FAQ, and no card is used on two generated pages
(the build refuses a repeat). The two work pages are the most original: most
of their cards were only ever in the widget's JavaScript, never in page HTML.
Opening up more premium cards for future pages would be Guy's ruling, by number.

## How the ranking works (and what it is not)

There is no keyword tool here, so search volumes below are ESTIMATES, given as
bands (High / Medium / Low), from the shape of the query and what ranks, not
from data. The web search used for sanity checks is US-only, so UK-only
phrasing ("pres", "uni", "hen do") is under-represented in what it shows.

Rank order: (1) New Year's Eve first, because 31 Dec is three weeks away and a
page needs to be crawled before the night; (2) intent to play now (a person
who wants cards to read out tonight, which a playable page answers better than
a listicle); (3) weak current results (the searches of 11 Dec showed generic
mega-lists from Bustle, AOL, Jotform and similar ranking for specific
occasion queries, with no dedicated NYE lists for Never Have I Ever, Most
Likely To or Truth or Dare); (4) fit with an Antics game whose public cards can
fill 20 to 40 slots without repeats.

Skipped on purpose: anything for children or families, anything that needs
new "drinking game" wording (the kept drinking cluster is untouched), and
anything an existing page already targets (listed at the end with the page
that covers it).

## The ranked list

Built = on this branch. Next = buildable now with public cards. Cards = needs
more public cards first (Guy's ruling by number). Widget = needs a small
generator.js addition (a game key it does not deal yet).

| # | Search target (estimated volume) | Page | Game | Status | Why here |
|---|---|---|---|---|---|
| 1 | new year's eve never have i ever (Medium, seasonal spike) | /new-years-eve-never-have-i-ever/ | NHIE | Built | NYE; no dedicated list ranks, generic lists do; play-now intent |
| 2 | new year's eve would you rather (Medium, seasonal) | /new-years-eve-would-you-rather/ | WYR | Built | NYE; results are mostly kids' printables, adult intent unserved |
| 3 | new year's eve most likely to questions (Low to Medium, seasonal) | /new-years-eve-most-likely-to/ | MLT | Built | NYE; search found no NYE-specific list at all |
| 4 | new year's eve truth or dare (Medium, seasonal) | /new-years-eve-truth-or-dare/ | ToD | Built | NYE; top results are clean kids' dares or truth-or-drink |
| 5 | would you rather questions for work (High, year round) | /would-you-rather-questions-for-work/ | WYR clean | Built | Strong steady demand; no work section on the WYR page; clean pool fits |
| 6 | most likely to questions for work / coworkers (Medium) | /most-likely-to-questions-for-work/ | MLT clean | Built | Office party season; results are team-building blogs, not playable |
| 7 | never have i ever questions for couples (High) | /never-have-i-ever-questions-for-couples/ | NHIE | Built | Big evergreen query; strong dating cards; two-player play |
| 8 | would you rather questions for couples (High) | /would-you-rather-questions-for-couples/ | WYR | Built | Big evergreen; date night in over the holidays |
| 9 | most likely to questions for couples (Medium) | /most-likely-to-questions-for-couples/ | MLT | Built | Theknot-style lists rank; a playable version is rare |
| 10 | never have i ever questions for uni / college students (Medium UK, High US as "college") | /never-have-i-ever-questions-for-uni/ | NHIE | Built | January term start, flat parties; uni cards plus everyday ones |
| 11 | truth questions to ask your friends (High) | /truth-questions/ | Truths | Built | Truths-only intent is real (sofa, car, dinner) and distinct from ToD |
| 12 | party dares / good dares for adults (High) | /party-dares/ | Dares | Built | Dares-only intent; no-props dares are what people want at a party |
| 13 | new year's eve games for couples (Medium, seasonal) | /new-years-eve-games-for-two/ | WYR + Name 3 | Next | Search shows couple intent served by board-game lists; mostly copy, cards limited |
| 14 | new year's eve games for small groups (Medium, seasonal) | /new-years-eve-games-small-group/ | Imposter + decks | Next | Overlaps the NYE hub; build only as a 3 to 5 player angle |
| 15 | truth or dare for couples (High) | /truth-or-dare-for-couples/ | ToD | Cards | ToD page has a couples truths section; couple-safe dares are few |
| 16 | never have i ever questions for girls night (Medium) | /never-have-i-ever-girls-night/ | NHIE | Cards | /girls-night-games/ is games, not NHIE; dating cards mostly used on page 7 |
| 17 | valentine's day games for couples (High, Feb spike) | /valentines-day-games-for-couples/ | WYR/NHIE | Cards | Build by 20 Jan to be crawled in time; needs fresh dating cards |
| 18 | games for 6 people (Medium) | /games-for-6-people/ | Imposter room | Next | Imposter rooms take 3 to 12; number queries have thin results |
| 19 | games to play on a video call with friends (Medium) | /video-call-games-with-friends/ | Imposter room | Next | Rooms work over any call; /imposter-online-with-friends/ is Imposter-only |
| 20 | 5 second rule questions (High) | /5-second-rule-questions/ | Name 3 | Widget | Name 3 is the five-second game; generator.js has no n3 key yet |
| 21 | would you rather questions for friends (High) | /would-you-rather-questions-for-friends/ | WYR | Cards | Close to the main WYR page; needs a distinct card set |
| 22 | would you rather questions for uni (Low) | /would-you-rather-questions-for-uni/ | WYR | Cards | Section exists on WYR page; few uni WYR cards |
| 23 | most likely to questions for uni (Low to Medium) | /most-likely-to-questions-for-uni/ | MLT | Cards | Section exists on MLT page |
| 24 | truth or dare for uni students (Low to Medium) | /truth-or-dare-for-uni/ | ToD | Cards | Section exists on ToD page |
| 25 | house party games for adults (High) | /house-party-games/ | Imposter + decks | Next | Distinct from /party-games/ (app hub); host intent |
| 26 | birthday party games for adults (High) | /birthday-party-games-for-adults/ | Imposter + MLT | Next | Evergreen; no birthday page on site |
| 27 | dinner party games for adults (Medium) | /dinner-party-games/ | WYR + Name 3 | Next | No-materials results rank; table play fits |
| 28 | games for 5 people (Medium) | /games-for-5-people/ | Imposter room | Next | Same template as #18 |
| 29 | games for 8 people (Low to Medium) | /games-for-8-people/ | Imposter room | Next | Same template as #18 |
| 30 | games for large groups of adults (Medium) | /games-for-large-groups/ | Imposter rooms per table | Next | One room per 12; the office page's table trick |
| 31 | zoom party games for adults (Medium) | /zoom-party-games/ | Imposter room | Next | Merge with #19 if they cannibalise |
| 32 | team building games for work (High) | /team-building-games/ | Imposter + clean decks | Next | Big query; competitive; clean only |
| 33 | never have i ever questions for work (Medium) | /never-have-i-ever-questions-for-work/ | NHIE clean | Next | Clean pool; but the office page says skip confession games at work: needs a consistent angle |
| 34 | truth or dare questions over text (Medium) | /truth-or-dare-over-text/ | ToD | Next | Copy button already shares a card to the chat |
| 35 | never have i ever over text (Low to Medium) | /never-have-i-ever-over-text/ | NHIE | Cards | As #34 |
| 36 | would you rather questions for a first date (Medium) | /first-date-would-you-rather/ | WYR | Cards | Dating cards largely used on #8 |
| 37 | questions to ask your boyfriend (High, competitive) | /questions-to-ask-your-boyfriend/ | Truths | Cards | Needs couple-specific truths |
| 38 | questions to ask your girlfriend (High, competitive) | /questions-to-ask-your-girlfriend/ | Truths | Cards | As #37 |
| 39 | juicy questions to ask friends (Medium) | /juicy-questions/ | Truths | Cards | Truths largely used on #11 and #4 |
| 40 | awkward questions to ask friends (Low to Medium) | /awkward-questions/ | Truths | Cards | As #39 |
| 41 | funny dares (High) | /funny-dares/ | Dares | Cards | Overlaps #12; build only with a fresh dare set |
| 42 | dares to do at a sleepover (High) | none | Dares | Skip | Teen intent; out of scope |
| 43 | games to play at pres (Medium UK) | /games-to-play-at-pres/ | Imposter + decks | Guy's call | Pre-drinks framing sits on the drinking line; needs his word before any page |
| 44 | road trip games for adults (Medium) | /road-trip-games-for-adults/ | WYR + Name 3 | Widget | Name 3 widget first |
| 45 | games to play in a pub (Medium) | /pub-games/ | ToD pub-safe dares | Guy's call | Pub framing near the drinking line |
| 46 | lads holiday games (Low UK) | /lads-holiday-games/ | NHIE/MLT | Cards | Few travel cards |
| 47 | girls holiday games (Low UK) | /girls-holiday-games/ | NHIE/MLT | Cards | As #46 |
| 48 | stag do truth or dare (Low) | /stag-do-truth-or-dare/ | ToD | Cards | /stag-do-games/ covers the occasion |
| 49 | hen do never have i ever (Low to Medium) | /hen-do-never-have-i-ever/ | NHIE | Cards | /hen-do-games/ covers the occasion; few hen cards |
| 50 | hen do most likely to (Medium) | /hen-do-most-likely-to/ | MLT | Cards | Popular hen format; needs bride-specific cards |
| 51 | galentine's day games (Low, Feb) | /galentines-games/ | NHIE/WYR | Cards | Pairs with #17 |
| 52 | valentine's day would you rather (Medium, Feb) | /valentines-would-you-rather/ | WYR | Cards | Pairs with #17 |
| 53 | valentine's day never have i ever (Low, Feb) | /valentines-never-have-i-ever/ | NHIE | Cards | Pairs with #17 |
| 54 | new year's eve icebreakers (Low, seasonal) | /new-years-eve-icebreakers/ | WYR clean | Next | Thin; consider folding into the NYE hub instead |
| 55 | new year's questions to ask friends (Medium, seasonal) | /new-year-questions/ | Truths | Cards | Reflective intent; app has few year-in-review cards |
| 56 | new year's day games (Low) | none | n/a | Skip | Weak intent, no fit |
| 57 | burns night games (Low, Jan) | none | n/a | Skip | No fit |
| 58 | super bowl party games (Medium US, Feb) | none | n/a | Skip | US, no fit |
| 59 | st patrick's day games for adults (Low, Mar) | none | n/a | Skip | Drinking-led SERP |
| 60 | eurovision party games (Medium UK, May) | /eurovision-party-games/ | Imposter + MLT | Cards | Real UK spike; needs themed cards or an Imposter word list |
| 61 | world cup party games (seasonal 2026 done) | none | n/a | Skip | Window passed |
| 62 | halloween would you rather (High, Oct) | /halloween-would-you-rather/ | WYR | Cards | Halloween window cards are refused by the rule; would need Guy's call to publish them |
| 63 | halloween never have i ever (Medium, Oct) | /halloween-never-have-i-ever/ | NHIE | Cards | As #62 |
| 64 | halloween truth or dare (Medium, Oct) | /halloween-truth-or-dare/ | ToD | Cards | As #62 |
| 65 | christmas would you rather for work (Low) | none | n/a | Covered | /office-christmas-party-games/ |
| 66 | would you rather questions deep (Medium) | /deep-would-you-rather/ | WYR | Cards | DEEP CONFESSIONS section exists on WYR page |
| 67 | never have i ever deep questions (Low) | /deep-never-have-i-ever/ | NHIE | Cards | Section exists on NHIE page |
| 68 | would you rather funny questions (High) | none | n/a | Covered | FUNNY section on /would-you-rather-questions/ |
| 69 | would you rather hard questions (Medium) | /hard-would-you-rather/ | WYR | Cards | Distinct angle; needs a set |
| 70 | most likely to questions for best friends (Medium) | /most-likely-to-best-friends/ | MLT | Cards | Close to the main MLT page |
| 71 | most likely to questions funny (High) | none | n/a | Covered | /most-likely-to-questions/ |
| 72 | truth or dare questions for adults (High) | none | n/a | Covered | /truth-or-dare-questions/ |
| 73 | spicy truth or dare (High) | none | n/a | Covered | /spicy/ (premium pack, not public) |
| 74 | never have i ever dirty (High) | none | n/a | Covered | /spicy/ (premium pack, not public) |
| 75 | games for 2 people adults (High) | /games-for-two/ | WYR + NHIE | Next | Couples pages give the cards; copy-led page |
| 76 | games for 3 people (Medium) | none | n/a | Covered | /party-games-for-small-groups/, /blog/how-to-play-imposter-with-3-people/ |
| 77 | games for 4 people (Medium) | none | n/a | Covered | /party-games-for-small-groups/ |
| 78 | games for 10 people (Low) | /games-for-10-people/ | Imposter room | Next | Same template as #18 |
| 79 | games for 12 people (Low) | /games-for-12-people/ | Imposter room | Next | Room cap is 12: honest fit |
| 80 | flat party games (Low UK) | none | n/a | Covered | /party-games-for-uni/ |
| 81 | freshers never have i ever (Low UK, Sep) | none | n/a | Covered | /never-have-i-ever-questions-for-uni/ (built) and /blog/freshers-icebreakers/ |
| 82 | icebreaker games for adults (High) | none | n/a | Covered | /icebreaker-questions/ |
| 83 | get to know you questions for work (High) | /get-to-know-you-questions-work/ | WYR clean | Next | Clean pool is nearly used by #5; check before building |
| 84 | team meeting icebreakers (Medium) | none | n/a | Covered | /icebreaker-questions/ |
| 85 | christmas party games for adults (High) | none | n/a | Covered | /blog/christmas-party-games-for-adults/ |
| 86 | christmas never have i ever (Medium, Dec) | none | n/a | Covered | /never-have-i-ever-questions/#christmas |
| 87 | christmas most likely to (Medium, Dec) | none | n/a | Covered | /most-likely-to-questions/#christmas |
| 88 | christmas would you rather (Medium, Dec) | none | n/a | Covered | /would-you-rather-questions/#christmas |
| 89 | christmas truth or dare (Medium, Dec) | none | n/a | Covered | /christmas-truth-or-dare/ |
| 90 | christmas eve games for adults (Medium) | none | n/a | Covered | /christmas-eve-games/ |
| 91 | new year's eve party games for adults (High) | none | n/a | Covered | /new-years-eve-party-games/ |
| 92 | party games no equipment / no props (Medium) | none | n/a | Covered | /games-to-play-with-friends/ and /party-games/ (both titled "No Props") |
| 93 | pass the phone game (Low to Medium) | none | n/a | Covered | /antics-mode/ |
| 94 | party games without drinking (Medium) | none | n/a | Covered | /party-games-without-drinking/ |
| 95 | imposter game online (High) | none | n/a | Covered | /imposter-game/, /imposter-online-with-friends/ |
| 96 | hen do games (High UK) | none | n/a | Covered | /hen-do-games/ |
| 97 | stag do games (High UK) | none | n/a | Covered | /stag-do-games/ |
| 98 | games night at home ideas (Medium) | none | n/a | Covered | /game-night-in/, /blog/party-games-night-running-order/ |
| 99 | family christmas games (High) | none | n/a | Skip | Family; /family-christmas-games/ exists anyway |
| 100 | would you rather for kids / teens (High) | none | n/a | Skip | Children |

Next to build, in order: #13, #18, #19, #25, #26, #75, then #20 once the Name 3
widget key exists. Valentine's (#17, #51 to #53) needs to be live by about
20 Jan, so the dating cards it needs should go to Guy as a numbered list early
in January.

## What was checked on 11 Dec, and how

- Search sanity checks (web search, US-only): "new year's eve never have i ever
  questions", "... would you rather questions", "... truth or dare questions",
  "... most likely to questions", "new year's eve games for couples at home",
  "new year's eve games for small group of adults at home", "new year's eve
  questions to ask friends", "would you rather questions for work", "most
  likely to questions for work colleagues", "never have i ever questions hen
  party", "party games no equipment needed adults", "games to play at pres uk"
  (the US engine did not understand "pres", which says nothing about UK
  demand). No volumes were available.
- The card rule, mutation-tested: adding a premium card that is not public, a
  retired card, a Halloween card, a repeat across pages and an em dash each
  made the build refuse and write nothing.

## Running the generator

```
node .tools/playable-pages/build.mjs            # build every page, add sitemap lines
node .tools/playable-pages/build.mjs --check    # build in memory; exit 1 if anything on disk differs
node .tools/playable-pages/build.mjs --only <slug>
```

Options: `--app <path>` (default /Users/guymatthews/Antics), `--ref <ref>`
(default origin/party-only), `--date YYYY-MM-DD` (lastmod for new sitemap
lines; default today in London). It reads the app's cards with `git show`
(set `GIT=` if the default git is unusable; it falls back to the Command Line
Tools copy on its own, needed on 11 Dec while an Xcode licence was
unaccepted). It never edits an existing sitemap line, never touches a hub page,
and warns for any page no hand-written page links to yet.

To add a page: copy an entry in `.tools/playable-pages/pages.mjs`, give it a
slug, a tag (seo-<tag> must fit /get's 32 characters), a game (nhie, wyr, mlt,
tod), 20 to 40 card references and its own sections and FAQ. Pick cards with
the status of each in mind (the build says exactly which card fails and why).
Then link it from its hub by hand, run the build, and read the page.

Campaign tag note: `seo-` is not in /get's prefix table in
docs/campaign-tags.md, so Play reports these installs with utm_medium "link".
App Store `ct=` is unaffected. Adding `seo-` to the table is a one-line /get
change, left for a separate yes.
