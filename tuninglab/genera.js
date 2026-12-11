/* Tuning Lab — Room VII: Greek genera and tetrachords.
   A tetrachord is three steps filling a pure fourth (4:3). The genera below are those of Ptolemy, Harmonics II.14
   (with Archytas, Eratosthenes and Didymus) and of Aristoxenus, Elementa harmonica (in twelfths of a tone). */
(function () {
  'use strict';
  const { t, h, svg, tone, stopAll, lg, onLang } = window.LAB;
  const $ = s => document.querySelector(s);
  const FOURTH = lg(4 / 3);
  const RT = s => { const [a, b] = s.split('/').map(Number); return a / b; };

  const GEN = [
    { who: 'Archytas', g: 'enh', name: 'Enharmonic', r: ['28/27', '36/35', '5/4'] },
    { who: 'Archytas', g: 'chr', name: 'Chromatic', r: ['28/27', '243/224', '32/27'] },
    { who: 'Archytas', g: 'dia', name: 'Diatonic', r: ['28/27', '8/7', '9/8'] },
    { who: 'Aristoxenus', g: 'enh', name: 'Enharmonic', p: [3, 3, 24] },
    { who: 'Aristoxenus', g: 'chr', name: 'Soft chromatic', p: [4, 4, 22] },
    { who: 'Aristoxenus', g: 'chr', name: 'Hemiolic chromatic', p: [4.5, 4.5, 21] },
    { who: 'Aristoxenus', g: 'chr', name: 'Tonic chromatic', p: [6, 6, 18] },
    { who: 'Aristoxenus', g: 'dia', name: 'Soft diatonic', p: [6, 9, 15] },
    { who: 'Aristoxenus', g: 'dia', name: 'Tense diatonic', p: [6, 12, 12] },
    { who: 'Eratosthenes', g: 'enh', name: 'Enharmonic', r: ['40/39', '39/38', '19/15'] },
    { who: 'Eratosthenes', g: 'chr', name: 'Chromatic', r: ['20/19', '19/18', '6/5'] },
    { who: 'Eratosthenes', g: 'dia', name: 'Diatonic', r: ['256/243', '9/8', '9/8'] },
    { who: 'Didymus', g: 'enh', name: 'Enharmonic', r: ['32/31', '31/30', '5/4'] },
    { who: 'Didymus', g: 'chr', name: 'Chromatic', r: ['16/15', '25/24', '6/5'] },
    { who: 'Didymus', g: 'dia', name: 'Diatonic', r: ['16/15', '10/9', '9/8'] },
    { who: 'Ptolemy', g: 'enh', name: 'Enharmonic', r: ['46/45', '24/23', '5/4'] },
    { who: 'Ptolemy', g: 'chr', name: 'Soft chromatic', r: ['28/27', '15/14', '6/5'] },
    { who: 'Ptolemy', g: 'chr', name: 'Tense chromatic', r: ['22/21', '12/11', '7/6'] },
    { who: 'Ptolemy', g: 'dia', name: 'Soft diatonic', r: ['21/20', '10/9', '8/7'] },
    { who: 'Ptolemy', g: 'dia', name: 'Tonic diatonic', r: ['28/27', '8/7', '9/8'] },
    { who: 'Ptolemy', g: 'dia', name: 'Ditonic diatonic', r: ['256/243', '9/8', '9/8'] },
    { who: 'Ptolemy', g: 'dia', name: 'Tense diatonic', r: ['16/15', '9/8', '10/9'] },
    { who: 'Ptolemy', g: 'dia', name: 'Even diatonic', r: ['12/11', '11/10', '10/9'] },
  ];
  const WHEN = { Archytas: 'c. 400 BC', Aristoxenus: 'c. 330 BC', Eratosthenes: '3rd c. BC', Didymus: '1st c.', Ptolemy: 'c. 150' };
  const GNAME = { enh: 'enharmonic', chr: 'chromatic', dia: 'diatonic' };
  GEN.forEach(g => { g.c = g.r ? g.r.map(x => lg(RT(x))) : g.p.map(x => x / 30 * FOURTH); });

  /* the current division: three step sizes in cents, and where it came from */
  const S = { c: GEN[21].c.slice(), src: GEN[21] };
  const tim = () => $('#tim').value, spd = () => +$('#spd').value;
  const vol = () => (tim() === 'regal' ? .09 : tim() === 'harpsichord' ? .16 : .13);
  const HYP = 165; /* hypate meson, E: the mese is then A = 220 Hz */

  /* the simplest fraction within 1 cent (for "this step is about 15:14") */
  function frac(c) {
    const x = Math.pow(2, c / 1200);
    for (let b = 1; b <= 64; b++) { const a = Math.round(x * b); if (a > b && Math.abs(lg(a / b) - c) < 1) return a + ':' + b; }
    return null;
  }
  const gname = g => t(GNAME[g]);
  function classify(c) { /* by the height of the lichanos above the hypate, after Aristoxenus' ranges */
    const l = c[0] + c[1];
    return l < 7 / 30 * FOURTH ? 'enh' : l < 14 / 30 * FOURTH ? 'chr' : 'dia';
  }
  const label = g => t(g.who) + ', ' + (window.LAB.lang === 'de' ? t(g.name) : t(g.name).toLowerCase());

  /* ---------- sound ---------- */
  let timers = [];
  function stop() { stopAll(); timers.forEach(clearTimeout); timers = []; hiSys(-1); }
  function seq(freqs, onNote) {
    stop();
    const c = window.LAB.ac(), d = spd(); let at = c.currentTime + .05;
    freqs.forEach((f, i) => {
      if (f == null) { at += d; return; }
      tone(f, { at, dur: d * .95, timbre: tim(), vol: vol() });
      if (onNote) timers.push(setTimeout(() => onNote(i), (at - c.currentTime) * 1000));
      at += d;
    });
    if (onNote) timers.push(setTimeout(() => onNote(-1), (at - c.currentTime) * 1000));
  }
  const tetra = (base, c) => [base, base * Math.pow(2, c[0] / 1200), base * Math.pow(2, (c[0] + c[1]) / 1200), base * 4 / 3];

  /* ================= 1. the tetrachord ================= */
  /* on a narrow screen the picture gets a narrower coordinate space, so that its labels stay legible */
  let W = 1000, X0 = 70, X1 = 930;
  const Y = 92;
  const X = cents => X0 + (X1 - X0) * cents / FOURTH;
  let drag = null, hold = null;
  function drawTc() {
    const pos = [0, S.c[0], S.c[0] + S.c[1], FOURTH];
    W = ($('#tc').clientWidth || 1000) < 640 ? 560 : 1000; X0 = W < 1000 ? 40 : 70; X1 = W - X0;
    const s = svg('svg', { viewBox: `0 0 ${W} 190`, role: 'group', 'aria-label': t('The tetrachord') });
    /* the regions of the genera, after Aristoxenus: where the lichanos may stand */
    [['enh', 0, 7], ['chr', 7, 14], ['dia', 14, 18]].forEach(([g, a, b], i) => {
      const xa = X(a / 30 * FOURTH), xb = X(b / 30 * FOURTH);
      s.append(svg('rect', { x: xa, y: Y + 26, width: xb - xa, height: 10, fill: i === 1 ? 'var(--blue)' : i === 0 ? 'var(--accent)' : 'var(--ok)', 'fill-opacity': .28, rx: 3 }));
      const tx = svg('text', { x: (xa + xb) / 2, y: Y + 52, 'text-anchor': 'middle', 'font-size': W < 1000 ? 10.5 : 13, fill: 'var(--muted)' }); tx.textContent = W < 1000 ? gname(g) : t('lichanos') + ': ' + gname(g); s.append(tx);
    });
    s.append(svg('line', { x1: X0, x2: X1, y1: Y, y2: Y, stroke: 'var(--line-strong)', 'stroke-width': 2 }));
    const names = ['hypate', 'parhypate', 'lichanos', 'mese'];
    for (let i = 0; i < 3; i++) { /* the steps, with their size */
      const xa = X(pos[i]), xb = X(pos[i + 1]), mid = (xa + xb) / 2, c = pos[i + 1] - pos[i];
      s.append(svg('path', { d: `M${xa + 3} ${Y - 30}Q${mid} ${Y - 46} ${xb - 3} ${Y - 30}`, fill: 'none', stroke: 'var(--muted)' }));
      const a = svg('text', { x: mid, y: Y - 52, 'text-anchor': 'middle', 'font-size': 15, fill: 'var(--fg)', 'font-weight': 600 }); a.textContent = c.toFixed(1) + ' c'; s.append(a);
      const fr = (S.src && S.src.r) ? S.src.r[i].replace('/', ':') : frac(c);
      if (fr && c > 30) { const b = svg('text', { x: mid, y: Y - 70, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--muted)' }); b.textContent = fr; s.append(b); }
    }
    pos.forEach((p, i) => {
      const mov = i === 1 || i === 2, x = X(p);
      const g = svg('g', mov ? { tabindex: 0, role: 'slider', 'aria-label': names[i], 'aria-valuenow': p.toFixed(1), style: 'cursor:ew-resize' } : {});
      if (mov) g.append(svg('rect', { x: x - 18, y: Y - 26, width: 36, height: 52, fill: 'transparent' }));
      g.append(svg('circle', { cx: x, cy: Y, r: mov ? 10 : 8, fill: mov ? 'var(--accent)' : 'var(--fg)' }));
      const n = svg('text', { x, y: Y + 22, 'text-anchor': 'middle', 'font-size': 14, 'font-style': 'italic', fill: 'var(--fg)' }); n.textContent = names[i];
      if (i === 1 && pos[2] - pos[1] < 60) n.setAttribute('y', Y + 76);
      if (i === 2 && pos[2] - pos[1] < 60) n.setAttribute('y', Y + 92);
      g.append(n);
      if (mov) {
        g.addEventListener('pointerdown', e => { drag = i; startHold(i); e.preventDefault(); });
        g.addEventListener('keydown', e => {
          const d = e.shiftKey ? .5 : 5; if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault();
          move(i, pos[i] + (e.key === 'ArrowLeft' ? -d : d)); drawTc(); $('#tc').querySelectorAll('g[tabindex]')[i - 1].focus();
        });
      }
      s.append(g);
    });
    $('#tc').replaceChildren(s);
    info();
  }
  /* dragging: the picture is redrawn on every move, so the pointer is followed on the window */
  window.addEventListener('pointermove', e => {
    if (drag == null) return;
    const sv = $('#tc svg'), r = sv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W;
    move(drag, (x - X0) / (X1 - X0) * FOURTH); drawTc();
  });
  const endDrag = () => { if (drag == null) return; drag = null; stopHold(); };
  window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
  function move(i, p) {
    const pos = [0, S.c[0], S.c[0] + S.c[1], FOURTH];
    pos[i] = Math.max(i === 1 ? 5 : pos[1] + 5, Math.min(i === 1 ? pos[2] - 5 : FOURTH - 5, p));
    S.c = [pos[1], pos[2] - pos[1], FOURTH - pos[2]]; S.src = null;
    if (hold) hold.n.set(HYP * Math.pow(2, pos[drag != null ? drag : i] / 1200));
    sysDraw(); markTable();
  }
  function startHold(i) {
    stop();
    const pos = [0, S.c[0], S.c[0] + S.c[1]];
    hold = { d: tone(HYP, { timbre: tim() === 'harpsichord' ? 'strings' : tim(), vol: vol() * .8 }), n: tone(HYP * Math.pow(2, pos[i] / 1200), { timbre: tim() === 'harpsichord' ? 'strings' : tim(), vol: vol() }) };
  }
  function stopHold() { if (hold) { hold.d.off(); hold.n.off(); hold = null; } }
  function info() {
    const g = classify(S.c), lich = S.c[0] + S.c[1], pyk = S.c[0] + S.c[1] < S.c[2];
    $('#tcName').textContent = S.src ? label(S.src) + ' (' + t(WHEN[S.src.who]) + ')' : t('Your own division');
    $('#tcOut').innerHTML = t('Lichanos {c} c above the hypate', { c: '<b>' + lich.toFixed(1) + '</b>' }) + ' · ' +
      (pyk ? t('the two lower steps together are smaller than the upper one: a pyknon') : t('no pyknon')) + ' · ' +
      t('genus: {g}', { g: '<b>' + gname(g) + '</b>' });
  }
  function presets() {
    const box = $('#tcPre'); box.replaceChildren(h('span', { class: 'pl', text: t('Load') }));
    [['Enharmonic', 15], ['Chromatic', 13], ['Diatonic', 21]].forEach(([n, k]) =>
      box.append(h('button', { type: 'button', class: 'btn', text: t(n) + ' (' + t(GEN[k].who) + ')', onclick: () => select(k, true) })));
  }
  function select(k, play) { S.c = GEN[k].c.slice(); S.src = GEN[k]; drawTc(); sysDraw(); markTable(); if (play) seq(tetra(HYP, S.c).reverse()); }
  $('#tcDown').onclick = () => seq(tetra(HYP, S.c).reverse());
  $('#tcUp').onclick = () => seq(tetra(HYP, S.c));
  $('#tcBoth').onclick = () => { const a = tetra(HYP, S.c); seq([...a.slice().reverse(), null, ...a]); };

  /* ================= 2. the table ================= */
  function table() {
    const tb = $('#genT');
    tb.replaceChildren(h('thead', null, h('tr', null,
      h('th', { style: 'text-align:left', text: t('Theorist') }), h('th', { style: 'text-align:left', text: t('Division') }),
      h('th', { text: t('lowest step') }), h('th', { text: t('middle step') }), h('th', { text: t('upper step') }), h('th', { text: t('lichanos') }), h('th', { text: '' }))));
    const body = h('tbody');
    let last = null;
    GEN.forEach((g, k) => {
      const cell = i => h('td', null, g.c[i].toFixed(1), h('br'), h('span', { class: 'note', text: g.r ? g.r[i].replace('/', ':') : g.p[i] + ' ' + t('parts') }));
      const tr = h('tr', { 'data-k': k, onclick: () => select(k, true) },
        h('th', null, g.who === last ? '' : t(g.who), g.who === last ? null : h('br'), g.who === last ? null : h('span', { class: 'note', text: t(WHEN[g.who]) })),
        h('td', { class: 'g', text: t(g.name) }), cell(0), cell(1), cell(2), h('td', { text: (g.c[0] + g.c[1]).toFixed(1) }),
        h('td', null, h('button', { type: 'button', class: 'btn ghost', 'aria-label': t('Play') + ': ' + label(g), text: '▶', onclick: e => { e.stopPropagation(); select(k, true); } })));
      last = g.who; body.append(tr);
    });
    tb.append(body); markTable();
  }
  function markTable() { document.querySelectorAll('#genT tbody tr').forEach(tr => tr.classList.toggle('sel', S.src === GEN[+tr.dataset.k])); }

  /* ================= 3. the systems ================= */
  const GPS = ['proslambanomenos', 'hypate hypaton', 'parhypate hypaton', 'lichanos hypaton', 'hypate meson', 'parhypate meson', 'lichanos meson', 'mese',
    'paramese', 'trite diezeugmenon', 'paranete diezeugmenon', 'nete diezeugmenon', 'trite hyperbolaion', 'paranete hyperbolaion', 'nete hyperbolaion'];
  const LPS = GPS.slice(0, 8).concat(['trite synemmenon', 'paranete synemmenon', 'nete synemmenon']);
  const DIA = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'aa'], DIAL = DIA.slice(0, 8).concat(['b♭', 'c', 'd']);
  let SYS = 'gps';
  /* the notes of the system in cents above the proslambanomenos (A = 110 Hz) */
  function sysCents() {
    const T = lg(9 / 8), tc = b => [b, b + S.c[0], b + S.c[0] + S.c[1]];
    const hyp = tc(T), mes = tc(T + FOURTH), M = T + 2 * FOURTH;
    if (SYS === 'lps') return [0, ...hyp, ...mes, M, M + S.c[0], M + S.c[0] + S.c[1], M + FOURTH];
    const die = tc(M + T), hyb = tc(M + T + FOURTH);
    return [0, ...hyp, ...mes, M, ...die, ...hyb, 2400];
  }
  const sysNames = () => (SYS === 'lps' ? LPS : GPS);
  const hz = c => 110 * Math.pow(2, c / 1200);
  function sysDraw() {
    const cs = sysCents(), nm = sysNames(), dia = classify(S.c) === 'dia' && Math.abs(S.c[2] - lg(9 / 8)) < 40;
    /* vertical: the proslambanomenos at the bottom, the highest note at the top; bands on the left, note names on the right */
    const SW = 520, AX = 150, K = .36, top = SYS === 'lps' ? 1700 : 2400, PAD = 28, H = Math.round(2 * PAD + K * top), y = c => PAD + K * (top - c);
    const s = svg('svg', { viewBox: `0 0 ${SW} ${H}`, role: 'group', 'aria-label': t('The Greater Perfect System') });
    /* brackets for the tetrachords */
    const tets = SYS === 'lps' ? [[1, 4, 'hypaton'], [4, 7, 'meson'], [7, 10, 'synemmenon']] : [[1, 4, 'hypaton'], [4, 7, 'meson'], [8, 11, 'diezeugmenon'], [11, 14, 'hyperbolaion']];
    tets.forEach(([a, b, n], i) => {
      const ya = y(cs[b]), yb = y(cs[a]), bx = AX - 64, bw = 40, cy = (ya + yb) / 2, cx = bx + bw / 2 + 5;
      s.append(svg('rect', { x: bx, y: ya, width: bw, height: yb - ya, rx: 4, fill: i % 2 ? 'var(--blue)' : 'var(--accent)', 'fill-opacity': .16 }));
      const tx = svg('text', { x: cx, y: cy, 'text-anchor': 'middle', 'font-size': 14, 'font-style': 'italic', fill: 'var(--fg)', transform: `rotate(-90 ${cx} ${cy})` }); tx.textContent = n; s.append(tx);
    });
    s.append(svg('line', { x1: AX, x2: AX, y1: y(0), y2: y(top), stroke: 'var(--line-strong)', 'stroke-width': 2 }));
    cs.forEach((c, i) => {
      const fixed = SYS === 'lps' ? [0, 1, 4, 7, 10].includes(i) : [0, 1, 4, 7, 8, 11, 14].includes(i), yc = y(c);
      const g = svg('g', { 'data-i': i, style: 'cursor:pointer', role: 'button', tabindex: 0, 'aria-label': nm[i] });
      g.append(svg('rect', { x: AX - 9, y: yc - 9, width: SW - AX + 9, height: 18, fill: 'transparent' }));
      g.append(svg('circle', { cx: AX, cy: yc, r: fixed ? 7 : 5.5, fill: fixed ? 'var(--fg)' : 'var(--accent)' }));
      const tx = svg('text', { x: AX + 16, y: yc + 4.5, 'font-size': 13, fill: 'var(--fg)' });
      tx.textContent = (dia ? (SYS === 'lps' ? DIAL : DIA)[i] + ' · ' : '') + nm[i]; g.append(tx);
      const play = () => { stop(); tone(hz(c), { dur: 1.3, timbre: tim(), vol: vol() }); hiSys(i); timers.push(setTimeout(() => hiSys(-1), 900)); $('#sysOut').textContent = nm[i] + ' · ' + c.toFixed(1) + ' c · ' + hz(c).toFixed(2) + ' Hz'; };
      g.addEventListener('click', play); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
      s.append(g);
    });
    $('#sys').replaceChildren(s);
  }
  function hiSys(i) { document.querySelectorAll('#sys g[data-i] circle').forEach((c, k) => c.setAttribute('stroke', k === i ? 'var(--accent)' : 'none') || c.setAttribute('stroke-width', 6)); }
  document.querySelectorAll('[data-sys]').forEach(b => b.onclick = () => {
    SYS = b.dataset.sys; document.querySelectorAll('[data-sys]').forEach(x => x.setAttribute('aria-pressed', x === b)); sysDraw();
    $('#species').closest('.panel').querySelectorAll('#species button').forEach(x => x.disabled = SYS === 'lps');
  });
  const sysPlay = (rev) => { const cs = sysCents(); const ix = cs.map((_, i) => i); if (rev) ix.reverse(); seq(ix.map(i => hz(cs[i])), k => hiSys(k < 0 ? -1 : ix[k])); };
  $('#sysUp').onclick = () => sysPlay(false);
  $('#sysDown').onclick = () => sysPlay(true);
  const SPECIES = [['Mixolydian', 1], ['Lydian', 2], ['Phrygian', 3], ['Dorian', 4], ['Hypolydian', 5], ['Hypophrygian', 6], ['Hypodorian', 7]];
  function species() {
    const box = $('#species'); box.replaceChildren();
    SPECIES.forEach(([n, a]) => box.append(h('button', { type: 'button', class: 'btn', disabled: SYS === 'lps', text: t(n) + ' (' + DIA[a] + '–' + DIA[a + 7] + ')', onclick: () => {
      if (SYS !== 'gps') return; const cs = sysCents(), ix = [...Array(8)].map((_, k) => a + k);
      seq([...ix, null, ...ix.slice().reverse()].map(i => i == null ? null : hz(cs[i])), k => { const all = [...ix, null, ...ix.slice().reverse()]; hiSys(k < 0 ? -1 : all[k] == null ? -1 : all[k]); });
      $('#sysOut').textContent = t(n) + ': ' + sysNames()[a] + ' – ' + sysNames()[a + 7];
    } })));
  }

  /* ================= 4. which genus? ================= */
  const Q = { k: null, ok: 0, n: 0, done: false };
  function qPlay() { if (Q.k == null) return; const a = tetra(HYP, GEN[Q.k].c); seq([...a.slice().reverse(), null, ...a]); }
  function qButtons() {
    const box = $('#qBtns'); box.replaceChildren();
    ['enh', 'chr', 'dia'].forEach(g => box.append(h('button', { type: 'button', class: 'btn', 'data-g': g, text: gname(g), onclick: () => qAnswer(g) })));
    $('#qScore').textContent = Q.n ? t('{a} of {b} right', { a: Q.ok, b: Q.n }) : '';
  }
  function qAnswer(g) {
    if (Q.k == null) { $('#qFb').textContent = t('Press “New tetrachord” first.'); return; }
    if (Q.done) return;
    const G = GEN[Q.k]; Q.done = true; Q.n++; if (G.g === g) Q.ok++;
    $('#qFb').innerHTML = (G.g === g ? '<span class="pure">' + t('Right.') + '</span> ' : '<span class="warn">' + t('Not quite.') + '</span> ') +
      t('It was {x}: steps of {s} cents.', { x: '<b>' + label(G) + '</b>', s: G.c.map(c => c.toFixed(0)).join(' + ') });
    qButtons();
  }
  $('#qNew').onclick = () => { let k; do { k = Math.floor(Math.random() * GEN.length); } while (k === Q.k); Q.k = k; Q.done = false; $('#qFb').textContent = ''; qPlay(); };
  $('#qAgain').onclick = qPlay;

  document.addEventListener('keydown', e => { if (e.key === 'Escape') { stop(); stopHold(); } });
  function all() { drawTc(); presets(); table(); sysDraw(); species(); qButtons(); }
  onLang(all);
  all();
  let rw = 0; window.addEventListener('resize', () => { const w = $('#tc').clientWidth < 640; if (w !== rw) { rw = w; drawTc(); } });
})();
