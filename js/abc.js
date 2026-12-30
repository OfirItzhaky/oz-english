/* ABC World: the whole alphabet. Explore board, ABC song, Find the Letter, ABC Order. */
OZ.abc = (function () {
  const { el, shuffle, pick, letterVars } = OZ.ui;
  const ABC = OZ.data.ABC;
  let runId = 0;

  function board(back) {
    runId++;
    OZ.act.cancel();
    OZ.ui.topbar({ back });
    const s = OZ.ui.$('#screen');
    s.innerHTML = '';
    s.appendChild(el('div', { class: 'title' }, [el('span', { class: 'en' }, 'ABC World'), ' 🌈']));
    const self = () => board(back);
    s.appendChild(el('div', { class: 'abc-actions' }, [
      el('button', { class: 'block-btn pink', onclick: () => { OZ.audio.sfx.tap(); song(); } }, '🎵 שיר ה-ABC'),
      el('button', { class: 'block-btn', onclick: () => { OZ.audio.sfx.tap(); find(self); } }, '🔍 מצא את האות'),
      el('button', { class: 'block-btn gold', onclick: () => { OZ.audio.sfx.tap(); order(self); } }, '🧩 סדר ABC'),
    ]));
    const grid = el('div', { class: 'abc-grid' });
    ABC.forEach((x) => {
      const seen = OZ.store.s.abcSeen.includes(x.u);
      const t = el('button', { class: 'abc-tile', style: letterVars(x.u) }, [x.u + x.l, seen ? el('span', { class: 'seen' }, '⭐') : null]);
      t.addEventListener('click', () => explore(x, t));
      grid.appendChild(t);
    });
    s.appendChild(grid);
  }

  function explore(x, tile) {
    OZ.audio.sfx.pop();
    const c = OZ.data.RAINBOW[x.i % OZ.data.RAINBOW.length];
    const m = OZ.ui.modal([
      el('div', { class: 'abc-pop' }, [
        el('div', { class: 'L', style: { color: c } }, x.u + x.l),
        el('div', { class: 'emo' }, x.e),
        el('div', { class: 'w', html: '<span style="color:' + c + '">' + x.w[0] + '</span>' + x.w.slice(1) }),
      ]),
      el('div', { class: 'row', style: { marginTop: '14px' } }, [
        el('button', { class: 'block-btn', onclick: () => talk() }, '🔊 שוב'),
        el('button', { class: 'block-btn green', onclick: () => m.close() }, 'סגור ✓'),
      ]),
    ], { cls: 'abc-pop' });
    const talk = () => OZ.audio.say([[x.u, 'en', 0.8], 'pause', [x.sound, 'en', 0.7], [x.w, 'en', 0.8]]);
    talk();
    const s = OZ.store.s;
    if (!s.abcSeen.includes(x.u)) {
      s.abcSeen.push(x.u);
      OZ.store.save();
      OZ.ui.giveCoins(1, m.box);
      if (tile && !tile.querySelector('.seen')) tile.appendChild(el('span', { class: 'seen' }, '⭐'));
      if (s.abcSeen.length === 26) setTimeout(() => OZ.ui.bigCelebrate('הכרת את כל 26 האותיות! 🌈', ''), 1500);
    }
  }

  /* ---------- the ABC song (classic public-domain tune, synthesised) ---------- */
  const N = { C: 262, D: 294, E: 330, F: 349, G: 392, A: 440 };
  const TUNE = [
    ['A', 'C', 1], ['B', 'C', 1], ['C', 'G', 1], ['D', 'G', 1], ['E', 'A', 1], ['F', 'A', 1], ['G', 'G', 2],
    ['H', 'F', 1], ['I', 'F', 1], ['J', 'E', 1], ['K', 'E', 1], ['L', 'D', 0.5], ['M', 'D', 0.5], ['N', 'D', 0.5], ['O', 'D', 0.5], ['P', 'C', 2],
    ['Q', 'G', 1], ['R', 'G', 1], ['S', 'F', 2], ['T', 'E', 1], ['U', 'E', 1], ['V', 'D', 2],
    ['W', 'G', 0.67], [null, 'G', 0.67], [null, 'F', 0.67], ['X', 'E', 1], ['Y', 'E', 1], [null, 'D', 0.5], ['Z', 'D', 1.5],
    ['*', 'C', 1], ['*', 'C', 1], ['*', 'G', 1], ['*', 'G', 1], ['*', 'A', 1], ['*', 'A', 1], ['*', 'G', 2],
  ];
  function song() {
    const my = ++runId;
    let voice = true;
    const tiles = {};
    const grid = el('div', { class: 'abc-grid', style: { gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' } });
    ABC.forEach((x) => { const t = el('div', { class: 'abc-tile', style: letterVars(x.u) + ';font-size:34px;border-radius:16px' }, x.u); tiles[x.u] = t; grid.appendChild(t); });
    const line = el('div', { class: 'say-line en', style: { textAlign: 'center', minHeight: '44px', margin: '10px 0' } }, '');
    const play = el('button', { class: 'block-btn pink' }, '▶ נגן');
    const vBtn = el('button', { class: 'block-btn white' }, '🗣️ קול: פועל');
    vBtn.addEventListener('click', () => { voice = !voice; vBtn.textContent = voice ? '🗣️ קול: פועל' : '🎵 רק מנגינה'; });
    const m = OZ.ui.modal([el('h2', {}, '🎵 שיר ה-ABC'), grid, line, el('div', { class: 'row' }, [play, vBtn, el('button', { class: 'block-btn green', onclick: () => { runId++; OZ.audio.stop(); m.close(); } }, 'סגור')])], { dismiss: false });
    play.addEventListener('click', async () => {
      const go = ++runId;
      play.disabled = true;
      line.textContent = '';
      const beat = 560;
      for (const [L, note, b] of TUNE) {
        if (go !== runId || !document.body.contains(grid)) return;
        OZ.audio.sfx.note(N[note], (beat * b) / 1000 * 0.9);
        if (L && L !== '*') {
          Object.values(tiles).forEach((t) => t.classList.remove('lit'));
          tiles[L].classList.add('lit');
          line.textContent = line.textContent.slice(-20) + ' ' + L;
          if (voice) OZ.audio.say([[L, 'en', 1.3]]);
        } else if (L === '*') {
          line.textContent = 'Now I know my ABC! 🎉';
        }
        await OZ.audio.wait(beat * b);
      }
      Object.values(tiles).forEach((t) => t.classList.remove('lit'));
      play.disabled = false;
      if (go === runId) { OZ.ui.confetti(50); OZ.audio.say([['Now I know my A B C!', 'en', 0.9]]); }
    });
    if (my !== runId) m.close();
  }

  /* ---------- Find the Letter ---------- */
  async function find(back) {
    const my = ++runId;
    OZ.act.cancel();
    let first = 0;
    const R = 5;
    for (let i = 0; i < R; i++) {
      if (my !== runId) return;
      const target = pick(ABC);
      const small = i % 2 === 1;
      const stage = OZ.act.setStage(back);
      stage.appendChild(OZ.act.dots(R, i));
      stage.appendChild(el('div', { class: 'prompt' }, small ? '🔍 מצא את האות הקטנה' : '🔍 מצא את האות'));
      const rep = el('button', { class: 'block-btn', style: { fontSize: '40px' } }, '🔊');
      const talk = () => OZ.audio.say([[(small ? 'small ' : '') + target.u, 'en', 0.8]]);
      rep.addEventListener('click', talk);
      stage.appendChild(rep);
      const box = el('div', { class: 'choices' });
      stage.appendChild(box);
      const keys = shuffle([target.u].concat(shuffle(ABC.filter((x) => x.u !== target.u)).slice(0, 5).map((x) => x.u)));
      OZ.audio.say([['מצא את האות', 'he'], [(small ? 'small ' : '') + target.u, 'en', 0.8]]);
      const res = await OZ.act.askChoice(box, keys, target.u, (k) => (small ? k.toLowerCase() : k), { onMiss1: talk, onMiss2: talk });
      if (my !== runId) return;
      if (res.misses === 0) { first++; OZ.ui.giveCoins(1, box); }
      OZ.audio.say([[target.u + '. ' + target.w, 'en', 0.85]]);
      await OZ.audio.wait(1500);
    }
    end(back, first / R, () => find(back));
  }

  /* ---------- ABC Order ---------- */
  async function order(back) {
    const my = ++runId;
    OZ.act.cancel();
    const R = 5;
    let clean = 0;
    for (let i = 0; i < R; i++) {
      if (my !== runId) return;
      const start = Math.floor(Math.random() * 24);
      const seq = ABC.slice(start, start + 3);
      const stage = OZ.act.setStage(back);
      stage.appendChild(OZ.act.dots(R, i));
      stage.appendChild(el('div', { class: 'prompt' }, '🧩 סדר את האותיות לפי ה-ABC'));
      const slots = seq.map((x) => el('div', { class: 'slot', style: letterVars(x.u) }, ''));
      stage.appendChild(el('div', { class: 'slots' }, slots));
      const box = el('div', { class: 'choices', style: { marginTop: '20px' } });
      stage.appendChild(box);
      let pos = 0, miss = 0;
      OZ.audio.say([['סדר את האותיות', 'he']]);
      await new Promise((resolve) => {
        shuffle(seq).forEach((x) => {
          const b = el('button', { class: 'choice', style: letterVars(x.u) }, x.u);
          b.addEventListener('click', () => {
            if (b.classList.contains('fade')) return;
            if (x.u === seq[pos].u) {
              OZ.audio.sfx.pop();
              OZ.audio.say([[x.u, 'en', 0.9]]);
              slots[pos].textContent = x.u;
              slots[pos].classList.add('filled');
              b.classList.add('fade');
              pos++;
              if (pos === 3) resolve();
            } else {
              miss++;
              OZ.audio.sfx.soft();
              OZ.ui.bounce(b, 'wiggle');
              if (miss >= 2) {
                // Show which one comes next.
                [...box.children].forEach((c) => { if (c.textContent === seq[pos].u) c.classList.add('glow'); });
              }
            }
          });
          box.appendChild(b);
        });
      });
      if (my !== runId) return;
      if (miss === 0) { clean++; OZ.ui.giveCoins(1, box); }
      OZ.audio.say([[seq.map((x) => x.u).join(', '), 'en', 0.85]]);
      await OZ.audio.wait(1700);
    }
    end(back, clean / R, () => order(back));
  }

  function end(back, acc, again) {
    const s = OZ.store.s;
    s.rounds++;
    OZ.store.save();
    const stage = OZ.act.setStage(back);
    const stars = acc >= 0.8 ? 3 : acc >= 0.5 ? 2 : 1;
    const av = el('div', { class: 'celebrate-av', html: OZ.avatar.svg(s.equipped) });
    stage.appendChild(el('div', { class: 'card end-card' }, [
      av,
      el('h2', { style: { fontSize: '40px' } }, 'סיימת! 🎉'),
      el('div', { class: 'stars' }, [1, 2, 3].map((k) => el('span', {}, k <= stars ? '⭐' : '☆'))),
      el('div', { class: 'earned' }, ['+3', OZ.ui.coinIcon()]),
      el('div', { class: 'row' }, [
        el('button', { class: 'block-btn purple', onclick: () => { OZ.audio.sfx.tap(); again(); } }, 'עוד סיבוב 🔁'),
        el('button', { class: 'block-btn green', onclick: () => { OZ.audio.sfx.tap(); back(); } }, 'סיימתי ✓'),
      ]),
    ]));
    OZ.ui.giveCoins(3, av);
    OZ.ui.bounce(av.firstChild, 'jump');
    OZ.audio.say(OZ.ui.praise().parts);
  }

  return { board, cancel: () => runId++ };
})();
