// Pages for .tools/occasion-pages/build.mjs (11 Dec 2026).
// Every card below is copied word for word from a card the site already
// publishes (an English page or js/questions*.js on origin/main); the build
// refuses any that is not. Never type a new card here and never reword one.
// House rules for every string: no em or en dashes, no drink words, no
// "drinking game", no age rating, never a total card count for the app
// (say "thousands"), "Free to start" for the app, UK spelling on the UK
// pages and US wording on the US ones.

const listHeads = (occ) => ({
  mlt: `Most Likely To for ${occ}`,
  nhie: `Never Have I Ever for ${occ}`,
  wyr: `Would You Rather for ${occ}`,
  tod: `Truth or Dare for ${occ}`,
});

export const PAGES = [
  // ------------------------------------------------------------ hen do (UK)
  {
    slug: 'hen-do-games', kind: 'existing', tag: 'site-hen-gen', label: 'hen do', bumpLastmod: '2026-12-11',
    toolNote: 'Free to start, no sign-up. Pick a game and tap: real cards from the Antics app, shuffled for a hen do.',
    decks: {
      mlt: [
        'Turn up late to their own wedding.',
        'Cry at a stranger’s wedding.',
        'Grab the mic at a wedding, uninvited.',
        'End up in the family photos at a stranger’s wedding.',
        'Get married in Vegas.',
        'Get married first.',
        'Have a breakdown over the group holiday spreadsheet.',
        'Lose their phone tonight.',
        'Be the last one dancing when the lights come on.',
        'Show up to brunch in last night’s outfit and own it.',
        'Say goodbye, then stay another hour.',
        'Still be getting ready when the taxi’s outside.',
      ],
      nhie: [
        'Sent a message to the group chat that was meant for one person.',
        'Said “I’m five minutes away” before leaving the house.',
        'Rehearsed a “casual” text for twenty minutes.',
        'Left someone on read for a week, then opened with “omg just seen this”.',
        'Pretended to like a friend’s partner I couldn’t stand.',
        'Hidden the good snacks before guests arrived.',
        'Lost an item of clothing on a night out, never to be seen again.',
        'Returned clothes after wearing them on a night out.',
        'Practised faces in my front camera.',
        'Posted a story for exactly one person to see.',
        'Been caught singing my heart out in the car at a red light.',
        'Worn an outfit purely because one specific person would be there.',
      ],
      wyr: [
        'Your ex plans your wedding, or your boss plans your last night of freedom?',
        'Your mum joins the group chat, or the group chat gets dinner with your mum monthly?',
        'Marry for mad love, always broke, or marry for money, always bored?',
        'Plan the entire group holiday alone, or control nothing on it, including your own suitcase?',
        'Every group photo, you blink, or every solo photo, someone photobombs?',
        'Your best friend knows every secret, or a stranger online knows every secret?',
        'Unsend one message from your past, but everyone’s notified you did, or leave it out there forever?',
        'Have to sing everything you say, or have to dance everywhere you walk?',
        'Five-star holidays with your family only, or camping with your mates?',
        'Always get the aux and the pressure, or never touch the aux again?',
      ],
      tod: [
        'Which two people in this room would make the best couple?',
        'What’s the worst date you’ve ever been on?',
        'Who was your first crush, and how bad was it?',
        'What’s your guilty-pleasure song? Bonus points: sing a line.',
        'What’s the most embarrassing thing a family member has done in front of your friends?',
        'What’s your honest review of the last party this group threw?',
        "What was your honest first impression of the player on your left?",
        'Tell the group your honest first impression of everyone here, one by one.',
        'Do your best impression of the player on your left.',
        'Invent a dance move, teach it, everyone performs it.',
        'Do your best catwalk across the room and back. Commit to it.',
        'Give a heartfelt acceptance speech for an award you invent on the spot.',
        'Hold eye contact with the player across from you for 60 seconds without laughing.',
        'Let the group pose you for a photo on YOUR phone. It becomes your lock screen for the night.',
      ],
    },
  },

  // ------------------------------------------------------------ stag do (UK)
  {
    slug: 'stag-do-games', kind: 'existing', tag: 'site-stag-gen', label: 'stag do', bumpLastmod: '2026-12-11',
    toolNote: 'Free to start, no sign-up. Pick a game and tap: real cards from the Antics app, shuffled for a stag do.',
    decks: {
      mlt: [
        'Get kicked off a plane.',
        'Accidentally smuggle fruit through customs and worry about it for years.',
        'Lose a fight with a seagull over chips.',
        'Get a standing ovation at karaoke from strangers.',
        'Ask the DJ for a song, get rejected, and ask again.',
        'Get banned from a quiz night for being too competitive.',
        'Stay emotional about a football result for a week.',
        'Turn a ten-minute story into forty.',
        'Have their card declined buying a Freddo.',
        'Start a small fire making instant noodles.',
        'Handle an emergency brilliantly, then faint afterwards.',
        'Get a tattoo on holiday. Of the holiday.',
      ],
      nhie: [
        'Told a taxi driver my entire life story.',
        'Invented a whole backstory for myself on a night out.',
        'Missed a flight, bus or train because I was asleep.',
        'Slept on an airport floor and called it travelling.',
        'Claimed I’d “done” a country I only changed flights in.',
        'Greeted hotel staff in the wrong language, confidently.',
        'Got on public transport going the wrong way and committed to it.',
        'Said “I know a shortcut” and made everything worse.',
        'Refused to ask for directions out of pride.',
        'Chased a mate for £3 by bank transfer.',
        'Won a family game night and been unbearable about it.',
        'Injured myself trying to impress someone.',
      ],
      wyr: [
        'Your ex plans your wedding, or your boss plans your last night of freedom?',
        'Free festival tickets for life, but always alone, or pay double, bring everyone?',
        'Never be able to whisper again, or never be able to shout, including at football?',
        'Ten grand right now, or a hundred a week for life?',
        'One free flight anywhere every year, middle seat, or first class, but only to places you’ve been?',
        'Speak only in your hometown’s strongest accent, or speak only in the poshest accent going, permanently?',
        'Deep life-chat with every taxi driver, or total silence, every ride, forever?',
        'Your funeral is a roast, or a musical?',
        'Get a tattoo chosen by this group right now, or delete one app chosen by this group forever?',
        'Free taxis for life, or free takeaways for life?',
        'Swap voices with the person opposite for a week, or swap camera rolls?',
      ],
      tod: [
        'What’s the most embarrassed you’ve ever been, on a scale of one to A&E?',
        'What’s your worst holiday meltdown story?',
        'What’s the most trouble you ever got in at school?',
        'What’s your biggest overreaction to losing a game?',
        'What did you want to be at age ten, and what went wrong?',
        'Which of your stories has this room definitely heard twice?',
        'Do your best impression of the group chat as a single person.',
        'Make up a 30-second rap about the person on your left.',
        'Speak in an accent chosen by the group until your next turn.',
        'Let the group rename you for the rest of the game. Respond only to that name.',
        'Say the months of the year in alphabetical order, under thirty seconds.',
        'Do 10 push-ups. Knees allowed, dignity optional.',
        'Become a waiter and take everyone’s order, fully in character.',
      ],
    },
  },
];
