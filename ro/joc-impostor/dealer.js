// TEMPORARY COPY of /imposter-game/dealer.js (31 Dec 2026) with one added block,
// COPY_INTL.ro. When the page is kept, move that block into the shared file, load
// /imposter-game/dealer.js here like every other language, and delete this copy.
// Imposter dealer for anticsapp.com/imposter-game/ (4 Oct 2026).
//
// One phone, passed round, the app's own flow: pass screen, tap to see your
// role, hand it on, talk it out, reveal. After every third finished round a
// wall offers the app (the /play/ pattern), and "Play three more rounds"
// carries on.
//
// WORDS come from /imposter-game/words.json, written by
// ops/export-imposter-web-words.mjs in the app repo: the free app decks the
// site already publishes on its category pages, minus retired words, easy
// hints only. They are fetched as data and only ever reach the page through
// textContent, never as markup or script.
//
// MEASUREMENT: no new event names. play_started (once per block of three
// rounds) and play_wall_reached (when the wall shows), with game 'imposter',
// exactly the beacon /play/ sends. players, deck and hint ride play_started
// as extra props; see the contract delta drafted in the app repo's
// ops/site-imposter-game-2026-10-04.md.
//
// LANGUAGES (5 Oct 2026). /es/juego-del-impostor/ and /pt/jogo-do-impostor/
// load this same file. Each says what it is on the dealer element itself:
// data-lang ('es' or 'pt') picks COPY_INTL below, data-words its word file,
// data-code its default install tag. The English page sets none of them and
// deals exactly as before. Every page now adds `lang` ('en', 'es', 'pt') to
// both beacons, so a read can split the three (ops/site-imposter-es-pt-2026-10-05.md).
// From 10 Oct 2026 data-lang also takes 'de', 'fr', 'it', 'nl', 'pl' and 'cs',
// which then ride the same `lang` prop (contract delta A-68 in the app repo);
// any other value, or none, is the English dealer.
(function () {
  'use strict';

  var MIN_PLAYERS = 3;          // the app's MIN_PLAYERS
  var MAX_PLAYERS = 12;         // the app's MAX_PLAYERS
  var ROUNDS_PER_BLOCK = 3;     // the wall comes after the third finished round
  var WORDS_URL = '/imposter-game/words.json';

  // Dynamic copy. Lines marked APP are the app's own strings (strings.en.ts,
  // imposter.*); the rest are new and go to Guy by number with the page copy.
  var COPY = {
    deal: function (n) { return 'Deal the round (' + n + ' players)'; },      // APP deal
    player: function (n) { return 'Player ' + n; },                           // APP playerN
    round: function (n) { return 'Round ' + n; },
    category: function (name) { return 'Category: ' + name; },               // APP categoryOnCard
    yourWord: 'Your secret word',                                             // APP yourWordIs
    youreAt: 'You’re at',                                                // APP youreAt
    wordBody: 'Talk around it without ever saying it. The imposter is listening.',   // APP wordBody
    placeBody: 'Describe it without giving it away. The imposter is listening.',     // APP locationBody
    impTitle: 'You’re the IMPOSTER',                                     // APP imposterTitle
    impBodyWord: 'Everyone else knows the word. Blend in and don’t get caught.',      // APP imposterBodyWord
    impBodyPlace: 'Everyone else knows where they are. Blend in and don’t get caught.', // APP imposterBody
    hintTitle: 'Your hint',                                                   // APP hintTitle
    next: 'Pass to the next player',                                          // APP nextPlayer
    allSeen: 'Everyone has seen theirs',                                      // APP everyoneSeen
    talkWord: 'Going round the circle, everyone describes the word, no saying it! When you’ve heard enough: on three, everyone points at their suspect.', // APP discussBodyWord
    talkPlace: 'Going round the circle, everyone describes where they are, no naming it! When you’ve heard enough: on three, everyone points at their suspect.', // APP discussBody
    starts: function (p) { return p + ' starts'; },                           // APP discussStarter
    wasWord: 'The word was',
    wasPlace: 'The place was',
    hintWas: function (h) { return 'The imposter was working from one clue: "' + h + '".'; }, // APP hintWas
    loadFail: 'Couldn’t load the words. Check your signal and refresh the page.'
  };

  // Spanish (es-419) and Brazilian Portuguese, the app's `es` and `pt`
  // dictionaries. Lines marked APP are strings.es.ts / strings.pt.ts,
  // imposter.*, word for word; the rest are new site copy.
  var COPY_INTL = {
    es: {
      deal: function (n) { return 'Repartir la ronda (' + n + ' jugadores)'; },    // APP deal
      player: function (n) { return 'Jugador ' + n; },                             // APP playerN
      round: function (n) { return 'Ronda ' + n; },
      category: function (name) { return 'Categoría: ' + name; },                 // APP categoryOnCard
      yourWord: 'Tu palabra secreta',                                              // APP yourWordIs
      youreAt: 'Estás en',                                                         // APP youreAt
      wordBody: 'Descríbela sin decirla nunca. El impostor está escuchando.', // APP wordBody
      placeBody: 'Descríbelo sin delatarlo. El impostor está escuchando.',         // APP locationBody
      impTitle: 'Eres el IMPOSTOR',                                                // APP imposterTitle
      impBodyWord: 'Todos los demás conocen la palabra. Camúflate y que no te atrapen.',     // APP imposterBodyWord
      impBodyPlace: 'Todos los demás saben dónde están. Camúflate y que no te atrapen.', // APP imposterBody
      hintTitle: 'Tu pista',                                                       // APP hintTitle
      next: 'Pásalo al siguiente jugador',                                         // APP nextPlayer
      allSeen: 'Ya todos vieron el suyo',                                          // APP everyoneSeen
      talkWord: 'En círculo, cada quien describe la palabra, ¡sin decirla! Cuando hayan oído suficiente: a la cuenta de tres, todos señalan a su sospechoso.', // APP discussBodyWord
      talkPlace: 'En círculo, cada quien describe dónde está, ¡sin nombrarlo! Cuando hayan oído suficiente: a la cuenta de tres, todos señalan a su sospechoso.', // APP discussBody
      starts: function (p) { return 'Empieza ' + p; },                             // APP discussStarter
      wasWord: 'La palabra era',
      wasPlace: 'El lugar era',
      hintWas: function (h) { return 'El impostor solo tenía una pista: "' + h + '".'; }, // APP hintWas
      loadFail: 'No se pudieron cargar las palabras. Revisa tu conexión y recarga la página.'
    },
    pt: {
      deal: function (n) { return 'Distribuir a rodada (' + n + ' jogadores)'; },  // APP deal
      player: function (n) { return 'Jogador ' + n; },                             // APP playerN
      round: function (n) { return 'Rodada ' + n; },
      category: function (name) { return 'Categoria: ' + name; },                 // APP categoryOnCard
      yourWord: 'Sua palavra secreta',                                             // APP yourWordIs
      youreAt: 'Você está em',                                                     // APP youreAt
      wordBody: 'Dê pistas sem nunca dizer a palavra. O impostor está ouvindo.', // APP wordBody
      placeBody: 'Descreva sem entregar. O impostor está ouvindo.',                // APP locationBody
      impTitle: 'Você é o IMPOSTOR',                                               // APP imposterTitle
      impBodyWord: 'Todo mundo sabe qual é, menos você. Disfarce e não seja pego.', // APP imposterBodyWord
      impBodyPlace: 'Todo mundo sabe onde está, menos você. Disfarce e não seja pego.', // APP imposterBody
      hintTitle: 'Sua dica',                                                       // APP hintTitle
      next: 'Passe para o próximo jogador',                                        // APP nextPlayer
      allSeen: 'Todo mundo já viu',                                          // APP everyoneSeen
      talkWord: 'Em círculo, cada um descreve a palavra, sem dizê-la! Quando tiverem ouvido o suficiente: no três, todo mundo aponta para o suspeito.', // APP discussBodyWord
      talkPlace: 'Em círculo, cada um descreve onde está, sem dizer o nome! Quando tiverem ouvido o suficiente: no três, todo mundo aponta para o suspeito.', // APP discussBody
      starts: function (p) { return p + ' começa'; },                             // APP discussStarter
      wasWord: 'A palavra era',
      wasPlace: 'O lugar era',
      hintWas: function (h) { return 'O impostor tinha só uma pista: "' + h + '".'; }, // APP hintWas
      loadFail: 'Não deu para carregar as palavras. Confira sua conexão e recarregue a página.'
    },
    // German, French, Italian, Dutch, Polish and Czech (10 Oct 2026), the app's
    // de, fr, it, nl, pl and cs dictionaries. Lines marked APP are
    // strings.<lang>.ts, imposter.*, word for word (generated from the
    // dictionaries and checked against them for 1 to 12 players, the Czech
    // plural included); the rest (round, wasWord, wasPlace, loadFail) are new
    // site copy for a native read before publishing.
    de: {
      deal: function (n) { return 'Rollen verteilen (' + n + ' Spieler)'; },  // APP deal
      player: function (n) { return 'Spieler ' + n; },  // APP playerN
      round: function (n) { return 'Runde ' + n; },
      category: function (name) { return 'Kategorie: ' + name; },  // APP categoryOnCard
      yourWord: 'Dein Geheimwort',  // APP yourWordIs
      youreAt: 'Du bist hier',  // APP youreAt
      wordBody: 'Beschreib es, ohne es je zu sagen. Der Imposter hört mit.',  // APP wordBody
      placeBody: 'Beschreib den Ort, ohne ihn zu verraten. Der Imposter hört mit.',  // APP locationBody
      impTitle: 'Du bist der IMPOSTER',  // APP imposterTitle
      impBodyWord: 'Alle anderen kennen das Wort. Bleib unauffällig und lass dich nicht erwischen.',  // APP imposterBodyWord
      impBodyPlace: 'Alle anderen wissen, wo sie sind. Bleib unauffällig und lass dich nicht erwischen.',  // APP imposterBody
      hintTitle: 'Dein Hinweis',  // APP hintTitle
      next: 'Weiter zum nächsten Spieler',  // APP nextPlayer
      allSeen: 'Alle haben ihre Rolle gesehen',  // APP everyoneSeen
      talkWord: 'Reihum beschreiben alle das Wort, ohne es zu sagen! Wenn ihr genug gehört habt: Auf drei zeigen alle auf ihren Verdächtigen.',  // APP discussBodyWord
      talkPlace: 'Reihum beschreiben alle, wo sie sind, ohne den Ort zu nennen! Wenn ihr genug gehört habt: Auf drei zeigen alle auf ihren Verdächtigen.',  // APP discussBody
      starts: function (p) { return p + ' fängt an'; },  // APP discussStarter
      wasWord: 'Das Wort war',
      wasPlace: 'Der Ort war',
      hintWas: function (h) { return 'Der Imposter hatte nur einen Hinweis: „' + h + '“.'; },  // APP hintWas
      loadFail: 'Die Wörter konnten nicht geladen werden. Prüf deine Verbindung und lade die Seite neu.'
    },
    fr: {
      deal: function (n) { return 'Distribuer la manche (' + n + ' joueurs)'; },  // APP deal
      player: function (n) { return 'Joueur ' + n; },  // APP playerN
      round: function (n) { return 'Manche ' + n; },
      category: function (name) { return 'Catégorie : ' + name; },  // APP categoryOnCard
      yourWord: 'Ton mot secret',  // APP yourWordIs
      youreAt: 'Ton lieu secret',  // APP youreAt
      wordBody: 'Tourne autour sans jamais le dire. L’imposteur écoute.',  // APP wordBody
      placeBody: 'Décris-le sans le dévoiler. L’imposteur écoute.',  // APP locationBody
      impTitle: 'Tu es l’IMPOSTEUR',  // APP imposterTitle
      impBodyWord: 'Les autres connaissent le mot. Bluffe sans te faire choper.',  // APP imposterBodyWord
      impBodyPlace: 'Les autres savent où ils sont. Bluffe sans te faire choper.',  // APP imposterBody
      hintTitle: 'Ton indice',  // APP hintTitle
      next: 'Passe au joueur suivant',  // APP nextPlayer
      allSeen: 'Tout le monde a vu le sien',  // APP everyoneSeen
      talkWord: 'Chacun son tour, décrivez le mot sans le dire ! Quand vous en avez assez entendu : à trois, tout le monde pointe son suspect.',  // APP discussBodyWord
      talkPlace: 'Chacun son tour, décrivez où vous êtes sans le nommer ! Quand vous en avez assez entendu : à trois, tout le monde pointe son suspect.',  // APP discussBody
      starts: function (p) { return p + ' commence'; },  // APP discussStarter
      wasWord: 'Le mot était',
      wasPlace: 'Le lieu était',
      hintWas: function (h) { return 'L’imposteur n’avait qu’un indice : « ' + h + ' ».'; },  // APP hintWas
      loadFail: 'Impossible de charger les mots. Vérifie ta connexion et recharge la page.'
    },
    it: {
      deal: function (n) { return 'Distribuisci i ruoli (' + n + ' giocatori)'; },  // APP deal
      player: function (n) { return 'Giocatore ' + n; },  // APP playerN
      round: function (n) { return 'Round ' + n; },
      category: function (name) { return 'Categoria: ' + name; },  // APP categoryOnCard
      yourWord: 'La tua parola segreta',  // APP yourWordIs
      youreAt: 'Sei qui',  // APP youreAt
      wordBody: 'Giraci intorno senza mai dirla. L’impostore sta ascoltando.',  // APP wordBody
      placeBody: 'Descrivilo senza svelarlo. L’impostore sta ascoltando.',  // APP locationBody
      impTitle: 'Sei l’IMPOSTORE',  // APP imposterTitle
      impBodyWord: 'Tutti gli altri sanno qual è. Mimetizzati e non farti scoprire.',  // APP imposterBodyWord
      impBodyPlace: 'Tutti gli altri sanno dove si trovano. Mimetizzati e non farti scoprire.',  // APP imposterBody
      hintTitle: 'Il tuo indizio',  // APP hintTitle
      next: 'Passa al prossimo giocatore',  // APP nextPlayer
      allSeen: 'Tutti hanno visto il proprio ruolo',  // APP everyoneSeen
      talkWord: 'A turno, ognuno descrive la parola, senza dirla! Quando avete sentito abbastanza: al tre, tutti puntano il dito contro il proprio sospettato.',  // APP discussBodyWord
      talkPlace: 'A turno, ognuno descrive dove si trova, senza nominarlo! Quando avete sentito abbastanza: al tre, tutti puntano il dito contro il proprio sospettato.',  // APP discussBody
      starts: function (p) { return 'Inizia ' + p; },  // APP discussStarter
      wasWord: 'La parola era',
      wasPlace: 'Il luogo era',
      hintWas: function (h) { return 'L’impostore aveva un solo indizio: “' + h + '”.'; },  // APP hintWas
      loadFail: 'Impossibile caricare le parole. Controlla la connessione e ricarica la pagina.'
    },
    nl: {
      deal: function (n) { return 'Start de ronde (' + n + ' spelers)'; },  // APP deal
      player: function (n) { return 'Speler ' + n; },  // APP playerN
      round: function (n) { return 'Ronde ' + n; },
      category: function (name) { return 'Categorie: ' + name; },  // APP categoryOnCard
      yourWord: 'Jouw geheime woord',  // APP yourWordIs
      youreAt: 'Jouw locatie',  // APP youreAt
      wordBody: 'Praat eromheen zonder het ooit te zeggen. De bedrieger luistert mee.',  // APP wordBody
      placeBody: 'Beschrijf het zonder het te verklappen. De bedrieger luistert mee.',  // APP locationBody
      impTitle: 'Jij bent de BEDRIEGER',  // APP imposterTitle
      impBodyWord: 'De rest kent het woord. Doe net alsof en zorg dat je niet gesnapt wordt.',  // APP imposterBodyWord
      impBodyPlace: 'De rest weet waar ze zijn. Doe net alsof en zorg dat je niet gesnapt wordt.',  // APP imposterBody
      hintTitle: 'Jouw hint',  // APP hintTitle
      next: 'Geef door aan de volgende speler',  // APP nextPlayer
      allSeen: 'Iedereen heeft gekeken',  // APP everyoneSeen
      talkWord: 'Ga de kring rond en beschrijf om de beurt het woord, zonder het te zeggen! Als jullie genoeg gehoord hebben: op drie wijzen jullie allemaal naar je verdachte.',  // APP discussBodyWord
      talkPlace: 'Ga de kring rond en beschrijf om de beurt waar je bent, zonder het te noemen! Als jullie genoeg gehoord hebben: op drie wijzen jullie allemaal naar je verdachte.',  // APP discussBody
      starts: function (p) { return p + ' begint'; },  // APP discussStarter
      wasWord: 'Het woord was',
      wasPlace: 'De locatie was',
      hintWas: function (h) { return 'De bedrieger had maar één aanwijzing: “' + h + '”.'; },  // APP hintWas
      loadFail: 'De woorden konden niet worden geladen. Controleer je verbinding en herlaad de pagina.'
    },
    pl: {
      deal: function (n) { return 'Rozdaj rundę (' + n + ' ' + (n === 1 ? 'gracz' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'gracze' : 'graczy') + ')'; },  // APP deal
      player: function (n) { return 'Gracz ' + n; },  // APP playerN
      round: function (n) { return 'Runda ' + n; },
      category: function (name) { return 'Kategoria: ' + name; },  // APP categoryOnCard
      yourWord: 'Twoje sekretne słowo',  // APP yourWordIs
      youreAt: 'Twoje miejsce',  // APP youreAt
      wordBody: 'Krąż wokół niego, nigdy go nie wypowiadając. Impostor słucha.',  // APP wordBody
      placeBody: 'Opisz to, nie zdradzając, o co chodzi. Impostor słucha.',  // APP locationBody
      impTitle: 'Jesteś IMPOSTOREM',  // APP imposterTitle
      impBodyWord: 'Wszyscy inni znają słowo. Wtop się w tło i nie daj się złapać.',  // APP imposterBodyWord
      impBodyPlace: 'Wszyscy inni wiedzą, gdzie są. Wtop się w tło i nie daj się złapać.',  // APP imposterBody
      hintTitle: 'Twoja podpowiedź',  // APP hintTitle
      next: 'Podaj telefon następnemu graczowi',  // APP nextPlayer
      allSeen: 'Wszyscy już widzieli swoje',  // APP everyoneSeen
      talkWord: 'Po kolei, w kółko, każdy opisuje słowo, nie wypowiadając go! Gdy uznacie, że wystarczy: na trzy wszyscy wskazują swojego podejrzanego.',  // APP discussBodyWord
      talkPlace: 'Po kolei, w kółko, każdy opisuje, gdzie jest, nie nazywając tego! Gdy uznacie, że wystarczy: na trzy wszyscy wskazują swojego podejrzanego.',  // APP discussBody
      starts: function (p) { return 'Zaczyna ' + p; },  // APP discussStarter
      wasWord: 'Sekretne słowo to',
      wasPlace: 'Sekretne miejsce to',
      hintWas: function (h) { return 'Podpowiedź impostora: „' + h + '”.'; },  // APP hintWas
      loadFail: 'Nie udało się wczytać słów. Sprawdź połączenie i odśwież stronę.'
    },
    cs: {
      deal: function (n) { return 'Rozdat kolo (' + n + ' ' + (n === 1 ? 'hráč' : n < 5 ? 'hráči' : 'hráčů') + ')'; },  // APP deal
      player: function (n) { return 'Hráč ' + n; },  // APP playerN
      round: function (n) { return 'Kolo ' + n; },
      category: function (name) { return 'Kategorie: ' + name; },  // APP categoryOnCard
      yourWord: 'Tvoje tajné slovo:',  // APP yourWordIs
      youreAt: 'Tvoje místo:',  // APP youreAt
      wordBody: 'Popiš ho, ale nikdy ho nevyslov. Podvodník poslouchá.',  // APP wordBody
      placeBody: 'Popiš to, ale neprozraď to. Podvodník poslouchá.',  // APP locationBody
      impTitle: 'Jsi PODVODNÍK',  // APP imposterTitle
      impBodyWord: 'Všichni ostatní to slovo znají. Splyň s davem a nenech se chytit.',  // APP imposterBodyWord
      impBodyPlace: 'Všichni ostatní vědí, kde jsou. Splyň s davem a nenech se chytit.',  // APP imposterBody
      hintTitle: 'Tvoje nápověda',  // APP hintTitle
      next: 'Pošli dalšímu hráči',  // APP nextPlayer
      allSeen: 'Všichni už viděli svou roli',  // APP everyoneSeen
      talkWord: 'V kruhu postupně každý popíše slovo, ale nevysloví ho! Až uslyšíte dost: na tři všichni ukážou na podezřelého.',  // APP discussBodyWord
      talkPlace: 'V kruhu postupně každý popíše, kde je, ale místo nepojmenuje! Až uslyšíte dost: na tři všichni ukážou na podezřelého.',  // APP discussBody
      starts: function (p) { return p + ' začíná'; },  // APP discussStarter
      wasWord: 'Tajné slovo bylo',
      wasPlace: 'Tajné místo bylo',
      hintWas: function (h) { return 'Jediná stopa pro podvodníka: „' + h + '“.'; },  // APP hintWas
      loadFail: 'Slova se nepodařilo načíst. Zkontroluj připojení a obnov stránku.'
    },
    // Romanian (31 Dec 2026, language test). The app has NO Romanian, so none
    // of these are app strings: all new site copy, for a native read.
    // \u2060 (word joiner) after a hyphen: without it a narrow phone splits "și-a" or "prefă-te" across two lines.
    ro: {
      deal: function (n) { return 'Împarte rolurile (' + n + ' jucători)'; },
      player: function (n) { return 'Jucătorul ' + n; },
      round: function (n) { return 'Runda ' + n; },
      category: function (name) { return 'Categorie: ' + name; },
      yourWord: 'Cuvântul secret',
      youreAt: 'Locul secret',
      wordBody: 'Descrie-\u2060l fără să-\u2060l spui. Impostorul ascultă.',
      placeBody: 'Descrie-\u2060l fără să-\u2060l dai de gol. Impostorul ascultă.',
      impTitle: 'Tu ești IMPOSTORUL',
      impBodyWord: 'Toți ceilalți știu cuvântul. Prefă-\u2060te că îl știi și tu și nu te da de gol.',
      impBodyPlace: 'Toți ceilalți știu locul. Prefă-\u2060te că îl știi și tu și nu te da de gol.',
      hintTitle: 'Indiciul tău',
      next: 'Dă telefonul următorului jucător',
      allSeen: 'Toată lumea și-\u2060a văzut rolul',
      talkWord: 'Pe rând, fiecare descrie cuvântul, fără să-\u2060l spună! Când ați auzit destul, numărați până la trei și arătați toți cu degetul spre suspect.',
      talkPlace: 'Pe rând, fiecare descrie locul, fără să-\u2060l numească! Când ați auzit destul, numărați până la trei și arătați toți cu degetul spre suspect.',
      starts: function (p) { return p + ' începe'; },
      wasWord: 'Cuvântul era',
      wasPlace: 'Locul era',
      hintWas: function (h) { return 'Impostorul avea un singur indiciu: „' + h + '”.'; },
      loadFail: 'Cuvintele nu s-\u2060au încărcat. Verifică conexiunea și reîncarcă pagina.'
    }
  };

  function $(id) { return document.getElementById(id); }
  var root = $('idl');
  if (!root) return;

  var LANG = root.getAttribute('data-lang');
  if (!COPY_INTL.hasOwnProperty(LANG)) LANG = 'en';
  else COPY = COPY_INTL[LANG];
  var wordsAttr = root.getAttribute('data-words') || '';
  if (/^\/[a-z0-9\/-]+\.json$/.test(wordsAttr)) WORDS_URL = wordsAttr;
  var codeAttr = root.getAttribute('data-code') || '';
  var DEFAULT_CODE = /^[a-z0-9-]{1,32}$/.test(codeAttr) ? codeAttr : 'site-imposter-play';

  // --- promoter passthrough, exactly as /play/ does it ----------------------
  // /imposter-game/?c=<code>&o=<OFFER> carries a campaign code (and a flyer's
  // free week) onto the wall's install button. Same sanitising and the same
  // sessionStorage key as /play/, so a visitor who came in through a promoter
  // link keeps their offer across both pages. No code: site-imposter-play
  // (site-imposter-es / site-imposter-pt on those pages, from data-code).
  var promo = { code: null, offer: null };
  try {
    var q = location.search.toLowerCase();
    var mc = /[?&]c=([a-z0-9-]{1,32})(&|$)/.exec(q);
    var mo = /[?&]o=([a-z0-9]{1,20})(&|$)/.exec(q);
    if (mc) promo.code = mc[1];
    if (mo) promo.offer = mo[1].toUpperCase();
    if (promo.code || promo.offer) sessionStorage.setItem('anticsPlayPromo', JSON.stringify(promo));
    else { var saved = sessionStorage.getItem('anticsPlayPromo'); if (saved) promo = JSON.parse(saved) || promo; }
  } catch (e) {}
  (function applyPromo() {
    var code = /^[a-z0-9-]{1,32}$/.test(promo.code || '') ? promo.code : null;
    var offer = /^[A-Z0-9]{1,20}$/.test(promo.offer || '') ? promo.offer : null;
    promo.code = code; promo.offer = offer;
    $('idl-get').href = '/get/?c=' + (code || DEFAULT_CODE) + (offer ? '&o=' + offer : '');
    // The page's other app links (a[data-promo-get]) keep their own tag, and
    // carry the promoter's code and offer when the visit has them.
    Array.prototype.forEach.call(document.querySelectorAll('a[data-promo-get]'), function (a) {
      if (code) a.href = '/get/?c=' + code + (offer ? '&o=' + offer : '');
      else if (offer) a.href = a.getAttribute('href') + '&o=' + offer;
    });
    if (offer && /iphone|ipad|ipod/i.test(navigator.userAgent)) $('idl-offer').hidden = false;
  })();

  // --- beacon, the /play/ shape: no identifiers, one random id per visit ----
  var PLAY_SID = 'web-' + Math.random().toString(36).slice(2, 10);
  function beacon(name, props) {
    // Only the live site reports: a local or preview copy of the page sends
    // nothing, so test runs never reach the production sink (review W6).
    if (!/(^|\.)anticsapp\.com$/.test(location.hostname)) return;
    try {
      fetch('https://amioohsgipjzagmclwle.supabase.co/functions/v1/ingest-events', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', 'x-antics-key': '3ee624f1eea2a9e2b1f6aa66955369e4a4942134f46ac504' },
        body: JSON.stringify({ events: [{ name: name, props: props, ts: new Date().toISOString(), sessionId: PLAY_SID, appVersion: 'site', platform: 'web' }] })
      }).catch(function () {});
    } catch (e) {}
  }

  // --- words ---------------------------------------------------------------
  var decks = null;
  var loading = null;
  function isText(s) { return typeof s === 'string' && s.length > 0 && s.length <= 80; }
  function load() {
    if (decks) return Promise.resolve(decks);
    if (loading) return loading;
    loading = fetch(WORDS_URL, { credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (data) {
        var out = [];
        (data && data.decks || []).forEach(function (d) {
          if (!d || !isText(d.id) || !isText(d.name) || !Array.isArray(d.words)) return;
          var words = d.words.filter(function (w) {
            return Array.isArray(w) && isText(w[0]) && (w[1] === '' || isText(w[1]));
          });
          if (words.length) out.push({ id: d.id, name: d.name, kind: d.kind === 'place' ? 'place' : 'word', words: words, queue: null });
        });
        if (!out.length) throw new Error('no words');
        out.forEach(function (d) {
          var q = kept && kept.left && kept.left[d.id];
          if (Array.isArray(q) && q.every(function (i) { return whole(i, 0, d.words.length - 1); })) d.queue = q;
        });
        decks = out;
        return decks;
      })
      .catch(function (e) { loading = null; throw e; });
    return loading;
  }
  load().catch(function () {});   // start early; a failure is retried on Deal

  function shuffle(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = a.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var t = a[j]; a[j] = a[k]; a[k] = t;
    }
    return a;
  }
  function rand(n) { return Math.floor(Math.random() * n); }

  // No repeats within a visit: each deck deals from its own shuffled queue
  // (null until first used) and reshuffles only once every word has been out.
  function left(deck) { return deck.queue ? deck.queue.length : deck.words.length; }
  function drawFrom(deck) {
    if (!deck.queue || !deck.queue.length) deck.queue = shuffle(deck.words.length);
    return deck.words[deck.queue.pop()];
  }
  // Mix it up: a deck is picked in proportion to the words it has left, so the
  // whole pool goes round once before anything repeats. (The app weights by
  // deck size and keeps its no-repeat memory per deck on the phone.)
  function pickDeck(id) {
    if (id !== 'mix') {
      for (var i = 0; i < decks.length; i++) if (decks[i].id === id) return decks[i];
    }
    var total = 0;
    decks.forEach(function (d) { total += left(d); });
    if (total === 0) {
      decks.forEach(function (d) { d.queue = null; });
      decks.forEach(function (d) { total += left(d); });
    }
    var roll = Math.random() * total;
    for (var j = 0; j < decks.length; j++) {
      roll -= left(decks[j]);
      if (roll < 0) return decks[j];
    }
    return decks[decks.length - 1];
  }

  // --- state ---------------------------------------------------------------
  var state = {
    players: 5,              // the app's default
    deckId: 'mix',
    hintOn: true,            // the app's default
    roundNo: 0,              // rounds dealt this visit
    blockOpen: false,        // a block of three has started and not hit the wall
    blockRounds: 0,          // finished rounds in the open block
    round: null,             // { deck, word, hint, imposter, starter }
    turn: 0
  };

  var screens = ['setup', 'pass', 'secret', 'talk', 'result', 'wall'];
  // DOUBLE-TAP GUARD. A quick second tap on "Pass to the next player" would
  // otherwise land on the next screen's "Tap to see your role" and show the
  // NEXT player's role to the one still holding the phone. Every button on a
  // fresh screen ignores taps for a moment after it appears.
  var shownAt = 0;
  var SETTLE_MS = 450;
  function settled() { return Date.now() - shownAt >= SETTLE_MS; }
  // The same for the rest of the page (24 Dec 2026). Screens differ in height,
  // so the second tap of a double tap can land on a link that has just moved
  // up under the finger (the word lists, the language row) and take the phone
  // off the page mid-round. Until the new screen settles, the page takes no
  // taps at all. shownAt is 0 until the first deal, so nothing is held before.
  document.addEventListener('click', function (e) {
    if (settled()) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  // LAYOUT ONLY (design pass, 5 Oct 2026): where the dealer sits on screen.
  // The visible area ends above the phone install bar when it shows. Once a
  // round is under way the panel is brought to the top of the screen if it
  // starts low or runs past the bottom, so every turn (the role card, the
  // reveal) plays without scrolling. On wide screens the panel is pinned in
  // the right rail and never moves. Back on setup only the old rule applies.
  // A tucked bar (below) is off the screen and counts as no bar.
  function visibleBottom() {
    var bar = document.querySelector('.installbar');
    if (bar && !bar.classList.contains('is-tucked') && bar.getBoundingClientRect().height > 0) {
      return Math.min(bar.getBoundingClientRect().top - 8, window.innerHeight);
    }
    return window.innerHeight;
  }

  // INSTALL BAR (7 Nov 2026, PLAN A1): while the dealer is 40 percent or more
  // in view the floating install bar tucks away (.is-tucked, css/site.css
  // section 21), so "Deal the round" and every turn's button are never under
  // it; scroll past the dealer and it comes back. The generator
  // (/js/generator.js) and /four-kings-online/ run the same rule.
  // The bar has other owners (/js/deal.js tucks it at the closing box): each
  // writes only its own word in the bar's data-tuck list, "imposter" here,
  // and .is-tucked is on while the list is not empty (the same tuck() as
  // /js/deal.js), so no owner can untuck what another still needs tucked.
  (function tuckBar() {
    var bar = document.querySelector('.installbar');
    if (!bar || !('IntersectionObserver' in window)) return;
    function tuck(on, still) {
      var list = (bar.getAttribute('data-tuck') || '').split(' ').filter(Boolean);
      var i = list.indexOf('imposter');
      if (on && i < 0) list.push('imposter');
      if (!on && i > -1) list.splice(i, 1);
      if (list.length) bar.setAttribute('data-tuck', list.join(' '));
      else bar.removeAttribute('data-tuck');
      if (bar.classList.contains('is-tucked') === list.length > 0) return;
      if (still) bar.style.transition = 'none';
      bar.classList.toggle('is-tucked', list.length > 0);
      if (still) { void bar.offsetWidth; bar.style.transition = ''; }
    }
    // On arrival the bar starts where it belongs, with no slide.
    var r = root.getBoundingClientRect();
    var seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    if (r.height > 0 && seen / r.height >= 0.4) tuck(true, true);
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      tuck(e.isIntersecting && e.intersectionRatio >= 0.399);
    }, { threshold: [0, 0.4, 1] }).observe(root);
  })();

  // THE BIG WORD (7 Nov 2026): the secret word, the imposter line and the
  // reveal are set large (css/site.css section 25). A word too long for the
  // card at that size (a German compound, "l'IMPOSTEUR") steps down until
  // its longest word fits on one line, rather than breaking mid-word.
  // 7 Nov 2026 review (L2): the floor is 16px, not 22px ("Ein
  // Junggesellinnenabschied" broke as "...abschie / d" at 22px on a 360px
  // phone; it sets at 19.2px there), and the test is splitsAWord below. The
  // old test (scrollWidth more than 1px past clientWidth) passed 20 of the
  // 227 long words in the nine decks at 360px that the browser then broke
  // mid-word ("Kohlensäur / e", "La bibliothèqu / e"): those widths are
  // whole pixels, and a word a fraction too wide still breaks. A word that
  // fits stops at its first size, so no word that fitted has moved.
  function fitBig(el) {
    el.style.fontSize = '';
    if (!el.clientWidth) return;
    var size = parseFloat(getComputedStyle(el).fontSize);
    var floor = 16;
    while (size > floor && splitsAWord(el)) {
      size -= 2;
      el.style.fontSize = size + 'px';
    }
  }
  // True when a word is too wide for the line: first measured with breaking
  // inside words switched off (.is-fitting), then, for the fraction of a
  // pixel that test cannot see, by finding a line that starts inside a word.
  function splitsAWord(el) {
    el.classList.add('is-fitting');
    var over = el.scrollWidth > el.clientWidth;
    el.classList.remove('is-fitting');
    if (over) return true;
    var t = el.firstChild;
    if (!t || t.nodeType !== 3) return false;
    var range = document.createRange(), top = null, prev = '';
    for (var i = 0; i < t.length; i++) {
      var ch = t.data.charAt(i);
      range.setStart(t, i);
      range.setEnd(t, i + 1);
      var box = range.getClientRects()[0];
      if (box) {
        // a new line is a drop of a whole line; half a glyph's height
        // ignores sub-pixel jitter within one line
        if (top !== null && box.top - top > box.height / 2 && !/[\s-]/.test(prev) && !/\s/.test(ch)) return true;
        if (!/\s/.test(ch)) top = box.top;
      }
      prev = ch;
    }
    return false;
  }
  function show(name, focusId) {
    shownAt = Date.now();
    screens.forEach(function (s) { $('idl-' + s).hidden = (s !== name); });
    bringIn(name);
    if (focusId) { try { $(focusId).focus({ preventScroll: true }); } catch (e) {} }
  }
  function bringIn(name) {
    var r = root.getBoundingClientRect();
    var bottom = visibleBottom();
    var off = r.top < 0 || r.top > window.innerHeight * 0.6;
    if (name !== 'setup') off = off || r.top > bottom * 0.25 || r.bottom > bottom;
    if (off) {
      try { root.scrollIntoView({ block: 'start' }); } catch (e) { root.scrollIntoView(true); }
    }
  }

  // --- a refresh (1 Jan 2027) --------------------------------------------------
  // Players, category and hint are kept for this tab only (sessionStorage), and
  // so is a round whose cards are all face down: a refresh carries on at "pass
  // the phone to Player N" or at the talking. The round is let go the moment a
  // card is turned over or the imposter is revealed, so a refresh never shows a
  // role, and nobody can look at a card, refresh and leave no trace.
  var KEEP = 'antics-imposter ' + location.pathname;
  // The words still to come, by number, so a refresh does not repeat a word.
  function wordsLeft() {
    if (!decks) return (kept && kept.left) || {};
    var out = {};
    decks.forEach(function (d) { if (d.queue) out[d.id] = d.queue; });
    return out;
  }
  function keep(at) {
    var r = state.round;
    try {
      sessionStorage.setItem(KEEP, JSON.stringify({
        players: state.players, deck: state.deckId, hint: state.hintOn, left: wordsLeft(),
        round: at ? {
          at: at, turn: state.turn, no: state.roundNo, done: state.blockRounds,
          name: r.deck.name, kind: r.deck.kind, word: r.word, hint: r.hint, imposter: r.imposter, starter: r.starter
        } : null
      }));
    } catch (e) {}
  }
  var kept = null;
  try { kept = JSON.parse(sessionStorage.getItem(KEEP)); } catch (e) {}
  function whole(n, min, max) { return typeof n === 'number' && n % 1 === 0 && n >= min && n <= max; }
  if (kept && whole(kept.players, MIN_PLAYERS, MAX_PLAYERS)) {
    state.players = kept.players;
    $('idl-hint').checked = kept.hint !== false;
    Array.prototype.forEach.call(root.querySelectorAll('input[name="idl-deck"]'), function (r) {
      if (r.value === kept.deck) r.checked = true;
    });
  } else kept = null;
  // Only a true refresh carries a round on. A copied tab starts at the settings,
  // so it cannot be used to look through the cards.
  function refreshed() {
    try { return performance.getEntriesByType('navigation')[0].type === 'reload'; } catch (e) { return false; }
  }
  function carryOn() {
    var r = kept && kept.round;
    if (!r) return;
    if (!refreshed() || !isText(r.word) || !isText(r.name) || !(r.hint === '' || isText(r.hint)) ||
        !whole(r.imposter, 0, state.players - 1) || !whole(r.starter, 0, state.players - 1) ||
        !whole(r.turn, 0, state.players - 1) || !whole(r.no, 1, 1e6) || !whole(r.done, 0, ROUNDS_PER_BLOCK)) { keep(); return; }
    state.round = {
      deck: { name: r.name, kind: r.kind === 'place' ? 'place' : 'word' },
      word: r.word, hint: r.hint, imposter: r.imposter, starter: r.starter
    };
    state.roundNo = r.no;
    state.turn = r.turn;
    state.blockOpen = true;
    state.blockRounds = r.done;
    $('idl-round').textContent = COPY.round(state.roundNo);
    if (r.at === 'talk') showTalk(); else showPass();
  }

  // --- setup -----------------------------------------------------------------
  function renderCount() {
    $('idl-count').textContent = String(state.players);
    $('idl-minus').disabled = state.players <= MIN_PLAYERS;
    $('idl-plus').disabled = state.players >= MAX_PLAYERS;
    $('idl-deal').textContent = COPY.deal(state.players);
  }
  $('idl-minus').addEventListener('click', function () {
    state.players = Math.max(MIN_PLAYERS, state.players - 1); renderCount(); keep();
  });
  $('idl-plus').addEventListener('click', function () {
    state.players = Math.min(MAX_PLAYERS, state.players + 1); renderCount(); keep();
  });
  Array.prototype.forEach.call(root.querySelectorAll('input[name="idl-deck"]'), function (r) {
    r.addEventListener('change', function () { if (r.checked) { state.deckId = r.value; keep(); } });
    if (r.checked) state.deckId = r.value;   // a restored form keeps its choice
  });
  var hintBox = $('idl-hint');
  state.hintOn = hintBox.checked;
  hintBox.addEventListener('change', function () { state.hintOn = hintBox.checked; keep(); });
  renderCount();

  function startBlock() {
    state.blockOpen = true;
    state.blockRounds = 0;
    beacon('play_started', {
      game: 'imposter', names: 'no', code: promo.code || 'none',
      players: state.players, deck: state.deckId, hint: state.hintOn ? 'on' : 'off', lang: LANG
    });
  }

  var dealBtn = $('idl-deal');
  var errEl = $('idl-err');
  function deal() {
    errEl.hidden = true;
    dealBtn.disabled = true;
    load().then(function () {
      dealBtn.disabled = false;
      nextRound();
    }, function () {
      dealBtn.disabled = false;
      if ($('idl-setup').hidden) show('setup', null);
      errEl.textContent = COPY.loadFail;
      errEl.hidden = false;
    });
  }
  dealBtn.addEventListener('click', deal);

  // --- a round ----------------------------------------------------------------
  function dealRound() {
    var deck = pickDeck(state.deckId);
    var pair = drawFrom(deck);
    state.round = {
      deck: deck,
      word: pair[0],
      hint: state.hintOn ? (pair[1] || '') : '',
      imposter: rand(state.players),
      // From everyone, the imposter included (the app's rule, Guy 31 Aug):
      // a starter who can never be the imposter is a free clue to the room.
      starter: rand(state.players)
    };
    state.roundNo++;
    state.turn = 0;
    $('idl-round').textContent = COPY.round(state.roundNo);
    showPass();
  }

  function showPass() {
    $('idl-pass-name').textContent = COPY.player(state.turn + 1);
    show('pass', 'idl-pass-name');
    keep('pass');
  }

  function showTalk() {
    var r = state.round;
    $('idl-talk-body').textContent = r.deck.kind === 'place' ? COPY.talkPlace : COPY.talkWord;
    $('idl-starter').textContent = COPY.starts(COPY.player(r.starter + 1));
    show('talk', 'idl-talk-title');
    keep('talk');
  }

  function line(cls, text) {
    var p = document.createElement('p');
    p.className = cls;
    p.textContent = text;
    return p;
  }

  // FAIR FROM ACROSS THE SOFA (7 Nov 2026, B-0 item 7): the imposter's card
  // is the same card as everyone else's, same colour, type and order (the
  // category line first, then one big line), so only the words tell. It was
  // a pink-edged card with a pink title and a devil emoji on top. Its height
  // is matched too: before a card is shown, both versions of this round's
  // card are laid out and the taller sets the card's height for every player.
  function fillCard(card, r, imp) {
    while (card.firstChild) card.removeChild(card.firstChild);
    var place = r.deck.kind === 'place';
    card.appendChild(line('label', COPY.category(r.deck.name)));
    if (imp) {
      card.appendChild(line('idl-imp', COPY.impTitle));
      card.appendChild(line('idl-body', place ? COPY.impBodyPlace : COPY.impBodyWord));
      if (r.hint) {
        card.appendChild(line('label', COPY.hintTitle));
        card.appendChild(line('idl-word idl-hint', r.hint));
      }
    } else {
      card.appendChild(line('label', place ? COPY.youreAt : COPY.yourWord));
      card.appendChild(line('idl-word', r.word));
      card.appendChild(line('idl-body', place ? COPY.placeBody : COPY.wordBody));
    }
    Array.prototype.forEach.call(card.querySelectorAll('.idl-imp, .idl-word'), fitBig);
  }

  function layCard() {
    var r = state.round;
    var card = $('idl-card');
    card.style.minHeight = '';
    var tallest = 0;
    fillCard(card, r, true);
    tallest = Math.max(tallest, card.offsetHeight);
    fillCard(card, r, false);
    tallest = Math.max(tallest, card.offsetHeight);
    fillCard(card, r, state.turn === r.imposter);
    if (tallest) card.style.minHeight = tallest + 'px';
  }
  // A turned phone: the open card is laid out again for the new width.
  var wide = document.documentElement.clientWidth;
  window.addEventListener('resize', function () {
    if (document.documentElement.clientWidth === wide) return;
    wide = document.documentElement.clientWidth;
    if (!$('idl-secret').hidden) { layCard(); bringIn('secret'); }
    else if (!$('idl-result').hidden) fitBig($('idl-res-word'));
  });

  $('idl-peek').addEventListener('click', function () {
    if (!settled()) return;
    keep();   // before the card turns: see "a refresh" above
    var card = $('idl-card');
    card.className = 'idl-card';
    // Lay both versions out on the (not yet painted) secret screen, keep the
    // taller height, then deal this player's own card.
    screens.forEach(function (s) { $('idl-' + s).hidden = (s !== 'secret'); });
    layCard();
    $('idl-next').textContent = state.turn + 1 < state.players ? COPY.next : COPY.allSeen;
    // The card turns over as it is shown (the idl-flip motion, off under
    // reduced motion)
    card.classList.add('is-revealed');
    show('secret', 'idl-card');
  });

  $('idl-next').addEventListener('click', function () {
    if (!settled()) return;
    // Wipe the card before anything else, so nothing of this role is left
    // in the page for the next player.
    var card = $('idl-card');
    while (card.firstChild) card.removeChild(card.firstChild);
    card.classList.remove('is-revealed');
    card.style.minHeight = '';
    if (state.turn + 1 < state.players) {
      state.turn++;
      showPass();
      return;
    }
    showTalk();
  });

  $('idl-reveal').addEventListener('click', function () {
    if (!settled()) return;
    keep();
    var r = state.round;
    state.blockRounds++;
    $('idl-res-name').textContent = COPY.player(r.imposter + 1);
    $('idl-res-label').textContent = r.deck.kind === 'place' ? COPY.wasPlace : COPY.wasWord;
    $('idl-res-word').textContent = r.word;
    var hintEl = $('idl-res-hint');
    hintEl.hidden = !r.hint;
    hintEl.textContent = r.hint ? COPY.hintWas(r.hint) : '';
    show('result', 'idl-res-name');
    fitBig($('idl-res-word'));
    turnOver($('idl-res-name'), 0);
    turnOver($('idl-res-word'), 120);
  });

  // THE REVEAL TURNS OVER (7 Nov 2026 review, IT-12): the imposter's name,
  // then the word, turn in the way the role card does (idl-flip, 0.3s, the
  // same curve). Run here rather than from CSS, so under reduced motion the
  // check below keeps them still, as the CSS rule keeps the role card.
  function turnOver(el, delay) {
    if (!el || typeof el.animate !== 'function') return;
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      el.animate(
        [{ transform: 'perspective(900px) rotateY(-90deg)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 300, delay: delay, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' }
      );
    } catch (e) {}
  }

  // Every way to the next deal goes through here, so "Change settings" after
  // the third round cannot step round the wall.
  function nextRound() {
    if (!settled()) return;
    if (state.blockOpen && state.blockRounds >= ROUNDS_PER_BLOCK) {
      state.blockOpen = false;
      beacon('play_wall_reached', { game: 'imposter', cards: state.blockRounds, code: promo.code || 'none', reason: 'complete', lang: LANG });
      show('wall', 'idl-wall-title');
      return;
    }
    if (!state.blockOpen) startBlock();
    dealRound();
  }

  // After a refresh the words may still be on their way.
  $('idl-new').addEventListener('click', function () { if (decks) nextRound(); else if (settled()) deal(); });

  $('idl-settings').addEventListener('click', function () {
    if (!settled()) return;
    renderCount();
    show('setup', null);
  });

  // Back, then forward again: the browser can bring the page back exactly as
  // it was left. A role card left open is wiped and the same player is asked
  // to tap again, so nobody else is met by the word.
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted || $('idl-secret').hidden) return;
    var card = $('idl-card');
    while (card.firstChild) card.removeChild(card.firstChild);
    showPass();
  });

  $('idl-more').addEventListener('click', nextRound);   // the block is closed, so this opens a new one

  carryOn();
})();
