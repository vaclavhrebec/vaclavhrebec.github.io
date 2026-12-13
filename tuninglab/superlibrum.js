/* Tuning Lab — Polyphony in tune.
   The polyphony of the Counterpoint Gym's Cantare super librum (its polyphonic models and the 5,200 pieces of its
   library, from the Josquin Research Project and other editions) played in four tunings:
     Pythagorean   every note from a chain of pure fifths, as written (G♯ and A♭ are different notes)
     meantone      the same with tempered fifths (¼ comma by default)
     equal         twelve equal semitones, for comparison
     pure          adaptive just intonation: every consonance is tuned pure, and the long notes lead. A note that starts
                   while a longer note sounds is tuned to it (pure fifth 3:2, fourth 4:3, thirds 5:4 and 6:5, sixths 5:3 and
                   8:5); a long note that enters under moving voices takes, of the pure possibilities, the one closest to a
                   fixed quarter-comma meantone grid, which keeps the comma from drifting; dissonant passing notes keep
                   the meantone step from the note before.
   The note strings are read with the Cantare app's own music model (gym/cantare/js/music.js). */
import { pieceFrom, alterationOf, gridOf, breveStarts, breveNumber } from '../../gym/cantare/js/music.js';
import * as cantor from '../../gym/cantare/js/cantor.js';

const { t, h, tone, stopAll, ac, C, fmt, fmtC } = window.LAB;
const BASE = '../../gym/cantare/';
const $ = s => document.querySelector(s);
const LETTER_P = [0, 2, 4, -1, 1, 3, 5]; /* C D E F G A B on the chain of fifths */
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const JI = { 0: 0, 1: C.FIFTH, '-1': 1200 - C.FIFTH, 4: C.THIRD, '-4': 1200 - C.THIRD, 3: 1200 - C.MINOR, '-3': C.MINOR };
const CONS = new Set([0, 1, -1, 3, -3, 4, -4]);
const VCOL = ['#c8102e', '#24479a', '#2f7d4a', '#b07a12', '#7b3fa0', '#0f7c86', '#a5532a', '#555'];

const S = Object.assign({ sys: 'pure', f: .25, limit: 11, a4: 440, tactus: 60, timbre: 'voice', twelve: false, src: 'models', comp: null, piece: null },
  (() => { try { return JSON.parse(localStorage.getItem('tl-superlibrum') || '{}'); } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem('tl-superlibrum', JSON.stringify(S)); } catch (e) {} };
/* 13 Dec 2026: the singing voice (Cantor) became the default sound, once for everyone */
if (!S.cantorDefault) { S.timbre = 'voice'; S.cantorDefault = true; save(); }

/* Voices are Cantor, without vibrato, so that every comma stays audible. Where the browser cannot run it, or until the
   singers are in, the synthesised tone of the lab stands in. */
let voiceUp = null;
function loadVoice() {
  if (!voiceUp) voiceUp = (async () => { const c = ac(); if (await cantor.attach(c, [c.destination])) await cantor.load(cantor.SINGERS); })().catch(() => { voiceUp = null; });
  return voiceUp;
}
const singing = () => S.timbre === 'voice' && cantor.ready('tenor');
function sound(f, o, key) {
  if (o.timbre === 'voice' && key != null) {
    const midiOfHz = hzz => 69 + 12 * Math.log2(hzz / S.a4), midi = midiOfHz(f);
    const who = midi >= 67 ? 'soprano' : midi >= 60 ? 'alto' : midi >= 50 ? 'tenor' : 'bass';
    if (cantor.ready(who)) {
      cantor.note({ key, voice: who, pan: o.pan || 0, at: o.at, end: o.at + o.dur, midi, a4: S.a4, level: o.vol * 1.2, dyn: 1, steady: true,
        syl: { on: [], v: 'a', co: [] }, tied: false, last: true });
      return { set: g => cantor.retune(key, o.at, midiOfHz(g)) };
    }
  }
  return tone(f, o);
}

/* ---------- the library ---------- */
let MODELS = [], COMPOSERS = [], LIST = [];
async function loadLibrary() {
  const lib = await fetch(BASE + 'data/library.json').then(r => r.json());
  const out = [];
  const walk = (g, path) => {
    (g.items || []).forEach(it => { if (it.poly || (it.v && it.n)) out.push({ ...it, path: path.join(' · ') }); });
    (g.subs || []).forEach(s => walk(s, [...path, s.group]));
  };
  lib.forEach(g => walk(g, [g.group]));
  MODELS = out;
  COMPOSERS = await fetch(BASE + 'jrp/index.json').then(r => r.json());
}
async function composerItems(code) {
  const d = await fetch(BASE + 'jrp/c/' + code + '.json').then(r => r.json());
  const out = [];
  const walk = (g, path) => {
    (g.items || []).forEach(it => out.push({ title: it.title, jrp: it.jrp, path: path.join(' · ') }));
    (g.subs || []).forEach(s => walk(s, [...path, s.group]));
  };
  walk(d, []);
  return out;
}
async function pieceItem(entry) {
  if (!entry.jrp) return entry;
  const p = await fetch(BASE + 'jrp/p/' + entry.jrp + '.json').then(r => r.json());
  return { ...p, jrp: entry.jrp };
}
/* a gymel or a model written note against note ("v": further voices under the same rhythm) */
function toPiece(item) {
  if (item.poly) return pieceFrom(item, []);
  const base = pieceFrom({ ...item, v: undefined, st: undefined }, []);
  const v0 = base.voices[0];
  (item.v || []).forEach((str, k) => {
    const col = str.trim().split(/\s+/); let j = 0;
    const notes = v0.notes.map(n => {
      if (n.rest) return { ...n };
      const m = /^(\d+)([bn#])?$/.exec(col[j++] || ''); return { ...n, step: m ? +m[1] : n.step, acc: m ? m[2] || '' : '' };
    });
    base.voices.push({ clef: (item.st && item.st[k]) || 'c1', name: '', notes, end: v0.end });
  });
  if (base.voices.length === 2 && !base.voices[1].name) { base.voices[0].name = 'Tenor'; base.voices[1].name = 'Cantus'; }
  return base;
}

/* ---------- tuning the notes ---------- */
let NOTES = [], VOICES = [], END = 0, PIECE = null, GRID = null;
const breveNo = tm => breveNumber(GRID, tm + 1e-6);
function prepare(piece) {
  PIECE = piece; GRID = gridOf(piece);
  VOICES = piece.voices.map((v, i) => ({ name: v.name || 'Voice ' + (i + 1), on: true, i }));
  NOTES = [];
  piece.voices.forEach((v, vi) => {
    let last = null;
    v.notes.forEach(n => {
      if (n.rest) { last = null; return; }
      const alt = alterationOf(n, piece.bflat), deg = ((n.step % 7) + 7) % 7, oct = Math.floor(n.step / 7);
      if (n.tie && last && last.step === n.step && last.alt === alt) { last.len += n.len; last.end = last.t + last.len; return; }
      const x = { vi, t: n.t, len: n.len, end: n.t + n.len, step: n.step, alt, deg, oct, p: LETTER_P[deg] + 7 * alt,
        et: (oct - 4) * 1200 + 100 * (SEMI[deg] + alt), name: 'CDEFGAB'[deg] + (alt > 0 ? '♯'.repeat(alt) : alt < 0 ? '♭'.repeat(-alt) : '') };
      NOTES.push(x); last = x;
    });
  });
  NOTES.sort((a, b) => a.t - b.t || b.len - a.len || a.et - b.et);
  END = NOTES.reduce((m, x) => Math.max(m, x.end), 0);
  retune();
}
/* cents of a note on a chain of fifths of the given size, kept in the octave where it is written */
function chain(x, fifth, twelve) {
  let p = x.p;
  if (twelve) { while (p > 8) p -= 12; while (p < -3) p += 12; } /* a 12-key keyboard E♭ … G♯ */
  const c = ((p * fifth) % 1200 + 1200) % 1200;
  return c + 1200 * Math.round((x.et - c) / 1200);
}
const MEAN14 = C.FIFTH - C.SC / 4;
function retune() {
  const fm = C.FIFTH - S.f * C.SC;
  NOTES.forEach(x => {
    x.c = { pyth: chain(x, C.FIFTH, S.twelve), mean: chain(x, fm, S.twelve), et: x.et };
    x.grid = chain(x, MEAN14, false);
  });
  adaptive();
}
function adaptive() {
  const done = [];
  const lastOf = new Map();
  let pureN = 0, consN = 0;
  NOTES.forEach(x => {
    const eps = 1e-6;
    const sounding = done.filter(y => y.vi !== x.vi && y.t <= x.t + eps && y.end > x.t + eps);
    const cons = sounding.filter(y => CONS.has(x.p - y.p));
    const anchorLen = sounding.reduce((m, y) => Math.max(m, y.len), 0);
    const pureTo = y => { const iv = JI[x.p - y.p], nom = x.grid - y.grid; return y.pure + iv + 1200 * Math.round((nom - iv) / 1200); };
    const prev = lastOf.get(x.vi);
    x.to = null;
    if (cons.length) {
      if (x.len >= anchorLen - eps) {
        /* a new long note: of the pure choices, the one nearest the meantone grid */
        let best = null;
        cons.forEach(y => { const c = pureTo(y); if (!best || Math.abs(c - x.grid) < Math.abs(best.c - x.grid)) best = { c, y }; });
        /* if every pure choice has wandered more than about two thirds of a comma, the long note returns to the grid */
        if (Math.abs(best.c - x.grid) > S.limit) { x.pure = x.grid; x.how = 'grid'; }
        else { x.pure = best.c; x.to = best.y; x.how = 'anchor'; }
      } else {
        /* a shorter note: tuned to the longest consonant note that sounds (then the lowest) */
        const y = [...cons].sort((a, b) => b.len - a.len || a.grid - b.grid || a.t - b.t)[0];
        x.pure = pureTo(y); x.to = y; x.how = 'pure';
      }
    } else if (sounding.length) {
      /* a dissonance: it keeps the offset of the longest note that sounds, so it moves with the harmony it passes through */
      const a = [...sounding].sort((p, q) => q.len - p.len)[0];
      x.pure = x.grid + (a.pure - a.grid); x.how = 'melodic';
    } else if (prev && prev.end >= x.t - 2 - eps) {
      /* alone: the step from the note before, with half the drift given back */
      x.pure = x.grid + (prev.pure - prev.grid) / 2; x.how = 'melodic';
    } else { x.pure = x.grid; x.how = 'grid'; }
    x.c.pure = x.pure;
    done.push(x); lastOf.set(x.vi, x);
    /* how pure is the result? every consonance this note makes with what sounds */
    sounding.forEach(y => { const d = x.p - y.p; if (!CONS.has(d)) return; consN++; const iv = x.pure - y.pure; const r = (((iv % 1200) + 1200) % 1200); const dev = Math.min(Math.abs(r - JI[d]), 1200 - Math.abs(r - JI[d])); if (dev < .01) pureN++; });
    for (let i = done.length - 1; i >= 0; i--) if (done[i].end <= x.t - eps) done.splice(i, 1); /* only what can still be sounding */
  });
  /* melodic drift: the largest difference between a step as sung and the same step in meantone */
  let maxMel = 0, range = [Infinity, -Infinity];
  const byV = new Map();
  NOTES.forEach(x => { const p = byV.get(x.vi); if (p && p.end >= x.t - 1e-6) maxMel = Math.max(maxMel, Math.abs((x.pure - p.pure) - (x.grid - p.grid))); byV.set(x.vi, x); const d = x.pure - x.grid; range[0] = Math.min(range[0], d); range[1] = Math.max(range[1], d); });
  STATS = { pureN, consN, maxMel, range };
}
let STATS = null;

/* ---------- playing ---------- */
let waited = false;
let playing = false, t0 = 0, pos0 = 0, timer = null, nextIdx = 0, active = [], startAt = 0;
const mps = () => 60 / S.tactus / 2; /* seconds per minim: the tactus is the semibreve */
const cA = () => S.sys === 'et' ? 900 : S.sys === 'pyth' ? 3 * C.FIFTH - 1200 : S.sys === 'mean' ? 3 * (C.FIFTH - S.f * C.SC) - 1200 : 3 * MEAN14 - 1200;
const hz = c => S.a4 * Math.pow(2, (c - cA()) / 1200);
const now = () => playing ? pos0 + (ac().currentTime - t0) / mps() : startAt;
function play(from) {
  stop(true);
  const c = ac();
  if (S.timbre === 'voice' && !singing() && !waited) { waited = true; Promise.race([loadVoice(), new Promise(r => setTimeout(r, 6000))]).then(() => play(from)); return; }
  waited = false;
  playing = true; pos0 = from == null ? startAt : from; t0 = c.currentTime + .1;
  nextIdx = NOTES.findIndex(x => x.end > pos0 + 1e-6); if (nextIdx < 0) nextIdx = NOTES.length;
  timer = setInterval(pump, 40); pump();
  $('#play').textContent = t('Stop'); requestAnimationFrame(frame);
}
function pump() {
  const c = ac(), horizon = pos0 + (c.currentTime + (singing() ? 1.2 : .35) - t0) / mps();
  while (nextIdx < NOTES.length && NOTES[nextIdx].t < horizon) {
    const x = NOTES[nextIdx++];
    if (!VOICES[x.vi].on) continue;
    const st = Math.max(x.t, pos0), at = t0 + (st - pos0) * mps(), dur = (x.end - st) * mps();
    const n = sound(hz(x.c[S.sys]), { at, dur: Math.max(.05, dur - .015), timbre: S.timbre, vol: .1, pan: VOICES.length > 1 ? (x.vi / (VOICES.length - 1) - .5) * .5 : 0 }, 'tl' + x.vi);
    active.push({ n, x });
  }
  active = active.filter(a => a.x.end > now() - .1);
  if (nextIdx >= NOTES.length && now() > END + .5) stop();
}
function stop(quiet) {
  if (timer) clearInterval(timer); timer = null;
  if (playing) startAt = Math.min(now(), END);
  playing = false; stopAll(); cantor.silence(); active = [];
  if (!quiet) { $('#play').textContent = t('Play'); draw(); }
}
/* switching the tuning while playing: the sounding and the already scheduled notes move at once */
function retuneLive() { active.forEach(a => a.n.set(hz(a.x.c[S.sys]))); }

/* ---------- drawing: the notes in time, and how far each is from equal temperament ---------- */
const cv = $('#roll'), cx = cv.getContext('2d');
const SPAN = () => +($('#zoom').value || 48); /* minims visible */
function frame() { draw(); if (playing) requestAnimationFrame(frame); }
function draw() {
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  const css = getComputedStyle(document.documentElement), fg = css.getPropertyValue('--fg').trim(), muted = css.getPropertyValue('--muted').trim(), line = css.getPropertyValue('--line').trim(), ok = css.getPropertyValue('--ok').trim();
  if (!NOTES.length) return;
  const cur = now(), span = SPAN(), left = Math.max(0, Math.min(cur - span * .25, Math.max(0, END - span * .9)));
  const top = H * .64, devH = H - top - 18;
  const lo = Math.min(...NOTES.map(x => x.et)) - 150, hi = Math.max(...NOTES.map(x => x.et)) + 150;
  const X = tm => 44 + (tm - left) / span * (W - 54), Y = c => 8 + (1 - (c - lo) / (hi - lo)) * (top - 20);
  /* breve lines */
  cx.strokeStyle = line; cx.lineWidth = 1; cx.font = '11px Inter, sans-serif'; cx.fillStyle = muted;
  const starts = GRID ? breveStarts(GRID, left, left + span) : [];
  starts.forEach(b => { const x = X(b); if (x < 44) return; cx.beginPath(); cx.moveTo(x, 4); cx.lineTo(x, H - 16); cx.stroke(); });
  const every = Math.max(1, Math.ceil(starts.length / 12));
  starts.forEach((b, i) => { const x = X(b); if (x < 44 || i % every) return; cx.fillText(String(breveNo(b)), x + 2, H - 4); });
  /* deviation strip */
  const DV = 30, YD = d => top + devH / 2 - Math.max(-DV, Math.min(DV, d)) / DV * (devH / 2);
  cx.fillStyle = muted; cx.fillText('+' + DV + ' c', 2, top + 10); cx.fillText('ET', 2, YD(0) + 4); cx.fillText('−' + DV + ' c', 2, top + devH);
  cx.strokeStyle = muted; cx.globalAlpha = .4; cx.beginPath(); cx.moveTo(44, YD(0)); cx.lineTo(W, YD(0)); cx.stroke(); cx.globalAlpha = 1;
  const vis = NOTES.filter(x => x.end > left && x.t < left + span);
  /* the pure connections */
  if (S.sys === 'pure') {
    cx.strokeStyle = ok; cx.globalAlpha = .55; cx.lineWidth = 1.2;
    vis.forEach(x => { if (!x.to) return; cx.beginPath(); cx.moveTo(X(x.t) + 1, Y(x.et)); cx.lineTo(X(x.t) + 1, Y(x.to.et)); cx.stroke(); });
    cx.globalAlpha = 1;
  }
  vis.forEach(x => {
    const col = VCOL[x.vi % VCOL.length], on = playing && x.t <= cur && cur < x.end;
    cx.fillStyle = col; cx.globalAlpha = VOICES[x.vi].on ? (on ? 1 : .72) : .18;
    const x0 = Math.max(44, X(x.t)), x1 = X(x.end) - 1.5;
    cx.fillRect(x0, Y(x.et) - (on ? 4 : 3), Math.max(2, x1 - x0), on ? 8 : 6);
    const d = x.c[S.sys] - x.et;
    cx.fillRect(x0, YD(d) - 1.5, Math.max(2, x1 - x0), 3);
    cx.globalAlpha = 1;
    if (span <= 64 && x1 - x0 > 26) { cx.fillStyle = fg; cx.font = '10px Inter, sans-serif'; cx.fillText(x.name + (Math.abs(d) >= .5 ? ' ' + fmt(d, 0) : ''), x0 + 2, Y(x.et) - 6); }
  });
  /* the cursor */
  const xc = X(cur); cx.strokeStyle = css.getPropertyValue('--accent').trim(); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(xc, 2); cx.lineTo(xc, H - 14); cx.stroke();
  sounding(cur);
}
cv.addEventListener('click', e => {
  const r = cv.getBoundingClientRect(), W = cv.clientWidth, span = SPAN(), cur = now();
  const left = Math.max(0, Math.min(cur - span * .25, Math.max(0, END - span * .9)));
  const tm = Math.max(0, left + (e.clientX - r.left - 44) / (W - 54) * span);
  startAt = Math.min(tm, END); if (playing) play(startAt); else draw();
});

/* what sounds at the cursor, and how pure it is */
function sounding(tm) {
  const el = $('#now'); if (!el) return;
  const xs = NOTES.filter(x => x.t <= tm + 1e-6 && x.end > tm + 1e-6 && VOICES[x.vi].on).sort((a, b) => a.c[S.sys] - b.c[S.sys]);
  const key = xs.map(x => x.vi + ':' + x.t).join('|') + S.sys + S.f + S.twelve;
  if (el.dataset.k === key) return; el.dataset.k = key;
  if (!xs.length) { el.textContent = ''; return; }
  const chips = [];
  for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) {
    const a = xs[i], b = xs[j], d = b.p - a.p; if (!CONS.has(d)) continue;
    const iv = b.c[S.sys] - a.c[S.sys], r = (((iv % 1200) + 1200) % 1200), dev = ((r - JI[d] + 1800) % 1200) - 600;
    chips.push(h('span', { class: 'chip ' + (Math.abs(dev) < .05 ? 'good' : Math.abs(dev) > 8 ? 'bad' : '') }, a.name + '–' + b.name + ' ' + (Math.abs(dev) < .05 ? t('pure') : fmt(dev, 1) + ' c')));
  }
  el.replaceChildren(h('b', null, xs.map(x => VOICES[x.vi].name.slice(0, 1) + ': ' + x.name + ' ' + fmt(x.c[S.sys] - x.et, 1)).join(' · ')), h('br'), ...chips);
}

/* ---------- the controls ---------- */
function stats() {
  const el = $('#stats'); if (!el || !STATS) return;
  const s = STATS;
  el.textContent = S.sys === 'pure'
    ? t('Adaptive pure: {p} of {n} consonances that begin are pure; a melodic step differs from meantone by at most {m} c; the pitch wanders between {a} and {b} c around the meantone grid.', { p: s.pureN, n: s.consN, m: s.maxMel.toFixed(1), a: fmt(s.range[0], 1), b: fmt(s.range[1], 1) })
    : S.sys === 'pyth' ? t('Pythagorean: fifths and fourths pure, major thirds 81:64 (+21.5 c), minor thirds 32:27 (−21.5 c); sharps high, flats low.')
    : S.sys === 'mean' ? t('Meantone: fifths {f} c, major thirds {m} c; sharps low, flats high.', { f: (C.FIFTH - S.f * C.SC).toFixed(2), m: (4 * (C.FIFTH - S.f * C.SC) - 2400).toFixed(2) })
    : t('Equal temperament: fifths 2 c narrow, major thirds 13.7 c wide, minor thirds 15.6 c narrow.');
}
function setSys(sys) {
  S.sys = sys; save();
  document.querySelectorAll('#sys button').forEach(b => b.setAttribute('aria-pressed', b.dataset.sys === sys));
  $('#meanbox').hidden = sys !== 'mean';
  $('#limbox').hidden = sys !== 'pure';
  $('#twbox').hidden = !(sys === 'mean' || sys === 'pyth');
  retuneLive(); stats(); $('#now').dataset.k = ''; draw();
}
async function fillPieces() {
  const sel = $('#piece'), q = ($('#filter').value || '').toLowerCase();
  if (S.src === 'models') LIST = MODELS.map((it, i) => ({ ...it, key: 'm' + i }));
  else { LIST = (await composerItems(S.src)).map(it => ({ ...it, key: it.jrp })); }
  const shown = LIST.filter(it => !q || (it.title + ' ' + it.path).toLowerCase().includes(q));
  sel.replaceChildren(...shown.map(it => h('option', { value: it.key, selected: S.piece === it.key }, (it.path ? it.path + ' — ' : '') + it.title)));
  if (!shown.some(it => it.key === S.piece) && shown.length) S.piece = shown[0].key;
}
async function loadPiece() {
  stop(true); startAt = 0;
  const entry = LIST.find(it => it.key === S.piece) || LIST[0]; if (!entry) return;
  $('#title').textContent = t('Loading…');
  try {
    const item = await pieceItem(entry);
    const piece = toPiece(item);
    prepare(piece);
    $('#title').textContent = piece.title;
    $('#credit').textContent = [piece.note, piece.credit].filter(Boolean).join(' ').slice(0, 600);
    voicesUI(); stats(); $('#now').dataset.k = ''; draw();
  } catch (e) { console.error(e); $('#title').textContent = t('This piece could not be loaded.'); }
  save();
}
function voicesUI() {
  $('#voices').replaceChildren(...VOICES.map(v => {
    const cb = h('input', { type: 'checkbox', checked: v.on });
    cb.addEventListener('change', () => { v.on = cb.checked; $('#now').dataset.k = ''; draw(); if (playing) play(now()); });
    return h('label', { class: 'chk', style: 'margin-right:12px' }, cb, h('span', { style: 'display:inline-block;width:10px;height:10px;border-radius:2px;background:' + VCOL[v.i % VCOL.length] }), v.name);
  }));
}
function controls() {
  const src = $('#src');
  src.replaceChildren(h('option', { value: 'models', selected: S.src === 'models' }, t('Polyphonic models (Cantare super librum)')),
    h('optgroup', { label: t('Josquin Research Project') }, COMPOSERS.map(c => h('option', { value: c.code, selected: S.src === c.code }, c.group + ' (' + c.count + ')'))));
  const fr = $('#frac'); fr.value = S.f; $('#fracout').textContent = fracTxt();
  $('#a4').value = S.a4; $('#tactus').value = S.tactus; $('#tacout').textContent = S.tactus;
  $('#timbre').value = S.timbre; $('#twelve').checked = S.twelve;
}
const fracTxt = () => { const k = [[1 / 4, '¼'], [1 / 3, '⅓'], [2 / 7, '²⁄₇'], [1 / 5, '⅕'], [1 / 6, '⅙'], [2 / 9, '²⁄₉']].find(([v]) => Math.abs(v - S.f) < .002); return (k ? k[1] : S.f.toFixed(3)) + ' ' + t('comma'); };

async function init() {
  $('#title').textContent = t('Loading…');
  await loadLibrary();
  controls();
  if (!S.piece) { const i = MODELS.findIndex(m => /Mille regretz/.test(m.title)); S.piece = 'm' + Math.max(0, i); }
  await fillPieces(); await loadPiece(); setSys(S.sys);
  $('#src').addEventListener('change', async e => { S.src = e.target.value; S.piece = null; $('#filter').value = ''; await fillPieces(); await loadPiece(); });
  $('#filter').addEventListener('input', () => fillPieces());
  $('#piece').addEventListener('change', e => { S.piece = e.target.value; loadPiece(); });
  document.querySelectorAll('#sys button').forEach(b => b.addEventListener('click', () => setSys(b.dataset.sys)));
  $('#frac').addEventListener('input', e => { S.f = +e.target.value; $('#fracout').textContent = fracTxt(); retune(); retuneLive(); stats(); save(); $('#now').dataset.k = ''; draw(); });
  document.querySelectorAll('[data-frac]').forEach(b => b.addEventListener('click', () => { S.f = +b.dataset.frac; $('#frac').value = S.f; $('#fracout').textContent = fracTxt(); retune(); retuneLive(); stats(); save(); $('#now').dataset.k = ''; draw(); }));
  $('#limit').value = S.limit; $('#limout').textContent = S.limit + ' c';
  $('#limit').addEventListener('input', e => { S.limit = +e.target.value; $('#limout').textContent = S.limit + ' c'; retune(); retuneLive(); stats(); save(); $('#now').dataset.k = ''; draw(); });
  $('#twelve').addEventListener('change', e => { S.twelve = e.target.checked; retune(); retuneLive(); save(); $('#now').dataset.k = ''; draw(); });
  $('#a4').addEventListener('change', e => { S.a4 = Math.max(380, Math.min(520, +e.target.value || 440)); save(); retuneLive(); });
  $('#tactus').addEventListener('input', e => { S.tactus = +e.target.value; $('#tacout').textContent = S.tactus; save(); if (playing) play(now()); });
  $('#timbre').addEventListener('change', e => { S.timbre = e.target.value; save(); if (playing) play(now()); });
  $('#zoom').addEventListener('input', draw);
  $('#play').addEventListener('click', () => (playing ? stop() : play()));
  $('#rewind').addEventListener('click', () => { startAt = 0; if (playing) play(0); else draw(); });
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea')) return;
    if (e.code === 'Space') { e.preventDefault(); playing ? stop() : play(); }
    const k = { Digit1: 'pyth', Digit2: 'mean', Digit3: 'et', Digit4: 'pure' }[e.code]; if (k) setSys(k);
  });
  window.addEventListener('resize', draw);
}
/* Marchetto of Padua: a 6–8 and a 3–5 cadence with the sharp at four fifths of a whole tone above its natural,
   against the Pythagorean apotome and the ¼-comma meantone chromatic semitone */
function marchetto(kind) {
  if (playing) stop(); else { stopAll(); cantor.silence(); }
  const c = ac(), t0 = c.currentTime + .05, a = S.a4 / 2;
  const up = (f, ct) => f * Math.pow(2, ct / 1200), g = up(a, -203.91);
  const sharp = { pyth: 113.69, mean: 76.05, march: 203.91 * 4 / 5 }[kind];
  const Fs = up(up(a, 792.18), sharp), G2 = up(g, 1200), Cs = up(up(a, 294.13), sharp), D = up(g, 701.96);
  [[a, Fs, 0, 1.4], [g, G2, 1.4, 1.6], [a, Cs, 3.4, 1.4], [g, D, 4.8, 1.8]].forEach(([lo, hi, at, d]) => {
    sound(lo, { at: t0 + at, dur: d, timbre: S.timbre, vol: .13 }, 'marLo'); sound(hi, { at: t0 + at, dur: d, timbre: S.timbre, vol: .13 }, 'marHi');
  });
}
document.querySelectorAll('[data-mar]').forEach(b => b.addEventListener('click', () => marchetto(b.dataset.mar)));
window.LAB.onLang(() => { if (COMPOSERS.length) controls(); stats(); $('#play').textContent = t(playing ? 'Stop' : 'Play'); if ($('#now')) $('#now').dataset.k = ''; draw(); });
init();
