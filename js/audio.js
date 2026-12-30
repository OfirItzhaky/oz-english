/* Voice (text-to-speech), little sound effects, and the optional speech check. */
OZ.audio = (function () {
  const synth = window.speechSynthesis;
  let voices = [];
  function loadVoices() { voices = synth ? synth.getVoices() : []; }
  if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

  function pickVoice(lang) {
    const want = lang.slice(0, 2).toLowerCase();
    const alt = want === 'he' ? 'iw' : want;
    const list = voices.filter((v) => {
      const l = v.lang.toLowerCase().replace('_', '-');
      return l.startsWith(want) || l.startsWith(alt);
    });
    if (!list.length) return null;
    const exact = list.filter((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    const pool = exact.length ? exact : list;
    return pool.find((v) => /google/i.test(v.name)) || pool.find((v) => v.localService) || pool[0];
  }

  let token = 0;
  function speakOne(text, lang, rate, my) {
    return new Promise((resolve) => {
      if (!synth || my !== token) return resolve();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const v = pickVoice(lang);
      if (v) u.voice = v;
      u.rate = rate;
      u.pitch = lang.startsWith('en') ? 1.1 : 1;
      u.volume = Math.max(0.05, OZ.store.s.settings.volume);
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      u.onend = finish;
      u.onerror = finish;
      // Safety net: some engines never fire onend.
      setTimeout(finish, 1200 + text.length * 110 / rate);
      synth.speak(u);
    });
  }

  // say([['כל הכבוד', 'he'], ['cat', 'en']]) speaks parts in order.
  // A new say() cancels whatever was still speaking.
  async function say(parts, opts) {
    opts = opts || {};
    if (!synth) return;
    const my = ++token;
    synth.cancel();
    if (synth.paused) synth.resume();
    for (const p of parts) {
      if (my !== token) return;
      if (p === 'pause') { await wait(350); continue; }
      const [text, l, r] = p;
      const lang = l === 'he' ? 'he-IL' : 'en-US';
      const rate = r || (lang === 'en-US' ? 0.82 : 1.0);
      await speakOne(text, lang, rate, my);
    }
  }
  function stop() { token++; if (synth) synth.cancel(); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- sound effects (synthesised, nothing to download) ---------- */
  let ctx;
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type, vol) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    const v = (vol || 0.2) * OZ.store.s.settings.volume;
    const t = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const sfx = {
    tap() { tone(660, 0, 0.08, 'triangle', 0.12); },
    ding() { tone(880, 0, 0.25, 'sine', 0.25); tone(1320, 0.08, 0.35, 'sine', 0.2); },
    coin() { tone(988, 0, 0.1, 'square', 0.08); tone(1319, 0.08, 0.3, 'square', 0.08); },
    soft() { tone(440, 0, 0.18, 'sine', 0.12); tone(392, 0.12, 0.25, 'sine', 0.1); },
    pop() { tone(520, 0, 0.06, 'triangle', 0.15); tone(780, 0.04, 0.1, 'triangle', 0.12); },
    cheer() {
      if (OZ.store.s.settings.quiet) return sfx.ding();
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.18));
    },
    note(freq, dur) { tone(freq, 0, dur, 'triangle', 0.22); tone(freq * 2, 0, dur * 0.6, 'sine', 0.05); },
  };

  /* ---------- optional speech check ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function lev(a, b) {
    const m = [];
    for (let i = 0; i <= a.length; i++) { m[i] = [i]; }
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  // Resolves {result: 'yes' | 'close' | 'no' | 'unsupported' | 'error', heard}
  function listen(target) {
    return new Promise((resolve) => {
      if (!SR) return resolve({ result: 'unsupported' });
      stop();
      const r = new SR();
      r.lang = 'en-US';
      r.interimResults = false;
      r.maxAlternatives = 6;
      let settled = false;
      const end = (v) => { if (!settled) { settled = true; try { r.abort(); } catch (e) {} resolve(v); } };
      r.onresult = (ev) => {
        const alts = [];
        for (let i = 0; i < ev.results[0].length; i++) alts.push(ev.results[0][i].transcript.toLowerCase().trim());
        const t = target.toLowerCase();
        if (alts.some((a) => a.split(/\s+/).includes(t) || a === t)) return end({ result: 'yes', heard: alts[0] });
        const close = alts.some((a) => a.split(/\s+/).some((w) => w[0] === t[0] && lev(w, t) <= Math.max(2, t.length / 3)));
        end({ result: close ? 'close' : 'no', heard: alts[0] });
      };
      r.onerror = (e) => end({ result: e.error === 'no-speech' ? 'no' : 'error', heard: '' });
      r.onend = () => end({ result: 'no', heard: '' });
      setTimeout(() => end({ result: 'no', heard: '' }), 7000);
      try { r.start(); } catch (e) { end({ result: 'error' }); }
    });
  }

  return { say, stop, sfx, listen, canListen: !!SR, wait, unlock: ac };
})();
