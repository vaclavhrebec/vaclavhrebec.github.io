/* Solmization room — "Solmize the melody": a melody on the staff is sung with its syllables; the microphone checks the pitches.
   The page cannot hear syllables, only pitches: if the intervals are right, the syllables were found right. The syllables
   can be shown under the notes (and are always shown at the end). Pitch is read with YIN, octave-free: any octave will do. */
'use strict';
(function () {
  const h = E.h, T = E.t, S = E.solmi, MODES = S.MODES;
  const cfg = Object.assign({ tol: 35, hold: .45, show: false, level: 'single' }, E.load('cfg.solmisong', {}));
  const save = () => E.save('cfg.solmisong', cfg);
  const FMIN = 70, FMAX = 1000;

  /* ---------- microphone (as in the singing room) ---------- */
  const mic = { on: false, stream: null, an: null, raw: null, dec: null, nodes: [], sr: 44100, err: '' };
  async function micStart() {
    if (mic.on) return true;
    const ctx = E.audio.get();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { mic.err = 'This browser cannot use the microphone here.'; return false; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { /* older browsers */ }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (e) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e2) { /* ignore */ }
      mic.err = e && e.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it for this site, then try again.' : 'No microphone could be opened.'; return false;
    }
    mic.stream = stream; mic.on = true; mic.err = '';
    connect(ctx);
    return true;
  }
  function connect(ctx) {
    mic.nodes.forEach(n => { try { n.disconnect(); } catch (e) { /* ignore */ } });
    const stream = mic.stream;
    const src = ctx.createMediaStreamSource(stream);
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 55; hp.Q.value = .7;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; lp.Q.value = .6;
    const an = ctx.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = 0;
    const mute = ctx.createGain(); mute.gain.value = 0;
    src.connect(hp); hp.connect(lp); lp.connect(an); an.connect(mute); mute.connect(ctx.destination);
    Object.assign(mic, { nodes: [src, hp, lp, an, mute], an, stream, sr: ctx.sampleRate / 2, raw: new Float32Array(an.fftSize), dec: new Float32Array(an.fftSize >> 1) });
    mic.ctx = ctx; mic.last = 0;
  }
  /* the phone can take the microphone away while the page is in the background */
  const micLost = () => mic.on && mic.stream.getTracks().every(t => t.readyState === 'ended');
  function micStop() {
    mic.on = false;
    mic.nodes.forEach(n => { try { n.disconnect(); } catch (e) { /* ignore */ } });
    if (mic.stream) mic.stream.getTracks().forEach(t => t.stop());
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ignore */ }
    mic.stream = null; mic.nodes = []; mic.an = null;
  }
  const micOn = () => mic.on || (E.sing && E.sing._f !== undefined);
  function listen() {
    if (E.sing && E.sing._f !== undefined) return E.sing._f ? { f: E.sing._f, clarity: 1 } : null;     // a test hook, as in the singing room
    if (!mic.on) return null;
    const ctx = E.audio.get();                         // also wakes it if the phone has put it to sleep
    if (ctx !== mic.ctx) connect(ctx);                 // a fresh audio context after the page was left
    mic.an.getFloatTimeDomainData(mic.raw);
    let e = 0;
    for (let i = 0; i < mic.dec.length; i++) { const v = (mic.raw[2 * i] + mic.raw[2 * i + 1]) / 2; mic.dec[i] = v; e += v * v; }
    /* strict to start a note, lenient to keep it: otherwise a steady but soft or breathy voice drops in and out */
    const on = mic.last > 0;
    if (Math.sqrt(e / mic.dec.length) < (on ? .003 : .008)) { mic.last = 0; return null; }
    const r = E.sing.yin(mic.dec, mic.sr);
    const ok = r && r.f >= FMIN && r.f <= FMAX && (r.clarity > .8 || (on && r.clarity > .6 && Math.abs(Math.log2(r.f / mic.last)) < 1 / 12));
    mic.last = ok ? r.f : 0;
    return ok ? r : null;
  }

  /* ---------- the game ---------- */
  function newItem() {
    const hex = S.cfg.mode === 'hex';
    if (hex && cfg.level === 'mutation') {
      const it = S.genMutation(), other = it.types[1];
      return { mel: it.mel, notes: it.notes, clef: it.clef, flat: it.flat, labels: S.solLabels(it.sol.path).map(l => Array.isArray(l) ? l.join('=') : l),
        info: T('A melody with mutation: the natural and the {other} hexachord.', { other: T(other) }) };
    }
    const m = MODES[S.cfg.mode], n = m.syl.length, sc = E.pick(hex ? S.HEXG : S.HEP);
    let deg; do { deg = S.melodyWalk(5 + E.rand(4), 0, n - 1, E.rand(n), [-2, -1, 1, 2, -3, 3]); } while (deg.some((d, i) => i && d === deg[i - 1]));
    const notes = deg.map(d => S.spell(sc, d, m.semis));
    return { mel: deg.map(d => sc.b + m.semis[d]), notes, clef: S.pickClef(notes.map(x => x.dia)), labels: deg.map(d => m.syl[d]),
      info: hex ? T('A melody in the {hex} hexachord.', { hex: S.hexName(sc.t) }) : T('A melody in the major scale, with {letter} as do.', { letter: E.noteName({ l: sc.L, a: 0, o: 0 }) }) };
  }

  function mountSing(host) {
    const st = { it: null, state: 'idle', i: 0, held: 0, last: 0, gap: 0, hist: [], mute: 0, raf: 0, t1: 0 };
    const A = E.audio, hz = m => E.mtof(m);
    const stage = h('div', { class: 'solstage' }), task = h('p', { class: 'soltask' });
    const fb = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' }), meter = h('div', { class: 'singmeter muted' }, ' ');
    const bStart = h('button', { type: 'button', class: 'btn primary', onclick: () => start() }, T('Start singing'));
    const bNote = h('button', { type: 'button', class: 'btn', onclick: () => hearNote() }, '▶ ' + T('Hear the note'));
    const bMel = h('button', { type: 'button', class: 'btn', onclick: () => hearAll() }, '▶ ' + T('Hear the melody'));
    const bNext = h('button', { type: 'button', class: 'btn', onclick: () => next() }, T('Next melody'));
    const say = (kind, html) => { fb.className = 'feedback' + (kind ? ' ' + kind : ''); fb.innerHTML = html; };
    const modeSw = S.modeSwitch(() => { levelBtns(); next(); });
    const lvl = h('div', { class: 'seg modeseg', role: 'group' }, [['single', 'One hexachord'], ['mutation', 'With mutation']].map(([v, l]) => h('button', { type: 'button', class: 'mini', 'data-v': v, onclick: () => { cfg.level = v; save(); levelBtns(); next(); } }, T(l))));
    function levelBtns() { lvl.hidden = S.cfg.mode !== 'hex'; lvl.querySelectorAll('button').forEach(b => { const on = b.dataset.v === cfg.level; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
    const chk = E.checkField(T('Show the syllables under the notes'), cfg.show, v => { cfg.show = v; save(); draw(); });

    function draw() {
      const it = st.it, svg0 = stage.querySelector('svg');
      stage.innerHTML = S.staff(it.notes, { labels: cfg.show || st.state === 'done' ? it.labels : null, numbers: true, clef: it.clef, flat: it.flat });
      const svg = stage.querySelector('svg');
      svg.querySelectorAll('.nt').forEach(g => { const i = +g.dataset.i; if (st.state !== 'idle' && i < st.i || st.state === 'done') g.classList.add('ok'); else if (st.state === 'sing' && i === st.i) g.classList.add('on'); });
    }
    function next() {
      stop(); st.it = newItem(); st.state = 'idle'; st.i = 0; st.held = 0; st.hist = [];
      task.textContent = st.it.info + ' ' + T('Sing it with the syllables, note by note. The page listens for the pitches.');
      say('', '<span class="muted">' + T(micOn() ? 'Press “Start singing”. The first note sounds, then it is your turn.' : 'Press “Start singing” and allow the microphone. The first note sounds, then it is your turn.') + '</span>');
      bStart.textContent = T('Start singing'); bStart.disabled = false; meter.textContent = ' ';
      draw();
    }
    function stop() { clearTimeout(st.t1); cancelAnimationFrame(st.raf); st.raf = 0; A.stop(); }
    function tone(m, d) { A.tone(hz(m), A.now(), d, { raw: true }); st.mute = performance.now() + (d + .45) * 1000; }
    function hearNote() { if (st.it) tone(st.it.mel[Math.min(st.i, st.it.mel.length - 1)], 1); }
    function hearAll() {
      stop(); const svg = stage.querySelector('svg'); st.state = st.state === 'sing' ? 'idle' : st.state;
      S.play(st.it.mel, { gap: .6, on: i => { svg.querySelectorAll('.nt').forEach(g => g.classList.toggle('on', +g.dataset.i === i)); }, end: () => draw() });
    }
    async function start() {
      A.get();
      if (!micOn()) { const ok = await micStart(); if (!ok) { say('bad', '<b>' + T('No microphone.') + '</b> ' + T(mic.err || 'No microphone could be opened.')); return; } }
      stop(); st.state = 'ref'; st.i = 0; st.held = 0; st.hist = []; draw();
      bStart.textContent = T('Start again');
      tone(st.it.mel[0], 1.0); say('', '<span class="muted">' + T('The first note sounds…') + '</span>');
      st.t1 = setTimeout(() => { st.state = 'sing'; draw(); say('', T('Sing note {n}.', { n: 1 })); loop(); }, 1300);
    }
    function loop() {
      cancelAnimationFrame(st.raf); let prev = performance.now();
      const frame = now => {
        st.raf = requestAnimationFrame(frame);
        if (!host.isConnected) return stop();
        const dt = Math.min(100, now - prev); prev = now;
        if (micLost()) { micStop(); return next(); }
        if (st.state !== 'sing' || now < st.mute) { return; }
        const r = listen(), target = hz(st.it.mel[st.i]);
        if (r) {
          st.hist.push(r.f); if (st.hist.length > 3) st.hist.shift();
          const f = st.hist.slice().sort((a, b) => a - b)[st.hist.length >> 1];
          let c = 1200 * Math.log2(f / target); c = ((c + 600) % 1200 + 1200) % 1200 - 600;       // octave-free
          st.gap = 0;
          meter.textContent = (Math.abs(c) <= cfg.tol ? '● ' : '○ ') + (c > 0 ? '+' : c < 0 ? '−' : '') + Math.abs(Math.round(c)) + ' ¢';
          if (Math.abs(c) <= cfg.tol) st.held += dt; else st.held = 0;
        } else { st.gap += dt; if (st.gap > 400) { st.held = 0; st.hist = []; meter.textContent = ' '; } }
        if (st.held >= cfg.hold * 1000) {
          st.i++; st.held = 0; st.hist = []; st.mute = now + 250;
          if (st.i >= st.it.mel.length) {
            st.state = 'done'; E.practised(); draw(); meter.textContent = ' ';
            say('ok', '<b>' + T('Well sung.') + '</b> ' + st.it.labels.map(l => '<i class="sylw">' + l + '</i>').join(' ')); bStart.textContent = T('Sing it again'); return stop();
          }
          draw(); say('', T('Sing note {n}.', { n: st.i + 1 }));
        }
      };
      st.raf = requestAnimationFrame(frame);
    }
    const set = h('details', { class: 'settings' }, h('summary', null, T('Settings')), h('div', { class: 'setbody' },
      E.rangeField(T('Tolerance'), cfg.tol, 10, 60, 5, v => '±' + v + ' ¢', v => { cfg.tol = v; save(); }),
      E.rangeField(T('Hold each note for'), cfg.hold, .2, 1.2, .05, v => v.toFixed(2) + ' s', v => { cfg.hold = v; save(); }),
      h('p', { class: 'note' }, T('Any octave will do: sing where your voice is comfortable. The page checks the pitches only; the syllables are for you. Use headphones so that the played note does not disturb the microphone.'))));
    S.singState = () => ({ mel: st.it.mel, i: st.i, state: st.state });   // for tests
    next(); levelBtns();
    host.append(h('div', { class: 'panel solmi' }, modeSw, lvl, task, stage, meter, h('div', { class: 'acts' }, bStart, bNote, bMel, bNext, chk), fb), set);
    return { keys: e => { if (e.target.closest('input,select,textarea,summary,button')) return; if (e.code === 'Space') { e.preventDefault(); hearNote(); } else if (e.key === 'Enter') { e.preventDefault(); start(); } },
      leave() { stop(); micStop(); } };
  }
  S.games.push({ id: 'sing', title: 'Solmize the melody', mount: mountSing });
})();
