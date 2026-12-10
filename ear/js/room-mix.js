/* Daily mix — a timed session drawing questions from the identification rooms.
   The rooms take turns in random order, each one exactly once per round. A question answered wrongly
   comes back (the same answer, a new sound) at one of that room's next turns.
   Every room keeps its own settings, so a teacher's link can set up the whole mix.
   Alternatively the whole mix runs at one level from 1 to 10 (see PRESETS). */
'use strict';
(function () {
  const h = E.h, T = E.t;
  const ALL = ['intervals', 'chords', 'scales', 'cadences', 'metre', 'cents', 'keys'];
  const cfg = Object.assign({ min: 10, level: 0, rooms: ALL.slice() }, E.load('cfg.mix', {}));
  const save = () => E.save('cfg.mix', cfg);
  const titleOf = id => { const r = E.rooms.find(x => x.id === id); return r ? T(r.title) : id; };
  let cur = null, sess = null, retry = [], timer = 0, quizEl = null, outer = null, lastRetry = false, ctl = null;
  let bag = [], lastRoom = null;

  /* ---------- levels 1–10: what each room asks. Level 0 = the room's own settings ---------- */
  const w = s => s.split(' ');
  const IV8 = 'm2 M2 m3 M3 P4 TT P5 m6 M6 m7 M7 P8';
  const INTERVALS = [
    'P4 P5 P8', 'm3 M3 P4 P5 P8', 'M2 m3 M3 P4 P5 P8', 'm2 M2 m3 M3 P4 P5 P8', 'm2 M2 m3 M3 P4 P5 m6 M6 P8', IV8, IV8,
    IV8 + ' m9 M9 m10 M10', IV8 + ' m9 M9 m10 M10 P11 A11 P12',
    IV8 + ' m9 M9 m10 M10 P11 A11 P12 m13 M13 m14 M14 P15'].map(w);
  const TRI = 'maj min dim aug sus2 sus4', SEV = 'dom7 maj7 min7 hdim7 dim7 mmaj7 augmaj7 aug7 7sus4';
  const JAZZ = '6 m6 add9 69 dom9 maj9 min9 7b9 7s9 9s11 maj7s11 min11 dom13 alt';
  const CHORDS = [
    'maj min', 'maj min dim aug', TRI, 'maj min dim aug dom7 maj7 min7', 'maj min dim aug dom7 maj7 min7 hdim7 dim7',
    TRI + ' ' + SEV, SEV + ' 6 m6 add9 dom9 maj9 min9', SEV + ' 6 m6 add9 69 dom9 maj9 min9 7b9 7s9', TRI + ' ' + SEV + ' ' + JAZZ,
    TRI + ' ' + SEV + ' ' + JAZZ + ' tristan prometheus petrushka sowhat quartal farben frenchsixth wholetone'].map(w);
  const SCALES = [
    'major natmin', 'major natmin harmin melmin', 'major natmin harmin melmin dorian mixolydian',
    'major natmin harmin dorian phrygian lydian mixolydian locrian',
    'major natmin harmin melmin dorian phrygian lydian mixolydian locrian majpent minpent blues',
    'dorian phrygian lydian mixolydian harmin melmin harmaj lyddom altered wholetone hwdim whdim',
    'dorian lydian mixolydian dorb2 lydaug lyddom mixb6 locn2 altered wholetone hwdim whdim bebopdom bebopmaj',
    'harmin phrygian hungmin hungmaj dblharm phrygdom romanian neapmin neapmaj lyddom altered mixb6',
    'hungmin hungmaj dblharm phrygdom romanian neapmin neapmaj m2 m3 m5 hirajoshi in yo iwato rast bayati hijaz saba',
    'hungmin hungmaj neapmin neapmaj enigmatic persian lydaug locn2 m3 m4 m5 m6 m7 marwa purvi todi hirajoshi in iwato insen rast bayati sikah saba hijaz huzam suznak husayni'].map(w);
  const CAD = 'auth plagal half decept', GROUND = 'pmanti pmmod romanesca folia lament pachelbel';
  const PROG = 'p1451 p1645 p1625 p1564 p251 p1415';
  const CADENCES = [
    'auth plagal', 'auth plagal half', CAD, CAD, CAD + ' phryg', CAD + ' phryg p1451 p1645 p1625 p1564',
    CAD + ' phryg ' + GROUND, CAD + ' phryg ' + PROG + ' ' + GROUND, CAD + ' phryg ' + GROUND + ' cvera csusp cphryg cbass',
    CAD + ' phryg ' + PROG + ' ' + GROUND + ' cvera csusp cphryg cbass'].map(w);
  const METRE = ['34 44', '24 34', '34 44 68', '24 34 44 68', '24 34 44 68 98', '24 34 44 68 98 128', '24 34 44 68 98 128 54',
    '34 44 68 98 54 58 78', '24 34 44 68 98 128 54 58 78', '24 34 44 68 98 128 54 58 78'].map(w);
  const CENTS = [0, 1, 2, 3, 3, 4, 5, 6, 7, 8];            // index into the Intonation room's 10 … ½ cent
  const T_B = 'treble bass', ALLCLEFS = 'treble bass soprano alto tenor';
  const KEYS = [                                           // [signs up to, clefs, answer with]
    [1, 'treble', 'major'], [2, T_B, 'major'], [3, T_B, 'major'], [4, T_B, 'major'], [4, T_B + ' alto', 'minor'],
    [5, T_B + ' alto tenor', 'major'], [5, T_B + ' alto tenor', 'minor'], [6, ALLCLEFS, 'major'], [7, ALLCLEFS, 'minor'],
    [7, 'soprano alto tenor', 'minor']];
  const PRESETS = {
    intervals: i => ({ on: INTERVALS[i], dirs: i < 3 ? ['up'] : i < 6 ? ['up', 'down'] : ['up', 'down', 'harm'], dur: i < 3 ? 1.1 : i < 8 ? .9 : .7 }),
    chords: i => ({ on: CHORDS[i], inv: i >= 4, how: i < 7 ? 'both' : 'block' }),
    scales: i => ({ on: SCALES[i], dir: i < 4 ? 'up' : 'random', tempo: i < 2 ? 120 : i < 6 ? 150 : i < 8 ? 200 : 240 }),
    cadences: i => ({ on: CADENCES[i], modes: i < 3 ? 'major' : 'both', sec: i < 8 ? 1 : i < 9 ? .9 : .7 }),
    metre: i => ({ on: METRE[i], sign: 'modern', acc: i < 8 ? 'clear' : 'subtle', tempo: i < 9 ? 1 : 1.15 }),
    cents: i => ({ level: CENTS[i], auto: false, dir: i >= 8 }),
    keys: i => ({ max: KEYS[i][0], clefs: w(KEYS[i][1]), mode: KEYS[i][2] })
  };
  /* run fn with the room's settings replaced by the level's, then put the user's own back */
  function at(id, fn) {
    const s = E.specs[id];
    if (!cfg.level || !PRESETS[id]) return fn(s);
    const own = Object.assign({}, s.cfg);
    Object.assign(s.cfg, PRESETS[id](cfg.level - 1));
    try { return fn(s); } finally { Object.assign(s.cfg, own); }
  }
  const LEVELS = () => [{ v: 0, l: T('My own settings') }].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => ({ v: n, l: T('Level') + ' ' + n })));
  function setLevel(n) {
    cfg.level = n; save(); retry = []; bag = []; cur = null;
    if (!ctl) return;
    clearTimeout(ctl.state.timer); E.audio.stop(); ctl.state.q = null; ctl.state.done = false; ctl.redraw();
  }

  function rooms() { return cfg.rooms.filter(id => E.specs[id]); }
  /* every selected room once per round, shuffled, and never the same room twice running */
  function nextRoom() {
    const ids = rooms().length ? rooms() : ['intervals'];
    bag = bag.filter(id => ids.includes(id));
    if (!bag.length) {
      bag = ids.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = E.rand(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      if (bag.length > 1 && bag[0] === lastRoom) bag.push(bag.shift());
    }
    return lastRoom = bag.shift();
  }
  function left() { return sess ? Math.max(0, sess.start + cfg.min * 60e3 - Date.now()) : cfg.min * 60e3; }
  const mmss = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  const spec = {
    id: 'mix',
    get cols() { return cur ? cur.cols || 3 : 3; },
    get groupHeads() { return cur ? !!cur.groupHeads : false; },
    get autoDelay() { return cur && cur.autoDelay || 1300; },
    options: () => cur ? at(cur.id, s => s.options()) : [],
    ask() {
      if (!sess) sess = { start: Date.now(), n: 0, ok: 0, per: {} };
      retry.forEach(r => r.due--);
      // a missed question comes back once, in its room's own turn, so it adds nothing to that room's share
      const id = nextRoom();
      cur = E.specs[id];
      const due = !lastRetry && retry.find(r => r.room === id && r.due <= 0);
      lastRetry = !!due;
      let q;
      if (due) {
        retry.splice(retry.indexOf(due), 1);
        for (let k = 0; k < 40; k++) { q = at(id, s => s.ask()); if ([].concat(q.answer).includes(due.answer)) break; }
      } else q = at(id, s => s.ask());
      q._room = id; q._retry = !!due;
      return q;
    },
    play: q => at(q._room, s => s.play && s.play(q)),
    compare: (q, id) => at(q._room, s => s.compare ? s.compare(q, id) : s.play && s.play(q)),
    prompt: q => at(q._room, s => s.prompt ? s.prompt(q) : T('Which one is it?')),
    reveal: q => at(q._room, s => s.reveal(q)),
    stage(q, el, st) {
      el.append(h('div', { class: 'mixhead' },
        h('span', { class: 'mixroom' }, q ? titleOf(q._room) : T('Daily mix'), cfg.level ? ' · ' + T('Level') + ' ' + cfg.level : ''),
        h('span', { class: 'mixtime', 'aria-live': 'off' }, mmss(left()))));
      if (!q) el.append(
        h('div', { class: 'sethead' }, T('Level')),
        h('div', { class: 'levelbar ten' }, LEVELS().slice(1).map(o => h('button', {
          type: 'button', class: 'lv' + (cfg.level === o.v ? ' on' : ''), 'aria-pressed': String(cfg.level === o.v), onclick: () => setLevel(o.v)
        }, h('b', null, o.v)))),
        h('button', { type: 'button', class: 'mini', 'aria-pressed': String(!cfg.level), onclick: () => setLevel(0) }, (cfg.level ? '' : '✓ ') + T('My own settings')));
      else at(q._room, s => { if (s.stage) s.stage(q, el, st); });
      if (cfg.level) el.querySelectorAll('.levelbar:not(.ten), .lvhead').forEach(n => n.remove());   // the mix level decides
    },
    after(q, ok) {
      const id = q._room;
      at(id, s => s.after && s.after(q, ok));
      const all = E.load('stats.' + id, { n: 0, ok: 0 }); all.n++; if (ok) all.ok++; E.save('stats.' + id, all);
      sess.n++; if (ok) sess.ok++;
      const p = sess.per[id] = sess.per[id] || { n: 0, ok: 0 }; p.n++; if (ok) p.ok++;
      if (!ok && !q._retry && !Array.isArray(q.answer)) retry.push({ room: id, answer: q.answer, due: 2 + E.rand(2) });
      if (left() <= 0) setTimeout(finish, ok ? 900 : 2600);
    },
    settings(el, rerun) {
      el.append(
        E.selectField(T('Length'), cfg.min, [5, 10, 15, 20, 30].map(m => ({ v: m, l: T('{n} minutes', { n: m }) })), v => { cfg.min = +v; save(); }),
        E.selectField(T('Level'), cfg.level, LEVELS(), v => setLevel(+v)),
        h('div', { class: 'sethead' }, T('Rooms in the mix')),
        E.chips(ALL.filter(id => E.specs[id]).map(id => ({ id, label: titleOf(id), on: cfg.rooms.includes(id) })), (id, on) => {
          cfg.rooms = ALL.filter(x => x === id ? on : cfg.rooms.includes(x)); if (!cfg.rooms.length) cfg.rooms = ['intervals']; save();
        }),
        h('p', { class: 'note' }, T('Levels 1 to 10 set every room for you. With “My own settings”, the mix asks what you chose in each room.')));
    }
  };

  function finish() {
    if (!outer || !sess) return;
    clearInterval(timer); E.audio.stop();
    const s = sess; sess = null; retry = [];
    if (quizEl) quizEl.remove();
    const pct = s.n ? Math.round(100 * s.ok / s.n) : 0;
    const rows = Object.keys(s.per).sort((a, b) => (s.per[a].ok / s.per[a].n) - (s.per[b].ok / s.per[b].n));
    outer.append(h('div', { class: 'panel mixdone' },
      h('h2', null, T('Done for today.')),
      h('p', null, (cfg.level ? T('Level') + ' ' + cfg.level + ' · ' : '') + T('{ok} of {n} right ({p} %).', { ok: s.ok, n: s.n, p: pct })),
      rows.length ? h('table', { class: 'mixtable' }, rows.map(id => h('tr', null, h('td', null, h('a', { href: '#' + id }, titleOf(id))), h('td', null, s.per[id].ok + ' / ' + s.per[id].n)))) : null,
      rows.length ? h('p', { class: 'note' }, T('Hardest first. Tap a room to practise it on its own.')) : null,
      h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn primary', onclick: () => mount(outer) }, T('Another round')), h('a', { class: 'btn', href: '#' }, T('All exercises')))));
  }
  function mount(box) {
    outer = box; box.innerHTML = ''; sess = null; retry = []; bag = []; cur = null; spec._st = null;
    quizEl = h('div', { class: 'quiz' }); box.append(quizEl);
    ctl = E.quiz(spec, quizEl);
    clearInterval(timer);
    timer = setInterval(() => {
      const el = document.querySelector('.mixtime'); if (el && sess) el.textContent = mmss(left());
      if (sess && left() <= 0) { const q = spec._st && spec._st.q; if (!q || spec._st.done) finish(); }
    }, 500);
  }
  E.room({
    id: 'mix', hidden: true, num: '', title: 'Daily mix',
    desc: '', meta: '',
    lede: 'Questions from all rooms in turn, for as long as you choose. Every room comes up equally often, and what you get wrong comes back a little later.',
    mount(box) { spec._st = null; mount(box); },
    leave() { clearInterval(timer); outer = null; }
  });
})();
