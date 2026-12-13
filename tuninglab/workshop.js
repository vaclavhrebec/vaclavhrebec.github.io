/* Tuning Lab — Room XI: the temperament workshop.
   A circle of N fifths (N = 5 … 31). Every fifth can be narrowed or widened by hand; one fifth – the "free" one –
   takes whatever is left, so that N fifths always close M octaves. From the fifths follow all pitches, the major
   thirds (four fifths) and minor thirds (three fifths down), and everything that sounds. */
(function () {
  'use strict';
  const L = window.LAB, { t, svg, tone, stopAll } = L;
  const $ = s => document.querySelector(s);
  const FIFTH = L.C.FIFTH, THIRD = L.C.THIRD, MINOR = L.C.MINOR, SC = L.C.SC, PC = L.C.PC, SCH = L.C.SCHISMA;
  const mod = (a, n) => ((a % n) + n) % n;
  const m1200 = x => mod(x, 1200);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const f1 = (x, d = 1) => (Math.abs(x) < Math.pow(10, -d) / 2 ? 0 : x).toFixed(d).replace('-', '−');
  const sg = (x, d = 1) => (Math.abs(x) < Math.pow(10, -d) / 2 ? '±0' : (x > 0 ? '+' : '−') + Math.abs(x).toFixed(d));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------------- the model ---------------- */
  const start = N => 2 - Math.floor((N - 1) / 2);              /* chain position of the first note (C = 0, G = 1, F = −1 …) */
  const octs = N => Math.round(N * FIFTH / 1200);
  const comma = N => N * FIFTH - octs(N) * 1200;               /* what N pure fifths overshoot M octaves by */
  const LET = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
  const acc = a => (a === 0 ? '' : a === 1 ? '♯' : a === 2 ? '𝄪' : a === -1 ? '♭' : a === -2 ? '𝄫' : a > 0 ? '♯'.repeat(a) : '♭'.repeat(-a));
  function nm(k) {                                             /* name of chain position k; German and Czech say H for B and B for B♭ */
    const a = Math.floor((k + 1) / 7), l = LET[mod(k + 1, 7)];
    if (l === 'B' && (L.lang === 'de' || L.lang === 'cs')) return a < 0 ? 'B' + acc(a + 1) : 'H' + acc(a);
    return l + acc(a);
  }
  const natural = k => Math.floor((k + 1) / 7) === 0;

  const KEY = 'tuninglab-workshop';
  const S = { N: 12, d: Array(12).fill(0), w: 11, sel: 4, rootK: 0, third: null, low: 'maj', tim: 'organ', snd: true };
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.N >= 5 && o.N <= 31 && Array.isArray(o.d) && o.d.length === o.N) Object.assign(S, o); } catch (e) {}
  /* a temperament in the address (#n=12&w=11&d=0,0,5.38…) wins over the stored one */
  (function fromHash() {
    const q = new URLSearchParams(location.hash.slice(1));
    const N = +q.get('n'), d = (q.get('d') || '').split(',').map(Number);
    if (N >= 5 && N <= 31 && d.length === N && d.every(isFinite)) { S.N = N; S.d = d; S.w = clamp(+q.get('w') || N - 1, 0, N - 1); S.sel = 0; S.third = null; }
  })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  /* the full set of narrowings, the free fifth filled in */
  function D() {
    const d = S.d.slice(); let sum = 0;
    d.forEach((x, i) => { if (i !== S.w) sum += x; });
    d[S.w] = comma(S.N) - sum;
    return d;
  }
  function model() {
    const N = S.N, s = start(N), d = D(), f = d.map(x => FIFTH - x);
    const p = [0]; for (let i = 1; i < N; i++) p[i] = p[i - 1] + f[i - 1];
    const iC = -s, c = p.map(x => m1200(x - p[iC]));
    const names = Array.from({ length: N }, (_, i) => nm(s + i));
    const sum = (i, n) => { let x = 0; for (let k = 0; k < n; k++) x += d[mod(i + k, N)]; return x; };
    const maj = Array.from({ length: N }, (_, i) => ({ i, j: mod(i + 4, N), size: m1200(c[mod(i + 4, N)] - c[i]), dev: SC - sum(i, 4), wrap: i + 4 >= N }));
    const min = Array.from({ length: N }, (_, i) => ({ i, j: mod(i - 3, N), size: m1200(c[mod(i - 3, N)] - c[i]), dev: sum(i - 3, 3) - SC, wrap: i - 3 < 0 }));
    maj.forEach(x => { x.dev = x.size - THIRD; });
    min.forEach(x => { x.dev = x.size - MINOR; });
    const iA = 3 - s;
    const f4 = i => 440 * Math.pow(2, (c[i] - c[iA]) / 1200 + (c[i] < c[iA] - 600 ? 1 : 0) - (c[i] > c[iA] + 600 ? 1 : 0));
    return { N, s, d, f, c, names, maj, min, iC, iA, f4, K: comma(N), M: octs(N) };
  }

  /* ---------------- fractions of a comma ---------------- */
  const FR = [[SC, '1', 'S'], [SC / 2, '½', 'S'], [SC / 3, '⅓', 'S'], [2 * SC / 7, '²⁄₇', 'S'], [SC / 4, '¼', 'S'], [2 * SC / 9, '²⁄₉', 'S'], [3 * SC / 16, '³⁄₁₆', 'S'], [SC / 5, '⅕', 'S'], [SC / 6, '⅙', 'S'],
    [PC, '1', 'P'], [PC / 2, '½', 'P'], [PC / 3, '⅓', 'P'], [PC / 4, '¼', 'P'], [PC / 5, '⅕', 'P'], [PC / 6, '⅙', 'P'], [PC / 7, '⅐', 'P'], [PC / 12, '1⁄12', 'P'], [SCH, '', 'H']];
  function frac(x) {
    const a = Math.abs(x);
    if (a < .05) return t('pure');
    for (const [v, n, k] of FR) if (Math.abs(a - v) < .06) {
      if (k === 'H') return t(x > 0 ? 'a schisma narrow' : 'a schisma wide');
      return t(x > 0 ? '{f} narrow' : '{f} wide', { f: n + ' ' + (k === 'S' ? t('syntonic comma') : t('Pythagorean comma')) });
    }
    if (S.N && Math.abs(a - Math.abs(comma(S.N) / S.N)) < .02 && Math.sign(x) === Math.sign(comma(S.N))) return t('an equal share');
    return '';
  }
  const SNAP = (() => { const v = [0, SCH, -SCH, comma(12) / 12]; FR.forEach(([x]) => { v.push(x); v.push(-x); }); return v; })();
  function snap(x) {
    const eq = comma(S.N) / S.N;
    for (const v of SNAP.concat([eq])) if (Math.abs(x - v) < .32) return v;
    return Math.round(x * 10) / 10;
  }

  /* ---------------- history ---------------- */
  const hist = [];
  function push() { hist.push(JSON.stringify({ N: S.N, d: S.d, w: S.w })); if (hist.length > 80) hist.shift(); }
  function undo() { const h = hist.pop(); if (!h) return; Object.assign(S, JSON.parse(h)); S.sel = clamp(S.sel, 0, S.N - 1); S.third = null; draw(); }

  /* ---------------- presets ---------------- */
  function setN(N) {
    N = clamp(Math.round(N) || 12, 5, 31);
    if (N === S.N) return;
    push();
    S.N = N; S.d = Array(N).fill(0); S.w = N - 1; S.sel = Math.min(S.sel, N - 2); S.third = null;
    if (S.rootK < start(N) || S.rootK > start(N) + N - 1) S.rootK = 0;
    draw();
  }
  function meantone(x) { push(); S.d = Array(S.N).fill(x); draw(); }
  function equalise() { push(); S.d = Array(S.N).fill(comma(S.N) / S.N); draw(); }
  /* any twelve-note temperament of the Tuner's library, read back into its twelve fifths */
  function fromCents(c) {
    const s = start(12), pc = k => mod(7 * k, 12);
    const d = Array.from({ length: 12 }, (_, i) => FIFTH - m1200(c[pc(s + i + 1)] - c[pc(s + i)]));
    let w = 11, big = 12; d.forEach((x, i) => { if (Math.abs(x) > big + .01) { big = Math.abs(x); w = i; } });   /* a wolf, if there is one, else the last fifth, takes the rest */
    push(); S.N = 12; S.d = d; S.w = w; S.third = null; draw();
  }

  /* ---------------- sound ---------------- */
  let timers = [], held = [];
  const tim = () => S.tim, vol = () => (S.tim === 'harpsichord' ? .15 : .11);
  function stop() { stopAll(); timers.forEach(clearTimeout); timers = []; held = []; lit([]); }
  function chords(list, dur = 1, gap = .06) {   /* list of {f: [freqs], k: [key indices], msg} */
    stop();
    const c = L.ac(); let at = c.currentTime + .05;
    list.forEach(ch => {
      const dd = ch.dur || dur;
      (ch.f || []).forEach(fr => tone(fr, { at, dur: dd, timbre: tim(), vol: vol() / Math.sqrt(ch.f.length) * 1.35 }));
      const k = ch.k || [], m = ch.msg;
      timers.push(setTimeout(() => { lit(k); if (m) $('#out').textContent = m; }, (at - c.currentTime) * 1000));
      at += dd + gap;
    });
    timers.push(setTimeout(() => lit([]), (at - c.currentTime) * 1000));
  }
  /* frequency of key i placed at or above the frequency lo */
  const above = (m, i, lo) => { let f = m.f4(i); while (f < lo * .999) f *= 2; while (f >= lo * 1.999) f /= 2; return f; };
  const base = (m, i) => { let f = m.f4(i); while (f > 330) f /= 2; while (f < 165) f *= 2; return f; };

  const rootIdx = m => clamp(S.rootK - m.s, 0, m.N - 1);
  const at = (m, i) => mod(i, m.N);
  function triad(m, r, minor) {
    const lo = base(m, r), th = at(m, minor ? r - 3 : r + 4), fi = at(m, r + 1);
    return { f: [lo / 2, lo, above(m, th, lo), above(m, fi, lo)], k: [r, th, fi] };
  }
  function play(what) {
    const m = model(), r = rootIdx(m), nr = m.names[r];
    if (what === 'chrom') {
      const ord = [...m.c.keys()].sort((a, b) => m.c[a] - m.c[b]);
      const lo = m.f4(m.iC) / (m.f4(m.iC) > 300 ? 2 : 1);
      const list = ord.map(i => ({ f: [lo * Math.pow(2, m.c[i] / 1200)], k: [i] })).concat([{ f: [lo * 2], k: [m.iC] }]);
      chords(list, clamp(5 / m.N, .14, .4), .01); $('#out').textContent = t('All {n} keys from C', { n: m.N }); return;
    }
    if (what === 'scale') {
      const off = [0, 2, 4, -1, 1, 3, 5].map(o => at(m, r + o)), lo = base(m, r);
      const fs = off.map(i => above(m, i, lo)).sort((a, b) => a - b), ks = off.slice().sort((a, b) => above(m, a, lo) - above(m, b, lo));
      chords(fs.concat([lo * 2]).map((f, i) => ({ f: [f], k: [ks[i] != null ? ks[i] : r] })), .42, .03);
      $('#out').textContent = t('Major scale on {n}', { n: nr }); return;
    }
    if (what === 'triad') { const a = triad(m, r), b = triad(m, r, true); chords([{ ...a, msg: t('{n} major', { n: nr }) + ' · ' + t('third {x} c from pure, fifth {y} c', { x: sg(m.maj[r].dev), y: sg(-m.d[r]) }) }, { ...b, msg: t('{n} minor', { n: nr }) + ' · ' + t('minor third {x} c from pure', { x: sg(m.min[r].dev) }) }], 1.7, .2); return; }
    if (what === 'cad') {
      const I = triad(m, r), IV = triad(m, at(m, r - 1)), V = triad(m, at(m, r + 1));
      const lo = base(m, r), fix = ch => ({ f: [ch.f[0] > lo ? ch.f[0] / 2 : ch.f[0], ...ch.f.slice(1).map(x => (x > lo * 2.2 ? x / 2 : x))], k: ch.k });
      chords([fix(I), fix(IV), fix(V), { ...fix(I), dur: 2 }], 1.1, .04); $('#out').textContent = t('Cadence I–IV–V–I in {n}', { n: nr }); return;
    }
    if (what === 'round') {
      const list = []; for (let i = 0; i < m.N; i++) { const a = triad(m, i); list.push({ ...a, msg: t('{n} major', { n: m.names[i] }) + ' · ' + sg(m.maj[i].dev) + ' c' }); }
      chords(list, .75, .05); return;
    }
    if (what === 'fifth') { const i = S.sel, lo = base(m, i); chords([{ f: [lo, lo * Math.pow(2, m.f[i] / 1200)], k: [i, at(m, i + 1)], msg: m.names[i] + '–' + m.names[at(m, i + 1)] + ': ' + f1(m.f[i], 2) + ' c' }, { f: [lo, lo * 1.5], k: [], msg: t('pure fifth') + ': 701.96 c' }], 1.8, .25); return; }
    if (what === 'third') {
      const T3 = (S.low === 'maj' ? m.maj : m.min)[S.third == null ? S.sel : S.third], lo = base(m, T3.i), pure = S.low === 'maj' ? 5 / 4 : 6 / 5;
      chords([{ f: [lo, lo * Math.pow(2, T3.size / 1200)], k: [T3.i, T3.j], msg: m.names[T3.i] + '–' + m.names[T3.j] + ': ' + f1(T3.size) + ' c (' + sg(T3.dev) + ')' }, { f: [lo, lo * pure], k: [], msg: t('pure') + ': ' + f1(S.low === 'maj' ? THIRD : MINOR) + ' c' }], 1.8, .25);
    }
  }

  /* ---------------- colours ---------------- */
  function heat(dev) {
    const a = Math.abs(dev);
    if (a > 28) return '#6b1020';
    const x = Math.min(1, a / 22);
    return `hsl(${Math.round(130 * (1 - x))} 58% ${42 - 6 * x}%)`;
  }
  const fcol = x => (Math.abs(x) < .05 ? 'var(--line-strong)' : x > 0 ? 'var(--accent)' : 'var(--blue)');

  /* ---------------- the circle ---------------- */
  function circle(m) {
    const W = 440, cx = 220, cy = 220, R = 168, N = m.N;
    const s = svg('svg', { viewBox: `0 0 ${W} ${W}`, class: 'circ', role: 'img', 'aria-label': t('Circle of fifths') });
    const pos = (i, r = R) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    /* thirds as chords inside */
    const g3 = svg('g', { class: 'thirds' });
    const list = S.low === 'maj' ? m.maj : m.min;
    list.forEach(x => {
      const [x1, y1] = pos(x.i, R - 18), [x2, y2] = pos(x.j, R - 18);
      const on = S.third === x.i;
      g3.append(svg('line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: heat(x.dev), 'stroke-width': on ? 4.5 : N > 19 ? 1.4 : 2.2, 'stroke-opacity': S.third == null || on ? .85 : .25, 'data-t3': x.i }));
    });
    s.append(g3);
    /* fifths as arcs */
    for (let i = 0; i < N; i++) {
      const gap = Math.min(.12, Math.PI / N * .35), a0 = -Math.PI / 2 + i * 2 * Math.PI / N + gap, a1 = a0 + 2 * Math.PI / N - 2 * gap;
      const p0 = [cx + R * Math.cos(a0), cy + R * Math.sin(a0)], p1 = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)];
      const d = `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${R} ${R} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
      const sw = clamp(2.5 + Math.abs(m.d[i]) * .55, 2.5, 15);
      const g = svg('g', { class: 'arc' + (i === S.sel ? ' sel' : '') + (i === S.w ? ' free' : ''), 'data-f': i, tabindex: 0, role: 'button', 'aria-label': m.names[i] + '–' + m.names[at(m, i + 1)] });
      g.append(svg('path', { d, class: 'hit', fill: 'none', stroke: 'transparent', 'stroke-width': 26 }));
      if (i === S.sel) g.append(svg('path', { d, fill: 'none', stroke: 'var(--fg)', 'stroke-opacity': .18, 'stroke-width': sw + 10, 'stroke-linecap': 'round' }));
      g.append(svg('path', { d, fill: 'none', stroke: fcol(m.d[i]), 'stroke-width': sw.toFixed(1), 'stroke-linecap': 'round', 'stroke-dasharray': i === S.w ? '2 5' : null }));
      const am = (a0 + a1) / 2, rl = R + 30;
      if (N <= 19 || Math.abs(m.d[i]) >= .05) {
        const tx = svg('text', { x: (cx + rl * Math.cos(am)).toFixed(1), y: (cy + rl * Math.sin(am) + 4).toFixed(1), 'text-anchor': 'middle', class: 'dv' + (i === S.w ? ' fr' : '') });
        tx.textContent = (i === S.w ? '∗ ' : '') + (Math.abs(m.d[i]) < .05 ? '0' : sg(-m.d[i], N > 19 ? 0 : 1));
        g.append(tx);
      }
      s.append(g);
    }
    /* the notes */
    for (let i = 0; i < N; i++) {
      const [x, y] = pos(i), r = N > 22 ? 10 : N > 14 ? 12.5 : 15;
      const g = svg('g', { class: 'node' + (i === rootIdx(m) ? ' root' : ''), 'data-n': i, tabindex: 0, role: 'button', 'aria-label': m.names[i] });
      g.append(svg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r }));
      const tx = svg('text', { x: x.toFixed(1), y: (y + (N > 22 ? 3.5 : 4.5)).toFixed(1), 'text-anchor': 'middle', 'font-size': N > 22 ? 9 : N > 14 ? 11 : 13 }); tx.textContent = m.names[i];
      g.append(tx); s.append(g);
    }
    const mid = svg('text', { x: cx, y: cy - 6, 'text-anchor': 'middle', class: 'mid' }); mid.textContent = t('{n} keys', { n: N });
    const mid2 = svg('text', { x: cx, y: cy + 16, 'text-anchor': 'middle', class: 'mid2' }); mid2.textContent = S.low === 'maj' ? t('lines: major thirds') : t('lines: minor thirds');
    s.append(mid, mid2);
    s.addEventListener('click', e => {
      const a = e.target.closest('[data-f]'), n = e.target.closest('[data-n]');
      if (a) { S.sel = +a.dataset.f; S.third = null; draw(); play('fifth'); }
      else if (n) { S.rootK = m.s + +n.dataset.n; S.third = null; draw(); play('triad'); }
    });
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    $('#circle').replaceChildren(s);
  }

  /* ---------------- the selected fifth ---------------- */
  function fifthPanel(m) {
    const i = S.sel, j = at(m, i + 1), x = m.d[i], free = i === S.w;
    const thirds = [0, 1, 2, 3].map(k => at(m, i - k)).sort((a, b) => a - b);
    $('#fName').textContent = m.names[i] + '–' + m.names[j];
    $('#fInfo').innerHTML = esc(f1(m.f[i], 2)) + ' c · ' + (Math.abs(x) < .05 ? esc(t('pure')) : esc(t(x > 0 ? '{c} c narrower than pure' : '{c} c wider than pure', { c: f1(Math.abs(x), 2) }))) +
      (frac(x) && Math.abs(x) >= .05 ? ' · <i>' + esc(frac(x)) + '</i>' : '') +
      (free ? '<br><b>' + esc(t('This fifth takes the rest of the comma.')) + '</b>' : '') +
      '<br>' + esc(t('It belongs to the major thirds {list}.', { list: thirds.map(k => m.names[k] + '–' + m.names[at(m, k + 4)]).join(', ') }));
    const sl = $('#fSl'); sl.disabled = free; sl.value = (-x).toFixed(2);
    $('#fOut').textContent = sg(-x, 2) + ' c';
    document.querySelectorAll('#fBtns button[data-v]').forEach(b => { b.disabled = free; b.setAttribute('aria-pressed', !free && Math.abs(+b.dataset.v - x) < .02); });
    $('#fFree').disabled = free;
  }
  function setFifth(v, noPush) {
    if (S.sel === S.w) return;
    if (!noPush) push();
    S.d[S.sel] = v; draw();
  }

  /* ---------------- the comma ledger ---------------- */
  function ledger(m) {
    const K = m.K, nm12 = { 5: t('the Pythagorean limma, 256:243'), 7: t('the apotome, 2187:2048'), 12: t('the Pythagorean comma') }[m.N];
    const given = m.d.reduce((a, x, i) => a + (i === S.w ? 0 : x), 0);
    const fw = m.d[S.w];
    let h = '<p>' + (K > 0 ? t('{n} pure fifths overshoot {m} octaves by {k} c', { n: m.N, m: m.M, k: f1(K, 2) }) : t('{n} pure fifths fall short of {m} octaves by {k} c', { n: m.N, m: m.M, k: f1(-K, 2) })) +
      (nm12 ? ' – ' + esc(nm12) : '') + '. ' + esc(t(K > 0 ? 'So the fifths must be made narrower by that much in total.' : 'So the fifths must be made wider by that much in total.')) + '</p>';
    /* the bar: one segment per tempered fifth */
    const tot = m.d.reduce((a, x) => a + Math.abs(x), 0) || 1;
    h += '<div class="lbar" aria-hidden="true">' + m.d.map((x, i) => Math.abs(x) < .05 ? '' : `<span class="${x * K >= 0 ? 'with' : 'against'}${i === S.w ? ' free' : ''}${i === S.sel ? ' sel' : ''}" style="flex:${(Math.abs(x) / tot).toFixed(4)}" title="${esc(m.names[i] + '–' + m.names[at(m, i + 1)] + ': ' + sg(-x, 2) + ' c')}">${Math.abs(x) / tot > .07 ? esc(m.names[i] + '–' + m.names[at(m, i + 1)]) : ''}</span>`).join('') + '</div>';
    h += '<p class="note">' + esc(t('Your fifths take {g} c; the rest, {r} c, falls on {f}.', { g: f1(given, 2), r: f1(fw, 2), f: m.names[S.w] + '–' + m.names[at(m, S.w + 1)] })) +
      (Math.abs(fw) > 12 ? ' <b class="warn">' + esc(t('That fifth is a wolf.')) + '</b>' : '') + '</p>';
    const avg = m.maj.reduce((a, x) => a + x.dev, 0) / m.N, avgF = SC - 4 * K / m.N;
    h += '<p class="note">' + esc(t('Average of all {n} major thirds: {a} c from pure.', { n: m.N, a: sg(avg) })) + ' ' +
      (Math.abs(avg - avgF) < .05 ? esc(t('It is the same whatever you do with the fifths: every fifth belongs to four thirds, so you can only move the purity from key to key, never add to it.')) : '') + '</p>';
    $('#ledger').innerHTML = h;
  }

  /* ---------------- fifths and thirds as bars ---------------- */
  let drag = null, B = null, hov = null;
  function bars(m) {
    const N = m.N, cw = clamp(Math.floor(((BX.clientWidth || 1000) - 150) / N), 30, 64), left = 56, W = left + N * cw + 84;
    const H1 = 200, H2 = 200, sc = (H1 / 2 - 10) / 30, yF0 = 12 + H1 / 2, yN = 12 + H1 + 20, yT0 = yN + 18 + H2 / 2, H = yT0 + H2 / 2 + 26;
    const s = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: 'bars', role: 'group', 'aria-label': t('Fifths and thirds') });
    const txt = (x, y, str, cls, anchor = 'middle') => { const e = svg('text', { x, y, 'text-anchor': anchor, class: cls }); e.textContent = str; return e; };
    /* highlight band */
    const band = svg('g', { class: 'band' }); s.append(band);
    /* axes */
    [[yF0, H1], [yT0, H2]].forEach(([y0, hh]) => {
      s.append(svg('rect', { x: left, y: y0 - hh / 2, width: N * cw, height: hh, class: 'pane' }));
      [-20, -10, 10, 20].forEach(v => s.append(svg('line', { x1: left, x2: left + N * cw, y1: y0 - v * sc, y2: y0 - v * sc, class: 'grid' })));
      s.append(svg('line', { x1: left, x2: left + N * cw, y1: y0, y2: y0, class: 'zero' }));
      [-20, -10, 0, 10, 20].forEach(v => s.append(txt(left - 6, y0 - v * sc + 4, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), 'ax', 'end')));
    });
    s.append(txt(left - 6, yF0 - H1 / 2 + 12, t('wider'), 'axl', 'end'), txt(left - 6, yF0 + H1 / 2 - 4, t('narrower'), 'axl', 'end'));
    s.append(txt(left - 6, yT0 - H2 / 2 + 12, t('wider'), 'axl', 'end'), txt(left - 6, yT0 + H2 / 2 - 4, t('narrower'), 'axl', 'end'));
    /* reference lines for the thirds: equal and Pythagorean */
    if (S.low === 'maj') {
      [[SC - 4 * m.K / N, t('equal')], [SC, t('Pythagorean')]].forEach(([v, lab]) => {
        s.append(svg('line', { x1: left, x2: left + N * cw, y1: yT0 - v * sc, y2: yT0 - v * sc, class: 'ref' }));
        s.append(txt(left + N * cw + 3, yT0 - v * sc + 3, lab, 'refl', 'start'));
      });
    } else {
      [[3 * m.K / N - SC, t('equal')], [-SC, t('Pythagorean')]].forEach(([v, lab]) => {
        s.append(svg('line', { x1: left, x2: left + N * cw, y1: yT0 - v * sc, y2: yT0 - v * sc, class: 'ref' }));
        s.append(txt(left + N * cw + 3, yT0 - v * sc + 3, lab, 'refl', 'start'));
      });
    }
    /* note names along the chain */
    for (let i = 0; i <= N; i++) s.append(txt(left + i * cw, yN + 4, m.names[i % N], 'nn' + (i === N ? ' again' : '') + (i % N === rootIdx(m) ? ' rt' : '')));
    const bar = (x, y0, v, w, cls, attrs) => {
      const vv = clamp(v, -31, 31), y = y0 - Math.max(0, vv) * sc, h = Math.max(1.5, Math.abs(vv) * sc);
      const r = svg('rect', Object.assign({ x: x - w / 2, y: vv >= 0 ? y : y0, width: w, height: h, class: cls, rx: 2 }, attrs || {}));
      return r;
    };
    /* fifths: drawn between their two notes; up = wider */
    for (let i = 0; i < N; i++) {
      const x = left + (i + .5) * cw, v = -m.d[i];
      const g = svg('g', { class: 'fcol' + (i === S.w ? ' free' : '') + (i === S.sel ? ' sel' : ''), 'data-f': i, tabindex: 0, role: 'slider', 'aria-label': m.names[i] + '–' + m.names[at(m, i + 1)], 'aria-valuenow': v.toFixed(2), 'aria-valuemin': -30, 'aria-valuemax': 30 });
      g.append(svg('rect', { x: x - cw / 2, y: yF0 - H1 / 2, width: cw, height: H1, class: 'hit' }));
      g.append(bar(x, yF0, v, cw * .56, 'fb', { fill: fcol(-v) }));
      if (Math.abs(v) > 31) g.append(txt(x, v > 0 ? yF0 - H1 / 2 + 11 : yF0 + H1 / 2 - 3, (v > 0 ? '▲' : '▼'), 'ov'));
      g.append(txt(x, v >= 0 ? yF0 + 13 : yF0 - 5, Math.abs(v) < .05 ? '0' : sg(v, cw < 40 || Math.abs(v) >= 10 ? 0 : 1), 'bv'));
      if (i === S.w) g.append(txt(x, yF0 - H1 / 2 + 24, '∗', 'star'));
      s.append(g);
    }
    /* thirds: drawn at their lower note */
    const list = S.low === 'maj' ? m.maj : m.min;
    list.forEach(x3 => {
      const x = left + x3.i * cw, v = x3.dev;
      const g = svg('g', { class: 't3' + (S.third === x3.i ? ' sel' : ''), 'data-t': x3.i, tabindex: 0, role: 'button', 'aria-label': m.names[x3.i] + '–' + m.names[x3.j] + ' ' + sg(v) + ' c' });
      g.append(svg('rect', { x: x - cw / 2, y: yT0 - H2 / 2, width: cw, height: H2, class: 'hit' }));
      g.append(bar(x, yT0, v, cw * .5, 'tb', { fill: heat(v) }));
      if (Math.abs(v) > 31) g.append(txt(x, v > 0 ? yT0 - H2 / 2 + 11 : yT0 + H2 / 2 - 3, (v > 0 ? '▲' : '▼'), 'ov'));
      g.append(txt(x, v >= 0 ? yT0 + 13 : yT0 - 5, sg(v, cw < 40 || Math.abs(v) >= 10 ? 0 : 1), 'bv'));
      g.append(txt(x, yT0 + H2 / 2 + 16, m.names[x3.j] + (x3.wrap ? '↻' : ''), 'tn' + (x3.wrap ? ' wrap' : '')));
      s.append(g);
    });
    const show = (fifths, thirds) => {
      band.replaceChildren();
      fifths.forEach(i => band.append(svg('rect', { x: left + i * cw, y: yF0 - H1 / 2, width: cw, height: H1, class: 'hl' })));
      thirds.forEach(i => band.append(svg('rect', { x: left + (i - .5) * cw, y: yT0 - H2 / 2, width: cw, height: H2, class: 'hl' })));
      if (thirds.includes(0)) band.append(svg('rect', { x: left + (N - .5) * cw, y: yT0 - H2 / 2, width: cw / 2, height: H2, class: 'hl' }));
    };
    const relF = i => (S.low === 'maj' ? [0, 1, 2, 3].map(k => at(m, i - k)) : [1, 2, 3].map(k => at(m, i + k)));
    const relT = i => (S.low === 'maj' ? [0, 1, 2, 3].map(k => at(m, i + k)) : [1, 2, 3].map(k => at(m, i - k)));
    B = { s, H, yF0, sc, show, relF, relT, m };
    $('#bars').replaceChildren(s);
    paintHover();
  }

  /* the bars: one set of listeners on the container, which stays while the picture is redrawn */
  const BX = $('#bars');
  function paintHover() {
    if (!B) return;
    if (drag) B.show([drag.i], B.relF(drag.i));
    else if (hov && hov.f != null) B.show([hov.f], B.relF(hov.f));
    else if (hov && hov.t != null) B.show(B.relT(hov.t), [hov.t]);
    else if (S.third != null) B.show(B.relT(S.third), [S.third]);
    else B.show([S.sel], B.relF(S.sel));
  }
  BX.addEventListener('pointerover', e => { if (drag) return; const f = e.target.closest('[data-f]'), th = e.target.closest('[data-t]'); hov = f ? { f: +f.dataset.f } : th ? { t: +th.dataset.t } : null; paintHover(); });
  BX.addEventListener('pointerleave', () => { hov = null; paintHover(); });
  const valAt = e => { const r = B.s.getBoundingClientRect(), y = (e.clientY - r.top) * (B.H / r.height); return clamp((B.yF0 - y) / B.sc, -30, 30); };
  BX.addEventListener('pointerdown', e => {
    const f = e.target.closest('[data-f]'), th = e.target.closest('[data-t]');
    if (th) { S.third = +th.dataset.t; draw(); play('third'); return; }
    if (!f) return;
    e.preventDefault();
    const i = +f.dataset.f; S.sel = i; S.third = null;
    if (i === S.w) { draw(); flash(t('This fifth takes the rest of the comma. Choose another fifth to take it, then you can move this one.')); return; }
    push();
    drag = { i, id: e.pointerId };
    try { BX.setPointerCapture(e.pointerId); } catch (er) {}
    S.d[i] = -snap(valAt(e));
    if (S.snd) { stop(); const mm = model(), lo = base(mm, i); held = [tone(lo, { timbre: tim(), vol: .1 }), tone(lo * Math.pow(2, mm.f[i] / 1200), { timbre: tim(), vol: .1 })]; drag.lo = lo; }
    draw(true);
  });
  BX.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const v = -snap(valAt(e)); if (v === S.d[drag.i]) return;
    S.d[drag.i] = v;
    if (held.length) held[1].set(drag.lo * Math.pow(2, (FIFTH - v) / 1200), .02);
    draw(true);
  });
  const endDrag = e => { if (!drag || (e && e.pointerId !== drag.id)) return; drag = null; held.forEach(n => n.off()); held = []; draw(); };
  BX.addEventListener('pointerup', endDrag); BX.addEventListener('pointercancel', endDrag);
  BX.addEventListener('keydown', e => {
    const f = e.target.closest('[data-f]'), th = e.target.closest('[data-t]'), m = model();
    if (th && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); S.third = +th.dataset.t; draw(); play('third'); focusAgain('#bars [data-t="' + th.dataset.t + '"]'); return; }
    if (!f) return;
    const i = +f.dataset.f, step = e.shiftKey ? .1 : .5;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault(); S.sel = i; if (i === S.w) { draw(); focusAgain('#bars [data-f="' + i + '"]'); return; }
      push(); S.d[i] = Math.round((S.d[i] + (e.key === 'ArrowUp' ? -step : step)) * 100) / 100; draw(); focusAgain('#bars [data-f="' + i + '"]');
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); S.sel = at(m, i + (e.key === 'ArrowRight' ? 1 : -1)); draw(); focusAgain('#bars [data-f="' + S.sel + '"]');
    } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.sel = i; draw(); play('fifth'); focusAgain('#bars [data-f="' + i + '"]'); }
  });
  const focusAgain = sel => { const el = document.querySelector(sel); if (el) el.focus(); };
  let flT = null;
  function flash(msg) { const o = $('#flash'); o.textContent = msg; o.hidden = false; clearTimeout(flT); flT = setTimeout(() => { o.hidden = true; }, 5000); }

  /* ---------------- keyboard ---------------- */
  function keyboard(m) {
    const ord = [...m.c.keys()].sort((a, b) => m.c[a] - m.c[b]).concat([m.iC]);
    const N = m.N, w = clamp(Math.floor(940 / (N + 1)), 22, 60), H = 140;
    const s = svg('svg', { class: 'kbd', width: (N + 1) * w + 2, height: H, viewBox: `0 0 ${(N + 1) * w + 2} ${H}`, role: 'group', 'aria-label': t('Keyboard') });
    ord.forEach((i, k) => {
      const n = m.names[i], nat = natural(m.s + i), top = k === N;
      const g = svg('g', { 'data-k': i, role: 'button', tabindex: 0, 'aria-label': n });
      g.append(svg('rect', { class: 'key ' + (nat ? 'nat' : 'o3'), x: 1 + k * w, y: 1, width: w - 2, height: nat ? H - 2 : H - 34, rx: 3 }));
      const tx = svg('text', { x: 1 + k * w + w / 2 - 1, y: nat ? H - 12 : H - 44, class: nat ? 'dk' : 'lt', 'font-size': w < 30 ? 9 : 11 }); tx.textContent = n; g.append(tx);
      const fr = (top ? 2 : 1) * (m.f4(m.iC) / (m.f4(m.iC) > 300 ? 2 : 1)) * Math.pow(2, (top ? 0 : m.c[i]) / 1200);
      const go = () => { stop(); tone(fr, { dur: 1.1, timbre: tim(), vol: vol() }); lit([i]); timers.push(setTimeout(() => lit([]), 700)); $('#out').textContent = n + ' · ' + f1(top ? 1200 : m.c[i]) + ' c · ' + fr.toFixed(2) + ' Hz'; };
      g.addEventListener('pointerdown', e => { e.preventDefault(); go(); });
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      s.append(g);
    });
    $('#kb').replaceChildren(s);
  }
  function lit(ks) { document.querySelectorAll('#kb g[data-k] rect').forEach(r => r.classList.toggle('on', ks.includes(+r.parentNode.dataset.k))); }

  /* ---------------- tables ---------------- */
  function tables(m) {
    const bt = (lo, hi, a, b) => Math.abs(a * lo - b * hi);
    let h = `<div class="tbw"><table><thead><tr><th>${esc(t('Fifth'))}</th><th>${esc(t('size'))}</th><th>${esc(t('from pure'))}</th><th>${esc(t('beats/s'))}</th></tr></thead><tbody>`;
    for (let i = 0; i < m.N; i++) {
      const lo = m.f4(i), hi = lo * Math.pow(2, m.f[i] / 1200);
      h += `<tr class="${i === S.w ? 'fr' : ''}${Math.abs(m.d[i]) > 12 ? ' wolf' : ''}"><th>${esc(m.names[i] + '–' + m.names[at(m, i + 1)])}${i === S.w ? ' ∗' : ''}</th><td>${f1(m.f[i], 2)}</td><td>${sg(-m.d[i], 2)}</td><td>${Math.abs(m.d[i]) < .05 ? '0' : bt(lo, hi, 3, 2).toFixed(2)}</td></tr>`;
    }
    h += '</tbody></table></div>';
    [[m.maj, 'Major third', 5, 4], [m.min, 'Minor third', 6, 5]].forEach(([list, lab, a, b]) => {
      h += `<div class="tbw"><table><thead><tr><th>${esc(t(lab))}</th><th>${esc(t('size'))}</th><th>${esc(t('from pure'))}</th><th>${esc(t('beats/s'))}</th></tr></thead><tbody>`;
      list.forEach(x => { const lo = m.f4(x.i), hi = lo * Math.pow(2, x.size / 1200); h += `<tr class="${Math.abs(x.dev) < .5 ? 'pure' : Math.abs(x.dev) > 28 ? 'wolf' : ''}"><th>${esc(m.names[x.i] + '–' + m.names[x.j])}${x.wrap ? ' ↻' : ''}</th><td>${f1(x.size, 1)}</td><td>${sg(x.dev)}</td><td>${Math.abs(x.dev) < .05 ? '0' : bt(lo, hi, a, b).toFixed(2)}</td></tr>`; });
      h += '</tbody></table></div>';
    });
    h += '</div>';
    $('#tables').innerHTML = '<div class="tbls">' + h;
  }
  function keysRow(m) {
    const box = $('#keys'); box.replaceChildren();
    m.maj.forEach(x => {
      const wolf = Math.abs(m.d[x.i]) > 12, b = L.h('button', { type: 'button', class: 'kc' + (wolf ? ' wolfk' : ''), style: `--c:${heat(x.dev)}`, title: t('third {x} c from pure, fifth {y} c', { x: sg(x.dev), y: sg(-m.d[x.i]) }) },
        L.h('b', null, m.names[x.i]), L.h('small', null, sg(x.dev, 0)));
      b.addEventListener('click', () => { S.rootK = m.s + x.i; draw(); play('triad'); });
      box.append(b);
    });
  }

  /* ---------------- challenges ---------------- */
  const CH = [
    { id: 'pure3', N: 12, title: 'One pure third', text: 'Make C–E a pure major third. The four fifths C–G, G–D, D–A and A–E must give away exactly one syntonic comma between them.', ok: m => Math.abs(m.maj[m.iC].dev) < .5 },
    { id: 'aron', N: 12, title: 'Aron’s meantone', text: 'Make eight major thirds pure at the same time, as the Renaissance keyboard did. Where does the wolf go?', ok: m => m.maj.filter(x => Math.abs(x.dev) < .5).length >= 8 },
    { id: 'kirn', N: 12, title: 'A pure C–E without a wolf', text: 'Keep C–E pure, but let no fifth be more than 6 c from pure. (Kirnberger found one way.)', ok: m => Math.abs(m.maj[m.iC].dev) < .5 && m.d.every(x => Math.abs(x) <= 6.005) },
    { id: 'well', N: 12, title: 'A well temperament', text: 'Every fifth within 6 c of pure, no major third wider than Pythagorean (21.5 c), and C–E at least 4 c purer than in equal temperament (at most 9.7 c wide).', ok: m => m.d.every(x => Math.abs(x) <= 6.005) && m.maj.every(x => x.dev <= 21.6) && m.maj[m.iC].dev <= 9.7 },
    { id: 'seven', N: 7, title: 'Seven keys, no wolf', text: 'With only seven keys the circle closes on a diminished fifth B–F. Make every one of the seven fifths lie within 17 c of pure.', ok: m => m.d.every(x => Math.abs(x) <= 17) },
    { id: 'salinas', N: 19, title: 'Salinas’s 19 keys', text: 'With nineteen keys, make every minor third pure within 1 c.', ok: m => m.min.every(x => Math.abs(x.dev) <= 1) },
    { id: 'huygens', N: 31, title: 'Huygens’s 31 keys', text: 'With thirty-one keys, make every major third pure within 1 c.', ok: m => m.maj.every(x => Math.abs(x.dev) <= 1) },
  ];
  const HINT = {
    pure3: 'Give each of the four fifths a quarter of the syntonic comma (5.38 c).',
    aron: 'A quarter syntonic comma on every fifth except one: the free fifth takes the rest.',
    kirn: 'Quarter-comma on the four fifths of C–E; let the other eight share the small rest (about 2 c).',
    well: 'Try a sixth of the Pythagorean comma on six neighbouring fifths and leave the other six pure.',
    seven: 'The comma of seven fifths is 113.7 c: no fifth can take it alone.',
    salinas: 'A third of a syntonic comma on every fifth – or spread the comma equally.',
    huygens: 'A quarter comma everywhere leaves too much on the free fifth; try spreading the comma equally.',
  };
  let done = {}; try { done = JSON.parse(localStorage.getItem(KEY + '-done') || '{}') || {}; } catch (e) {}
  function challenges(m) {
    const box = $('#ch'); box.replaceChildren();
    CH.forEach(c => {
      const here = m.N === c.N, ok = here && c.ok(m);
      if (ok && !done[c.id]) { done[c.id] = 1; try { localStorage.setItem(KEY + '-done', JSON.stringify(done)); } catch (e) {} flash(t('Solved: {c}', { c: t(c.title) })); }
      const st = ok ? t('solved – now listen to it') : here ? t('not yet') : t('needs {n} keys', { n: c.N });
      const art = L.h('article', { class: 'chc' + (ok ? ' ok' : '') + (done[c.id] ? ' was' : '') },
        L.h('div', { class: 'chh' }, L.h('span', { class: 'tick', 'aria-hidden': 'true' }, ok ? '✓' : done[c.id] ? '✓' : '○'), L.h('h3', null, t(c.title))),
        L.h('p', null, t(c.text)),
        L.h('p', { class: 'st' + (ok ? ' pure' : '') }, st),
        L.h('div', { class: 'pg' },
          L.h('button', { type: 'button', class: 'btn', onclick: () => { push(); S.N = c.N; S.d = Array(c.N).fill(0); S.w = c.N - 1; S.sel = 0; S.third = null; S.rootK = 0; draw(); document.getElementById('circle').scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, t('Start from pure fifths')),
          L.h('button', { type: 'button', class: 'btn ghost', onclick: e => { e.target.replaceWith(L.h('span', { class: 'note' }, t(HINT[c.id]))); } }, t('Hint'))));
      box.append(art);
    });
    $('#chCount').textContent = t('{k} of {n} solved', { k: CH.filter(c => done[c.id]).length, n: CH.length });
  }

  /* ---------------- sharing ---------------- */
  function link() {
    const u = new URL(location.href); u.hash = 'n=' + S.N + '&w=' + S.w + '&d=' + S.d.map((x, i) => (i === S.w ? 0 : Math.round(x * 1000) / 1000)).join(',');
    return u.href;
  }
  function scala(m) {
    const v = m.c.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]).filter(([x]) => x > .0005).map(([x]) => x.toFixed(5));
    return '! workshop.scl\n' + t('Temperament workshop, {n} keys', { n: m.N }) + ' (vaclavhrebec.ch/tuninglab/workshop/)\n ' + m.N + '\n!\n' + v.concat(['1200.00000']).map(x => ' ' + x).join('\n') + '\n';
  }

  /* ---------------- drawing everything ---------------- */
  function draw(light) {
    const m = model();
    S.sel = clamp(S.sel, 0, m.N - 1);
    $('#nOut').textContent = m.N;
    $('#nSl').value = m.N;
    document.querySelectorAll('#nPre button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === m.N));
    bars(m);
    if (!light) { circle(m); keyboard(m); }
    else circle(m);
    fifthPanel(m); ledger(m); keysRow(m);
    document.querySelectorAll('#low button').forEach(b => b.setAttribute('aria-pressed', b.dataset.low === S.low));
    $('#rootSel').innerHTML = m.names.map((n, i) => `<option value="${i}"${i === rootIdx(m) ? ' selected' : ''}>${esc(n)}</option>`).join('');
    $('#lib').closest('label').hidden = m.N !== 12;
    $('#undo').disabled = !hist.length;
    if (!light) { tables(m); challenges(m); }
    save();
  }

  /* ---------------- controls ---------------- */
  const PRE = [5, 7, 12, 17, 19, 22, 24, 31];
  $('#nPre').replaceChildren(...PRE.map(n => L.h('button', { type: 'button', class: 'btn', 'data-n': n, onclick: () => setN(n) }, String(n))));
  $('#nSl').addEventListener('input', e => setN(+e.target.value));
  const FB = [[0, () => t('pure')], [PC / 12, () => '1⁄12 ' + t('PC')], [PC / 6, () => '⅙ ' + t('PC')], [PC / 5, () => '⅕ ' + t('PC')], [PC / 4, () => '¼ ' + t('PC')],
    [SC / 6, () => '⅙ ' + t('SC')], [SC / 5, () => '⅕ ' + t('SC')], [SC / 4, () => '¼ ' + t('SC')], [SC / 3, () => '⅓ ' + t('SC')], [SC / 2, () => '½ ' + t('SC')], [SC, () => '1 ' + t('SC')],
    [-PC / 12, () => t('{f} wider', { f: '1⁄12 ' + t('PC') })], [-PC / 6, () => t('{f} wider', { f: '⅙ ' + t('PC') })]];
  function fbtns() {
    $('#fBtns').replaceChildren(...FB.map(([v, lab]) => L.h('button', { type: 'button', class: 'btn sm', 'data-v': v, title: sg(-v, 2) + ' c', onclick: () => setFifth(v) }, lab())));
  }
  fbtns(); L.onLang(fbtns);
  $('#fSl').addEventListener('input', e => { setFifth(-snap(+e.target.value), true); });
  $('#fSl').addEventListener('pointerdown', () => push());
  $('#fSl').addEventListener('change', () => play('fifth'));
  $('#fFree').addEventListener('click', () => { const m = model(); push(); S.d = m.d.slice(); S.w = S.sel; draw(); });
  $('#fAll').addEventListener('click', () => { const v = model().d[S.sel]; push(); S.d = S.d.map((x, i) => (i === S.w ? x : v)); draw(); });
  $('#fPlay').addEventListener('click', () => play('fifth'));
  $('#pure3').addEventListener('click', () => {
    const m = model(), i = S.third == null ? rootIdx(m) : S.third;
    const fifths = S.low === 'maj' ? [0, 1, 2, 3].map(k => at(m, i + k)) : [1, 2, 3].map(k => at(m, i - k));
    if (fifths.includes(S.w)) { flash(t('One of its fifths takes the rest of the comma. Let another fifth take the rest first.')); return; }
    push(); const v = S.low === 'maj' ? SC / 4 : SC / 3; fifths.forEach(k => { S.d[k] = v; }); S.third = i; draw(); play('third');
  });
  document.querySelectorAll('#low button').forEach(b => b.addEventListener('click', () => { S.low = b.dataset.low; S.third = null; draw(); }));
  $('#preset').addEventListener('change', e => {
    const v = e.target.value; e.target.value = '';
    if (v === 'pyth') meantone(0); else if (v === 'equal') equalise();
    else if (v) meantone(SC * +v);
  });
  const lib = $('#lib');
  if (window.TUNER_T) {
    const G = window.TUNER_GROUPS || {};
    Object.keys(G).forEach(g => {
      const og = L.h('optgroup', { label: t(G[g]) });
      window.TUNER_T.filter(x => x.group === g).forEach(x => og.append(L.h('option', { value: x.id }, t(x.name))));
      lib.append(og);
    });
  }
  lib.addEventListener('change', e => { const x = (window.TUNER_T || []).find(y => y.id === e.target.value); e.target.value = ''; if (x) { fromCents(x.c); flash(t('Loaded: {n}', { n: t(x.name) })); } });
  $('#undo').addEventListener('click', undo);
  $('#tim').addEventListener('change', e => { S.tim = e.target.value; save(); });
  $('#snd').addEventListener('change', e => { S.snd = e.target.checked; save(); });
  $('#rootSel').addEventListener('change', e => { const m = model(); S.rootK = m.s + +e.target.value; draw(); });
  document.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => play(b.dataset.play)));
  $('#stop').addEventListener('click', stop);
  $('#share').addEventListener('click', () => {
    const u = link(); history.replaceState(null, '', u);
    const ok = () => flash(t('The link to your temperament is in the address bar and copied.'));
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, () => flash(t('The link to your temperament is in the address bar.'))); else flash(t('The link to your temperament is in the address bar.'));
  });
  $('#scl').addEventListener('click', () => {
    const b = new Blob([scala(model())], { type: 'text/plain' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'workshop-' + S.N + '.scl'; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  $('#toTuner').addEventListener('click', () => {
    let o = {}; try { o = JSON.parse(localStorage.getItem('tuner') || '{}') || {}; } catch (e) {}
    o.temp = 'scala'; o.scl = scala(model()); o.root = 0;
    try { localStorage.setItem('tuner', JSON.stringify(o)); } catch (e) {}
    location.href = $('#toTunerA').href;
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); } });
  $('#tim').value = S.tim; $('#snd').checked = S.snd;
  L.onLang(() => draw());
  let rzT = null, rzW = window.innerWidth;
  window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(window.innerWidth - rzW) > 40) { rzW = window.innerWidth; draw(); } }, 200); });
  draw();
})();
