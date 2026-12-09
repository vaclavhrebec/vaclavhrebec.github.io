/* Solmization room — four more games: mutation, which hexachord, syllables from the sound, the Guidonian hand.
   They use the helpers of room-solmi.js (E.solmi): the hexachords of the gamut, spelling on the staff, playing, the staff drawing. */
'use strict';
(function () {
  const h = E.h, T = E.t, S = E.solmi, MODES = S.MODES, HEXSYL = MODES.hex.syl;
  const HX = S.HEXG.map(x => Object.assign({}, x, { set: MODES.hex.semis.map(s => x.b + s) }));   // the hexachords with their six notes
  const SIX = [-2, -1, 1, 2], rel = (m, H) => H.set.indexOf(m);
  const TYPES = Object.keys(S.TYPES);
  const num = n => String(n);
  /* a little scoreboard shared by the games */
  function board() {
    const b = { n: 0, ok: 0, streak: 0, el: h('div', { class: 'stats' }) };
    b.draw = () => { b.el.textContent = ''; b.el.append(h('span', null, T('Right'), E.colon(), h('b', null, b.ok + ' / ' + b.n)), h('span', null, T('In a row'), E.colon(), h('b', null, b.streak))); };
    b.add = ok => { b.n++; if (ok) { b.ok++; b.streak++; } else b.streak = 0; E.practised(); b.draw(); };
    b.draw(); return b;
  }
  const feedback = () => h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
  const tell = (fb, kind, html) => { fb.className = 'feedback' + (kind ? ' ' + kind : ''); fb.innerHTML = html; };
  const sylHtml = s => '<i class="sylw">' + s + '</i>';
  const hexTxt = (t, extra) => '<b>' + S.hexName(t) + '</b>' + (extra || '');
  const mark = (svg, i, cls) => { const g = svg.querySelector(`.nt[data-i="${i}"]`); if (g) g.classList.add(cls); };
  const clearMarks = svg => svg && svg.querySelectorAll('.nt').forEach(g => g.classList.remove('on', 'ok', 'bad', 'sel'));

  /* ================= 1. mutation =================
     A melody is always built from two hexachords: the natural one (on C) and either the soft one (on F; B♭ in the signature)
     or the hard one (on G; B natural). The rules of the solmizer (S.solve):
       - every note is sung in one hexachord; the hexachord changes only by a mutation, on a note both hexachords have;
       - going up, the note takes the re of the new hexachord; going down, its la;
       - as few mutations as possible;
       - fa super la: a note a semitone above la, when the melody returns to that la (la fa la), is sung fa without mutating. */
  const SEM = MODES.hex.semis, BASES = { natural: [48, 60, 72], hard: [43, 55, 67], soft: [53, 65] };
  function solve(mel, types, ans) {
    const I = types.reduce((a, t) => a.concat(BASES[t].map(b => ({ t, set: SEM.map(s => b + s) }))), []);
    const n = mel.length, A = Array.from({ length: n + 2 }, () => I.map(() => null));
    const syl = (m, k) => { const j = I[k].set.indexOf(m); return j < 0 ? null : HEXSYL[j]; };
    const put = (i, k, c, from) => { if (!A[i][k] || c < A[i][k].c) A[i][k] = { c, from }; };
    I.forEach((_, k) => { A[0][k] = { c: 0 }; });
    for (let i = 0; i < n; i++) {
      const x = ans && ans[i], dir = i < n - 1 ? Math.sign(mel[i + 1] - mel[i]) : 0;
      I.forEach((_, k) => {
        const cur = A[i][k]; if (!cur) return;
        const s = syl(mel[i], k); if (s == null || (x && x.a !== s)) return;
        if (!x || !x.b) {
          put(i + 1, k, cur.c, { i, k, w: 'p' });
          if (s === 'la' && i + 2 < n && mel[i + 1] === mel[i] + 1 && mel[i + 2] === mel[i] && (!ans || (ans[i + 1].a === 'fa' && !ans[i + 1].b))) put(i + 2, k, cur.c, { i, k, w: 'f' });
        }
        if (dir && (!x || x.b)) I.forEach((J, k2) => {
          if (J.t === I[k].t) return;
          const s2 = syl(mel[i], k2);
          if (s2 == null || s2 !== (dir > 0 ? 're' : 'la') || (x && x.b !== s2)) return;
          put(i + 1, k2, cur.c + 1, { i, k, w: 'm', s1: s, s2, to: k2 });
        });
      });
    }
    let reach = 0, best = null;
    for (let j = 0; j <= n; j++) if (A[j].some(Boolean)) reach = j;
    A[n].forEach((c, k) => { if (c && (!best || c.c < best.c)) best = { c: c.c, k }; });
    if (!best) return { cost: null, reach: Math.min(reach, n - 1) };
    const path = new Array(n); let idx = n, k = best.k;
    while (idx > 0) {
      const e = A[idx][k].from;
      if (e.w === 'p') path[e.i] = { a: syl(mel[e.i], e.k), hex: I[e.k].t };
      else if (e.w === 'm') path[e.i] = { a: e.s1, b: e.s2, hex: I[e.k].t, to: I[e.to].t };
      else { path[e.i] = { a: 'la', hex: I[e.k].t }; path[e.i + 1] = { a: 'fa', fsl: true, hex: I[e.k].t }; }
      idx = e.i; k = e.k;
    }
    return { cost: best.c, path, fsl: path.some(p => p.fsl) };
  }
  S.solve = solve;

  const NATL = [0, 2, 4, 5, 7, 9, 11], STEPS = [-1, -1, -1, 1, 1, 1, -2, 2, -3, 3];
  function genMutation() {
    const N = E.notation, clefs = Object.keys(N.CLEFS);
    for (let tries = 0; tries < 6000; tries++) {
      const flat = Math.random() < .5, types = flat ? ['natural', 'soft'] : ['natural', 'hard'];
      const clef = E.pick(clefs), bot = N.CLEFS[clef].bottom, lo = bot - 1, hi = bot + 9;
      const midiOf = d => 12 * (Math.floor(d / 7) + 1) + NATL[d % 7] - (flat && d % 7 === 6 ? 1 : 0);
      const covered = new Set(types.reduce((a, t) => a.concat(BASES[t].reduce((b, base) => b.concat(SEM.map(x => base + x)), [])), []));
      const ok = d => d >= lo && d <= hi && covered.has(midiOf(d));
      let d = lo + E.rand(hi - lo + 1); if (!ok(d)) continue;
      const len = 8 + E.rand(4), ds = [d]; let bad = false;
      while (ds.length < len) {
        const last = ds[ds.length - 1], opts = STEPS.filter(s => ok(last + s));
        if (!opts.length) { bad = true; break; }
        ds.push(last + E.pick(opts));
      }
      if (bad) continue;
      /* now and then a fa super la: a la, the note a semitone above it, and back */
      let withF = false;
      if (Math.random() < .35) {
        const cand = E.shuffle(ds.map((_, i) => i)).find(i => ok(ds[i] + 1) && midiOf(ds[i] + 1) === midiOf(ds[i]) + 1 && ds[i + 1] !== ds[i] + 1);
        if (cand !== undefined) {
          const ds2 = ds.slice(0, cand + 1).concat([ds[cand] + 1, ds[cand]], ds.slice(cand + 1));
          const r2 = solve(ds2.map(midiOf), types);
          if (r2.cost !== null && r2.fsl && r2.cost <= 3) { ds.splice(0, ds.length, ...ds2); withF = true; }
        }
      }
      const mel = ds.map(midiOf), r = solve(mel, types);
      if (r.cost === null || r.cost > 3 || (r.cost < 1 && !withF)) continue;
      return { mel, notes: ds.map((dd, i) => ({ midi: mel[i], dia: dd, acc: null })), clef, flat, types, sol: r, min: r.cost };
    }
  }
  S.genMutation = genMutation;
  /* the labels of a solution, as the staff wants them: a syllable, or [old, new] on a mutation */
  S.solLabels = path => path.map(p => p.b ? [p.a, p.b] : p.a);

  function mountMutation(host) {
    const st = { it: null, ans: [], sel: 0, mut: false, done: false, checked: false, marks: {} }, sc = board(), fb = feedback();
    const stage = h('div', { class: 'solstage' }), task = h('p', { class: 'soltask' });
    const rules = h('p', { class: 'note' });
    const syBtns = HEXSYL.map(s => h('button', { type: 'button', class: 'btn sybtn', 'data-s': s, onclick: () => press(s) }, s));
    const bMut = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick: () => { if (st.done) return; st.mut = !st.mut; paintKeys(); } }, '⇄ ' + T('Mutation'));
    const bClr = h('button', { type: 'button', class: 'btn', onclick: () => clearNote() }, T('Clear note'));
    const bChk = h('button', { type: 'button', class: 'btn primary', onclick: () => check() }, T('Check'));
    const bHear = h('button', { type: 'button', class: 'btn', onclick: () => hear() }, '▶ ' + T('Hear the melody'));
    const bShow = h('button', { type: 'button', class: 'btn', onclick: () => reveal(false) }, T('Show the solution'));
    const bNext = h('button', { type: 'button', class: 'btn primary', onclick: () => next() }, T('Next melody'));
    const hexTxt = t => '<b>' + S.hexName(t) + '</b>';
    function paintKeys() {
      bMut.classList.toggle('on', st.mut); bMut.setAttribute('aria-pressed', st.mut);
      [bMut, bClr, bChk, ...syBtns].forEach(b => { b.disabled = st.done; });
      bShow.disabled = st.done; bNext.disabled = !st.done;
    }
    function draw(labels) {
      const it = st.it;
      stage.innerHTML = S.staff(it.notes, { labels: labels || st.ans.map(a => a.a == null ? '·' : a.b ? [a.a, a.b] : a.a), numbers: true, clef: it.clef, flat: it.flat, tall: true });
      const svg = stage.querySelector('svg'); svg.classList.add('pick');
      svg.querySelectorAll('.nt').forEach(g => g.addEventListener('click', () => { if (st.done) return; st.sel = +g.dataset.i; st.mut = false; draw(); paintKeys(); }));
      Object.keys(st.marks).forEach(i => mark(svg, i, st.marks[i]));
      if (!st.done) mark(svg, st.sel, 'sel');
    }
    function next() {
      E.audio.stop(); const it = genMutation(); st.it = it;
      st.ans = it.mel.map(() => ({ a: null, b: null })); st.sel = 0; st.mut = false; st.done = false; st.checked = false; st.marks = {};
      task.textContent = T('Solmize this melody. With a B♭ in the signature the melody uses the natural and the soft hexachord, without it the natural and the hard hexachord.');
      rules.textContent = T('Press a syllable for each note. For a mutation press “Mutation”, then the old and the new syllable. Going up, a mutation takes the re of the new hexachord; going down, its la. Use as few mutations as possible. Fa super la: the note a semitone above la is sung fa, and the melody returns to that la.');
      tell(fb, '', '');
      draw(); paintKeys();
    }
    function press(s) {
      if (st.done) return;
      const a = st.ans[st.sel]; st.marks = {}; tell(fb, '', '');
      if (st.mut && a.a == null) a.a = s;                        // old syllable first, mutation mode stays on
      else if (st.mut) { a.b = s; st.mut = false; st.sel = Math.min(st.sel + 1, st.ans.length - 1); }
      else { a.a = s; a.b = null; st.sel = Math.min(st.sel + 1, st.ans.length - 1); }
      draw(); paintKeys();
    }
    function clearNote() { if (st.done) return; const a = st.ans[st.sel]; a.a = a.b = null; st.mut = false; st.marks = {}; draw(); paintKeys(); }
    function explain(path) {
      const out = [];
      path.forEach((p, i) => {
        if (p.b) out.push(T('Mutation on note {n}: {a} becomes {b} in the {hex} hexachord.', { n: i + 1, a: sylHtml(p.a), b: sylHtml(p.b), hex: S.hexName(p.to) }));
        if (p.fsl) out.push(T('Fa super la on note {n}: the note a semitone above la is sung fa, then the melody returns to la.', { n: i + 1 }));
      });
      return out.length ? out.join(' ') : T('No mutation is needed.');
    }
    function check() {
      if (st.done) return;
      const it = st.it, empty = st.ans.findIndex(a => a.a == null);
      if (empty >= 0) { st.sel = empty; draw(); tell(fb, 'bad', T('Give a syllable to every note: note {n} is still empty.', { n: empty + 1 })); return; }
      const r = solve(it.mel, it.types, st.ans);
      if (r.cost !== null && r.cost === it.min) {
        if (!st.checked) sc.add(true);
        st.checked = true; reveal(true); return;
      }
      if (!st.checked) sc.add(false);
      st.checked = true;
      if (r.cost !== null) {
        tell(fb, 'bad', '<b>' + T('Not yet.') + '</b> ' + T('Valid, but with {n} mutations: it can be done with {m}.', { n: r.cost, m: it.min }));
        return;
      }
      st.marks = { [r.reach]: 'bad' }; draw();
      tell(fb, 'bad', '<b>' + T('Not yet.') + '</b> ' + T('From note {n} on, these syllables do not work: a mutation must happen on a note both hexachords share, with the re (going up) or the la (going down) of the new hexachord.', { n: r.reach + 1 }));
    }
    function reveal(ok) {
      const it = st.it; st.done = true; st.mut = false; st.marks = {}; E.audio.stop();
      draw(S.solLabels(it.sol.path));
      const svg = stage.querySelector('svg'); it.sol.path.forEach((p, i) => { if (p.b || p.fsl) mark(svg, i, ok ? 'ok' : 'on'); });
      tell(fb, ok ? 'ok' : '', '<b>' + (ok ? T('Right.') : T('One solution.')) + '</b> ' + explain(it.sol.path));
      paintKeys(); bNext.focus({ preventScroll: true });
    }
    function hear() {
      const svg = stage.querySelector('svg');
      S.play(st.it.mel, { gap: .6, on: i => { svg.querySelectorAll('.nt').forEach(g => g.classList.toggle('on', +g.dataset.i === i)); }, end: () => draw(st.done ? S.solLabels(st.it.sol.path) : null) });
    }
    S.mutState = () => st;     // for tests
    next();
    host.append(h('div', { class: 'panel solmi' }, task, stage, h('div', { class: 'acts sylrow' }, syBtns), h('div', { class: 'acts' }, bMut, bClr, bChk),
      h('div', { class: 'acts' }, bHear, bShow, bNext, h('span', { class: 'keys-hint' }, T('Enter: next melody'))), fb, rules), sc.el);
    return { keys: e => {
      if (e.target.closest('input,select,textarea,summary')) return;
      if (e.key === 'Enter' && st.done) { e.preventDefault(); next(); }
      else if (!st.done && e.key === 'ArrowRight') { e.preventDefault(); st.sel = Math.min(st.sel + 1, st.ans.length - 1); st.mut = false; draw(); paintKeys(); }
      else if (!st.done && e.key === 'ArrowLeft') { e.preventDefault(); st.sel = Math.max(st.sel - 1, 0); st.mut = false; draw(); paintKeys(); }
    }, leave() { E.audio.stop(); } };
  }
  S.games.push({ id: 'mutation', title: 'Mutation', mount: mountMutation });


  /* ================= 2. which hexachord? ================= */
  function mountWhich(host) {
    const st = { mel: [], ty: null, syl: null, done: false }, sc = board(), fb = feedback();
    const stage = h('div', { class: 'solstage' }), task = h('p', { class: 'soltask' });
    const tyBtns = TYPES.map(t => h('button', { type: 'button', class: 'btn', 'data-t': t, onclick: () => pick('ty', t) }, S.hexName(t)));
    const syBtns = HEXSYL.map(s => h('button', { type: 'button', class: 'btn sybtn', 'data-s': s, onclick: () => pick('syl', s) }, s));
    const bHear = h('button', { type: 'button', class: 'btn', onclick: () => hear() }, '▶ ' + T('Hear the fragment'));
    const bNext = h('button', { type: 'button', class: 'btn primary', onclick: () => next() }, T('Next fragment'));
    const fits = () => TYPES.map(t => ({ t, Hs: HX.filter(H => H.t === t && st.mel.every(m => H.set.includes(m))) })).filter(x => x.Hs.length);
    function next() {
      E.audio.stop(); st.done = false; st.ty = st.syl = null;
      const H = E.pick(HX);
      do { st.mel = S.melodyWalk(4 + E.rand(3), 0, 5, E.rand(6), SIX).map(d => H.set[d]); } while (st.mel.some((m, i) => i && m === st.mel[i - 1]));
      const sp = st.mel.map(S.spellMidi); stage.innerHTML = S.staff(sp, { clef: S.pickClef(sp.map(x => x.dia)) });
      tyBtns.concat(syBtns).forEach(b => b.classList.remove('on', 'is-right', 'is-wrong'));
      syBtns.concat(tyBtns).forEach(b => b.disabled = false);
      task.textContent = T('In which hexachord can you sing this fragment, and which syllable does its first note have? Choose a hexachord and a syllable.');
      tell(fb, '', '<span class="muted">' + T('A fragment often fits several hexachords: any right answer counts.') + '</span>');
      bNext.disabled = true;
    }
    function pick(w, v) {
      if (st.done) return; st[w] = v;
      (w === 'ty' ? tyBtns : syBtns).forEach(b => b.classList.toggle('on', (b.dataset.t || b.dataset.s) === v));
      if (st.ty && st.syl) check();
    }
    function check() {
      const ok = HX.some(H => H.t === st.ty && st.mel.every(m => H.set.includes(m)) && HEXSYL[rel(st.mel[0], H)] === st.syl);
      sc.add(ok); st.done = true; E.audio.stop();
      const rows = fits().map(x => '<b>' + S.hexName(x.t) + '</b> ' + st.mel.map(m => sylHtml(HEXSYL[rel(m, x.Hs[0])])).join(' '));
      let head;
      if (ok) head = '<b>' + T('Right.') + '</b> ';
      else {
        const inH = fits().some(x => x.t === st.ty);
        head = '<b>' + T('Not quite.') + '</b> ' + (inH ? T('The fragment fits that hexachord, but the first note has another syllable there.') : T('The fragment does not fit that hexachord.')) + ' ';
      }
      tell(fb, ok ? 'ok' : 'bad', head + T('It can be sung in') + E.colon() + '<br>' + rows.join('<br>'));
      tyBtns.concat(syBtns).forEach(b => b.disabled = true);
      bNext.disabled = false; bNext.focus({ preventScroll: true });
    }
    function hear() {
      const svg = stage.querySelector('svg');
      S.play(st.mel, { gap: .6, on: i => { clearMarks(svg); mark(svg, i, 'on'); }, end: () => clearMarks(svg) });
    }
    next();
    host.append(h('div', { class: 'panel solmi' }, task, stage, h('div', { class: 'acts' }, tyBtns), h('div', { class: 'acts' }, syBtns), h('div', { class: 'acts' }, bHear, bNext, h('span', { class: 'keys-hint' }, T('Space: hear · Enter: next fragment'))), fb), sc.el);
    return { keys: e => { if (e.target.closest('input,select,textarea,summary,button')) return; if (e.code === 'Space') { e.preventDefault(); hear(); } else if (e.key === 'Enter' && st.done) { e.preventDefault(); next(); } }, leave() { E.audio.stop(); } };
  }
  S.games.push({ id: 'which', title: 'Which hexachord?', mount: mountWhich });

  /* ================= 5. syllables from the sound ================= */
  function mountSound(host) {
    const st = { sc: null, deg: [], mel: [], i: 1, errs: 0, done: false, played: false }, sc = board(), fb = feedback();
    const modeSw = S.modeSwitch(() => next());
    const lvNum = () => Math.max(1, Math.min(8, S.cfg.slevel || 3));
    const lvNote = h('span', { class: 'muted' });
    const lvBtns = [1, 2, 3, 4, 5, 6, 7, 8].map(v => h('button', { type: 'button', class: 'mini', 'data-v': v, title: T('{n} notes', { n: v + 2 }), onclick: () => { S.cfg.slevel = v; S.save(); lvPaint(); next(); } }, v));
    const lv = h('div', { class: 'seg modeseg', role: 'group', 'aria-label': T('Level') }, lvBtns, lvNote);
    function lvPaint() { lvBtns.forEach(b => { const on = +b.dataset.v === lvNum(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); lvNote.textContent = ' ' + T('Level {n}: {m} notes', { n: lvNum(), m: lvNum() + 2 }); }
    const stage = h('div', { class: 'solchips' }), task = h('p', { class: 'soltask' });
    const syWrap = h('div', { class: 'acts sylrow' });
    const bHear = h('button', { type: 'button', class: 'btn', onclick: () => hear() }, '▶ ' + T('Hear the melody'));
    const bNext = h('button', { type: 'button', class: 'btn primary', onclick: () => next() }, T('Next melody'));
    const M = () => MODES[S.cfg.mode];
    let chips = [], syBtns = [];
    function next() {
      E.audio.stop(); const m = M(), n = m.syl.length;
      const lev = lvNum(), len = lev + 2, steps = lev <= 2 ? [-2, -1, 1, 2] : lev <= 5 ? [-3, -2, -1, 1, 2, 3] : [-4, -3, -2, -1, 1, 2, 3, 4];
      do { st.deg = S.melodyWalk(len, 0, n - 1, E.rand(n), steps); } while (st.deg.some((d, i) => i && d === st.deg[i - 1]));
      st.base = 45 + Math.random() * 16;                    // the first note (ut or do) lies at a random pitch, A2 to about C♯4
      st.mel = st.deg.map(d => st.base + m.semis[d]);
      st.i = 1; st.errs = 0; st.done = false;
      chips = st.deg.map((d, i) => h('button', { type: 'button', class: 'chip2', title: T('Hear this note'), onclick: () => { E.audio.stop(); E.audio.tone(E.mtof(st.mel[i]), E.audio.now(), .9, {}); } },
        h('span', { class: 'sn' }, i + 1), h('span', { class: 'st' }, i === 0 ? m.syl[d] : '·')));
      chips[0].classList.add('given');
      stage.textContent = ''; stage.append(...chips); mark2();
      syWrap.textContent = ''; syBtns = m.syl.map((s, k) => h('button', { type: 'button', class: 'btn sybtn', onclick: () => answer(k) }, s)); syWrap.append(...syBtns);
      task.innerHTML = S.cfg.mode === 'hex'
        ? T('A melody in a hexachord (ut re mi fa sol la), starting on a random pitch. The first note is {syl}. Listen, then give the syllable of each following note.', { syl: sylHtml(m.syl[st.deg[0]]) })
        : T('A melody in the major scale (do re mi fa sol la si), starting on a random pitch. The first note is {syl}. Listen, then give the syllable of each following note.', { syl: sylHtml(m.syl[st.deg[0]]) });
      tell(fb, '', '<span class="muted">' + T('Press “Hear the melody”, as often as you like.') + '</span>');
      bNext.disabled = true; bHear.disabled = false; syBtns.forEach(b => b.disabled = false);
      hear();
    }
    function mark2() { chips.forEach((c, k) => c.classList.toggle('cur', k === st.i && !st.done)); }
    function hear() { S.play(st.mel, { gap: .6, on: i => { chips.forEach((c, k) => c.classList.toggle('on', k === i)); }, end: () => chips.forEach(c => c.classList.remove('on')) }); }
    function answer(k) {
      if (st.done) return;
      const m = M(), ok = k === st.deg[st.i];
      E.audio.stop(); E.audio.tone(E.mtof(st.mel[st.i]), E.audio.now(), .7, {});
      if (!ok) {
        st.errs++; syBtns[k].classList.add('is-wrong'); setTimeout(() => syBtns[k] && syBtns[k].classList.remove('is-wrong'), 700);
        tell(fb, 'bad', '<b>' + T('Not that one.') + '</b> ' + T('Listen to note {n} again: click it.', { n: st.i + 1 })); return;
      }
      const c = chips[st.i]; c.querySelector('.st').textContent = m.syl[k]; c.classList.add('ok');
      st.i++;
      if (st.i >= st.mel.length) {
        st.done = true; sc.add(st.errs === 0); mark2();
        tell(fb, 'ok', '<b>' + (st.errs ? T('Done.') : T('Right.')) + '</b> ' + (st.errs ? T('{n} wrong tries.', { n: st.errs }) + ' ' : '') + st.deg.map(d => sylHtml(m.syl[d])).join(' '));
        syBtns.forEach(b => b.disabled = true); bNext.disabled = false; bNext.focus({ preventScroll: true });
      } else { mark2(); tell(fb, 'ok', '<b>' + T('Right.') + '</b> ' + T('Note {n} next.', { n: st.i + 1 })); }
    }
    lvPaint(); next();
    host.append(h('div', { class: 'panel solmi' }, modeSw, lv, task, stage, syWrap, h('div', { class: 'acts' }, bHear, bNext, h('span', { class: 'keys-hint' }, T('Space: hear · Enter: next melody'))), fb), sc.el);
    return { keys: e => { if (e.target.closest('input,select,textarea,summary,button')) return; if (e.code === 'Space') { e.preventDefault(); hear(); } else if (e.key === 'Enter' && st.done) { e.preventDefault(); next(); } }, leave() { E.audio.stop(); } };
  }
  S.games.push({ id: 'sound', title: 'Syllables from the sound', mount: mountSound });

  /* ================= 7. the Guidonian hand ================= */
  function handSVG(onTap) {
    const D = window.EAR_HAND, NS = 'http://www.w3.org/2000/svg', mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const svg = mk('svg', { viewBox: '0 0 300 440', class: 'guihand', role: 'group', 'aria-label': T('The Guidonian hand, left hand, palm towards you') });
    svg.append(mk('path', { d: D.outline, class: 'skin' }));
    D.creases.forEach(d => svg.append(mk('path', { d, class: 'crease' })));
    const spots = D.pos.map((p, i) => {
      const g = mk('g', { class: 'pos', transform: `translate(${p.x} ${p.y})`, tabindex: 0, role: 'button', 'aria-label': p.k + ' ' + p.syl });
      g.append(mk('circle', { r: 12 })); const t = mk('text', {}); t.textContent = p.k; g.append(t);
      g.addEventListener('pointerdown', e => { e.preventDefault(); onTap(i); });
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(i); } });
      svg.append(g); return g;
    });
    return { svg, spots };
  }
  function mountHand(host) {
    const D = window.EAR_HAND, st = { mode: E.load('solmi.handmode', 'find'), t: -1, done: false, letters: !!E.load('solmi.handletters', false) }, sc = board(), fb = feedback();
    const name = i => D.pos[i].k + ' ' + D.pos[i].syl;
    const task = h('p', { class: 'soltask' }), opts = h('div', { class: 'acts nameopts' });
    const hand = handSVG(i => tap(i));
    const wrap = h('div', { class: 'handwrap' }, hand.svg);
    const bNext = h('button', { type: 'button', class: 'btn primary', onclick: () => next() }, T('Next place'));
    const bHear = h('button', { type: 'button', class: 'btn', onclick: () => sing() }, '▶ ' + T('Hear the note'));
    const modeBtns = [['find', 'Find the place'], ['name', 'Name the place']].map(([m, l]) => h('button', { type: 'button', class: 'mini', 'data-m': m, onclick: () => { st.mode = m; E.save('solmi.handmode', m); next(); } }, T(l)));
    const showLetters = E.checkField(T('Show the letters on the hand'), st.letters, v => { st.letters = v; E.save('solmi.handletters', v); paint(); });
    function paint() {
      modeBtns.forEach(b => { const on = b.dataset.m === st.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      hand.spots.forEach((g, i) => { g.classList.remove('tgt', 'ok', 'bad'); g.querySelector('text').style.visibility = st.letters || st.done ? 'visible' : 'hidden'; });
    }
    function sing() { if (st.t >= 0) { E.audio.stop(); E.audio.tone(E.mtof(D.pos[st.t].midi), E.audio.now(), 1.2, {}); } }
    function next() {
      E.audio.stop(); st.done = false; st.t = E.rand(D.pos.length); paint(); opts.textContent = '';
      if (st.mode === 'find') {
        task.innerHTML = T('Tap this place on the hand:') + ' <b class="bigname">' + name(st.t) + '</b>';
      } else {
        hand.spots[st.t].classList.add('tgt');
        task.textContent = T('Which place is marked? Choose its name.');
        const wrong = E.shuffle(D.pos.map((_, i) => i).filter(i => i !== st.t && D.pos[i].k !== D.pos[st.t].k)).slice(0, 3);
        E.shuffle([st.t].concat(wrong)).forEach(i => opts.append(h('button', { type: 'button', class: 'btn', 'data-i': i, onclick: () => tap(i) }, name(i))));
      }
      tell(fb, '', '<span class="muted">' + (st.mode === 'find' ? T('The notes lie on the joints and fingertips, from the tip of the thumb (Γ ut) round the fingers to the back of the middle finger (ee la).') : T('Letters first, then the syllables: each place has all the syllables of the hexachords that pass through it.')) + '</span>');
      bNext.disabled = true;
    }
    function tap(i) {
      if (st.done) return;
      const ok = i === st.t;
      E.audio.stop(); E.audio.tone(E.mtof(D.pos[i].midi), E.audio.now(), 1, {});
      if (!ok && st.mode === 'name') { const b = opts.querySelector(`[data-i="${i}"]`); if (b) { b.classList.add('is-wrong'); b.disabled = true; } }
      if (!ok && st.mode === 'find') hand.spots[i].classList.add('bad');
      sc.add(ok);
      if (!ok) { tell(fb, 'bad', '<b>' + T('Not that one.') + '</b> ' + T('Try again.')); sc.streak = 0; return; }
      st.done = true; paint(); hand.spots[st.t].classList.add('ok');
      const where = T(WHERE[st.t]);
      tell(fb, 'ok', '<b>' + T('Right.') + '</b> ' + '<b>' + name(st.t) + '</b>: ' + where + '.');
      opts.querySelectorAll('button').forEach(b => { b.disabled = true; if (+b.dataset.i === st.t) b.classList.add('is-right'); });
      bNext.disabled = false; bNext.focus({ preventScroll: true });
    }
    const WHERE = ['tip of the thumb', 'middle joint of the thumb', 'base of the thumb', 'base of the index finger', 'base of the middle finger', 'base of the ring finger', 'base of the little finger',
      'little finger, lower joint', 'little finger, upper joint', 'tip of the little finger', 'tip of the ring finger', 'tip of the middle finger', 'tip of the index finger', 'index finger, upper joint',
      'index finger, lower joint', 'middle finger, lower joint', 'ring finger, lower joint', 'ring finger, upper joint', 'middle finger, upper joint', 'back of the middle finger'];
    next();
    host.append(h('div', { class: 'panel solmi' }, h('div', { class: 'seg modeseg', role: 'group' }, modeBtns), task, opts, wrap, h('div', { class: 'acts' }, bHear, bNext, showLetters, h('span', { class: 'keys-hint' }, T('Enter: next place'))), fb), sc.el);
    return { keys: e => { if (e.target.closest('input,select,textarea,summary,button')) return; if (e.key === 'Enter' && st.done) { e.preventDefault(); next(); } }, leave() { E.audio.stop(); } };
  }
  S.games.push({ id: 'hand', title: 'Guidonian hand', mount: mountHand });
  /* translations of the mutation, level and random-pitch texts */
  (function () {
    const K = ["Solmize a melody that changes hexachord: mutation and fa super la.", "Solmize this melody. With a B♭ in the signature the melody uses the natural and the soft hexachord, without it the natural and the hard hexachord.", "Press a syllable for each note. For a mutation press “Mutation”, then the old and the new syllable. Going up, a mutation takes the re of the new hexachord; going down, its la. Use as few mutations as possible. Fa super la: the note a semitone above la is sung fa, and the melody returns to that la.", "Check", "Clear note", "Level", "Level {n}: {m} notes", "{n} notes", "Give a syllable to every note: note {n} is still empty.", "Valid, but with {n} mutations: it can be done with {m}.", "From note {n} on, these syllables do not work: a mutation must happen on a note both hexachords share, with the re (going up) or the la (going down) of the new hexachord.", "Fa super la on note {n}: the note a semitone above la is sung fa, then the melody returns to la.", "No mutation is needed.", "A melody in a hexachord (ut re mi fa sol la), starting on a random pitch. The first note is {syl}. Listen, then give the syllable of each following note.", "A melody in the major scale (do re mi fa sol la si), starting on a random pitch. The first note is {syl}. Listen, then give the syllable of each following note.", "A melody with mutation: the natural and the {other} hexachord."], D = {"de": ["Solmisiere eine Melodie, die das Hexachord wechselt: Mutation und Fa super la.", "Solmisiere diese Melodie. Mit einem B♭ vorgezeichnet verwendet die Melodie das Hexachordum naturale und molle, ohne B♭ das naturale und das durum.", "Drücke für jede Note eine Silbe. Für eine Mutation drücke „Mutation“, dann die alte und die neue Silbe. Aufwärts nimmt die Mutation das re des neuen Hexachords, abwärts sein la. Nimm so wenige Mutationen wie möglich. Fa super la: Der Ton einen Halbton über dem la wird fa gesungen, und die Melodie kehrt zu diesem la zurück.", "Prüfen", "Note löschen", "Stufe", "Stufe {n}: {m} Töne", "{n} Töne", "Gib jeder Note eine Silbe: Note {n} ist noch leer.", "Gültig, aber mit {n} Mutationen: Es geht mit {m}.", "Ab Note {n} gehen diese Silben nicht auf: Eine Mutation muss auf einer Note geschehen, die beide Hexachorde teilen, mit dem re (aufwärts) oder dem la (abwärts) des neuen Hexachords.", "Fa super la auf Note {n}: Der Ton einen Halbton über dem la wird fa gesungen, dann kehrt die Melodie zum la zurück.", "Es ist keine Mutation nötig.", "Eine Melodie in einem Hexachord (ut re mi fa sol la), beginnend auf einem zufälligen Ton. Die erste Note ist {syl}. Höre zu und nenne die Silbe jeder folgenden Note.", "Eine Melodie in der Durtonleiter (do re mi fa sol la si), beginnend auf einem zufälligen Ton. Die erste Note ist {syl}. Höre zu und nenne die Silbe jeder folgenden Note.", "Eine Melodie mit Mutation: das Hexachord naturale und das {other}."], "fr": ["Solmisez une mélodie qui change d’hexacorde : mutation et fa super la.", "Solmisez cette mélodie. Avec un si♭ à l’armure, la mélodie utilise l’hexacorde naturel et le mou, sans si♭ le naturel et le dur.", "Appuyez sur une syllabe pour chaque note. Pour une mutation, appuyez sur « Mutation », puis sur l’ancienne et la nouvelle syllabe. En montant, la mutation prend le ré du nouvel hexacorde ; en descendant, son la. Faites aussi peu de mutations que possible. Fa super la : la note un demi-ton au-dessus du la se chante fa, et la mélodie revient à ce la.", "Vérifier", "Effacer la note", "Niveau", "Niveau {n} : {m} notes", "{n} notes", "Donnez une syllabe à chaque note : la note {n} est encore vide.", "Valable, mais avec {n} mutations : on peut le faire avec {m}.", "À partir de la note {n}, ces syllabes ne fonctionnent pas : une mutation doit se faire sur une note commune aux deux hexacordes, avec le ré (en montant) ou le la (en descendant) du nouvel hexacorde.", "Fa super la sur la note {n} : la note un demi-ton au-dessus du la se chante fa, puis la mélodie revient au la.", "Aucune mutation n’est nécessaire.", "Une mélodie dans un hexacorde (ut ré mi fa sol la), commençant sur une hauteur aléatoire. La première note est {syl}. Écoutez, puis donnez la syllabe de chaque note suivante.", "Une mélodie en gamme majeure (do ré mi fa sol la si), commençant sur une hauteur aléatoire. La première note est {syl}. Écoutez, puis donnez la syllabe de chaque note suivante.", "Une mélodie avec mutation : l’hexacorde naturel et le {other}."], "cs": ["Solmizuj melodii, která mění hexachord: mutace a fa super la.", "Solmizuj tuto melodii. S předznamenaným B♭ melodie používá hexachord naturale a molle, bez něj naturale a durum.", "Stiskni slabiku pro každý tón. Pro mutaci stiskni „Mutace“, pak starou a novou slabiku. Nahoru mutace bere re nového hexachordu, dolů jeho la. Použij co nejméně mutací. Fa super la: tón půltón nad la se zpívá fa a melodie se vrací k tomuto la.", "Zkontrolovat", "Smazat tón", "Úroveň", "Úroveň {n}: {m} tónů", "{n} tónů", "Dej slabiku každému tónu: tón {n} je ještě prázdný.", "Platné, ale s {n} mutacemi: jde to s {m}.", "Od tónu {n} tyto slabiky nefungují: mutace musí nastat na tónu, který oba hexachordy sdílejí, s re (nahoru) nebo la (dolů) nového hexachordu.", "Fa super la na tónu {n}: tón půltón nad la se zpívá fa, pak se melodie vrací k la.", "Mutace není potřeba.", "Melodie v hexachordu (ut re mi fa sol la), začínající na náhodném tónu. První tón je {syl}. Poslouchej a řekni slabiku každého dalšího tónu.", "Melodie v durové stupnici (do re mi fa sol la si), začínající na náhodném tónu. První tón je {syl}. Poslouchej a řekni slabiku každého dalšího tónu.", "Melodie s mutací: hexachord naturale a {other}."]};
    for (const l in D) { const o = {}; K.forEach((k, i) => { o[k] = D[l][i]; }); window.EAR_T[l] = Object.assign({}, o, window.EAR_T[l] || {}); }
  })();
})();
