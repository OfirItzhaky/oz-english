/* Progress is saved only on this tablet (localStorage). No accounts, no servers. */
OZ.store = (function () {
  const KEY = 'oz-english-v1';
  const ACTS = ['meet', 'hear', 'trace', 'match', 'detective'];

  function defaults() {
    const letters = {};
    OZ.data.TEST.order.forEach((L) => {
      letters[L] = { done: {}, seen: 0, correct: 0 };
    });
    return {
      name: '',
      coins: 5,
      owned: [],
      equipped: { hat: null, glasses: null, cape: null, pet: null },
      letters,
      unlocked: 1, // how many letters of the path are open
      confusions: {}, // "S>C": times he chose C when the answer was S
      rounds: 0,
      level: {}, // per-activity number of choices (2 or 3)
      abcSeen: [],
      settings: { volume: 0.8, quiet: false, mic: true, hebHints: true },
    };
  }

  let s;
  function load() {
    const d = defaults();
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw) {
        s = Object.assign(d, raw);
        s.settings = Object.assign(defaults().settings, raw.settings || {});
        s.equipped = Object.assign(defaults().equipped, raw.equipped || {});
        // New letters added to the test get a fresh record.
        OZ.data.TEST.order.forEach((L) => {
          if (!s.letters[L]) s.letters[L] = { done: {}, seen: 0, correct: 0 };
        });
      } else s = d;
    } catch (e) {
      s = d;
    }
    return s;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage full or blocked */ }
  }
  function reset() {
    localStorage.removeItem(KEY);
    load();
  }

  load();
  return {
    get s() { return s; },
    ACTS,
    save,
    reset,
    addCoins(n) { s.coins += n; save(); },
    record(letter, ok, chose) {
      const r = s.letters[letter];
      if (r) { r.seen++; if (ok) r.correct++; }
      if (!ok && chose && chose !== letter) {
        const k = letter + '>' + chose;
        s.confusions[k] = (s.confusions[k] || 0) + 1;
      }
      save();
    },
    // Higher weight = this letter needs more practice.
    weight(letter) {
      const r = s.letters[letter] || { seen: 0, correct: 0 };
      const wrong = r.seen - r.correct;
      return 1 + (wrong * 2) / (1 + r.correct) + (r.seen < 4 ? 1 : 0);
    },
    englishRatio() { return Math.min(0.7, 0.15 + s.rounds / 30); },
  };
})();
