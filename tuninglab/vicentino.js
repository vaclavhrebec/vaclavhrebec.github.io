/* Tuning Lab — Vicentino's keyboards: the Clavemusicum Omnitonum (31 keys to the octave, one manual) and the
   arciorgano / archicembalo (two manuals: 19 keys below, 17 above).
   Every key is given by Vicentino's six orders (ordini):
     1  the naturals                             C D E F G A B
     2  the usual black keys                     C♯ E♭ F♯ G♯ B♭
     3  the other black keys, and E♯, B♯          D♭ D♯ G♭ A♭ A♯ · E♯ B♯
     4  the naturals raised by a diesis (dotted)  Ċ Ḋ Ė Ḟ Ġ Ȧ Ḃ
     5  the flats raised by a diesis (dotted)     Ḋ♭ Ė♭ Ġ♭ Ȧ♭ Ḃ♭
     6  "comma" keys (upper manual only)          D′ E′ G′ A′ B′
   and by its place on the chain of fifths (C = 0, G = 1, F = −1 …). A dot raises a note by the enharmonic diesis,
   which in meantone is twelve fifths down (D𝄫 above C), so Ċ = −12. The 31 keys of orders 1–5 then form one
   unbroken chain from Ġ♭ (−18) to B♯ (+12). */
(function () {
  'use strict';
  const { t, h, svg, tone, stopAll, C, lg, nearestRatio, beats, fmt, fmtC } = window.LAB;
  const INST = document.body.dataset.instrument; /* 'omnitonum' | 'arciorgano' */

  const NAT = [['C', 0, 0], ['D', 2, 5], ['E', 4, 10], ['F', -1, 13], ['G', 1, 18], ['A', 3, 23], ['B', 5, 28]]; /* letter, chain, 31-step */
  const P = Object.fromEntries(NAT.map(([l, p]) => [l, p]));
  /* the key classes of one octave */
  function classes() {
    const K = [];
    NAT.forEach(([l, p, s], i) => {
      K.push({ id: l, l, acc: 0, dot: false, p, s, ord: 1 });
      const nx = NAT[(i + 1) % 7], y = nx[0], whole = !(l === 'E' || l === 'B');
      K.push({ id: l + '.', l, acc: 0, dot: true, p: p - 12, s: s + 1, ord: 4, gap: l });
      if (whole) {
        K.push({ id: l + '#', l, acc: 1, dot: false, p: p + 7, s: s + 2, ord: 'CFG'.includes(l) ? 2 : 3, gap: l });
        K.push({ id: y + 'b', l: y, acc: -1, dot: false, p: P[y] - 7, s: s + 3, ord: 'EB'.includes(y) ? 2 : 3, gap: l });
        K.push({ id: y + 'b.', l: y, acc: -1, dot: true, p: P[y] - 19, s: s + 4, ord: 5, gap: l });
      } else {
        K.push({ id: l + '#', l, acc: 1, dot: false, p: p + 7, s: s + 2, ord: 3, gap: l });
      }
    });
    if (INST === 'arciorgano') ['C', 'D', 'F', 'G', 'A'].forEach(g => {
      /* the comma key in the gap below D, E, G, A, B: tuned as a pure fifth above C, D, E, G, A (Vicentino's advice) */
      const y = NAT[(NAT.findIndex(n => n[0] === g) + 1) % 7];
      K.push({ id: y[0] + "'", l: y[0], acc: 0, dot: false, comma: true, p: y[1], s: y[2], ord: 6, gap: g });
    });
    return K;
  }
  const KC = classes();

  /* ---------- names in the four languages ---------- */
  const SOL = { C: 'do', D: 'ré', E: 'mi', F: 'fa', G: 'sol', A: 'la', B: 'si' };
  function name(k) {
    const L = window.LAB.lang;
    let base, acc = k.acc === 1 ? '♯' : k.acc === -1 ? '♭' : '';
    if (L === 'fr') return SOL[k.l] + acc + (k.dot ? '·' : '') + (k.comma ? '′' : '');
    base = k.l;
    if ((L === 'de' || L === 'cs') && k.l === 'B') { if (k.acc === -1) { base = 'B'; acc = ''; } else base = 'H'; }
    return base + (k.dot ? '̇' : '') + acc + (k.comma ? '′' : '');
  }
  /* write a key name into an SVG text, drawing Vicentino's dot as a real circle (2.2 × the font's dot) so it can be seen */
  function dotted(el, k, txt) {
    if (el._dot) { el._dot.remove(); el._dot = null; }
    if (el._x0 == null) el._x0 = +el.getAttribute('x');
    el.setAttribute('x', el._x0);
    const fr = window.LAB.lang === 'fr';
    if (!k.dot || txt == null) { el.textContent = txt == null ? '' : txt; return; }
    el.textContent = txt.replace('̇', '').replace('·', '');
    const fs = parseFloat(getComputedStyle(el).fontSize) || +el.getAttribute('font-size') || 10;
    const r = fs * .15, by = +el.getAttribute('y');
    const c = svg('circle', { r, class: 'kdot' });
    let cx, cy;
    try {
      if (fr) {
        const len = el.getComputedTextLength(), gap = fs * .12;
        el.setAttribute('x', el._x0 - (gap + 2 * r) / 2);
        cx = el._x0 - (gap + 2 * r) / 2 + len / 2 + gap + r; cy = by - fs * .36;
      } else {
        const e = el.getExtentOfChar(0);
        if (!e.width) throw 0;
        cx = e.x + e.width / 2; cy = by - fs * .72 - r - fs * .1;
      }
    } catch (_) {
      const len = el.textContent.length * fs * .6;
      cx = fr ? el._x0 + len / 2 + r : el._x0 - len / 2 + fs * .33; cy = fr ? by - fs * .36 : by - fs * .72 - r - fs * .1;
    }
    c.setAttribute('cx', cx); c.setAttribute('cy', cy);
    if (el.getAttribute('fill')) c.setAttribute('fill', el.getAttribute('fill'));
    else c.classList.add(el.classList.contains('lt') ? 'lt' : 'dk');
    el.after(c); el._dot = c;
  }

  /* ---------- the tunings ---------- */
  const S = Object.assign({ sys: INST === 'arciorgano' ? 'first' : 'mean', f: .25, a4: 440, timbre: INST === 'arciorgano' ? 'organ' : 'harpsichord', show: 'name', latch: false, adj: {} },
    (() => { try { return JSON.parse(localStorage.getItem('tl-' + INST) || '{}'); } catch (e) { return {}; } })());
  const save = () => { try { localStorage.setItem('tl-' + INST, JSON.stringify(S)); } catch (e) {} };
  const SYS = INST === 'arciorgano'
    ? [['first', 'First manner: extended meantone, 31 notes'], ['second', 'Second manner: upper manual a quarter comma higher'], ['edo31', '31 equal parts (Huygens)'], ['edo19', 'Lower manual in 19 equal parts']]
    : [['mean', 'Extended meantone (adjustable)'], ['edo31', '31 equal parts (Huygens)']];
  const fifth = () => C.FIFTH - S.f * C.SC;
  /* cents above the C of the same octave (may fall a little below 0 or above 1200) */
  function rawCents(k) {
    let c;
    const twin = { 4: 1, 5: 2, 6: 3 };
    if (S.sys === 'edo31') c = k.s * 1200 / 31;
    else if (S.sys === 'edo19') {
      if (k.ord <= 3) { const s19 = { C: 0, D: 3, E: 6, F: 8, G: 11, A: 14, B: 17 }[k.l] + k.acc; c = s19 * 1200 / 19; }
      else c = mean(k);
    } else if (S.sys === 'second' && k.ord >= 4) {
      /* the upper manual repeats the lower one, each key raised a quarter comma (or whatever the fifths are tempered by) */
      const lower = lowerTwin(k);
      c = mean(lower) + S.f * C.SC;
    } else c = mean(k);
    return c + (S.adj[k.id] || 0);
  }
  function mean(k) {
    let c = k.p * fifth();
    if (k.comma) c += S.f * C.SC; /* pure fifth above the note a fifth below */
    c = ((c % 1200) + 1200) % 1200;
    const want = k.s * 1200 / 31; /* keep the key in its place in the octave (B♯ just below C, and so on) */
    if (c - want > 600) c -= 1200; else if (want - c > 600) c += 1200;
    return c;
  }
  /* in the second manner each upper key sounds like the lower key in the same place: white over white, front over front, back over back */
  function lowerTwin(k) {
    if (k.ord === 4) return KC.find(x => x.id === k.l);
    const g = k.gap, frontLower = KC.find(x => x.gap === g && x.ord === 2) || KC.find(x => x.gap === g && x.ord === 3 && x.acc === 1);
    const pair = KC.filter(x => x.gap === g && (x.ord === 2 || x.ord === 3));
    if (k.ord === 5) return frontLower;
    return pair.find(x => x !== frontLower) || frontLower;
  }
  /* absolute cents above C4 */
  const cents = (k, oct) => (oct - 4) * 1200 + rawCents(k);
  const aRef = () => cents(KC.find(x => x.id === 'A'), 4);
  const hz = c => S.a4 * Math.pow(2, (c - aRef()) / 1200);

  /* ---------- the keyboard ---------- */
  const LO = INST === 'arciorgano' ? 3 : 3, HI = 6; /* C3 … C6 */
  const W = 42;
  const host = document.getElementById('kb');
  const held = new Map(); /* key element id -> {tone, k, oct} */
  let keyEls = [];
  function draw() {
    host.innerHTML = '';
    keyEls = [];
    const octs = HI - LO, nW = octs * 7 + 1, width = nW * W + 2;
    const manuals = INST === 'arciorgano' ? [{ y: 22, lower: false }, { y: 22 + 150 + 26, lower: true }] : [{ y: 4, lower: true, one: true }];
    const MH = INST === 'arciorgano' ? 150 : 190, height = manuals.at(-1).y + MH + 6;
    const s = svg('svg', { class: 'kbd', width, height, viewBox: `0 0 ${width} ${height}`, role: 'group', 'aria-label': t(INST === 'arciorgano' ? 'Arciorgano keyboards' : 'Clavemusicum keyboard') });
    manuals.forEach(m => {
      if (!m.one) s.append(Object.assign(svg('text', { x: 2, y: m.y - 7, class: 'man' }), { textContent: t(m.lower ? 'Lower manual: orders 1–3, 19 keys to the octave' : 'Upper manual: orders 4–6, 17 keys to the octave') }));
      const whites = [], blacks = [];
      for (let o = LO; o <= HI; o++) NAT.forEach(([l], i) => {
        const xi = (o - LO) * 7 + i;
        if (xi >= nW) return;
        const kWhite = m.one || m.lower ? KC.find(k => k.id === l) : KC.find(k => k.ord === 4 && k.l === l);
        whites.push(keyRect(kWhite, o, xi * W + 1, m.y, W, MH, m.one || m.lower ? 'nat' : 'nat up'));
        if (xi === nW - 1) return;
        /* the short keys in the gap above this natural */
        const gapKeys = KC.filter(k => k.gap === l && (m.one ? k.ord <= 5 && k.ord !== 1 : m.lower ? (k.ord === 2 || k.ord === 3) : (k.ord === 5 || k.ord === 6)));
        if (!gapKeys.length) return;
        if (m.one) {
          /* Clavemusicum: up to four rows of short keys, front (low) to back (high), in the order 2, 3, 4, 5 */
          const rows = gapKeys.sort((a, b) => ordRank(a) - ordRank(b));
          const bw = W * .66, rh = 26, x0 = (xi + 1) * W + 1 - bw / 2;
          rows.forEach((k, r) => blacks.push(keyRect(k, o, x0, m.y + (rows.length - 1 - r) * rh, bw, rh - 1, 'o' + k.ord)));
        } else {
          /* arciorgano: split keys, front half and back half (or a single short key between E–F and B–C) */
          const bw = W * .6, x0 = (xi + 1) * W + 1 - bw / 2, bh = MH * .6;
          const sorted = gapKeys.sort((a, b) => (m.lower ? ordRank(a) - ordRank(b) : a.ord - b.ord));
          if (sorted.length === 1) blacks.push(keyRect(sorted[0], o, x0 + bw * .12, m.y, bw * .76, bh * .55, 'o' + sorted[0].ord));
          else { blacks.push(keyRect(sorted[1], o, x0, m.y, bw, bh / 2 - 1, 'o' + sorted[1].ord)); blacks.push(keyRect(sorted[0], o, x0, m.y + bh / 2, bw, bh / 2, 'o' + sorted[0].ord)); }
        }
      });
      whites.forEach(e => s.append(e)); blacks.forEach(e => s.append(e));
    });
    host.append(s);
    label();
  }
  /* front row first: the usual black key, then the other, the dotted natural, the dotted flat */
  const ordRank = k => (k.ord === 3 && (k.l === 'E' || k.l === 'B') ? 2.5 : k.ord);
  function keyRect(k, oct, x, y, w, hh, cls) {
    const g = svg('g', {});
    const r = svg('rect', { x, y, width: w, height: hh, rx: cls.startsWith('nat') ? 3 : 2, class: 'key ' + cls, 'data-k': k.id, 'data-o': oct, tabindex: -1 });
    const tx = svg('text', { x: x + w / 2, y: y + hh - (cls.startsWith('nat') ? 20 : hh > 30 ? 16 : 8), class: cls.startsWith('nat') || cls === 'o4' ? 'dk' : 'lt' });
    const tc = svg('text', { x: x + w / 2, y: y + hh - (cls.startsWith('nat') ? 8 : 3), class: 'c ' + (cls.startsWith('nat') || cls === 'o4' ? 'dk' : 'lt') });
    if (hh < 30) tc.setAttribute('display', 'none');
    g.append(r, tx, tc);
    keyEls.push({ r, tx, tc, k, oct, small: hh < 30 });
    return g;
  }
  function label() {
    keyEls.forEach(({ tx, tc, k, oct, small }) => {
      const c = rawCents(k);
      if (S.show === 'name') dotted(tx, k, small && name(k).length > 3 ? name(k).replace('′', '') : name(k));
      else dotted(tx, { dot: false }, S.show === 'none' ? '' : S.show === 'cents' ? Math.round(c) : k.s);
      tc.textContent = S.show === 'name' && !small ? Math.round(c) : '';
      if (S.show === 'cents' || S.show === 'step') tx.setAttribute('font-size', '9');
    });
  }

  /* playing */
  function down(el, id) {
    const k = KC.find(x => x.id === el.dataset.k), oct = +el.dataset.o, key = k.id + '@' + oct;
    if (held.has(key)) { if (S.latch) { up(key); } return key; }
    const n = tone(hz(cents(k, oct)), { timbre: S.timbre, vol: .12 });
    held.set(key, { n, k, oct, el });
    el.classList.add('on');
    analyse();
    return key;
  }
  function up(key) {
    const x = held.get(key); if (!x) return;
    x.n.off(); x.el.classList.remove('on'); held.delete(key); analyse();
  }
  const pointers = new Map();
  host.addEventListener('pointerdown', e => {
    const el = e.target.closest('.key'); if (!el) return;
    e.preventDefault();
    const key = down(el);
    if (!S.latch) { pointers.set(e.pointerId, key); host.setPointerCapture && host.setPointerCapture(e.pointerId); }
    if (editing) select(el);
  });
  const release = e => { const k = pointers.get(e.pointerId); if (k) { up(k); pointers.delete(e.pointerId); } };
  host.addEventListener('pointerup', release); host.addEventListener('pointercancel', release);
  host.addEventListener('pointermove', e => {
    /* slide across the keys like a glissando */
    if (!pointers.has(e.pointerId)) return;
    const el = document.elementFromPoint(e.clientX, e.clientY); const key = el && el.closest && el.closest('.key');
    if (!key || !host.contains(key)) return;
    const id = key.dataset.k + '@' + key.dataset.o;
    if (id !== pointers.get(e.pointerId)) { up(pointers.get(e.pointerId)); pointers.set(e.pointerId, down(key)); }
  });
  function releaseAll() { [...held.keys()].forEach(up); pointers.clear(); }

  /* ---------- what you hear: the intervals of the keys held down ---------- */
  const out = document.getElementById('ivl');
  const IV = [[0, 'unison'], [1, 'fifth'], [-1, 'fourth'], [4, 'major third'], [-4, 'minor sixth'], [-3, 'minor third'], [3, 'major sixth'], [2, 'whole tone'], [-2, 'minor seventh'], [5, 'major seventh'], [-5, 'diatonic semitone'], [7, 'chromatic semitone'], [-7, 'diminished octave'], [6, 'augmented fourth'], [-6, 'diminished fifth'], [-12, 'enharmonic diesis'], [12, 'enharmonic diesis (downwards)'], [-8, 'augmented second ↔ minor third'], [8, 'augmented fifth'], [-10, 'diminished seventh'], [10, 'augmented sixth'], [11, 'augmented third']];
  function ivName(d) { const x = IV.find(([v]) => v === d); return x ? t(x[1]) : t('{n} fifths', { n: d > 0 ? '+' + d : d }); }
  function analyse() {
    const hs = [...held.values()].map(x => ({ ...x, c: cents(x.k, x.oct) })).sort((a, b) => a.c - b.c);
    viz(hs);
    if (!hs.length) { out.innerHTML = '<span class="note">' + t('Hold one or more keys (tick “latch” to build a chord with the mouse). The intervals and their distance from pure ratios appear here.') + '</span>'; return; }
    const lo = hs[0];
    const parts = [h('div', null, h('b', null, hs.map(x => name(x.k) + x.oct).join(' – ')), ' · ', hs.map(x => fmtC(x.c - (x.oct - 4) * 1200, 1) + ' c').join(', '))];
    const chips = [];
    for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
      if (hs.length > 3 && i !== 0 && j !== i + 1) continue; /* in a big chord: against the bass, and neighbours */
      const a = hs[i], b = hs[j], d = b.c - a.c, r = nearestRatio(d), f1 = hz(a.c), f2 = hz(b.c);
      const bt = r.a / r.b <= 4 && r.a * r.b < 200 ? beats(f1, f2, r.a, r.b) : null;
      const good = Math.abs(r.dev) < 2, simple = r.a * r.b <= 40;
      chips.push(h('span', { class: 'chip' + (simple ? good ? ' good' : Math.abs(r.dev) > 8 ? ' bad' : '' : '') },
        name(a.k) + '–' + name(b.k) + ': ' + fmtC(d, 1) + ' c ≈ ' + r.a + ':' + r.b + ' ' + fmt(r.dev, 1) + (bt != null && bt > .05 ? ' · ' + bt.toFixed(1) + ' ' + t('beats/s') : '') + (b.k.p - a.k.p !== 0 || a.k.comma || b.k.comma ? ' · ' + ivName(b.k.p - a.k.p) : '')));
    }
    parts.push(h('div', null, chips));
    out.replaceChildren(...parts);
  }

  /* ---------- the octave as a line: every key, the 31 equal steps, and what is sounding ---------- */
  const vz = document.getElementById('line');
  function viz(hs = []) {
    if (!vz) return;
    const Wd = 1000, Hh = 88, x = c => 20 + (c / 1200) * (Wd - 40);
    const s = svg('svg', { viewBox: `0 0 ${Wd} ${Hh}`, width: '100%', role: 'img', 'aria-label': t('The keys within one octave') });
    for (let i = 0; i <= 31; i++) s.append(svg('line', { x1: x(i * 1200 / 31), x2: x(i * 1200 / 31), y1: 30, y2: 58, stroke: 'currentColor', 'stroke-opacity': .18 }));
    for (let i = 0; i <= 12; i++) s.append(svg('line', { x1: x(i * 100), x2: x(i * 100), y1: 58, y2: 66, stroke: 'currentColor', 'stroke-opacity': .5 }));
    s.append(svg('line', { x1: x(0), x2: x(1200), y1: 44, y2: 44, stroke: 'currentColor', 'stroke-opacity': .4 }));
    const COL = { 1: '#fffdf9', 2: '#1c1a17', 3: '#4a3a28', 4: '#e6d3b0', 5: '#7e2a32', 6: '#3d5a8a' };
    const on = new Set(hs.map(x => x.k.id));
    KC.forEach((k, i) => {
      const c = ((rawCents(k) % 1200) + 1200) % 1200, y = k.ord === 1 ? 44 : k.ord <= 3 ? 36 : 52;
      s.append(svg('circle', { cx: x(c), cy: y + (k.ord === 6 ? 8 : 0), r: on.has(k.id) ? 7.5 : 5, fill: on.has(k.id) ? 'var(--accent)' : COL[k.ord], stroke: '#1c1a17', 'stroke-width': 1 }));
      if (k.ord === 1 || on.has(k.id)) { const tt = svg('text', { x: x(c), y: k.ord <= 3 ? 22 : 82, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor', 'font-weight': 600 }); s.append(tt); tt._k = k; }
    });
    vz.replaceChildren(s);
    s.querySelectorAll('text').forEach(tt => tt._k && dotted(tt, tt._k, name(tt._k)));
  }

  /* ---------- the table of all keys, with fine adjustment ---------- */
  let editing = false, selected = null;
  const tbl = document.getElementById('keys');
  function table() {
    const rows = [...KC].sort((a, b) => rawCents(a) - rawCents(b) || a.ord - b.ord);
    tbl.replaceChildren(h('table', null,
      h('thead', null, h('tr', null, ...['Key', 'Order', 'Fifths from C', 'Cents above C', 'From 31 equal', 'Your adjustment (c)'].map(x => h('th', null, t(x))))),
      h('tbody', null, rows.map(k => {
        const c = rawCents(k), inp = h('input', { type: 'number', step: '0.1', min: -60, max: 60, value: (S.adj[k.id] || 0).toFixed(1), 'aria-label': name(k), style: 'width:5.2rem', 'data-k': k.id });
        inp.addEventListener('change', () => { const v = parseFloat(inp.value) || 0; if (v) S.adj[k.id] = v; else delete S.adj[k.id]; save(); refresh(); });
        return h('tr', { class: selected === k.id ? 'cur' : null },
          h('th', null, name(k)), h('td', null, k.ord), h('td', null, k.comma ? (k.p > 0 ? '+' : '') + k.p + ' +' : (k.p > 0 ? '+' : '') + k.p),
          h('td', null, fmtC(c, 1)), h('td', null, fmt(c - k.s * 1200 / 31, 1)), h('td', null, inp));
      }))));
  }
  function select(el) { selected = el.dataset.k; table(); const inp = tbl.querySelector('input[data-k="' + CSS.escape(selected) + '"]'); if (inp) inp.focus(); }

  /* ---------- the controls ---------- */
  const ctl = document.getElementById('ctl');
  function controls() {
    const sysSel = h('select', { id: 'sys' }, SYS.map(([v, l]) => h('option', { value: v, selected: S.sys === v }, t(l))));
    sysSel.addEventListener('change', () => { S.sys = sysSel.value; save(); refresh(); });
    const fr = h('input', { type: 'range', min: 0, max: .36, step: .0025, value: S.f, id: 'frac' });
    const fo = h('output', null, fracName(S.f));
    fr.addEventListener('input', () => { S.f = +fr.value; fo.textContent = fracName(S.f); save(); refresh(false); });
    const pres = h('div', { class: 'pg' }, [[0, '0 (Pythagorean)'], [1 / 6, '⅙'], [1 / 5, '⅕'], [2 / 7, '²⁄₇'], [1 / 4, '¼'], [1 / 3, '⅓']].map(([v, l]) =>
      h('button', { type: 'button', class: 'btn ghost', style: 'padding:.3rem .55rem;font-size:.8rem', onclick: () => { S.f = v; fr.value = v; fo.textContent = fracName(v); save(); refresh(false); } }, l.includes('Pyth') ? '0 · ' + t('Pythagorean') : l)));
    const a4 = h('input', { type: 'number', min: 380, max: 520, step: 1, value: S.a4, style: 'width:5.5rem' });
    a4.addEventListener('change', () => { S.a4 = Math.min(520, Math.max(380, +a4.value || 440)); save(); refresh(false); });
    const tim = h('select', null, [['harpsichord', 'Harpsichord'], ['organ', 'Organ (principal)'], ['regal', 'Organ (regal)'], ['flute', 'Flute'], ['voice', 'Voice']].map(([v, l]) => h('option', { value: v, selected: S.timbre === v }, t(l))));
    tim.addEventListener('change', () => { S.timbre = tim.value; save(); });
    const sh = h('select', null, [['name', 'names and cents'], ['cents', 'cents only'], ['step', 'steps of 31'], ['none', 'nothing']].map(([v, l]) => h('option', { value: v, selected: S.show === v }, t(l))));
    sh.addEventListener('change', () => { S.show = sh.value; save(); label(); });
    const latch = h('input', { type: 'checkbox', checked: S.latch });
    latch.addEventListener('change', () => { S.latch = latch.checked; save(); if (!S.latch) releaseAll(); });
    const edit = h('input', { type: 'checkbox', checked: editing });
    edit.addEventListener('change', () => { editing = edit.checked; document.getElementById('keysbox').open = editing || document.getElementById('keysbox').open; });
    const fracBox = h('label', { class: 'fld', style: 'flex:1 1 260px' }, h('span', null, t('Fifths tempered by (of a syntonic comma)')), h('div', { class: 'row', style: 'align-items:center;gap:10px' }, fr, fo), pres);
    fracBox.hidden = S.sys === 'edo31';
    sysSel.addEventListener('change', () => { fracBox.hidden = S.sys === 'edo31'; });
    ctl.replaceChildren(
      h('div', { class: 'row' },
        h('label', { class: 'fld', style: 'flex:1 1 280px' }, h('span', null, t('Tuning')), sysSel), fracBox),
      h('div', { class: 'row', style: 'margin-top:12px' },
        h('label', { class: 'fld' }, h('span', null, t('Pitch of a′ (Hz)')), a4),
        h('label', { class: 'fld' }, h('span', null, t('Sound')), tim),
        h('label', { class: 'fld' }, h('span', null, t('Show on the keys')), sh),
        h('label', { class: 'chk' }, latch, t('latch (keys stay down until clicked again)')),
        h('label', { class: 'chk' }, edit, t('adjust: a click on a key opens it in the table')),
        h('button', { type: 'button', class: 'btn ghost', onclick: () => { releaseAll(); stopAll(); } }, t('All notes off'))));
  }
  function fracName(f) {
    const known = [[0, '0'], [1 / 6, '⅙'], [1 / 5, '⅕'], [2 / 9, '²⁄₉'], [2 / 7, '²⁄₇'], [1 / 4, '¼'], [1 / 3, '⅓'], [3 / 11, '³⁄₁₁']];
    const k = known.find(([v]) => Math.abs(v - f) < .0013);
    return (k ? k[1] : f.toFixed(3)) + ' · ' + t('fifth') + ' ' + fifth().toFixed(2) + ' c · ' + t('major third') + ' ' + (4 * fifth() - 2400).toFixed(2) + ' c';
  }
  function refresh(rebuild = true) {
    label(); table();
    /* sounding keys follow the new tuning at once */
    held.forEach(x => x.n.set(hz(cents(x.k, x.oct)), .02));
    analyse(); summary();
    if (rebuild) controls();
  }

  /* a line on what the present tuning does */
  function summary() {
    const el = document.getElementById('sum'); if (!el) return;
    const f = fifth(), M3 = 4 * f - 2400, di = 1200 - 3 * M3, wolf = 18 * 1200 - 30 * f;
    let txt;
    if (S.sys === 'edo31') txt = t('Every step is 38.71 c; fifth 696.77 c, major third 387.10 c (0.79 c wide), harmonic seventh 967.74 c. This is what Huygens (1691) found extended quarter-comma meantone to be, almost exactly.');
    else if (S.sys === 'edo19') txt = t('The lower manual has 19 equal steps of 63.16 c (fifth 694.74 c, minor third 315.79 c, nearly pure): the keyboard Salinas wished for. The upper manual keeps extended meantone.');
    else txt = t('Fifth {f} c, major third {m} c ({d} from pure), diesis {di} c; the 31st fifth, from B♯ round to Ġ♭, is {w} c away from the others.', { f: f.toFixed(2), m: M3.toFixed(2), d: fmt(M3 - C.THIRD, 2), di: di.toFixed(2), w: fmt(wolf - f, 2) }) + (S.sys === 'second' ? ' ' + t('Upper keys sound a quarter comma above the lower keys in the same place, so a lower note and the upper key a fifth above it make a pure fifth.') : '');
    el.textContent = txt;
  }

  /* ---------- examples ---------- */
  const K = id => KC.find(k => k.id === id);
  function seq(list, step = .55, chord = false) {
    stopAll(); releaseAll();
    const c0 = window.LAB.ac().currentTime + .08;
    list.forEach((it, i) => {
      const notes = Array.isArray(it[0]) ? it : [it];
      notes.forEach(([id, oct]) => tone(hz(cents(K(id), oct)), { at: c0 + i * step, dur: chord ? step * .95 : step * .92, timbre: S.timbre, vol: .11 }));
    });
  }
  const EX = {
    tone5: () => seq([['C', 4], ['C.', 4], ['C#', 4], ['Db', 4], ['Db.', 4], ['D', 4]], .7),
    diat: () => seq([['E', 4], ['F', 4], ['G', 4], ['A', 4], ['G', 4], ['F', 4], ['E', 4]], .6),
    chrom: () => seq([['E', 4], ['F', 4], ['F#', 4], ['A', 4], ['F#', 4], ['F', 4], ['E', 4]], .6),
    enh: () => seq([['E', 4], ['E.', 4], ['F', 4], ['A', 4], ['F', 4], ['E.', 4], ['E', 4]], .6),
    triads: () => {
      const roots = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'], third = { C: 'E', G: 'B', D: 'F#', A: 'C#', E: 'G#', B: 'D#', 'F#': 'A#', 'C#': 'E#' }, fifthOf = { C: 'G', G: 'D', D: 'A', A: 'E', E: 'B', B: 'F#', 'F#': 'C#', 'C#': 'G#' };
      const o = r => (['C', 'D', 'C#'].includes(r) ? 4 : 3);
      seq(roots.map(r => { const ro = o(r), b = NAT.find(n => n[0] === r[0])[2] + (r.length > 1 ? 2 : 0); const tOct = ro + ((NAT.find(n => n[0] === third[r][0])[2] + (third[r].length > 1 ? 2 : 0)) < b ? 1 : 0); const fOct = ro + ((NAT.find(n => n[0] === fifthOf[r][0])[2] + (fifthOf[r].length > 1 ? 2 : 0)) < b ? 1 : 0); return [[r, ro], [third[r], tOct], [fifthOf[r], fOct]]; }), 1.1, true);
    },
    gsab: () => seq([[['E', 4], ['G#', 4]], [['E', 4], ['Ab', 4]], [['E', 4], ['G#', 4], ['B', 4]], [['E', 4], ['Ab', 4], ['B', 4]]], 1.4, true),
    across: () => seq([[['C', 4], ['E', 4], ['G', 4]], [['C', 4], ['E', 4], ["G'", 4]]], 2, true),
    commaF: () => seq([[['G', 3], ['D', 4]], [['G', 3], ["D'", 4]], [['C', 4], ['G', 4]], [['C', 4], ["G'", 4]]], 1.6, true),
    second: () => { const prev = S.sys; S.sys = 'second'; seq([[['C', 4], ['E', 4], ['G', 4]], [['C', 4], ['E', 4], ['G.', 4]], [['F', 3], ['A', 3], ['C', 4]], [['F', 3], ['A', 3], ['C.', 4]]], 1.8, true); S.sys = prev; },
    diesisM: () => seq([[['C', 4], ['E', 4], ['G#', 4]], [['C', 4], ['E', 4], ['Ab', 4]], [['B#', 3], ['E', 4], ['G#', 4]]], 1.8, true),
  };
  document.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => EX[b.dataset.ex]()));

  /* keys of the computer keyboard: a – ; play the naturals of the middle octave, the row above the black keys */
  window.addEventListener('keydown', e => { if (e.key === 'Escape') { releaseAll(); stopAll(); } });

  function init() { controls(); draw(); table(); analyse(); summary(); }
  window.LAB.onLang(() => { controls(); label(); table(); analyse(); summary(); const s = host.querySelector('svg'); if (s) draw(); });
  init();
})();
