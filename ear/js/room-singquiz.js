/* Rooms XII–XIV — three singing exercises that listen to the voice:
   "Complete the scale" (one note of a named scale is left out: sing it),
   "Complete the chord" (one note of a named chord is left out: sing it),
   "Sing the interval" (a note is played; sing the interval above or below it: tempered, pure, with a quarter tone more
   or less, or counted in quarter tones).
   The voice is measured as in "Sing the next note": the microphone is read with YIN (room-sing.js), the note must be held
   in tune for a moment, and the meter shows how far off the voice is. */
'use strict';
(function () {
  const h = E.h, T = E.t, N = E.notation, SG = E.sing, MIC = SG.mic;

  /* ---------- shared ---------- */
  const VOICES = {          // lowest comfortable note (MIDI) of a window of a major tenth
    bass: ['Bass', 40], baritone: ['Baritone', 43], tenor: ['Tenor', 48],
    alto: ['Alto', 55], mezzo: ['Mezzo-soprano', 57], soprano: ['Soprano', 60]
  };
  const UPS = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];      // [letter, alteration], sharps
  const DNS = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]]; // and flats
  const ROOTS = [[0, 0], [0, 1], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const sing0 = E.load('cfg.sing', {});                  // the voice and the tolerance chosen in "Sing the next note" are the starting point
  const BASE = { voice: VOICES[sing0.voice] ? sing0.voice : 'baritone', tol: sing0.tol || 9, hold: .8, live: true, anyOct: true, tim: 'organ' };
  const A4 = () => E.settings.a4 || 440;
  const hz = m => A4() * Math.pow(2, (m - 69) / 12);
  const lowOf = cfg => VOICES[cfg.voice][1];
  /* the name of a MIDI note (may be fractional); flat = spell with flats */
  function nameOf(m, flat, octave) {
    let n = Math.round(m), dev = Math.round((m - n) * 100);
    if (dev === -50) { n -= 1; dev = 50; }
    const sp = (flat ? DNS : UPS)[((n % 12) + 12) % 12];
    return E.noteName({ l: sp[0], a: sp[1], o: 0 }) + (octave === false ? '' : (E.lang === 'fr' ? ' ' : '') + (Math.floor(n / 12) - 1)) + (dev ? ' ' + (dev > 0 ? '+' : '−') + Math.abs(dev) + ' ¢' : '');
  }
  const flatOf = r => r[1] < 0 || r[0] === 3;           // a root spelled with a flat, or F: flats

  if (!document.getElementById('singqcss')) document.head.append(h('style', { id: 'singqcss' }, `
  .singroom .sqprompt{font:600 1.55rem/1.25 var(--serif);min-height:1.25em}
  .singroom .sqsub{font-size:.95rem;color:var(--muted);margin:0}
  .singroom .sqreveal{min-height:1.4em;font-size:1rem}
  .singroom .sqreveal b{font-family:var(--serif)}
  .singroom .pitchrow{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:.95rem}
  .singroom .pitchrow input{width:5.2em;font:inherit;padding:.3rem .4rem;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--fg)}`));

  /* ---------- the engine of one room ---------- */
  function makeRoom(def) {
    const cfg = Object.assign({}, BASE, def.defaults, E.load('cfg.' + def.id, {}));
    const save = () => E.save('cfg.' + def.id, cfg);
    const st = { q: null, state: 'idle', held: 0, gap: 0, mute: 0, cents: null, sung: null, hist: [], hints: 0, msg: '', raf: 0, t1: 0, t2: 0, sess: { n: 0, ok: 0 }, revealed: false };
    const all = E.load('stats.' + def.id, { n: 0, ok: 0 });
    let root = null, keyFn = null;
    const micOn = () => MIC.on();

    function tone(m, t, d, vol) { E.audio.tone(hz(m), t, d, { timbre: cfg.tim, raw: true, vol: vol || .28 }); }
    function muteFor(sec) { st.mute = performance.now() + (sec + .35) * 1000; st.held = 0; st.cents = null; st.sung = null; st.hist = []; }

    /* ---- flow ---- */
    function stopTimers() { clearTimeout(st.t1); clearTimeout(st.t2); }
    function playQ() {
      if (!st.q) return;
      E.audio.stop(); stopTimers();
      const dur = def.play(st.q, cfg, tone);
      st.state = 'play'; muteFor(dur); refresh();
      st.t1 = setTimeout(() => { if (st.state === 'play') { st.state = 'sing'; st.held = 0; st.hist = []; refresh(); } }, dur * 1000);
    }
    function newQ() {
      stopTimers(); E.audio.stop();
      st.q = def.ask(cfg); st.hints = 0; st.msg = ''; st.revealed = false; st.held = 0; st.cents = null; st.sung = null; st.hist = [];
      playQ();
    }
    async function start() {
      E.audio.get();
      if (!micOn()) { const m = await MIC.open(); if (m) { st.msg = m; st.state = 'idle'; refresh(); return; } }
      loop(); newQ();
    }
    function hearTarget() {
      if (!st.q || st.state === 'idle') return;
      st.hints++;
      const t = E.audio.now(); tone(st.q.target, t, 1.2); muteFor(1.2); refresh();
    }
    function showAnswer() {
      if (!st.q || st.state === 'idle') return;
      stopTimers(); E.audio.stop();
      const t = E.audio.now(); tone(st.q.target, t, 1.4);
      if (st.state !== 'done') { st.sess.n++; all.n++; E.save('stats.' + def.id, all); }
      st.state = 'done'; st.revealed = true; st.msg = 'Here is the note.'; muteFor(1.4); refresh();
    }
    function success() {
      stopTimers();
      const t = E.audio.now();
      E.audio.tone(hz(st.q.target), t, .22, { timbre: 'sine', vol: .12, raw: true });
      E.practised();
      st.sess.n++; all.n++;
      if (st.hints === 0) { st.sess.ok++; all.ok++; }
      E.save('stats.' + def.id, all);
      st.state = 'done'; st.revealed = true; st.msg = 'Good! You held the note in tune.'; st.cents = null; st.sung = null; st.mute = performance.now() + 400;
      refresh();
      if (E.settings.autoNext !== false) st.t2 = setTimeout(() => { if (st.state === 'done' && root && document.body.contains(root)) newQ(); }, 2600);
    }
    function loop() {
      cancelAnimationFrame(st.raf);
      let prev = performance.now();
      const frame = now => {
        st.raf = requestAnimationFrame(frame);
        const dt = Math.min(100, now - prev); prev = now;
        if (MIC.lost()) { MIC.close(); st.state = 'idle'; st.q = null; st.msg = ''; refresh(); return; }
        if (st.state !== 'sing' || now < st.mute) { st.cents = null; st.sung = null; meter(); return; }
        const r = MIC.listen();
        if (r) {
          st.hist.push(r.f); if (st.hist.length > 3) st.hist.shift();
          const f = st.hist.slice().sort((a, b) => a - b)[st.hist.length >> 1];
          let c = 1200 * Math.log2(f / hz(st.q.target));
          if (cfg.anyOct) c = ((c + 600) % 1200 + 1200) % 1200 - 600;
          st.cents = c; st.sung = 69 + 12 * Math.log2(f / A4()); st.gap = 0;
          if (Math.abs(c) <= cfg.tol) st.held += dt; else st.held = 0;
        } else {
          st.gap += dt; if (st.gap > 400) { st.held = 0; st.cents = null; st.sung = null; st.hist = []; }
        }
        meter();
        if (st.held >= cfg.hold * 1000) success();
      };
      st.raf = requestAnimationFrame(frame);
    }
    function stopAll() { stopTimers(); cancelAnimationFrame(st.raf); st.raf = 0; E.audio.stop(); }

    /* ---- screen ---- */
    function meter() {
      if (!root) return;
      const dot = root.querySelector('.dot'), fill = root.querySelector('.fill'), info = root.querySelector('.mstat');
      if (!dot) return;
      if (st.cents === null || st.state !== 'sing') {
        dot.style.display = 'none'; fill.style.width = '0';
        if (info) info.innerHTML = st.state === 'sing' ? '<span>' + T('Listening…') + '</span>' : '';
        return;
      }
      const c = st.cents, cl = Math.max(-50, Math.min(50, c));
      dot.style.display = cfg.live ? 'block' : 'none';
      dot.style.left = (50 + cl) + '%'; dot.classList.toggle('in', Math.abs(c) <= cfg.tol);
      fill.style.width = Math.min(100, st.held / (cfg.hold * 10)) + '%';
      if (!info) return;
      const near = Math.round(st.sung), dev = Math.round((st.sung - near) * 100);
      let hint = '';
      const raw = (st.sung - st.q.target) * 100;
      if (!cfg.anyOct && Math.abs(Math.abs(raw) - 1200) < 60) hint = T(raw > 0 ? 'An octave too high' : 'An octave too low');
      else if (Math.abs(c) > cfg.tol) hint = T(c > 0 ? 'higher than the note' : 'lower than the note');
      info.innerHTML = cfg.live ? `<span>${T('You sing')} <b>${nameOf(near, st.q.flat)}</b> (${dev > 0 ? '+' : ''}${dev} ¢)</span><span>${hint}</span>` : '';
    }
    function refresh() {
      if (!root) return;
      const q = st.q, $ = s => root.querySelector(s);
      $('.sqprompt').textContent = q ? def.prompt(q) : '';
      $('.sqsub').textContent = q ? def.sub(q) : T(def.intro);
      const msg = st.state === 'idle' ? (st.msg ? T(st.msg) : T('Press Start. A note is played, then you sing.'))
        : st.state === 'play' ? T('Listen…')
        : st.state === 'done' ? T(st.msg)
        : T(def.singMsg);
      $('.status').textContent = msg;
      $('.sqreveal').innerHTML = q && st.revealed ? def.reveal(q) : '';
      const b = $('#sq-start'); b.textContent = st.state === 'done' ? '▶ ' + T('Next') : st.state === 'idle' ? '🎤 ' + T('Start') : '↻ ' + T('Play again');
      b.onclick = () => st.state === 'done' ? newQ() : st.state === 'idle' ? start() : playQ();
      const live = st.state !== 'idle';
      $('#sq-hear').disabled = !live; $('#sq-show').disabled = !live || st.state === 'done'; $('#sq-next').disabled = !live;
      const pct = st.sess.n ? Math.round(100 * st.sess.ok / st.sess.n) : 0;
      $('.stats').innerHTML = `<span>${T('This session')}${E.colon()}<b>${st.sess.ok} / ${st.sess.n}</b>${st.sess.n ? ' (' + pct + ' %)' : ''}</span><span class="muted">${T('All time')}${E.colon()}${all.ok} / ${all.n}</span>`;
      $('.stats').append(h('button', { type: 'button', class: 'linkish', onclick: () => { st.sess = { n: 0, ok: 0 }; all.n = all.ok = 0; E.save('stats.' + def.id, all); refresh(); } }, T('Reset')));
    }
    const eqText = () => T('Use headphones, or the microphone hears the played notes. Your voice is judged to within a few cents (A = {a4} Hz).', { a4: A4() });
    function setA4(v) {
      if (!(v >= 380 && v <= 500)) return;
      E.settings.a4 = v; E.saveSettings();
      const e = root && root.querySelector('[data-eq]'); if (e) e.textContent = eqText();
    }
    function draw(box) {
      root = box; box.innerHTML = '';
      const meterEl = h('div', { class: 'meter', html: `<div class="zone" style="left:${50 - cfg.tol}%;width:${cfg.tol * 2}%"></div><div class="zero"></div><div class="dot"></div><div class="fill"></div>` });
      const panel = h('div', { class: 'panel' },
        h('div', { class: 'sqprompt', 'aria-live': 'polite' }), h('p', { class: 'sqsub' }),
        meterEl, h('div', { class: 'mstat' }), h('div', { class: 'status', 'aria-live': 'polite' }), h('div', { class: 'sqreveal' }),
        h('div', { class: 'acts' },
          h('button', { id: 'sq-start', class: 'btn primary', type: 'button' }, ''),
          h('button', { id: 'sq-hear', class: 'btn', type: 'button', onclick: hearTarget }, '🔊 ' + T(def.hearLabel)),
          h('button', { id: 'sq-show', class: 'btn', type: 'button', onclick: showAnswer }, T('Show the answer')),
          h('button', { id: 'sq-next', class: 'btn', type: 'button', onclick: newQ }, T('Next question')),
          h('span', { class: 'keys-hint' }, T('Space: play again · Enter: next'))),
        h('div', { class: 'stats' }),
        h('p', { class: 'hint', 'data-eq': 1 }, eqText()));
      const a4in = h('input', { type: 'number', min: 380, max: 500, step: .5, value: A4(), 'aria-label': T('Pitch of a′'), oninput: e => setA4(+e.target.value) });
      const pitch = h('div', { class: 'pitchrow' }, h('span', null, T('Pitch of a′')), a4in, h('span', null, 'Hz'),
        [415, 430, 440, 442, 466].map(v => h('button', { type: 'button', class: 'mini', onclick: () => { a4in.value = v; setA4(v); } }, String(v))),
        h('span', { class: 'hint' }, T('Baroque 415, classical 430, modern 440 to 442, 466 a semitone higher.')));
      const set = h('details', { class: 'settings', open: draw._open || null, ontoggle: e => draw._open = e.target.open },
        h('summary', null, T('Settings')));
      const sb = h('div', { class: 'setbody' });
      def.settings(sb, cfg, save, () => { st.q = null; st.state = 'idle'; stopTimers(); E.audio.stop(); refresh(); });
      sb.append(
        E.selectField(T('Voice'), cfg.voice, Object.keys(VOICES).map(k => ({ v: k, l: T(VOICES[k][0]) + ' (' + nameOf(VOICES[k][1], false) + '–' + nameOf(VOICES[k][1] + 16, false) + ')' })), v => { cfg.voice = v; save(); }),
        E.rangeField(T('Tolerance'), cfg.tol, 4, 38, 1, v => '± ' + v + ' ¢', v => { cfg.tol = v; save(); const z = box.querySelector('.zone'); if (z) { z.style.left = (50 - v) + '%'; z.style.width = (2 * v) + '%'; } }),
        E.rangeField(T('How long to hold the note'), cfg.hold, .3, 2, .1, v => v.toFixed(1) + ' s', v => { cfg.hold = v; save(); }),
        E.checkField(T('Show my pitch live'), cfg.live, v => { cfg.live = v; save(); }),
        E.checkField(T('Accept any octave (sing in the octave that suits you)'), cfg.anyOct, v => { cfg.anyOct = v; save(); }),
        E.selectField(T('Sound of the played notes'), cfg.tim, [{ v: 'organ', l: T('Organ (principal)') }, { v: 'sine', l: T('Sine tone') }, { v: 'piano', l: T('Piano-like') }, { v: 'reed', l: T('Reed') }, { v: 'voice', l: T('Human voice') }], v => { cfg.tim = v; save(); }),
        pitch,
        E.checkField(T('Go on to the next question automatically after a correct answer'), E.settings.autoNext !== false, v => { E.settings.autoNext = v; E.saveSettings(); }),
        E.shareField(def.id));
      set.append(sb);
      box.append(panel, set);
      refresh(); meter();
    }

    E.room({
      id: def.id, num: def.num, title: def.title, desc: def.desc, meta: def.meta, metaVars: def.metaVars, lede: def.lede, icon: def.icon,
      mount(box) {
        box.classList.add('singroom');
        draw(box);
        keyFn = e => {
          if (e.target.closest('input,select,textarea,summary,button')) return;
          if (e.code === 'Space') { e.preventDefault(); if (st.q && st.state !== 'idle') playQ(); else start(); }
          else if (e.key === 'Enter') { e.preventDefault(); if (st.state === 'idle') start(); else newQ(); }
        };
        document.addEventListener('keydown', keyFn);
        if (micOn()) { loop(); }
      },
      leave() { stopAll(); MIC.close(); st.state = 'idle'; st.q = null; root = null; if (keyFn) document.removeEventListener('keydown', keyFn); keyFn = null; }
    });
    (E.singq = E.singq || {})[def.id] = { cfg, state: () => ({ state: st.state, held: st.held, hints: st.hints, sess: st.sess, revealed: st.revealed }), q: () => st.q, hz, skipWait: () => { clearTimeout(st.t1); if (st.state === 'play') { st.state = 'sing'; st.mute = 0; refresh(); } } };
  }

  /* ---------- Complete the scale ---------- */
  (function () {
    const D = E.scaleData, S = D.S, BY = D.BY, GROUPS = D.GROUPS;
    makeRoom({
      id: 'singscale', num: 'XII', title: 'Complete the scale',
      desc: 'A scale is played with one note left out. You are told which scale it is, hear which note is missing and sing it, checked by the microphone to within a few cents.',
      meta: '{n} scales · microphone', metaVars: { n: S.length },
      lede: 'A scale is named and played from a random tonic, with one note left out. Find the missing note by ear and sing it. When you hold it in tune for a moment, it is accepted. Every scale of the Scales room can be used, up to the Messiaen modes and the maqamat with quarter tones.',
      icon: () => N.notesSVG('treble', [{ dia: 28 }, { dia: 29 }, { dia: 30 }, { dia: 32 }, { dia: 33 }, { dia: 34 }], { SP: 8, gap: 2.2, minW: 150 }),
      defaults: { on: ['major', 'natmin', 'harmin', 'melmin'], dir: 'up', tempo: 150, rest: false },
      intro: 'A scale is played with one note missing. Sing that note.',
      singMsg: 'Sing the missing note. Hold it steady.',
      hearLabel: 'Hear the missing note',
      ask(cfg) {
        const ids = cfg.on.length ? cfg.on : ['major'];
        const sc = BY[E.pick(ids)], n = sc.cents.length - 1;
        const low = lowOf(cfg), tonic = low + E.rand(4);
        const k = 1 + E.rand(n - 1);                                   // not the tonic, not the octave
        const dir = cfg.dir === 'random' ? E.pick(['up', 'down']) : cfg.dir;
        const seq = sc.cents.map((c, i) => i === k ? (cfg.rest ? null : undefined) : tonic + c / 100).filter(x => x !== undefined);
        if (dir === 'down') seq.reverse();
        return { sc, tonic, k, seq, dir, target: tonic + sc.cents[k] / 100, flat: Math.random() < .5 };
      },
      play(q, cfg, tone) {
        const t0 = E.audio.now(), d = 60 / cfg.tempo;
        q.seq.forEach((m, i) => { if (m !== null) tone(m, t0 + i * d, d * (i === q.seq.length - 1 ? 2.2 : 1.05)); });
        return q.seq.length * d + .9;
      },
      prompt: q => E.tn(q.sc.name),
      sub: () => T('One note of the scale is missing. Listen, then sing it.'),
      reveal: q => T('Missing note: degree {n} of the scale ({note})', { n: q.k + 1, note: '<b>' + nameOf(q.target, q.flat) + '</b>' }),
      settings(el, cfg, save, rerun) {
        GROUPS.forEach(g => {
          const ids = S.filter(s => s.g === g.id).map(s => s.id);
          el.append(h('div', { class: 'sethead' }, E.tn(g.name), ' ',
            h('button', { type: 'button', class: 'mini', onclick: () => { cfg.on = cfg.on.filter(x => !ids.includes(x)).concat(ids); save(); rerun(); } }, T('all')),
            h('button', { type: 'button', class: 'mini', onclick: () => { cfg.on = cfg.on.filter(x => !ids.includes(x)); save(); rerun(); } }, T('none'))),
            E.chips(S.filter(s => s.g === g.id).map(s => ({ id: s.id, label: E.tn(s.name), on: cfg.on.includes(s.id) })), (id, on) => {
              cfg.on = S.map(s => s.id).filter(x => x === id ? on : cfg.on.includes(x)); save(); rerun();
            }));
          if (g.id === 'maqam') el.append(h('p', { class: 'note' }, T('Maqamat are played in quarter-tone (24-tone equal) approximation, ascending one octave, as given by maqamworld.com. In performance the neutral intervals vary by region, performer and melodic direction. Maqam Saba does not close at the octave.')));
        });
        el.append(
          E.selectField(T('Direction'), cfg.dir, [{ v: 'up', l: T('ascending') }, { v: 'down', l: T('descending') }, { v: 'random', l: T('random direction') }], v => { cfg.dir = v; save(); }),
          E.rangeField(T('Tempo'), cfg.tempo, 60, 300, 10, v => v + ' ' + T('notes per minute'), v => { cfg.tempo = v; save(); }),
          E.checkField(T('Leave a pause where the note is missing (easier)'), cfg.rest, v => { cfg.rest = v; save(); }));
      }
    });
  })();

  /* ---------- Complete the chord ---------- */
  (function () {
    const D = E.chordData, C = D.C, BY = D.BY, GROUPS = D.GROUPS;
    const IVBY = {}; E.INTERVALS.forEach(i => { if (!IVBY[i.semi]) IVBY[i.semi] = i; });
    const what = semi => semi === 0 ? T('the root') : IVBY[semi] ? E.tn(IVBY[semi].name) + ' ' + T('above the root') : semi + ' ' + T('semitones') + ' ' + T('above the root');
    makeRoom({
      id: 'singchord', num: 'XIII', title: 'Complete the chord',
      desc: 'A chord is named and played with one of its notes left out. Hear which note is missing, the fifth, the seventh, a ninth, and sing it.',
      meta: '{n} chord types · microphone', metaVars: { n: C.length },
      lede: 'A chord is named and played, broken and then together, but one of its notes is left out: the fifth of an E major seventh, say. Find the missing note by ear and sing it. When you hold it in tune for a moment, it is accepted. Every chord of the Chords room can be used, from triads to the Prometheus chord.',
      icon: () => N.notesSVG('treble', [{ dia: 30 }, { dia: 32, chord: 1 }, { dia: 36, chord: 1 }], { SP: 9, minW: 150 }),
      defaults: { on: ['maj', 'min', 'dim', 'aug', 'dom7', 'maj7', 'min7', 'hdim7'], how: 'both', rootOk: true },
      intro: 'A chord is played with one note missing. Sing that note.',
      singMsg: 'Sing the missing note. Hold it steady.',
      hearLabel: 'Hear the missing note',
      ask(cfg) {
        const ids = cfg.on.length ? cfg.on : ['maj'];
        const ch = BY[E.pick(ids)];
        const cand = ch.iv.map((x, i) => i).filter(i => i > 0 || cfg.rootOk);
        const k = cand.length ? E.pick(cand) : 1;
        const r = ROOTS[E.rand(ROOTS.length)], span = ch.iv[ch.iv.length - 1], low = lowOf(cfg);
        let root = 43 + ((NAT[r[0]] + r[1] - 43) % 12 + 12) % 12;     // the chosen root, between G2 and F♯3
        if (!cfg.anyOct) {                                             // the missing note must fall in the voice
          for (let g = 0; g < 40; g++) {
            const t = low + E.rand(17), b = t - ch.iv[k];
            if (b >= 33 && b + span <= 90) { root = b; break; }
          }
        }
        const tones = ch.iv.filter((x, i) => i !== k).map(x => root + x);
        const flat = flatOf(r);
        return { ch, k, root, tones, rootName: nameOf(root, flat, false), target: root + ch.iv[k], flat };
      },
      play(q, cfg, tone) {
        let t = E.audio.now(); const step = .32, v = q.tones;
        if (cfg.how === 'arp' || cfg.how === 'both') { v.forEach((m, i) => tone(m, t + i * step, Math.max(.5, (v.length - i) * step + .4), .26)); t += v.length * step + .7; }
        if (cfg.how === 'block' || cfg.how === 'both') { v.forEach(m => tone(m, t, 1.8, .24)); t += 1.8; }
        return t - E.audio.now() + .3;
      },
      prompt: q => T('{name} on {root}', { name: E.tn(q.ch.name), root: q.rootName }),
      sub: () => T('One note of the chord is missing. Listen, then sing it.'),
      reveal: q => T('Missing note: {what} ({note})', { what: what(q.ch.iv[q.k]), note: '<b>' + nameOf(q.target, q.flat, false) + '</b>' }),
      settings(el, cfg, save, rerun) {
        GROUPS.forEach(g => {
          const ids = C.filter(c => c.g === g.id).map(c => c.id);
          el.append(h('div', { class: 'sethead' }, E.tn(g.name), ' ',
            h('button', { type: 'button', class: 'mini', onclick: () => { cfg.on = cfg.on.filter(x => !ids.includes(x)).concat(ids); save(); rerun(); } }, T('all')),
            h('button', { type: 'button', class: 'mini', onclick: () => { cfg.on = cfg.on.filter(x => !ids.includes(x)); save(); rerun(); } }, T('none'))),
            E.chips(C.filter(c => c.g === g.id).map(c => ({ id: c.id, label: E.tn(c.name), on: cfg.on.includes(c.id) })), (id, on) => {
              cfg.on = C.map(c => c.id).filter(x => x === id ? on : cfg.on.includes(x)); save(); rerun();
            }));
        });
        el.append(
          E.selectField(T('Playback'), cfg.how, [{ v: 'both', l: T('broken, then together') }, { v: 'block', l: T('together only') }, { v: 'arp', l: T('broken only') }], v => { cfg.how = v; save(); }),
          E.checkField(T('The root may be the missing note'), cfg.rootOk, v => { cfg.rootOk = v; save(); }));
      }
    });
  })();

  /* ---------- Sing the interval ---------- */
  (function () {
    const IV = E.INTERVALS.filter(i => i.semi > 0), BY = Object.fromEntries(IV.map(i => [i.id, i]));
    const SIMPLE = ['m2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'];
    const PURE = { 1: [16, 15], 2: [9, 8], 3: [6, 5], 4: [5, 4], 5: [4, 3], 6: [45, 32], 7: [3, 2], 8: [8, 5], 9: [5, 3], 10: [9, 5], 11: [15, 8] };
    const EXTRA = [   // pure intervals of the 7th and 11th harmonics
      { ratio: [7, 4], name: { en: 'harmonic seventh (7:4)', de: 'Naturseptime (7:4)', fr: 'septième harmonique (7:4)', cs: 'přirozená septima (7:4)' } },
      { ratio: [7, 5], name: { en: 'septimal tritone (7:5)', de: 'septimaler Tritonus (7:5)', fr: 'triton septimal (7:5)', cs: 'septimální tritón (7:5)' } },
      { ratio: [11, 8], name: { en: 'undecimal fourth (11:8)', de: 'undezimale Quarte (11:8)', fr: 'quarte undécimale (11:8)', cs: 'undecimální kvarta (11:8)' } },
      { ratio: [11, 9], name: { en: 'neutral third (11:9)', de: 'neutrale Terz (11:9)', fr: 'tierce neutre (11:9)', cs: 'neutrální tercie (11:9)' } }];
    const KINDS = [['equal', 'Tempered (equal temperament)'], ['quarter', 'A tempered interval with a quarter tone more or less'], ['steps', 'Counted in quarter tones'], ['pure', 'Pure (just intonation)']];
    const cents = r => 1200 * Math.log2(r[0] / r[1]);
    function pool(cfg) {
      const out = [], on = (cfg.on.length ? cfg.on : SIMPLE).map(id => BY[id]).filter(Boolean);
      if (cfg.kinds.includes('equal')) on.forEach(i => out.push({ c: i.semi * 100, label: E.tn(i.name) }));
      if (cfg.kinds.includes('quarter')) on.forEach(i => {
        if (i.semi * 100 + 50 <= 2400) out.push({ c: i.semi * 100 + 50, label: T('{iv} plus a quarter tone', { iv: E.tn(i.name) }) });
        out.push({ c: i.semi * 100 - 50, label: T('{iv} minus a quarter tone', { iv: E.tn(i.name) }) });
      });
      if (cfg.kinds.includes('steps')) for (let n = 1; n <= cfg.qmax; n++) out.push({ c: n * 50, label: T('{n} × quarter tone', { n }) });
      if (cfg.kinds.includes('pure')) {
        on.forEach(i => {
          const oct = Math.floor(i.semi / 12), b = PURE[i.semi % 12] || [1, 1], r = [b[0] * Math.pow(2, oct), b[1]];
          out.push({ c: cents(r), label: T('{iv} – pure tuning ({ratio})', { iv: E.tn(i.name), ratio: r[0] + ':' + r[1] }) });
        });
        if (cfg.extra) EXTRA.forEach(x => out.push({ c: cents(x.ratio), label: E.tn(x.name) }));
      }
      return out;
    }
    makeRoom({
      id: 'singiv', num: 'XIV', title: 'Sing the interval',
      desc: 'A note is played; sing the interval above or below it, exactly: tempered, pure, with a quarter tone more or less, or counted in quarter tones. The microphone shows how close you are.',
      meta: 'Tempered · pure · quarter tones · microphone',
      lede: 'A note is played and you are asked for an interval above or below it. Sing it exactly: in equal temperament, in pure tuning, a tempered interval with a quarter tone more or less (a fifth and a quarter tone, say), or a number of quarter tones. Like in “Sing the next note”, the meter shows how close your voice is, and the note is accepted when you hold it in tune.',
      icon: () => N.notesSVG('treble', [{ dia: 28 }, { dia: 32 }], { SP: 9, gap: 4, minW: 150 }),
      defaults: { on: SIMPLE.slice(), kinds: ['equal'], dirs: ['up', 'down'], qmax: 16, extra: false, anyOct: false },
      intro: 'A note is played. Sing the interval that is asked for.',
      singMsg: 'Sing the note. Hold it steady.',
      hearLabel: 'Hear the note to sing',
      ask(cfg) {
        const items = pool(cfg), low = lowOf(cfg);
        const it = E.pick(items.length ? items : [{ c: 700, label: E.tn(BY.P5.name) }]);
        const dir = E.pick(cfg.dirs.length ? cfg.dirs : ['up']), sz = it.c / 100;
        let ref = 60, target = 60 + sz * (dir === 'up' ? 1 : -1);
        for (let g = 0; g < 80; g++) {                                // the note to sing in the voice, the played note (a whole semitone) where it can be heard
          const t0 = low + E.rand(17) + (g > 40 ? E.rand(7) - 3 : 0), r = Math.round(dir === 'up' ? t0 - sz : t0 + sz);
          if (r >= 33 && r <= 93) { ref = r; target = dir === 'up' ? r + sz : r - sz; break; }
        }
        return { it, dir, ref, target, flat: Math.random() < .5 };
      },
      play(q, cfg, tone) {
        tone(q.ref, E.audio.now(), 1.3, .3);
        return 1.5;
      },
      prompt: q => T(q.dir === 'up' ? 'Sing {what} above the played note.' : 'Sing {what} below the played note.', { what: q.it.label }),
      sub: q => T('The played note is {note}. Sing the other one.', { note: nameOf(q.ref, q.flat) }),
      reveal: q => T(q.dir === 'up' ? 'The note to sing was {note}, {c} ¢ above the played note.' : 'The note to sing was {note}, {c} ¢ below the played note.', { note: '<b>' + nameOf(q.target, q.flat) + '</b>', c: Math.round(q.it.c * 10) / 10 }),
      settings(el, cfg, save, rerun) {
        el.append(h('div', { class: 'sethead' }, T('Kinds of interval')),
          E.chips(KINDS.map(k => ({ id: k[0], label: T(k[1]), on: cfg.kinds.includes(k[0]) })), (id, on) => { cfg.kinds = KINDS.map(k => k[0]).filter(x => x === id ? on : cfg.kinds.includes(x)); save(); rerun(); }),
          h('div', { class: 'sethead' }, T('Intervals')),
          E.chips(IV.map(i => ({ id: i.id, label: E.tn(i.name), on: cfg.on.includes(i.id) })), (id, on) => { cfg.on = IV.map(i => i.id).filter(x => x === id ? on : cfg.on.includes(x)); save(); rerun(); }),
          h('div', { class: 'presets' },
            h('button', { type: 'button', class: 'mini', onclick: () => { cfg.on = SIMPLE.slice(); save(); rerun(); } }, T('Within the octave')),
            h('button', { type: 'button', class: 'mini', onclick: () => { cfg.on = ['m3', 'M3', 'P4', 'P5', 'P8']; save(); rerun(); } }, T('Beginners')),
            h('button', { type: 'button', class: 'mini', onclick: () => { cfg.on = IV.map(i => i.id); save(); rerun(); } }, T('all'))),
          h('div', { class: 'sethead' }, T('Direction')),
          E.chips([{ id: 'up', label: T('ascending'), on: cfg.dirs.includes('up') }, { id: 'down', label: T('descending'), on: cfg.dirs.includes('down') }],
            (id, on) => { cfg.dirs = ['up', 'down'].filter(x => x === id ? on : cfg.dirs.includes(x)); save(); }),
          E.rangeField(T('Largest number of quarter tones'), cfg.qmax, 2, 48, 1, v => String(v), v => { cfg.qmax = v; save(); }),
          E.checkField(T('Pure intervals: also the 7th and 11th harmonics (7:4, 7:5, 11:8, 11:9)'), cfg.extra, v => { cfg.extra = v; save(); }),
          h('p', { class: 'note' }, T('A quarter tone is 50 cents, half a semitone. In pure tuning the fifth is 702 cents (3:2) and the major third 386 cents (5:4), against 700 and 400 in equal temperament. The note is accepted when your voice is within the tolerance of the exact pitch, so with a small tolerance the difference can be heard and sung.')));
      }
    });
  })();
})();
