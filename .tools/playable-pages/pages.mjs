// Pages for .tools/playable-pages/build.mjs (11 Dec 2026). One entry per search.
// Cards are references only (see build.mjs for the card rule the build enforces).
// House rules for every string here: no em or en dashes, no "drinking game",
// no age rating, never a total card count for the app (say "thousands"), and
// nothing that depends on drinking. The plan and ranking behind these pages:
// docs/playable-pages-plan-2026-12-11.md.

const NYE_RELATED = [
  ['/new-year-predictions/', 'New Year predictions game'],
  ['/new-years-eve-party-games/', "New Year's Eve party games"],
  ['/new-years-eve-never-have-i-ever/', "New Year's Eve Never Have I Ever"],
  ['/new-years-eve-would-you-rather/', "New Year's Eve Would You Rather"],
  ['/new-years-eve-most-likely-to/', "New Year's Eve Most Likely To"],
  ['/new-years-eve-truth-or-dare/', "New Year's Eve Truth or Dare"],
  ['/christmas-truth-or-dare/', 'Christmas Truth or Dare'],
  ['/imposter-game-words/christmas/', 'Christmas and New Year Imposter words'],
];
const nyeRelated = (self) => NYE_RELATED.filter(([h]) => h !== `/${self}/`);
const NYE_APP = "The Antics app has a Christmas and New Year add-on, free for everyone from 1 December to 1 January: tap Add Christmas on a game's start screen and the festive cards are dealt in among the usual ones. Beside it are Imposter, Blag, Name 3 and more party games, with free cards to start, thousands more with Antics Premium, and no ads.";

export const PAGES = [
  // ---------------------------------------------------------------- NYE 1
  {
    slug: 'new-years-eve-never-have-i-ever', tag: 'nye-nhie', game: 'nhie', label: "New Year's Eve Never Have I Ever",
    openWith: 3,   // data-lead: the deck opens on one of its first 3 cards, the New Year ones
    title: "New Year's Eve Never Have I Ever: 30 Questions to Play",
    description: "Never Have I Ever for New Year's Eve: 30 questions about midnight kisses, broken resolutions and nights out, dealt one at a time in your browser. Free.",
    ogTitle: "New Year's Eve Never Have I Ever, dealt in your browser",
    ogImage: '/img/og/new-years-eve.png', ogImageAlt: "New Year's Eve party games",
    crumb: "New Year's Eve Never Have I Ever", parent: { name: 'Never Have I Ever', href: '/never-have-i-ever-questions/' },
    h1: "New Year's Eve Never Have I Ever",
    lead: "Thirty questions for the last night of the year, from midnight kisses to the resolution that lasted four days. Tap the button and read the card out: it works on any phone, with no download and no sign-up.",
    features: ["New Year's Eve Never Have I Ever questions from the Antics app", 'One card at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['nhie:118', 'nhie:833', 'nhie:846', 'nhie:338', 'nhie:1', 'nhie:7', 'nhie:8', 'nhie:13', 'nhie:15', 'nhie:16',
      'nhie:73', 'nhie:74', 'nhie:151', 'nhie:154', 'nhie:157', 'nhie:158', 'nhie:159', 'nhie:160', 'nhie:162', 'nhie:168',
      'nhie:171', 'nhie:172', 'nhie:174', 'nhie:177', 'nhie:649', 'nhie:149', 'nhie:2', 'nhie:133', 'nhie:343', 'nhie:679'],
    listH2: "Every New Year's Eve Never Have I Ever question",
    listIntro: "The button deals from these thirty, shuffled. The first few are about New Year itself; the rest are the nights out and parties that New Year's Eve tends to bring back up.",
    howToH2: "How to play Never Have I Ever on New Year's Eve",
    howTo: [
      'Everyone holds up five fingers. Ten if you want a longer game.',
      'Whoever has the phone taps the button and reads the card out.',
      'Anyone who has done it puts a finger down, and the room gets the story.',
      'Pass the phone on. Whoever runs out of fingers first loses, or takes a forfeit if your group plays them.',
    ],
    howToAfter: 'The one New Year rule worth adding: whoever is holding the phone at the countdown reads the last card at five seconds to midnight, and everyone it catches makes the first toast of the year. More on the classic rules in the <a class="inline" href="/never-have-i-ever-questions/">Never Have I Ever guide</a>.',
    sections: [
      { id: 'when', h2: 'When to play it on the night', html: `
        <p>Never Have I Ever is at its best early, while people are still arriving. It needs no explaining, a newcomer picks it up in one card, and by the end of a round everyone in a room of half-strangers knows one story about everyone else. That is exactly what you want at nine o'clock, and less so at a quarter to twelve, when the room wants something shorter.</p>
        <p>Late in the night, switch to something that stops cleanly: a round of <a class="inline" href="/name-3/">Name 3</a> takes ten seconds, so it ends the moment someone shouts for the countdown. The full running order, from arrivals to midnight, is in <a class="inline" href="/new-years-eve-party-games/">New Year's Eve party games</a>.</p>` },
      { id: 'mixed-room', h2: 'If the room is mixed', html: `
        <p>A few of these are about kissing and exes, which is the point at a New Year's party and less so if your aunt is on the sofa. Read the list before you start and skip any card with a tap. Nothing here depends on drinking: a finger down is the whole penalty, so the friend who is driving plays the same game as everyone else.</p>` },
    ],
    appH2: "New Year's Eve cards in the Antics app",
    appCopy: NYE_APP,
    faqH2: "New Year's Eve Never Have I Ever: things people ask",
    faq: [
      { q: "What are good Never Have I Ever questions for New Year's Eve?", a: "Start with the New Year ones: kissed a stranger at midnight, gone to bed before midnight on New Year's Eve, broken a resolution in the first week. Then move on to nights out and parties, because New Year's Eve is the night everyone's old stories come back up." },
      { q: 'How many people do you need?', a: 'Three or more. It gets better with more people, because every card catches somebody, and it works fine with ten or twelve.' },
      { q: 'Do you need to drink to play?', a: 'No. Put a finger down when a card catches you, and whoever runs out of fingers first loses. A forfeit is optional.' },
    ],
    moreH2: 'More for New Year',
    related: nyeRelated('new-years-eve-never-have-i-ever').concat([['/never-have-i-ever-generator/', 'Never Have I Ever generator']]),
  },

  // ---------------------------------------------------------------- NYE 2
  {
    slug: 'new-years-eve-would-you-rather', tag: 'nye-wyr', game: 'wyr', label: "New Year's Eve Would You Rather",
    openWith: 4,   // data-lead: the deck opens on one of its first 4 cards, the New Year ones
    title: "New Year's Eve Would You Rather: 25 Questions for Adults",
    description: "Would You Rather for New Year's Eve: 25 dilemmas about countdowns, resolutions and the year just gone, dealt one at a time in your browser. Free.",
    ogTitle: "New Year's Eve Would You Rather questions",
    ogImage: '/img/og/new-years-eve.png', ogImageAlt: "New Year's Eve party games",
    crumb: "New Year's Eve Would You Rather", parent: { name: 'Would You Rather', href: '/would-you-rather-questions/' },
    h1: "New Year's Eve Would You Rather",
    lead: 'Twenty-five dilemmas for the last night of the year: the countdown, the resolutions and the year you are about to leave behind. Tap for a card, everyone votes at once, then the arguing starts.',
    features: ["New Year's Eve Would You Rather questions from the Antics app", 'One dilemma at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['wyr:18', 'wyr:228', 'wyr:233', 'wyr:241', 'wyr:84', 'wyr:103', 'wyr:159', 'wyr:54', 'wyr:102', 'wyr:104',
      'wyr:115', 'wyr:163', 'wyr:99', 'wyr:61', 'wyr:129', 'wyr:77', 'wyr:117', 'wyr:86', 'wyr:4', 'wyr:48',
      'wyr:158', 'wyr:166', 'wyr:62', 'wyr:142', 'wyr:5'],
    listH2: "Every New Year's Eve Would You Rather question",
    listIntro: 'The button deals from these, shuffled. The New Year ones come first in the list; the rest suit a party that runs past midnight.',
    howToH2: "How to play Would You Rather at a New Year's party",
    howTo: [
      'Whoever has the phone taps the button and reads both options out.',
      'On three, everyone points left for the first option or right for the second. No fence-sitting.',
      'The smaller side has to defend its choice in one sentence each.',
      'Pass the phone on and go again.',
    ],
    howToAfter: 'For a quick scoring version, the room votes on which defence was best after each card, and the winner of the most rounds by midnight picks the first song of the new year.',
    sections: [
      { id: 'why', h2: "Why Would You Rather works on New Year's Eve", html: `
        <p>It needs no setup, it works for any number, and it takes thirty seconds a card, so it slots into the gaps of a night that is mostly talking anyway. It also suits the date: New Year's Eve is when everyone is already thinking about the year that has gone and the one coming, and a good dilemma gets people saying things about both that they would not volunteer otherwise.</p>
        <p>It is the best game for the hour around eleven, after the big games and before the countdown. For a full plan of the night, see <a class="inline" href="/new-years-eve-party-games/">New Year's Eve party games</a>.</p>` },
      { id: 'two', h2: 'Playing with just two of you', html: `
        <p>Would You Rather is one of the few party games that works for a couple staying in. Take turns reading, answer honestly, and the other person has to guess your answer before you give it. One point per right guess; whoever is ahead at midnight picks next year's first takeaway.</p>` },
    ],
    appH2: "New Year's Eve cards in the Antics app",
    appCopy: NYE_APP,
    faqH2: "New Year's Eve Would You Rather: things people ask",
    faq: [
      { q: "What are good New Year's Eve Would You Rather questions?", a: "The ones about the night itself: starting the countdown a minute early or setting off the fire alarm at midnight, never having another Christmas or never having another New Year's Eve, letting the room pick your resolution or letting your mum pick it." },
      { q: 'Are these questions clean?', a: 'Mostly. A couple mention exes and kissing, so skim the list first if the room is mixed. For a family or work crowd, the clean deck on the <a class="inline" href="/would-you-rather-generator/?mode=clean">Would You Rather generator</a> has no innuendo at all.' },
      { q: 'How many people can play?', a: 'Any number from two up. Everyone answers at once by pointing, so a big group is no slower than a small one.' },
    ],
    moreH2: 'More for New Year',
    related: nyeRelated('new-years-eve-would-you-rather').concat([['/would-you-rather-generator/', 'Would You Rather generator']]),
  },

  // ---------------------------------------------------------------- NYE 3
  {
    slug: 'new-years-eve-most-likely-to', tag: 'nye-mlt', game: 'mlt', label: "New Year's Eve Most Likely To",
    openWith: 2,   // data-lead: the deck opens on one of its first 2 cards, the New Year ones
    title: "New Year's Eve Most Likely To: 28 Questions for the Party",
    description: "Most Likely To for New Year's Eve: 28 cards about resolutions, the last one dancing and who leaves without saying goodbye. Free in your browser.",
    ogTitle: "New Year's Eve Most Likely To questions",
    ogImage: '/img/og/new-years-eve.png', ogImageAlt: "New Year's Eve party games",
    crumb: "New Year's Eve Most Likely To", parent: { name: 'Most Likely To', href: '/most-likely-to-questions/' },
    h1: "New Year's Eve Most Likely To",
    lead: 'Twenty-eight cards for a room that knows each other well enough to point. Who breaks their resolution by the 2nd of January, who is last on the dance floor, who leaves without saying goodbye. Tap, read, point on three.',
    features: ["New Year's Eve Most Likely To questions from the Antics app", 'One card at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['mlt:358', 'mlt:372', 'mlt:0', 'mlt:1', 'mlt:5', 'mlt:11', 'mlt:13', 'mlt:29', 'mlt:40', 'mlt:55',
      'mlt:71', 'mlt:85', 'mlt:103', 'mlt:114', 'mlt:115', 'mlt:145', 'mlt:154', 'mlt:179', 'mlt:180', 'mlt:197',
      'mlt:198', 'mlt:204', 'mlt:229', 'mlt:246', 'mlt:257', 'mlt:242', 'mlt:9', 'mlt:61'],
    listH2: "Every New Year's Eve Most Likely To card",
    listIntro: 'Each card finishes the sentence "Who is most likely to". The button deals from these, shuffled, starting with the two New Year ones in the list.',
    howToH2: "How to play Most Likely To on New Year's Eve",
    howTo: [
      'Read the card out: who in this room is most likely to do it?',
      'Everyone points at someone on three. You can point at yourself if you are honest.',
      'Whoever gets the most fingers has to explain themselves, or tell the story that proves the room right.',
      'Pass the phone to them and go again.',
    ],
    howToAfter: 'Keep a tally if you like: the person with the most fingers by midnight is crowned the year\'s most likely, and has to make a resolution the room chooses.',
    sections: [
      { id: 'predictions', h2: 'The New Year version: predictions', html: `
        <p>Most Likely To has a natural New Year twist: play every card as a prediction for the year ahead. Instead of who has done it, it becomes who will do it before next New Year's Eve. Our free <a class="inline" href="/new-year-predictions/">New Year predictions game</a> keeps score and makes a picture for the group chat, so you can tick them off next December. It is the only game on the night that pays off a year later.</p>` },
      { id: 'when', h2: 'When it works best', html: `
        <p>Play it once the room has warmed up, around ten. It needs people who know each other a bit, so it is a bad first game at a party of strangers and a brilliant third one. If half the room only met tonight, start with <a class="inline" href="/imposter-online-with-friends/">Imposter on everyone's own phone</a> instead, then come back to this. The rest of the night is planned in <a class="inline" href="/new-years-eve-party-games/">New Year's Eve party games</a>.</p>` },
    ],
    appH2: "New Year's Eve cards in the Antics app",
    appCopy: NYE_APP,
    faqH2: "New Year's Eve Most Likely To: things people ask",
    faq: [
      { q: "What are good Most Likely To questions for New Year's Eve?", a: "Who is most likely to make the same resolution every year, to break it by the 2nd of January, to be last on the dance floor when the lights come on, and to leave the party without saying goodbye." },
      { q: 'What if nobody wants to be picked?', a: 'That is the game. Everyone points at once, so nobody is singled out by one person, and the one with the most fingers just has to explain.' },
      { q: 'How many people do you need?', a: 'Four or more, so the vote means something. It works for big groups too, because everyone points at the same time.' },
    ],
    moreH2: 'More for New Year',
    related: nyeRelated('new-years-eve-most-likely-to').concat([['/most-likely-to-generator/', 'Most Likely To generator']]),
  },

  // ---------------------------------------------------------------- NYE 4
  {
    slug: 'new-years-eve-truth-or-dare', tag: 'nye-tod', game: 'tod', label: "New Year's Eve Truth or Dare",
    openWith: 3,   // data-lead: the deck opens on one of its first 3 cards, the New Year ones
    title: "New Year's Eve Truth or Dare: Truths and Dares for Adults",
    description: "Truth or Dare for New Year's Eve: 12 truths and 11 dares for the last party of the year, from a countdown dare to a resolution picked for you.",
    ogTitle: "New Year's Eve Truth or Dare, dealt in your browser",
    ogImage: '/img/og/new-years-eve.png', ogImageAlt: "New Year's Eve party games",
    crumb: "New Year's Eve Truth or Dare", parent: { name: 'Truth or Dare', href: '/truth-or-dare-questions/' },
    h1: "New Year's Eve Truth or Dare",
    lead: 'Twelve truths and eleven dares for the last party of the year, shuffled into one deck so the card decides. A countdown dare, a resolution someone else picks for you, and the truths that only come out after eleven.',
    features: ["New Year's Eve truths and dares from the Antics app", 'Truths and dares shuffled into one deck', 'No sign-up, no accounts, no ads'],
    groups: [{ h3: "New Year's Eve truths", kinds: ['truth'] }, { h3: "New Year's Eve dares", kinds: ['dare'] }],
    cards: ['truth:253', 'truth:259', 'truth:267', 'truth:8', 'truth:136', 'truth:161', 'truth:169', 'truth:170', 'truth:77', 'truth:28',
      'truth:0', 'truth:12',
      'dare:204', 'dare:212', 'dare:7', 'dare:63', 'dare:116', 'dare:153', 'dare:164', 'dare:165', 'dare:146', 'dare:71', 'dare:115'],
    listH2: "Every New Year's Eve truth and dare",
    listIntro: 'The Draw a card button deals from these. Where a card names someone, it means the person on your left.',
    howToH2: "How to play Truth or Dare on New Year's Eve",
    howTo: [
      'Sit in a rough circle, because some cards name the person on your left.',
      'On your turn, tap the button and read the card. A question is a truth and an instruction is a dare: the shuffle decides.',
      'Answer the truth honestly or do the dare there and then. Everyone gets one pass for the night.',
      'Then the person on your left goes.',
    ],
    howToAfter: 'Prefer to choose? Say truth or dare first, then tap until that kind comes up. One dare ends in a forfeit, so agree what a forfeit is before you start: there are ideas on the <a class="inline" href="/forfeit-ideas/">forfeit ideas</a> page.',
    sections: [
      { id: 'midnight', h2: 'Save one dare for midnight', html: `
        <p>The countdown dare is the one card on this page that only works once a year. If it comes up early, put it to one side and play it for real at ten seconds to twelve: whoever drew it counts the room down. It is a better countdown than the one on the television, which is always a second out anyway.</p>` },
      { id: 'christmas', h2: 'Want the Christmas ones too?', html: `
        <p>These are New Year's Eve and party cards. The festive truths and dares, from the work Christmas party to the worst present you have ever had, are on <a class="inline" href="/christmas-truth-or-dare/">Christmas Truth or Dare</a>, dealt the same way. The classic rules and longer lists are in the <a class="inline" href="/truth-or-dare-questions/">Truth or Dare guide</a>.</p>` },
    ],
    appH2: "New Year's Eve cards in the Antics app",
    appCopy: NYE_APP,
    faqH2: "New Year's Eve Truth or Dare: things people ask",
    faq: [
      { q: "What are good New Year's Eve truth questions?", a: "Where is the strangest place you have woken up on New Year's Day, which ex you are most likely to text at midnight, and what resolution the person on your left needs most." },
      { q: "What are good New Year's Eve dares?", a: 'Counting the room down from ten like it is midnight, letting the person on your left pick a resolution you have to keep until your next turn, and inventing a dance move everyone has to learn.' },
      { q: 'Are these truths and dares clean?', a: 'Not all of them: a few are about kissing and exes. For a mixed room, the clean deck on the <a class="inline" href="/truth-or-dare-generator/?mode=clean">Truth or Dare generator</a> has no innuendo.' },
    ],
    moreH2: 'More for New Year',
    related: nyeRelated('new-years-eve-truth-or-dare').concat([['/truth-or-dare-generator/', 'Truth or Dare generator']]),
  },

  // ---------------------------------------------------------------- WORK 1
  {
    slug: 'would-you-rather-questions-for-work', tag: 'wyr-work', game: 'wyr', label: 'Would You Rather for work',
    title: 'Would You Rather Questions for Work: 28 Safe for the Team',
    description: "Would You Rather questions for work: 28 clean dilemmas for team meetings, away days and the work social, dealt in your browser. Nothing awkward.",
    ogTitle: 'Would You Rather questions for work, safe for the whole team',
    crumb: 'Would You Rather for work', parent: { name: 'Would You Rather', href: '/would-you-rather-questions/' },
    h1: 'Would You Rather questions for work',
    lead: 'Twenty-eight dilemmas that are safe in front of your manager: four-day weeks, rewind buttons and the perfect job in the wrong city. Share your screen on the call or pass a phone round the table, and tap for the next one.',
    features: ['Clean Would You Rather questions for teams', 'One dilemma at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['clean-wyr:4', 'clean-wyr:28', 'clean-wyr:0', 'clean-wyr:5', 'clean-wyr:9', 'clean-wyr:17', 'clean-wyr:19', 'clean-wyr:30',
      'clean-wyr:37', 'clean-wyr:39', 'clean-wyr:1', 'clean-wyr:3', 'clean-wyr:6', 'clean-wyr:14', 'clean-wyr:15', 'clean-wyr:18',
      'clean-wyr:21', 'clean-wyr:23', 'clean-wyr:27', 'clean-wyr:29', 'clean-wyr:35', 'clean-wyr:36', 'clean-wyr:38', 'clean-wyr:8',
      'wyr:109', 'wyr:121', 'wyr:132', 'wyr:139'],
    listH2: 'Every Would You Rather question for work',
    listIntro: 'The button deals from these, shuffled. The work ones come first in the list; the rest are clean dilemmas that start a good argument in any meeting room.',
    howToH2: 'How to run Would You Rather with a team',
    howTo: [
      'One person shares the page on the call, or holds the phone at the table, and taps the button.',
      'Read both options out. Everyone answers at once: hands up for the first, or reactions in the call chat.',
      'Ask one person from each side for a ten-second reason.',
      'Tap for the next card. Five cards is a good warm-up; ten fills a coffee break.',
    ],
    howToAfter: 'In a big meeting, use the chat: everyone types 1 or 2 at the same time, so nobody copies the boss.',
    sections: [
      { id: 'why', h2: 'Why these are safe at work', html: `
        <p>A good work question has an answer that says something about you without asking you to reveal anything. Would you rather work four days for less money or five for more is a real debate in every office, and nobody has to share a secret to take part. None of these cards are about dating, drinking, bodies or bank balances, so a new starter can answer every one on day one.</p>
        <p>For a mixed bag of work icebreakers, from quick-fire to deeper ones, see <a class="inline" href="/icebreaker-questions/">icebreaker questions</a>.</p>` },
      { id: 'where', h2: 'Where to use them', html: `
        <p>The first five minutes of a weekly team meeting, while people join. The start of an away day, before the first session. A remote team's Friday call, when the agenda runs out early. And the work Christmas do, where they sit well beside the games in <a class="inline" href="/office-christmas-party-games/">office Christmas party games</a>.</p>` },
    ],
    appH2: 'More clean cards in the Antics app',
    appCopy: 'These come from the clean side of Antics, a party games app for iPhone and Android. It has free cards to start, thousands more with Antics Premium, Would You Rather alongside Imposter, Name 3 and more party games, and no ads. For the work do, Imposter rooms run in the browser on everyone\'s own phone with nothing to install.',
    faqH2: 'Would You Rather for work: things people ask',
    faq: [
      { q: 'What are good Would You Rather questions for work?', a: 'Ones that start a debate without getting personal: work four days a week for less money or five for more, the perfect job in a city you dislike or an average job somewhere you love, always be ten minutes early or always ten minutes late.' },
      { q: 'How do you play Would You Rather on a video call?', a: 'Share this page on screen and tap for each card. Everyone types 1 or 2 in the chat at the same moment, then one person from each side gives a reason.' },
      { q: 'How long does it take?', a: 'About thirty seconds a card. Five cards make a meeting warm-up, ten fill a coffee break.' },
    ],
    moreH2: 'More for work',
    related: [['/most-likely-to-questions-for-work/', 'Most Likely To questions for work'], ['/icebreaker-questions/', 'Icebreaker questions'],
      ['/office-christmas-party-games/', 'Office Christmas party games'], ['/would-you-rather-generator/?mode=clean', 'Clean Would You Rather generator'],
      ['/would-you-rather-questions/', 'All Would You Rather questions']],
  },

  // ---------------------------------------------------------------- WORK 2
  {
    slug: 'most-likely-to-questions-for-work', tag: 'mlt-work', game: 'mlt', label: 'Most Likely To for work',
    title: 'Most Likely To Questions for Work: 28 for Colleagues',
    description: "Most Likely To questions for work: 28 cards colleagues can point at each other for and still sit together on Monday. Dealt free in your browser.",
    ogTitle: 'Most Likely To questions for work colleagues',
    crumb: 'Most Likely To for work', parent: { name: 'Most Likely To', href: '/most-likely-to-questions/' },
    h1: 'Most Likely To questions for work',
    lead: 'Twenty-eight cards a team can point at each other for and still sit together on Monday. Who replies to emails at three in the morning, who builds a spreadsheet nobody asked for, who will be running the place in ten years.',
    features: ['Work-safe Most Likely To questions', 'One card at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['clean-mlt:5', 'clean-mlt:6', 'clean-mlt:12', 'clean-mlt:23', 'clean-mlt:3', 'clean-mlt:14', 'clean-mlt:17', 'clean-mlt:22',
      'clean-mlt:25', 'clean-mlt:30', 'clean-mlt:34', 'clean-mlt:35', 'clean-mlt:41', 'clean-mlt:42', 'clean-mlt:24', 'clean-mlt:0',
      'clean-mlt:13', 'clean-mlt:29', 'clean-mlt:37', 'clean-mlt:40', 'clean-mlt:11', 'clean-mlt:7',
      'mlt:120', 'mlt:232', 'mlt:241', 'mlt:172', 'mlt:150', 'mlt:236'],
    listH2: 'Every Most Likely To question for work',
    listIntro: 'Each card finishes the sentence "Who is most likely to". The button deals from these, shuffled. A handful tease a little (taking credit in a meeting, LinkedIn Premium), so skim them first for a brand new team.',
    howToH2: 'How to play Most Likely To with colleagues',
    howTo: [
      'Read the card out: who on this team is most likely to do it?',
      'Everyone points on three. On a video call, everyone types a name in the chat at the same time.',
      'Whoever gets the most votes says whether the team is right.',
      'Tap for the next card.',
    ],
    howToAfter: 'Keep it to the people in the room. Pointing at the absent manager is how a team game becomes a grievance.',
    sections: [
      { id: 'safe', h2: 'Keeping it friendly', html: `
        <p>Most Likely To at work runs on compliments in disguise: being the calmest person in a crisis, giving brilliant advice, quietly doing something kind. Most of these cards are things people are glad to be picked for, and the teasing ones are about spreadsheets and unread emails, not anyone's private life.</p>
        <p>Play it with a team that has worked together for a few weeks at least. A brand new group cannot point at anyone yet, so start them on <a class="inline" href="/would-you-rather-questions-for-work/">Would You Rather for work</a>, where everyone answers for themselves.</p>` },
      { id: 'awards', h2: 'Turn it into the team awards', html: `
        <p>At the end-of-year social, play eight or ten cards and write the winner of each on a sticky note: most likely to be running the place in ten years, most likely to read the terms and conditions properly. Hand them out at the end as the team awards. It costs nothing and people keep them on their monitors for months. More ideas for the work do are in <a class="inline" href="/office-christmas-party-games/">office Christmas party games</a>.</p>` },
    ],
    appH2: 'More Most Likely To in the Antics app',
    appCopy: 'These come from Antics, a party games app for iPhone and Android with free cards to start, thousands more with Antics Premium, and no ads.',
    faqH2: 'Most Likely To for work: things people ask',
    faq: [
      { q: 'What are good Most Likely To questions for colleagues?', a: 'Ones people are happy to be picked for, or tease about work habits: who is most likely to reply to an email at three in the morning, to build a spreadsheet for something that does not need one, to be the calmest person in a crisis, or to be running the place in ten years.' },
      { q: 'Can you play Most Likely To on Teams or Zoom?', a: 'Yes. Share this page, read the card, and everyone types a name in the chat at the same moment so nobody follows the crowd.' },
      { q: 'Which questions should you avoid at work?', a: 'Anything about dating, drinking, money or someone who is not there. Every card on this page stays clear of those.' },
    ],
    moreH2: 'More for work',
    related: [['/would-you-rather-questions-for-work/', 'Would You Rather questions for work'], ['/icebreaker-questions/', 'Icebreaker questions'],
      ['/office-christmas-party-games/', 'Office Christmas party games'], ['/most-likely-to-generator/', 'Most Likely To generator'],
      ['/most-likely-to-questions/', 'All Most Likely To questions']],
  },

  // ---------------------------------------------------------------- COUPLES 1
  {
    slug: 'never-have-i-ever-questions-for-couples', tag: 'nhie-couples', game: 'nhie', label: 'Never Have I Ever for couples',
    title: 'Never Have I Ever Questions for Couples: 30 to Play',
    description: "Never Have I Ever for couples: 30 questions about first dates, exes and the texts you rehearsed, dealt in your browser. For two or a couples night.",
    ogTitle: 'Never Have I Ever questions for couples',
    crumb: 'Never Have I Ever for couples', parent: { name: 'Never Have I Ever', href: '/never-have-i-ever-questions/' },
    h1: 'Never Have I Ever questions for couples',
    lead: 'Thirty questions about everything that happened before you met: the first dates, the exes, the crush playlist. Play it just the two of you, or with other couples, and find out which stories have never come up.',
    features: ['Never Have I Ever questions about dating and relationships', 'One card at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['nhie:18', 'nhie:19', 'nhie:20', 'nhie:22', 'nhie:24', 'nhie:26', 'nhie:27', 'nhie:28', 'nhie:29', 'nhie:31',
      'nhie:32', 'nhie:33', 'nhie:36', 'nhie:41', 'nhie:45', 'nhie:46', 'nhie:47', 'nhie:48', 'nhie:51', 'nhie:52',
      'nhie:55', 'nhie:56', 'nhie:57', 'nhie:62', 'nhie:67', 'nhie:135', 'nhie:137', 'nhie:139', 'nhie:219', 'nhie:363'],
    listH2: 'Every Never Have I Ever question for couples',
    listIntro: 'The button deals from these, shuffled. They are about dating history, not your relationship now, so they make for stories rather than arguments.',
    howToH2: 'How to play Never Have I Ever as a couple',
    howTo: [
      'Take turns tapping the button and reading the card out.',
      'Before you answer, your partner guesses: have you done it or not?',
      'Answer honestly. A right guess is a point to the guesser; a "yes" means you owe the story.',
      'First to ten points picks the next takeaway, the next film or the next date.',
    ],
    howToAfter: 'With other couples, play it the classic way: everyone holds up five fingers, puts one down for each card they have done, and the partners have to guess each other\'s answers first. More rules in the <a class="inline" href="/never-have-i-ever-questions/">Never Have I Ever guide</a>.',
    sections: [
      { id: 'two', h2: 'Why it works for two', html: `
        <p>Most party games need a room. Never Have I Ever works with two because the fun is in the guessing: you think you know your partner's dating history, and the cards find the gaps. Been on a date purely for the free food? Rehearsed a casual text for twenty minutes? Kept clothes an ex left behind? Everyone has a few, and nobody tells them unprompted.</p>` },
      { id: 'rules', h2: 'One rule for couples', html: `
        <p>Agree before you start that nothing from the game gets brought up in your next row. The questions are about life before each other, and they are meant to end in laughing, not a cross-examination. If a card feels like too much tonight, tap past it. For more two-player ideas, try <a class="inline" href="/would-you-rather-questions-for-couples/">Would You Rather for couples</a>.</p>` },
    ],
    appH2: 'Never Have I Ever in the Antics app',
    appCopy: 'These come from Antics, a party games app for iPhone and Android. Never Have I Ever never repeats a card until you have seen the deck, with free cards to start, thousands more with Antics Premium, more party games beside it, and no ads.',
    faqH2: 'Never Have I Ever for couples: things people ask',
    faq: [
      { q: 'What are good Never Have I Ever questions for couples?', a: 'Questions about dating history: got the ick mid-date and left early, been on two dates in one day, rehearsed a casual text for twenty minutes, said I love you first and heard thanks, kept clothes an ex left behind.' },
      { q: 'Can you play Never Have I Ever with two people?', a: 'Yes. Take turns reading, and the other person guesses your answer before you give it. A point for every right guess; first to ten wins.' },
      { q: 'Are these questions spicy?', a: 'They are about dating and exes, not anything explicit. Every card on this page is fine for a couples night with friends.' },
    ],
    moreH2: 'More for couples',
    related: [['/would-you-rather-questions-for-couples/', 'Would You Rather for couples'], ['/most-likely-to-questions-for-couples/', 'Most Likely To for couples'],
      ['/party-games-for-small-groups/', 'Party games for small groups'], ['/never-have-i-ever-generator/', 'Never Have I Ever generator'],
      ['/never-have-i-ever-questions/', 'All Never Have I Ever questions']],
  },

  // ---------------------------------------------------------------- COUPLES 2
  {
    slug: 'would-you-rather-questions-for-couples', tag: 'wyr-couples', game: 'wyr', label: 'Would You Rather for couples',
    title: 'Would You Rather Questions for Couples: 27 Dating Dilemmas',
    description: "Would You Rather for couples: 27 dating dilemmas, from your ex planning your wedding to your mum picking your profile photos. Free in your browser.",
    ogTitle: 'Would You Rather questions for couples',
    crumb: 'Would You Rather for couples', parent: { name: 'Would You Rather', href: '/would-you-rather-questions/' },
    h1: 'Would You Rather questions for couples',
    lead: 'Twenty-seven dating dilemmas for a night in: your ex writes your dating bio, or your mum picks your profile photos? Take turns tapping, guess each other\'s answer first, and keep score.',
    features: ['Would You Rather questions about love and dating', 'One dilemma at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['wyr:3', 'wyr:6', 'wyr:7', 'wyr:11', 'wyr:13', 'wyr:15', 'wyr:16', 'wyr:17', 'wyr:21', 'wyr:22',
      'wyr:24', 'wyr:25', 'wyr:30', 'wyr:34', 'wyr:35', 'wyr:36', 'wyr:41', 'wyr:44', 'wyr:92', 'wyr:96',
      'wyr:131', 'wyr:167', 'wyr:232', 'wyr:245', 'wyr:91', 'wyr:114', 'wyr:23'],
    listH2: 'Every Would You Rather question for couples',
    listIntro: 'The button deals from these, shuffled. Most are about dating in general rather than the two of you, which keeps them funny.',
    howToH2: 'How to play Would You Rather as a couple',
    howTo: [
      'Take turns tapping the button and reading both options out.',
      'Before your partner answers, write down or say what you think they will pick.',
      'They answer. A right guess scores a point; a wrong one means they explain.',
      'First to ten picks what you do next weekend.',
    ],
    howToAfter: 'With a group of couples, everyone answers on three by pointing left or right, and the couples who split have to settle it out loud.',
    sections: [
      { id: 'date-night', h2: 'For a date night in', html: `
        <p>Would You Rather is one of the best two-player games there is: no board, no setup, and every card is a small window into how the other person thinks. Marry for mad love and always be broke, or marry for money and always be bored? You probably know your own answer. The game is finding out whether you know theirs.</p>` },
      { id: 'group', h2: 'With other couples', html: `
        <p>At a dinner with two or three couples, the guessing version gets better: each partner guesses the other's answer before they give it, and the couple with the most right guesses wins. It is a good test of who actually listens. For more games that work at a small table, see <a class="inline" href="/party-games-for-small-groups/">party games for small groups</a>, or keep going with <a class="inline" href="/never-have-i-ever-questions-for-couples/">Never Have I Ever for couples</a>. For a Valentine's night with single friends there too, try these <a class="inline" href="/galentines-day-games/">games for a mix of couples and singles</a>.</p>` },
    ],
    appH2: 'Would You Rather in the Antics app',
    appCopy: 'These come from Antics, a party games app for iPhone and Android, with free cards to start, thousands more with Antics Premium, more party games beside it, and no ads.',
    faqH2: 'Would You Rather for couples: things people ask',
    faq: [
      { q: 'What are good Would You Rather questions for couples?', a: 'Dating dilemmas with no right answer: your ex plans your wedding or your boss plans your last night of freedom, marry for mad love and always be broke or marry for money and always be bored, date someone who replies "k" or someone who answers everything with a five-minute voice note.' },
      { q: 'How do you make Would You Rather more fun for two?', a: 'Guess your partner\'s answer before they give it, and keep score. A right guess is a point; first to ten picks the next date.' },
      { q: 'Are these questions clean?', a: 'They are about dating and exes, and one or two are cheeky, but nothing is explicit.' },
    ],
    moreH2: 'More for couples',
    related: [['/never-have-i-ever-questions-for-couples/', 'Never Have I Ever for couples'], ['/most-likely-to-questions-for-couples/', 'Most Likely To for couples'],
      ['/party-games-for-small-groups/', 'Party games for small groups'], ['/would-you-rather-generator/', 'Would You Rather generator'],
      ['/would-you-rather-questions/', 'All Would You Rather questions']],
  },

  // ---------------------------------------------------------------- COUPLES 3
  {
    slug: 'most-likely-to-questions-for-couples', tag: 'mlt-couples', game: 'mlt', label: 'Most Likely To for couples',
    title: 'Most Likely To Questions for Couples: 28 Who\'s More Likely',
    description: "Most Likely To for couples: 28 cards to settle which of you would get married in Vegas or adopt a pet on impulse. Free in your browser.",
    ogTitle: "Most Likely To questions for couples: which of you is more likely?",
    crumb: 'Most Likely To for couples', parent: { name: 'Most Likely To', href: '/most-likely-to-questions/' },
    h1: 'Most Likely To questions for couples',
    lead: 'Twenty-eight cards to settle, once and for all, which of you is more likely to adopt a pet on impulse, take a 45-minute shower or win an argument with a fact you just made up. Both point at once.',
    features: ['Who is more likely questions for couples', 'One card at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['mlt:14', 'mlt:19', 'mlt:20', 'mlt:25', 'mlt:27', 'mlt:28', 'mlt:35', 'mlt:41', 'mlt:76', 'mlt:80',
      'mlt:87', 'mlt:88', 'mlt:107', 'mlt:108', 'mlt:111', 'mlt:125', 'mlt:137', 'mlt:143', 'mlt:144', 'mlt:171',
      'mlt:207', 'mlt:209', 'mlt:226', 'mlt:231', 'mlt:247', 'mlt:263', 'mlt:278', 'mlt:313'],
    listH2: 'Every Most Likely To question for couples',
    listIntro: 'Each card finishes the sentence "Which of us is most likely to". The button deals from these, shuffled.',
    howToH2: 'How to play Most Likely To as a couple',
    howTo: [
      'Sit facing each other. One of you taps the button and reads the card.',
      'On three, both point: at yourself or at your partner.',
      'If you point at the same person, it is settled. If you split, each of you makes your case.',
      'Swap who reads and go again.',
    ],
    howToAfter: 'With friends, play it as "which couple is most likely to", and each couple has to agree on one answer before the room votes.',
    sections: [
      { id: 'agree', h2: 'The score that matters', html: `
        <p>Count how many cards you both point the same way. Twenty out of twenty-eight means you know each other very well, or you have both given up arguing. Under ten means there is a lot to talk about on the way home. Either way, the split cards are the good ones: hearing your partner explain why you are the one who would send a twenty-minute voice note is the whole point.</p>` },
      { id: 'more', h2: 'More for two', html: `
        <p>Most Likely To is a game of judging each other; for one where you answer for yourselves, try <a class="inline" href="/would-you-rather-questions-for-couples/">Would You Rather for couples</a> or <a class="inline" href="/never-have-i-ever-questions-for-couples/">Never Have I Ever for couples</a>. For a group with other couples, <a class="inline" href="/party-games-for-small-groups/">party games for small groups</a> has games for three and four. Friends coming over for Valentine's? These <a class="inline" href="/galentines-day-games/">Galentine's games</a> work for couples and single friends together.</p>` },
    ],
    appH2: 'Most Likely To in the Antics app',
    appCopy: 'These come from Antics, a party games app for iPhone and Android. It has free cards to start, thousands more with Antics Premium, more party games beside it, and no ads.',
    faqH2: 'Most Likely To for couples: things people ask',
    faq: [
      { q: 'What are good Most Likely To questions for couples?', a: 'Which of you is most likely to get married in Vegas, to adopt a pet on impulse and name it something unhinged, to win an argument with a made-up fact, to cancel plans to stay in bed, or to send apology flowers for something nobody remembers.' },
      { q: 'How do couples play Most Likely To?', a: 'Read the card, and on three both point at whichever of you is more likely. Same answer settles it; a split means you both argue your case.' },
      { q: 'Can we play with other couples?', a: 'Yes. Ask "which couple is most likely to", let each couple agree on an answer, then the room votes.' },
    ],
    moreH2: 'More for couples',
    related: [['/never-have-i-ever-questions-for-couples/', 'Never Have I Ever for couples'], ['/would-you-rather-questions-for-couples/', 'Would You Rather for couples'],
      ['/party-games-for-small-groups/', 'Party games for small groups'], ['/most-likely-to-generator/', 'Most Likely To generator'],
      ['/most-likely-to-questions/', 'All Most Likely To questions']],
  },

  // ---------------------------------------------------------------- UNI
  {
    slug: 'never-have-i-ever-questions-for-uni', tag: 'nhie-uni', game: 'nhie', label: 'Never Have I Ever for uni',
    title: 'Never Have I Ever Questions for Uni Students: 28 to Play',
    description: "Never Have I Ever for uni: 28 questions about 9ams, flatmates, exams and student life, dealt one at a time in your browser. For flat parties.",
    ogTitle: 'Never Have I Ever questions for uni students',
    crumb: 'Never Have I Ever for uni', parent: { name: 'Never Have I Ever', href: '/never-have-i-ever-questions/' },
    h1: 'Never Have I Ever questions for uni',
    lead: 'Twenty-eight questions about the parts of uni nobody puts in the prospectus: sleeping through an exam, the flatmate you never once spoke to, the mattress on the floor. Tap for a card and pass the phone round the kitchen.',
    features: ['Never Have I Ever questions about student life', 'One card at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['nhie:5', 'nhie:9', 'nhie:145', 'nhie:156', 'nhie:161', 'nhie:163', 'nhie:166', 'nhie:167', 'nhie:175', 'nhie:195',
      'nhie:201', 'nhie:203', 'nhie:209', 'nhie:211', 'nhie:215', 'nhie:218', 'nhie:222', 'nhie:226', 'nhie:231', 'nhie:232',
      'nhie:233', 'nhie:245', 'nhie:270', 'nhie:306', 'nhie:405', 'nhie:664', 'nhie:669', 'nhie:37'],
    listH2: 'Every Never Have I Ever question for uni',
    listIntro: 'The button deals from these, shuffled. They are about student life rather than anything you would not say in front of your new flatmates.',
    howToH2: 'How to play Never Have I Ever at uni',
    howTo: [
      'Everyone holds up five fingers.',
      'Whoever has the phone taps the button and reads the card out.',
      'Anyone who has done it puts a finger down and tells the story, or at least the short version.',
      'Pass the phone on. First to run out of fingers loses.',
    ],
    howToAfter: 'With freshers who only met this week, play the first round with no stories required. By the second round people volunteer them anyway. More on the rules in the <a class="inline" href="/never-have-i-ever-questions/">Never Have I Ever guide</a>.',
    sections: [
      { id: 'flat', h2: 'Why it works in a new flat', html: `
        <p>Nothing finds out who you are living with faster. In twenty minutes you know who has slept through an exam, who has eaten a housemate's food and denied everything, and who is still chasing someone for three pounds by bank transfer. It needs nothing but a phone, so it works in a halls kitchen, on the way to a night out or round a table before a flat party.</p>
        <p>For a whole night of games, see <a class="inline" href="/party-games-for-uni/">party games for uni</a>, and for the first week, <a class="inline" href="/blog/freshers-icebreakers/">freshers icebreakers that are not cringe</a>.</p>` },
      { id: 'no-drinking', h2: 'Nobody needs to drink', html: `
        <p>A finger down is the whole penalty. That matters in a flat where some people drink and some do not: everyone plays exactly the same game, and nobody has to explain themselves. If your group likes consequences, use <a class="inline" href="/forfeit-ideas/">forfeits</a>.</p>` },
    ],
    appH2: 'Never Have I Ever in the Antics app',
    appCopy: 'These come from Antics, a party games app for iPhone and Android with free cards to start, thousands more with Antics Premium, Imposter, Name 3 and more party games, and no ads. Imposter also runs free in the browser with everyone on their own phone.',
    faqH2: 'Never Have I Ever for uni: things people ask',
    faq: [
      { q: 'What are good Never Have I Ever questions for uni students?', a: 'The ones about student life: slept through an exam, turned up to a 9am in last night\'s outfit, eaten a housemate\'s food and denied everything, had a flatmate I never once spoke to, used a student discount years after graduating.' },
      { q: 'Is it a good freshers week game?', a: 'Yes. It needs no explaining, works for any number, and by the end of a round everyone knows one story about everyone else.' },
      { q: 'How many people can play?', a: 'Three or more, and it works with a whole flat of ten or twelve.' },
    ],
    moreH2: 'More for uni',
    related: [['/party-games-for-uni/', 'Party games for uni'], ['/blog/freshers-icebreakers/', 'Freshers icebreakers'],
      ['/truth-questions/', 'Truth questions to ask your friends'], ['/never-have-i-ever-generator/', 'Never Have I Ever generator'],
      ['/never-have-i-ever-questions/', 'All Never Have I Ever questions']],
  },

  // ---------------------------------------------------------------- TRUTHS
  {
    slug: 'truth-questions', tag: 'truth-questions', game: 'tod', label: 'Truth question',
    title: 'Truth Questions to Ask Your Friends: 32 Honest Ones',
    description: "Truth questions to ask your friends: 32 honest ones, from the last text you sent to the rumour about you that is true. Free in your browser.",
    ogTitle: 'Truth questions to ask your friends',
    crumb: 'Truth questions', parent: { name: 'Truth or Dare', href: '/truth-or-dare-questions/' },
    h1: 'Truth questions to ask your friends',
    lead: 'Thirty-two truths and no dares: for a night when nobody wants to get up off the sofa. Tap for a question, answer it honestly, pass the phone on.',
    features: ['Truth questions from the Antics app', 'One question at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['truth:1', 'truth:2', 'truth:3', 'truth:5', 'truth:6', 'truth:9', 'truth:10', 'truth:11', 'truth:13', 'truth:14',
      'truth:19', 'truth:33', 'truth:42', 'truth:43', 'truth:47', 'truth:49', 'truth:50', 'truth:55', 'truth:57', 'truth:62',
      'truth:68', 'truth:72', 'truth:80', 'truth:82', 'truth:86', 'truth:89', 'truth:91', 'truth:117', 'truth:131', 'truth:150',
      'truth:181', 'truth:190'],
    listH2: 'Every truth question',
    listIntro: 'The button deals from these, shuffled. Where a question names someone, it means the person on your left.',
    howToH2: 'How to play truths only',
    howTo: [
      'Whoever has the phone taps the button and asks the question to the person on their left.',
      'They answer honestly. Everyone gets two passes for the night, used whenever they like.',
      'Then they take the phone and ask the next person.',
    ],
    howToAfter: 'To make it harder to dodge, the room can vote an answer "not honest enough", and the player has to go again on a new card.',
    sections: [
      { id: 'why', h2: 'Why play truths without dares', html: `
        <p>Dares need space, energy and a room that is up for it. Truths need nothing: they work on a sofa, at a dinner table, in the back of a car on the way somewhere. And truths are where the good stories are. Nobody remembers who did the chicken dance, but everyone remembers who admitted what the last text they sent was.</p>
        <p>Want the dares back? <a class="inline" href="/party-dares/">Party dares</a> is the other half of the deck, and the <a class="inline" href="/truth-or-dare-generator/">Truth or Dare generator</a> deals both.</p>` },
      { id: 'two-passes', h2: 'Why two passes', html: `
        <p>A truth game with no passes turns into a game where people lie. Two passes each, for the whole night, keeps it honest: you can skip the question you really cannot answer, but not every awkward one. Count them out loud when someone uses one. It is half the fun.</p>` },
    ],
    appH2: 'Truths in the Antics app',
    appCopy: 'These come from the Truth or Dare deck in Antics, a party games app for iPhone and Android. Choose truth or dare and it deals the card, with free cards to start, thousands more with Antics Premium, more party games beside it, and no ads.',
    faqH2: 'Truth questions: things people ask',
    faq: [
      { q: 'What are good truth questions to ask friends?', a: 'Ones with a story behind them: what is the most embarrassing photo in your camera roll, who was your first crush, what is a rumour about you that is actually true, what is a text you drafted and never sent.' },
      { q: 'Can you play truth without dare?', a: 'Yes. Pass the phone, ask the person on your left, and give everyone two passes for the night. It works anywhere you can sit down.' },
      { q: 'Are these questions clean?', a: 'Most are. A few are about dating and exes, so skim the list first if the room is mixed.' },
    ],
    moreH2: 'More Truth or Dare',
    related: [['/party-dares/', 'Party dares'], ['/truth-or-dare-questions/', 'Truth or Dare questions'],
      ['/truth-or-dare-generator/', 'Truth or Dare generator'], ['/christmas-truth-or-dare/', 'Christmas Truth or Dare'],
      ['/new-years-eve-truth-or-dare/', "New Year's Eve Truth or Dare"]],
  },

  // ---------------------------------------------------------------- DARES
  {
    slug: 'party-dares', tag: 'party-dares', game: 'tod', label: 'Party dare',
    title: 'Party Dares: 30 Good Dares for Adults, No Props',
    description: "Party dares for adults: 30 good dares that need nothing but the room, from nature documentary narration to an award speech. Free in your browser.",
    ogTitle: 'Party dares: 30 good dares, no props',
    crumb: 'Party dares', parent: { name: 'Truth or Dare', href: '/truth-or-dare-questions/' },
    h1: 'Party dares',
    lead: 'Thirty dares that need nothing but the room and a bit of nerve: narrate everyone like a nature documentary, sell the nearest object like it is the last one on earth, become a waiter until your next turn.',
    features: ['Party dares from the Antics app', 'One dare at a time, shuffled', 'No sign-up, no accounts, no ads'],
    cards: ['dare:1', 'dare:3', 'dare:4', 'dare:5', 'dare:6', 'dare:8', 'dare:9', 'dare:13', 'dare:39', 'dare:42',
      'dare:54', 'dare:57', 'dare:60', 'dare:61', 'dare:62', 'dare:64', 'dare:65', 'dare:66', 'dare:68', 'dare:69',
      'dare:72', 'dare:74', 'dare:76', 'dare:77', 'dare:94', 'dare:96', 'dare:119', 'dare:124', 'dare:127', 'dare:148'],
    listH2: 'Every party dare',
    listIntro: 'The button deals from these, shuffled. Where a dare names someone, it means the person on your left. Several last until your next turn, so keep an eye on who is still doing one.',
    howToH2: 'How to play dares only',
    howTo: [
      'Whoever has the phone taps the button and reads the dare out.',
      'Do it there and then. Everyone gets one pass for the night.',
      'Dares that last "until your next turn" stack up, so the room polices them.',
      'Pass the phone to the person on your left.',
    ],
    howToAfter: 'One dare ends in a forfeit, so agree what a forfeit is before you start: there are ideas on the <a class="inline" href="/forfeit-ideas/">forfeit ideas</a> page.',
    sections: [
      { id: 'good-dare', h2: 'What makes a good party dare', html: `
        <p>A good dare is over in under a minute, needs nothing you would have to go and find, and is funnier for the room than it is awful for the person doing it. Everything here passes that test. The best ones are the slow burners: talk about yourself in the third person for three rounds, answer only to a name the group chose, and the game gets stranger as they pile up.</p>` },
      { id: 'phones', h2: 'The phone dares', html: `
        <p>A few dares involve your phone: showing your screen time, letting someone send one emoji to anyone they choose, swapping phones until your next turn. They are the ones people remember. If someone really cannot hand their phone over tonight, that is what the pass is for. Prefer to stay sitting down? <a class="inline" href="/truth-questions/">Truth questions</a> is the other half of the deck.</p>` },
    ],
    appH2: 'Dares in the Antics app',
    appCopy: 'These come from the Truth or Dare deck in Antics, a party games app for iPhone and Android, with free cards to start, thousands more with Antics Premium, more party games beside it, and no ads.',
    faqH2: 'Party dares: things people ask',
    faq: [
      { q: 'What are good dares for a party?', a: 'Dares that need no props and are over quickly: narrate everyone like a nature documentary, sell the nearest object like a salesman, give an acceptance speech for an award you invent, speak in an accent the group picks until your next turn.' },
      { q: 'What dares need no props?', a: 'Every dare on this page. The most you need is your own phone.' },
      { q: 'What if someone will not do a dare?', a: 'Give everyone one pass for the night. After that, a refused dare means a forfeit the group agreed on before you started.' },
    ],
    moreH2: 'More Truth or Dare',
    related: [['/truth-questions/', 'Truth questions'], ['/truth-or-dare-questions/', 'Truth or Dare questions'],
      ['/truth-or-dare-generator/', 'Truth or Dare generator'], ['/forfeit-ideas/', 'Forfeit ideas'],
      ['/new-years-eve-truth-or-dare/', "New Year's Eve Truth or Dare"]],
  },
];
