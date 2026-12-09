/* Room XI — Solmization room.
   A shell with several games, which register themselves in E.solmi.games (this file: the die; room-solmi-games.js:
   mutation, which hexachord, syllables from the sound, the Guidonian hand; room-solmi-sing.js: solmize the melody).
   Game "Permutations with the die": a random pitch sounds (100-700 Hz, evenly by musical pitch). A die with the syllables of
   the scale on its faces says which syllable that pitch is: a cube for the hexachord (ut re mi fa sol la), a seven-sided
   prism for the heptachord (do re mi fa sol la si). Then the syllables appear in a random order and the singer sings them one
   after the other: the other notes are found from the given one by the steps of the scale. "Hear the answer" plays them,
   with their frequencies. */
'use strict';
(function () {
  const h = E.h, T = E.t, N = E.notation;
  const MODES = {
    hex: { syl: ['ut', 're', 'mi', 'fa', 'sol', 'la'], semis: [0, 2, 4, 5, 7, 9],
           pyth: [1, 9 / 8, 81 / 64, 4 / 3, 3 / 2, 27 / 16], pure: [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3] },
    hep: { syl: ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'], semis: [0, 2, 4, 5, 7, 9, 11],
           pyth: [1, 9 / 8, 81 / 64, 4 / 3, 3 / 2, 27 / 16, 243 / 128], pure: [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8] }
  };
  /* the cube: opposite faces add up to seven (ut–la, re–sol, mi–fa); [rotateX, rotateY] that brings each face to the front */
  const FACE = ['front', 'right', 'top', 'bottom', 'left', 'back'];
  const TURN = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]];
  /* the heptagonal prism: seven rectangular faces round the horizontal axis, a heptagon at each end */
  const PW = 96, PH = 54, PA = PH / (2 * Math.tan(Math.PI / 7)), PR = PH / (2 * Math.sin(Math.PI / 7)), PREST = -16;
  const UP = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];   // spelled with sharps
  const cfg = Object.assign({ lo: 100, hi: 700, tun: 'equal', gap: .9, mode: 'hex', game: 'die' }, E.load('cfg.solmi', {}));
  if (!MODES[cfg.mode]) cfg.mode = 'hex';
  const save = () => E.save('cfg.solmi', cfg);
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num = (x, d) => x.toLocaleString(E.lang, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });

  /* ---------- shared by all the games ---------- */
  const S = E.solmi = { games: [], cfg, save, MODES, cur: null };
  /* the seven hexachords of the gamut, from G3 up (the ones that fit the treble clef): the letter of ut is C (natural), G (hard, with B♮) or F (soft, with B♭) */
  S.TYPES = { natural: { L: 0, name: 'C' }, hard: { L: 4, name: 'G' }, soft: { L: 3, name: 'F' } };
  S.HEX = [[53, 'soft'], [55, 'hard'], [60, 'natural'], [65, 'soft'], [67, 'hard'], [72, 'natural']].map(([b, t]) => ({ b, t, L: S.TYPES[t].L }));
  S.HEP = [[60, 0], [62, 1], [65, 3], [67, 4], [55, 4]].map(([b, L]) => ({ b, t: 'major', L }));
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  /* a degree of a scale built on base (a MIDI note whose letter index is L): its MIDI note, its place on the staff and its accidental */
  S.spell = (sc, i, semis) => {
    const dia = (Math.floor(sc.b / 12) - 1) * 7 + sc.L + i, midi = sc.b + semis[i];
    const a = midi - ((Math.floor(dia / 7) + 1) * 12 + NAT[dia % 7]);
    return { midi, dia, acc: a > 0 ? 'sharp' : a < 0 ? 'flat' : null, i };
  };
  S.notes = (sc, semis) => semis.map((_, i) => S.spell(sc, i, semis));
  /* the same for any MIDI note that belongs to some hexachord: spelled with B♭ only */
  S.spellMidi = m => {
    const pc = ((m % 12) + 12) % 12, oct = Math.floor(m / 12) - 1;
    const L = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6, 10: 6 }[pc];
    return { midi: m, dia: oct * 7 + L, acc: pc === 10 ? 'flat' : null };
  };
  S.melodyWalk = (n, lo, hi, start, steps) => {
    const out = [start === undefined ? lo + E.rand(hi - lo + 1) : start];
    while (out.length < n) {
      const opts = steps.filter(d => out[out.length - 1] + d >= lo && out[out.length - 1] + d <= hi);
      out.push(out[out.length - 1] + E.pick(opts));
    }
    return out;
  };
  S.modeSwitch = onChange => {
    const btns = Object.keys(MODES).map(m => h('button', { type: 'button', class: 'mini', 'data-m': m, onclick: () => { if (m === cfg.mode) return; cfg.mode = m; save(); show(); onChange(m); } },
      T(m === 'hex' ? 'Hexachord' : 'Heptachord') + ': ' + MODES[m].syl.join(' ')));
    const show = () => btns.forEach(b => { const on = b.dataset.m === cfg.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    show();
    return h('div', { class: 'seg modeseg', role: 'group', 'aria-label': T('Scale') }, btns);
  };
  /* play MIDI notes one after the other; on(i) as each starts, end() after the last */
  S.play = (midis, o) => {
    o = o || {}; const A = E.audio; A.stop();
    const t = A.now(), g = o.gap || .7, ahead = t - A.get().currentTime;
    midis.forEach((m, i) => {
      A.tone(E.mtof(m), t + i * g, g * .92, {});
      if (o.on) A.later(() => o.on(i), (ahead + i * g) * 1000);
    });
    if (o.end) A.later(o.end, (ahead + midis.length * g) * 1000);
  };
  /* a staff with the notes as clickable groups; labels (syllables) under them */
  S.staff = (notes, o) => {
    o = o || {};
    const SP = o.SP || 11, top = 3.8 * SP, clef = o.clef || 'treble', f = v => +v.toFixed(1), yb = top + 4 * SP, gap = o.gap || SP * 3.5;
    let x = SP * .6 + N.clefWidth(SP) + SP * 1.4, g = '', ks = '', two = false;
    if (o.flat) { const k = N.keySig(clef, -1, SP * .6 + N.clefWidth(SP) + SP * .6, top, SP); ks = k.svg; x += k.w + SP * .6; }
    notes.forEach((n, i) => {
      const y = N.yOf(clef, n.dia, top, SP), st = Math.round((yb - y) / (SP / 2));
      let s = '';
      for (let l = -2; l >= st; l -= 2) s += N.line(x - SP, yb - l * SP / 2, x + SP, yb - l * SP / 2, SP * .1, 'stl');
      for (let l = 10; l <= st; l += 2) s += N.line(x - SP, yb - l * SP / 2, x + SP, yb - l * SP / 2, SP * .1, 'stl');
      if (n.acc) s += N.acc(n.acc, x - SP * 1.55, y, SP, 2.6);
      s += N.head(x, y, SP, false);
      const L = o.labels && o.labels[i] != null ? o.labels[i] : null;
      let lab = '';
      if (Array.isArray(L)) {      // a mutation: the old syllable, and under it the new one
        two = true;
        lab = `<text class="lab" x="${f(x)}" y="${f(yb + SP * 4.6)}" text-anchor="middle" font-size="${f(SP * 1.5)}">${L[0]}</text>` +
              `<text class="lab" x="${f(x)}" y="${f(yb + SP * 6.2)}" text-anchor="middle" font-size="${f(SP * 1.5)}">= ${L[1]}</text>`;
      } else if (L != null) lab = `<text class="lab" x="${f(x)}" y="${f(yb + SP * 4.6)}" text-anchor="middle" font-size="${f(SP * 1.5)}">${L}</text>`;
      g += `<g class="nt" data-i="${i}"><rect class="hit" x="${f(x - SP * 1.6)}" y="0" width="${f(SP * 3.2)}" height="${f(yb + SP * 8)}" fill="transparent"/>${s}${lab}` +
           (o.numbers ? `<text class="num" x="${f(x)}" y="${f(SP * 1.4)}" text-anchor="middle" font-size="${f(SP * .95)}">${i + 1}</text>` : '') + '</g>';
      x += gap;
    });
    const w = Math.max(x - gap + SP * 2, SP * 15), H = yb + SP * (two || o.tall ? 7.8 : 6);
    return `<svg class="score solstaff" viewBox="0 0 ${f(w)} ${f(H)}" role="img" style="max-width:${Math.round(w * 1.9)}px">` + N.staff(0, w, top, SP) + N.CLEFS[clef].draw(SP * .6, top, SP) + ks + g + '</svg>';
  };
  /* every hexachord of the gamut, from Γ ut upwards (hard on G, natural on C, soft on F) */
  S.HEXG = [[43, 'hard'], [48, 'natural'], [53, 'soft'], [55, 'hard'], [60, 'natural'], [65, 'soft'], [67, 'hard'], [72, 'natural']].map(([b, t]) => ({ b, t, L: S.TYPES[t].L }));
  /* a random clef (of those the notation draws) in which the given staff positions need few ledger lines */
  S.pickClef = dias => {
    const lo = Math.min(...dias), hi = Math.max(...dias);
    const fit = Object.keys(N.CLEFS).map(c => { const b = N.CLEFS[c].bottom; return { c, over: Math.max(0, b - lo) + Math.max(0, hi - (b + 8)) }; });
    const best = Math.min(...fit.map(x => x.over));
    return E.pick(fit.filter(x => x.over <= Math.max(best, 3))).c;
  };
  /* the hexachord a note belongs to, in words: "natural (C)" */
  S.hexName = t => T(t) + ' (' + S.TYPES[t].name + ')';

  function freqs(f0, d) {
    const M = MODES[cfg.mode], r = cfg.tun === 'equal' ? M.semis.map(x => Math.pow(2, x / 12)) : (M[cfg.tun] || M.pure);
    return r.map(x => f0 * x / r[d]);
  }
  /* the nearest note of the twelve-step scale, only as a landmark to check by ear or on an instrument */
  function landmark(f) {
    const m = 69 + 12 * Math.log2(f / (E.settings.a4 || 440)), r = Math.round(m), c = Math.round((m - r) * 100);
    const sp = UP[((r % 12) + 12) % 12];
    return '≈ ' + E.noteName({ l: sp[0], a: sp[1], o: 0 }) + (E.lang === 'fr' ? ' ' : '') + (Math.floor(r / 12) - 1) + (c ? ' ' + (c > 0 ? '+' : '−') + Math.abs(c) + ' ¢' : '');
  }
  const measure = document.createElement('canvas').getContext('2d');

  function mountDie(box) {
    const A = E.audio;
    const st = { f0: 0, d: 0, perm: [], throws: 0, x: -20, y: 30, z: 0, shown: false, raf: 0 };
    let n = MODES[cfg.mode].syl.length, SYL = MODES[cfg.mode].syl, cards = [];

    /* the die: a cube or a seven-sided prism, rebuilt when the scale is changed */
    const die = h('div', { class: 'die' });
    const shadow = h('div', { class: 'dieshadow' });
    const place = (px, py, x, y, z) => {
      /* the prism spins about its own axis and is turned as a whole about the vertical, so its resting view keeps a little yaw */
      die.style.transform = n === 6 ? `translate3d(${px}px,${py}px,0) rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg)`
        : `translate3d(${px}px,${py}px,0) rotateY(${y}deg) rotateX(${x}deg) rotateZ(${z}deg)`;
      const k = Math.max(.35, 1 - Math.abs(py) / 260);
      shadow.style.transform = `translateX(${px}px) scale(${k})`; shadow.style.opacity = (.32 * k).toFixed(2);
    };
    const dieBox = h('div', { class: 'diebox', role: 'img' }, shadow, die);
    /* each syllable is drawn so that the middle of its letters, not of the line of text, is the middle of the face */
    function centre() {
      if (!box.isConnected) return false;
      const spans = die.querySelectorAll('.fs'); if (!spans.length) return true;
      const cs = getComputedStyle(spans[0]);
      measure.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      spans.forEach(sp => {
        const m = measure.measureText(sp.textContent);
        const dx = (m.width + m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
        const dy = m.fontBoundingBoxAscent == null ? 0
          : (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 - (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
        sp.style.transform = `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px)`;
      });
      return true;
    }
    function settle() {
      let tries = 0;
      const go = () => { if (!centre() && ++tries < 30) requestAnimationFrame(go); };
      go();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(centre);
    }
    function buildDie() {
      die.textContent = ''; die.style.height = ''; die.style.margin = '';
      const lab = syl => h('span', { class: 'fs' }, syl);
      if (n === 6) {
        FACE.forEach((name, i) => die.append(h('div', { class: 'face ' + name, 'aria-hidden': 'true' }, lab(SYL[i]))));
      } else {
        die.style.height = PH + 'px'; die.style.margin = ((96 - PH) / 2) + 'px 0';
        SYL.forEach((syl, i) => die.append(h('div', { class: 'face pf', 'aria-hidden': 'true',
          style: `transform: rotateX(${(i * 360 / 7).toFixed(4)}deg) translateZ(${PA.toFixed(2)}px)` }, lab(syl))));
        [1, -1].forEach(sg => {
          const poly = [];
          for (let k = 0; k < 7; k++) {
            const phi = Math.PI / 7 + k * 2 * Math.PI / 7, y = -PR * Math.sin(phi), z = PR * Math.cos(phi);
            poly.push(`${(PR + (sg > 0 ? -z : z)).toFixed(1)}px ${(PR + y).toFixed(1)}px`);
          }
          die.append(h('div', { class: 'face cap', 'aria-hidden': 'true',
            style: `width:${(2 * PR).toFixed(1)}px;height:${(2 * PR).toFixed(1)}px;left:${(PW / 2 - PR).toFixed(1)}px;top:${(PH / 2 - PR).toFixed(1)}px;transform:rotateY(${sg * 90}deg) translateZ(${PW / 2}px);clip-path:polygon(${poly.join(',')})` }));
        });
      }
      dieBox.setAttribute('aria-label', T('A die with the syllables of the scale') + ': ' + SYL.join(' '));
      settle();
    }
    /* a real throw: the die flies in from the left, bounces four times with less height each time, tumbling on all three axes, and settles */
    function tumble(x1, y1, z1, dur, done) {
      cancelAnimationFrame(st.raf);
      const x0 = st.x, y0 = st.y, z0 = st.z, t0 = performance.now();
      const B = [0, .36, .62, .82, 1], H = [100, 46, 18, 6], dirx = -(110 + E.rand(40));
      const step = now => {
        const u = Math.min(1, (now - t0) / dur);
        const r = 1 - Math.pow(1 - u, 2.4), px = dirx * Math.pow(1 - u, 1.6);
        let k = 0; while (k < 3 && u > B[k + 1]) k++;
        const sl = (u - B[k]) / (B[k + 1] - B[k]), py = -H[k] * 4 * sl * (1 - sl);
        place(px, py, x0 + (x1 - x0) * r, y0 + (y1 - y0) * r, z0 + (z1 - z0) * r);
        if (u < 1 && box.isConnected) st.raf = requestAnimationFrame(step);
        else { place(0, 0, x1, y1, z1); st.x = x1; st.y = y1; st.z = z1; done && done(); }
      };
      st.raf = requestAnimationFrame(step);
    }
    const hz = h('div', { class: 'pitchhz' }, '–');
    const lm = h('div', { class: 'pitchnote muted' }, ' ');
    const sylNow = h('div', { class: 'pitchsyl' }, '');
    const readout = h('div', { class: 'readout' }, sylNow, hz, lm);

    /* the syllables in their new order */
    const row = h('div', { class: 'syls' });
    function buildCards() {
      cards = SYL.map((_, i) => h('div', { class: 'syl' },
        h('span', { class: 'sn' }, i + 1),
        h('span', { class: 'st' }, '·'),
        h('span', { class: 'sh' }, ' ')));
      row.textContent = ''; row.dataset.n = n; row.append(...cards);
    }

    const fb = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
    const say = html => { fb.innerHTML = ''; fb.append(h('span', { html })); };
    const intro = () => { fb.innerHTML = ''; fb.append(h('span', { class: 'muted' }, T('Press “Throw the die”. A pitch sounds and the die shows which syllable it is.'))); };

    const bThrow = h('button', { type: 'button', class: 'btn primary', onclick: () => roll() }, T('Throw the die'));
    const bPitch = h('button', { type: 'button', class: 'btn', disabled: true, onclick: () => playPitch() }, '▶ ' + T('Hear the pitch'));
    const bAns = h('button', { type: 'button', class: 'btn', disabled: true, onclick: () => playAnswer() }, '▶ ' + T('Hear the answer'));
    const acts = h('div', { class: 'acts' }, bThrow, bPitch, bAns, h('span', { class: 'keys-hint' }, T('Space: hear the pitch · Enter: throw the die')));
    const stats = h('div', { class: 'stats' });
    const drawStats = () => { stats.textContent = ''; stats.append(h('span', null, T('Throws this session'), E.colon(), h('b', null, st.throws))); };

    function light(i) { cards.forEach((c, k) => c.classList.toggle('on', k === i)); }
    function playPitch() {
      if (!st.f0) return;
      A.stop(); light(-1);
      A.tone(st.f0, A.now(), 1.8, {});
    }
    function playAnswer() {
      if (!st.f0) return;
      A.stop();
      const f = freqs(st.f0, st.d), t = A.now(), g = cfg.gap;
      st.perm.forEach((k, i) => {
        A.tone(f[k], t + i * g, g * .92, {});
        A.later(() => light(i), (t - A.get().currentTime + i * g) * 1000);
        cards[i].querySelector('.sh').textContent = num(f[k], 1) + ' Hz';
      });
      A.later(() => light(-1), (t - A.get().currentTime + n * g) * 1000);
      say(T('Played in the order shown. The frequencies are written under the syllables.'));
    }

    function roll() {
      A.stop(); light(-1); cancelAnimationFrame(st.raf);
      st.throws++; E.practised(); drawStats();
      const lo = Math.max(20, Math.min(cfg.lo, cfg.hi - 1)), hi = Math.max(cfg.hi, lo + 1);
      st.f0 = Math.round(lo * Math.pow(hi / lo, Math.random()) * 10) / 10;       // evenly by pitch
      st.d = E.rand(n);
      st.perm = E.shuffle([...Array(n).keys()]);
      bPitch.disabled = bAns.disabled = true;
      /* the die turns a few times and lands with the chosen syllable in front */
      const [tx, ty] = n === 6 ? TURN[st.d] : [-st.d * 360 / 7, PREST];
      const nx = Math.ceil(st.x / 360) * 360 + 360 * (2 + E.rand(2)) + tx;
      const ny = Math.ceil(st.y / 360) * 360 + 360 * (2 + E.rand(2)) + ty;
      const nz = Math.ceil(st.z / 360) * 360 + 360 * (1 + E.rand(2));
      const wait = reduced() ? 0 : 2000;
      sylNow.textContent = ''; hz.textContent = '…'; lm.textContent = ' ';
      cards.forEach(c => { c.classList.remove('in', 'given', 'on'); c.querySelector('.st').textContent = '·'; c.querySelector('.sh').textContent = ' '; });
      say('<span class="muted">…</span>');
      if (wait) tumble(nx, ny, nz, wait); else { place(0, 0, nx, ny, nz); st.x = nx; st.y = ny; st.z = nz; }
      A.later(() => {
        const t = A.now();
        sylNow.textContent = SYL[st.d];
        hz.textContent = num(st.f0, 1) + ' Hz';
        lm.textContent = landmark(st.f0);
        A.tone(st.f0, t, 1.8, {});
        st.perm.forEach((k, i) => {
          const c = cards[i];
          c.querySelector('.st').textContent = SYL[k];
          c.classList.toggle('given', k === st.d);
          c.title = k === st.d ? T('This pitch sounded') : '';
          if (k === st.d) c.querySelector('.sh').textContent = T('given');
          setTimeout(() => c.classList.add('in'), reduced() ? 0 : 450 + i * 110);
        });
        say(T('The pitch is {syl} ({hz} Hz). Sing the syllables in the order shown.', { syl: '<b>' + SYL[st.d] + '</b>', hz: num(st.f0, 1) }));
        bPitch.disabled = bAns.disabled = false;
        st.shown = true;
      }, wait);
    }

    const keys = e => {
      if (e.target.closest('input,select,textarea,summary')) return;
      if (e.code === 'Space') { e.preventDefault(); if (st.f0 && st.shown) playPitch(); else roll(); }
      else if (e.key === 'Enter') { e.preventDefault(); roll(); }
    };

    /* the scale: hexachord or heptachord */
    const modeSw = S.modeSwitch(m => setMode(m, true));
    function setMode(m) {
      A.stop(); cancelAnimationFrame(st.raf);
      n = MODES[m].syl.length; SYL = MODES[m].syl;
      Object.assign(st, { f0: 0, d: 0, perm: [], shown: false, x: -20, y: n === 6 ? 30 : PREST + 40, z: 0 });
      sylNow.textContent = ''; hz.textContent = '–'; lm.textContent = ' ';
      bPitch.disabled = bAns.disabled = true;
      buildDie(); place(0, 0, st.x, st.y, st.z); buildCards(); intro();
    }

    /* settings */
    const set = h('details', { class: 'settings', open: mount._open || null, ontoggle: e => { mount._open = e.target.open; } });
    set.append(h('summary', null, T('Settings')));
    set.append(h('div', { class: 'setbody' },
      E.rangeField(T('Lowest pitch'), cfg.lo, 40, 600, 10, v => v + ' Hz', v => { cfg.lo = v; if (cfg.hi <= v) cfg.hi = v + 10; save(); }),
      E.rangeField(T('Highest pitch'), cfg.hi, 110, 1200, 10, v => v + ' Hz', v => { cfg.hi = v; if (cfg.lo >= v) cfg.lo = v - 10; save(); }),
      E.selectField(T('Tuning of the scale'), cfg.tun, [
        { v: 'equal', l: T('Equal temperament') }, { v: 'pyth', l: T('Pythagorean') }, { v: 'pure', l: T('Pure (pure thirds and sixths)') }], v => { cfg.tun = v; save(); }),
      E.rangeField(T('Time between the notes'), cfg.gap, .4, 2, .1, v => v.toFixed(1) + ' s', v => { cfg.gap = v; save(); }),
      E.timbreField(),
      h('p', { class: 'note' }, T('The pitch is drawn evenly in musical terms: every octave of the range is equally likely. The other notes of the scale lie around it, so some may fall slightly outside the range.'))));

    drawStats(); buildDie(); place(0, 0, st.x, n === 6 ? st.y : PREST + 40, st.z); if (n !== 6) st.y = PREST + 40;
    buildCards(); intro();
    box.append(h('div', { class: 'panel solmi' },
      modeSw,
      h('div', { class: 'dicestage' }, dieBox, readout), row, acts, fb), stats, set);
    return { keys, leave() { A.stop(); cancelAnimationFrame(st.raf); } };
  }
  S.games.push({ id: 'die', title: 'Permutations with the die', mount: mountDie });

  /* the room: first a menu of tiles, one per game; a tile opens its game, "All games" returns to the menu */
  const TILES = {
    die:      { glyph: 'ut re mi', desc: 'A random pitch and a die: sing the syllables in a new order.' },
    mutation: { glyph: 're ⇄ sol', desc: 'Solmize a melody that changes hexachord: mutation and fa super la.' },
    which:    { glyph: 'ut = ?',   desc: 'Name the hexachord a fragment fits, and the syllable of its first note.' },
    sing:     { glyph: 'sol fa',   desc: 'Sing a melody on its syllables; the microphone checks the pitches.' },
    sound:    { glyph: 'mi ♪ ?',   desc: 'Hear a melody and give the syllable of each note.' },
    hand:     { glyph: 'Γ ut',     desc: 'Find the places of the Guidonian hand and name them.' }
  };
  function mount(box) {
    box.classList.add('quiz');          // the shared key handler looks for .quiz
    const host = h('div', { class: 'solgame' });
    const ORDER = ['die', 'mutation', 'which', 'sing', 'sound', 'hand'];
    S.games.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
    const menu = h('div', { class: 'soltiles', role: 'list', 'aria-label': T('Games') }, S.games.map((g, i) => {
      const t = TILES[g.id] || { glyph: '', desc: '' };
      return h('button', { type: 'button', class: 'soltile', role: 'listitem', 'data-g': g.id, onclick: () => open(g.id) },
        h('span', { class: 'pic', 'aria-hidden': 'true' }, t.glyph),
        h('span', { class: 'tb' },
          h('span', { class: 'tn' }, i + 1),
          h('span', { class: 'tt' }, T(g.title)),
          h('span', { class: 'td' }, T(t.desc))));
    }));
    const title = h('span', { class: 'gametitle' });
    const head = h('div', { class: 'solshell solhead' },
      h('button', { type: 'button', class: 'mini', onclick: () => showMenu() }, '‹ ' + T('All games')), title);
    function leaveCur() { if (S.cur && S.cur.leave) S.cur.leave(); S.cur = null; host.textContent = ''; }
    function showMenu() {
      leaveCur();
      cfg.game = ''; save();
      head.hidden = host.hidden = true; menu.hidden = false;
      host.className = 'solgame';
      const first = menu.querySelector('.soltile'); if (first && box.isConnected) try { first.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      window.scrollTo && window.scrollTo({ top: 0 });
    }
    function open(id) {
      const g = S.games.find(x => x.id === id); if (!g) return showMenu();
      leaveCur();
      cfg.game = g.id; save();
      menu.hidden = true; head.hidden = host.hidden = false;
      title.textContent = T(g.title);
      host.className = 'solgame sg-' + g.id;
      S.cur = g.mount(host) || {};
    }
    box._keys = e => {
      if (!S.cur) return;
      if (e.key === 'Escape' && !e.target.closest('input,select,textarea')) { e.preventDefault(); showMenu(); return; }
      if (S.cur.keys) S.cur.keys(e);
    };
    box.append(menu, head, host);
    showMenu();
  }

  E.room({
    id: 'solmi', num: 'XI', title: 'Solmization room',
    desc: 'Games with the solmization syllables: a die and a random pitch, mutation, naming hexachords, solmizing melodies by singing and by ear, and the Guidonian hand.',
    meta: 'Six games · hexachord or heptachord',
    lede: 'Games with the solmization syllables of the hexachord (ut re mi fa sol la) and, in some, of the heptachord (do re mi fa sol la si): a die and a random pitch, mutation from one hexachord to another, naming the hexachord of a chant, solmizing a melody by singing it and by ear, and finding the places of the Guidonian hand.',
    icon: () => '<svg viewBox="0 0 160 80" class="score"><g class="stl" stroke-width="2.5" stroke-linecap="round">' +
      '<line x1="22" y1="22" x2="50" y2="10"/><line x1="50" y1="10" x2="78" y2="22"/><line x1="78" y1="22" x2="50" y2="34"/><line x1="50" y1="34" x2="22" y2="22"/>' +
      '<line x1="22" y1="22" x2="22" y2="52"/><line x1="22" y1="52" x2="50" y2="66"/><line x1="50" y1="66" x2="78" y2="52"/><line x1="78" y1="52" x2="78" y2="22"/><line x1="50" y1="34" x2="50" y2="66"/></g>' +
      '<g><text x="96" y="30" font-size="17" font-style="italic">sol</text><text x="96" y="52" font-size="17" font-style="italic">ut</text><text x="124" y="41" font-size="17" font-style="italic">fa</text></g></svg>',
    mount,
    leave() { if (S.cur && S.cur.leave) S.cur.leave(); S.cur = null; }
  });

  /* translations */
  const add = {
    de: {
      'Solmization room': 'Solmisationsraum',
      'Permutations with the die': 'Permutationen mit dem Würfel', 'Hexachord': 'Hexachord', 'Heptachord': 'Heptachord', 'Scale': 'Tonleiter',
      'Throw the die': 'Würfel werfen', 'Hear the pitch': 'Ton hören', 'Hear the answer': 'Lösung hören',
      'Space: hear the pitch · Enter: throw the die': 'Leertaste: Ton hören · Enter: würfeln',
      'A die with the syllables of the scale': 'Ein Würfel mit den Silben der Tonleiter',
      'Press “Throw the die”. A pitch sounds and the die shows which syllable it is.': 'Drücke „Würfel werfen“. Ein Ton erklingt und der Würfel zeigt, welche Silbe er ist.',
      'The pitch is {syl} ({hz} Hz). Sing the syllables in the order shown.': 'Der Ton ist {syl} ({hz} Hz). Sing die Silben in der gezeigten Reihenfolge.',
      'Played in the order shown. The frequencies are written under the syllables.': 'In der gezeigten Reihenfolge gespielt. Unter den Silben stehen die Frequenzen.',
      'given': 'vorgegeben', 'This pitch sounded': 'Dieser Ton erklang',
      'Throws this session': 'Würfe in dieser Sitzung',
      'Lowest pitch': 'Tiefster Ton', 'Highest pitch': 'Höchster Ton', 'Tuning of the scale': 'Stimmung der Tonleiter',
      'Equal temperament': 'Gleichstufig', 'Pythagorean': 'Pythagoreisch', 'Pure (pure thirds and sixths)': 'Rein (reine Terzen und Sexten)',
      'Time between the notes': 'Zeit zwischen den Tönen',
      'The pitch is drawn evenly in musical terms: every octave of the range is equally likely. The other notes of the scale lie around it, so some may fall slightly outside the range.': 'Der Ton wird musikalisch gleichmäßig gezogen: Jede Oktave des Bereichs ist gleich wahrscheinlich. Die anderen Töne der Tonleiter liegen darum herum, einige können also etwas außerhalb des Bereichs liegen.'
    },
    fr: {
      'Solmization room': 'Salle de solmisation',
      'Permutations with the die': 'Permutations avec le dé', 'Hexachord': 'Hexacorde', 'Heptachord': 'Heptacorde', 'Scale': 'Gamme',
      'Throw the die': 'Lancer le dé', 'Hear the pitch': 'Écouter la hauteur', 'Hear the answer': 'Écouter la solution',
      'Space: hear the pitch · Enter: throw the die': 'Espace : écouter la hauteur · Entrée : lancer le dé',
      'A die with the syllables of the scale': 'Un dé avec les syllabes de la gamme',
      'Press “Throw the die”. A pitch sounds and the die shows which syllable it is.': 'Appuyez sur « Lancer le dé ». Une hauteur retentit et le dé montre quelle syllabe elle est.',
      'The pitch is {syl} ({hz} Hz). Sing the syllables in the order shown.': 'La hauteur est {syl} ({hz} Hz). Chantez les syllabes dans l’ordre indiqué.',
      'Played in the order shown. The frequencies are written under the syllables.': 'Jouées dans l’ordre indiqué. Les fréquences sont écrites sous les syllabes.',
      'given': 'donnée', 'This pitch sounded': 'Cette hauteur a retenti',
      'Throws this session': 'Lancers de cette séance',
      'Lowest pitch': 'Hauteur la plus grave', 'Highest pitch': 'Hauteur la plus aiguë', 'Tuning of the scale': 'Accord de la gamme',
      'Equal temperament': 'Tempérament égal', 'Pythagorean': 'Pythagoricien', 'Pure (pure thirds and sixths)': 'Pur (tierces et sixtes pures)',
      'Time between the notes': 'Durée entre les notes',
      'The pitch is drawn evenly in musical terms: every octave of the range is equally likely. The other notes of the scale lie around it, so some may fall slightly outside the range.': 'La hauteur est tirée de façon régulière au sens musical : chaque octave de la plage a la même chance. Les autres notes de la gamme l’entourent ; certaines peuvent donc sortir un peu de la plage.'
    },
    cs: {
      'Solmization room': 'Solmizační místnost',
      'Permutations with the die': 'Permutace s kostkou', 'Hexachord': 'Hexachord', 'Heptachord': 'Heptachord', 'Scale': 'Stupnice',
      'Throw the die': 'Hodit kostkou', 'Hear the pitch': 'Slyšet tón', 'Hear the answer': 'Slyšet řešení',
      'Space: hear the pitch · Enter: throw the die': 'Mezerník: tón znovu · Enter: hodit kostkou',
      'A die with the syllables of the scale': 'Kostka se slabikami stupnice',
      'Press “Throw the die”. A pitch sounds and the die shows which syllable it is.': 'Stiskni „Hodit kostkou“. Zazní tón a kostka ukáže, kterou slabikou je.',
      'The pitch is {syl} ({hz} Hz). Sing the syllables in the order shown.': 'Tón je {syl} ({hz} Hz). Zazpívej slabiky v zobrazeném pořadí.',
      'Played in the order shown. The frequencies are written under the syllables.': 'Zahráno v zobrazeném pořadí. Pod slabikami jsou frekvence.',
      'given': 'daný', 'This pitch sounded': 'Tento tón zazněl',
      'Throws this session': 'Hody v tomto cvičení',
      'Lowest pitch': 'Nejnižší tón', 'Highest pitch': 'Nejvyšší tón', 'Tuning of the scale': 'Ladění stupnice',
      'Equal temperament': 'Rovnoměrné ladění', 'Pythagorean': 'Pythagorejské', 'Pure (pure thirds and sixths)': 'Čisté (čisté tercie a sexty)',
      'Time between the notes': 'Pauza mezi tóny',
      'The pitch is drawn evenly in musical terms: every octave of the range is equally likely. The other notes of the scale lie around it, so some may fall slightly outside the range.': 'Tón se losuje rovnoměrně z hudebního hlediska: každá oktáva rozsahu je stejně pravděpodobná. Ostatní tóny stupnice leží kolem něj, takže některé mohou být mírně mimo rozsah.'
    }
  };
  for (const l in add) window.EAR_T[l] = Object.assign({}, add[l], window.EAR_T[l] || {});
})();
