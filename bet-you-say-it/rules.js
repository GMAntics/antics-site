// The rules and the words for /bet-you-say-it/ (1 Jan 2027). Pure: no page, no
// clock, no dice of its own. Tested by .tools/bet-you-say-it-rules.test.mjs.
//
// A turn: one player is the Talker, the others bet on words the Talker always
// says. A bet is { w: word, team: [player ids], n: catches, lit: caught in this
// part }. Each word can be caught once in the interview and once in the Defence.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.BetRules = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var MIN = 3, MAX = 10, WORDS = 3, CHARS = 18, LETTERS = 3;
  var SECS = { ask: 5, talk: 45, up: 3, defend: 15 };

  var QUESTIONS = [
    'What’s the worst holiday you’ve ever had?',
    'What did you do last weekend, from the start?',
    'Who annoys you most at work, and why?',
    'Talk us through your morning.',
    'What’s the best meal you’ve ever eaten?',
    'What was the last thing you argued about?',
    'What would you do with a million pounds?',
    'What were you like at school?',
    'How did you meet the person on your left?',
    'What’s the worst job you’ve ever had?',
    'What film do you hate that everyone else loves?',
    'What’s your perfect Sunday?',
    'What’s the worst present you’ve ever been given?',
    'What do you spend too much money on?',
    'What’s the worst haircut you’ve ever had?',
    'Tell us about the worst place you’ve ever lived.',
    'What’s wrong with people these days?',
    'What happened the last time you were ill?',
    'What are you weirdly good at?',
    'What would you ban if you were in charge?',
    'What’s the most lost you’ve ever been?',
    'Describe your family to somebody who’s never met them.',
    'What was your first ever job like?',
    'What do you cook when you want to impress somebody?',
    'What’s the worst wedding you’ve ever been to?',
    'What’s the last thing you complained about?',
    'What’s your biggest fear, and why?',
    'Tell us about your neighbours.',
    'What’s the worst driving you’ve ever seen?',
    'What do you do when you can’t sleep?',
    'What’s the best night out you’ve ever had?',
    'What did you want to be when you were little?',
    'What’s the last thing that made you properly cross?',
    'What would you save if your house was on fire?',
    'Tell us about a time you were late.',
    'What do people get wrong about you?',
    'Explain your job to a five year old.',
    'What’s the best thing about where you grew up?',
    'What’s the silliest thing you’ve ever cried at?',
    'What’s the worst thing about living with you?',
    'What’s your plan if zombies turn up?',
    'Who would play you in a film?',
    'What’s the worst customer service you’ve ever had?',
    'What was your favourite telly when you were little?',
    'What’s the best advice you’ve ever ignored?',
    'Tell us about a pet you’ve known.',
    'What’s the most you’ve ever embarrassed yourself?',
    'What do you always forget?',
    'What’s a rule you think is stupid?',
    'What happened at the last party you went to?',
    'What’s the worst thing you’ve ever cooked?',
    'What’s in your bag or your pockets, and why?',
    'What’s the longest you’ve ever queued for something?',
    'What would your perfect birthday be?',
    'What’s a lie you told as a child?',
    'What’s the strangest thing in your house?',
    'What sport should be stopped, and why?',
    'What’s the last thing you bought and regretted?',
    'Tell us about somebody you met on a train, bus or plane.',
    'What’s going to happen to all of us in ten years?'
  ];
  var RESCUES = [
    'Why, though?', 'Whose fault was it?', 'Who were you with?', 'What did you say to them?',
    'What happened next?', 'Would you do it again?', 'How did that make you feel?', 'What did it cost?',
    'Where was this?', 'What would your mum say?', 'Who else knows about this?', 'What should you have done?'
  ];
  // Six at a time. Exempt from the word and length limits.
  var IDEAS = [
    'literally', 'to be fair', 'my mum', 'obviously', 'I’m not being funny', 'nightmare',
    'basically', 'no offence', 'mate', 'honestly', 'do you know what I mean', 'my boss',
    'at the end of the day', 'apparently', 'lovely', 'to be honest', 'random', 'absolutely',
    'not gonna lie', 'actually', 'amazing', 'fair enough', 'ridiculous', 'back in the day'
  ];
  // Words everybody says, so catching one proves nothing.
  var COMMON = ('the and like yes yeah yep yup nope not just really good bad okay but you your yours she her hers him his they them their '
    + 'this that these those there here what when where why who how which was were are been being have has had did does done '
    + 'don’t didn’t can can’t could would should will won’t with from for about into out over then than because some any all more most much many lot very too also '
    + 'get got getting say said says think know want went going gone go make made see saw time day people thing things something one two '
    + 'well now it’s i’m that’s the other our ours its i’ve').split(' ');
  // Slurs, in rot13 so the page does not print them. Swearing is allowed.
  var SLURS = ('avttre avttn snttbg snt qlxr genaal cnxv puvax fcvp xvxr jbt pbba ergneq ergneqrq fcnfgvp fcnm zbat tbyyvjbt cvxrl tlccb jrgonpx gneq furznyr ubzb cnxvf enturnq fnzob qnexvr ynqlobl obatybat qntb tbbx jbc tbyyl puvaxl xnssve').split(' ')
    .map(function (w) { return w.replace(/[a-z]/g, function (c) { return String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97); }); });

  function tidy(t) { return String(t).replace(/[–—]/g, ' ').replace(/'/g, '’').replace(/\s+/g, ' ').trim(); }
  // "Mum", "mums" and "mum's" are one word here: the rules count them as one.
  function stem(w) { w = w.replace(/’s$/, ''); return w.length > 3 && !/ss$/.test(w) ? w.replace(/s$/, '') : w; }
  function same(t) {
    return tidy(t).toLowerCase().split(' ').map(function (w) { return stem(w.replace(/[^\p{L}\p{N}’]/gu, '')).replace(/’/g, ''); }).filter(Boolean).join(' ');
  }
  function isIdea(t) { var k = same(t); return IDEAS.some(function (i) { return same(i) === k; }); }

  // Why a bet cannot go in: '', 'short', 'long', 'common', 'taken' or 'rude'.
  function problem(text, taken) {
    var t = tidy(text), low = t.toLowerCase(), parts = low.split(' ');
    if ((t.match(/\p{L}/gu) || []).length < LETTERS) return 'short';
    if (parts.some(function (w) { var b = w.replace(/[^\p{L}]/gu, ''); return SLURS.indexOf(b) >= 0 || SLURS.indexOf(b.replace(/s$/, '')) >= 0; })) return 'rude';
    if (!isIdea(t)) {
      if (parts.length > WORDS) return 'long';
      if (t.length > CHARS) return 'letters';
      // Only alone: "you know" is a proper habit, "you" is not
      if (parts.length < 2 && COMMON.indexOf(low.replace(/[^\p{L}’]/gu, '')) >= 0) return 'common';
    }
    return (taken || []).some(function (w) { return same(w) === same(t); }) ? 'taken' : '';
  }

  // Who bets, in the order the phone goes round, starting after the Talker.
  // 3 players: two people, two words each. 4 or 5: one word each. 6 to 10: three
  // teams of neighbours, so the phone is only passed three times and the board
  // never holds more than three words when the room is big.
  function teams(ids, talker) {
    var at = ids.indexOf(talker), round = ids.slice(at + 1).concat(ids.slice(0, at));
    var groups = round.length > 4 ? 3 : round.length, out = [], from = 0;
    for (var g = 0; g < groups; g++) {
      var size = Math.ceil((round.length - from) / (groups - g));
      out.push({ ids: round.slice(from, from + size), words: ids.length === 3 ? 2 : 1 });
      from += size;
    }
    return out;
  }

  // A random index not used yet; starts again once all have been.
  function pick(total, used, rnd) {
    var left = [];
    for (var i = 0; i < total; i++) if (used.indexOf(i) < 0) left.push(i);
    if (!left.length) { used.length = 0; return pick(total, used, rnd); }
    var got = left[Math.min(left.length - 1, Math.floor(rnd() * left.length))];
    used.push(got);
    return got;
  }

  // Points from one turn, by player id. The Talker gets one for going up.
  function points(bets, talker) {
    var out = {};
    out[talker] = 1;
    bets.forEach(function (b) { b.team.forEach(function (id) { out[id] = (out[id] || 0) + b.n; }); });
    return out;
  }

  function list(names) {
    return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }
  function headline(bets, talker, nameOf) {
    var hit = bets.filter(function (b) { return b.n > 0; }), twice = bets.filter(function (b) { return b.n > 1; });
    if (!hit.length) return 'Nobody got ' + talker + '. Annoying.';
    if (hit.length === bets.length) return talker + ' said the lot.';
    if (twice.length) return list(twice[0].team.map(nameOf)) + ' got ' + talker + ' twice.';
    return talker + ' said ' + (hit.length === 1 ? 'one' : hit.length) + ' of them.';
  }
  function winners(players) {
    var top = Math.max.apply(null, players.map(function (p) { return p.pts; }));
    return { pts: top, names: players.filter(function (p) { return p.pts === top; }).map(function (p) { return p.name; }) };
  }
  function shareText(bets, talker, url) {
    return ['What ' + talker + ' always says, according to friends:', '']
      .concat(bets.map(function (b) { return '- ' + b.w + (b.n ? ' (GOT YOU' + (b.n > 1 ? ' TWICE)' : ')') : ''); }))
      .concat(['', 'What would they bet on you? ' + url]).join('\n');
  }

  return {
    MIN: MIN, MAX: MAX, SECS: SECS, QUESTIONS: QUESTIONS, RESCUES: RESCUES, IDEAS: IDEAS,
    tidy: tidy, same: same, problem: problem, teams: teams, pick: pick, points: points,
    list: list, headline: headline, winners: winners, shareText: shareText
  };
});
