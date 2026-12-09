/* Room XI — Solmization room.
   Game 1: permutations with the die. A random pitch sounds (100-700 Hz, evenly by musical pitch). A die with the syllables of
   the scale on its faces says which syllable that pitch is: a cube for the hexachord (ut re mi fa sol la), a seven-sided
   prism for the heptachord (do re mi fa sol la si). Then the syllables appear in a random order and the singer sings them one
   after the other: the other notes are found from the given one by the steps of the scale. "Hear the answer" plays them,
   with their frequencies. */
'use strict';
(function () {
  const h = E.h, T = E.t;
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
  const cfg = Object.assign({ lo: 100, hi: 700, tun: 'equal', gap: .9, mode: 'hex' }, E.load('cfg.solmi', {}));
  if (!MODES[cfg.mode]) cfg.mode = 'hex';
  const save = () => E.save('cfg.solmi', cfg);
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num = (x, d) => x.toLocaleString(E.lang, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });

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

  function mount(box) {
    box.classList.add('quiz');          // the shared key handler looks for .quiz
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

    box._keys = e => {
      if (e.target.closest('input,select,textarea,summary')) return;
      if (e.code === 'Space') { e.preventDefault(); if (st.f0 && st.shown) playPitch(); else roll(); }
      else if (e.key === 'Enter') { e.preventDefault(); roll(); }
    };

    /* the scale: hexachord or heptachord */
    const modeBtns = Object.keys(MODES).map(m => h('button', { type: 'button', class: 'mini', 'data-m': m, onclick: () => setMode(m) },
      T(m === 'hex' ? 'Hexachord' : 'Heptachord') + ': ' + MODES[m].syl.join(' ')));
    const showMode = () => modeBtns.forEach(b => { const on = b.dataset.m === cfg.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    function setMode(m) {
      if (m === cfg.mode) return;
      cfg.mode = m; save(); A.stop(); cancelAnimationFrame(st.raf);
      n = MODES[m].syl.length; SYL = MODES[m].syl;
      Object.assign(st, { f0: 0, d: 0, perm: [], shown: false, x: -20, y: n === 6 ? 30 : PREST + 40, z: 0 });
      sylNow.textContent = ''; hz.textContent = '–'; lm.textContent = ' ';
      bPitch.disabled = bAns.disabled = true;
      buildDie(); place(0, 0, st.x, st.y, st.z); buildCards(); showMode(); intro();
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
    buildCards(); showMode(); intro();
    box.append(h('div', { class: 'panel solmi' },
      h('h2', { class: 'gametitle' }, T('Permutations with the die')),
      h('div', { class: 'seg modeseg', role: 'group', 'aria-label': T('Scale') }, modeBtns),
      h('div', { class: 'dicestage' }, dieBox, readout), row, acts, fb), stats, set);
  }

  E.room({
    id: 'solmi', num: 'XI', title: 'Solmization room',
    desc: 'Games with the solmization syllables. First: a die and a random pitch, then sing ut re mi fa sol la, or do re mi fa sol la si, in a scrambled order.',
    meta: 'Hexachord or heptachord · permutations',
    lede: 'Games with the solmization syllables, in the hexachord (ut re mi fa sol la) or the heptachord (do re mi fa sol la si). In the first game a random pitch sounds and a die decides which syllable it is. Then the syllables appear in a new order: sing them one after the other, keeping the steps of the scale.',
    icon: () => '<svg viewBox="0 0 160 80" class="score"><g class="stl" stroke-width="2.5" stroke-linecap="round">' +
      '<line x1="22" y1="22" x2="50" y2="10"/><line x1="50" y1="10" x2="78" y2="22"/><line x1="78" y1="22" x2="50" y2="34"/><line x1="50" y1="34" x2="22" y2="22"/>' +
      '<line x1="22" y1="22" x2="22" y2="52"/><line x1="22" y1="52" x2="50" y2="66"/><line x1="50" y1="66" x2="78" y2="52"/><line x1="78" y1="52" x2="78" y2="22"/><line x1="50" y1="34" x2="50" y2="66"/></g>' +
      '<g><text x="96" y="30" font-size="17" font-style="italic">sol</text><text x="96" y="52" font-size="17" font-style="italic">ut</text><text x="124" y="41" font-size="17" font-style="italic">fa</text></g></svg>',
    mount
  });

  /* translations */
  const add = {
    de: {
      'Solmization room': 'Solmisationsraum',
      'Games with the solmization syllables. First: a die and a random pitch, then sing ut re mi fa sol la, or do re mi fa sol la si, in a scrambled order.': 'Spiele mit den Solmisationssilben. Zuerst: ein Würfel und ein zufälliger Ton, dann ut re mi fa sol la oder do re mi fa sol la si in durcheinandergewürfelter Reihenfolge singen.',
      'Hexachord or heptachord · permutations': 'Hexachord oder Heptachord · Permutationen',
      'Games with the solmization syllables, in the hexachord (ut re mi fa sol la) or the heptachord (do re mi fa sol la si). In the first game a random pitch sounds and a die decides which syllable it is. Then the syllables appear in a new order: sing them one after the other, keeping the steps of the scale.': 'Spiele mit den Solmisationssilben, im Hexachord (ut re mi fa sol la) oder im Heptachord (do re mi fa sol la si). Im ersten Spiel erklingt ein zufälliger Ton, und ein Würfel bestimmt, welche Silbe er ist. Dann erscheinen die Silben in neuer Reihenfolge: Sing sie nacheinander und halte dabei die Schritte der Tonleiter ein.',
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
      'Games with the solmization syllables. First: a die and a random pitch, then sing ut re mi fa sol la, or do re mi fa sol la si, in a scrambled order.': 'Des jeux avec les syllabes de solmisation. D’abord : un dé et une hauteur aléatoire, puis chantez ut re mi fa sol la, ou do re mi fa sol la si, dans un ordre mélangé.',
      'Hexachord or heptachord · permutations': 'Hexacorde ou heptacorde · permutations',
      'Games with the solmization syllables, in the hexachord (ut re mi fa sol la) or the heptachord (do re mi fa sol la si). In the first game a random pitch sounds and a die decides which syllable it is. Then the syllables appear in a new order: sing them one after the other, keeping the steps of the scale.': 'Des jeux avec les syllabes de solmisation, dans l’hexacorde (ut re mi fa sol la) ou l’heptacorde (do re mi fa sol la si). Dans le premier jeu, une hauteur aléatoire retentit et un dé décide quelle syllabe elle est. Les syllabes apparaissent ensuite dans un nouvel ordre : chantez-les l’une après l’autre en gardant les pas de la gamme.',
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
      'Games with the solmization syllables. First: a die and a random pitch, then sing ut re mi fa sol la, or do re mi fa sol la si, in a scrambled order.': 'Hry se solmizačními slabikami. První: kostka a náhodný tón, pak zazpívej ut re mi fa sol la nebo do re mi fa sol la si v pomíchaném pořadí.',
      'Hexachord or heptachord · permutations': 'Hexachord nebo heptachord · permutace',
      'Games with the solmization syllables, in the hexachord (ut re mi fa sol la) or the heptachord (do re mi fa sol la si). In the first game a random pitch sounds and a die decides which syllable it is. Then the syllables appear in a new order: sing them one after the other, keeping the steps of the scale.': 'Hry se solmizačními slabikami, v hexachordu (ut re mi fa sol la) nebo v heptachordu (do re mi fa sol la si). V první hře zazní náhodný tón a kostka určí, kterou slabikou je. Pak se slabiky objeví v novém pořadí: zazpívej je jednu po druhé a dodrž kroky stupnice.',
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
