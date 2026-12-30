/* Screens: welcome, home, test path, letter hub, wardrobe, settings. */
OZ.app = (function () {
  const { el, letterVars } = OZ.ui;
  const D = OZ.data;
  const S = () => OZ.store.s;
  const screen = () => OZ.ui.$('#screen');

  function clear(back) {
    OZ.act.cancel();
    OZ.abc.cancel();
    OZ.ui.topbar({ back });
    const s = screen();
    s.innerHTML = '';
    s.scrollTop = 0;
    return s;
  }

  /* ---------- background world ---------- */
  function world() {
    const w = OZ.ui.$('#world');
    for (let i = 0; i < 5; i++) {
      const size = 50 + Math.random() * 50;
      w.appendChild(el('div', { class: 'cloud', style: {
        width: size + 'px', height: size * 0.5 + 'px', top: 4 + Math.random() * 50 + 'vh',
        animationDuration: 60 + Math.random() * 60 + 's', animationDelay: -Math.random() * 100 + 's',
      } }));
    }
    const hills = el('div', { class: 'hills' });
    [4, 7, 5, 9, 6, 8, 5, 7, 4, 6].forEach((h) => hills.appendChild(el('span', { style: { height: h + 'vh' } })));
    w.appendChild(hills);
  }

  /* ---------- welcome (first launch only) ---------- */
  function welcome() {
    OZ.ui.$('#topbar').innerHTML = '';
    const s = screen();
    s.innerHTML = '';
    const input = el('input', { type: 'text', placeholder: 'השם שלי', maxlength: 16 });
    const go = el('button', { class: 'block-btn green' }, 'יאללה! 🚀');
    go.addEventListener('click', () => {
      const name = input.value.trim();
      if (!name) { input.focus(); OZ.ui.bounce(input, 'wiggle'); return; }
      OZ.audio.unlock();
      S().name = name;
      OZ.store.save();
      OZ.audio.say([['שלום ' + name + '!', 'he'], ['Hello!', 'en', 0.9]]);
      home();
    });
    s.appendChild(el('div', { class: 'welcome' }, [
      el('div', { class: 'hero', html: OZ.avatar.svg({}, 'big-av') }),
      el('div', { class: 'title' }, [el('span', { class: 'en' }, 'Hello!'), ' 👋']),
      el('div', { class: 'card', style: { width: '100%', display: 'grid', gap: '16px' } }, [
        el('div', { style: { fontSize: '30px', fontWeight: '600' } }, 'מה השם שלך?'),
        input,
        go,
      ]),
    ]));
  }

  /* ---------- home ---------- */
  function nextGoal() {
    const s = S();
    return D.ITEMS.filter((i) => !s.owned.includes(i.id)).sort((a, b) => a.cost - b.cost)[0];
  }
  function home() {
    const s = clear(null);
    const st = S();
    const av = el('div', { html: OZ.avatar.svg(st.equipped, 'big-av') });
    av.addEventListener('click', () => { OZ.ui.bounce(av.firstChild, 'jump'); OZ.audio.sfx.pop(); });
    const goal = nextGoal();
    const goalCard = el('button', { class: 'card goal', style: { width: '100%', textAlign: 'right' }, onclick: () => { OZ.audio.sfx.tap(); wardrobe(); } }, [
      el('div', { class: 'item-emo' }, '👕'),
      el('div', { style: { flex: 1, display: 'grid', gap: '8px' } }, [
        el('div', { style: { fontSize: '24px', fontWeight: '700' } }, goal ? 'הפרס הבא: ' + goal.he : 'יש לך את כל הפריטים! 🏆'),
        goal ? el('div', { class: 'bar' }, el('i', { style: { width: Math.min(100, (st.coins / goal.cost) * 100) + '%' } })) : null,
      ]),
      goal ? el('div', { class: 'earned', style: { fontSize: '24px' } }, [Math.min(st.coins, goal.cost) + '/' + goal.cost, OZ.ui.coinIcon()]) : null,
    ]);
    s.appendChild(el('div', { class: 'home' }, [
      el('div', { class: 'hero' }, [av, el('div', { class: 'bubble' }, 'שלום ' + st.name + '! 👋 מה נלמד היום?')]),
      el('div', { class: 'big-cards' }, [
        el('button', { class: 'big-card test', onclick: () => { OZ.audio.sfx.tap(); OZ.audio.say([['מבחן באנגלית', 'he']]); testPath(); } }, [
          el('div', { class: 'emo' }, '🎯'),
          el('div', { class: 'name' }, 'מתכוננים למבחן'),
          el('div', { class: 'small en' }, D.TEST.order.map((L) => L + L.toLowerCase()).join(' ')),
        ]),
        el('button', { class: 'big-card abc', onclick: () => { OZ.audio.sfx.tap(); OZ.audio.say([['A B C World', 'en', 0.9]]); OZ.abc.board(home); } }, [
          el('div', { class: 'emo' }, '🌈'),
          el('div', { class: 'name en' }, 'ABC World'),
          el('div', { class: 'small' }, 'כל 26 האותיות · שיר · משחקים'),
        ]),
      ]),
      goalCard,
    ]));
  }

  /* ---------- test path ---------- */
  function testPath() {
    const s = clear(home);
    const st = S();
    s.appendChild(el('div', { class: 'title' }, '🎯 המסלול למבחן'));
    const path = el('div', { class: 'path' });
    D.TEST.order.forEach((L, i) => {
      const d = D.LETTERS[L];
      const locked = i >= st.unlocked;
      const nDone = OZ.store.ACTS.filter((a) => st.letters[L].done[a]).length;
      const stone = el('button', { class: 'stone' + (locked ? ' locked' : '') + (i === st.unlocked - 1 ? ' current' : ''), style: letterVars(L) }, [
        el('div', { class: 'L' }, d.u + d.l),
        locked ? el('div', { class: 'lock' }, '🔒') : el('div', { class: 'stars' }, '⭐'.repeat(nDone) + '·'.repeat(5 - nDone)),
        i === st.unlocked - 1 ? el('div', { class: 'flag' }, '🚩') : null,
      ]);
      stone.addEventListener('click', () => {
        if (locked) {
          OZ.audio.sfx.soft();
          OZ.ui.toast('🔒 קודם נסיים את האות ' + D.TEST.order[st.unlocked - 1]);
          return;
        }
        OZ.audio.sfx.tap();
        hub(L);
      });
      path.appendChild(stone);
    });
    s.appendChild(path);
    const ready = D.TEST.order.filter((L) => st.letters[L].done.hear).length >= 2;
    const mix = el('button', { class: 'block-btn gold', style: { fontSize: '28px' } }, '📝 תרגול כמו במבחן');
    if (!ready) { mix.disabled = true; }
    mix.addEventListener('click', () => { if (ready) { OZ.audio.sfx.tap(); OZ.act.start('mixed', null, testPath); } });
    s.appendChild(el('div', { class: 'center', style: { marginTop: '30px', display: 'grid', gap: '10px', justifyItems: 'center' } }, [
      mix,
      ready ? null : el('div', { class: 'sub', style: { color: '#26315A', background: 'rgba(255,255,255,.7)', borderRadius: '14px', padding: '4px 14px' } }, 'נפתח אחרי שתי אותיות'),
    ]));
  }

  /* ---------- letter hub: the fixed routine for one letter ---------- */
  const STEPS = [
    ['meet', '🌟', 'נכיר את האות', 'Meet the letter'],
    ['hear', '👂', 'שומעים ולוחצים', 'Hear & Tap'],
    ['trace', '✏️', 'עוברים וכותבים', 'Trace & Write'],
    ['match', '🔠', 'גדולה וקטנה', 'Match big & small'],
    ['detective', '🔍', 'בלש הצלילים', 'Sound Detective'],
  ];
  function hub(L) {
    const s = clear(testPath);
    const st = S();
    const d = D.LETTERS[L];
    const back = () => hub(L);
    s.appendChild(el('div', { class: 'hub' }, [
      el('div', { class: 'hub-head' }, [
        el('div', { class: 'meet-letter', style: letterVars(L) + ';width:180px;height:180px;font-size:110px;border-radius:38px' }, d.u + d.l),
        el('div', { style: { fontSize: '90px' } }, d.hook),
      ]),
      el('div', { class: 'steps' }, (() => {
        const nextKey = (STEPS.find(([k]) => !st.letters[L].done[k]) || [])[0];
        return STEPS.map(([k, ico, he, en], i) => {
          const done = st.letters[L].done[k];
          const b = el('button', { class: 'step' + (k === nextKey ? ' next' : '') }, [
            el('div', { class: 'num' }, ico),
            el('div', { class: 'lbl' }, [he, el('small', { class: 'en', style: { textAlign: 'right' } }, en)]),
            el('div', { class: 'ok' }, done ? '✅' : (i + 1) + ''),
          ]);
          b.addEventListener('click', () => { OZ.audio.sfx.tap(); OZ.act.start(k, L, back); });
          return b;
        });
      })()),
    ]));
    OZ.audio.say([[d.u, 'en', 0.8]]);
  }

  /* ---------- wardrobe ---------- */
  function wardrobe() {
    const s = clear(home);
    const st = S();
    s.appendChild(el('div', { class: 'title' }, '👕 הארון שלי'));
    const stageAv = el('div', { class: 'stage-av', html: OZ.avatar.svg(st.equipped) });
    const grid = el('div', { class: 'items' });
    D.ITEMS.forEach((it) => {
      const owned = st.owned.includes(it.id);
      const worn = st.equipped[it.type] === it.id;
      const b = el('button', { class: 'item' + (worn ? ' worn' : '') + (!owned && st.coins < it.cost ? ' cant' : '') }, [
        el('div', { html: OZ.avatar.itemPreview(it) }),
        el('div', { class: 'nm' }, it.he),
        owned ? el('div', { class: 'price' }, worn ? 'לבוש ✓' : 'ללבוש') : el('div', { class: 'price' }, [it.cost + '', OZ.ui.coinIcon()]),
        owned ? null : el('div', { class: 'badge' }, st.coins >= it.cost ? '✨' : '🔒'),
      ]);
      b.addEventListener('click', async () => {
        if (owned) {
          OZ.audio.sfx.pop();
          st.equipped[it.type] = worn ? null : it.id;
          OZ.store.save();
          return wardrobe();
        }
        if (st.coins < it.cost) {
          OZ.audio.sfx.soft();
          OZ.ui.bounce(b, 'wiggle');
          OZ.ui.toast('צריך עוד ' + (it.cost - st.coins) + ' ★ — בוא נלמד ונרוויח!');
          return;
        }
        st.coins -= it.cost;
        st.owned.push(it.id);
        st.equipped[it.type] = it.id;
        OZ.store.save();
        OZ.ui.refreshCoins();
        await OZ.ui.bigCelebrate('קיבלת ' + it.he + '! 🎁', '');
        wardrobe();
      });
      grid.appendChild(b);
    });
    s.appendChild(el('div', { class: 'wardrobe' }, [stageAv, grid]));
    stageAv.addEventListener('click', () => OZ.ui.bounce(stageAv.firstChild, 'dance'));
  }

  /* ---------- settings (small, not a parent mode) ---------- */
  function settings() {
    const st = S();
    const set = st.settings;
    const toggle = (key) => {
      const t = el('button', { class: 'toggle' + (set[key] ? ' on' : ''), 'aria-pressed': set[key] ? 'true' : 'false' });
      t.addEventListener('click', () => { set[key] = !set[key]; t.classList.toggle('on', set[key]); OZ.store.save(); });
      return t;
    };
    const name = el('input', { type: 'text', value: st.name, maxlength: 16 });
    name.addEventListener('change', () => { if (name.value.trim()) { st.name = name.value.trim(); OZ.store.save(); } });
    const vol = el('input', { type: 'range', min: 0, max: 1, step: 0.1, value: set.volume });
    vol.addEventListener('change', () => { set.volume = parseFloat(vol.value); OZ.store.save(); OZ.audio.sfx.ding(); });
    const voices = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    const hasHe = voices.some((v) => /^(he|iw)/i.test(v.lang));
    const reset = el('button', { class: 'block-btn white', style: { fontSize: '20px', minHeight: '54px' } }, '🗑️ איפוס התקדמות');
    let armed = false;
    reset.addEventListener('click', () => {
      if (!armed) { armed = true; reset.textContent = '⚠️ בטוח? ללחוץ שוב למחיקה'; return; }
      OZ.store.reset();
      m.close();
      location.reload();
    });
    const m = OZ.ui.modal([
      el('h2', {}, '⚙️ הגדרות'),
      el('div', { class: 'setting' }, ['שם', name]),
      el('div', { class: 'setting' }, ['🔊 עוצמה', vol]),
      el('div', { class: 'setting' }, ['🤫 חגיגות שקטות', toggle('quiet')]),
      el('div', { class: 'setting' }, ['🎤 כפתור "תגיד את זה"', toggle('mic')]),
      el('div', { class: 'setting' }, ['💡 רמזים בעברית', toggle('hebHints')]),
      el('div', { class: 'setting' }, [
        'בדיקת קול',
        el('button', { class: 'block-btn', style: { fontSize: '20px', minHeight: '54px' }, onclick: () => OZ.audio.say([['שלום ' + st.name, 'he'], ['Hello! This is the letter A', 'en']]) }, '🔊 נסה'),
      ]),
      voices.length && !hasHe ? el('p', { class: 'sub' }, 'אין קול עברי במכשיר. אפשר להוסיף: הגדרות ← נגישות ← המרת טקסט לדיבור ← Google ← עברית') : null,
      el('div', { style: { marginTop: '16px', display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' } }, [
        reset,
        el('button', { class: 'block-btn green', onclick: () => { m.close(); } }, 'סגור ✓'),
      ]),
    ]);
  }

  function init() {
    world();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    // The first tap anywhere wakes up audio (browsers require a gesture).
    document.addEventListener('pointerdown', () => OZ.audio.unlock(), { once: true });
    if (!S().name) welcome();
    else home();
  }

  return { init, home, settings, testPath, hub, wardrobe };
})();

OZ.app.init();
