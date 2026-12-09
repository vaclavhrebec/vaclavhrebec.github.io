/* Room XI — Hexachord permutations.
   A random pitch sounds (100-700 Hz, evenly by musical pitch). A die with the six syllables ut re mi fa sol la on its faces
   says which syllable of the hexachord that pitch is. Then the six syllables appear in a random order, and the singer
   sings them one after the other: the other notes are found from the given one by the steps of the hexachord
   (tone, tone, semitone, tone, tone). "Hear the answer" plays them, with their frequencies. */
'use strict';
(function () {
  const h = E.h, T = E.t;
  const SYL = ['ut', 're', 'mi', 'fa', 'sol', 'la'];
  /* faces of a die: opposite faces add up to seven (ut–la, re–sol, mi–fa); [rotateX, rotateY] that brings each face to the front */
  const FACE = ['front', 'right', 'top', 'bottom', 'left', 'back'];
  const TURN = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]];
  const RATIO = {
    equal: [0, 2, 4, 5, 7, 9].map(s => Math.pow(2, s / 12)),
    pyth: [1, 9 / 8, 81 / 64, 4 / 3, 3 / 2, 27 / 16],
    pure: [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3]
  };
  const UP = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];   // spelled with sharps
  const cfg = Object.assign({ lo: 100, hi: 700, tun: 'equal', gap: .9 }, E.load('cfg.solmi', {}));
  const save = () => E.save('cfg.solmi', cfg);
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num = (x, d) => x.toLocaleString(E.lang, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });

  function freqs(f0, d) { const r = RATIO[cfg.tun] || RATIO.equal; return r.map(x => f0 * x / r[d]); }
  /* the nearest note of the twelve-step scale, only as a landmark to check by ear or on an instrument */
  function landmark(f) {
    const m = 69 + 12 * Math.log2(f / (E.settings.a4 || 440)), r = Math.round(m), c = Math.round((m - r) * 100);
    const sp = UP[((r % 12) + 12) % 12];
    return '≈ ' + E.noteName({ l: sp[0], a: sp[1], o: 0 }) + (E.lang === 'fr' ? ' ' : '') + (Math.floor(r / 12) - 1) + (c ? ' ' + (c > 0 ? '+' : '−') + Math.abs(c) + ' ¢' : '');
  }

  function mount(box) {
    box.classList.add('quiz');          // the shared key handler looks for .quiz
    const A = E.audio;
    const st = { f0: 0, d: 0, perm: [], throws: 0, x: -20, y: 30, z: 0, shown: false, raf: 0 };

    /* the die */
    const faces = FACE.map((name, i) => h('div', { class: 'face ' + name, 'aria-hidden': 'true' }, SYL[i]));
    const die = h('div', { class: 'die' }, faces);
    const shadow = h('div', { class: 'dieshadow' });
    const place = (px, py, x, y, z) => {
      die.style.transform = `translate3d(${px}px,${py}px,0) rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg)`;
      const k = Math.max(.35, 1 - Math.abs(py) / 260);
      shadow.style.transform = `translateX(${px}px) scale(${k})`; shadow.style.opacity = (.32 * k).toFixed(2);
    };
    place(0, 0, st.x, st.y, st.z);
    const dieBox = h('div', { class: 'diebox', role: 'img', 'aria-label': T('A die with the six syllables ut re mi fa sol la') }, shadow, die);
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
    const lm = h('div', { class: 'pitchnote muted' }, ' ');
    const sylNow = h('div', { class: 'pitchsyl' }, '');
    const readout = h('div', { class: 'readout' }, sylNow, hz, lm);

    /* the six syllables in their new order */
    const cards = [0, 1, 2, 3, 4, 5].map(i => h('div', { class: 'syl' },
      h('span', { class: 'sn' }, i + 1),
      h('span', { class: 'st' }, '·'),
      h('span', { class: 'sh' }, ' ')));
    const row = h('div', { class: 'syls' }, cards);

    const fb = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' }, h('span', { class: 'muted' }, T('Press “Throw the die”. A pitch sounds and the die shows which syllable it is.')));
    const say = html => { fb.innerHTML = ''; fb.append(h('span', { html })); };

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
      A.later(() => light(-1), (t - A.get().currentTime + 6 * g) * 1000);
      say(T('Played in the order shown. The frequencies are written under the syllables.'));
    }

    function roll() {
      A.stop(); light(-1); cancelAnimationFrame(st.raf);
      st.throws++; E.practised(); drawStats();
      const lo = Math.max(20, Math.min(cfg.lo, cfg.hi - 1)), hi = Math.max(cfg.hi, lo + 1);
      st.f0 = Math.round(lo * Math.pow(hi / lo, Math.random()) * 10) / 10;       // evenly by pitch
      st.d = E.rand(6);
      st.perm = E.shuffle([0, 1, 2, 3, 4, 5]);
      bPitch.disabled = bAns.disabled = true;
      /* the die turns a few times and lands with the chosen syllable in front */
      const [tx, ty] = TURN[st.d];
      const nx = Math.ceil(st.x / 360) * 360 + 360 * (2 + E.rand(2)) + tx;
      const ny = Math.ceil(st.y / 360) * 360 + 360 * (2 + E.rand(2)) + ty;
      const nz = Math.ceil(st.z / 360) * 360 + 360 * (1 + E.rand(2));
      const wait = reduced() ? 0 : 2000;
      sylNow.textContent = ''; hz.textContent = '…'; lm.textContent = ' ';
      cards.forEach(c => { c.classList.remove('in', 'given', 'on'); c.querySelector('.st').textContent = '·'; c.querySelector('.sh').textContent = ' '; });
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
        say(T('The pitch is {syl} ({hz} Hz). Sing the six syllables in the order shown.', { syl: '<b>' + SYL[st.d] + '</b>', hz: num(st.f0, 1) }));
        bPitch.disabled = bAns.disabled = false;
        st.shown = true;
      }, wait);
    }

    box._keys = e => {
      if (e.target.closest('input,select,textarea,summary')) return;
      if (e.code === 'Space') { e.preventDefault(); if (st.f0 && st.shown) playPitch(); else roll(); }
      else if (e.key === 'Enter') { e.preventDefault(); roll(); }
    };

    /* settings */
    const set = h('details', { class: 'settings', open: mount._open || null, ontoggle: e => { mount._open = e.target.open; } });
    set.append(h('summary', null, T('Settings')));
    set.append(h('div', { class: 'setbody' },
      E.rangeField(T('Lowest pitch'), cfg.lo, 40, 600, 10, v => v + ' Hz', v => { cfg.lo = v; if (cfg.hi <= v) cfg.hi = v + 10; save(); }),
      E.rangeField(T('Highest pitch'), cfg.hi, 110, 1200, 10, v => v + ' Hz', v => { cfg.hi = v; if (cfg.lo >= v) cfg.lo = v - 10; save(); }),
      E.selectField(T('Tuning of the hexachord'), cfg.tun, [
        { v: 'equal', l: T('Equal temperament') }, { v: 'pyth', l: T('Pythagorean') }, { v: 'pure', l: T('Pure (pure thirds and sixths)') }], v => { cfg.tun = v; save(); }),
      E.rangeField(T('Time between the notes'), cfg.gap, .4, 2, .1, v => v.toFixed(1) + ' s', v => { cfg.gap = v; save(); }),
      E.timbreField(),
      h('p', { class: 'note' }, T('The pitch is drawn evenly in musical terms: every octave of the range is equally likely. The other five notes of the hexachord lie around it, so some may fall slightly outside the range.'))));

    drawStats();
    box.append(h('div', { class: 'panel solmi' }, h('div', { class: 'dicestage' }, dieBox, readout), row, acts, fb), stats, set);
  }

  E.room({
    id: 'solmi', num: 'XI', title: 'Hexachord permutations',
    desc: 'A random pitch sounds and a die says which syllable of the hexachord it is. Then sing ut re mi fa sol la in a scrambled order.',
    meta: '6 syllables · 720 orders',
    lede: 'A random pitch sounds, and a die decides which syllable of the hexachord it is. Then the six syllables appear in a new order: sing them one after the other, keeping the steps of the hexachord (tone, tone, semitone, tone, tone).',
    icon: () => '<svg viewBox="0 0 160 80" class="score"><g class="stl" stroke-width="2.5" stroke-linecap="round">' +
      '<line x1="22" y1="22" x2="50" y2="10"/><line x1="50" y1="10" x2="78" y2="22"/><line x1="78" y1="22" x2="50" y2="34"/><line x1="50" y1="34" x2="22" y2="22"/>' +
      '<line x1="22" y1="22" x2="22" y2="52"/><line x1="22" y1="52" x2="50" y2="66"/><line x1="50" y1="66" x2="78" y2="52"/><line x1="78" y1="52" x2="78" y2="22"/><line x1="50" y1="34" x2="50" y2="66"/></g>' +
      '<g><text x="96" y="30" font-size="17" font-style="italic">sol</text><text x="96" y="52" font-size="17" font-style="italic">ut</text><text x="124" y="41" font-size="17" font-style="italic">fa</text></g></svg>',
    mount
  });

  /* translations */
  const add = {
    de: {
      'Hexachord permutations': 'Hexachord-Permutationen',
      'A random pitch sounds and a die says which syllable of the hexachord it is. Then sing ut re mi fa sol la in a scrambled order.': 'Ein zufälliger Ton erklingt und ein Würfel bestimmt, welche Silbe des Hexachords er ist. Dann ut re mi fa sol la in durcheinandergewürfelter Reihenfolge singen.',
      '6 syllables · 720 orders': '6 Silben · 720 Reihenfolgen',
      'A random pitch sounds, and a die decides which syllable of the hexachord it is. Then the six syllables appear in a new order: sing them one after the other, keeping the steps of the hexachord (tone, tone, semitone, tone, tone).': 'Ein zufälliger Ton erklingt, und ein Würfel bestimmt, welche Silbe des Hexachords er ist. Dann erscheinen die sechs Silben in neuer Reihenfolge: Sing sie nacheinander und halte dabei die Schritte des Hexachords ein (Ganzton, Ganzton, Halbton, Ganzton, Ganzton).',
      'Throw the die': 'Würfel werfen', 'Hear the pitch': 'Ton hören', 'Hear the answer': 'Lösung hören',
      'Space: hear the pitch · Enter: throw the die': 'Leertaste: Ton hören · Enter: würfeln',
      'A die with the six syllables ut re mi fa sol la': 'Ein Würfel mit den sechs Silben ut re mi fa sol la',
      'Press “Throw the die”. A pitch sounds and the die shows which syllable it is.': 'Drücke „Würfel werfen“. Ein Ton erklingt und der Würfel zeigt, welche Silbe er ist.',
      'The pitch is {syl} ({hz} Hz). Sing the six syllables in the order shown.': 'Der Ton ist {syl} ({hz} Hz). Sing die sechs Silben in der gezeigten Reihenfolge.',
      'Played in the order shown. The frequencies are written under the syllables.': 'In der gezeigten Reihenfolge gespielt. Unter den Silben stehen die Frequenzen.',
      'given': 'vorgegeben', 'This pitch sounded': 'Dieser Ton erklang',
      'Throws this session': 'Würfe in dieser Sitzung',
      'Lowest pitch': 'Tiefster Ton', 'Highest pitch': 'Höchster Ton', 'Tuning of the hexachord': 'Stimmung des Hexachords',
      'Equal temperament': 'Gleichstufig', 'Pythagorean': 'Pythagoreisch', 'Pure (pure thirds and sixths)': 'Rein (reine Terzen und Sexten)',
      'Time between the notes': 'Zeit zwischen den Tönen',
      'The pitch is drawn evenly in musical terms: every octave of the range is equally likely. The other five notes of the hexachord lie around it, so some may fall slightly outside the range.': 'Der Ton wird musikalisch gleichmäßig gezogen: Jede Oktave des Bereichs ist gleich wahrscheinlich. Die anderen fünf Töne des Hexachords liegen darum herum, einige können also etwas außerhalb des Bereichs liegen.'
    },
    fr: {
      'Hexachord permutations': 'Permutations d’hexacorde',
      'A random pitch sounds and a die says which syllable of the hexachord it is. Then sing ut re mi fa sol la in a scrambled order.': 'Une hauteur aléatoire retentit et un dé dit quelle syllabe de l’hexacorde elle est. Chantez ensuite ut re mi fa sol la dans un ordre mélangé.',
      '6 syllables · 720 orders': '6 syllabes · 720 ordres',
      'A random pitch sounds, and a die decides which syllable of the hexachord it is. Then the six syllables appear in a new order: sing them one after the other, keeping the steps of the hexachord (tone, tone, semitone, tone, tone).': 'Une hauteur aléatoire retentit, et un dé décide quelle syllabe de l’hexacorde elle est. Les six syllabes apparaissent ensuite dans un nouvel ordre : chantez-les l’une après l’autre en gardant les pas de l’hexacorde (ton, ton, demi-ton, ton, ton).',
      'Throw the die': 'Lancer le dé', 'Hear the pitch': 'Écouter la hauteur', 'Hear the answer': 'Écouter la solution',
      'Space: hear the pitch · Enter: throw the die': 'Espace : écouter la hauteur · Entrée : lancer le dé',
      'A die with the six syllables ut re mi fa sol la': 'Un dé avec les six syllabes ut re mi fa sol la',
      'Press “Throw the die”. A pitch sounds and the die shows which syllable it is.': 'Appuyez sur « Lancer le dé ». Une hauteur retentit et le dé montre quelle syllabe elle est.',
      'The pitch is {syl} ({hz} Hz). Sing the six syllables in the order shown.': 'La hauteur est {syl} ({hz} Hz). Chantez les six syllabes dans l’ordre indiqué.',
      'Played in the order shown. The frequencies are written under the syllables.': 'Jouées dans l’ordre indiqué. Les fréquences sont écrites sous les syllabes.',
      'given': 'donnée', 'This pitch sounded': 'Cette hauteur a retenti',
      'Throws this session': 'Lancers de cette séance',
      'Lowest pitch': 'Hauteur la plus grave', 'Highest pitch': 'Hauteur la plus aiguë', 'Tuning of the hexachord': 'Accord de l’hexacorde',
      'Equal temperament': 'Tempérament égal', 'Pythagorean': 'Pythagoricien', 'Pure (pure thirds and sixths)': 'Pur (tierces et sixtes pures)',
      'Time between the notes': 'Durée entre les notes',
      'The pitch is drawn evenly in musical terms: every octave of the range is equally likely. The other five notes of the hexachord lie around it, so some may fall slightly outside the range.': 'La hauteur est tirée de façon régulière au sens musical : chaque octave de la plage a la même chance. Les cinq autres notes de l’hexacorde l’entourent ; certaines peuvent donc sortir un peu de la plage.'
    },
    cs: {
      'Hexachord permutations': 'Permutace hexachordu',
      'A random pitch sounds and a die says which syllable of the hexachord it is. Then sing ut re mi fa sol la in a scrambled order.': 'Zazní náhodný tón a kostka určí, kterou slabikou hexachordu je. Pak zazpívej ut re mi fa sol la v pomíchaném pořadí.',
      '6 syllables · 720 orders': '6 slabik · 720 pořadí',
      'A random pitch sounds, and a die decides which syllable of the hexachord it is. Then the six syllables appear in a new order: sing them one after the other, keeping the steps of the hexachord (tone, tone, semitone, tone, tone).': 'Zazní náhodný tón a kostka určí, kterou slabikou hexachordu je. Pak se objeví šest slabik v novém pořadí: zazpívej je jednu po druhé a dodrž kroky hexachordu (tón, tón, půltón, tón, tón).',
      'Throw the die': 'Hodit kostkou', 'Hear the pitch': 'Slyšet tón', 'Hear the answer': 'Slyšet řešení',
      'Space: hear the pitch · Enter: throw the die': 'Mezerník: tón znovu · Enter: hodit kostkou',
      'A die with the six syllables ut re mi fa sol la': 'Kostka se šesti slabikami ut re mi fa sol la',
      'Press “Throw the die”. A pitch sounds and the die shows which syllable it is.': 'Stiskni „Hodit kostkou“. Zazní tón a kostka ukáže, kterou slabikou je.',
      'The pitch is {syl} ({hz} Hz). Sing the six syllables in the order shown.': 'Tón je {syl} ({hz} Hz). Zazpívej šest slabik v zobrazeném pořadí.',
      'Played in the order shown. The frequencies are written under the syllables.': 'Zahráno v zobrazeném pořadí. Pod slabikami jsou frekvence.',
      'given': 'daný', 'This pitch sounded': 'Tento tón zazněl',
      'Throws this session': 'Hody v tomto cvičení',
      'Lowest pitch': 'Nejnižší tón', 'Highest pitch': 'Nejvyšší tón', 'Tuning of the hexachord': 'Ladění hexachordu',
      'Equal temperament': 'Rovnoměrné ladění', 'Pythagorean': 'Pythagorejské', 'Pure (pure thirds and sixths)': 'Čisté (čisté tercie a sexty)',
      'Time between the notes': 'Pauza mezi tóny',
      'The pitch is drawn evenly in musical terms: every octave of the range is equally likely. The other five notes of the hexachord lie around it, so some may fall slightly outside the range.': 'Tón se losuje rovnoměrně z hudebního hlediska: každá oktáva rozsahu je stejně pravděpodobná. Ostatních pět tónů hexachordu leží kolem něj, takže některé mohou být mírně mimo rozsah.'
    }
  };
  for (const l in add) window.EAR_T[l] = Object.assign({}, add[l], window.EAR_T[l] || {});
})();
