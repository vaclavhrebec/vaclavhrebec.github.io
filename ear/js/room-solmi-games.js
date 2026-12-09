/* Solmization room — four more games: mutation, which hexachord, syllables from the sound, the Guidonian hand.
   They use the helpers of room-solmi.js (E.solmi): the hexachords of the gamut, spelling on the staff, playing, the staff drawing. */
'use strict';
(function () {
  const h = E.h, T = E.t, S = E.solmi, MODES = S.MODES, HEXSYL = MODES.hex.syl;
  const HX = S.HEX.map(x => Object.assign({}, x, { set: MODES.hex.semis.map(s => x.b + s) }));   // the hexachords with their six notes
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

  /* ================= 1. mutation ================= */
  function genMutation() {
    for (let tries = 0; tries < 800; tries++) {
      const h1 = E.pick(HX), h2 = E.pick(HX.filter(x => x.t !== h1.t));
      if (!h1.set.some(m => h2.set.includes(m))) continue;
      const p1 = S.melodyWalk(3 + E.rand(3), 0, 5, E.rand(3), SIX).map(d => h1.set[d]);
      const pivot = p1[p1.length - 1]; if (!h2.set.includes(pivot)) continue;
      const p2 = S.melodyWalk(4 + E.rand(2), 0, 5, rel(pivot, h2), SIX).map(d => h2.set[d]).slice(1);
      const mel = p1.concat(p2);
      if (!p2.some(m => !h1.set.includes(m)) || Math.min(...mel) < 53 || Math.max(...mel) > 81) continue;
      if (mel.some((m, i) => i && m === mel[i - 1])) continue;
      const valid = [];
      for (let j = 0; j < mel.length - 1; j++) {
        if (!mel.slice(0, j + 1).every(m => h1.set.includes(m))) break;
        TYPES.forEach(t => { if (t !== h1.t && HX.some(H => H.t === t && mel.slice(j).every(m => H.set.includes(m)))) valid.push({ j, t }); });
      }
      if (!valid.length) continue;
      const e = mel.findIndex(m => !h1.set.includes(m));
      return { mel, h1, valid, e };
    }
  }
  S.genMutation = genMutation; S.HXSETS = HX;
  function mountMutation(host) {
    const st = { it: null, sel: -1, ty: null, done: false }, sc = board(), fb = feedback();
    const stage = h('div', { class: 'solstage' }), task = h('p', { class: 'soltask' });
    const tyBtns = TYPES.map(t => h('button', { type: 'button', class: 'btn', 'data-t': t, onclick: () => pickType(t) }, S.hexName(t)));
    const bHear = h('button', { type: 'button', class: 'btn', onclick: () => hear() }, '▶ ' + T('Hear the melody'));
    const bShow = h('button', { type: 'button', class: 'btn', onclick: () => reveal(null) }, T('Show the solution'));
    const bNext = h('button', { type: 'button', class: 'btn primary', onclick: () => next() }, T('Next melody'));
    const sylOf = (m, H) => HEXSYL[rel(m, H)];
    function labels(sol) {
      const it = st.it;
      return it.mel.map((m, i) => {
        if (!sol) return i < it.e ? sylOf(m, it.h1) : '?';
        const s1 = i <= sol.j ? sylOf(m, it.h1) : '', s2 = i >= sol.j ? sylOf(m, sol.H) : '';
        return i < sol.j ? s1 : i === sol.j ? s1 + '=' + s2 : s2;
      });
    }
    function draw(sol) {
      const it = st.it;
      stage.innerHTML = S.staff(it.mel.map(S.spellMidi), { labels: labels(sol), numbers: true });
      const svg = stage.querySelector('svg');
      svg.classList.add('pick');
      svg.querySelectorAll('.nt').forEach(g => g.addEventListener('click', () => pickNote(+g.dataset.i)));
      if (st.sel >= 0) mark(svg, st.sel, 'sel');
    }
    function next() {
      E.audio.stop(); st.it = genMutation(); st.sel = -1; st.ty = null; st.done = false;
      tyBtns.forEach(b => b.classList.remove('on', 'is-right', 'is-wrong'));
      draw(null);
      const it = st.it;
      task.innerHTML = T('You sing in the {hex} hexachord, and the first note is {syl}. At some point the melody leaves it. Tap the note where you mutate, then choose the hexachord you mutate to.', { hex: hexTxt(it.h1.t), syl: sylHtml(sylOf(it.mel[0], it.h1)) });
      tell(fb, '', '<span class="muted">' + T('A mutation changes the hexachord on a note that both hexachords have in common: the note gets a new syllable, and the melody goes on.') + '</span>');
      bNext.disabled = true; bShow.disabled = false;
    }
    function pickNote(i) { if (st.done) return; st.sel = i; clearMarks(stage.querySelector('svg')); mark(stage.querySelector('svg'), i, 'sel'); if (st.ty) check(); }
    function pickType(t) {
      if (st.done) return; st.ty = t;
      tyBtns.forEach(b => b.classList.toggle('on', b.dataset.t === t));
      if (st.sel >= 0) check();
    }
    function solOf(j, t) { const it = st.it; return { j, t, H: HX.find(H => H.t === t && it.mel.slice(j).every(m => H.set.includes(m))) }; }
    function check() {
      const it = st.it, j = st.sel, t = st.ty, mel = it.mel;
      const pre = mel.slice(0, j + 1).every(m => it.h1.set.includes(m));
      const sol = solOf(j, t), ok = pre && sol.H && t !== it.h1.t && j < mel.length - 1;
      sc.add(!!ok);
      if (ok) return reveal(sol, true);
      let why;
      if (!pre) { const k = mel.findIndex(m => !it.h1.set.includes(m)); why = T('Too late: note {n} has no syllable in the {hex} hexachord, so you have to mutate on note {m} at the latest.', { n: k + 1, hex: S.hexName(it.h1.t), m: k }); }
      else if (t === it.h1.t) why = T('That is the same hexachord: choose another one.');
      else if (j >= mel.length - 1) why = T('The last note is too late: the melody must go on after the mutation.');
      else {
        const best = HX.filter(H => H.t === t).map(H => ({ H, k: mel.findIndex((m, i) => i >= j && !H.set.includes(m)) })).sort((a, b) => (b.k < 0 ? 99 : b.k) - (a.k < 0 ? 99 : a.k))[0];
        why = T('The {hex} hexachord does not contain note {n}, which comes after the mutation.', { hex: S.hexName(t), n: best.k + 1 });
      }
      tell(fb, 'bad', '<b>' + T('Not yet.') + '</b> ' + why);
    }
    function reveal(sol, ok) {
      const it = st.it; st.done = true; E.audio.stop();
      if (!sol) { const v = it.valid[it.valid.length - 1]; sol = solOf(v.j, v.t); }
      draw(sol);
      mark(stage.querySelector('svg'), sol.j, ok ? 'ok' : 'on');
      const others = it.valid.filter(v => !(v.j === sol.j && v.t === sol.t)).map(v => T('note {n} into the {hex} hexachord', { n: v.j + 1, hex: S.hexName(v.t) }));
      const s1 = sylOf(it.mel[sol.j], it.h1), s2 = sylOf(it.mel[sol.j], sol.H);
      tell(fb, ok ? 'ok' : '', '<b>' + (ok ? T('Right.') : T('One solution.')) + '</b> ' + T('Mutate on note {n}: {a} becomes {b} in the {hex} hexachord.', { n: sol.j + 1, a: sylHtml(s1), b: sylHtml(s2), hex: S.hexName(sol.t) }) +
        (others.length ? ' ' + T('Also possible') + E.colon() + others.join('; ') + '.' : ''));
      bNext.disabled = false; bShow.disabled = true;
      bNext.focus({ preventScroll: true });
    }
    function hear() {
      const svg = stage.querySelector('svg');
      S.play(st.it.mel, { gap: .6, on: i => { clearMarks(svg); mark(svg, i, 'on'); if (st.sel >= 0 && !st.done) mark(svg, st.sel, 'sel'); }, end: () => { clearMarks(svg); if (st.sel >= 0 && !st.done) mark(svg, st.sel, 'sel'); } });
    }
    next();
    host.append(h('div', { class: 'panel solmi' }, task, stage, h('div', { class: 'acts' }, tyBtns), h('div', { class: 'acts' }, bHear, bShow, bNext, h('span', { class: 'keys-hint' }, T('Enter: next melody'))), fb), sc.el);
    return { keys: e => { if (e.target.closest('input,select,textarea,summary,button')) return; if (e.key === 'Enter' && st.done) { e.preventDefault(); next(); } }, leave() { E.audio.stop(); } };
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
      stage.innerHTML = S.staff(st.mel.map(S.spellMidi), {});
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
    const stage = h('div', { class: 'solchips' }), task = h('p', { class: 'soltask' });
    const syWrap = h('div', { class: 'acts sylrow' });
    const bHear = h('button', { type: 'button', class: 'btn', onclick: () => hear() }, '▶ ' + T('Hear the melody'));
    const bNext = h('button', { type: 'button', class: 'btn primary', onclick: () => next() }, T('Next melody'));
    const M = () => MODES[S.cfg.mode];
    let chips = [], syBtns = [];
    function next() {
      E.audio.stop(); const m = M(), n = m.syl.length;
      st.sc = E.pick(S.cfg.mode === 'hex' ? S.HEX.filter(x => x.b < 70) : S.HEP);
      const len = 5 + E.rand(3);
      do { st.deg = S.melodyWalk(len, 0, n - 1, E.rand(n), [-3, -2, -1, 1, 2, 3]); } while (st.deg.some((d, i) => i && d === st.deg[i - 1]));
      st.mel = st.deg.map(d => st.sc.b + m.semis[d]);
      st.i = 1; st.errs = 0; st.done = false;
      chips = st.deg.map((d, i) => h('button', { type: 'button', class: 'chip2', title: T('Hear this note'), onclick: () => { E.audio.stop(); E.audio.tone(E.mtof(st.mel[i]), E.audio.now(), .9, {}); } },
        h('span', { class: 'sn' }, i + 1), h('span', { class: 'st' }, i === 0 ? m.syl[d] : '·')));
      chips[0].classList.add('given');
      stage.textContent = ''; stage.append(...chips); mark2();
      syWrap.textContent = ''; syBtns = m.syl.map((s, k) => h('button', { type: 'button', class: 'btn sybtn', onclick: () => answer(k) }, s)); syWrap.append(...syBtns);
      const letter = E.noteName({ l: st.sc.L, a: 0, o: 0 });
      task.innerHTML = S.cfg.mode === 'hex'
        ? T('A melody in the {hex} hexachord, with {letter} as ut. The first note is {syl}. Listen, then give the syllable of each following note.', { hex: '<b>' + T(st.sc.t) + '</b>', letter: '<b>' + letter + '</b>', syl: sylHtml(m.syl[st.deg[0]]) })
        : T('A melody in the major scale with {letter} as do. The first note is {syl}. Listen, then give the syllable of each following note.', { letter: '<b>' + letter + '</b>', syl: sylHtml(m.syl[st.deg[0]]) });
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
    next();
    host.append(h('div', { class: 'panel solmi' }, modeSw, task, stage, syWrap, h('div', { class: 'acts' }, bHear, bNext, h('span', { class: 'keys-hint' }, T('Space: hear · Enter: next melody'))), fb), sc.el);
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
})();
