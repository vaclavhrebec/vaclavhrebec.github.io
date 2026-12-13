/* Tuning for every page of the site that plays notes (Cantare super librum, Fiorire, the canons, the Guidonian hand,
   the Ear Trainer). One choice, kept in the browser, is shared by all of them: change it on one page and the others
   play in it too.

   Every temperament is the Tuning Lab's: twelve fifths, each narrowed by some cents, going round the circle
   C–G–D–A–E–B–F♯–C♯–G♯ | E♭–B♭–F–C. a′ always keeps the pitch chosen on the page; the other notes move around it.

     equal          twelve equal semitones
     pure           adaptive just intonation, as in the Tuning Lab's “Polyphony in tune”: a note that starts while others
                    sound is tuned pure to them (fifth 3:2, fourth 4:3, thirds 5:4 and 6:5, sixths 5:3 and 8:5); a long
                    note that enters under moving voices takes, of the pure possibilities, the one nearest a ¼-comma
                    meantone grid, so the comma does not drift; a dissonance keeps the offset of the note it passes
                    against; a note sung alone is pure to the first note of its phrase (9:8, 6:5, 5:4, 4:3, 3:2 …).
     Pythagorean and the meantones follow the spelling where the page knows it (G♯ and A♭ are different notes),
                    otherwise a twelve-key keyboard E♭ … G♯.
     well temperaments  by the twelve keys.

   Use, from a classic script or as a side-effect import of an ES module:  window.TEMPER
     TEMPER.sys()                         the chosen id;  TEMPER.set(id);  TEMPER.onChange(fn)
     TEMPER.dev(midi, p)                  cents from equal temperament of a single note (p = place on the chain of
                                          fifths, C = 0, G = 1, F = −1 …, or null); in 'pure' the meantone grid
     TEMPER.tune(events, {gap})           events [{midi, t, d, v, p}] (t, d in any one unit; v = voice), sets e.dev
     TEMPER.tuner({gap})                  a tuner for notes as they come, in time order: .add(midi, t, d, {v, p}) → dev;
                                          .on(key, midi, p) / .off(key) for held notes of unknown length; .reset()
     TEMPER.select({onchange})            a <select> with every tuning, kept in step with the choice
     TEMPER.pOf(step, alt) / spell(midi, flat)   the place on the chain of fifths of a written note / of a key */
(function () {
  'use strict';
  if (window.TEMPER) return;
  const lg = x => 1200 * Math.log2(x);
  const PC = lg(531441 / 524288), SC = lg(81 / 80), SCH = PC - SC, FIFTH = lg(3 / 2);
  const q = (x, n) => Array(n).fill(x);

  /* ---------- the tunings ---------- */
  const SYS = [
    { id: 'et', g: 'equal' },
    { id: 'pure', g: 'pure' },
    { id: 'pyth', g: 'pure', f: 0 },
    { id: 'm14', g: 'mean', f: 1 / 4, fr: '¼' },
    { id: 'm13', g: 'mean', f: 1 / 3, fr: '⅓' },
    { id: 'm27', g: 'mean', f: 2 / 7, fr: '²⁄₇' },
    { id: 'm15', g: 'mean', f: 1 / 5, fr: '⅕' },
    { id: 'm16', g: 'mean', f: 1 / 6, fr: '⅙' },
    { id: 'werck3', g: 'well', n: 'Werckmeister III', d: [PC / 4, PC / 4, PC / 4, 0, 0, PC / 4, 0, 0, 0, 0, 0, 0] },
    { id: 'kirn2', g: 'well', n: 'Kirnberger II', d: [0, 0, SC / 2, SC / 2, 0, 0, SCH, 0, 0, 0, 0, 0] },
    { id: 'kirn3', g: 'well', n: 'Kirnberger III', d: [SC / 4, SC / 4, SC / 4, SC / 4, 0, 0, SCH, 0, 0, 0, 0, 0] },
    { id: 'vallotti', g: 'well', n: 'Vallotti', d: [PC / 6, PC / 6, PC / 6, PC / 6, PC / 6, 0, 0, 0, 0, 0, 0, PC / 6] },
    { id: 'young', g: 'well', n: 'Young II', d: [PC / 6, PC / 6, PC / 6, PC / 6, PC / 6, PC / 6, 0, 0, 0, 0, 0, 0] },
    { id: 'neid', g: 'well', n: 'Neidhardt (große Stadt)', d: [PC / 6, PC / 6, PC / 6, PC / 12, 0, PC / 12, PC / 12, PC / 12, 0, PC / 12, PC / 12, 0] },
    { id: 'kellner', g: 'well', n: 'Kellner', d: [PC / 5, PC / 5, PC / 5, PC / 5, 0, PC / 5, 0, 0, 0, 0, 0, 0] },
    { id: 'lehman', g: 'well', n: 'Lehman (Bach)', d: [PC / 6, PC / 6, PC / 6, PC / 6, 0, 0, 0, PC / 12, PC / 12, PC / 12, -PC / 12, PC / 6] },
  ];
  const BY = Object.fromEntries(SYS.map(s => [s.id, s]));
  const CIRCLE = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
  /* a well temperament: cents from equal temperament of each key (0 = C … 11 = B), a′ at 0 */
  function wellDev(s) {
    if (s.dev) return s.dev;
    const c = Array(12).fill(0); let x = 0;
    for (let i = 0; i < 11; i++) { x += FIFTH - s.d[i]; c[CIRCLE[i + 1]] = ((x % 1200) + 1200) % 1200; }
    const raw = c.map((v, n) => { let d = v - 100 * n; while (d > 600) d -= 1200; while (d < -600) d += 1200; return d; });
    return (s.dev = raw.map(d => d - raw[9]));
  }

  /* the place of a note on the chain of fifths */
  const LETTER_P = [0, 2, 4, -1, 1, 3, 5];                           /* C D E F G A B */
  const KEY_P = [0, 7, 2, -3, 4, -1, 6, 1, 8, 3, -2, 5];             /* a twelve-key keyboard E♭ … G♯ */
  const KEY_PF = [0, -5, 2, -3, 4, -1, -6, 1, -4, 3, -2, 5];         /* the same, flats: D♭ E♭ G♭ A♭ B♭ */
  const pc = m => ((Math.round(m) % 12) + 12) % 12;
  const pOf = (step, alt) => LETTER_P[((step % 7) + 7) % 7] + 7 * (alt || 0);
  const spell = (midi, flat) => (flat ? KEY_PF : KEY_P)[pc(midi)];

  /* cents from equal temperament of one note in a fixed tuning */
  function devIn(id, midi, p) {
    const s = BY[id] || BY.et;
    if (s.id === 'et') return 0;
    if (s.g === 'well') return wellDev(s)[pc(midi)];
    const f = s.f != null ? s.f : 1 / 4;                            /* 'pure' asks for its grid: ¼-comma */
    if (p == null || ((7 * p) % 12 + 12) % 12 !== pc(midi)) p = KEY_P[pc(midi)];
    return (p - 3) * (FIFTH - f * SC - 700);                        /* A (p = 3) stays where it is */
  }

  /* ---------- pure: just intonation that adapts to what sounds ---------- */
  const JIP = { 0: 0, 1: FIFTH, '-1': 1200 - FIFTH, 4: lg(5 / 4), '-4': lg(8 / 5), 3: lg(5 / 3), '-3': lg(6 / 5) };
  const JIP_MEL = Object.assign({}, JIP, { 2: lg(9 / 8), '-2': lg(16 / 9), 5: lg(15 / 8), '-5': lg(16 / 15), 6: lg(45 / 32), '-6': lg(64 / 45) });
  const JIS = { 0: 0, 3: lg(6 / 5), 4: lg(5 / 4), 5: lg(4 / 3), 7: FIFTH, 8: lg(8 / 5), 9: lg(5 / 3) };
  const JIS_MEL = Object.assign({}, JIS, { 1: lg(16 / 15), 2: lg(9 / 8), 6: lg(45 / 32), 10: lg(16 / 9), 11: lg(15 / 8) });
  const LIMIT = 11, EPS = 1e-6;
  /* the pure interval from y up to x (within the octave), or undefined */
  function ji(x, y, mel) {
    if (x.p != null && y.p != null && ((7 * x.p) % 12 + 12) % 12 === pc(x.midi) && ((7 * y.p) % 12 + 12) % 12 === pc(y.midi)) {
      const r = (mel ? JIP_MEL : JIP)[x.p - y.p];
      if (r !== undefined || !mel) return r;
    }
    return (mel ? JIS_MEL : JIS)[pc(x.midi - y.midi)];
  }
  const abs = x => (x.midi - 69) * 100 + x.dev;
  /* x tuned pure against y: its cents from equal temperament */
  function pureTo(x, y, iv) {
    const nom = (x.midi - 69) * 100 + x.g, base = abs(y) + iv;
    return base + 1200 * Math.round((nom - base) / 1200) - (x.midi - 69) * 100;
  }

  function Tuner(o) { o = o || {}; this.gap = o.gap != null ? o.gap : 1.5; this.fixed = o.sys; this.reset(); }
  Tuner.prototype.reset = function () { this.notes = []; this.ref = null; this.held = {}; };
  Tuner.prototype.add = function (midi, t, d, o) {
    o = o || {};
    const sys = this.fixed || cur;
    const x = { midi, t, d: d == null ? Infinity : d, end: t + (d == null ? Infinity : d), v: o.v, p: o.p == null ? null : o.p };
    if (sys !== 'pure') return (x.dev = devIn(sys, midi, x.p));
    x.g = devIn('m14', midi, x.p);
    this.notes = this.notes.filter(y => y.end > t - this.gap - EPS);
    const sounding = this.notes.filter(y => (x.v == null || y.v !== x.v) && y.t <= t + EPS && y.end > t + EPS && y.midi !== undefined);
    const cons = sounding.filter(y => ji(x, y) !== undefined);
    if (cons.length) {
      const anchorLen = sounding.reduce((m, y) => Math.max(m, y.d), 0);
      if (x.d >= anchorLen - EPS) {
        let best = null;
        cons.forEach(y => { const c = pureTo(x, y, ji(x, y)); if (best == null || Math.abs(c - x.g) < Math.abs(best - x.g)) best = c; });
        x.dev = Math.abs(best - x.g) > LIMIT ? x.g : best;
      } else {
        const y = cons.slice().sort((a, b) => b.d - a.d || a.midi - b.midi || a.t - b.t)[0];
        x.dev = pureTo(x, y, ji(x, y));
      }
    } else if (sounding.length) {
      const a = sounding.slice().sort((p, r) => r.d - p.d)[0];
      x.dev = x.g + (a.dev - a.g);
    } else {
      const recent = this.notes.some(y => y.end > t - this.gap - EPS);
      const iv = recent && this.ref ? ji(x, this.ref, true) : undefined;
      const c = iv !== undefined ? pureTo(x, this.ref, iv) : null;
      if (c != null && Math.abs(c - x.g) <= 2 * LIMIT) x.dev = c;
      else { x.dev = x.g; this.ref = x; }
    }
    if (!this.ref) this.ref = x;
    this.notes.push(x);
    return x.dev;
  };
  /* held notes (a key pressed, a hand raised): key = which voice */
  const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  Tuner.prototype.on = function (key, midi, p) {
    const t = clock();
    this.off(key, t);
    const dev = this.add(midi, t, null, { v: key, p });
    this.held[key] = this.notes[this.notes.length - 1] || null;
    return dev;
  };
  Tuner.prototype.off = function (key, t) {
    const x = this.held[key]; if (!x) return;
    x.end = t == null ? clock() : t; x.d = x.end - x.t; this.held[key] = null;
  };

  /* a whole piece at once: sorted by time, the longer and then the lower note first */
  function tune(events, o) {
    const tn = new Tuner(o);
    events.slice().sort((a, b) => a.t - b.t || (b.d || 0) - (a.d || 0) || a.midi - b.midi)
      .forEach(e => { e.dev = tn.add(e.midi, e.t, e.d, { v: e.v, p: e.p }); });
    return events;
  }

  /* ---------- the choice, kept for every page ---------- */
  const KEY = 'vh-tuning';
  let cur = 'et';
  try { const v = localStorage.getItem(KEY); if (v && BY[v]) cur = v; } catch (e) {}
  const hooks = [];
  function set(id) {
    if (!BY[id] || id === cur) return;
    cur = id;
    try { localStorage.setItem(KEY, id); } catch (e) {}
    hooks.forEach(f => { try { f(cur); } catch (e) {} });
    document.querySelectorAll('select.temper-sel').forEach(s => { if (s.value !== cur) s.value = cur; });
  }
  window.addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue || !BY[e.newValue] || e.newValue === cur) return;
    cur = e.newValue; hooks.forEach(f => { try { f(cur); } catch (x) {} });
    document.querySelectorAll('select.temper-sel').forEach(s => { s.value = cur; });
  });

  /* ---------- words ---------- */
  const W = {
    en: { Tuning: 'Tuning', equal: 'Equal temperament', pure: 'Pure tunings', mean: 'Meantone', well: 'Well temperaments',
      et: 'Equal temperament', pureN: 'Pure (adaptive just intonation)', pyth: 'Pythagorean', meanN: '{f}-comma meantone',
      hint: 'How the notes are tuned when they are played. Pure tunes every consonance pure as it sounds; the others are the historical keyboard temperaments. The same choice applies on every page of the site.' },
    de: { Tuning: 'Stimmung', equal: 'Gleichstufige Stimmung', pure: 'Reine Stimmungen', mean: 'Mitteltönig', well: 'Wohltemperierte Stimmungen',
      et: 'Gleichstufige Stimmung', pureN: 'Rein (adaptive reine Stimmung)', pyth: 'Pythagoreisch', meanN: '{f}-Komma mitteltönig',
      hint: 'Wie die Töne beim Abspielen gestimmt sind. Rein stimmt jeden Zusammenklang rein, so wie er erklingt; die anderen sind die historischen Temperaturen der Tasteninstrumente. Die Wahl gilt auf allen Seiten der Website.' },
    fr: { Tuning: 'Tempérament', equal: 'Tempérament égal', pure: 'Accords purs', mean: 'Mésotonique', well: 'Tempéraments inégaux',
      et: 'Tempérament égal', pureN: 'Juste (intonation pure adaptative)', pyth: 'Pythagoricien', meanN: 'Mésotonique {f} de comma',
      hint: 'Comment les notes sont accordées quand elles sont jouées. Juste accorde pure chaque consonance au moment où elle sonne ; les autres sont les tempéraments historiques des claviers. Le même choix vaut pour toutes les pages du site.' },
    cs: { Tuning: 'Ladění', equal: 'Rovnoměrně temperované ladění', pure: 'Čistá ladění', mean: 'Středotónové', well: 'Dobře temperovaná ladění',
      et: 'Rovnoměrně temperované', pureN: 'Čisté (adaptivní čisté ladění)', pyth: 'Pythagorejské', meanN: 'Středotónové ({f} komatu)',
      hint: 'Jak jsou tóny při přehrávání naladěny. Čisté ladí každý souzvuk čistě tak, jak zazní; ostatní jsou historická ladění klávesových nástrojů. Stejná volba platí na všech stránkách webu.' },
    es: { Tuning: 'Afinación', equal: 'Temperamento igual', pure: 'Afinaciones justas', mean: 'Mesotónico', well: 'Temperamentos buenos',
      et: 'Temperamento igual', pureN: 'Justa (entonación justa adaptativa)', pyth: 'Pitagórica', meanN: 'Mesotónico de {f} de coma',
      hint: 'Cómo se afinan las notas al tocarlas. Justa afina pura cada consonancia en el momento en que suena; las demás son los temperamentos históricos de los teclados. La misma elección vale en todas las páginas del sitio.' },
  };
  const lang = () => { const l = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase(); return W[l] ? l : 'en'; };
  const t = (k, l) => (W[l || lang()] || W.en)[k] || W.en[k] || k;
  function name(id, l) {
    const s = BY[id]; if (!s) return id;
    if (s.n) return s.n;
    if (s.id === 'pure') return t('pureN', l);
    if (s.g === 'mean') return t('meanN', l).replace('{f}', s.fr);
    return t(s.id, l);
  }
  /* a <select> with every tuning in its group; it follows the choice made anywhere else */
  function select(o) {
    o = o || {};
    const sel = document.createElement('select');
    sel.className = 'temper-sel' + (o.className ? ' ' + o.className : '');
    sel.setAttribute('aria-label', t('Tuning'));
    const fill = () => {
      sel.textContent = '';
      ['equal', 'pure', 'mean', 'well'].forEach(g => {
        const og = document.createElement('optgroup'); og.label = t(g);
        SYS.filter(s => s.g === g).forEach(s => { const op = document.createElement('option'); op.value = s.id; op.textContent = name(s.id); og.append(op); });
        sel.append(og);
      });
      sel.value = cur;
    };
    fill(); sel._fill = fill;
    sel.addEventListener('change', () => { set(sel.value); if (o.onchange) o.onchange(cur); });
    return sel;
  }
  /* page languages change without a reload: the menus are refilled */
  const relabel = () => document.querySelectorAll('select.temper-sel').forEach(s => { if (s._fill) { s._fill(); s.setAttribute('aria-label', t('Tuning')); } });
  try { new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}

  window.TEMPER = {
    SYS, sys: () => cur, set, onChange: f => hooks.push(f), name, t, lang, select, relabel,
    dev: (midi, p, id) => devIn(id || cur, midi, p),
    tune, tuner: o => new Tuner(o), pOf, spell,
    C: { PC, SC, FIFTH },
  };
})();
