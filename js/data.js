/* Oz's English World: all content lives here.
   To add a new test: change TEST (date, order) and add letters/words to LETTERS. */
window.OZ = window.OZ || {};

OZ.data = (function () {
  // Letters for the test, in the order school taught them.
  const TEST = {
    title: 'מבחן באנגלית',
    date: '2027-01-05',
    order: ['C', 'B', 'A', 'S', 'T', 'E', 'L', 'M'],
  };

  // sound: what the voice says for the letter's sound (TTS-friendly spelling).
  // heb: a Hebrew bridge hint. act: a body action (multi-sensory hook).
  const LETTERS = {
    A: {
      u: 'A', l: 'a', color: '#FF5A5F', dark: '#C9363B', sound: 'ah',
      heb: 'כמו אַ', hook: '🍎', act: 'תעשה כאילו אתה נוגס בתפוח — אַ אַ אַ!',
      words: [
        { w: 'apple', e: '🍎' }, { w: 'alligator', e: '🐊' },
        { w: 'ask', e: '🙋' }, { w: 'ant', e: '🐜' },
      ],
    },
    B: {
      u: 'B', l: 'b', color: '#FF9F1C', dark: '#C76F00', sound: 'buh',
      heb: 'כמו ב׳', hook: '🎈', act: 'תפוצץ בלון עם הידיים — בּ בּ בּ!',
      words: [
        { w: 'bat', e: '🦇' }, { w: 'bed', e: '🛏️' }, { w: 'ball', e: '⚽' },
        { w: 'balloon', e: '🎈' }, { w: 'bus', e: '🚌' }, { w: 'book', e: '📕' },
        { w: 'banana', e: '🍌' }, { w: 'bag', e: '🎒' }, { w: 'baby', e: '👶' },
        { w: 'boy', e: '👦' },
      ],
    },
    C: {
      u: 'C', l: 'c', color: '#FFC233', dark: '#C98A00', sound: 'kuh',
      heb: 'כמו כּ / ק', hook: '🐱', act: 'תעשה את האות C עם היד — כּ כּ כּ!',
      words: [
        { w: 'cat', e: '🐱' }, { w: 'crayon', e: '🖍️' },
        { w: 'classroom', e: '🧑‍🎓' }, { w: 'clown', e: '🤡' },
        { w: 'camp', e: '⛺' }, { w: 'cake', e: '🎂' },
      ],
    },
    E: {
      u: 'E', l: 'e', color: '#2EC4B6', dark: '#16897F', sound: 'eh',
      heb: 'כמו אֶ', hook: '🥚', act: 'תשבור ביצה דמיונית — אֶ אֶ אֶ!',
      words: [{ w: 'egg', e: '🥚' }, { w: 'elephant', e: '🐘' }],
    },
    L: {
      u: 'L', l: 'l', color: '#3A86FF', dark: '#1B5ED1', sound: 'luh',
      heb: 'כמו ל׳', hook: '🦁', act: 'תשאג כמו אריה ותגיד — לְ לְ לְ!',
      words: [
        { w: 'list', e: '📋' }, { w: 'lemon', e: '🍋' }, { w: 'leg', e: '🦵' },
        { w: 'lion', e: '🦁' }, { w: 'listen', e: '👂' },
      ],
    },
    M: {
      u: 'M', l: 'm', color: '#9B5DE5', dark: '#6A2FB5', sound: 'mmm',
      heb: 'כמו מ׳', hook: '🥛', act: 'תשפשף את הבטן ותגיד — מממממ, טעים!',
      words: [
        { w: 'monkey', e: '🐒' }, { w: 'mat', e: '🧘' }, { w: 'man', e: '👨' },
        { w: 'milk', e: '🥛' }, { w: 'mad', e: '😠' }, { w: 'mother', e: '👩' },
      ],
    },
    S: {
      u: 'S', l: 's', color: '#06D6A0', dark: '#009E74', sound: 'sss',
      heb: 'כמו ס׳', hook: '🐍', act: 'תעשה נחש עם היד — ססססס!',
      words: [
        { w: 'scissors', e: '✂️' }, { w: 'sad', e: '😢' }, { w: 'star', e: '⭐' },
        { w: 'school', e: '🏫' }, { w: 'stop', e: '🛑' }, { w: 'six', e: '6️⃣' },
        { w: 'seven', e: '7️⃣' }, { w: 'snake', e: '🐍' },
      ],
    },
    T: {
      u: 'T', l: 't', color: '#FF4FA3', dark: '#D1207A', sound: 'tuh',
      heb: 'כמו ט׳ / ת׳', hook: '⏰', act: 'תתקתק עם האצבע כמו שעון — טְ טְ טְ!',
      words: [
        { w: 'teacher', e: '🧑‍🏫' }, { w: 'tree', e: '🌳' }, { w: 'talk', e: '🗣️' },
        { w: 'test', e: '📝' }, { w: 'two', e: '2️⃣' }, { w: 'ten', e: '🔟' },
        { w: 'television', e: '📺' },
      ],
    },
  };

  // Letters Oz tends to mix up (seen on his worksheets): used as "trap" choices.
  const CONFUSE = {
    S: ['C'], C: ['S'], T: ['L', 'S'], L: ['T'], A: ['E', 'T'], E: ['A'],
    B: ['S'], M: ['L'],
  };

  // ABC World: one word per letter of the whole alphabet.
  const ABC = [
    ['A', 'apple', '🍎', 'ah'], ['B', 'ball', '⚽', 'buh'], ['C', 'cat', '🐱', 'kuh'],
    ['D', 'dog', '🐶', 'duh'], ['E', 'egg', '🥚', 'eh'], ['F', 'fish', '🐟', 'fuh'],
    ['G', 'grapes', '🍇', 'guh'], ['H', 'house', '🏠', 'huh'], ['I', 'insect', '🐞', 'ih'],
    ['J', 'juice', '🧃', 'juh'], ['K', 'kite', '🪁', 'kuh'], ['L', 'lion', '🦁', 'luh'],
    ['M', 'monkey', '🐒', 'mmm'], ['N', 'nose', '👃', 'nuh'], ['O', 'octopus', '🐙', 'aw'],
    ['P', 'pizza', '🍕', 'puh'], ['Q', 'queen', '👸', 'kwuh'], ['R', 'rabbit', '🐰', 'ruh'],
    ['S', 'sun', '☀️', 'sss'], ['T', 'tree', '🌳', 'tuh'], ['U', 'umbrella', '☂️', 'uh'],
    ['V', 'violin', '🎻', 'vuh'], ['W', 'watermelon', '🍉', 'wuh'], ['X', 'fox', '🦊', 'ks'],
    ['Y', 'yo-yo', '🪀', 'yuh'], ['Z', 'zebra', '🦓', 'zuh'],
  ].map(([u, w, e, sound], i) => ({ u, l: u.toLowerCase(), w, e, sound, i }));

  const RAINBOW = ['#FF5A5F', '#FF9F1C', '#FFC233', '#06D6A0', '#2EC4B6', '#3A86FF', '#9B5DE5', '#FF4FA3'];

  // Avatar accessories. One of each type can be worn at a time.
  const ITEMS = [
    { id: 'cap', type: 'hat', he: 'כובע מצחייה', cost: 5 },
    { id: 'shades', type: 'glasses', he: 'משקפי שמש', cost: 8 },
    { id: 'cape_red', type: 'cape', he: 'גלימה אדומה', cost: 12 },
    { id: 'headphones', type: 'hat', he: 'אוזניות', cost: 15 },
    { id: 'pet_dog', type: 'pet', he: 'כלבלב', cost: 15, emoji: '🐶' },
    { id: 'crown', type: 'hat', he: 'כתר זהב', cost: 20 },
    { id: 'star_glasses', type: 'glasses', he: 'משקפי כוכב', cost: 20 },
    { id: 'pet_cat', type: 'pet', he: 'חתלתול', cost: 25 },
    { id: 'wizard', type: 'hat', he: 'כובע קוסם', cost: 30 },
    { id: 'cape_purple', type: 'cape', he: 'גלימת קוסם', cost: 30 },
    { id: 'tophat', type: 'hat', he: 'מגבעת', cost: 35 },
    { id: 'pet_dragon', type: 'pet', he: 'דרקון', cost: 45 },
    { id: 'cape_rainbow', type: 'cape', he: 'גלימת קשת', cost: 50 },
    { id: 'pet_unicorn', type: 'pet', he: 'חד-קרן', cost: 60 },
  ];
  ITEMS.find((i) => i.id === 'pet_cat').emoji = '🐱';
  ITEMS.find((i) => i.id === 'pet_dragon').emoji = '🐉';
  ITEMS.find((i) => i.id === 'pet_unicorn').emoji = '🦄';

  // Praise: Hebrew first; English is mixed in more as he plays more rounds.
  const PRAISE = [
    ['כל הכבוד!', 'Great job!'], ['מעולה!', 'Awesome!'], ['יופי!', 'Nice!'],
    ['אלוף!', 'You are a champion!'], ['וואו!', 'Wow!'], ['מדהים!', 'Amazing!'],
  ];
  const TRY_AGAIN = [
    ['בוא נקשיב שוב', "Let's listen again"], ['כמעט! עוד פעם', 'Almost! One more time'],
  ];

  // The player's name: English "Oz" in English sentences, Hebrew "עוז" in Hebrew ones.
  const NAME = { en: 'Oz', he: 'עוז' };

  return { TEST, LETTERS, CONFUSE, ABC, RAINBOW, ITEMS, PRAISE, TRY_AGAIN, NAME };
})();
