/* Small UI helpers: element builder, top bar, celebrations, modals, the mic button. */
OZ.ui = (function () {
  const $ = (sel) => document.querySelector(sel);

  // el('div', {class:'x', onclick: fn}, [children or text])
  function el(tag, attrs, kids) {
    const n = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'html') n.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    [].concat(kids == null ? [] : kids).forEach((c) => {
      if (c == null || c === false) return;
      n.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return n;
  }
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function weightedPick(items, wfn) {
    const ws = items.map(wfn), tot = ws.reduce((a, b) => a + b, 0);
    let r = Math.random() * tot;
    for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  }
  function letterVars(L) {
    const d = OZ.data.LETTERS[L];
    if (d) return '--c:' + d.color + ';--d:' + d.dark;
    const i = OZ.data.ABC.findIndex((x) => x.u === L);
    const c = OZ.data.RAINBOW[(i < 0 ? 0 : i) % OZ.data.RAINBOW.length];
    return '--c:' + c + ';--d:' + shade(c, -0.25);
  }
  function shade(hex, p) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    r = Math.round(r * (1 + p)); g = Math.round(g * (1 + p)); b = Math.round(b * (1 + p));
    return '#' + [r, g, b].map((x) => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0')).join('');
  }

  /* ---------- top bar ---------- */
  function coinIcon() { return el('span', { class: 'coin-ico' }, '★'); }
  function topbar(opts) {
    const s = OZ.store.s;
    const bar = $('#topbar');
    bar.innerHTML = '';
    bar.appendChild(el('div', { class: 'chip', html: OZ.avatar.svg(s.equipped, 'mini-av') + '<span>' + esc(OZ.data.NAME.he) + '</span>' }));
    bar.appendChild(el('div', { class: 'spacer' }));
    bar.appendChild(el('div', { class: 'chip coins', id: 'coin-chip' }, [coinIcon(), el('span', { id: 'coin-n' }, s.coins)]));
    bar.appendChild(el('button', { class: 'icon-btn', 'aria-label': 'הגדרות', onclick: () => OZ.app.settings() }, '⚙️'));
    // Back sits at the far left, pointing left (the page is right-to-left, so the last item is leftmost).
    if (opts && opts.back) {
      bar.appendChild(el('button', { class: 'icon-btn back-btn', 'aria-label': 'אחורה', onclick: () => { OZ.audio.sfx.tap(); OZ.audio.stop(); opts.back(); } }, [el('span', {}, 'אחורה'), '⬅️']));
    }
  }
  function refreshCoins() { const n = $('#coin-n'); if (n) n.textContent = OZ.store.s.coins; }
  function esc(t) { return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* ---------- feedback ---------- */
  function toast(text) {
    const t = el('div', { class: 'toast' }, text);
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2300);
  }
  function coinPop(n, from) {
    const fx = $('#fx');
    const r = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    const p = el('div', { class: 'coin-pop', style: { left: r.left + r.width / 2 - 30 + 'px', top: r.top + 'px' } }, [coinIcon(), '+' + n]);
    fx.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
  function giveCoins(n, from) {
    OZ.store.addCoins(n);
    OZ.audio.sfx.coin();
    coinPop(n, from);
    refreshCoins();
    const chip = $('#coin-chip');
    if (chip) { chip.classList.remove('jump'); void chip.offsetWidth; chip.classList.add('jump'); }
  }
  function confetti(count) {
    if (OZ.store.s.settings.quiet) return;
    const fx = $('#fx');
    for (let i = 0; i < (count || 90); i++) {
      const c = el('div', { class: 'confetti', style: {
        left: Math.random() * 100 + 'vw',
        background: pick(OZ.data.RAINBOW),
        animationDuration: 1.8 + Math.random() * 1.8 + 's',
        animationDelay: Math.random() * 0.6 + 's',
        width: 8 + Math.random() * 10 + 'px', height: 8 + Math.random() * 10 + 'px',
        borderRadius: Math.random() > 0.5 ? '50%' : '3px',
      } });
      fx.appendChild(c);
      setTimeout(() => c.remove(), 4400);
    }
  }
  // Praise in Hebrew, with more English as he plays more.
  function praise() {
    const p = pick(OZ.data.PRAISE);
    const N = OZ.data.NAME;
    if (Math.random() < OZ.store.englishRatio()) {
      const en = p[1].replace(/!$/, ', ' + N.en + '!');
      return { text: en, parts: [[en, 'en', 0.95]] };
    }
    const he = p[0].replace('!', '') + ' ' + N.he + '!';
    return { text: he, parts: [[he, 'he']] };
  }
  function tryAgain() {
    const p = pick(OZ.data.TRY_AGAIN);
    if (Math.random() < OZ.store.englishRatio()) return { text: p[1], parts: [[p[1], 'en', 0.95]] };
    return { text: p[0], parts: [[p[0], 'he']] };
  }
  function bounce(node, cls) { if (!node) return; node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }

  /* ---------- modal ---------- */
  function modal(content, opts) {
    opts = opts || {};
    const bg = el('div', { class: 'modal-bg' });
    const box = el('div', { class: 'modal ' + (opts.cls || '') }, content);
    bg.appendChild(box);
    if (opts.dismiss !== false) bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
    document.body.appendChild(bg);
    function close() { bg.remove(); if (opts.onclose) opts.onclose(); }
    return { close, box };
  }

  // Big milestone celebration: confetti, cheer, the avatar dances.
  function bigCelebrate(title, sub) {
    return new Promise((resolve) => {
      OZ.audio.sfx.cheer();
      confetti(120);
      const av = el('div', { class: 'celebrate-av', html: OZ.avatar.svg(OZ.store.s.equipped) });
      const m = modal([
        av,
        el('h2', {}, title),
        sub ? el('p', { class: 'sub' }, sub) : null,
        el('button', { class: 'block-btn green', onclick: () => { m.close(); } }, 'יש! 🎉'),
      ], { cls: 'big-celebrate', onclose: resolve });
      setTimeout(() => bounce(av.firstChild, OZ.store.s.settings.quiet ? 'jump' : 'dance'), 150);
    });
  }

  /* ---------- optional "say it" mic button ---------- */
  function micButton(word) {
    if (!OZ.store.s.settings.mic || !OZ.audio.canListen) return null;
    const note = el('div', { class: 'mic-note' });
    const btn = el('button', { class: 'block-btn mic-btn' }, ['🎤 ', el('span', { class: 'en' }, 'Say it!')]);
    let busy = false;
    btn.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      btn.classList.add('listening');
      note.textContent = '👂 אני מקשיב... תגיד: ' + word;
      const r = await OZ.audio.listen(word);
      btn.classList.remove('listening');
      busy = false;
      if (r.result === 'yes') {
        note.textContent = '🌟 שמעתי "' + word + '"! מעולה!';
        OZ.audio.say([['Wow! I heard ' + word + '!', 'en', 0.95]]);
        giveCoins(1, btn);
      } else if (r.result === 'close') {
        note.textContent = '👍 כמעט! תקשיב: ' + word;
        OZ.audio.say([['Nice try!', 'en', 0.95], [word, 'en', 0.75]]);
      } else if (r.result === 'unsupported' || r.result === 'error') {
        note.textContent = '🎤 המיקרופון לא זמין כרגע — זה בסדר!';
      } else {
        note.textContent = '😊 ננסה פעם אחרת. תקשיב: ' + word;
        OZ.audio.say([[word, 'en', 0.75]]);
      }
    });
    return el('div', { class: 'row', style: { flexDirection: 'column', gap: '8px' } }, [btn, note]);
  }

  return { $, el, shuffle, pick, weightedPick, letterVars, shade, topbar, refreshCoins, coinIcon, toast, giveCoins, coinPop, confetti, praise, tryAgain, bounce, modal, bigCelebrate, micButton, esc };
})();
