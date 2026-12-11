/* The Tuner — Room IX of the Tuning Lab: pitch model, sound, microphone, keyboard, tuning plan and tables. */
(function () {
  'use strict';
  const {t, h, $} = window.LAB;
  const lg = x => 1200 * Math.log2(x);
  const mod = (a, n) => ((a % n) + n) % n;
  const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const T = window.TUNER_T, GROUPS = window.TUNER_GROUPS;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ---------- settings ---------- */
  const S = Object.assign({temp: 'equal', root: 0, refNote: 69, refHz: 440, fine: 0, stretch: 0, wave: 'organ', vol: 60, inst: 'chrom', octave: 4, custom: null, edo: 31, scl: ''}, store.get('tuner') || {});
  const q = new URL(location.href).searchParams;
  if (q.get('t')) S.temp = q.get('t');
  if (q.get('root') != null) S.root = mod(parseInt(q.get('root'), 10) || 0, 12);
  if (+q.get('n') > 0 && +q.get('n') < 128) { S.refNote = Math.round(+q.get('n')); }
  if (+q.get('f') >= 8 && +q.get('f') <= 4000) S.refHz = +q.get('f');
  const save = () => store.set('tuner', S);

  /* ---------- the current tuning ---------- */
  function parseScl(text) {
    const lines = text.split(/\r?\n/).map(s => s.trim()).filter(s => !s.startsWith('!'));
    const name = lines.shift() || 'Scala';
    while (lines.length && !lines[0]) lines.shift();
    const n = parseInt(lines.shift(), 10);
    if (!(n >= 1 && n <= 128)) return null;
    const v = lines.filter(Boolean).slice(0, n).map(s => {
      const x = s.split(/\s+/)[0];
      if (x.includes('.')) return parseFloat(x);
      const [a, b] = x.split('/').map(Number);
      return a > 0 && (b === undefined || b > 0) ? lg(a / (b || 1)) : NaN;
    });
    if (v.length !== n || v.some(x => !isFinite(x)) || !(v[n - 1] > 0)) return null;
    return {name, c: [0, ...v.slice(0, -1)], period: v[n - 1]};
  }
  let cur;
  function build() {
    let base = null;
    if (S.temp === 'custom' && S.custom) base = {name: t('My temperament'), who: '', c: S.custom.map((d, i) => i * 100 + d - S.custom[0]), note: ''};
    else if (S.temp === 'edo') base = {name: t('{n} equal parts', {n: S.edo}), who: '', c: Array.from({length: S.edo}, (_, i) => i * 1200 / S.edo), note: t('Each key is one step of the division.')};
    else if (S.temp === 'scala') { const s = parseScl(S.scl); if (s) base = {name: s.name, who: 'Scala', c: s.c, period: s.period, note: ''}; }
    if (!base) base = T.find(x => x.id === S.temp) || T[0];
    if (base === T[0]) S.temp = 'equal';
    const n = base.c.length, period = base.period || 1200, twelve = n === 12 && Math.abs(period - 1200) < .01;
    let c = base.c;
    if (twelve) c = Array.from({length: 12}, (_, pc) => { const j = mod(pc - S.root, 12); return base.c[j] + 100 * S.root - (j + S.root >= 12 ? 1200 : 0); });
    cur = {name: t(base.name), who: t(base.who || ''), note: t(base.note || ''), c, n, period, twelve};
  }
  /* cents of key m (MIDI number) on an arbitrary common scale */
  function abs(m) {
    const o = cur.twelve ? 0 : 60;
    return Math.floor((m - o) / cur.n) * cur.period + cur.c[mod(m - o, cur.n)];
  }
  const freq = m => S.refHz * Math.pow(2, (abs(m) - abs(S.refNote) + S.fine + S.stretch * (m - S.refNote) / cur.n) / 1200);
  function name(m) {
    if (!cur.twelve) { const d = mod(m - 60, cur.n), o = Math.floor((m - 60) / cur.n); return d + (o > 0 ? '′'.repeat(o) : o < 0 ? '͵'.repeat(-o) : ''); }
    const p = NAMES[mod(m, 12)], o = Math.floor(m / 12) - 1;   /* Helmholtz: C, c, c′ */
    if (o >= 3) return p.toLowerCase() + '′'.repeat(o - 3);
    return o === 2 ? p : p + '͵'.repeat(2 - o);
  }
  /* cents away from equal temperament, counted from a′ = 0 */
  const dev = m => abs(m) - abs(69) - (m - 69) * 100;
  const hz = f => f.toFixed(f < 100 ? 3 : 2);
  const sgn = (x, d = 1) => (Math.abs(x) < .05 ? '0' : (x > 0 ? '+' : '−') + Math.abs(x).toFixed(d));

  /* ---------- sound ---------- */
  const SPEC = {
    organ: [1, .55, .38, .22, .16, .1, .07, .05], flute: [1, .04, .22, .02, .07, .01, .02], reed: [1, .8, .7, .6, .5, .45, .4, .35, .3, .26, .22, .18],
    harpsichord: [1, .9, .75, .7, .6, .55, .45, .4, .32, .28, .22, .18, .14, .12], lute: [1, .62, .4, .22, .2, .1, .08, .05, .03],
    strings: [1, .5, .33, .25, .2, .17, .14, .12, .1, .08], voice: [1, .7, .32, .38, .2, .12, .08, .05],
  };
  const WAVES = [['sine', 'Sine', .5], ['triangle', 'Triangle', .45], ['square', 'Square', .14], ['sawtooth', 'Sawtooth', .16], ['organ', 'Organ principal', .3], ['flute', 'Organ flute', .36],
    ['reed', 'Reed', .2], ['harpsichord', 'Harpsichord', .3], ['lute', 'Lute', .36], ['strings', 'Viol', .25], ['voice', 'Voice', .28]];
  const PLUCK = {harpsichord: 2.2, lute: 1.5};
  let ctx = null, master = null;
  const periodic = {}, voices = new Map();   /* id -> {o, g, m} */
  function ac() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 6;
      master = ctx.createGain(); master.connect(comp); comp.connect(ctx.destination); setVol();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function setVol() { if (master) master.gain.setTargetAtTime(Math.pow(S.vol / 100, 1.6) * 1.5, ctx.currentTime, .02); }
  function setWave(o) {
    if (!SPEC[S.wave]) { o.type = S.wave; return; }
    if (!periodic[S.wave]) {
      const a = SPEC[S.wave], re = new Float32Array(a.length + 1), im = new Float32Array(a.length + 1);
      a.forEach((x, i) => { im[i + 1] = x; });
      periodic[S.wave] = ctx.createPeriodicWave(re, im);
    }
    o.setPeriodicWave(periodic[S.wave]);
  }
  function on(id, m) {
    off(id);
    const c = ac(), now = c.currentTime, o = c.createOscillator(), g = c.createGain();
    const level = (WAVES.find(w => w[0] === S.wave) || WAVES[4])[2];
    setWave(o); o.frequency.value = freq(m); o.connect(g); g.connect(master);
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(level, now + (PLUCK[S.wave] ? .004 : .03));
    if (PLUCK[S.wave]) g.gain.setTargetAtTime(level * .12, now + .005, PLUCK[S.wave]);
    o.start();
    voices.set(id, {o, g, m});
    sounding();
  }
  function off(id) {
    const v = voices.get(id);
    if (!v) return;
    voices.delete(id);
    const now = ctx.currentTime;
    v.g.gain.cancelScheduledValues(now); v.g.gain.setValueAtTime(v.g.gain.value, now); v.g.gain.setTargetAtTime(0, now, .03); v.o.stop(now + .25);
    sounding();
  }
  function stopAll() { [...voices.keys()].forEach(off); stopClicks(); latched.clear(); sustained.clear(); }
  function retune() { voices.forEach(v => v.o.frequency.setTargetAtTime(freq(v.m), ctx.currentTime, .01)); }

  /* show which keys, pads and plan lines are sounding */
  function sounding() {
    const keys = new Set(), ids = new Set(voices.keys());
    voices.forEach((v, id) => { if (/^(k|c|m):/.test(id)) keys.add(v.m); });
    document.querySelectorAll('#piano .k').forEach(e => e.classList.toggle('on', keys.has(+e.dataset.m)));
    document.querySelectorAll('#pads button').forEach(b => b.setAttribute('aria-pressed', ids.has(b.dataset.id)));
    document.querySelectorAll('#plan button[data-pair]').forEach(b => b.setAttribute('aria-pressed', ids.has('p:' + b.dataset.pair + ':0')));
    const ms = [...keys].sort((a, b) => a - b), el = $('#ivl');
    el.textContent = '';
    ms.forEach((m, i) => {
      if (!i) return;
      const lo = ms[0], c = lg(freq(m) / freq(lo)), r = window.LAB.nearestRatio(c);
      const b = window.LAB.beats(freq(lo), freq(m), r.a, r.b);
      el.append(h('span', {class: 'chip'}, `${name(lo)}–${name(m)}: ${c.toFixed(1)} c · ${r.a}:${r.b} ${sgn(c - lg(r.a / r.b))} c · ${b.toFixed(1)} ${t('beats/s')}`));
    });
    awake();
  }
  let lock = null;
  async function awake() {
    const want = voices.size > 0 || mic.on;
    try {
      if (want && !lock && navigator.wakeLock) { lock = true; lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
      else if (!want && lock && lock.release) { await lock.release(); lock = null; }
    } catch (e) { lock = null; }
  }

  /* ---------- reference tones ---------- */
  const INST = [
    ['chrom', 'All twelve notes', null],
    ['lute6', 'Renaissance lute in G, 6 courses', [43, 48, 53, 57, 62, 67]],
    ['lute7', 'Renaissance lute in G, 7 courses', [41, 43, 48, 53, 57, 62, 67]],
    ['lute8', 'Renaissance lute in G, 8 courses', [38, 41, 43, 48, 53, 57, 62, 67]],
    ['lute10', 'Renaissance lute in G, 10 courses', [36, 38, 39, 41, 43, 48, 53, 57, 62, 67]],
    ['luteA', 'Lute in A, 6 courses', [45, 50, 55, 59, 64, 69]],
    ['bar11', 'Baroque lute, d minor, 11 courses', [36, 38, 40, 41, 43, 45, 50, 53, 57, 62, 65]],
    ['bar13', 'Baroque lute, d minor, 13 courses', [33, 35, 36, 38, 40, 41, 43, 45, 50, 53, 57, 62, 65]],
    ['theorbo', 'Theorbo in A, 14 courses', [31, 33, 35, 36, 38, 40, 41, 43, 45, 50, 55, 59, 52, 57]],
    ['vihuela', 'Vihuela in G', [43, 48, 53, 57, 62, 67]],
    ['bguitar', 'Baroque guitar', [57, 62, 55, 59, 64]],
    ['guitar', 'Guitar', [40, 45, 50, 55, 59, 64]],
    ['treble', 'Treble viol', [50, 55, 60, 64, 69, 74]],
    ['tenor', 'Tenor viol', [43, 48, 53, 57, 62, 67]],
    ['bass', 'Bass viol', [38, 43, 48, 52, 57, 62]],
    ['violone', 'Violone in G', [31, 36, 41, 45, 50, 55]],
    ['violin', 'Violin / mandolin', [55, 62, 69, 76]],
    ['viola', 'Viola', [48, 55, 62, 69]],
    ['cello', 'Cello', [36, 43, 50, 57]],
    ['dbass', 'Double bass', [28, 33, 38, 43]],
    ['uke', 'Ukulele', [67, 60, 64, 69]],
  ];
  const instrument = () => (cur.twelve && INST.find(x => x[0] === S.inst)) || INST[0];
  function padNotes() {
    const i = instrument();
    if (i[2]) return i[2];
    const start = cur.twelve ? 12 * (S.octave + 1) : 60 + (S.octave - 4) * cur.n;
    return Array.from({length: cur.n}, (_, k) => start + k);
  }
  function drawPads() {
    const box = $('#pads'), list = padNotes(), strings = !!instrument()[2];
    $('#octFld').hidden = strings; $('#inst').disabled = !cur.twelve;
    box.textContent = '';
    list.forEach((m, i) => {
      const id = 'd:' + i;
      box.append(h('button', {type: 'button', class: 'btn', 'data-id': id, onclick: () => {
        if (voices.has(id)) return off(id);
        if ($('#solo').checked) [...voices.keys()].filter(k => k.startsWith('d:')).forEach(off);
        on(id, m);
        if ($('#target').value !== 'auto') $('#target').value = String(m);
      }},
        h('b', {text: name(m)}), strings ? h('small', {text: t('course {n}', {n: list.length - i})}) : null,
        h('small', {text: hz(freq(m)) + ' Hz'}), h('small', {text: sgn(dev(m)) + ' c'})));
    });
    sounding();
  }

  /* ---------- keyboard ---------- */
  let octShift = 0, holding = false, midiPedal = false;
  const latched = new Set(), sustained = new Set(), pointers = new Map();
  const press = (id, m) => {
    if (holding) { const k = 'k:' + m; if (latched.has(k)) { latched.delete(k); off(k); } else { latched.add(k); on(k, m); } return; }
    on(id, m);
  };
  function drawPiano() {
    const box = $('#piano');
    box.textContent = '';
    box.classList.toggle('steps', !cur.twelve);
    const nOct = box.clientWidth < 620 ? 2 : 4;
    if (!cur.twelve) {
      for (let m = 60 + octShift * cur.n; m <= 60 + (octShift + 1) * cur.n; m++) box.append(h('div', {class: 'k', 'data-m': m, text: name(m)}));
    } else {
      const first = (nOct === 2 ? 60 : 48) + 12 * octShift, last = first + 12 * nOct, whites = 7 * nOct + 1;
      let w = 0;
      for (let m = first; m <= last; m++) {
        const black = [1, 3, 6, 8, 10].includes(mod(m, 12));
        const e = h('div', {class: 'k ' + (black ? 'b' : 'w'), 'data-m': m, title: name(m) + ' · ' + hz(freq(m)) + ' Hz', text: mod(m, 12) === 0 ? name(m) : ''});
        e.style.width = (black ? .62 : 1) * 100 / whites + '%';
        e.style.left = (black ? w - .31 : w) * 100 / whites + '%';
        if (!black) w++;
        box.append(e);
      }
    }
    sounding();
  }
  const piano = $('#piano');
  const keyAt = ev => { const e = document.elementFromPoint(ev.clientX, ev.clientY); return e && e.parentNode === piano ? +e.dataset.m : null; };
  piano.addEventListener('pointerdown', ev => {
    const m = keyAt(ev); if (m == null) return;
    ev.preventDefault(); try { piano.releasePointerCapture(ev.pointerId); } catch (e) {}
    pointers.set(ev.pointerId, m); press('c:' + ev.pointerId, m);
  });
  window.addEventListener('pointermove', ev => {
    if (!pointers.has(ev.pointerId) || holding) return;
    const m = keyAt(ev);
    if (m != null && m !== pointers.get(ev.pointerId)) { pointers.set(ev.pointerId, m); on('c:' + ev.pointerId, m); }
  });
  const up = ev => { if (pointers.delete(ev.pointerId) && ctx) off('c:' + ev.pointerId); };
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);

  const CODES = ['KeyZ', 'KeyS', 'KeyX', 'KeyD', 'KeyC', 'KeyV', 'KeyG', 'KeyB', 'KeyH', 'KeyN', 'KeyJ', 'KeyM'];
  const CODES2 = ['KeyQ', 'Digit2', 'KeyW', 'Digit3', 'KeyE', 'KeyR', 'Digit5', 'KeyT', 'Digit6', 'KeyY', 'Digit7', 'KeyU', 'KeyI', 'Digit9', 'KeyO', 'Digit0', 'KeyP'];
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') return stopAll();
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat || /^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName)) return;
    let k = CODES.indexOf(ev.code);
    if (k < 0) { k = CODES2.indexOf(ev.code); if (k < 0) return; k += cur.twelve ? 12 : cur.n; }
    ev.preventDefault();
    press('c:' + ev.code, (cur.twelve ? 48 + 12 * octShift : 60 + octShift * cur.n) + k);
  });
  document.addEventListener('keyup', ev => { if (ctx) off('c:' + ev.code); });
  window.addEventListener('blur', () => { if (ctx) [...voices.keys()].filter(k => k.startsWith('c:')).forEach(off); });

  async function connectMidi() {
    const msg = $('#midiMsg');
    if (!navigator.requestMIDIAccess) { msg.textContent = t('This browser has no MIDI support (try Chrome, Edge or Firefox).'); return; }
    try {
      const access = await navigator.requestMIDIAccess();
      ac();
      const wire = () => {
        const names = [];
        access.inputs.forEach(i => { names.push(i.name); i.onmidimessage = midiIn; });
        msg.textContent = names.length ? t('Connected: {n}', {n: names.join(', ')}) : t('No MIDI keyboard found. Plug one in.');
      };
      access.onstatechange = wire; wire();
    } catch (e) { msg.textContent = t('MIDI access was refused.'); }
  }
  function midiIn(ev) {
    const [s, a, b] = ev.data, type = s & 0xf0, id = 'm:' + a;
    if (type === 0x90 && b > 0) { sustained.delete(id); on(id, a); }
    else if (type === 0x80 || type === 0x90) { if (midiPedal) sustained.add(id); else off(id); }
    else if (type === 0xb0 && a === 64) { midiPedal = b >= 64; if (!midiPedal) { sustained.forEach(off); sustained.clear(); } }
  }

  /* ---------- setting the temperament ---------- */
  let clickTimer = null, clickBtn = null;
  function stopClicks() { clearInterval(clickTimer); clickTimer = null; if (clickBtn) clickBtn.setAttribute('aria-pressed', false); clickBtn = null; }
  function clicks(rate, btn) {
    if (clickBtn === btn) return stopClicks();
    stopClicks();
    const c = ac(); let next = c.currentTime + .1;
    const tick = () => {
      while (next < c.currentTime + .2) {
        const o = c.createOscillator(), g = c.createGain();
        o.frequency.value = 2200; o.connect(g); g.connect(master);
        g.gain.setValueAtTime(.18, next); g.gain.exponentialRampToValueAtTime(.001, next + .035);
        o.start(next); o.stop(next + .04);
        next += 1 / rate;
      }
    };
    tick(); clickTimer = setInterval(tick, 50); clickBtn = btn; btn.setAttribute('aria-pressed', true);
  }
  const inBearing = pc => 53 + mod(pc - 5, 12);   /* f … e′ */
  function drawPlan() {
    stopClicks();
    if (ctx) [...voices.keys()].filter(k => k.startsWith('p:')).forEach(off);
    $('#planSec').hidden = !cur.twelve;
    if (!cur.twelve) return;
    const size = pc => mod(cur.c[mod(pc + 7, 12)] - cur.c[pc], 1200);
    /* leave the most impure fifth to the end, as the check */
    let wolf = 8;
    for (let k = 0; k < 12; k++) { const pc = mod(8 + 7 * k, 12); if (Math.abs(size(pc) - lg(1.5)) > Math.abs(size(wolf) - lg(1.5)) + .01) wolf = pc; }
    const chain = Array.from({length: 12}, (_, k) => mod(wolf + 7 * (k + 1), 12));
    const start = mod(S.refNote, 12), p = chain.indexOf(start);
    const steps = [];
    for (let i = p + 1; i < 12; i++) steps.push([chain[i - 1], chain[i]]);
    for (let i = p - 1; i >= 0; i--) steps.push([chain[i + 1], chain[i]]);
    steps.push([wolf, mod(wolf + 7, 12), true]);

    const table = $('#plan');
    table.textContent = '';
    table.append(h('thead', {}, h('tr', {}, ['', t('Interval'), t('Tune (Hz)'), t('from pure (c)'), t('beats/s'), '', ''].map(x => h('th', {text: x})))));
    const body = h('tbody');
    const row = (num, ma, mb, label, check) => {
      const lo = Math.min(ma, mb), hi = Math.max(ma, mb), fifth = hi - lo === 7;
      const f1 = freq(lo), f2 = freq(hi), pure = fifth ? [3, 2] : [4, 3];
      const d = lg(f2 / f1) - lg(pure[0] / pure[1]), b = window.LAB.beats(f1, f2, pure[0], pure[1]);
      const how = Math.abs(d) < .3 ? t('pure') : d < 0 ? t('narrow') : t('wide');
      const pair = String(body.children.length);
      const listen = h('button', {type: 'button', class: 'btn', 'data-pair': pair, 'aria-pressed': 'false', text: t('Listen'), onclick: () => {
        const playing = voices.has('p:' + pair + ':0');
        [...voices.keys()].filter(k => k.startsWith('p:')).forEach(off); stopClicks();
        if (!playing) { on('p:' + pair + ':0', lo); on('p:' + pair + ':1', hi); }
      }});
      const tick = b >= .2 && b <= 12 && Math.abs(d) >= .3 ? h('button', {type: 'button', class: 'btn', 'aria-pressed': 'false', text: t('Clicks'), onclick: e => clicks(b, e.currentTarget)}) : null;
      body.append(h('tr', {},
        h('th', {}, h('label', {class: 'chk'}, h('input', {type: 'checkbox', 'aria-label': t('done'), onchange: e => e.target.closest('tr').classList.toggle('done', e.target.checked)}), num)),
        h('td', {text: label + (check ? ' · ' + t('check') : '')}),
        h('td', {text: name(mb) + '  ' + hz(freq(mb))}),
        h('td', {class: Math.abs(d) < .3 ? 'pure' : Math.abs(d) > 12 ? 'warn' : '', text: sgn(d) + ' ' + how}),
        h('td', {text: Math.abs(d) < .3 ? '0' : b.toFixed(2)}),
        h('td', {}, listen), h('td', {}, tick)));
    };
    const first = inBearing(start);
    body.append(h('tr', {}, h('th', {text: '1'}), h('td', {text: t('from your pitch source')}), h('td', {text: name(first) + '  ' + hz(freq(first))}), h('td'), h('td'),
      h('td', {}, h('button', {type: 'button', class: 'btn', text: t('Listen'), onclick: () => { if (voices.has('p:ref')) off('p:ref'); else on('p:ref', first); }})), h('td')));
    steps.forEach(([a, b, check], i) => {
      const ma = inBearing(a), mb = inBearing(b);
      row(String(i + 2), ma, mb, `${name(ma)} → ${name(mb)} · ${Math.abs(ma - mb) === 7 ? t('fifth') : t('fourth')} ${mb > ma ? t('up') : t('down')}`, check);
    });
    table.append(body);
  }

  /* ---------- tables and export ---------- */
  const octaves = () => (cur.twelve ? [1, 2, 3, 4, 5, 6].map(o => ({label: ['C͵', 'C', 'c', 'c′', 'c″', 'c‴'][o - 1], start: 12 * (o + 1)}))
    : [-2, -1, 0, 1, 2].map(o => ({label: String(o), start: 60 + o * cur.n})));
  const caption = () => `${cur.name}${cur.twelve && S.root ? ' · ' + t('starting on {n}', {n: NAMES[S.root]}) : ''} · ${name(S.refNote)} = ${(+S.refHz).toFixed(2)} Hz${S.fine ? ' ' + sgn(S.fine) + ' c' : ''}${S.stretch ? ' · ' + t('Octave stretch') + ' ' + S.stretch + ' c' : ''}`;
  function rows() {
    const oc = octaves();
    const head = [t('Note'), t('cents above first note'), t('from equal (c)'), ...oc.map(o => o.label + ' (Hz)')];
    const body = Array.from({length: cur.n}, (_, i) => {
      const m = oc[Math.min(3, oc.length - 1)].start + i, m0 = m - i;
      return [cur.twelve ? NAMES[i] : String(i), (abs(m) - abs(m0)).toFixed(2), cur.twelve ? sgn(dev(m), 2) : '–', ...oc.map(o => hz(freq(o.start + i)))];
    });
    return [head, ...body];
  }
  function drawTables() {
    $('#caption').textContent = caption();
    const [head, ...body] = rows();
    const tb = $('#pitches');
    tb.textContent = '';
    tb.append(h('thead', {}, h('tr', {}, head.map(x => h('th', {text: x})))), h('tbody', {}, body.map(r => h('tr', {}, r.map((x, i) => h(i ? 'td' : 'th', {text: x}))))));
    $('#ivSec').hidden = !cur.twelve;
    if (!cur.twelve) return;
    const iv = $('#ivs');
    iv.textContent = '';
    iv.append(h('thead', {}, h('tr', {}, h('th'), NAMES.map(x => h('th', {text: x})))));
    iv.append(h('tbody', {}, [['Fifths', 7, 3, 2], ['Major thirds', 4, 5, 4], ['Minor thirds', 3, 6, 5]].map(([label, k, a, b]) => h('tr', {}, h('th', {text: t(label)}),
      NAMES.map((_, pc) => {
        const m = 60 + pc, d = lg(freq(m + k) / freq(m)) - lg(a / b) - S.stretch * k / 12;
        return h('td', {class: Math.abs(d) < .3 ? 'pure' : Math.abs(d) > 25 ? 'warn' : ''}, h('div', {text: sgn(d)}), h('small', {text: window.LAB.beats(freq(m), freq(m + k), a, b).toFixed(1)}));
      })))));
  }
  function download(filename, text) {
    const a = h('a', {href: URL.createObjectURL(new Blob([text], {type: 'text/plain;charset=utf-8'})), download: filename});
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const slug = () => (S.temp === 'edo' ? 'edo' + S.edo : S.temp);
  $('#csv').addEventListener('click', () => {
    const out = [['note', 'midi', 'hz', 'cents_from_equal']];
    for (let m = 21; m <= 108; m++) out.push([name(m), m, freq(m).toFixed(4), cur.twelve ? dev(m).toFixed(2) : '']);
    download('pitches-' + slug() + '.csv', '﻿# ' + caption() + '\n' + out.map(r => r.join(',')).join('\n') + '\n');
  });
  $('#scl').addEventListener('click', () => {
    const o = cur.twelve ? 0 : 60;
    const list = Array.from({length: cur.n}, (_, i) => (i === cur.n - 1 ? abs(o) + cur.period - abs(o) : abs(o + i + 1) - abs(o)).toFixed(5));
    download(slug() + '.scl', `! ${slug()}.scl\n!\n${cur.name}${cur.twelve && S.root ? ' (from ' + NAMES[S.root] + ')' : ''}\n ${cur.n}\n!\n${list.map(x => ' ' + x).join('\n')}\n`);
  });
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); $('#expMsg').textContent = t('Copied.'); }
    catch (e) { $('#expMsg').textContent = t('Copying is not possible here.'); }
  }
  $('#copy').addEventListener('click', () => copy(caption() + '\n' + rows().map(r => r.join('\t')).join('\n')));
  $('#print').addEventListener('click', () => window.print());
  $('#link').addEventListener('click', () => {
    const u = new URL(location.href);
    if (['custom', 'scala', 'edo'].includes(S.temp)) { $('#expMsg').textContent = t('Links work for the library temperaments only.'); return; }
    u.searchParams.set('t', S.temp); u.searchParams.set('root', S.root); u.searchParams.set('n', S.refNote); u.searchParams.set('f', (+S.refHz).toFixed(2));
    copy(u.href);
  });

  /* ---------- microphone ---------- */
  const mic = {on: false, stream: null, an: null, src: null, buf: null, hist: [], cents: null, phase: 0, last: 0, raf: 0, at: 0, quiet: 0};
  /* YIN (de Cheveigné and Kawahara 2002): a coarse pass on a decimated signal, then refinement at the full rate */
  function pitch(x, sr) {
    let rms = 0;
    for (let i = x.length - 4096; i < x.length; i++) rms += x[i] * x[i];
    if (Math.sqrt(rms / 4096) < .004) return null;
    const D = 4, n = Math.floor(x.length / D), y = new Float32Array(n);
    for (let i = 0; i < n; i++) y[i] = (x[D * i] + x[D * i + 1] + x[D * i + 2] + x[D * i + 3]) / D;
    const sd = sr / D, maxLag = Math.ceil(sd / 25), W = 1600, off0 = n - W - maxLag - 1;
    const d = new Float32Array(maxLag + 1);
    let sum = 0, best = -1; d[0] = 1;
    for (let tau = 1; tau <= maxLag; tau++) {
      let s = 0;
      for (let i = off0; i < off0 + W; i++) { const e = y[i] - y[i + tau]; s += e * e; }
      sum += s; d[tau] = sum ? s * tau / sum : 1;
    }
    for (let tau = 2; tau < maxLag; tau++) if (d[tau] < .15) { while (tau + 1 < maxLag && d[tau + 1] < d[tau]) tau++; best = tau; break; }
    if (best < 0) return null;
    const a = d[best - 1], b = d[best], c = d[best + 1], den = a - 2 * b + c;
    const coarse = (best + (den ? (a - c) / (2 * den) : 0)) * D;
    const N = 6000;
    const diff = lag => { let s = 0; for (let i = x.length - N - lag; i < x.length - lag; i++) { const e = x[i] - x[i + lag]; s += e * e; } return s; };
    const refine = (guess, r) => {
      let lo = Math.max(2, Math.round(guess) - r), hi = Math.min(x.length - N - 1, Math.round(guess) + r), bl = lo, bv = Infinity;
      for (let l = lo; l <= hi; l++) { const v = diff(l); if (v < bv) { bv = v; bl = l; } }
      const p = diff(bl - 1), q2 = diff(bl + 1), de = p - 2 * bv + q2;
      return bl + (de > 0 ? (p - q2) / (2 * de) : 0);
    };
    let period = refine(coarse, 4);
    const k = Math.floor(2400 / period);   /* measure several periods at once for fine resolution */
    if (k > 1) period = refine(period * k, 3) / k;
    return sr / period;
  }
  function targetNote(f) {
    const v = $('#target').value;
    if (v !== 'auto' && v !== 'inst') return +v;
    const list = v === 'inst' ? padNotes() : null;
    let best = null, bd = Infinity;
    const guess = Math.round(S.refNote + Math.log2(f / S.refHz) * cur.n);
    (list || Array.from({length: 2 * cur.n + 1}, (_, i) => guess - cur.n + i)).forEach(m => { const x = Math.abs(lg(f / freq(m))); if (x < bd) { bd = x; best = m; } });
    return best;
  }
  function drawTarget() {
    const sel = $('#target'), keep = sel.value;
    sel.textContent = '';
    sel.append(h('option', {value: 'auto', text: t('automatic: the nearest note')}));
    if (instrument()[2]) sel.append(h('option', {value: 'inst', text: t('the nearest open string')}));
    const lo = cur.twelve ? 24 : 60 - 2 * cur.n, hi = cur.twelve ? 96 : 60 + 2 * cur.n;
    for (let m = lo; m <= hi; m++) sel.append(h('option', {value: m, text: t('only {n}', {n: name(m)})}));
    if ([...sel.options].some(o => o.value === keep)) sel.value = keep;
  }
  /* size a canvas to its box, so that the figures stay legible on a phone */
  function sheet(el) {
    const r = window.devicePixelRatio || 1, W = el.clientWidth, H = el.clientHeight, g = el.getContext('2d');
    if (el.width !== Math.round(W * r)) { el.width = Math.round(W * r); el.height = Math.round(H * r); }
    g.setTransform(r, 0, 0, r, 0, 0);
    return [g, W, H];
  }
  function meter() {
    const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim();
    const [nd, W, H] = sheet($('#needle')), c = mic.cents, good = c != null && Math.abs(c) <= 2, k = (W - 32) / 100;
    nd.clearRect(0, 0, W, H);
    nd.fillStyle = v('--muted'); nd.font = '12px system-ui'; nd.textAlign = 'center';
    for (let x = -50; x <= 50; x += 5) {
      const px = W / 2 + x * k, big = x % 10 === 0;
      nd.fillRect(px - .5, big ? 20 : 28, 1, big ? 26 : 18);
      if (big && (W > 420 || x % 20 === 0 || Math.abs(x) === 50)) nd.fillText(x > 0 ? '+' + x : String(x).replace('-', '−'), px, 14);
    }
    if (c != null) { nd.fillStyle = good ? v('--ok') : v('--accent'); nd.fillRect(W / 2 + Math.max(-50, Math.min(50, c)) * k - 2, 18, 4, H - 24); }
    const [st, SW, SH] = sheet($('#strobe'));
    st.fillStyle = v('--soft'); st.fillRect(0, 0, SW, SH);
    st.fillStyle = c == null ? v('--line') : good ? v('--ok') : v('--fg');
    for (let x = mod(mic.phase, 40) - 40; x < SW; x += 40) st.fillRect(x, 0, 20, SH);
  }
  function loop(now) {
    if (!mic.on) return;
    mic.raf = requestAnimationFrame(loop);
    if (mic.cents != null) mic.phase += Math.max(-30, Math.min(30, mic.cents)) * Math.min(.1, (now - mic.last) / 1000) * 25;
    mic.last = now;
    if (now - mic.at > 60) {
      mic.at = now;
      mic.an.getFloatTimeDomainData(mic.buf);
      const f = pitch(mic.buf, ctx.sampleRate);
      if (f) {
        mic.quiet = 0;
        if (mic.hist.length && Math.abs(lg(f / mic.hist[mic.hist.length - 1])) > 60) mic.hist = [];
        mic.hist.push(f); if (mic.hist.length > 6) mic.hist.shift();
        const med = [...mic.hist].sort((a, b) => a - b)[Math.floor(mic.hist.length / 2)];
        const m = targetNote(med), c = lg(med / freq(m));
        mic.cents = c;
        $('#mNote').textContent = name(m); $('#mNote').classList.toggle('in', Math.abs(c) <= 2);
        $('#mInfo').textContent = `${med.toFixed(2)} Hz · ${sgn(c)} c · ${t('target')} ${hz(freq(m))} Hz · ${Math.abs(c) <= 2 ? t('in tune') : c > 0 ? t('too high') : t('too low')}`;
      } else if (++mic.quiet > 20) { mic.cents = null; mic.hist = []; $('#mNote').classList.remove('in'); }
    }
    meter();
  }
  function stopMic() {
    mic.on = false; cancelAnimationFrame(mic.raf);
    if (mic.stream) mic.stream.getTracks().forEach(x => x.stop());
    if (mic.src) mic.src.disconnect();
    mic.cents = null; mic.hist = []; $('#mNote').textContent = '–'; $('#mInfo').textContent = ''; meter(); labelMic(); awake();
  }
  const labelMic = () => { $('#mic').textContent = t(mic.on ? 'Stop the microphone' : 'Start the microphone'); delete $('#mic').dataset.t; };
  $('#mic').addEventListener('click', async () => {
    if (mic.on) return stopMic();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('#mInfo').textContent = t('This browser cannot use the microphone here.'); return; }
    const c = ac();
    try { mic.stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false}}); }
    catch (e) { $('#mInfo').textContent = t('The microphone was not allowed.'); return; }
    mic.src = c.createMediaStreamSource(mic.stream);
    mic.an = c.createAnalyser(); mic.an.fftSize = 16384; mic.src.connect(mic.an);
    mic.buf = new Float32Array(mic.an.fftSize);
    mic.on = true; mic.last = performance.now(); labelMic(); awake(); mic.raf = requestAnimationFrame(loop);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && mic.on) stopMic(); else if (!document.hidden) awake(); });

  /* ---------- organ and temperature ---------- */
  const organHz = () => +$('#oHz').value * Math.sqrt((273.15 + +$('#oT1').value) / (273.15 + +$('#oT0').value));
  function organ() { const f = organHz(); $('#oOut').textContent = isFinite(f) && f > 0 ? `a′ = ${f.toFixed(2)} Hz (${sgn(lg(f / +$('#oHz').value))} c)` : ''; }
  ['#oHz', '#oT0', '#oT1'].forEach(s => $(s).addEventListener('input', organ));
  $('#oUse').addEventListener('click', () => { const f = organHz(); if (f >= 200 && f <= 900) { S.refNote = 69; S.refHz = +f.toFixed(2); update(); } });

  /* ---------- the controls ---------- */
  const PRESETS = [[440, 'modern'], [442, 'modern orchestras'], [443, 'modern orchestras'], [432, '“Verdi” pitch'], [430, 'classical'], [415, 'baroque'], [392, 'French baroque'], [409, 'French opera, 18th c.'],
    [460, 'consort pitch'], [466, 'high pitch: cornetts, Venice'], [495, 'North German organs']];
  const option = (v, text) => h('option', {value: v, text});
  function fillSelects() {
    const sel = $('#temp');
    sel.textContent = '';
    Object.entries(GROUPS).forEach(([g, label]) => sel.append(h('optgroup', {label: t(label)}, T.filter(x => x.group === g).map(x => option(x.id, t(x.name) + (x.id === 'equal' ? '' : ' — ' + t(x.who)))))));
    const own = [];
    if (S.custom) own.push(option('custom', t('My temperament')));
    own.push(option('edo', t('{n} equal parts', {n: S.edo})));
    if (parseScl(S.scl)) own.push(option('scala', parseScl(S.scl).name));
    sel.append(h('optgroup', {label: t('Your own')}, own));
    $('#root').textContent = ''; NAMES.forEach((x, i) => $('#root').append(option(i, x)));
    const rn = $('#refNote'); rn.textContent = '';
    for (let m = 36; m <= 84; m++) rn.append(option(m, name(m)));
    if (S.refNote < 36 || S.refNote > 84) rn.append(option(S.refNote, name(S.refNote)));
    const pr = $('#preset'); pr.textContent = '';
    pr.append(option('', t('free')));
    PRESETS.forEach(([f, d]) => pr.append(option(f, `a′ = ${f} · ${t(d)}`)));
    const w = $('#wave'); w.textContent = ''; WAVES.forEach(([id, label]) => w.append(option(id, t(label))));
    const inst = $('#inst'); inst.textContent = ''; INST.forEach(([id, label]) => inst.append(option(id, t(label))));
    const oc = $('#octave'); oc.textContent = '';
    ['C͵', 'C', 'c', 'c′', 'c″', 'c‴'].forEach((x, i) => oc.append(option(i + 1, x)));
  }
  function show() {
    $('#temp').value = S.temp; $('#root').value = S.root; $('#root').disabled = !cur.twelve;
    $('#refNote').value = S.refNote; if (document.activeElement !== $('#refHz')) $('#refHz').value = +(+S.refHz).toFixed(2);
    $('#preset').value = S.refNote === 69 && PRESETS.some(p => p[0] === +S.refHz) ? String(+S.refHz) : '';
    $('#fine').value = S.fine; $('#fineOut').textContent = sgn(S.fine) + ' c';
    $('#stretch').value = S.stretch; $('#stOut').textContent = S.stretch + ' c';
    $('#wave').value = S.wave; $('#vol').value = S.vol; $('#inst').value = instrument()[0]; $('#octave').value = S.octave; $('#edoN').value = S.edo;
    $('#about').textContent = [cur.name, cur.who].filter(Boolean).join(' — ') + (cur.note ? '. ' + cur.note : '');
  }
  function update(opts = {}) {
    build();
    if (opts.fill) fillSelects();
    show(); drawPads(); drawTarget(); drawPiano(); drawPlan(); drawTables(); retune(); save();
  }
  function drawCustom(values) {
    const box = $('#custom'); box.textContent = '';
    NAMES.forEach((x, i) => box.append(h('label', {class: 'fld'}, x, h('input', {type: 'number', step: '0.1', min: -100, max: 100, value: values[i].toFixed(1)}))));
  }
  const choose = id => { S.temp = id; octShift = 0; if (ctx) stopAll(); update({fill: true}); };
  $('#temp').addEventListener('change', e => { S.temp = e.target.value; build(); if (!cur.twelve) { octShift = 0; if (ctx) stopAll(); } update(); });
  $('#root').addEventListener('change', e => { S.root = +e.target.value; update(); });
  $('#preset').addEventListener('change', e => { if (e.target.value) { S.refNote = 69; S.refHz = +e.target.value; update(); } });
  /* another reference note keeps the pitch; typing a frequency then moves it */
  $('#refNote').addEventListener('change', e => { const m = +e.target.value; S.refHz = +(freq(m) / Math.pow(2, S.fine / 1200)).toFixed(3); S.refNote = m; update(); });
  $('#refHz').addEventListener('input', e => { const f = +e.target.value; if (f >= 8 && f <= 4000) { S.refHz = f; update(); } });
  $('#refHz').addEventListener('change', () => { $('#refHz').value = +(+S.refHz).toFixed(2); });
  $('#fine').addEventListener('input', e => { S.fine = +e.target.value; update(); });
  $('#stretch').addEventListener('input', e => { S.stretch = +e.target.value; update(); });
  $('#wave').addEventListener('change', e => { S.wave = e.target.value; save(); if (ctx) [...voices.entries()].forEach(([id, v]) => on(id, v.m)); });
  $('#vol').addEventListener('input', e => { S.vol = +e.target.value; setVol(); save(); });
  $('#inst').addEventListener('change', e => { S.inst = e.target.value; if (ctx) [...voices.keys()].filter(k => k.startsWith('d:')).forEach(off); update(); });
  $('#octave').addEventListener('change', e => { S.octave = +e.target.value; if (ctx) [...voices.keys()].filter(k => k.startsWith('d:')).forEach(off); drawPads(); drawTarget(); save(); });
  $('#stop').addEventListener('click', () => { if (ctx) stopAll(); });
  $('#octDn').addEventListener('click', () => { octShift = Math.max(-2, octShift - 1); drawPiano(); });
  $('#octUp').addEventListener('click', () => { octShift = Math.min(2, octShift + 1); drawPiano(); });
  $('#hold').addEventListener('click', e => { holding = !holding; e.currentTarget.setAttribute('aria-pressed', holding); if (!holding) { latched.forEach(off); latched.clear(); } });
  $('#midi').addEventListener('click', connectMidi);
  $('#cFill').addEventListener('click', () => { if (cur.twelve) drawCustom(Array.from({length: 12}, (_, i) => dev(60 + i))); });
  $('#cUse').addEventListener('click', () => { S.custom = [...$('#custom').querySelectorAll('input')].map(i => Math.max(-100, Math.min(100, +i.value || 0))); S.root = 0; choose('custom'); });
  $('#edoUse').addEventListener('click', () => { S.edo = Math.max(5, Math.min(72, Math.round(+$('#edoN').value) || 31)); choose('edo'); });
  $('#sclFile').addEventListener('change', async e => { const f = e.target.files[0]; if (f && f.size < 100000) $('#sclText').value = await f.text(); });
  $('#sclUse').addEventListener('click', () => {
    const text = $('#sclText').value;
    if (!parseScl(text)) { $('#sclMsg').textContent = t('This is not a readable Scala file.'); return; }
    $('#sclMsg').textContent = ''; S.scl = text; choose('scala');
  });
  let width = 0;
  window.addEventListener('resize', () => { if (window.innerWidth !== width) { width = window.innerWidth; drawPiano(); meter(); } });

  build(); fillSelects(); drawCustom(S.custom || Array(12).fill(0)); $('#sclText').value = S.scl; update(); organ(); meter(); labelMic(); width = window.innerWidth;
  window.LAB.onLang(() => { update({fill: true}); labelMic(); organ(); meter(); });
  window.TUNER = {pitch, freq, state: S};
})();
