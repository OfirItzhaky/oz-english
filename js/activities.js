/* Test Practice activities: Meet the Letter, Hear & Tap, Trace & Write, Match, Sound Detective,
   and a mixed "like the test" round. All of them follow the same gentle rules:
   no red X, no buzzer; after misses there are fewer choices, then the answer glows. */
OZ.act = (function () {
  const { el, shuffle, pick, weightedPick, letterVars } = OZ.ui;
  const D = OZ.data;
  const ROUND = 5;
  let runId = 0;
  const cancel = () => { runId++; OZ.audio.stop(); };

  const screen = () => OZ.ui.$('#screen');
  const L_ = (L) => D.LETTERS[L];
  const hebHints = () => OZ.store.s.settings.hebHints;

  function setStage(back) {
    OZ.ui.topbar({ back });
    const s = screen();
    s.innerHTML = '';
    s.scrollTop = 0;
    const stage = el('div', { class: 'stage' });
    s.appendChild(stage);
    return stage;
  }
  function dots(n, i) {
    return el('div', { class: 'progress-dots' }, Array.from({ length: n }, (_, k) => el('i', { class: k < i ? 'done' : k === i ? 'now' : '' })));
  }
  function waitClick(btn) { return new Promise((r) => btn.addEventListener('click', () => { OZ.audio.sfx.tap(); r(); }, { once: true })); }

  // Wrong-answer choices: the word's LAST letter first (Oz sometimes picks it),
  // then letters he mixes up, then any other test letter.
  function distractors(answer, word, n) {
    const cands = [];
    if (word) {
      const last = word.w.replace(/[^a-z]/gi, '').slice(-1).toUpperCase();
      if (last !== answer && D.LETTERS[last]) cands.push(last);
    }
    (D.CONFUSE[answer] || []).forEach((c) => cands.push(c));
    shuffle(D.TEST.order).forEach((c) => cands.push(c));
    const out = [];
    for (const c of cands) if (c !== answer && !out.includes(c) && out.length < n) out.push(c);
    return out;
  }

  // Show choice buttons; resolve when the right one is tapped. Gentle escalation on misses.
  function askChoice(box, keys, answer, labelFn, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      let misses = 0;
      const btns = {};
      box.innerHTML = '';
      keys.forEach((k) => {
        const b = el('button', { class: 'choice' + (keys.length === 2 ? ' big2' : ''), style: letterVars(k) }, labelFn(k));
        btns[k] = b;
        b.addEventListener('click', () => {
          if (b.classList.contains('fade')) return;
          if (k === answer) {
            b.classList.add('right');
            Object.keys(btns).forEach((o) => { if (o !== k) btns[o].classList.add('fade'); });
            OZ.audio.sfx.ding();
            resolve({ misses });
          } else {
            misses++;
            OZ.ui.bounce(b, 'wiggle');
            OZ.audio.sfx.soft();
            if (opts.record) opts.record(k);
            const api = {
              reduce() {
                const wrong = Object.keys(btns).filter((o) => o !== answer && !btns[o].classList.contains('fade'));
                if (wrong.length > 1) btns[pick(wrong)].classList.add('fade');
              },
              glow() {
                Object.keys(btns).forEach((o) => { if (o !== answer) btns[o].classList.add('fade'); });
                btns[answer].classList.add('glow');
              },
            };
            if (misses === 1) opts.onMiss1 && opts.onMiss1(api);
            else if (misses === 2) { api.reduce(); opts.onMiss2 && opts.onMiss2(api); }
            else { api.glow(); opts.onMiss3 && opts.onMiss3(api); }
          }
        });
        box.appendChild(b);
      });
      if (opts.easy) btns[answer].classList.add('glow');
    });
  }
  const twoCase = (k) => {
    const d = L_(k) || { u: k, l: k.toLowerCase() };
    return [el('span', {}, d.u), el('span', { style: { fontSize: '.8em' } }, d.l)];
  };
  function revealWord(node, word, L) {
    node.innerHTML = '';
    const w = word.w;
    node.appendChild(el('span', { class: 'arrow' }, '➜'));
    node.appendChild(el('span', { class: 'first', style: { color: L_(L) ? L_(L).dark : '#3A86FF' } }, w[0]));
    node.appendChild(el('span', {}, w.slice(1)));
  }
  function sayWordHint(L, word) {
    // "kuh... kuh... cat": stretch the first sound so he hears where the word STARTS.
    const d = L_(L);
    return [[d.sound, 'en', 0.7], 'pause', [d.sound, 'en', 0.7], [word.w, 'en', 0.75]];
  }

  /* ================= Meet the Letter ================= */
  async function meet(L, back) {
    const my = ++runId;
    const d = L_(L);
    const stage = setStage(back);
    stage.appendChild(el('div', { class: 'prompt' }, 'נכיר את האות'));
    const side = el('div', { class: 'meet-side' }, [
      el('div', { class: 'say-line', style: { color: d.dark } }, d.u + ' says "' + d.sound + '"'),
      hebHints() ? el('div', { class: 'hint' }, '💡 ' + d.heb) : null,
      el('div', { class: 'act' }, d.hook + ' ' + d.act),
    ]);
    stage.appendChild(el('div', { class: 'meet-card' }, [el('div', { class: 'meet-letter', style: letterVars(L) }, d.u + d.l), side]));
    stage.appendChild(el('div', { class: 'prompt', style: { fontSize: '24px' } }, '👆 תלחץ על התמונות ותקשיב'));
    const tiles = el('div', { class: 'word-tiles', style: '--c:' + d.dark });
    const heard = new Set();
    const doneBtn = el('button', { class: 'block-btn green', style: { visibility: 'hidden' } }, 'סיימתי ✓');
    d.words.forEach((wd) => {
      const t = el('button', { class: 'tile' }, [el('div', { class: 'emo' }, wd.e), el('div', { class: 'w', html: '<b>' + wd.w[0] + '</b>' + wd.w.slice(1) })]);
      t.addEventListener('click', () => {
        OZ.audio.say(sayWordHint(L, wd));
        t.classList.add('heard');
        heard.add(wd.w);
        if (heard.size >= Math.min(2, d.words.length)) doneBtn.style.visibility = 'visible';
      });
      tiles.appendChild(t);
    });
    stage.appendChild(tiles);
    const mic = OZ.ui.micButton(d.words[0].w);
    if (mic) stage.appendChild(mic);
    stage.appendChild(doneBtn);
    OZ.audio.say([['זאת האות', 'he'], [d.u, 'en', 0.8], 'pause', [d.u + ' says', 'en', 0.85], [d.sound, 'en', 0.7], [d.sound, 'en', 0.7], 'pause', [d.words[0].w, 'en', 0.8]]);
    setTimeout(() => { if (my === runId) doneBtn.style.visibility = 'visible'; }, 9000);
    await waitClick(doneBtn);
    if (my !== runId) return;
    finishActivity(L, 'meet', 1, 2, back);
  }

  /* ================= Hear & Tap (and the mixed test round) ================= */
  async function hear(L, back, mixed) {
    const my = ++runId;
    const s = OZ.store.s;
    const key = 'hear' + (mixed ? 'MIX' : L);
    let n = mixed ? 3 : (s.level[key] || 2);
    let streak = 0, firstTry = 0, struggle = 0;
    const open = D.TEST.order.slice(0, s.unlocked);
    const items = [];
    for (let i = 0; i < ROUND; i++) {
      const letter = mixed ? weightedPick(open, (x) => OZ.store.weight(x)) : L;
      const pool = L_(letter).words.filter((w) => !items.some((it) => it.word === w));
      items.push({ letter, word: pick(pool.length ? pool : L_(letter).words) });
    }
    let total = ROUND;
    for (let i = 0; i < total; i++) {
      if (my !== runId) return;
      const { letter, word } = items[i];
      const easy = struggle >= 2;
      const stage = setStage(back);
      stage.appendChild(dots(total, i));
      stage.appendChild(el('div', { class: 'prompt' }, '👂 איזו אות שומעים בהתחלה?'));
      const card = el('div', { class: 'pic-card' }, [el('div', { class: 'emo' }, word.e)]);
      const replay = el('button', { class: 'replay', 'aria-label': 'שוב' }, '🔊');
      replay.addEventListener('click', () => OZ.audio.say([[word.w, 'en', 0.75]]));
      card.appendChild(replay);
      stage.appendChild(card);
      const reveal = el('div', { class: 'word-reveal' });
      stage.appendChild(reveal);
      const hint = el('div', { class: 'hint', style: { display: 'none' } });
      stage.appendChild(hint);
      const box = el('div', { class: 'choices' });
      stage.appendChild(box);
      const keys = shuffle([letter].concat(distractors(letter, word, n - 1)));
      const intro = i === 0 ? [['איזו אות שומעים בהתחלה?', 'he'], 'pause'] : [];
      OZ.audio.say(intro.concat([[word.w, 'en', 0.75]]));
      const res = await askChoice(box, keys, letter, twoCase, {
        easy,
        record: (k) => OZ.store.record(letter, false, k),
        onMiss1: () => {
          OZ.audio.say(OZ.ui.tryAgain().parts.concat(sayWordHint(letter, word)));
          if (hebHints()) { hint.style.display = ''; hint.textContent = '💡 ' + L_(letter).heb; }
        },
        onMiss2: () => OZ.audio.say(sayWordHint(letter, word)),
        onMiss3: () => OZ.audio.say([['זאת האות', 'he'], [letter, 'en', 0.8]]),
      });
      if (my !== runId) return;
      if (res.misses === 0) {
        firstTry++; streak++;
        OZ.store.record(letter, true);
        OZ.ui.giveCoins(1, box);
        if (streak >= 2 && n < 3) n = 3;
      } else {
        streak = 0;
        if (res.misses >= 3) struggle++;
      }
      revealWord(reveal, word, letter);
      const p = res.misses === 0 ? OZ.ui.praise() : { parts: [] };
      OZ.audio.say(p.parts.concat([[L_(letter).sound, 'en', 0.7], [word.w, 'en', 0.75]]));
      // Hard day: end on a win. One easy item next, then stop.
      if (struggle >= 2 && !easy && i + 2 < total) total = i + 2;
      const row = el('div', { class: 'row' });
      const mic = OZ.ui.micButton(word.w);
      if (mic) row.appendChild(mic);
      const next = el('button', { class: 'block-btn green' }, '➡️ הבא');
      row.appendChild(next);
      hint.remove(); box.replaceWith(row);
      await waitClick(next);
    }
    if (my !== runId) return;
    if (!mixed) {
      const acc = firstTry / total;
      s.level[key] = acc >= 0.8 ? 3 : acc < 0.5 ? 2 : n;
    }
    finishActivity(mixed ? null : L, mixed ? 'mixed' : 'hear', firstTry / total, 3, back);
  }

  /* ================= Match big & small ================= */
  async function match(L, back) {
    const my = ++runId;
    const s = OZ.store.s;
    const open = D.TEST.order.slice(0, Math.max(s.unlocked, 3));
    let firstTry = 0;
    for (let i = 0; i < ROUND; i++) {
      if (my !== runId) return;
      // Mostly the current letter, plus review of others.
      const letter = i % 2 === 0 ? L : pick(open);
      const upperShown = i % 2 === 0;
      const d = L_(letter);
      const stage = setStage(back);
      stage.appendChild(dots(ROUND, i));
      stage.appendChild(el('div', { class: 'prompt' }, upperShown ? 'מצא את האות הקטנה של' : 'מצא את האות הגדולה של'));
      stage.appendChild(el('div', { class: 'pic-card' }, el('div', { class: 'letter-big en', style: { color: d.color, textShadow: '0 8px 0 ' + d.dark } }, upperShown ? d.u : d.l)));
      const box = el('div', { class: 'choices' });
      stage.appendChild(box);
      const n = i === 0 ? 2 : 3;
      const keys = shuffle([letter].concat(distractors(letter, null, n - 1)));
      OZ.audio.say([[upperShown ? 'big ' + d.u : 'small ' + d.l, 'en', 0.85]]);
      const res = await askChoice(box, keys, letter, (k) => (upperShown ? L_(k).l : L_(k).u), {
        record: (k) => OZ.store.record(letter, false, k),
        onMiss1: () => OZ.audio.say(OZ.ui.tryAgain().parts),
      });
      if (my !== runId) return;
      if (res.misses === 0) { firstTry++; OZ.ui.giveCoins(1, box); }
      OZ.audio.say([[d.u + '. ' + d.l + '.', 'en', 0.85]]);
      await OZ.audio.wait(1300);
    }
    finishActivity(L, 'match', firstTry / ROUND, 3, back);
  }

  /* ================= Sound Detective (first sound vs. last sound, S vs C) ================= */
  async function detective(L, back) {
    const my = ++runId;
    let firstTry = 0;
    const items = [];
    const mine = shuffle(L_(L).words);
    for (let i = 0; i < ROUND; i++) {
      // Every other item comes from a letter he confuses with this one.
      if (i % 2 === 1) {
        const other = pick(D.CONFUSE[L] || D.TEST.order.filter((x) => x !== L));
        items.push({ letter: other, word: pick(L_(other).words), vs: L });
      } else {
        const word = mine[(i / 2) % mine.length];
        items.push({ letter: L, word, vs: distractors(L, word, 1)[0] });
      }
    }
    for (let i = 0; i < ROUND; i++) {
      if (my !== runId) return;
      const it = items[i];
      const stage = setStage(back);
      stage.appendChild(dots(ROUND, i));
      stage.appendChild(el('div', { class: 'prompt' }, '🔍 בלש הצלילים: במה המילה מתחילה?'));
      const card = el('div', { class: 'pic-card' }, el('div', { class: 'emo' }, it.word.e));
      const replay = el('button', { class: 'replay' }, '🔊');
      replay.addEventListener('click', () => OZ.audio.say([[it.word.w, 'en', 0.75]]));
      card.appendChild(replay);
      stage.appendChild(card);
      const reveal = el('div', { class: 'word-reveal' });
      stage.appendChild(reveal);
      const box = el('div', { class: 'choices' });
      stage.appendChild(box);
      const keys = shuffle([it.letter, it.vs]);
      OZ.audio.say([[it.word.w, 'en', 0.75], 'pause', ['מתחיל ב', 'he'], [keys[0], 'en', 0.85], ['או', 'he'], [keys[1], 'en', 0.85]]);
      const res = await askChoice(box, keys, it.letter, twoCase, {
        record: (k) => OZ.store.record(it.letter, false, k),
        onMiss1: (api) => { api.glow(); OZ.audio.say(sayWordHint(it.letter, it.word)); },
      });
      if (my !== runId) return;
      if (res.misses === 0) { firstTry++; OZ.store.record(it.letter, true); OZ.ui.giveCoins(1, box); }
      revealWord(reveal, it.word, it.letter);
      OZ.audio.say([[L_(it.letter).sound, 'en', 0.7], [it.word.w, 'en', 0.75], ['בהתחלה', 'he']]);
      const next = el('button', { class: 'block-btn green' }, '➡️ הבא');
      box.replaceWith(next);
      await waitClick(next);
    }
    finishActivity(L, 'detective', firstTry / ROUND, 3, back);
  }

  /* ================= Trace & Write ================= */
  function makePad(size, ch, color, guide) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const wrap = el('div', { class: 'pad', style: { width: size + 'px', height: size + 'px' } });
    const bg = el('canvas', { width: size * dpr, height: size * dpr, style: { width: size + 'px', height: size + 'px', position: 'absolute', inset: '0' } });
    const fg = el('canvas', { width: size * dpr, height: size * dpr, style: { width: size + 'px', height: size + 'px', position: 'relative' } });
    wrap.appendChild(bg); wrap.appendChild(fg);
    const fontSize = size * 0.74, base = size * 0.76;
    const font = '600 ' + fontSize + 'px Fredoka, Arial';
    const strokes = [];
    const g = bg.getContext('2d'); g.scale(dpr, dpr);
    const f = fg.getContext('2d'); f.scale(dpr, dpr);

    function drawBg(showGuide) {
      g.clearRect(0, 0, size, size);
      g.strokeStyle = '#C9D3F0'; g.lineWidth = 3; g.setLineDash([]);
      [base - fontSize * 0.7, base].forEach((y) => { g.beginPath(); g.moveTo(14, y); g.lineTo(size - 14, y); g.stroke(); });
      g.setLineDash([10, 10]); g.beginPath(); g.moveTo(14, base - fontSize * 0.36); g.lineTo(size - 14, base - fontSize * 0.36); g.stroke();
      if (showGuide) {
        g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.fillStyle = '#EEF2FF'; g.fillText(ch, size / 2, base);
        g.setLineDash([8, 8]); g.lineWidth = 3; g.strokeStyle = color; g.strokeText(ch, size / 2, base);
        g.setLineDash([]);
      }
    }
    drawBg(guide);

    let cur = null;
    const pos = (e) => { const r = fg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    fg.addEventListener('pointerdown', (e) => { e.preventDefault(); fg.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); paint(); });
    fg.addEventListener('pointermove', (e) => { if (!cur) return; cur.push(pos(e)); paint(); });
    const up = () => { cur = null; };
    fg.addEventListener('pointerup', up); fg.addEventListener('pointercancel', up);

    function paint(ctx, w) {
      ctx = ctx || f;
      if (ctx === f) f.clearRect(0, 0, size, size);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w || size * 0.075;
      ctx.strokeStyle = ctx === f ? color : '#000';
      strokes.forEach((st) => {
        ctx.beginPath();
        ctx.moveTo(st[0][0], st[0][1]);
        if (st.length === 1) ctx.lineTo(st[0][0] + 0.1, st[0][1]);
        st.forEach((p) => ctx.lineTo(p[0], p[1]));
        ctx.stroke();
      });
    }
    function mask(drawFn) {
      const c = document.createElement('canvas'); c.width = size; c.height = size;
      const x = c.getContext('2d'); drawFn(x);
      return x.getImageData(0, 0, size, size).data;
    }
    function score() {
      const glyph = mask((x) => { x.font = font; x.textAlign = 'center'; x.fillStyle = '#000'; x.fillText(ch, size / 2, base); });
      const zone = mask((x) => { x.font = font; x.textAlign = 'center'; x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineWidth = size * 0.13; x.lineJoin = 'round'; x.fillText(ch, size / 2, base); x.strokeText(ch, size / 2, base); });
      const ink = mask((x) => paint(x, size * 0.09));
      let gTot = 0, gHit = 0, iTot = 0, iOut = 0;
      for (let y = 0; y < size; y += 2) for (let xx = 0; xx < size; xx += 2) {
        const k = (y * size + xx) * 4 + 3;
        const inGlyph = glyph[k] > 100, inInk = ink[k] > 100;
        if (inGlyph) { gTot++; if (inInk) gHit++; }
        if (inInk) { iTot++; if (zone[k] < 100) iOut++; }
      }
      return { cover: gTot ? gHit / gTot : 0, outside: iTot ? iOut / iTot : 1, ink: iTot };
    }
    function overlay() {
      f.save(); f.globalAlpha = 0.45; f.font = font; f.textAlign = 'center'; f.fillStyle = color; f.fillText(ch, size / 2, base); f.restore();
    }
    return { node: wrap, score, clear() { strokes.length = 0; f.clearRect(0, 0, size, size); }, showGuide() { drawBg(true); }, overlay };
  }

  async function trace(L, back) {
    const my = ++runId;
    const d = L_(L);
    if (document.fonts && document.fonts.load) { try { await document.fonts.load('600 100px Fredoka'); } catch (e) {} }
    const steps = [{ mode: 'trace', ch: d.u }, { mode: 'trace', ch: d.l }, { mode: 'write', word: pick(d.words) }];
    let good = 0;
    for (let i = 0; i < steps.length; i++) {
      if (my !== runId) return;
      const st = steps[i];
      const stage = setStage(back);
      stage.appendChild(dots(steps.length, i));
      const size = Math.min(st.mode === 'trace' ? 380 : 300, Math.floor((window.innerWidth - 80) / (st.mode === 'trace' ? 1 : 2)), Math.floor(window.innerHeight * 0.45));
      let pads;
      if (st.mode === 'trace') {
        stage.appendChild(el('div', { class: 'prompt' }, st.ch === d.u ? '✏️ תעבור עם האצבע על האות הגדולה' : '✏️ עכשיו האות הקטנה'));
        pads = [makePad(size, st.ch, d.color, true)];
        OZ.audio.say([[st.ch === d.u ? 'big ' + d.u : 'small ' + d.l, 'en', 0.85]]);
      } else {
        stage.appendChild(el('div', { class: 'prompt' }, '✏️ כתוב את האות הראשונה — גדולה וקטנה'));
        stage.appendChild(el('div', { class: 'pic-card', style: { width: '150px', borderRadius: '30px' } }, el('div', { class: 'emo', style: { fontSize: '96px' } }, st.word.e)));
        pads = [makePad(size, d.u, d.color, false), makePad(size, d.l, d.color, false)];
        pads[0].node.appendChild(el('div', { class: 'tag' }, 'גדולה ' + d.u));
        pads[1].node.appendChild(el('div', { class: 'tag' }, 'קטנה ' + d.l));
        OZ.audio.say([[st.word.w, 'en', 0.75], 'pause', ['כתוב את האות הראשונה', 'he']]);
      }
      stage.appendChild(el('div', { class: 'trace-wrap' }, pads.map((p) => p.node)));
      const msg = el('div', { class: 'mic-note' });
      stage.appendChild(msg);
      const row = el('div', { class: 'row' });
      const clearB = el('button', { class: 'block-btn white' }, '↺ מחק');
      clearB.addEventListener('click', () => { OZ.audio.sfx.tap(); pads.forEach((p) => p.clear()); msg.textContent = ''; });
      row.appendChild(clearB);
      if (st.mode === 'write') {
        const hintB = el('button', { class: 'block-btn gold' }, '💡 רמז');
        hintB.addEventListener('click', () => { OZ.audio.sfx.tap(); pads.forEach((p) => p.showGuide()); OZ.audio.say(sayWordHint(L, st.word)); });
        row.appendChild(hintB);
      }
      const doneB = el('button', { class: 'block-btn green' }, 'סיימתי ✓');
      row.appendChild(doneB);
      stage.appendChild(row);

      let tries = 0;
      await new Promise((resolve) => {
        doneB.addEventListener('click', () => {
          OZ.audio.sfx.tap();
          tries++;
          const scores = pads.map((p) => p.score());
          if (st.mode === 'trace') {
            const sc = scores[0];
            if ((sc.cover >= 0.5 && sc.outside <= 0.4) || (tries >= 2 && sc.ink > 20)) {
              if (tries === 1) good++;
              pads[0].overlay();
              resolve();
            } else if (sc.ink < 20) {
              msg.textContent = '✏️ תעבור עם האצבע על הקווים המקווקווים';
              OZ.audio.sfx.soft();
            } else {
              msg.textContent = '👍 כמעט! תמשיך לעבור על האות';
              OZ.audio.say(OZ.ui.tryAgain().parts);
            }
          } else {
            const missing = scores.findIndex((sc) => sc.ink < 25);
            if (missing >= 0) {
              msg.textContent = missing === 0 ? '✏️ תכתוב גם את האות הגדולה' : '✏️ תכתוב גם את האות הקטנה';
              OZ.audio.sfx.soft();
              return;
            }
            good++;
            pads.forEach((p) => p.overlay());
            resolve();
          }
        });
      });
      if (my !== runId) return;
      OZ.ui.giveCoins(1, doneB);
      const p = OZ.ui.praise();
      msg.textContent = '🌟 ' + p.text;
      OZ.audio.say(p.parts.concat(st.mode === 'write' ? [[d.u, 'en', 0.85], [st.word.w, 'en', 0.75]] : []));
      doneB.remove(); clearB.remove();
      const next = el('button', { class: 'block-btn green' }, '➡️ הבא');
      row.appendChild(next);
      await waitClick(next);
    }
    if (my !== runId) return;
    finishActivity(L, 'trace', good / steps.length, 3, back);
  }

  /* ================= end of a round ================= */
  async function finishActivity(L, kind, acc, bonus, back) {
    const s = OZ.store.s;
    s.rounds++;
    if (L) s.letters[L].done[kind] = true;
    OZ.store.save();
    const stage = setStage(back);
    const stars = acc >= 0.8 ? 3 : acc >= 0.5 ? 2 : 1;
    const av = el('div', { class: 'celebrate-av', html: OZ.avatar.svg(s.equipped) });
    const again = el('button', { class: 'block-btn purple' }, 'עוד סיבוב 🔁');
    const done = el('button', { class: 'block-btn green' }, 'סיימתי ✓');
    stage.appendChild(el('div', { class: 'card end-card' }, [
      av,
      el('h2', { style: { fontSize: '40px' } }, 'סיימת! 🎉'),
      el('div', { class: 'stars' }, [1, 2, 3].map((k) => el('span', {}, k <= stars ? '⭐' : '☆'))),
      el('div', { class: 'earned' }, ['+' + bonus, OZ.ui.coinIcon()]),
      el('div', { class: 'row' }, [again, done]),
    ]));
    OZ.ui.giveCoins(bonus, av);
    OZ.ui.bounce(av.firstChild, 'jump');
    OZ.audio.say(OZ.ui.praise().parts);
    again.addEventListener('click', () => { OZ.audio.sfx.tap(); start(kind === 'mixed' ? 'mixed' : kind, L, back); });
    done.addEventListener('click', () => { OZ.audio.sfx.tap(); back(); });

    // Unlock the next letter after Hear & Tap and Trace & Write are done.
    const idx = D.TEST.order.indexOf(L);
    if (L && idx === s.unlocked - 1 && s.letters[L].done.hear && s.letters[L].done.trace && s.unlocked < D.TEST.order.length) {
      s.unlocked++;
      OZ.store.save();
      const nextL = D.TEST.order[s.unlocked - 1];
      await OZ.audio.wait(1400);
      OZ.ui.giveCoins(5, av);
      OZ.ui.bigCelebrate('פתחת את האות ' + nextL + '! 🔓', 'אלוף! עוד אות במסלול');
    } else if (L && idx === D.TEST.order.length - 1 && s.letters[L].done.hear && s.letters[L].done.trace && !s.allDone) {
      s.allDone = true;
      OZ.store.save();
      await OZ.audio.wait(1400);
      OZ.ui.bigCelebrate('סיימת את כל האותיות למבחן! 🏆', 'עכשיו תרגול כמו במבחן');
    }
  }

  function start(kind, L, back) {
    OZ.audio.stop();
    if (kind === 'meet') return meet(L, back);
    if (kind === 'hear') return hear(L, back);
    if (kind === 'trace') return trace(L, back);
    if (kind === 'match') return match(L, back);
    if (kind === 'detective') return detective(L, back);
    if (kind === 'mixed') return hear(null, back, true);
  }

  return { start, cancel, askChoice, setStage, dots, waitClick };
})();
