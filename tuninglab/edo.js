/* Tuning Lab — Room VIII: equal divisions of the octave (EDO).
   Steps of 1200/N cents; the "patent" mapping (each prime 2, 3, 5, 7 to its nearest step) decides which commas vanish. */
(function () {
  'use strict';
  const { t, h, svg, tone, stopAll, lg, onLang, fmt } = window.LAB;
  const $ = s => document.querySelector(s);
  const C4 = 261.63;
  let N = 12;
  const step = () => 1200 / N;
  const best = r => Math.round(lg(r) / step());
  const err = (r, n = N) => Math.round(lg(r) / (1200 / n)) * (1200 / n) - lg(r);
  const tim = () => $('#tim').value, vol = () => (tim() === 'harpsichord' ? .15 : .11);
  const fq = k => C4 * Math.pow(2, k / N);

  /* ---------- sound ---------- */
  let timers = [];
  function stop() { stopAll(); timers.forEach(clearTimeout); timers = []; lit([]); }
  function chords(list, dur = .9, gap = .08) { /* list of arrays of frequencies (null = rest); keys to light up alongside */
    stop();
    const c = window.LAB.ac(); let at = c.currentTime + .05;
    list.forEach(ch => {
      if (ch.f) ch.f.forEach(f => tone(f, { at, dur, timbre: tim(), vol: vol() / Math.sqrt(ch.f.length) * 1.3 }));
      if (ch.msg || ch.k) { const k = ch.k || [], m = ch.msg; timers.push(setTimeout(() => { lit(k); if (m) $('#playOut').textContent = m; }, (at - c.currentTime) * 1000)); }
      at += dur + gap;
    });
    timers.push(setTimeout(() => lit([]), (at - c.currentTime) * 1000));
  }

  /* ---------- names from the division's own chain of fifths ---------- */
  const CHAIN = { '-8': 'F♭', '-7': 'C♭', '-6': 'G♭', '-5': 'D♭', '-4': 'A♭', '-3': 'E♭', '-2': 'B♭', '-1': 'F', 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F♯', 7: 'C♯', 8: 'G♯', 9: 'D♯', 10: 'A♯', 11: 'E♯', 12: 'B♯' };
  const mod = (a, n) => ((a % n) + n) % n;
  function names() {
    const p = best(3 / 2), out = Array(N).fill(null);
    Object.keys(CHAIN).map(Number).sort((a, b) => Math.abs(a) - Math.abs(b) || b - a).forEach(k => { const s = mod(k * p, N); if (!out[s]) out[s] = CHAIN[k]; });
    return out;
  }
  const major = () => { const p = best(3 / 2); return [0, 2, 4, -1, 1, 3, 5].map(k => mod(k * p, N)).sort((a, b) => a - b).concat([N]); };

  /* ================= choose ================= */
  const PRE = [5, 7, 12, 17, 19, 22, 24, 31, 41, 43, 53, 55, 72];
  function setN(n, play) {
    N = Math.max(2, Math.min(96, Math.round(n) || 12));
    $('#nBig').textContent = N; $('#nIn').value = N; $('#nSl').value = Math.max(5, Math.min(72, N));
    document.querySelectorAll('#nPre button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === N));
    const p = best(3 / 2), g = gcd(p, N), cyc = N / g;
    $('#nInfo').innerHTML = t('One step = {c} cents', { c: '<b>' + step().toFixed(2) + '</b>' }) + ' · ' + t('fifth = {p} steps ({c} c)', { p, c: (p * step()).toFixed(2) }) + ' · ' +
      (g === 1 ? t('the circle of {n} fifths closes through every step', { n: N }) : t('the fifths close after {k} steps and reach only every {g}th note', { k: cyc, g }));
    kb(); ivTable(); cmTable(); plot();
    if (play) chords([{ f: [fq(0), fq(best(5 / 4)), fq(p)], k: [0, best(5 / 4), p], msg: t('Major triad in {n} equal parts', { n: N }) }], 1.4);
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
  $('#nSl').oninput = e => setN(+e.target.value);
  $('#nIn').onchange = e => setN(+e.target.value, true);

  /* ================= keyboard ================= */
  function kb() {
    const nm = names(), w = Math.max(16, Math.min(56, 960 / (N + 1))), H = 150;
    const s = svg('svg', { class: 'kbd', width: (N + 1) * w + 2, viewBox: `0 0 ${(N + 1) * w + 2} ${H}`, role: 'group', 'aria-label': t('Keyboard') });
    for (let k = 0; k <= N; k++) {
      const n = k === N ? 'C' : nm[k], nat = n && n.length === 1;
      const g = svg('g', { 'data-k': k, role: 'button', tabindex: 0, 'aria-label': (n || '') + ' ' + t('step {k}', { k }) });
      g.append(svg('rect', { class: 'key ' + (nat ? 'nat' : n ? 'o4' : 'o3'), x: 1 + k * w, y: 1, width: w - 2, height: nat ? H - 2 : H - 30, rx: 3 }));
      const tx = svg('text', { x: 1 + k * w + w / 2 - 1, y: nat ? H - 12 : H - 40, 'text-anchor': 'middle', 'font-size': w < 24 ? 10 : 13, fill: nat || n ? '#1c1a17' : '#fffdf9', 'pointer-events': 'none' });
      tx.textContent = n || k; g.append(tx);
      const play = () => { stop(); tone(fq(k), { dur: 1.1, timbre: tim(), vol: vol() }); lit([k]); timers.push(setTimeout(() => lit([]), 700)); $('#playOut').textContent = (n ? n + ' · ' : '') + t('step {k}', { k }) + ' · ' + (k * step()).toFixed(1) + ' c · ' + fq(k).toFixed(2) + ' Hz'; };
      g.addEventListener('pointerdown', e => { e.preventDefault(); play(); });
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
      s.append(g);
    }
    $('#kb').replaceChildren(s);
  }
  function lit(ks) { document.querySelectorAll('#kb g[data-k] rect').forEach((r, k) => r.classList.toggle('on', ks.includes(k))); }

  document.querySelectorAll('[data-play]').forEach(b => b.onclick = () => {
    const p = best(3 / 2), q = best(4 / 3), M = best(5 / 4), what = b.dataset.play;
    if (what === 'steps') chords([...Array(N + 1)].map((_, k) => ({ f: [fq(k)], k: [k] })), Math.max(.12, Math.min(.4, 5 / N)), .01);
    if (what === 'major') { const sc = major(); chords(sc.map(k => ({ f: [fq(k)], k: [k] })), .45, .03); }
    if (what === 'triad') chords([
      { f: [fq(0), fq(M), fq(p)], k: [0, M, p], msg: t('In {n} equal parts: third {a} c, fifth {b} c', { n: N, a: (M * step()).toFixed(1), b: (p * step()).toFixed(1) }) },
      { f: [C4, C4 * 5 / 4, C4 * 3 / 2], k: [], msg: t('Pure: third 386.3 c, fifth 702.0 c') }], 2.2, .25);
    if (what === 'cad') {
      const tri = r => [fq(r - N), fq(r), fq(r + M), fq(r + p)];
      chords([{ f: tri(0), k: [0, M, p] }, { f: tri(q - N), k: [q, mod(q + M, N), mod(q + p, N)] }, { f: tri(p - N), k: [p, mod(p + M, N), mod(p + p, N)] }, { f: tri(0), k: [0, M, p] }], 1.1, .05);
      $('#playOut').textContent = t('Chords built from the nearest steps to 5:4 and 3:2');
    }
  });

  /* ================= intervals and commas ================= */
  const IV = [['Fifth', 3, 2], ['Fourth', 4, 3], ['Major third', 5, 4], ['Minor third', 6, 5], ['Major sixth', 5, 3], ['Harmonic seventh', 7, 4], ['Major tone', 9, 8], ['Minor tone', 10, 9], ['Diatonic semitone', 16, 15], ['Eleventh harmonic', 11, 8]];
  const cls = e => (Math.abs(e) < 3 ? 'pure' : Math.abs(e) > 15 ? 'warn' : '');
  function ivTable() {
    const tb = $('#ivT');
    tb.replaceChildren(h('thead', null, h('tr', null, h('th', { style: 'text-align:left', text: t('Pure interval') }), h('th', { text: t('ratio') }), h('th', { text: t('pure (c)') }),
      h('th', { text: t('steps') }), h('th', { text: t('divided (c)') }), h('th', { text: t('error (c)') }), h('th', { text: '' }))));
    const body = h('tbody');
    IV.forEach(([n, a, b]) => {
      const k = best(a / b), e = err(a / b);
      body.append(h('tr', null, h('th', { text: t(n) }), h('td', { text: a + ':' + b }), h('td', { text: lg(a / b).toFixed(1) }), h('td', { text: k }),
        h('td', { text: (k * step()).toFixed(1) }), h('td', { class: cls(e), text: fmt(e, 1) }),
        h('td', null, h('button', { type: 'button', class: 'btn ghost', 'aria-label': t('Play') + ': ' + t(n), text: '▶', onclick: () => chords([
          { f: [C4, fq(k)], k: [0, k], msg: t(n) + ': ' + t('divided') + ' (' + (k * step()).toFixed(1) + ' c)' },
          { f: [C4, C4 * a / b], k: [], msg: t(n) + ': ' + t('pure') + ' (' + lg(a / b).toFixed(1) + ' c)' }], 2, .25) }))));
    });
    tb.append(body);
  }
  const COMMAS = [['Syntonic comma', '81:80', v => 4 * v[3] - 4 * v[2] - v[5]], ['Pythagorean comma', '531441:524288', v => 12 * v[3] - 19 * v[2]],
    ['Lesser diesis', '128:125', v => 7 * v[2] - 3 * v[5]], ['Schisma', '32805:32768', v => 8 * v[3] + v[5] - 15 * v[2]],
    ['Diaschisma', '2048:2025', v => 11 * v[2] - 4 * v[3] - 2 * v[5]], ['Septimal comma', '64:63', v => 6 * v[2] - 2 * v[3] - v[7]]];
  function cmTable() {
    const v = { 2: N, 3: Math.round(N * Math.log2(3)), 5: Math.round(N * Math.log2(5)), 7: Math.round(N * Math.log2(7)) };
    const tb = $('#cmT');
    tb.replaceChildren(h('thead', null, h('tr', null, h('th', { style: 'text-align:left', text: t('Comma') }), h('th', { text: t('ratio') }), h('th', { text: t('size (c)') }), h('th', { text: t('in this division') }))));
    const body = h('tbody');
    COMMAS.forEach(([n, r, f]) => {
      const k = f(v), [a, b] = r.split(':').map(Number);
      body.append(h('tr', null, h('th', { text: t(n) }), h('td', { text: r }), h('td', { text: lg(a / b).toFixed(2) }),
        h('td', { class: k === 0 ? 'pure' : '', text: k === 0 ? t('vanishes') : (Math.abs(k) === 1 ? t('1 step') : t('{k} steps', { k: Math.abs(k) })) + (k < 0 ? ' (' + t('negative') + ')' : '') })));
    });
    tb.append(body);
  }

  /* ================= the plot ================= */
  const LINES = [['Fifth', 3 / 2, 'var(--accent)'], ['Major third', 5 / 4, 'var(--blue)'], ['Harmonic seventh', 7 / 4, 'var(--gold)']];
  const SHOW = { 0: true, 1: true, 2: false };
  function plot() {
    const key = $('#plotKey'); key.replaceChildren();
    LINES.forEach(([n, , col], i) => key.append(h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: SHOW[i] || null, onchange: e => { SHOW[i] = e.target.checked; plot(); } }), h('span', { style: 'color:' + col, text: '● ' + t(n) }))));
    const W = 1000, H = 330, L = 46, R = 990, T = 16, B = 290, n0 = 5, n1 = 72, Ym = 30;
    const x = n => L + (R - L) * (n - n0) / (n1 - n0), y = e => T + (B - T) * (Ym - Math.max(-Ym, Math.min(Ym, e))) / (2 * Ym);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('All divisions from 5 to 72') });
    s.append(svg('rect', { x: L, y: y(5), width: R - L, height: y(-5) - y(5), fill: 'var(--ok)', 'fill-opacity': .12 }));
    [-30, -15, 0, 15, 30].forEach(e => { s.append(svg('line', { x1: L, x2: R, y1: y(e), y2: y(e), stroke: 'var(--line)', 'stroke-width': e ? 1 : 1.5 }));
      const tx = svg('text', { x: L - 6, y: y(e) + 4, 'text-anchor': 'end', 'font-size': 11, fill: 'var(--muted)' }); tx.textContent = (e > 0 ? '+' : '') + e + ' c'; s.append(tx); });
    if (N >= n0 && N <= n1) s.append(svg('rect', { x: x(N) - 6, y: T, width: 12, height: B - T, fill: 'var(--fg)', 'fill-opacity': .12, rx: 3 }));
    for (let n = n0; n <= n1; n++) {
      if (n % 5 === 0 || [12, 19, 31, 53].includes(n)) { const tx = svg('text', { x: x(n), y: B + 18, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': [12, 19, 31, 53].includes(n) ? 700 : 400, fill: 'var(--muted)' }); tx.textContent = n; s.append(tx); }
    }
    LINES.forEach(([, r, col], i) => {
      if (!SHOW[i]) return;
      let d = ''; for (let n = n0; n <= n1; n++) d += (n === n0 ? 'M' : 'L') + x(n).toFixed(1) + ' ' + y(err(r, n)).toFixed(1);
      s.append(svg('path', { d, fill: 'none', stroke: col, 'stroke-width': 1, 'stroke-opacity': .45 }));
      for (let n = n0; n <= n1; n++) s.append(svg('circle', { cx: x(n), cy: y(err(r, n)), r: n === N ? 5 : 3, fill: col }));
    });
    for (let n = n0; n <= n1; n++) {
      const hit = svg('rect', { x: x(n) - (R - L) / (n1 - n0) / 2, y: T, width: (R - L) / (n1 - n0), height: B - T + 22, fill: 'transparent', style: 'cursor:pointer' });
      const tt = svg('title'); tt.textContent = n + ': ' + LINES.map(([nm, r]) => t(nm) + ' ' + fmt(err(r, n), 1) + ' c').join(', '); hit.append(tt);
      hit.addEventListener('click', () => setN(n, true)); s.append(hit);
    }
    $('#plot').replaceChildren(s);
  }

  /* ================= history ================= */
  const HIST = [
    ['c. 330 BC', 'Aristoxenus', 12, 'He measured by ear in tones and fractions of tones, so that the fourth is two and a half tones. Read literally, that is twelve equal semitones to the octave; whether he meant it so is still debated, and Ptolemy objected.'],
    ['1st c. BC', 'Jing Fang', 53, 'The Chinese theorist carried the chain of pure fifths on to 60 notes and noticed that 53 fifths come within a few cents of 31 octaves.'],
    ['1555', 'Nicola Vicentino', 31, 'His archicembalo had 31 keys to the octave for the chromatic and enharmonic genera. His tuning was extended meantone, which differs from 31 equal parts by a few cents at most.'],
    ['1570', 'Guillaume Costeley', 19, 'The chanson <i>Seigneur Dieu ta pitié</i>, printed in his <i>Musique</i>, was written for a keyboard with 19 equal steps to the octave.'],
    ['1581', 'Vincenzo Galilei', 12, 'For placing the frets of the lute he recommends the ratio 18:17 for each semitone, a practical approximation of equal semitones.'],
    ['1584', 'Zhu Zaiyu', 12, 'The Ming prince calculated the twelfth root of two to 24 digits and gave string lengths for exactly equal semitones.'],
    ['c. 1605', 'Simon Stevin', 12, 'In <i>Vande Spiegheling der Singconst</i>, left in manuscript, the Flemish mathematician also defined the semitone as the twelfth root of two.'],
    ['1691', 'Christiaan Huygens', 31, '<i>Novus cyclus harmonicus</i>: 31 equal parts as a practical form of quarter-comma meantone, with a movable keyboard to transpose.'],
    ['1694', 'William Holder', 53, 'His treatise names the 53rd part of the octave, already calculated by Nicholas Mercator; it is still called the Holder comma.'],
    ['c. 1840', 'Mikhail Mishaqa', 24, 'The Lebanese scholar described the Arabic scale in 24 quarter tones to the octave, the basis of later Arabic theory.'],
    ['1875', 'R. H. M. Bosanquet', 53, 'His harmonium with a generalized keyboard played 53 equal steps, so that pure thirds and fifths could be fingered in any key.'],
    ['1881', 'Patriarchal commission, Constantinople', 72, 'For Byzantine chant the commission divided the octave into 72 moria, fine enough for the intervals of the modes.'],
    ['1920s', 'Alois Hába, Ivan Wyschnegradsky', 24, 'Quarter-tone pianos, harmoniums and compositions: equal division as the way into new music.'],
    ['1950', 'Adriaan Fokker', 31, 'The 31-tone organ of Teylers Museum in Haarlem, for which composers have written ever since.'],
  ];
  function hist() {
    const box = $('#hist'); box.replaceChildren();
    HIST.forEach(([yr, who, n, txt]) => box.append(h('article', null, h('span', { class: 'yr', text: t(yr) }), h('h3', { text: t(who) }), h('p', { html: t(txt) }),
      h('button', { type: 'button', class: 'btn', text: t('Hear {n} equal parts', { n }), onclick: () => { setN(n, true); $('#nBig').scrollIntoView({ behavior: 'smooth', block: 'center' }); } }))));
  }
  function presets() {
    const box = $('#nPre'); box.replaceChildren();
    PRE.forEach(n => box.append(h('button', { type: 'button', class: 'btn', 'data-n': n, 'aria-pressed': n === N, text: n, onclick: () => setN(n, true) })));
  }

  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
  function all() { presets(); hist(); setN(N); }
  onLang(all);
  all();
})();
