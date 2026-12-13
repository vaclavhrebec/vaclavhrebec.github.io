/* Ear training — shared core: helpers, sound, storage, quiz engine, router.
   Each room registers itself with E.room({...}) in its own file. */
'use strict';
window.E = (function () {
  const E = {};

  /* ---------- tiny DOM helper ---------- */
  E.h = function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
    for (const c of kids.flat(9)) {
      if (c == null || c === false) continue;
      el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    }
    return el;
  };
  const h = E.h;

  E.rand = n => Math.floor(Math.random() * n);
  E.pick = a => a[E.rand(a.length)];
  E.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = E.rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  E.wpick = list => { // [{w, ...}]
    const tot = list.reduce((s, x) => s + (x.w || 1), 0); let r = Math.random() * tot;
    for (const x of list) { r -= (x.w || 1); if (r <= 0) return x; } return list[list.length - 1];
  };

  /* ---------- storage (best effort; the page works without it) ---------- */
  E.load = (k, d) => { try { const v = localStorage.getItem('ear.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  E.save = (k, v) => { try { localStorage.setItem('ear.' + k, JSON.stringify(v)); } catch (e) {} };
  /* practice days: every answered question marks today; the streak counts days in a row up to today (or yesterday) */
  const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  E.practised = function () {
    const days = E.load('days', {}), k = dayKey(new Date());
    days[k] = (days[k] || 0) + 1;
    const keys = Object.keys(days).sort(); while (keys.length > 400) delete days[keys.shift()];
    E.save('days', days);
  };
  E.streak = function () {
    const days = E.load('days', {}), d = new Date();
    if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
    let n = 0; while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return {n, today: days[dayKey(new Date())] || 0};
  };

  /* ---------- teacher links ----------
     A link ?set=… carries a room's settings (and the sound and pitch): opening it puts them in place.
     The player's own settings are kept aside once, and come back with "Back to my own settings". */
  const b64 = { enc: s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
                dec: s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))) };
  (function () {
    let u; try { u = new URL(location.href); } catch (e) { return; }
    const raw = u.searchParams.get('set'); if (!raw) return;
    try {
      const j = JSON.parse(b64.dec(raw)), keys = Object.keys(j.c || {}).filter(k => /^cfg\.[a-z]+$/.test(k));
      const own = E.load('own', null) || { cfg: {}, settings: E.load('settings', null) };
      keys.forEach(k => { if (!(k in own.cfg)) own.cfg[k] = E.load(k, null); E.save(k, j.c[k]); });
      E.save('own', own);
      if (j.s) { const cur = E.load('settings', {}); ['timbre', 'a4'].forEach(k => { if (j.s[k] != null) cur[k] = j.s[k]; }); E.save('settings', cur); }
      u.searchParams.delete('set');
      history.replaceState(null, '', u.pathname + u.search + (j.r ? '#' + j.r : u.hash));
    } catch (e) {}
  })();
  E.ownBack = function () {
    const own = E.load('own', null); if (!own) return;
    Object.keys(own.cfg || {}).forEach(k => { try { own.cfg[k] == null ? localStorage.removeItem('ear.' + k) : E.save(k, own.cfg[k]); } catch (e) {} });
    if (own.settings) E.save('settings', own.settings);
    try { localStorage.removeItem('ear.own'); } catch (e) {}
    location.reload();
  };
  /* a link that opens room r with its present settings; the daily mix takes every room's settings */
  E.linkFor = function (r) {
    const c = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^ear\.cfg\.[a-z]+$/.test(k) && (r === 'mix' || k === 'ear.cfg.' + r)) c[k.slice(4)] = JSON.parse(localStorage.getItem(k)); } } catch (e) {}
    const s = { timbre: E.settings.timbre, a4: E.settings.a4 };
    const u = new URL(location.href); u.hash = ''; u.search = '';
    if (E.lang !== 'en') u.searchParams.set('lang', E.lang);
    u.searchParams.set('set', b64.enc(JSON.stringify({ r, c, s })));
    return u.toString().replace(/#$/, '') + '#' + r;
  };

  /* ---------- sound ---------- */
  const A = E.audio = { ctx: null, out: null, live: new Set() };
  A.get = function () {
    if (!A.ctx || A.ctx.state === 'closed') {
      const C = window.AudioContext || window.webkitAudioContext;
      A.ctx = new C();
      const comp = A.ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
      A.out = A.ctx.createGain(); A.out.gain.value = .8;
      A.out.connect(comp); comp.connect(A.ctx.destination);
      A.waves = {};
    }
    if (A.ctx.state !== 'running') { const p = A.ctx.resume(); if (p && p.catch) p.catch(() => {}); }   // 'suspended', or 'interrupted' on iPhone
    return A.ctx;
  };
  /* After the page has been left, iPhone and iPad can leave the audio dead, even when it still claims to be running.
     So the first tap or key after coming back opens a fresh one (it has to happen inside a tap to be allowed to sound). */
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let away = false;
  function revive() {
    if (!away || document.visibilityState === 'hidden') return;
    away = false;
    if (!A.ctx || (!IOS && A.ctx.state === 'running')) return;
    A.stop();
    const old = A.ctx; A.ctx = null;
    try { const p = old.close(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
    A.get();
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') away = true; });
  window.addEventListener('pagehide', () => { away = true; });
  ['touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, revive, true));
  A.stop = function () {
    const ctx = A.ctx; if (!ctx) return;
    if (VOICE.mod) VOICE.mod.silence();
    const t = ctx.currentTime;
    A.live.forEach(n => { try { n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + .03); n.o.forEach(o => o.stop(t + .05)); } catch (e) {} });
    A.live.clear();
    if (A.tuner) A.tuner.reset();
    (A.timers || []).forEach(clearTimeout); A.timers = [];
  };
  A.later = function (fn, ms) { (A.timers = A.timers || []).push(setTimeout(fn, ms)); };
  function wave(ctx, name) {
    if (A.waves[name]) return A.waves[name];
    const N = 24, re = new Float32Array(N), im = new Float32Array(N);
    for (let k = 1; k < N; k++) {
      let a = 0;
      if (name === 'organ') a = [0, 1, .55, .32, .2, .12, .07, .05, .035, .02][k] || 0;      // principal-like
      else if (name === 'piano') a = Math.pow(k, -1.35) * (k % 7 === 0 ? .3 : 1);
      else if (name === 'reed') a = (k % 2 ? 1 : .55) / Math.pow(k, .9);
      im[k] = a;
    }
    return (A.waves[name] = ctx.createPeriodicWave(re, im));
  }
  E.timbres = ['piano', 'organ', 'reed', 'sine', 'voice'];
  /* the human voice: Cantor, the singer of Cantare, sings each note on an open vowel. Until its data are in (or where a
     browser cannot run it) the piano sounds instead. */
  const VOICE = A.voice = { mod: null, started: false, n: 0 };
  A.loadVoice = function () {
    if (VOICE.started) return VOICE.promise;
    VOICE.started = true;
    VOICE.promise = import(new URL('../gym/cantare/js/cantor.js', document.baseURI).href).then(async m => {
      A.get();
      if (!(await m.attach(A.ctx, [A.out]))) return;
      VOICE.mod = m;
      await m.load(m.SINGERS);
    }).catch(() => { VOICE.started = false; });
    return VOICE.promise;
  };
  function voiceTone(f, t0, d, o) {
    const m = VOICE.mod; if (!m) return false;
    const a4 = E.settings.a4 || 440, midi = 69 + 12 * Math.log2(f / a4);
    let who = midi >= 67 ? 'soprano' : midi >= 60 ? 'alto' : midi >= 50 ? 'tenor' : 'bass';
    if (!m.ready(who)) return false;
    m.note({ steady: true, key: 'ear' + (++VOICE.n), voice: who, pan: 0, at: t0, end: t0 + Math.max(.25, d), midi, a4, level: (o.vol || .32) * 1.1, dyn: 1,
      syl: { on: [], v: 'a', co: [] }, tied: false, last: true });
    return true;
  }
  /* a′ is a setting (default 440 Hz). The frequency carries its key (.m), so that A.tone can play it in the tuning chosen
     for the whole site (window.TEMPER, /temper.js): equal, pure, Pythagorean, meantone or a well temperament. */
  E.mtof = m => { const f = new Number((E.settings.a4 || 440) * Math.pow(2, (m - 69) / 12)); f.m = m; return f; };
  A.tuner = window.TEMPER ? TEMPER.tuner({ gap: 1.2 }) : null;
  /* the frequency of key m (a whole number, or with a deliberate detuning) in the chosen tuning; in pure tuning it is tuned
     to what is sounding at t0 or to the first note of the phrase */
  A.tuned = function (f, t0, d, o) {
    if (!f || f.m == null || (o && o.raw) || !A.tuner) return +f;
    const k = Math.round(f.m);
    return +f * Math.pow(2, A.tuner.add(k, t0, d) / 1200);
  };
  /* one tone. f in Hz, t0 = absolute ctx time, d = seconds */
  /* Piano: recordings of a Yamaha C5 (Salamander Grand Piano V3, Alexander Holm, CC BY 3.0), one note every minor third.
     Each note is retuned from its measured pitch (audio/piano/map.json) to the a' of the settings. They are fetched and
     decoded as soon as the page is open, so that the first note already sounds like a piano. Until they are there
     (or if they cannot be fetched) the synthesised piano is used. */
  const PIANO = A.piano = { bufs: {}, notes: [], started: false, ready: false };
  A.loadPiano = function () {
    if (PIANO.started) return PIANO.promise;
    PIANO.started = true;
    const base = new URL('audio/piano/', document.baseURI).href;
    PIANO.promise = fetch(base + 'map.json').then(r => r.json()).then(map => {
      const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const dec = new Off(2, 44100, 44100);
      return Promise.all(map.notes.map(n => fetch(base + n.m + '.mp3').then(r => r.arrayBuffer())
        .then(a => new Promise((ok, no) => { const p = dec.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no); }))
        .then(buf => { PIANO.bufs[n.m] = buf; PIANO.notes.push(n); }).catch(() => {})))
        .then(() => { PIANO.ready = PIANO.notes.length > 8; });
    }).catch(() => { PIANO.started = false; });
    return PIANO.promise;
  };
  function pianoTone(ctx, f, t0, d, o) {
    const midi = 69 + 12 * Math.log2(f / (E.settings.a4 || 440));
    let n = null;
    PIANO.notes.forEach(x => { if (!n || Math.abs(x.m - midi) < Math.abs(n.m - midi)) n = x; });
    if (!n) return false;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = PIANO.bufs[n.m];
    // the recording sounds at (a' * 2^((m-69)/12)) * 2^(c/1200); bring it to f
    const f0 = (E.settings.a4 || 440) * Math.pow(2, (n.m - 69) / 12) * Math.pow(2, n.c / 1200);
    src.playbackRate.value = f / f0;
    const v = (o.vol || .32) * 4.2, rel = Math.min(.45, .12 + d * .1);
    g.gain.setValueAtTime(v, t0);
    g.gain.setValueAtTime(v, t0 + d);                       // the damper falls when the key is let go
    g.gain.exponentialRampToValueAtTime(.0008, t0 + d + rel);
    src.connect(g); g.connect(A.out);
    src.start(t0); src.stop(t0 + d + rel + .05);
    const nn = { g, o: [src] }; A.live.add(nn);
    src.onended = () => A.live.delete(nn);
    return true;
  }
  A.tone = function (f, t0, d, o) {
    o = o || {};
    f = A.tuned(f, t0, d, o);
    const ctx = A.get(), tim = o.timbre || E.settings.timbre || 'piano';
    if (tim === 'voice') { if (!VOICE.started) A.loadVoice(); if (voiceTone(f, t0, d, o)) return; }
    if (tim === 'piano' || tim === 'voice') { if (!PIANO.started) A.loadPiano(); if (PIANO.ready && pianoTone(ctx, f, t0, d, o)) return; }
    const g = ctx.createGain(), osc = ctx.createOscillator();
    if (tim === 'sine') osc.type = 'sine'; else osc.setPeriodicWave(wave(ctx, tim));
    osc.frequency.value = f;
    const v = (o.vol || .32) * (tim === 'sine' ? 1.1 : 1);
    const nodes = [osc];
    let src = osc;
    if (tim === 'piano') {   // brightness falls as the tone decays
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(12000, f * 12), t0);
      lp.frequency.exponentialRampToValueAtTime(Math.max(f * 2.5, 400), t0 + Math.max(.3, d));
      osc.connect(lp); src = lp;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(v, t0 + .006);
      g.gain.exponentialRampToValueAtTime(v * .35, t0 + .45);
      g.gain.exponentialRampToValueAtTime(v * .12, t0 + d);
      g.gain.linearRampToValueAtTime(0, t0 + d + .12);
    } else {
      const att = tim === 'organ' ? .035 : .05;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(v, t0 + att);
      g.gain.setValueAtTime(v, t0 + Math.max(att, d - .06));
      g.gain.linearRampToValueAtTime(0, t0 + d + .04);
    }
    src.connect(g); g.connect(A.out);
    osc.start(t0); osc.stop(t0 + d + .2);
    const n = { g, o: nodes }; A.live.add(n);
    osc.onended = () => A.live.delete(n);
  };
  /* short percussive click for metronome / rhythm */
  A.click = function (t0, o) {
    o = o || {};
    const ctx = A.get(), g = ctx.createGain(), osc = ctx.createOscillator();
    osc.type = 'triangle'; osc.frequency.value = o.f || 1600;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(o.vol || .35, t0 + .002);
    g.gain.exponentialRampToValueAtTime(.001, t0 + (o.d || .05));
    osc.connect(g); g.connect(A.out); osc.start(t0); osc.stop(t0 + .08);
    const n = { g, o: [osc] }; A.live.add(n); osc.onended = () => A.live.delete(n);
  };
  /* a click without a pitch: a short burst of filtered noise (f = centre of the band; high for one hand, low for the other) */
  A.tick = function (t0, o) {
    o = o || {};
    const ctx = A.get();
    if (!A.noise || A.noise.sampleRate !== ctx.sampleRate) {
      const n = Math.floor(ctx.sampleRate * .08), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      A.noise = b;
    }
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = A.noise; bp.type = 'bandpass'; bp.frequency.value = o.f || 3200; bp.Q.value = o.q || .7;
    const v = o.vol || .7, d = o.d || .04;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .0015); g.gain.exponentialRampToValueAtTime(.001, t0 + d);
    src.connect(bp); bp.connect(g); g.connect(A.out); src.start(t0); src.stop(t0 + d + .03);
    const n = { g, o: [src] }; A.live.add(n); src.onended = () => A.live.delete(n);
  };
  A.now = () => A.get().currentTime + .06;

  /* global listening settings */
  E.settings = Object.assign({ timbre: 'voice', a4: 440 }, E.load('settings', {}));
  /* 13 Dec 2026: the singing voice became the default sound, once for everyone */
  if (!E.settings.voiceDefault) { E.settings.timbre = 'voice'; E.settings.voiceDefault = true; E.save('settings', E.settings); }
  setTimeout(() => { if (E.settings.timbre === 'piano' && E.audio && E.audio.loadPiano) E.audio.loadPiano(); if (E.settings.timbre === 'voice' && E.audio && E.audio.loadVoice) { E.audio.loadPiano(); E.audio.loadVoice(); } }, 0);
  E.saveSettings = () => E.save('settings', E.settings);

  /* ---------- pitch spelling & names ---------- */
  // pitch = {l: letter 0..6 (C..B), a: alteration -2..2, o: octave}
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  E.midiOf = p => 12 * (p.o + 1) + NAT[p.l] + p.a;
  E.addInterval = function (p, steps, semis) {   // steps: diatonic steps (0 = unison)
    const l = (p.l + steps) % 7, o = p.o + Math.floor((p.l + steps) / 7);
    const base = 12 * (o + 1) + NAT[l];
    return { l, a: E.midiOf(p) + semis - base, o };
  };
  const ACC = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };
  E.noteName = function (p, lang) {
    lang = lang || E.lang;
    if (lang === 'fr') {
      const n = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'][p.l];
      return n + ({ '-2': ' double bémol', '-1': ' bémol', '0': '', '1': ' dièse', '2': ' double dièse' })[p.a];
    }
    if (lang === 'de' || lang === 'cs') {
      const L = 'CDEFGAH'[p.l];
      if (p.a === 0) return L;
      if (p.l === 6 && p.a === -1) return 'B';
      if (p.l === 6 && p.a === -2) return lang === 'de' ? 'Heses' : 'Heses';
      if (p.a > 0) return L + (p.a === 1 ? 'is' : 'isis');
      if (p.l === 2 || p.l === 5) return L + (p.a === -1 ? 's' : 'ses'); // Es, As
      return L + (p.a === -1 ? 'es' : 'eses');
    }
    return 'CDEFGAB'[p.l] + ACC[p.a];
  };

  /* ---------- language ---------- */
  E.LANGS = ['en', 'de', 'fr', 'cs', 'es'];
  E.lang = (function () {
    let l = new URL(location.href).searchParams.get('lang');
    if (!l) { try { l = localStorage.getItem('lang'); } catch (e) {} }
    if (!l) {
      const pref = (navigator.languages || [navigator.language || 'en']).map(x => x.slice(0, 2).toLowerCase());
      l = pref.find(x => ['de', 'fr', 'cs', 'es', 'sk', 'en'].includes(x)) || 'en';
      if (l === 'sk') l = 'cs';
    }
    l = E.LANGS.includes(l) ? l : 'en';
    try { localStorage.setItem('lang', l); } catch (e) {}   /* so the Tuning systems page opens in the same language */
    return l;
  })();
  E.t = function (s, vars) {
    let r = (E.lang !== 'en' && window.EAR_T && EAR_T[E.lang] && EAR_T[E.lang][s]) || s;
    if (vars) for (const k in vars) r = r.split('{' + k + '}').join(vars[k]);
    return r;
  };
  E.colon = () => E.lang === 'fr' ? '\u202f: ' : ': ';
  E.tn = o => (o && (o[E.lang] || (E.lang === 'es' && window.EAR_T && EAR_T.es && EAR_T.es[o.en]) || o.en)) || '';   // names given as {en,de,fr,cs}
  E.setLang = function (l) {
    E.lang = E.LANGS.includes(l) ? l : 'en';
    document.documentElement.lang = E.lang;
    try { localStorage.setItem('lang', E.lang); } catch (e) {}
    const u = new URL(location.href);
    if (E.lang === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', E.lang);
    history.replaceState(null, '', u);
    E.render();
  };

  /* ---------- quiz engine shared by the identification rooms ----------
     spec: { id, title, lede, options(): [{id,label,group?}], ask(): question,
             play(q, which?), stage?(q, el), reveal(q): string, compare?(q, optionId),
             settings(el, rerun), cols? }
     question: { answer: id | [ids] } */
  E.quiz = function (spec, root) {
    const st = spec._st || (spec._st = { q: null, done: false, chosen: null, sess: { n: 0, ok: 0, streak: 0, best: 0 } });
    const all = E.load('stats.' + spec.id, { n: 0, ok: 0 });
    const pref = E.settings;
    const T = E.t;

    function correctIds(q) { return [].concat(q.answer); }
    function newQ(autoplay) {
      E.audio.stop();
      st.q = spec.ask(); st.done = false; st.chosen = null;
      draw();
      if (autoplay && spec.play) spec.play(st.q);
    }
    function answer(id) {
      if (!st.q || st.done) return;
      const ok = correctIds(st.q).includes(id);
      st.done = true; st.chosen = id;
      st.sess.n++; all.n++;
      if (ok) { st.sess.ok++; all.ok++; st.sess.streak++; st.sess.best = Math.max(st.sess.best, st.sess.streak); }
      else st.sess.streak = 0;
      E.save('stats.' + spec.id, all);
      E.practised();
      if (spec.after) spec.after(st.q, ok);
      draw();
      if (ok && pref.autoNext !== false) {
        clearTimeout(st.timer);
        st.timer = setTimeout(() => { if (st.done && document.body.contains(root)) newQ(true); }, spec.autoDelay || 1300);
      }
    }

    let el = {};
    function draw() {
      root.innerHTML = '';
      const opts = spec.options();
      const q = st.q;
      el.stage = h('div', { class: 'stage' });
      if (spec.stage) spec.stage(q, el.stage, st);

      const playBtn = h('button', { class: 'btn primary', type: 'button', onclick: () => { if (!st.q) newQ(true); else spec.play && spec.play(st.q); } },
        q ? (spec.playLabel ? spec.playLabel(true) : T('Play again')) : T('Start'));
      const nextBtn = h('button', { class: 'btn', type: 'button', disabled: !q, onclick: () => newQ(true) }, T('Next'));
      const acts = h('div', { class: 'acts' }, spec.play ? playBtn : (!q ? playBtn : null), q ? nextBtn : null,
        h('span', { class: 'keys-hint' }, spec.play ? T('Space: play again · Enter: next') : T('Enter: next')));

      let fb = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
      if (q && st.done) {
        const ok = correctIds(q).includes(st.chosen);
        fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
        fb.append(h('b', null, ok ? T('Correct.') : T('Not quite.')), ' ', h('span', { html: spec.reveal(q) }));
        if (!ok && spec.compare) {
          fb.append(h('span', { class: 'cmp' },
            h('button', { type: 'button', class: 'mini', onclick: () => spec.play(q) }, '▶ ' + T('correct answer')),
            h('button', { type: 'button', class: 'mini', onclick: () => spec.compare(q, st.chosen) }, '▶ ' + T('your answer'))));
        }
      } else if (q) fb.append(h('span', { class: 'muted' }, spec.prompt ? spec.prompt(q) : T('Which one is it?')));
      else fb.append(h('span', { class: 'muted' }, T('Press Start. The first sound plays straight away.')));

      const grid = h('div', { class: 'answers', style: spec.cols ? '--cols:' + spec.cols : null });
      let lastGroup = null;
      opts.forEach((o, i) => {
        if (o.group && o.group !== lastGroup && spec.groupHeads) { grid.append(h('div', { class: 'ghead' }, o.group)); }
        lastGroup = o.group;
        const cls = ['ans'];
        if (q && st.done) {
          if (correctIds(q).includes(o.id)) cls.push('is-right');
          else if (o.id === st.chosen) cls.push('is-wrong');
        }
        grid.append(h('button', { type: 'button', class: cls.join(' '), disabled: !q, 'data-id': o.id, onclick: () => answer(o.id) },
          o.label, o.sub ? h('small', null, o.sub) : null));
      });

      const pct = st.sess.n ? Math.round(100 * st.sess.ok / st.sess.n) : 0;
      const stats = h('div', { class: 'stats' },
        h('span', null, T('This session'), E.colon(), h('b', null, st.sess.ok + ' / ' + st.sess.n), st.sess.n ? ' (' + pct + ' %)' : ''),
        h('span', null, T('Streak'), E.colon(), h('b', null, st.sess.streak)),
        h('span', { class: 'muted' }, T('All time'), E.colon(), all.ok + ' / ' + all.n),
        h('button', { type: 'button', class: 'linkish', onclick: () => { st.sess = { n: 0, ok: 0, streak: 0, best: 0 }; all.n = all.ok = 0; E.save('stats.' + spec.id, all); draw(); } }, T('Reset')));

      const set = h('details', { class: 'settings', open: spec._openSet || null, ontoggle: e => spec._openSet = e.target.open });
      set.append(h('summary', null, T('Settings')));
      const sb = h('div', { class: 'setbody' });
      spec.settings(sb, () => { st.q = null; st.done = false; draw(); });
      if (spec.play && !spec.ownTimbre) sb.append(E.timbreField());
      sb.append(E.checkField(T('Go on to the next question automatically after a correct answer'), pref.autoNext !== false, v => { pref.autoNext = v; E.saveSettings(); }));
      if (!spec.noShare) sb.append(E.shareField(spec.id));
      set.append(sb);

      root.append(h('div', { class: 'panel' }, el.stage, acts, fb), grid, stats, set);
    }
    root._keys = function (e) {
      if (e.target.closest('input,select,textarea,summary')) return;
      if (e.code === 'Space' && spec.play) { e.preventDefault(); if (!st.q) newQ(true); else spec.play(st.q); }
      else if (e.key === 'Enter') { e.preventDefault(); newQ(true); }
    };
    draw();
    return { redraw: draw, next: newQ, state: st };
  };

  /* ---------- small form fields ---------- */
  E.checkField = (label, val, on) => h('label', { class: 'chk' },
    h('input', { type: 'checkbox', checked: !!val, onchange: e => on(e.target.checked) }), h('span', null, label));
  E.selectField = (label, val, opts, on) => h('label', { class: 'fld' }, h('span', null, label),
    h('select', { onchange: e => on(e.target.value) }, opts.map(o => h('option', { value: o.v, selected: String(o.v) === String(val) }, o.l))));
  E.rangeField = (label, val, min, max, step, fmt, on) => {
    const out = h('output', null, fmt(val));
    return h('label', { class: 'fld' }, h('span', null, label, ' ', out),
      h('input', { type: 'range', min, max, step, value: val, oninput: e => { out.textContent = fmt(+e.target.value); on(+e.target.value); } }));
  };
  E.chips = (items, onToggle) => h('div', { class: 'chips' }, items.map(it =>
    h('label', { class: 'chip' + (it.on ? ' on' : '') },
      h('input', { type: 'checkbox', checked: !!it.on, onchange: e => { e.target.parentNode.classList.toggle('on', e.target.checked); onToggle(it.id, e.target.checked); } }),
      it.label)));
  /* "Link with these settings": for teachers, to give students exactly this exercise */
  E.shareField = function (room) {
    const out = h('div', { class: 'share' });
    const btn = h('button', { type: 'button', class: 'mini', onclick: async () => {
      const link = E.linkFor(room);
      out.querySelectorAll('input,.ok').forEach(n => n.remove());
      const inp = h('input', { type: 'text', readonly: true, value: link, 'aria-label': E.t('Link') });
      out.append(inp);
      let done = false;
      try { await navigator.clipboard.writeText(link); done = true; } catch (e) {}
      inp.select();
      out.append(h('span', { class: 'ok' }, done ? E.t('Copied. Students who open it get this exercise with these settings.') : E.t('Copy this link. Students who open it get this exercise with these settings.')));
    } }, '🔗 ' + E.t('Link with these settings'));
    out.prepend(btn);
    return out;
  };
  E.timbreField = () => { const fr = document.createDocumentFragment(); fr.append(E.selectField(E.t('Sound'), E.settings.timbre,
    [{ v: 'voice', l: E.t('Human voice') }, { v: 'piano', l: E.t('Piano-like') }, { v: 'organ', l: E.t('Organ (principal)') }, { v: 'reed', l: E.t('Reed') }, { v: 'sine', l: E.t('Sine tone') }],
    v => { E.settings.timbre = v; E.saveSettings(); if (v === 'piano') E.audio.loadPiano(); if (v === 'voice') E.audio.loadVoice(); }), E.tuningField()); return fr; };
  /* the tuning of what is played, shared with every page of the site */
  E.tuningField = () => window.TEMPER ? h('label', { class: 'fld', title: TEMPER.t('hint') }, h('span', null, TEMPER.t('Tuning')), TEMPER.select()) : null;

  /* ---------- rooms & router ---------- */
  E.rooms = [];
  E.specs = {};                                   // the quiz of each room, for the daily mix
  E.room = r => { E.rooms.push(r); if (r.spec) E.specs[r.id] = r.spec; };
  E.roman = n => { let s = ''; [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } }); return s; };
  function ownBanner() {
    if (!E.load('own', null)) return null;
    return h('div', { class: 'ownbar' }, h('span', null, E.t('These exercises are set up from a teacher’s link.')),
      h('button', { type: 'button', class: 'mini', onclick: E.ownBack }, E.t('Back to my own settings')));
  }
  let current = null;
  E.render = function () {
    const id = location.hash.slice(1);
    const room = E.rooms.find(r => r.id === id);
    E.audio.stop();
    if (current && current.leave) current.leave();
    current = room || null;
    document.body.classList.toggle('in-room', !!room);
    document.querySelectorAll('[data-t]').forEach(n => n.textContent = E.t(n.dataset.t));
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === E.lang));
    document.querySelectorAll('.lang').forEach(g => g.setAttribute('aria-label', ({de: 'Sprache', fr: 'Langue', cs: 'Jazyk', es: 'Idioma'})[E.lang] || 'Language'));
    const main = document.getElementById('main');
    main.innerHTML = '';
    document.title = room ? E.t(room.title) + ' · The Ear Trainer' : 'The Ear Trainer · Václav Hřebec';
    const ob = ownBanner(); if (ob) main.append(ob);
    if (!room) { E.hub(main); window.scrollTo(0, 0); return; }
    const box = h('div', { class: 'roombox' });
    main.append(
      h('div', { class: 'room-head' },
        h('a', { href: '#', class: 'back' }, '← ' + E.t('All exercises')),
        h('div', { class: 'num' }, room.num),
        h('h1', null, E.t(room.title)),
        h('p', { class: 'lede' }, E.t(room.lede))),
      box);
    room.mount(box);
    if (!E._scrolled) window.scrollTo(0, 0);
  };
  E.hub = function (main) {
    /* today: the streak, and a room suggested for the day (a different one each day) */
    const shown = E.rooms.filter(r => !r.hidden);
    const sk = E.streak(), day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), sug = shown[day % shown.length];
    main.append(h('div', { class: 'today' },
      h('div', { class: 'tcol' },
        h('span', { class: 'tl' }, E.t('Today')),
        h('span', { class: 'tv' }, sk.today ? (sk.today === 1 ? E.t('1 exercise') : E.t('{n} exercises', { n: sk.today })) : E.t('Not practised yet'))),
      h('div', { class: 'tcol' },
        h('span', { class: 'tl' }, E.t('Days in a row')),
        h('span', { class: 'tv' }, String(sk.n))),
      h('div', { class: 'tcol grow' },
        h('span', { class: 'tl' }, E.t('Daily mix')),
        h('a', { class: 'tv', href: '#mix' }, E.t('{n} minutes from all rooms', { n: E.load('cfg.mix', {}).min || 10 }) + ' →')),
      h('div', { class: 'tcol grow' },
        h('span', { class: 'tl' }, E.t('Suggested for today')),
        h('a', { class: 'tv', href: '#' + sug.id }, E.t(sug.title) + ' →')),
      h('div', { class: 'tcol grow' },
        h('span', { class: 'tl' }, E.t('Then sing it')),
        h('a', { class: 'tv', href: '../gym/' }, 'The Counterpoint Gym →'))));
    main.append(h('div', { class: 'rooms' }, shown.map(r =>
      h('a', { class: 'card', href: '#' + r.id },
        h('div', { class: 'pic', html: r.icon ? r.icon() : '' }),
        h('div', { class: 'body' },
          h('span', { class: 'num' }, r.num),
          h('h2', null, E.t(r.title)),
          h('p', null, E.t(r.desc)),
          h('span', { class: 'meta' }, E.t(r.meta, r.metaVars)))))));
    /* the tuning systems have moved to a project of their own, the Tuning Lab (/tuninglab/) */
  };
  document.addEventListener('keydown', e => {
    const q = document.querySelector('.quiz');
    if (q && q._keys) q._keys(e);
  });
  window.addEventListener('hashchange', () => E.render());
  return E;
})();
