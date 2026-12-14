/* Tuning Lab — Monochord, beats and commas: the small numbers behind every tuning, to hear and to try. */
(function () {
  'use strict';
  const { t, h, svg, tone, stopAll, ac, C, lg, nearestRatio, beats, fmt, fmtC } = window.LAB;
  const $ = s => document.querySelector(s);

  /* ================= 1. the monochord ================= */
  const MC = { ratio: 2 / 3, f0: 130.81, hold: null };
  const mono = $('#mono');
  function frac(x) { /* the simplest fraction within half a cent */
    let best = null;
    for (let b = 1; b <= 300; b++) { const a = Math.round(x * b); if (!a) continue; const err = Math.abs(lg(x) - lg(a / b)); if (err < .5) { best = [a, b]; break; } }
    return best;
  }
  function drawMono() {
    const W = 1000, H = 150, L0 = 40, L1 = 960, y = 70;
    const bx = L0 + (L1 - L0) * MC.ratio;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', style: 'touch-action:none;cursor:ew-resize', role: 'slider', 'aria-label': t('Bridge of the monochord'), 'aria-valuenow': MC.ratio.toFixed(4), tabindex: 0 });
    s.append(svg('rect', { x: 20, y: y + 14, width: 960, height: 44, rx: 6, fill: 'var(--soft)', stroke: 'var(--line-strong)' }));
    /* marks of the simple divisions */
    [[1 / 2, '1:2'], [2 / 3, '2:3'], [3 / 4, '3:4'], [4 / 5, '4:5'], [5 / 6, '5:6'], [8 / 9, '8:9'], [3 / 5, '3:5'], [5 / 8, '5:8']].forEach(([r, l]) => {
      const x = L0 + (L1 - L0) * r; s.append(svg('line', { x1: x, x2: x, y1: y + 14, y2: y + 26, stroke: 'var(--muted)' }));
      const tt = svg('text', { x, y: y + 40, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--muted)' }); tt.textContent = l; s.append(tt);
    });
    s.append(svg('line', { x1: L0, x2: bx, y1: y, y2: y, stroke: 'var(--accent)', 'stroke-width': 3 }));
    s.append(svg('line', { x1: bx, x2: L1, y1: y, y2: y, stroke: 'var(--fg)', 'stroke-width': 2, 'stroke-opacity': .5 }));
    s.append(svg('path', { d: `M${L0 - 8} ${y + 14} L${L0} ${y - 4} L${L0 + 8} ${y + 14}Z`, fill: 'var(--fg)' }));
    s.append(svg('path', { d: `M${L1 - 8} ${y + 14} L${L1} ${y - 4} L${L1 + 8} ${y + 14}Z`, fill: 'var(--fg)' }));
    s.append(svg('path', { d: `M${bx - 12} ${y + 14} L${bx} ${y - 6} L${bx + 12} ${y + 14}Z`, fill: 'var(--accent)' }));
    const lab = svg('text', { x: bx, y: y - 16, 'text-anchor': 'middle', 'font-size': 15, fill: 'var(--fg)' });
    const fr = MC.exact && Math.abs(MC.exact[1] / MC.exact[0] - MC.ratio) < 1e-12 && Number.isInteger(MC.exact[0]) && Number.isInteger(MC.exact[1]) ? [MC.exact[1], MC.exact[0]] : frac(MC.ratio); lab.textContent = fr ? fr[0] + ':' + fr[1] : MC.ratio.toFixed(4); s.append(lab);
    mono.replaceChildren(s); drawZoom();
    const c = -lg(MC.ratio), r = nearestRatio(c);
    $('#monoOut').innerHTML = t('The red part sounds {c} c above the whole string', { c: '<b>' + c.toFixed(2) + '</b>' }) + (fr ? ' (' + t('lengths') + ' ' + fr[0] + ':' + fr[1] + ', ' + t('frequencies') + ' ' + fr[1] + ':' + fr[0] + ')' : '') + ' · ≈ ' + r.a + ':' + r.b + ' ' + fmt(r.dev, 2) + ' c · ' + MC.f0.toFixed(2) + ' Hz → ' + (MC.f0 / MC.ratio).toFixed(2) + ' Hz';
    let dragging = false;
    const setX = e => { const rc = s.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width * W; MC.ratio = Math.max(.25, Math.min(.995, (x - L0) / (L1 - L0))); };
    s.addEventListener('pointerdown', e => { dragging = true; s.setPointerCapture(e.pointerId); setX(e); start(); update(); });
    s.addEventListener('pointermove', e => { if (!dragging) return; setX(e); update(); });
    const end = () => { if (!dragging) return; dragging = false; snap(); stopHold(); drawMono(); };
    s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end);
    s.addEventListener('keydown', e => { const d = e.shiftKey ? .0005 : .005; if (e.key === 'ArrowLeft') { MC.ratio = Math.max(.25, MC.ratio - d); drawMono(); } if (e.key === 'ArrowRight') { MC.ratio = Math.min(.995, MC.ratio + d); drawMono(); } });
    function update() { const nb = L0 + (L1 - L0) * MC.ratio; s.querySelector('path:last-of-type').setAttribute('d', `M${nb - 12} ${y + 14} L${nb} ${y - 6} L${nb + 12} ${y + 14}Z`); s.querySelectorAll('line')[s.querySelectorAll('line').length - 2].setAttribute('x2', nb); s.querySelectorAll('line')[s.querySelectorAll('line').length - 1].setAttribute('x1', nb); const f = frac(MC.ratio); lab.setAttribute('x', nb); lab.textContent = f ? f[0] + ':' + f[1] : MC.ratio.toFixed(3); if (MC.hold) MC.hold[1].set(MC.f0 / MC.ratio); drawZoom(); }
  }
  /* the magnifier: a zoomed view of the string around the bridge, drawn in real pixels so the
     labels stay legible on a phone. Dragging it moves the bridge by the finger's distance divided by
     the zoom, so the bridge can be set to a fraction of a cent; pinch, the wheel or the buttons zoom. */
  const ZM = { el: $('#monoZoom'), drag: null, pts: new Map(), pinch: null };
  MC.zoom = 16; try { const z = +localStorage.getItem('monoZoom'); if (z >= 2 && z <= 4096) MC.zoom = z; } catch (e) {}
  const ZOOMS = [4, 16, 64, 256, 1024];
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  function zoomBtns() {
    $('#monoZoomBtns').replaceChildren(...ZOOMS.map(z => h('button', { type: 'button', class: 'btn ghost', 'aria-pressed': String(Math.abs(Math.log2(MC.zoom / z)) < .5), style: 'padding:.2rem .5rem;font-size:.8rem', onclick: () => setZoom(z) }, '×' + z)));
  }
  function setZoom(z) { MC.zoom = Math.max(2, Math.min(4096, z)); try { localStorage.setItem('monoZoom', MC.zoom); } catch (e) {} zoomBtns(); drawZoom(); }
  function drawZoom() {
    const box = ZM.el; if (!box) return;
    const W = Math.max(280, Math.round(box.clientWidth || 1000)), H = 112, cx = W / 2, y = 60;
    const k = .92 * W * MC.zoom;                          /* pixels per unit of string length */
    const X = r => cx + (r - MC.ratio) * k;
    const rL = Math.max(.001, MC.ratio - cx / k), rR = Math.min(.9999, MC.ratio + cx / k);
    const cents = r => -1200 * Math.log2(r);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', height: H, style: 'display:block;cursor:ew-resize;touch-action:none', role: 'slider', 'aria-label': t('Magnified string around the bridge'), 'aria-valuenow': cents(MC.ratio).toFixed(2), tabindex: 0 });
    s.append(svg('rect', { x: .5, y: .5, width: W - 1, height: H - 1, rx: 6, fill: 'var(--soft)', stroke: 'var(--line-strong)' }));
    /* the cent scale above the string */
    const cw = cents(rL) - cents(rR), steps = [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200];
    const st = steps.find(v => cw / v <= Math.max(6, W / 70)) || 200, dec = st < .1 ? 2 : st < 1 ? 1 : 0;
    for (let c = Math.ceil(cents(rR) / st) * st; c <= cents(rL) + 1e-9; c += st) {
      const x = X(Math.pow(2, -c / 1200));
      s.append(svg('line', { x1: x, x2: x, y1: 18, y2: 26, stroke: 'var(--muted)' }));
      const tx = svg('text', { x, y: 14, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted)' }); tx.textContent = (+c.toFixed(dec)).toFixed(dec) + ' c'; s.append(tx);
    }
    /* the ratios below the string: the more zoom, the more complex ratios appear */
    const N = Math.min(600, Math.round(12 + 10 * Math.sqrt(MC.zoom))), marks = [];
    for (let a = 2; a <= N; a++) for (let b = Math.max(1, Math.ceil(a * rL)); b <= Math.min(a - 1, Math.floor(a * rR)); b++) if (gcd(a, b) === 1) marks.push([a * b, b, a]);
    marks.sort((p, q) => p[0] - q[0]);
    const taken = [];
    marks.slice(0, 400).forEach(([cx2, b, a], i) => {
      const x = X(b / a), simple = Math.max(0, 1 - Math.log2(cx2) / Math.log2(N * N));
      s.append(svg('line', { x1: x, x2: x, y1: y + 6, y2: y + 10 + 22 * simple, stroke: 'var(--fg)', 'stroke-opacity': .25 + .6 * simple }));
      if (taken.every(u => Math.abs(u - x) > 46) && x > 18 && x < W - 18) { taken.push(x); const tx = svg('text', { x, y: y + 44, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--fg)', 'fill-opacity': .45 + .55 * simple }); tx.textContent = b + ':' + a; s.append(tx); }
    });
    /* the string and the bridge, always in the middle */
    s.append(svg('line', { x1: Math.max(0, X(0)), x2: cx, y1: y, y2: y, stroke: 'var(--accent)', 'stroke-width': 3 }));
    s.append(svg('line', { x1: cx, x2: Math.min(W, X(1)), y1: y, y2: y, stroke: 'var(--fg)', 'stroke-width': 2, 'stroke-opacity': .5 }));
    s.append(svg('line', { x1: cx, x2: cx, y1: 28, y2: H - 4, stroke: 'var(--accent)', 'stroke-width': 1, 'stroke-dasharray': '2 3' }));
    s.append(svg('path', { d: `M${cx - 9} ${y + 12} L${cx} ${y - 6} L${cx + 9} ${y + 12}Z`, fill: 'var(--accent)' }));
    const f = frac(MC.ratio), lb = svg('text', { x: cx + 8, y: y - 10, 'font-size': 13, 'font-weight': 600, fill: 'var(--fg)' });
    lb.textContent = cents(MC.ratio).toFixed(2) + ' c' + (f ? ' · ' + f[0] + ':' + f[1] : ''); s.append(lb);
    box.replaceChildren(s);
  }
  ZM.el.addEventListener('pointerdown', e => {
    ZM.el.setPointerCapture(e.pointerId); ZM.pts.set(e.pointerId, e.clientX);
    if (ZM.pts.size === 2) { const v = [...ZM.pts.values()]; ZM.pinch = { d: Math.abs(v[0] - v[1]) || 1, z: MC.zoom }; ZM.drag = null; stopHold(); return; }
    ZM.drag = { x: e.clientX, r: MC.ratio }; MC.exact = null; start();
  });
  ZM.el.addEventListener('pointermove', e => {
    if (!ZM.pts.has(e.pointerId)) return; ZM.pts.set(e.pointerId, e.clientX);
    if (ZM.pinch && ZM.pts.size === 2) { const v = [...ZM.pts.values()]; setZoom(ZM.pinch.z * (Math.abs(v[0] - v[1]) || 1) / ZM.pinch.d); return; }
    if (!ZM.drag) return;
    const w = ZM.el.getBoundingClientRect().width || 1;
    MC.ratio = Math.max(.25, Math.min(.995, ZM.drag.r + (e.clientX - ZM.drag.x) / (.92 * w * MC.zoom)));
    if (MC.hold) MC.hold[1].set(MC.f0 / MC.ratio);
    drawMono();
  });
  const zEnd = e => { ZM.pts.delete(e.pointerId); if (ZM.pts.size < 2) ZM.pinch = null; if (!ZM.pts.size && ZM.drag) { ZM.drag = null; stopHold(); drawMono(); } };
  ZM.el.addEventListener('pointerup', zEnd); ZM.el.addEventListener('pointercancel', zEnd);
  ZM.el.addEventListener('wheel', e => { e.preventDefault(); if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { const w = ZM.el.getBoundingClientRect().width || 1; MC.ratio = Math.max(.25, Math.min(.995, MC.ratio + (e.deltaX || e.deltaY) / (.92 * w * MC.zoom))); MC.exact = null; drawMono(); } else setZoom(MC.zoom * Math.exp(-e.deltaY * .0025)); }, { passive: false });
  ZM.el.addEventListener('keydown', e => {
    const w = ZM.el.getBoundingClientRect().width || 1, d = (e.shiftKey ? .1 : 1) / (.92 * w * MC.zoom);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); MC.ratio = Math.max(.25, Math.min(.995, MC.ratio + (e.key === 'ArrowLeft' ? -d : d))); MC.exact = null; drawMono(); ZM.el.querySelector('svg').focus(); }
    if (e.key === '+' || e.key === '=') setZoom(MC.zoom * 2); if (e.key === '-') setZoom(MC.zoom / 2);
  });
  let zRs = 0; window.addEventListener('resize', () => { cancelAnimationFrame(zRs); zRs = requestAnimationFrame(drawZoom); });
  zoomBtns();

  /* the bridge snaps to a simple ratio when it is let go within 3 cents of one */
  function snap() { if (!$('#snap').checked) return; const c = -lg(MC.ratio), r = nearestRatio(c); if (Math.abs(r.dev) < 3 && r.a * r.b <= 72) MC.ratio = r.b / r.a; }
  function start() { stopHold(); if (!$('#monoDrone').checked) return; MC.hold = [tone(MC.f0, { timbre: 'strings', vol: .12 }), tone(MC.f0 / MC.ratio, { timbre: 'strings', vol: .12 })]; }
  function stopHold() { if (MC.hold) { MC.hold.forEach(n => n.off()); MC.hold = null; } }
  function monoPlay() { stopAll(); const c = ac().currentTime + .05; tone(MC.f0, { at: c, dur: .9, timbre: 'strings' }); tone(MC.f0 / MC.ratio, { at: c + 1, dur: .9, timbre: 'strings' }); tone(MC.f0, { at: c + 2.1, dur: 2.2, timbre: 'strings', vol: .1 }); tone(MC.f0 / MC.ratio, { at: c + 2.1, dur: 2.2, timbre: 'strings', vol: .1 }); }
  /* the open string: chosen as a note (equal temperament, a′ = 440 Hz) or set freely in hertz */
  const NN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const etHz = m => 440 * Math.pow(2, (m - 69) / 12);            /* MIDI number → Hz */
  const noteName = m => NN[m % 12] + (Math.floor(m / 12) - 1);
  function monoOpen() {
    const sel = $('#monoF'), cur = sel.value;
    sel.replaceChildren(h('option', { value: '' }, t('other (Hz)')));
    for (let m = 31; m <= 72; m++) sel.append(h('option', { value: m }, noteName(m)));
    sel.value = cur; showF0();
  }
  function showF0() {
    const m = 69 + 12 * Math.log2(MC.f0 / 440), r = Math.round(m), dev = (m - r) * 100;
    $('#monoF').value = Math.abs(dev) < .05 && r >= 31 && r <= 72 ? r : '';
    if (document.activeElement !== $('#monoHz')) $('#monoHz').value = MC.f0.toFixed(2);
    $('#monoFOut').textContent = '≈ ' + noteName(r) + ' ' + fmt(dev, 1) + ' c (a′ = 440 Hz)';
  }
  function setF0(f) {
    MC.f0 = Math.max(30, Math.min(1000, f)); showF0(); drawMono();
    if (MC.hold) { MC.hold[0].set(MC.f0); MC.hold[1].set(MC.f0 / MC.ratio); }
  }
  const MONO_PRE = [['2:1', 1 / 2, 'diapason'], ['3:2', 2 / 3, 'diapente'], ['4:3', 3 / 4, 'diatessaron'], ['9:8', 8 / 9, 'tonus'], ['256:243', 243 / 256, 'limma'], ['2187:2048', 2048 / 2187, 'apotome'], ['81:64', 64 / 81, 'ditonus'], ['5:4', 4 / 5, 'pure major third'], ['6:5', 5 / 6, 'pure minor third'], ['5:3', 3 / 5, 'major sixth'], ['10:9', 9 / 10, 'minor whole tone'], ['16:15', 15 / 16, 'diatonic semitone'], ['7:4', 4 / 7, 'harmonic seventh']];
  function monoPresets() {
    $('#monoPre').replaceChildren(...MONO_PRE.map(([l, r, n]) => h('button', { type: 'button', class: 'btn ghost', style: 'padding:.3rem .6rem;font-size:.84rem', title: t(n), onclick: () => { MC.ratio = r; drawMono(); monoPlay(); } }, l + ' ', h('i', { style: 'font-family:var(--serif)' }, t(n)))));
  }

  /* a ratio typed by hand: 5:4, 5/4, 4:5 (either order), 1.25 */
  function typedRatio() {
    const raw = $('#monoRat').value.trim().replace(/\s+/g, ''), out = $('#monoRatOut');
    let m = raw.match(/^(\d+(?:[.,]\d+)?)[:/](\d+(?:[.,]\d+)?)$/), r = null;
    if (m) { const a = +m[1].replace(',', '.'), b = +m[2].replace(',', '.'); if (a > 0 && b > 0) r = Math.max(a, b) / Math.min(a, b); }
    else if (/^\d+(?:[.,]\d+)?$/.test(raw)) { const x = +raw.replace(',', '.'); if (x > 0) r = x >= 1 ? x : 1 / x; }
    if (!r) { out.textContent = t('Type a ratio such as 5:4 or 81/80.'); out.className = 'note warn'; return; }
    if (r > 4 || r < 1 / .995) { out.textContent = t('The monochord shows ratios from 1.005 (about 9 cents) up to 4:1 (two octaves).'); out.className = 'note warn'; return; }
    out.textContent = ''; out.className = 'note';
    MC.ratio = 1 / r; MC.exact = m ? [Math.max(+m[1].replace(',', '.'), +m[2].replace(',', '.')), Math.min(+m[1].replace(',', '.'), +m[2].replace(',', '.'))] : null; drawMono(); monoPlay();
  }
  $('#monoRatGo').onclick = typedRatio;
  $('#monoRat').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); typedRatio(); } });

  /* ================= 2. beats ================= */
  const IVS = [['5th', 'fifth', 3, 2], ['4th', 'fourth', 4, 3], ['M3', 'major third', 5, 4], ['m3', 'minor third', 6, 5], ['M6', 'major sixth', 5, 3], ['m6', 'minor sixth', 8, 5], ['8ve', 'octave', 2, 1], ['h7', 'harmonic seventh', 7, 4]];
  const B = { iv: 0, det: 0, f1: 220, hold: null, raf: 0 };
  /* the sizes of each interval in the common tunings, as a deviation from pure */
  const SIZES = { '5th': { et: 700, mean: C.FIFTH - C.SC / 4, pyth: C.FIFTH }, '4th': { et: 500, mean: 1200 - C.FIFTH + C.SC / 4, pyth: 1200 - C.FIFTH }, M3: { et: 400, mean: C.THIRD, pyth: lg(81 / 64) }, m3: { et: 300, mean: 3 * (C.FIFTH - C.SC / 4) - 1800, pyth: lg(32 / 27) }, M6: { et: 900, mean: 3 * (C.FIFTH - C.SC / 4) - 1200, pyth: lg(27 / 16) }, m6: { et: 800, mean: 2400 - 4 * (C.FIFTH - C.SC / 4), pyth: lg(128 / 81) }, '8ve': { et: 1200, mean: 1200, pyth: 1200 }, h7: { et: 1000, mean: 2400 - 2 * (C.FIFTH - C.SC / 4), pyth: lg(16 / 9) } };
  function beatUI() {
    $('#bIv').replaceChildren(...IVS.map(([k, n, a, b], i) => h('option', { value: i, selected: i === B.iv }, t(n) + ' ' + a + ':' + b)));
    beatInfo();
  }
  function cur() { const [k, n, a, b] = IVS[B.iv]; return { k, n, a, b, pure: lg(a / b), c: lg(a / b) + B.det }; }
  function beatInfo() {
    const x = cur(), f2 = B.f1 * Math.pow(2, x.c / 1200), br = beats(B.f1, f2, x.a, x.b);
    $('#bOut').innerHTML = t('{n}: {c} c, {d} c from pure', { n: t(x.n), c: '<b>' + x.c.toFixed(2) + '</b>', d: fmt(B.det, 2) }) + ' · ' + B.f1.toFixed(1) + ' Hz + ' + f2.toFixed(1) + ' Hz · ' +
      '<b>' + br.toFixed(2) + '</b> ' + t('beats per second') + ' (' + t('partial {a} of the lower note against partial {b} of the upper', { a: x.a, b: x.b }) + ')';
    $('#bDet').value = B.det; $('#bDetOut').textContent = fmt(B.det, 1) + ' c';
    const sz = SIZES[x.k];
    $('#bPre').replaceChildren(...[['pure', 'pure', 0], ['et', 'equal', sz.et - x.pure], ['mean', '¼-comma meantone', sz.mean - x.pure], ['pyth', 'Pythagorean', sz.pyth - x.pure]].map(([k, l, d]) =>
      h('button', { type: 'button', class: 'btn ghost', style: 'padding:.3rem .6rem;font-size:.84rem', 'aria-pressed': Math.abs(B.det - d) < .01, onclick: () => { B.det = Math.round(d * 100) / 100; beatInfo(); if (B.hold) B.hold[1].set(B.f1 * Math.pow(2, cur().c / 1200)); } }, t(l) + ' ' + fmt(d, 1))));
    if (B.hold) B.hold[1].set(B.f1 * Math.pow(2, x.c / 1200));
  }
  function beatToggle() {
    if (B.hold) { B.hold.forEach(n => n.off()); B.hold = null; $('#bPlay').textContent = t('Sound'); cancelAnimationFrame(B.raf); return; }
    const x = cur(), tim = $('#bTim').value;
    B.hold = [tone(B.f1, { timbre: tim, vol: .13 }), tone(B.f1 * Math.pow(2, x.c / 1200), { timbre: tim, vol: .13 })];
    $('#bPlay').textContent = t('Silence'); B.t0 = performance.now(); anim();
  }
  /* the loudness envelope of the beating, drawn as it sounds */
  function anim() {
    const cv = $('#bCv'), g = cv.getContext('2d'), W = cv.clientWidth, H = cv.clientHeight, dpr = devicePixelRatio || 1;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const x = cur(), f2 = B.f1 * Math.pow(2, x.c / 1200), br = beats(B.f1, f2, x.a, x.b), now = (performance.now() - B.t0) / 1000;
    g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent'); g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= W; i += 2) { const tt = now - (W - i) / W * 3; const a = .55 + .45 * Math.cos(2 * Math.PI * br * tt); const y = H / 2 - a * (H / 2 - 4) * Math.sin(i * .9); i ? g.lineTo(i, y) : g.moveTo(i, y); }
    g.stroke();
    if (B.hold) B.raf = requestAnimationFrame(anim);
  }

  /* ================= 3. tune it yourself ================= */
  const G = { n: 0, sum: 0, cur: null, hold: null };
  function newTask() {
    stopTask();
    const pool = $('#gLvl').value === '1' ? [0, 6, 1] : $('#gLvl').value === '2' ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 7];
    const i = pool[Math.floor(Math.random() * pool.length)], [k, n, a, b] = IVS[i];
    const off = (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 24);
    G.cur = { i, n, a, b, pure: lg(a / b), off, f1: 160 + Math.random() * 120 };
    $('#gSl').value = 0; $('#gTask').textContent = t('Tune the {n} ({a}:{b}) until it stops beating.', { n: t(n), a, b }); $('#gFb').textContent = '';
    playTask();
  }
  const taskCents = () => G.cur.pure + G.cur.off + +$('#gSl').value;
  function playTask() {
    if (!G.cur) return newTask();
    stopTask();
    G.hold = [tone(G.cur.f1, { timbre: 'organ', vol: .13 }), tone(G.cur.f1 * Math.pow(2, taskCents() / 1200), { timbre: 'organ', vol: .13 })];
  }
  function stopTask() { if (G.hold) { G.hold.forEach(n => n.off()); G.hold = null; } }
  function check() {
    if (!G.cur) return;
    const err = taskCents() - G.cur.pure; G.n++; G.sum += Math.abs(err);
    $('#gFb').innerHTML = (Math.abs(err) < 1 ? '<b class="pure">' + t('Excellent') + '</b>' : Math.abs(err) < 3 ? '<b class="pure">' + t('Good') + '</b>' : '<b class="warn">' + t('Not yet pure') + '</b>') + ' · ' +
      t('You are {e} c from pure (it started {o} c off).', { e: fmt(err, 2), o: fmt(G.cur.off, 1) }) + ' <span class="note">' + t('Average error after {n}: {a} c', { n: G.n, a: (G.sum / G.n).toFixed(2) }) + '</span>';
    stopTask();
    G.cur.done = true;
  }

  /* ================= 4. the commas, to hear ================= */
  const CM = [
    ['Pythagorean comma', '531441:524288', C.PC, 'twelve pure fifths against seven octaves: C and B♯', 0, C.PC],
    ['Syntonic comma', '81:80', C.SC, 'four pure fifths against a pure major third: E as 81:64 and as 5:4', 386.31, lg(81 / 64)],
    ['Lesser diesis', '128:125', C.DIESIS, 'three pure major thirds against an octave: G♯ and A♭ in meantone', 0, 0],
    ['Schisma', '32805:32768', C.SCHISMA, 'the difference between the two commas', 0, C.SCHISMA],
    ['Septimal comma', '64:63', C.SEPT, 'the minor seventh 16:9 against the harmonic seventh 7:4', lg(7 / 4), lg(16 / 9)],
    ['Enharmonic diesis of 31', '31 steps', 1200 / 31, 'one key of the Clavemusicum to the next', 0, 1200 / 31],
  ];
  /* (the diesis row: G♯ = 2 major thirds above C, A♭ = an octave minus a major third) */
  CM[2][4] = 2 * C.THIRD; CM[2][5] = 1200 - C.THIRD;
  function commaTable() {
    $('#commaT').replaceChildren(h('table', null, h('thead', null, h('tr', null, ...['Comma', 'Ratio', 'Cents', '', 'Listen'].map(x => h('th', null, x && t(x))))),
      h('tbody', null, CM.map(([n, r, c, d, a, b]) => h('tr', null, h('th', null, t(n)), h('td', null, r), h('td', null, c.toFixed(2)), h('td', { style: 'white-space:normal;text-align:left;color:var(--muted)' }, t(d)),
        h('td', null, h('button', { type: 'button', class: 'btn ghost', style: 'padding:.25rem .6rem', onclick: () => pair(a, b) }, '▶')))))));
  }
  function pair(a, b) {
    stopAll(); const c0 = ac().currentTime + .05, f = 261.63, F = x => f * Math.pow(2, x / 1200);
    tone(F(a), { at: c0, dur: 1, timbre: 'organ' }); tone(F(b), { at: c0 + 1.1, dur: 1, timbre: 'organ' });
    tone(F(a), { at: c0 + 2.3, dur: 2.6, timbre: 'organ', vol: .1 }); tone(F(b), { at: c0 + 2.3, dur: 2.6, timbre: 'organ', vol: .1 });
  }

  /* ================= 5. the line of meantones ================= */
  const MK = [[694.786, '⅓ comma'], [694.737, '19 equal'], [695.81, '²⁄₇ comma'], [696.0, '50 equal'], [696.578, '¼ comma'], [696.774, '31 equal'], [697.209, '43 equal'], [697.654, '⅕ comma'], [698.182, '55 equal'], [698.371, '⅙ comma'], [700, '12 equal'], [701.955, 'Pythagorean'], [701.887, '53 equal']];
  let FIF = 696.578;
  function contDraw() {
    const Wd = 1000, Hh = 92, lo = 693.5, hi = 702.5, X = f => 20 + (f - lo) / (hi - lo) * (Wd - 40);
    const s = svg('svg', { viewBox: `0 0 ${Wd} ${Hh}`, width: '100%', style: 'touch-action:none;cursor:ew-resize', role: 'slider', 'aria-label': t('Size of the fifth'), tabindex: 0 });
    s.append(svg('line', { x1: X(lo), x2: X(hi), y1: 50, y2: 50, stroke: 'currentColor', 'stroke-opacity': .5 }));
    MK.forEach(([f, l], i) => {
      const up = l.includes('equal'); s.append(svg('line', { x1: X(f), x2: X(f), y1: up ? 40 : 50, y2: up ? 50 : 60, stroke: 'currentColor' }));
      const tt = svg('text', { x: X(f), y: up ? 34 - (i % 2) * 12 : 74 + (i % 2) * 12, 'text-anchor': 'middle', 'font-size': 11, fill: 'currentColor' }); tt.textContent = t(l); s.append(tt);
    });
    s.append(svg('circle', { cx: X(FIF), cy: 50, r: 8, fill: 'var(--accent)' }));
    $('#cont').replaceChildren(s);
    let drag = false;
    const set = e => { const r = s.getBoundingClientRect(); FIF = lo + ((e.clientX - r.left) / r.width * Wd - 20) / (Wd - 40) * (hi - lo); FIF = Math.max(694, Math.min(702.2, FIF)); const near = MK.find(([f]) => Math.abs(f - FIF) < .08); if (near) FIF = near[0]; contInfo(); s.querySelector('circle').setAttribute('cx', X(FIF)); };
    s.addEventListener('pointerdown', e => { drag = true; s.setPointerCapture(e.pointerId); set(e); });
    s.addEventListener('pointermove', e => drag && set(e));
    s.addEventListener('pointerup', () => { drag = false; }); s.addEventListener('pointercancel', () => { drag = false; });
    s.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') FIF -= e.shiftKey ? .01 : .1; else if (e.key === 'ArrowRight') FIF += e.shiftKey ? .01 : .1; else return; FIF = Math.max(694, Math.min(702.2, FIF)); contInfo(); s.querySelector('circle').setAttribute('cx', X(FIF)); });
    contInfo();
  }
  function contInfo() {
    const f = FIF, dies = 8400 - 12 * f;
    const rows = [
      ['fifth', f, C.FIFTH], ['major third', 4 * f - 2400, C.THIRD], ['minor third', 2400 - 3 * f, C.MINOR],
      ['whole tone', 2 * f - 1200, lg(9 / 8)], ['diatonic semitone', 3600 - 5 * f, lg(16 / 15)], ['chromatic semitone', 7 * f - 4800, lg(25 / 24)], ['diesis (A♭ above G♯)', dies, C.DIESIS],
    ];
    $('#contT').replaceChildren(h('table', null, h('thead', null, h('tr', null, ...['', 'Cents', 'Pure', 'Difference'].map(x => h('th', null, x && t(x))))),
      h('tbody', null, rows.map(([n, v, p]) => h('tr', null, h('th', null, t(n)), h('td', null, v.toFixed(2)), h('td', null, p.toFixed(2)), h('td', { class: Math.abs(v - p) < .05 ? 'pure' : '' }, fmt(v - p, 2)))))));
    $('#contOut').textContent = t('Fifth {f} c.', { f: f.toFixed(3) }) + ' ' + (dies > .05 ? t('G♯ lies {d} c below A♭.', { d: dies.toFixed(1) }) : dies < -.05 ? t('G♯ lies {d} c above A♭.', { d: (-dies).toFixed(1) }) : t('G♯ and A♭ coincide.'));
  }
  function contPlay(kind) {
    stopAll(); const c0 = ac().currentTime + .05, f = FIF, base = 261.63 * Math.pow(2, -1);
    const P = p => base * Math.pow(2, ((((p * f) % 1200) + 1200) % 1200) / 1200); /* chain position → in the octave above c */
    const at = (p, o) => P(p) * Math.pow(2, o);
    if (kind === 'cad') {
      const ch = [[[0, 0], [4, 0], [1, 0], [0, 1]], [[-1, 0], [3, 0], [0, 1], [-1, 1]], [[1, 0], [5, 0], [2, 1], [1, 1]], [[0, 0], [4, 0], [1, 0], [0, 1]]];
      ch.forEach((chord, i) => chord.forEach(([p, o]) => tone(at(p, o), { at: c0 + i * 1.3, dur: 1.25, timbre: 'organ', vol: .1 })));
    } else if (kind === 'chrom') {
      [0, 7, 2, -3, 4, -1, 6, 1, 8, 3, -2, 5, 0].forEach((p, i) => tone(at(p, i === 12 ? 1 : 0), { at: c0 + i * .32, dur: .3, timbre: 'organ', vol: .12 }));
    } else if (kind === 'gsab') {
      [[[0, 0], [4, 0], [8, 0]], [[0, 0], [4, 0], [-4, 1]]].forEach((chord, i) => chord.forEach(([p, o]) => tone(at(p, o), { at: c0 + i * 1.8, dur: 1.7, timbre: 'organ', vol: .1 })));
    }
  }

  /* ================= wiring ================= */
  function init() {
    drawMono(); monoPresets();
    $('#monoPlay').addEventListener('click', monoPlay);
    monoOpen();
    $('#monoF').addEventListener('change', e => { if (e.target.value !== '') setF0(etHz(+e.target.value)); });
    $('#monoHz').addEventListener('change', e => setF0(+e.target.value || MC.f0));
    $('#monoDn').addEventListener('click', () => setF0(MC.f0 * Math.pow(2, -10 / 1200)));
    $('#monoUp').addEventListener('click', () => setF0(MC.f0 * Math.pow(2, 10 / 1200)));
    beatUI();
    $('#bIv').addEventListener('change', e => { B.iv = +e.target.value; B.det = 0; beatInfo(); });
    $('#bDet').addEventListener('input', e => { B.det = +e.target.value; beatInfo(); });
    $('#bLow').addEventListener('change', e => { B.f1 = +e.target.value; if (B.hold) { B.hold[0].set(B.f1); } beatInfo(); });
    $('#bPlay').addEventListener('click', beatToggle);
    $('#gNew').addEventListener('click', newTask); $('#gAgain').addEventListener('click', playTask); $('#gCheck').addEventListener('click', check);
    $('#gSl').addEventListener('input', () => { if (G.hold && G.cur) G.hold[1].set(G.cur.f1 * Math.pow(2, taskCents() / 1200)); });
    commaTable(); contDraw();
    document.querySelectorAll('[data-cont]').forEach(b => b.addEventListener('click', () => contPlay(b.dataset.cont)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { stopAll(); stopHold(); stopTask(); if (B.hold) beatToggle(); } });
  }
  window.LAB.onLang(() => { monoOpen(); drawMono(); monoPresets(); beatUI(); commaTable(); contDraw(); if (G.cur && !G.cur.done) $('#gTask').textContent = t('Tune the {n} ({a}:{b}) until it stops beating.', { n: t(G.cur.n), a: G.cur.a, b: G.cur.b }); $('#bPlay').textContent = t(B.hold ? 'Silence' : 'Sound'); });
  init();
})();
