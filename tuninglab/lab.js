/* Tuning Lab — shared code for all rooms: language (EN, DE, FR, CZ, ES), light/dark, the top bar, and the sound.
   The translations live in l10n.js (window.LAB_L = {de, fr, cs, es}); the key is always the English text. */
(function () {
  'use strict';
  const LANGS = ['en', 'de', 'fr', 'cs', 'es'];
  const D = () => window.LAB_L || {};
  let lang = new URL(location.href).searchParams.get('lang');
  if (!lang) { try { lang = localStorage.getItem('lang'); } catch (e) {} }
  if (!lang) lang = (navigator.language || 'en').slice(0, 2);
  if (lang === 'sk') lang = 'cs';
  if (!LANGS.includes(lang)) lang = 'en';
  try { localStorage.setItem('lang', lang); } catch (e) {}

  function t(s, vars) {
    let r = (lang !== 'en' && D()[lang] && D()[lang][s]) || s;
    if (vars) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return r;
  }
  const hooks = [];
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(n => { if (!n.dataset.en) n.dataset.en = n.textContent; n.textContent = t(n.dataset.en); });
    document.querySelectorAll('[data-h]').forEach(n => {
      if (n.dataset.en == null) n.dataset.en = n.innerHTML;
      n.innerHTML = (lang !== 'en' && D()[lang] && D()[lang]['#' + n.dataset.h]) || n.dataset.en;
    });
    document.querySelectorAll('[data-ta]').forEach(n => n.setAttribute('aria-label', t(n.dataset.ta)));
    document.querySelectorAll('[data-tt]').forEach(n => n.setAttribute('title', t(n.dataset.tt)));
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    document.querySelectorAll('a[data-keeplang]').forEach(a => {
      const u = new URL(a.getAttribute('href'), location.href);
      if (lang === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang);
      a.href = u.href;
    });
    const tt = document.body.dataset.title;
    if (tt) document.title = t(tt) + (document.body.dataset.room ? ' · ' + t('Tuning Lab') : '');
    hooks.forEach(f => f(lang));
  }

  /* the top bar: back to the site, the lab, language, light/dark, feedback */
  function topbar() {
    const top = document.querySelector('[data-top]');
    if (!top) return;
    const inRoom = !!document.body.dataset.room;
    const home = inRoom ? '../../' : '../';
    top.className = 'top';
    top.innerHTML =
      '<nav class="sitenav"><a href="' + home + '" data-keeplang>← Václav Hřebec</a><span aria-hidden="true">·</span>' +
      '<a href="https://vaclavhrebec.ch/#projects" data-t="Projects">Projects</a>' +
      (inRoom ? '<span aria-hidden="true">·</span><a href="../" data-keep data-keeplang data-t="Tuning Lab">Tuning Lab</a>' : '') +
      '<span aria-hidden="true">·</span><a data-keep href="' + (inRoom ? '../dictionary/' : 'dictionary/') + '" data-keeplang data-t="Dictionary">Dictionary</a></nav>' +
      '<div class="tools"><div class="lang" role="group" data-ta="Language">' +
      LANGS.map(l => '<button type="button" data-lang="' + l + '" lang="' + l + '">' + (l === 'cs' ? 'CZ' : l.toUpperCase()) + '</button>').join('') +
      '</div><button id="theme" type="button" data-t="Light / dark">Light / dark</button><span data-feedback-slot></span></div>';
    top.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
      lang = b.dataset.lang; try { localStorage.setItem('lang', lang); } catch (e) {}
      const u = new URL(location.href); if (lang === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang);
      history.replaceState(null, '', u.href); apply(); document.dispatchEvent(new Event('langchange'));
    }));
    const root = document.documentElement;
    top.querySelector('#theme').addEventListener('click', () => {
      const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.theme = dark ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    });
  }
  try { const th = localStorage.getItem('theme'); if (th) document.documentElement.dataset.theme = th; } catch (e) {}

  /* ---------- sound ----------
     Simple additive tones with enough upper partials (up to the 8th or so) that impure thirds and fifths beat audibly. */
  let ctx = null, master = null, live = new Set();
  function ac() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = .01;
      master = ctx.createGain(); master.gain.value = .8; master.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const SPECTRA = {
    organ: [1, .55, .38, .22, .16, .1, .07, .05],            /* a principal pipe */
    regal: [1, .8, .7, .6, .5, .45, .4, .35, .3, .26, .22, .18], /* reedy, for the arciorgano's reed stop */
    flute: [1, .3, .12, .05, .03],
    voice: [1, .7, .32, .38, .2, .12, .08, .05],              /* an open vowel: only where the singing voice cannot run */
    strings: [1, .5, .33, .25, .2, .17, .14, .12, .1, .08],
    harpsichord: [1, .9, .75, .7, .6, .55, .45, .4, .32, .28, .22, .18, .14, .12],
  };
  const WAVES = {};
  function wave(name) {
    if (WAVES[name]) return WAVES[name];
    const amp = SPECTRA[name] || SPECTRA.organ, N = amp.length + 1, re = new Float32Array(N), im = new Float32Array(N);
    for (let k = 1; k < N; k++) im[k] = amp[k - 1];
    return (WAVES[name] = ac().createPeriodicWave(re, im));
  }
  /* one tone. dur = Infinity holds until .off(). Returns {off(when), set(freq)} */
  function tone(freq, opts = {}) {
    if (opts.timbre === 'voice' && window.LABVOICE) return LABVOICE.tone(ac(), freq, opts, synth);
    return synth(freq, opts);
  }
  function synth(freq, opts = {}) {
    const c = ac(), t0 = Math.max(c.currentTime, opts.at || 0), timbre = opts.timbre || 'organ';
    const vol = opts.vol == null ? .14 : opts.vol, dur = opts.dur == null ? Infinity : opts.dur;
    const o = c.createOscillator(), g = c.createGain();
    o.setPeriodicWave(wave(timbre)); o.frequency.setValueAtTime(freq, t0);
    let dest = master;
    if (opts.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = opts.pan; p.connect(master); dest = p; }
    o.connect(g); g.connect(dest);
    const pluck = timbre === 'harpsichord';
    const a = pluck ? .004 : .035, rel = pluck ? .25 : .09;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + a);
    if (pluck) g.gain.setTargetAtTime(vol * .05, t0 + a, 1.3);
    o.start(t0);
    const n = { o, g, done: false };
    n.off = (when) => {
      if (n.done) return; n.done = true;
      const t = Math.max(c.currentTime, when || c.currentTime);
      try { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, rel / 3); o.stop(t + rel * 2 + .05); } catch (e) {}
      setTimeout(() => live.delete(n), Math.max(0, (t - c.currentTime) * 1000) + rel * 2000 + 200);
    };
    n.set = (f, glide) => { const t = c.currentTime; o.frequency.cancelScheduledValues(t); if (glide) o.frequency.setTargetAtTime(f, t, glide); else o.frequency.setValueAtTime(f, t); };
    if (isFinite(dur)) {
      const end = t0 + Math.max(dur, a + .02);
      if (!pluck) { g.gain.setValueAtTime(vol, Math.max(t0 + a, end - rel)); g.gain.linearRampToValueAtTime(0, end); o.stop(end + .05); }
      else { g.gain.setTargetAtTime(0, end, rel / 3); o.stop(end + rel * 2 + .05); }
      n.done = true; setTimeout(() => live.delete(n), (end - c.currentTime) * 1000 + 600);
    }
    live.add(n);
    return n;
  }
  function stopAll() {
    if (window.LABVOICE) LABVOICE.silence();
    if (!ctx) return;
    const t = ctx.currentTime;
    live.forEach(n => { try { n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + .05); n.o.stop(t + .08); } catch (e) {} });
    live.clear();
  }

  /* ---------- numbers ---------- */
  const lg = x => 1200 * Math.log2(x);
  const C = {
    FIFTH: lg(3 / 2), THIRD: lg(5 / 4), MINOR: lg(6 / 5), SC: lg(81 / 80), PC: lg(531441 / 524288),
    DIESIS: lg(128 / 125), SCHISMA: lg(32805 / 32768), SEPT: lg(64 / 63),
  };
  /* the nearest simple ratio to an interval (for "this is almost 5:4") */
  const RATIOS = [[1, 1], [16, 15], [10, 9], [9, 8], [8, 7], [7, 6], [6, 5], [5, 4], [9, 7], [4, 3], [11, 8], [7, 5], [45, 32], [10, 7], [3, 2], [11, 7], [8, 5], [5, 3], [12, 7], [7, 4], [16, 9], [9, 5], [15, 8], [2, 1]];
  function nearestRatio(cents) {
    const oct = Math.floor(cents / 1200 + 1e-9), r = cents - oct * 1200;
    let best = null;
    RATIOS.forEach(([a, b]) => { const c = lg(a / b), d = r - c; if (!best || Math.abs(d) < Math.abs(best.dev)) best = { a: a * Math.pow(2, Math.max(0, oct)), b, dev: d, c }; });
    if (oct < 0) best.b *= Math.pow(2, -oct);
    return best;
  }
  /* beat rate of an interval between f1 < f2 that lies near the ratio a:b (coinciding partials b·f2 ≈ a·f1… use the lowest pair) */
  function beats(f1, f2, a, b) { const g = gcd(a, b); a /= g; b /= g; return Math.abs(b * f2 - a * f1); }
  function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
  const fmt = (x, d = 1) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d);
  const fmtC = (x, d = 1) => x.toFixed(d).replace('-', '−');

  window.LAB = {
    get lang() { return lang; }, t, apply, onLang: f => hooks.push(f), ac, tone, stopAll, C, lg, nearestRatio, beats, fmt, fmtC,
    $: (s, r) => (r || document).querySelector(s), $$: (s, r) => [...(r || document).querySelectorAll(s)],
    h(tag, attrs, ...kids) {
      const e = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs || {})) {
        if (v == null || v === false) continue;
        if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
        else if (k === 'html') e.innerHTML = v;
        else if (k === 'text') e.textContent = v;
        else e.setAttribute(k, v === true ? '' : v);
      }
      kids.flat().forEach(k => { if (k != null && k !== false) e.append(k.nodeType ? k : String(k)); });
      return e;
    },
    svg(tag, attrs) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs || {})) if (v != null) e.setAttribute(k, v); return e; },
  };

  /* lab.js stands at the end of <body>: the top bar can be built at once (the help link of lang/help.js goes into it) */
  topbar();
  /* the Projects menu shared by every page of the site */
  const sj = document.createElement('script'); sj.src = '/site.js'; document.head.appendChild(sj);
  /* fetch the singers as soon as somebody chooses them */
  document.addEventListener('change', e => { if (e.target.value === 'voice' && window.LABVOICE) LABVOICE.load(ac()); });
  document.addEventListener('DOMContentLoaded', apply);
})();
