/* Improvising canons: sing the dux, the comites follow; everything is written on staves as you sing. */
import { pieceFrom, fitClef, clefFor, CLEF_ORDER, readTokens } from '../cantare/js/music.js';
import { readAnyFile, ACCEPT_ALL } from '../cantare/js/formats.js';
import { engraveSystems, systemSVG, glyphIcon } from '../cantare/js/engrave.js';
import { analyse, rules, nextSteps, MOTION_NAME, INTERVAL_NAME, consonant } from './rules.js';
import { findPatterns, realise } from './patterns.js';
import * as cantor from '../cantare/js/cantor.js';

const $ = id => document.getElementById(id);
const escH = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- the canons: for each number of voices, the dispositions that leave the dux the most freedom ----------
   each comes enters one note after the one before; the numbers are its interval to the dux in steps of the scale.
   Worked out by rules.js: every disposition with comites within an octave of the dux was tried, and these are the
   freest (the growth of the number of correct melodies per note), both with real intervals (unison, fourth, fifth,
   octave: the comes copies your voice exactly) and with intervals in steps of the scale. */
const CANONS = {
  2: [[0], [7], [-7], [4], [-4], [3], [-3], [2], [-2], [5], [-5], [1], [-1], [6], [-6]],
  3: [[-4, 3], [7, -4], [7, 3], [-7, 4], [-7, 7], [-7, 2], [-2, 5], [-2, 3], [-2, -4], [5, 3], [5, -4]],
  4: [[7, -4, 3], [-7, 4, -3], [7, 3, -4], [-7, -3, 4], [-2, 5, 3], [7, -2, 5], [-2, 5, -4], [-7, 2, -5], [-2, -4, -6], [2, -5, 4]],
  5: [[7, -7, -3, 4], [7, -7, 4, -3], [-7, 7, -4, 3], [-2, 5, -4, 3], [7, -2, 5, 3], [7, -2, -4, 3], [5, -2, -4, 3], [7, 5, -4, 3]],
};
/* real intervals: semitones and pure ratio */
const REAL = { 0: [0, 1], 3: [5, 4 / 3], '-3': [-5, 3 / 4], 4: [7, 3 / 2], '-4': [-7, 2 / 3], 7: [12, 2], '-7': [-12, 1 / 2] };
const isReal = ts => ts.every(t => t in REAL);
const key = ts => ts.join(',');
const voicesOf = ts => [[0, 0], ...ts.map((t, i) => [i + 1, t])];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function canonName(ts, withSpeed) {
  const sp = i => (withSpeed && rateOf(i) !== 1 ? ' in ' + SPEEDS.find(x => x[0] === S.speed[i])[2] + ' ' + SPEEDS.find(x => x[0] === S.speed[i])[1] : '');
  if (ts.length === 1) return (ts[0] === 0 ? 'At the unison' : 'At the ' + INTERVAL_NAME(ts[0])) + sp(0);
  return cap(ts.map((t, i) => INTERVAL_NAME(t) + sp(i)).join(', then '));
}
const ANALYSES = new Map();
const analysisOf = ts => { const k = key(ts); if (!ANALYSES.has(k)) ANALYSES.set(k, analyse(voicesOf(ts))); return ANALYSES.get(k); };

/* ---------- settings ---------- */
const UNIT_MIN = { L: 8, B: 4, S: 2, M: 1 };
const UNIT_NAME = { L: 'longa', B: 'brevis', S: 'semibrevis', M: 'minima' };
const UNIT_PL = { L: 'longae', B: 'breves', S: 'semibreves', M: 'minimae' };
const DEF = { n: 2, canon: { 2: '4', 3: '-4,3', 4: '7,-4,3', 5: '7,-7,-3,4' }, unit: 'S', minim: 120, metro: true, metroVol: 60, beat: 'palm',
  mode: 'voice', tune: 'pure', snap: false, ref: 440, hear: false, speakers: false, vol: 70, comesVol: 100, lat: null, gains: [80, 80, 80, 80], start: 'auto', bb: false, rules: false,
  speed: ['1', '1', '1', '1'], entry: [0, 0, 0, 0], from: 'prev',
  cf: { on: false, title: '', steps: [], bb: false, oct: 0, len: 2, vol: 100 } };
let S = { ...DEF, canon: { ...DEF.canon }, cf: { ...DEF.cf } };
try {
  const old = JSON.parse(localStorage.getItem('canon-settings') || '{}');
  Object.assign(S, old);
  S.canon = { ...DEF.canon, ...(old.canon || {}) };
  /* the earlier page: a preset and an entry in beats */
  const P = { u: 0, '5u': 4, '5d': -4, '4u': 3, '4d': -3, '8u': 7, '8d': -7, d2u: 1, d2d: -1, d3u: 2, d3d: -2, d6u: 5, d6d: -5, d7u: 6, d7d: -6 };
  if (old.preset && !old.canon) { if (old.preset in P) { S.n = 2; S.canon[2] = String(P[old.preset]); } }
  S.cf = { ...DEF.cf, ...(old.cf || {}) };
  if (!Array.isArray(S.speed) || S.speed.length < 4) S.speed = ['1', '1', '1', '1'];
  if (!Array.isArray(S.entry) || S.entry.length < 4) S.entry = [0, 0, 0, 0];
  if (!Array.isArray(S.gains) || S.gains.length < 4) S.gains = [...(S.gains || []), 80, 80, 80, 80].slice(0, 4);
} catch (e) { /* storage may be blocked */ }
const save = () => { try { localStorage.setItem('canon-settings', JSON.stringify(S)); } catch (e) { /* ignore */ } };
const curTs = () => {
  /* any canon: the list gives the freest ones, the builder every other (a key is the comes' intervals to the dux, e.g. "4,-3") */
  const ts = String(S.canon[S.n]).split(',').map(Number);
  return ts.length === S.n - 1 && ts.every(t => Number.isInteger(t) && Math.abs(t) <= 11) ? ts : CANONS[S.n][0];
};
/* mensural canons: each comes may sing at its own speed (a proportion to the dux) and enter after any number of units */
const SPEEDS = [['3', '3:1', 'proportio tripla'], ['2', '2:1', 'proportio dupla'], ['3/2', '3:2', 'sesquialtera'], ['4/3', '4:3', 'sesquitertia'], ['1', '1:1', 'equal'],
  ['3/4', '3:4', 'subsesquitertia'], ['2/3', '2:3', 'subsesquialtera'], ['1/2', '1:2', 'subdupla'], ['1/3', '1:3', 'subtripla']];
const RATE = { '3': 3, '2': 2, '3/2': 1.5, '4/3': 4 / 3, '1': 1, '3/4': 0.75, '2/3': 2 / 3, '1/2': 0.5, '1/3': 1 / 3 };
const rateOf = i => RATE[S.speed[i]] || 1;
const entryOf = i => (S.entry[i] > 0 ? S.entry[i] : i + 1);
const isPlain = ts => ts.every((_, i) => rateOf(i) === 1 && entryOf(i) === i + 1);
const spm = () => 60 / S.minim;                       /* seconds per minim */
const unitSec = () => UNIT_MIN[S.unit] * spm();
const slotMin = () => (S.unit === 'M' ? 1 : 2);       /* the grid the singing is read in: semibreves, or minims */
const slotSec = () => slotMin() * spm();

/* ---------- the toolbar ---------- */
const COLORS = ['var(--accent)', 'var(--v2)', 'var(--v3)', '#b07a2a', '#7d5aa6'];
function dispSVG(ts) {
  /* when each voice enters (left to right) and how high it sings (up and down); the dux in red */
  const vs = voicesOf(ts), W = 130, H = 46, n = vs.length, cw = (W - 8) / (n + 1);
  const lo = Math.min(...vs.map(v => v[1])), hi = Math.max(...vs.map(v => v[1])), y = t => hi === lo ? H / 2 : 6 + (hi - t) / (hi - lo) * (H - 12);
  let o = `<svg class="disp" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
  vs.forEach(([d, t], i) => { o += `<rect x="${4 + d * cw}" y="${y(t) - 2.5}" width="${W - 8 - d * cw}" height="5" fill="${COLORS[i]}" opacity="${i ? .85 : 1}"/>`; });
  return o + '</svg>';
}
const FREE_MAX = 7.5;
const freeBars = l => `<span class="free" title="Freedom of the dux: about ${l.toFixed(1)} good continuations per note">${[1, 2, 3, 4, 5].map(k => `<i class="${l / FREE_MAX * 5 >= k - .5 ? 'on' : ''}"></i>`).join('')}</span>`;
function buildTools() {
  const nv = $('nv'); nv.innerHTML = '';
  [2, 3, 4, 5].forEach(n => { const b = document.createElement('button'); b.className = 'b'; b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', String(S.n === n)); b.onclick = () => { S.n = n; save(); afterCanon(); }; nv.append(b); });
  const box = $('canons'); box.innerHTML = '';
  const list = CANONS[S.n].map(ts => ({ ts, l: analysisOf(ts).lambda })).sort((a, b) => b.l - a.l);
  const cur = key(curTs());
  list.forEach(({ ts, l }) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cn-b'; b.setAttribute('aria-pressed', String(key(ts) === cur));
    b.innerHTML = dispSVG(ts) + `<span class="nm">${escH(canonName(ts))}</span><span class="kind"><span>${isReal(ts) ? 'Real intervals' : 'Scale steps'}</span>${freeBars(l)}</span>`;
    b.onclick = () => { S.canon[S.n] = key(ts); save(); afterCanon(); };
    box.append(b);
  });
  const ts = curTs();
  $('chosen').innerHTML = `<b>${escH(canonName(ts, true))}.</b> ` + ts.map((t, i) => `Comes ${i + 1} enters ${entryOf(i)} ${entryOf(i) > 1 ? UNIT_PL[S.unit] : UNIT_NAME[S.unit]} after you, at the ${escH(INTERVAL_NAME(t))}${rateOf(i) !== 1 ? ', ' + escH(speedText(i)) : ''}.`).join(' ');
  renderBuilder();
}
const timesWords = x => (Math.abs(x - 2) < 1e-9 ? 'twice' : Math.abs(x - 3) < 1e-9 ? 'three times' : Math.abs(x - 1.5) < 1e-9 ? 'one and a half times' : Math.abs(x - 4 / 3) < 1e-9 ? 'one and a third times' : Math.abs(x - 4) < 1e-9 ? 'four times' : x.toFixed(2) + ' times');
function speedText(i) {
  const r = rateOf(i), sp = SPEEDS.find(x => x[0] === S.speed[i]);
  return r > 1 ? `at ${sp[1]} (${sp[2]}): its notes are ${timesWords(r)} as short as yours` : `at ${sp[1]} (${sp[2]}): its notes are ${timesWords(1 / r)} as long as yours`;
}
/* ---------- the builder: every canon, not only the freest ones ---------- */
const UP = ['unison', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'octave'];
const relName = r => (r === 0 ? 'unison' : UP[Math.abs(r)] + (r > 0 ? ' up' : ' down'));
function renderBuilder() {
  const box = $('builder'); if (!box) return;
  const ts = curTs(), prev = S.from === 'prev', A = analysisOf(ts);
  let h = `<div class="row"><span class="lbl">Count each interval from</span><span class="seg" role="group" aria-label="Count each interval from">
      <button class="b" type="button" data-from="dux" aria-pressed="${!prev}">the dux</button><button class="b" type="button" data-from="prev" aria-pressed="${prev}">the voice before</button></span></div>`;
  h += '<div class="bld">';
  ts.forEach((t, i) => {
    const base = prev && i ? ts[i - 1] : 0, rel = t - base;
    h += `<div class="bl" style="--c:${COLORS[i + 1]}"><span class="sw"></span><b>Comes ${i + 1}</b>
      <label>sings<select data-bi="${i}" data-k="int" aria-label="Interval of comes ${i + 1}">${[...Array(23).keys()].map(k => k - 11).map(r => `<option value="${r}"${r === rel ? ' selected' : ''}>${r === 0 ? 'the same note' : (Math.abs(r) > 7 ? (Math.abs(r) === 8 ? 'a ninth' : Math.abs(r) === 9 ? 'a tenth' : Math.abs(r) === 10 ? 'an eleventh' : 'a twelfth') + (r > 0 ? ' up' : ' down') : 'a ' + relName(r))}</option>`).join('')}</select></label>
      <label>at speed<select data-bi="${i}" data-k="speed" aria-label="Speed of comes ${i + 1}">${SPEEDS.map(([v, n, nm]) => `<option value="${v}"${S.speed[i] === v ? ' selected' : ''}>${n}${v === '1' ? ' (as you)' : ' ' + nm}</option>`).join('')}</select></label>
      <label>enters after<select data-bi="${i}" data-k="entry" aria-label="Entry of comes ${i + 1}">${[...Array(16).keys()].map(k => k + 1).map(u => `<option value="${u}"${entryOf(i) === u ? ' selected' : ''}>${u} ${u > 1 ? UNIT_PL[S.unit] : UNIT_NAME[S.unit]}${u === i + 1 ? ' (usual)' : ''}</option>`).join('')}</select></label>
      <span class="ds">${prev && i ? `= ${escH(INTERVAL_NAME(t))} of the dux` : ''}</span></div>`;
  });
  h += '</div>';
  let msg;
  if (!isPlain(ts)) {
    const ctc = ts.map((_, i) => rateOf(i) > 1 ? `Comes ${i + 1} catches up with you after ${(rateOf(i) * entryOf(i) / (rateOf(i) - 1)).toFixed(1).replace(/\.0$/, '')} ${UNIT_PL[S.unit]} of singing, and is silent from then on.` : '').filter(Boolean);
    msg = `A mensural canon: the voices do not move together, so the rules and patterns of the page cannot guide you; the staves show where they meet. ${ctc.join(' ')}`;
  } else if (A.lambda > 0) msg = `This canon can be sung on for ever; freedom of the dux ${A.lambda.toFixed(1)} good continuations per note.`;
  else msg = 'No melody can be sung on for ever in this canon: every melody will sooner or later meet a dissonance, a parallel fifth or (in two voices) a hidden one. Try another interval.';
  box.innerHTML = h + `<p class="note" id="bmsg">${escH(msg)}</p>`;
  box.querySelectorAll('[data-from]').forEach(b => { b.onclick = () => { S.from = b.dataset.from; save(); renderBuilder(); }; });
  box.querySelectorAll('select[data-bi]').forEach(sel => { sel.onchange = () => {
    const i = +sel.dataset.bi, ts2 = [...curTs()], k = sel.dataset.k;
    if (running) stop();
    if (k === 'int') {
      const old = ts2[i], base = S.from === 'prev' && i ? ts2[i - 1] : 0, nv = Math.max(-11, Math.min(11, base + +sel.value));
      ts2[i] = nv;
      /* the voices after it keep their interval to the voice before them */
      if (S.from === 'prev') for (let j = i + 1; j < ts2.length; j++) ts2[j] = Math.max(-11, Math.min(11, ts2[j] + (nv - old)));
      S.canon[S.n] = key(ts2);
    } else if (k === 'speed') {
      S.speed[i] = sel.value;
      /* a faster comes needs a long entry, or it catches up with you at once */
      const r = rateOf(i); if (r > 1 && !S.entry[i]) S.entry[i] = Math.max(i + 1, Math.ceil(8 * (r - 1) / r));
      if (r <= 1 && S.entry[i] && S.entry[i] === Math.max(i + 1, 0)) S.entry[i] = 0;
    }
    else S.entry[i] = +sel.value === i + 1 ? 0 : +sel.value;
    save(); afterCanon();
  }; });
}
function afterCanon() {
  buildTools(); renderVoices(); sendConfig(); duxClef = null; render(true); renderRules();
}

/* ---------- the rules of the chosen canon ---------- */
const SHORT = { 0: 'stay', 1: '2nd ↑', '-1': '2nd ↓', 2: '3rd ↑', '-2': '3rd ↓', 3: '4th ↑', '-3': '4th ↓', 4: '5th ↑', '-4': '5th ↓', 5: '6th ↑', 7: '8ve ↑', '-7': '8ve ↓' };
let RULES = null;
function stepFigure(m, clef) {
  /* the step drawn on a little staff: the note you stand on, then the note you go to */
  const c = clefFor(clef), from = c.bottom + 4 - (m > 0 ? Math.min(3, Math.ceil(m / 2)) : Math.max(-3, Math.floor(m / 2)));
  const p = pieceFrom({ title: '', c: clef, n: `${from}S ${from + m}S` }, []);
  p.talea = true;
  const sys = engraveSystems(p, [0], 16, { names: false, fullLast: true })[0];
  return `<figure class="mv" data-m="${m}">${systemSVG(sys, 6.4)}<figcaption>${SHORT[m]}</figcaption></figure>`;
}
function renderRules() {
  const box = $('rules'); box.hidden = !S.rules;
  $('rulesBtn').setAttribute('aria-expanded', String(!!S.rules));
  $('rulesBtn').textContent = S.rules ? 'Hide the rules and patterns' : 'Show me the rules and patterns';
  if (!S.rules) return;
  if (!isPlain(curTs())) { box.innerHTML = '<p class="note">The rules and the patterns are worked out for canons in which every voice moves at the same speed and enters one note after the one before. In a canon at other speeds or other entries the voices meet at other moments; here the staves show the meetings, and the cantus firmus check (below) tells you which of them are consonant.</p>'; return; }
  const ts = curTs(), A = analysisOf(ts), R = RULES = rules(A);
  const clef = duxClef || 'c4';
  const allowed = [...R.allowed].sort((a, b) => a - b);
  const pair = ([a, b]) => `${MOTION_NAME[a]}, then ${MOTION_NAME[b]}`;
  box.innerHTML = `<h3>${escH(canonName(ts))}</h3>
    <p class="sub">For a dux that sings one note every ${UNIT_NAME[S.unit]}, so that each new note sounds against the comites. The steps your melody may take:</p>
    <div class="moves" id="moves">${allowed.map(m => stepFigure(m, clef)).join('')}</div>
    <p class="nextline" id="nextline"></p>
    <h4 class="pathead">Patterns to practise</h4>
    <p class="sub">Formulas of steps that this canon allows over and over, as in the 16th-century tables of canonic formulas. Each one is written out in full below and was checked note by note, entries and ending included: only consonances, no parallel fifths or octaves, and in a canon of two voices no fifth or octave reached in similar motion (hidden fifths and octaves). Sing a pattern, continue it, then leave it and improvise.</p>
    <div class="pats" id="patList"></div>
    ${R.pairs.length ? `<h4>Never one after the other</h4><ul class="cols">${R.pairs.map(p => `<li>${pair(p)}</li>`).join('')}</ul>` : ''}
    ${R.triples.length ? `<details><summary>And never these three in a row (${R.triples.length})</summary><ul class="cols">${R.triples.map(([a, b, c]) => `<li>${MOTION_NAME[a]}, ${MOTION_NAME[b]}, ${MOTION_NAME[c]}</li>`).join('')}</ul></details>` : ''}
    <p class="note">The rules, worked out note by note: every voice sounds only thirds, fifths, sixths, octaves or unisons against the lowest one (a fourth only between two upper voices), and no two voices move in fifths, octaves or unisons one after another. Steps are counted in the scale: mind mi contra fa (B against F).${A.D > 1 ? ' While you sing, the steps possible from where you stand light up.' : ' While you sing, the steps possible from where you stand light up.'}</p>`;
  renderPatterns();
  liveRules();
}
let lastLive = '';
function liveRules() {
  if (!S.rules || !$('moves') || !isPlain(curTs())) return;
  const ts = curTs(), A = analysisOf(ts);
  /* the dux's last steps, one per unit */
  const per = UNIT_MIN[S.unit] / slotMin(), notes = [];
  for (let k = 0; k * per < DUX.length; k++) notes.push(DUX[k * per]);
  const ms = [];
  for (let i = notes.length - A.D; i < notes.length; i++) { const a = notes[i - 1], b = notes[i]; if (i < 1 || !a || !b) { ms.length = 0; continue; } ms.push(b.step - a.step); }
  const nx = running && ms.length >= A.D ? nextSteps(A, ms) : null;
  const sig = running + '|' + (nx ? nx.join() : 'n');
  if (sig === lastLive) return; lastLive = sig;
  $('moves').classList.toggle('live', !!nx);
  document.querySelectorAll('#moves .mv').forEach(f => f.classList.toggle('ok', !!nx && nx.includes(+f.dataset.m)));
  $('nextline').textContent = !running ? '' : nx ? (nx.length ? 'Now you may: ' + [...nx].sort((a, b) => a - b).map(m => MOTION_NAME[m]).join(', ') + '.' : 'Your last steps broke a rule of this canon (see below). Go on with any of the steps above and try again.') : 'Sing a few notes, and the possible steps light up.';
}

/* ---------- the voices (volume of each comes) ---------- */
function renderVoices() {
  const ul = $('voices'); ul.innerHTML = '';
  curTs().forEach((t, i) => {
    const li = document.createElement('li'); li.style.setProperty('--c', COLORS[i + 1]);
    li.innerHTML = `<span class="sw"></span><span><span class="nm">Comes ${i + 1}</span><span class="ds">${escH(INTERVAL_NAME(t))}</span></span><span><input type="range" min="0" max="300" value="${S.gains[i]}" aria-label="Volume of comes ${i + 1}"></span>`;
    li.querySelector('input').addEventListener('input', e => { S.gains[i] = +e.target.value; save(); sendConfig(); });
    ul.append(li);
  });
}

/* ---------- the time bar ---------- */
function buildUnits() {
  const box = $('units'); box.innerHTML = '';
  ['L', 'B', 'S', 'M'].forEach(u => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'b'; b.title = cap(UNIT_NAME[u]);
    b.setAttribute('aria-pressed', String(S.unit === u)); b.innerHTML = glyphIcon('note', u) + `<span>${cap(UNIT_NAME[u])}</span>`;
    b.onclick = () => { if (running) stop(); S.unit = u; save(); buildUnits(); buildTools(); sendConfig(); render(true); renderRules(); };
    box.append(b);
  });
  $('hintUnit').textContent = UNIT_NAME[S.unit];
  /* short names on a narrow screen */
  if (innerWidth < 560) box.querySelectorAll('span').forEach(s => { s.textContent = s.textContent.slice(0, 1) === 'S' ? 'S' : s.textContent.slice(0, 1); });
}
function syncTime() {
  $('tempo').value = S.minim;
  $('metroBtn').setAttribute('aria-pressed', String(!!S.metro));
  $('metroTxt').textContent = S.metro ? 'Metronome on' : 'Metronome off';
  $('handBtn').setAttribute('aria-pressed', String(S.beat !== 'none'));
  const h = $('tactusHand'); h.hidden = S.beat === 'none'; h.dataset.style = S.beat === 'baton' ? 'baton' : 'palm';
}
const setTempo = v => { S.minim = Math.max(20, Math.min(300, Math.round(v) || 120)); save(); syncTime(); sendConfig(); };
$('tempo').addEventListener('change', e => setTempo(+e.target.value));
let taps = [];
$('tap').addEventListener('click', () => {
  const t = performance.now(); taps = taps.filter(x => t - x < 3000); taps.push(t);
  if (taps.length >= 2) setTempo(60000 / ((taps.at(-1) - taps[0]) / (taps.length - 1)));
});
$('metroBtn').addEventListener('click', () => { S.metro = !S.metro; save(); syncTime(); applyVolumes(); });
$('handBtn').addEventListener('click', () => { S.beat = { palm: 'baton', baton: 'none', none: 'palm' }[S.beat] || 'palm'; save(); syncTime(); });
$('rulesBtn').addEventListener('click', () => { S.rules = !S.rules; save(); renderRules(); });

/* ---------- audio ---------- */
let ctx = null, node = null, master = null, metroBus = null, cfBus = null, src = null, stream = null, running = false;
const status = (t, err) => { const s = $('status'); s.textContent = t || ''; s.className = err ? 'err' : ''; };
async function ensureAudio() {
  if (!ctx) {
    audioSessionType('play-and-record');
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
    const url = URL.createObjectURL(new Blob([$('worklet').textContent], { type: 'application/javascript' }));
    await ctx.audioWorklet.addModule(url);
    node = new AudioWorkletNode(ctx, 'canon', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] });
    node.port.onmessage = onMsg;
    master = ctx.createGain();
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -1; lim.knee.value = 3; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
    node.connect(master).connect(lim).connect(ctx.destination);
    cfBus = ctx.createGain(); cfBus.connect(lim);
    metroBus = ctx.createGain(); metroBus.connect(ctx.destination);
    if (S.lat == null) { S.lat = Math.round(((ctx.baseLatency || 0.01) + (ctx.outputLatency || 0.02)) * 1000 + 15); syncSettings(); save(); }
  }
  if (ctx.state !== 'running') await ctx.resume();
  applyVolumes(); sendConfig();
}
/* iPad/iPhone Safari: a page that only plays sound sits in the 'playback' audio session, which refuses the microphone
   ("audio session category is not compatible with audio capture"), above all with Bluetooth headphones;
   so the page asks for 'play-and-record' for as long as the microphone is open, and returns to 'playback' afterwards */
function audioSessionType(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { /* older browsers */ } }
async function openMic() {
  closeMic();
  const want = { audio: { echoCancellation: S.speakers, noiseSuppression: false, autoGainControl: false, channelCount: 1 } };
  audioSessionType('play-and-record');
  try { stream = await navigator.mediaDevices.getUserMedia(want); }
  catch (e) {
    if (e && e.name === 'NotAllowedError') { audioSessionType('playback'); throw e; }
    /* the session may still be switching (Bluetooth headset changing profile): wait a moment and try once more, with plainer constraints */
    audioSessionType('play-and-record');
    await new Promise(r => setTimeout(r, 400));
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e2) { audioSessionType('playback'); throw e2; }
  }
  src = ctx.createMediaStreamSource(stream); src.connect(node);
}
function closeMic() {
  if (src) { try { src.disconnect(); } catch (e) { /* ignore */ } src = null; }
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; audioSessionType('playback'); }
}
function sendConfig() {
  if (!node) return;
  const ts = curTs(), sr = ctx.sampleRate, minDelay = Math.round(0.06 * sr) + 3 * 512, n = ts.length;
  const voices = ts.map((t, i) => {
    const real = REAL[t];
    const ratio = real ? (t === 0 ? 1 : S.tune === 'pure' ? real[1] : Math.pow(2, real[0] / 12)) : 1;
    const delay = Math.max(minDelay, (entryOf(i) * unitSec() - (S.lat || 0) / 1000) * sr);
    const pan = n === 1 ? .35 : -.55 + 1.1 * i / (n - 1), a = (pan + 1) * Math.PI / 4;
    return { delay, ratio, rate: rateOf(i), entryS: entryOf(i) * unitSec() * sr, latS: (S.lat || 0) / 1000 * sr, dia: real ? null : t, gain: Math.pow(S.gains[i] / 100, 1.6) * Math.pow((S.comesVol == null ? 100 : S.comesVol) / 100, 1.6) * 1.4, pl: Math.cos(a) * 1.41, pr: Math.sin(a) * 1.41 };
  });
  node.port.postMessage({ type: 'config', voices, t0: T0 * sr, mode: S.mode, snap: S.snap, ref: S.ref, hear: S.hear ? 0.8 : 0, start: S.start === 'auto' ? -1 : +S.start, bb: !!S.bb });
}
function applyVolumes() {
  if (!master) return;
  master.gain.setTargetAtTime(Math.pow(S.vol / 100, 1.5) * 6.6, ctx.currentTime, 0.02);
  metroBus.gain.setTargetAtTime(S.metro ? Math.pow(S.metroVol / 100, 1.5) * 0.9 : 0, ctx.currentTime, 0.02);
  if (cfBus) cfBus.gain.setTargetAtTime(Math.pow(S.cf.vol / 100, 1.5) * 0.5, ctx.currentTime, 0.02);
}

/* ---------- metronome: a click on every semibrevis (every minim when the comes follows after a minim); a stronger one where a new note of the dux begins ---------- */
let T0 = 0, nextClick = 0, clickNo = 0, schedTimer = null;
function click(t, acc, bus) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = acc ? 1760 : 1320;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(acc ? 0.9 : 0.5, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(g).connect(bus); o.start(t); o.stop(t + 0.06);
}
function sched() {
  const per = UNIT_MIN[S.unit] / slotMin();
  cfSched();
  while (nextClick < ctx.currentTime + 0.12) { click(nextClick, per > 1 && clickNo % per === 0, metroBus); clickNo++; nextClick = T0 + clickNo * slotSec(); }
}
function startMetro() { T0 = ctx.currentTime + 0.25; nextClick = T0; clickNo = 0; sched(); schedTimer = setInterval(sched, 25); }
function stopMetro() { clearInterval(schedTimer); schedTimer = null; }

/* ---------- start / stop ---------- */
async function start() {
  if (!window.isSecureContext || !navigator.mediaDevices) { status('The microphone needs a secure (https) page.', true); return; }
  try {
    status('Starting…');
    await ensureAudio();
    node.port.postMessage({ type: 'reset' }); node.port.postMessage({ type: 'mute', on: false });
    await openMic();
    SLOTS = []; DUX = []; trV = 0; lastLive = '';
    await voiceReady();
    startMetro(); running = true; sendConfig(); cfStart();
    $('start').classList.add('on'); $('start').querySelector('span').textContent = 'Stop';
    $('start').querySelector('svg').innerHTML = '<path d="M2 2h10v10H2Z"/>';
    $('hint').hidden = true; $('tactusHand').classList.add('beating');
    status(S.speakers ? 'Listening. With speakers, keep the volume low.' : `Listening. Sing one note every ${UNIT_NAME[S.unit]}.`);
    render(true); liveRules();
  } catch (e) {
    status(e && e.name === 'NotAllowedError' ? 'The microphone was not allowed. Allow it in the browser and try again.' : 'Could not start the microphone. Close other apps that use it, reconnect the headphones and try again. (' + (e.message || e) + ')', true);
    stop();
  }
}
function stop() {
  cfStopAll(); stopMetro(); closeMic(); running = false;
  if (node) node.port.postMessage({ type: 'reset' });
  $('start').classList.remove('on'); $('start').querySelector('span').textContent = 'Start';
  $('start').querySelector('svg').innerHTML = '<path d="M2 1 13 7 2 13Z"/>';
  $('tactusHand').classList.remove('beating'); poseHand(.5);
  if (!$('status').classList.contains('err')) status('');
  lastLive = 'x'; liveRules();
}
$('start').addEventListener('click', () => (running ? stop() : start()));
document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)) { e.preventDefault(); running ? stop() : start(); }
});

/* ---------- clap test ---------- */
let onsets = null;
$('clap').addEventListener('click', async () => {
  if (onsets) return;
  if (running) stop();
  const msg = $('clapMsg');
  try { await ensureAudio(); node.port.postMessage({ type: 'mute', on: true }); await openMic(); } catch (e) { msg.textContent = 'The microphone is needed for the test.'; return; }
  onsets = [];
  const gap = 0.6, t0 = ctx.currentTime + 0.8, clicks = [];
  const bus = ctx.createGain(); bus.gain.value = 0.9; bus.connect(ctx.destination);
  for (let i = 0; i < 8; i++) { clicks.push(t0 + i * gap); click(t0 + i * gap, i === 0, bus); }
  node.port.postMessage({ type: 'onsets', on: true });
  msg.textContent = 'Clap with each click…';
  setTimeout(() => {
    node.port.postMessage({ type: 'onsets', on: false });
    const d = [];
    for (const c of clicks.slice(2)) {
      let best = null;
      for (const o of onsets) { const x = o - c; if (x > -0.08 && x < 0.5 && (best === null || Math.abs(x - 0.1) < Math.abs(best - 0.1))) best = x; }
      if (best !== null) d.push(best);
    }
    onsets = null; closeMic(); node.port.postMessage({ type: 'mute', on: false });
    if (d.length < 3) { msg.textContent = 'Not enough claps were heard. Try again, a little louder.'; return; }
    d.sort((a, b) => a - b);
    S.lat = Math.max(0, Math.min(500, Math.round(d[Math.floor(d.length / 2)] * 1000))); save(); syncSettings(); sendConfig();
    msg.textContent = `Measured ${S.lat} ms.`;
  }, (0.8 + 8 * gap + 0.6) * 1000);
});

/* ---------- reading the singing: one note for each semibrevis (or minim) ---------- */
let SLOTS = [], DUX = [], trV = 0, level = 0, dirty = false;
const SCN = [0, 2, 4, 5, 7, 9, 11], SCB = [0, 2, 4, 5, 7, 9, 10];
const scale = () => (S.bb ? SCB : SCN);
function degreeOf(m, sc) {
  const oct = Math.floor(m / 12), pc = m - oct * 12; let bi = 0, bd = 1e9;
  for (let d = 0; d < 7; d++) { const dd = Math.abs(sc[d] - pc); if (dd < bd) { bd = dd; bi = d; } }
  if (Math.abs(sc[0] + 12 - pc) < bd) return (oct + 1) * 7;
  return oct * 7 + bi;
}
const stepMidi = (step, sc) => 12 * (Math.floor(step / 7) + 1) + sc[((step % 7) + 7) % 7]; /* step: C4 = 28 */
function slotNote(arr) {
  /* the note of a slot: the middle of what was sung after the first fifth of it (the arrival) */
  const from = Math.floor(arr.length * .2), ms = arr.slice(from).filter(m => m !== null);
  if (ms.length < Math.max(2, (arr.length - from) * .35)) return null;
  ms.sort((a, b) => a - b);
  const m = ms[ms.length >> 1];
  return { step: degreeOf(m + trV, scale()) - 7, attack: arr.slice(0, Math.max(2, from)).some(x => x === null) };
}
function onMsg(e) {
  const d = e.data;
  if (d.type === 'p') {
    level = Math.max(d.lv, level * 0.85);
    if (!running) return;
    const rel = d.t - T0 - (S.lat || 0) / 1000, k = Math.floor(rel / slotSec() + 0.06);
    if (k < 0) return;
    while (SLOTS.length <= k) SLOTS.push([]);
    SLOTS[k].push(d.f > 0 ? 69 + 12 * Math.log2(d.f / S.ref) : null);
    /* a finished slot becomes a note */
    for (let i = DUX.length; i < k; i++) { DUX[i] = slotNote(SLOTS[i]); dirty = true; }
  } else if (d.type === 'tr') trV = d.tr;
  else if (d.type === 'on' && onsets) onsets.push(d.t);
}

/* ---------- writing it on staves ---------- */
let duxClef = null;
const CLEFS_POOL = ['treble', 'c1', 'c2', 'c3', 'c4', 'baritone', 'bass'];
const clefs = {};
function fitStaffClef(steps, cur, guess) {
  if (!steps.length) return cur || guess;
  const c = clefFor(cur || guess), lo = Math.min(...steps), hi = Math.max(...steps);
  if (cur && lo - c.bottom >= -3 && hi - c.bottom <= 11) return cur;
  return fitClef(steps, 5, cur || guess, CLEFS_POOL).id;
}
const nearestClef = bottom => CLEFS_POOL.map(clefFor).sort((a, b) => Math.abs(a.bottom - bottom) - Math.abs(b.bottom - bottom))[0].id;
function tokens(notes, sm = slotMin()) {
  /* notes per slot (step/acc or null), joined into longer values where the same note is held */
  const runs = [];
  notes.forEach(n => {
    const last = runs.at(-1);
    if (last && ((n === null && last.n === null) || (n && last.n && !n.attack && n.step === last.n.step && n.acc === last.n.acc))) last.len += sm;
    else runs.push({ n, len: sm });
  });
  const out = [];
  runs.forEach(({ n, len }) => {
    for (const [v, val] of (n ? [[8, 'L'], [6, 'B.'], [4, 'B'], [3, 'S.'], [2, 'S'], [1, 'M']] : [[8, 'L'], [4, 'B'], [2, 'S'], [1, 'M']])) {
      while (len >= v) { out.push(n ? `${n.step}${n.acc || ''}${val}` : `r${val}`); len -= v; }
    }
  });
  return out.join(' ');
}
function comesNote(n, t) {
  if (!n) return null;
  const sc = scale(), step = n.step + t, real = REAL[t];
  if (!real) return { step, acc: '', attack: n.attack };
  const want = stepMidi(n.step, sc) + real[0], has = stepMidi(step, sc), deg = ((step % 7) + 7) % 7;
  const acc = want === has ? '' : want > has ? (S.bb && deg === 6 ? 'n' : '#') : 'b';
  return { step, acc, attack: n.attack };
}
let lastRender = 0;
function render(force) {
  const box = $('staves'), W = box.clientWidth || 600;
  const ts = curTs(), sm = slotMin(), per = UNIT_MIN[S.unit] / sm;
  /* the slots to show: the newest ones, beginning on a whole unit */
  const z = Math.max(8.5, Math.min(11, W / 64));
  const minimsShown = Math.max(8, Math.min(48, Math.round(W / (z * 3.4))));
  const nShow = Math.max(per, Math.floor(minimsShown / sm / per) * per);
  const total = running ? SLOTS.length : DUX.length;
  const startK = Math.max(0, Math.ceil((total - nShow) / per) * per);
  /* the dux's note in slot k: finished, still being sung, or not yet */
  const noteAt = k => (k < DUX.length ? DUX[k] : running && k === SLOTS.length - 1 && SLOTS[k] ? slotNote(SLOTS[k]) : undefined);
  /* the voices, highest on top */
  const sung = DUX.filter(Boolean).map(n => n.step);
  if (!duxClef) duxClef = S.duxClef || 'c4';
  duxClef = fitStaffClef(sung.slice(-24), duxClef, 'c4');
  if (duxClef !== S.duxClef) { S.duxClef = duxClef; save(); }
  const voices = [{ t: 0, d: 0, r: 1, nm: 'Dux' }, ...ts.map((t, i) => ({ t, d: entryOf(i), r: rateOf(i), nm: `Comes ${i + 1}` }))];
  /* the cantus firmus, if there is one, is one more voice: its note changes every `len` units */
  const cf = cfOn() ? { cf: true, nm: 'Firmus' } : null;
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const duxMean = sung.length ? avg(sung.slice(-24)) : clefFor(duxClef).bottom + 4;
  if (cf) cf.t = avg(S.cf.steps.slice(0, 60).map(x => x + 7 * S.cf.oct)) - duxMean;
  const order = [...voices, ...(cf ? [cf] : [])].sort((a, b) => b.t - a.t || (a.d || 0) - (b.d || 0));
  const poly = order.map(v => {
    if (v.cf) {
      const shown = [], n = S.cf.steps.length, span = S.cf.len * per;
      for (let j = 0; j < nShow; j++) {
        const k = startK + j, ci = Math.floor(k / span);
        if (ci >= n) break;
        const step = S.cf.steps[ci] + 7 * S.cf.oct;
        shown.push({ step, acc: S.cf.bb && !S.bb && ((step % 7) + 7) % 7 === 6 ? 'b' : '', attack: k % span === 0 });
      }
      clefs.cf = fitStaffClef(shown.map(x => x.step), clefs.cf, nearestClef(clefFor(duxClef).bottom + Math.round(v.t)));
      return { c: clefs.cf, nm: v.nm, n: tokens(shown) };
    }
    if (v.r !== 1) {
      /* a comes at its own speed: every minim of the page looks up what it sings, `r` minims of your singing per minim */
      const entries = [], entryM = v.d * UNIT_MIN[S.unit], m0 = startK * sm, m1 = (startK + nShow) * sm;
      let prevK = null, prevN = null;
      for (let m = m0; m < m1; m++) {
        const u = v.r * (m - entryM);
        if (u < 0) { if (m < total * sm) entries.push(null); continue; }
        const k = Math.floor((u + v.r / 2) / sm), n = noteAt(k);
        if (n === undefined) break;
        let e = null;
        if (n) { const c = v.t ? comesNote(n, v.t) : n; e = { ...c, attack: k !== prevK && (n.attack || !prevN || prevN.step !== n.step) }; }
        if (k !== prevK) { prevK = k; prevN = n; }
        entries.push(e);
      }
      const id = `${key(ts)}|${v.d}|${S.speed.join()}`;
      clefs[id] = fitStaffClef(entries.filter(Boolean).map(n => n.step), clefs[id], nearestClef(clefFor(duxClef).bottom + v.t));
      return { c: clefs[id], nm: v.nm, n: tokens(entries, 1) };
    }
    const shown = [];
    for (let j = 0; j < nShow; j++) {
      const k = startK + j - v.d * per;
      if (k < 0) { if (startK + j < total) shown.push(null); continue; }
      const n = noteAt(k);
      if (n === undefined) break;
      shown.push(v.t && n ? comesNote(n, v.t) : n);
    }
    const guess = nearestClef(clefFor(duxClef).bottom + v.t);
    const id = `${key(ts)}|${v.d}`;
    clefs[id] = v.t ? fitStaffClef(shown.filter(Boolean).map(n => n.step), clefs[id], guess) : duxClef;
    return { c: clefs[id], nm: v.nm, n: tokens(shown) };
  });
  /* an empty staff still needs something to stand on: a rest that fills the line */
  poly.forEach(v => { if (!v.n) v.n = 'rS'; });
  const p = pieceFrom({ title: '', t: 'C', b: S.bb ? 1 : 0, poly }, []);
  p.talea = true;
  p.voices.forEach((v, i) => { v.name = poly[i].nm; });
  let svg = '';
  try {
    engraveSystems(p, p.voices.map((v, i) => i), (W - 6) / z, { names: true, fullLast: true }).slice(0, 1).forEach(s => { svg += systemSVG(s, z); });
  } catch (e) { console.error(e); }
  box.innerHTML = svg;
  lastRender = performance.now();
}

/* ---------- the tactus hand: down on the first minim of every semibrevis, up on the second ---------- */
const thArm = $('thArm');
function poseHand(lift) { thArm.style.transform = `rotate(${(lift - .5) * (S.beat === 'palm' ? 9 : 8)}deg)`; }
const ease = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
function frame() {
  requestAnimationFrame(frame);
  if (running && ctx) {
    const t = ctx.currentTime - (ctx.outputLatency || 0) - T0, ph = ((t / (2 * spm())) % 1 + 1) % 1;
    poseHand(ph < .5 ? ease(.32, .5, ph) : 1 - ease(.82, 1, ph));
    if (dirty || performance.now() - lastRender > 220) { dirty = false; render(); liveRules(); cfCheck(); }
  }
  $('meter').style.width = Math.min(100, Math.sqrt(level) * 140) + '%';
  if (!running) level *= 0.9;
}
requestAnimationFrame(frame);
addEventListener('resize', () => { buildUnits(); render(true); });

/* ---------- the settings ---------- */
function syncSettings() {
  $('snap').checked = S.snap; $('ref').value = S.ref; $('hear').checked = S.hear; $('speakers').checked = S.speakers; $('vol').value = S.vol; $('comesVol').value = S.comesVol; $('comesVolN').textContent = S.comesVol + ' %'; $('metroVol').value = S.metroVol;
  $('lat').value = S.lat ?? 45; $('latR').value = S.lat ?? 45;
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === S.mode));
  document.querySelectorAll('[data-tune]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tune === S.tune));
  $('snapRow').style.opacity = S.mode === 'organ' ? 1 : .5;
  $('startNote').value = S.start; $('bb').checked = S.bb;
}
const on = (id, ev, fn) => $(id).addEventListener(ev, fn);
on('startNote', 'change', e => { S.start = e.target.value; save(); sendConfig(); });
on('bb', 'change', e => { S.bb = e.target.checked; save(); sendConfig(); render(true); renderRules(); });
on('metroVol', 'input', e => { S.metroVol = +e.target.value; save(); applyVolumes(); });
document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.mode; save(); syncSettings(); sendConfig(); }));
document.querySelectorAll('[data-tune]').forEach(b => b.addEventListener('click', () => { S.tune = b.dataset.tune; save(); syncSettings(); sendConfig(); }));
on('snap', 'change', e => { S.snap = e.target.checked; save(); sendConfig(); });
on('ref', 'change', e => { S.ref = Math.max(380, Math.min(480, +e.target.value || 440)); e.target.value = S.ref; save(); sendConfig(); });
on('hear', 'change', e => { S.hear = e.target.checked; save(); sendConfig(); });
on('speakers', 'change', async e => { S.speakers = e.target.checked; save(); if (running) { try { await openMic(); } catch (err) { /* ignore */ } } });
on('comesVol', 'input', e => { S.comesVol = +e.target.value; $('comesVolN').textContent = S.comesVol + ' %'; save(); sendConfig(); });
on('vol', 'input', e => { S.vol = +e.target.value; save(); applyVolumes(); });
const setLat = v => { S.lat = Math.max(0, Math.min(500, Math.round(v) || 0)); $('lat').value = S.lat; $('latR').value = S.lat; save(); sendConfig(); };
on('latR', 'input', e => setLat(+e.target.value));
on('lat', 'change', e => setLat(+e.target.value));

/* ---------- patterns to practise: for the chosen canon, found and checked by patterns.js ---------- */
const LET = 'CDEFGAB';
const PATS = new Map();
const PAT_CLEFS = ['c1', 'c2', 'c3', 'c4', 'baritone', 'bass'];   /* C clefs, as in Cantare */
function patternsNow() {
  const ts = curTs(), k = key(ts) + (S.bb ? '|b' : '');
  if (!PATS.has(k)) PATS.set(k, findPatterns(analysisOf(ts), ts, scale(), REAL));
  return PATS.get(k);
}
function patTokens(v) {
  const val = S.unit, sc = scale();
  return v.notes.map(x => {
    if (!x) return `r${val}`;
    const has = stepMidi(x.step, sc), deg = ((x.step % 7) + 7) % 7;
    const acc = x.midi === has ? '' : x.midi > has ? (S.bb && deg === 6 ? 'n' : '#') : 'b';
    return `${x.step}${acc}${val}`;
  }).join(' ');
}
function patSVG(P) {
  /* one staff per voice, the highest on top */
  const vs = [...P.voices].sort((a, b) => b.t - a.t || a.d - b.d);
  const poly = vs.map(v => ({ c: fitClef(v.notes.filter(Boolean).map(x => x.step), 5, 'c4', PAT_CLEFS).id, n: patTokens(v) }));
  const p = pieceFrom({ title: '', t: 'C', b: S.bb ? 1 : 0, poly }, []);
  p.talea = true;
  let sys = null;
  for (const w of [44, 52, 62, 76, 92, 112, 140, 170, 210, 260, 330]) { const all = engraveSystems(p, vs.map((_, i) => i), w, { names: false, fullLast: true }); sys = all[0]; if (all.length === 1) break; }
  return systemSVG(sys, 12);
}
let patCtx = null, patStop = [];
/* The examples and the chant are sung by Cantor, on an open vowel and with a steady pitch to sing against.
   Where the browser cannot run it, or before the singers are in, the plain tones below sound instead. */
let voiceUp = null;
function loadVoice() {
  if (!voiceUp) voiceUp = ensureAudio().then(async () => { if (await cantor.attach(ctx, [ctx.destination])) await cantor.load(cantor.SINGERS); }).catch(() => { voiceUp = null; });
  return voiceUp;
}
const singerOf = m => (m >= 67 ? 'soprano' : m >= 60 ? 'alto' : m >= 50 ? 'tenor' : 'bass');
function sung(key, midi, at, len, level, who = singerOf(midi)) {
  if (!ctx || !cantor.ready(who)) return false;
  cantor.note({ key, voice: who, pan: 0, at, end: at + Math.max(.2, len - .02), midi, a4: S.ref || 440, level, dyn: 1, steady: true, syl: { on: [], v: 'a', co: [] }, tied: false, last: true });
  return true;
}
async function voiceReady() { await Promise.race([loadVoice(), new Promise(r => setTimeout(r, 6000))]); if (ctx && ctx.state === 'suspended') await ctx.resume(); }
let hearRun = 0;
async function hearPattern(P, merge, low100) {
  const run = ++hearRun;
  patStop.forEach(o => { try { o.stop(); } catch (e) { /* done */ } }); patStop = []; cantor.silence();
  await voiceReady(); if (run !== hearRun) return;
  patCtx = patCtx || new (window.AudioContext || window.webkitAudioContext)();
  const c = ctx && cantor.ready('tenor') ? ctx : patCtx; if (c.state === 'suspended') c.resume();
  const beat = Math.min(unitSec(), 1.6), t0 = c.currentTime + .08, ref = S.ref || 440;
  /* the composed examples: transposed so that the lowest note sounds at 100 Hz */
  const lowM = Math.min(...P.voices.flatMap(v => v.notes.filter(Boolean).map(x => x.midi)));
  const f = low100 ? m => 100 * Math.pow(2, (m - lowM) / 12) : m => ref * Math.pow(2, (m - 69) / 12);
  const g0 = .2 / Math.sqrt(P.voices.length);
  const tone = (m, at, len, g1, i) => {
    /* the voice takes exactly the pitch of the tone, also when the example is transposed */
    if (c === ctx && sung('pat' + i, 69 + 12 * Math.log2(f(m) / ref), at, len, g1 * 1.2)) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = f(m);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(g1, at + .03); g.gain.setValueAtTime(g1, at + len - .06); g.gain.linearRampToValueAtTime(0, at + len);
    o.connect(g).connect(c.destination); o.start(at); o.stop(at + len + .02); patStop.push(o);
  };
  const ev = [];
  P.voices.forEach((v, i) => {
    /* a note repeated in the next slots is one longer note (the composed examples are written that way) */
    for (let k = 0; k < v.notes.length; k++) {
      const x = v.notes[k]; if (!x) continue;
      let n = 1; while (merge && v.notes[k + n] && v.notes[k + n].midi === x.midi && v.notes[k + n].step === x.step) n++;
      ev.push({ midi: x.midi, t: k, d: n, v: i }); k += n - 1;
    }
  });
  /* in the tuning chosen for the site (window.TEMPER); in pure tuning each note is tuned to what sounds with it */
  TEMPER.tune(ev, { gap: 2 }).forEach(e => tone(e.midi + e.dev / 100, t0 + e.t * beat, beat * e.d - beat * .04, e.v ? g0 * .8 : g0, e.v));
}
/* ---------- composed examples: a dux written for a canon, every voice worked out and checked by rules.js/patterns.js ---------- */
const exVoices = it => realise(it.dux, it.ts, SCN, { 0: [0, 1], 3: [5, 4 / 3], '-3': [-5, 3 / 4], 4: [7, 3 / 2], '-4': [-7, 2 / 3], 7: [12, 2], '-7': [-12, 1 / 2] });
function exTokens(v) {
  /* equal notes in a row are one long note; the unit is the semibreve (two minims) */
  const runs = [];
  v.notes.forEach(x => {
    const last = runs.at(-1), same = last && ((!x && !last.x) || (x && last.x && x.step === last.x.step && x.midi === last.x.midi));
    if (same) last.n++; else runs.push({ x, n: 1 });
  });
  const sc = SCN, out = [];
  runs.forEach(({ x, n }) => {
    let len = n * 2;
    for (const [m, val] of (x ? [[8, 'L'], [6, 'B.'], [4, 'B'], [3, 'S.'], [2, 'S'], [1, 'M']] : [[8, 'L'], [4, 'B'], [2, 'S'], [1, 'M']])) {
      while (len >= m) {
        if (!x) out.push(`r${val}`);
        else { const has = stepMidi(x.step, sc), deg = ((x.step % 7) + 7) % 7; out.push(`${x.step}${x.midi === has ? '' : x.midi > has ? '#' : 'b'}${val}`); }
        len -= m;
      }
    }
  });
  return out.join(' ');
}
/* a clef that holds every note of the voice on the five lines: never a ledger line */
const EX_CLEFS = ['c4', 'c3', 'c2', 'c1', 'baritone', 'bass', 'treble', 'g1', 'f5'];
function exClef(v) {
  const st = v.notes.filter(Boolean).map(x => x.step), lo = Math.min(...st), hi = Math.max(...st);
  const ok = EX_CLEFS.map(clefFor).filter(c => lo >= c.bottom && hi <= c.bottom + 8);
  return (ok[0] || fitClef(st, 5, 'c4', PAT_CLEFS)).id;
}
function exSVG(P) {
  const vs = [...P.voices].sort((a, b) => b.t - a.t || a.d - b.d);
  const poly = vs.map(v => ({ c: exClef(v), n: exTokens(v) }));
  const p = pieceFrom({ title: '', t: 'C', b: 0, poly }, []);
  p.talea = true;
  let sys = null;
  for (const w of [60, 80, 100, 130, 170, 210, 260, 330, 420]) { const all = engraveSystems(p, vs.map((_, i) => i), w, { names: false, fullLast: true }); sys = all[0]; if (all.length === 1) break; }
  return systemSVG(sys, 12);
}
const VOICES_N = { 2: 'Two voices', 3: 'Three voices', 4: 'Four voices', 5: 'Five voices', 6: 'Six voices', 7: 'Seven voices', 8: 'Eight voices', 12: 'Twelve voices' };
const exItem = (gi, si, ii) => { const b = LIB[gi].sub[si]; return { ts: b.ts, dux: b.items[ii].dux }; };
const exMotions = dux => [...new Set(dux.slice(1).map((x, k) => x - dux[k]))].sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
function exCard(gi, si, ii) {
  const it = exItem(gi, si, ii), P = { voices: exVoices(it) };
  return `<div class="cn"><h4>Example ${ii + 1}</h4><div class="mv">Dux: ${exMotions(it.dux).map(m => `<span>${MOTION_NAME[m] || m}</span>`).join(', ')}</div>` +
    `<div class="scroll">${exSVG(P)}</div><div class="acts"><button class="b" type="button" data-ex="${gi}:${si}:${ii}">Hear it</button>${it.ts.every(t => Math.abs(t) <= 11) ? `<button class="b" type="button" data-pracx="${gi}:${si}:${ii}" title="Set this page to this canon">Practise</button>` : ''}</div></div>`;
}
const exTypeName = ts => ts.map(t => INTERVAL_NAME(t)).map(n => `<span>${n}</span>`).join(', ');
function renderPatterns() {
  const box = $('patList'); if (!box) return;
  let list = [];
  try { list = patternsNow(); } catch (e) { console.error(e); }
  if (!list.length) { box.innerHTML = '<p class="note">No repeating formula fits this canon; sing freely along the steps above.</p>'; return; }
  const nm = D => { const l = LET[((D % 7) + 7) % 7]; return l === 'B' && S.bb ? 'B♭' : l; };
  box.innerHTML = list.map((P, k) => `<div class="pat"><div class="top2"><h4>${k + 1}. ${escH(P.steps)}</h4><span class="ds">${escH(P.how)} · begin on ${nm(P.dux[0])}</span><span class="acts"><button class="b" type="button" data-hear="${k}">Hear it</button></span></div>
    <div class="scroll">${patSVG(P)}</div><div class="ds">Dux: ${P.dux.map(nm).join(' ')}</div></div>`).join('');
  box.querySelectorAll('[data-hear]').forEach(b => { b.onclick = () => hearPattern(list[+b.dataset.hear]); });
}

/* ---------- the library of canons (from the Josquin Research Project) ---------- */
let LIB = null, libV = 0;
const vOk = n => !libV || (libV === 7 ? n >= 7 && n < 99 : n === libV);
const EX_AT = { 7: 'at the upper octave', '-7': 'at the lower octave', 4: 'at the upper fifth', '-4': 'at the lower fifth', 3: 'at the upper fourth', '-3': 'at the lower fourth', 2: 'at the upper third', '-2': 'at the lower third', 5: 'at the upper sixth', '-5': 'at the lower sixth' };
const PRE_T = { u: 0, '5u': 4, '5d': -4, '4u': 3, '4d': -3, '8u': 7, '8d': -7 };
const nVoices = it => parseInt(it.v, 10) || 99;
/* "At the lower ninth" -> -8 (steps of the scale); null for groups that are not one interval */
function groupStep(name) {
  if (/^At the unison/i.test(name)) return 0;
  const m = /^At the (upper|lower) (\w+)/i.exec(name); if (!m) return null;
  const n = ['second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'octave', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth'].indexOf(m[2].toLowerCase());
  return n < 0 ? null : (m[1].toLowerCase() === 'upper' ? 1 : -1) * (n + 1);
}
function renderLib() {
  const q = $('libSearch').value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean), body = $('libBody');
  if (!LIB) { body.innerHTML = '<p class="note">Loading…</p>'; return; }
  const compI = LIB.findIndex(g => g.sub), comp = LIB[compI] || { sub: [] };
  body.innerHTML = LIB.map((g, gi) => {
    if (g.sub) {
      const subs = g.sub.map((b, si) => [b, si]).filter(([b]) => vOk(b.v) && words.every(w => ('composed examples ' + VOICES_N[b.v] + ' ' + b.ts.map(t => INTERVAL_NAME(t)).join(' ')).toLowerCase().includes(w)));
      if (!subs.length) return '';
      const nt = '<p class="note">Written for practice and not taken from a source. Every note has been checked against the rules of this page: consonances, no parallel fifths or octaves, in two voices no fifth or octave reached in similar motion (hidden fifths and octaves), no tritone leaps. The examples of one canon show different movements of the dux. Written without ledger lines; the playback is set so that the lowest note sounds at 100 Hz.</p>';
      let lastV = 0;
      return `<details${q || libV ? ' open' : ''}><summary>${escH(g.g)}<small>${subs.length}</small></summary>` + nt + subs.map(([b, si]) => {
        const head = b.v !== lastV ? `<h3 class="vh">${VOICES_N[b.v]}</h3>` : ''; lastV = b.v;
        return head + `<details class="sub" data-lazy="${gi}:${si}"${q ? ' open' : ''}><summary><span>${exTypeName(b.ts)}</span><small>${b.items.length}</small></summary><div class="exbody"></div></details>`;
      }).join('') + '</details>';
    }
    const items = g.items.map((it, ii) => [it, ii]).filter(([it]) => { if (!vOk(nVoices(it))) return false; const h = (it.t + ' ' + it.w + ' ' + it.f.join(' ') + ' ' + it.e).toLowerCase(); return words.every(w => h.includes(w)); })
      .sort((a, b) => nVoices(a[0]) - nVoices(b[0]) || a[1] - b[1]);
    /* the composed two-voice examples at the same interval come first, so you see how to improvise it with two voices */
    const t = groupStep(g.g), cs = t === null ? -1 : comp.sub.findIndex(b => b.v === 2 && b.ts.length === 1 && b.ts[0] === t);
    const showC = cs >= 0 && vOk(2) && words.every(w => ('composed two voices ' + g.g).toLowerCase().includes(w));
    if (!items.length && !showC) return '';
    let lastN = 0;
    return `<details${q ? ' open' : ''}><summary>${escH(g.g)}<small>${items.length + (showC ? comp.sub[cs].items.length : 0)}</small></summary>` +
      (showC ? `<h3 class="vh">Two voices</h3><details class="sub" data-lazy="${compI}:${cs}"${q ? ' open' : ''}><summary><span>Composed for practice</span><small>${comp.sub[cs].items.length}</small></summary><div class="exbody"></div></details>` : '') +
      items.map(([it, ii]) => {
      const nv = nVoices(it), head = nv !== lastN ? `<h3 class="vh">${escH(VOICES_N[nv] || (nv ? nv + ' voices' : 'Other'))}${showC && nv === 2 ? ': from the sources' : ''}</h3>` : ''; lastN = nv;
      return head + cnCard(it, ii);
    }).join('') + '</details>';
    function cnCard(it, ii) {
      const lines = it.f.length ? it.f : (it.e ? [it.e] : []);
      return `<div class="cn"><h4>${escH(it.t)}</h4><div class="w">${escH(it.w)}${it.v ? ' · ' + escH(it.v) : ''}</div>` +
        (lines.length ? `<ul>${lines.map(l => `<li>${escH(l)}</li>`).join('')}</ul>` : '') +
        `<div class="acts">${g.p in PRE_T ? `<button class="b" type="button" data-prac="${gi}:${ii}" title="Set this page to the interval and the entry of this canon">Practise</button>` : ''}` +
        `<a href="../cantare/#jrp:${encodeURIComponent(it.id)}" target="_blank" rel="noopener">See the score</a></div></div>`;
    }
  }).join('') || '<p class="note">Nothing found.</p>';
  const fill = d => { const box = d.querySelector('.exbody'); if (!box || box.dataset.done) return; box.dataset.done = 1; const [gi, si] = d.dataset.lazy.split(':').map(Number);
    box.innerHTML = LIB[gi].sub[si].items.map((_, ii) => exCard(gi, si, ii)).join('');
    box.querySelectorAll('[data-ex]').forEach(b => { b.onclick = () => { const [g, s2, i] = b.dataset.ex.split(':').map(Number); hearPattern({ voices: exVoices(exItem(g, s2, i)) }, true, true); }; });
    box.querySelectorAll('[data-pracx]').forEach(b => { b.onclick = () => {
      const [g, s2, i] = b.dataset.pracx.split(':').map(Number), it = exItem(g, s2, i), n = it.ts.length + 1;
      S.n = n; S.canon[n] = it.ts.join(','); S.unit = 'S';
      save(); buildUnits(); afterCanon();
      $('lib').close(); window.scrollTo({ top: 0, behavior: 'smooth' });
    }; }); };
  body.querySelectorAll('details[data-lazy]').forEach(d => { d.addEventListener('toggle', () => { if (d.open) fill(d); }); if (d.open) fill(d); });
  body.querySelectorAll('[data-prac]').forEach(b => { b.onclick = () => {
    const [gi, ii] = b.dataset.prac.split(':').map(Number), g = LIB[gi], it = g.items[ii];
    S.n = 2; S.canon[2] = String(PRE_T[g.p]);
    if (it.d) { /* the entry in breves: the nearest of longa, brevis, semibrevis, minima */
      const m = it.d * 4; S.unit = Object.keys(UNIT_MIN).sort((a, b2) => Math.abs(Math.log(UNIT_MIN[a] / m)) - Math.abs(Math.log(UNIT_MIN[b2] / m)))[0];
    }
    save(); buildUnits(); afterCanon();
    $('lib').close(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }; });
}
function openLib(e) {
  if (e) e.preventDefault();
  $('lib').showModal();
  if (!LIB) fetch('library.json').then(r => r.json()).then(d => { LIB = d; renderLib(); }).catch(() => { $('libBody').innerHTML = '<p class="note">Could not load the library (offline?).</p>'; });
  else renderLib();
  $('libCredit').hidden = false;
  $('libCredit').innerHTML = 'From the Josquin Research Project (<a href="https://josquin.stanford.edu" target="_blank" rel="noopener">josquin.stanford.edu</a>), CC BY-NC 4.0.';
}
$('openLib').onclick = openLib; $('openLib2').onclick = openLib;
$('libClose').onclick = () => $('lib').close();
$('lib').addEventListener('click', e => { if (e.target === $('lib')) $('lib').close(); });
$('libSearch').addEventListener('input', renderLib);
$('libVoices').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  libV = +b.dataset.v;
  $('libVoices').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  renderLib(); $('libBody').scrollTop = 0;
});

/* ---------- the cantus firmus: a chant that plays under (or over, or between) the canon ---------- */
const cfOn = () => !!(S.cf.on && S.cf.steps.length);
const cfNoteSec = () => S.cf.len * unitSec();
const cfMidi = step => stepMidi(step, S.bb || S.cf.bb ? SCB : SCN);
let cfNext = 0, cfNodes = [], cfWave = null;
function cfPeriodic(c) { return cfWave && cfWave.c === c ? cfWave.w : (cfWave = { c, w: c.createPeriodicWave(new Float32Array([0, 0, 0, 0, 0, 0, 0, 0]), new Float32Array([0, 1, 0.06, 0.22, 0.02, 0.07, 0.01, 0.03])) }).w; }
/* the chant in the tuning chosen for the site: one tuner per run, so that in pure tuning it is pure to its first note */
let cfTuner = TEMPER.tuner({ gap: 3 });
function cfTone(c, dest, midi, at, len, level) {
  midi += cfTuner.add(midi, at, len) / 100;
  if (c === ctx && sung('cf', midi, at, len, .5 * level * (dest === c.destination ? 1 : Math.pow(S.cf.vol / 100, 1.5)))) return;
  const o = c.createOscillator(), g = c.createGain();
  o.setPeriodicWave(cfPeriodic(c)); o.frequency.value = (S.ref || 440) * Math.pow(2, (midi - 69) / 12);
  const l = Math.max(.05, len - .012);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + .03); g.gain.setValueAtTime(level, at + Math.max(.03, l - .08)); g.gain.linearRampToValueAtTime(0, at + l);
  o.connect(g).connect(dest); o.start(at); o.stop(at + l + .02);
  const rec = { o, g }; o.onended = () => { cfNodes = cfNodes.filter(x => x !== rec); }; cfNodes.push(rec);
}
function cfStart() { cfTuner = TEMPER.tuner({ gap: 3 }); cfNext = 0; VERT = []; vNext = 0; cfLine(); }
function cfSched() {
  if (!running || !cfOn() || !cfBus) return;
  const len = cfNoteSec();
  while (cfNext < S.cf.steps.length && T0 + cfNext * len < ctx.currentTime + 0.15) {
    cfTone(ctx, cfBus, cfMidi(S.cf.steps[cfNext] + 7 * S.cf.oct), T0 + cfNext * len, len, 0.5);
    cfNext++;
  }
}
function cfStopAll() {
  if (!ctx) return;
  cantor.silence();
  const t = ctx.currentTime;
  cfNodes.forEach(({ o, g }) => { try { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.012); o.stop(t + 0.08); } catch (e) { /* ended */ } });
  cfNodes = []; cfNext = 0;
}
/* which of the sounding voices are consonant with the chant, note by note: the staves cannot show it, so a row of dots does */
let VERT = [], vNext = 0;
function cfCheck() {
  if (!cfOn()) return;
  const sm = slotMin(), per = UNIT_MIN[S.unit] / sm, ts = curTs(), span = S.cf.len * per;
  for (; vNext < DUX.length; vNext++) {
    const k = vNext, ci = Math.floor(k / span), dn = DUX[k];
    if (ci >= S.cf.steps.length || !dn) { VERT[k] = null; continue; }
    const st = [S.cf.steps[ci] + 7 * S.cf.oct, dn.step];
    ts.forEach((t, i) => {
      const u = rateOf(i) * (k * sm + sm / 2 - entryOf(i) * UNIT_MIN[S.unit]);
      if (u < 0) return;
      const kk = Math.floor(u / sm), n = DUX[kk];
      if (n) st.push(n.step + t);
    });
    VERT[k] = consonant(st);
  }
  cfLine();
}
function cfLine() {
  const box = $('cfLine'); if (!box) return;
  box.hidden = !cfOn();
  if (!cfOn()) return;
  const done = VERT.filter(x => x === true || x === false), good = done.filter(Boolean).length, last = VERT.slice(-40);
  $('cfDots').innerHTML = last.map(x => `<i class="${x === true ? 'ok' : x === false ? 'no' : ''}"></i>`).join('');
  $('cfNow').textContent = !done.length ? 'Cantus firmus: every note of yours and of the comes is checked against it.' : `Against the cantus firmus: ${good} of ${done.length} notes consonant${VERT.at(-1) === false ? ' (the last one is not)' : ''}.`;
}
function cfSummary() {
  const c = S.cf, box = $('cfInfo'); if (!box) return;
  if (!c.steps.length) { box.textContent = 'No chant chosen yet.'; return; }
  const nm = st => { const d = LET[((st % 7) + 7) % 7]; return (d === 'B' && c.bb ? 'B♭' : d) + Math.floor(st / 7); };
  const hi = Math.max(...c.steps) + 7 * c.oct, lo = Math.min(...c.steps) + 7 * c.oct;
  box.textContent = `${c.title || 'Chant'} · ${c.steps.length} notes, from ${nm(lo)} to ${nm(hi)}, ${c.len} ${c.len > 1 ? UNIT_PL[S.unit] : UNIT_NAME[S.unit]} for each note: about ${Math.round(c.steps.length * cfNoteSec())} seconds.`;
}
function syncCF() {
  const c = S.cf;
  $('cfOn').checked = !!c.on; $('cfLen').value = String(c.len); $('cfVol').value = c.vol; $('cfVolN').textContent = c.vol + ' %';
  $('cfOct').textContent = c.oct === 0 ? 'as written' : (c.oct > 0 ? c.oct + ' octave' + (c.oct > 1 ? 's' : '') + ' higher' : -c.oct + ' octave' + (c.oct < -1 ? 's' : '') + ' lower');
  cfSummary(); cfLine(); applyVolumes();
}
function setCF(steps, title, bb) {
  steps = steps.filter(Number.isFinite).map(Math.round).slice(0, 600);
  if (steps.length < 2) { $('cfMsg').textContent = 'No notes could be read from that.'; return; }
  const mean = steps.reduce((a, b) => a + b, 0) / steps.length, shift = 7 * Math.round((26 - mean) / 7);
  S.cf = { ...S.cf, on: true, title: title || 'Chant', steps: steps.map(x => x + shift), bb: !!bb, oct: 0 };
  VERT = []; vNext = 0; save(); syncCF(); render(true); $('cfMsg').textContent = '';
}
const LETTER = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
function stepsFromNames(text) {
  /* "D E F G A G F E D", or with octaves "D4 E4 F4": without a number each note goes to the octave nearest to the one before */
  const out = []; let last = 26;
  for (const t of text.replace(/[,;|]/g, ' ').split(/\s+/).filter(Boolean)) {
    const m = /^([A-Ga-g])([#b♯♭]?)(\d)?$/.exec(t); if (!m) continue;
    const d = LETTER[m[1].toUpperCase()];
    let st; if (m[3] !== undefined) st = 7 * +m[3] + d; else { st = 7 * Math.round((last - d) / 7) + d; }
    out.push(st); last = st;
  }
  return out;
}
function stepsFromGabc(text) {
  const body = text.includes('%%') ? text.slice(text.indexOf('%%') + 2) : text;
  let clef = ['c', 4]; const out = [];
  for (const g of body.matchAll(/\(([^)]*)\)/g)) {
    const m = /^(c|f)b?([1-4])$/i.exec(g[1].trim());
    if (m) { clef = [m[1].toLowerCase(), +m[2]]; continue; }
    for (const ch of g[1].replace(/\[[^\]]*\]/g, '')) {
      if (!/[a-mA-M]/.test(ch)) continue;
      const L = ch.toLowerCase().charCodeAt(0) - 97;
      out.push(clef[0] === 'c' ? L - 2 * clef[1] + 28 : L - 2 * clef[1] + 3 + 28);
    }
  }
  return out;
}
let CHANTS = null;
async function cfSearch() {
  const q = $('cfSearch').value.trim().toLowerCase(), box = $('cfResults');
  if (q.length < 2) { box.innerHTML = ''; return; }
  if (!CHANTS) { try { CHANTS = await (await fetch('../cantare/chant/search.json')).json(); } catch (e) { box.textContent = 'Could not load the chants (offline?).'; return; } }
  const kinds = { in: 'Introit', gr: 'Gradual', al: 'Alleluia', of: 'Offertory', co: 'Communion', tr: 'Tract', se: 'Sequence', hy: 'Hymn', an: 'Antiphon', re: 'Responsory', ky: 'Kyriale', ca: 'Canticle' };
  const hits = CHANTS.filter(([, , t]) => t.toLowerCase().includes(q)).slice(0, 14);
  box.innerHTML = hits.length ? hits.map(([u, i, t]) => `<button type="button" class="b" data-u="${u}" data-i="${i}">${escH(t)}<small>${escH(kinds[u] || u)}</small></button>`).join('') : '<span class="note">Nothing found.</span>';
  box.querySelectorAll('button').forEach(b => { b.onclick = async () => {
    $('cfMsg').textContent = 'Loading…';
    try { const it = (await (await fetch(`../cantare/chant/${b.dataset.u}.json`)).json()).items[+b.dataset.i]; setCF(it.s, it.title + (it.desc ? ' (' + it.desc.split('.')[0] + ')' : ''), !!it.b); box.innerHTML = ''; $('cfSearch').value = ''; }
    catch (e) { $('cfMsg').textContent = 'Could not load that chant.'; }
  }; });
}
let CFIMPORT = null;
async function cfImport(file) {
  const ext = (file.name.match(/\.([^.]+)$/) || [])[1]?.toLowerCase() || '', title = file.name.replace(/\.[^.]+$/, '');
  $('cfMsg').textContent = 'Reading…'; $('cfVoiceRow').hidden = true;
  try {
    if (ext === 'gabc') return setCF(stepsFromGabc(await file.text()), title, false);
    if (ext === 'txt') return setCF(stepsFromNames(await file.text()), title, false);
    const items = await readAnyFile(file), it = items[0];
    const parts = items.flatMap(x => x.poly ? x.poly : [{ n: x.n, s: x.s, nm: items.length > 1 ? x.title : '' }]);
    const voices = parts.map((v, i) => ({ steps: v.s || readTokens(v.n).filter(n => !n.rest).map(n => n.step), name: v.nm || `Voice ${i + 1}` })).filter(v => v.steps.length > 1);
    if (!voices.length) throw new Error('empty');
    CFIMPORT = { title: it.title || title, voices };
    $('cfVoice').innerHTML = voices.map((v, i) => `<option value="${i}">${escH(v.name)} (${v.steps.length} notes)</option>`).join('');
    if (voices.length > 1) { $('cfVoiceRow').hidden = false; $('cfMsg').textContent = 'Choose the voice that is to be the cantus firmus.'; }
    else setCF(voices[0].steps, CFIMPORT.title, false);
  } catch (e) { $('cfMsg').textContent = 'That file could not be read. Try a .gabc, a MusicXML or MIDI file, or type the notes.'; }
}
$('cfOn').onchange = e => { S.cf.on = e.target.checked; VERT = []; vNext = 0; save(); syncCF(); render(true); };
$('cfLen').onchange = e => { S.cf.len = +e.target.value; save(); syncCF(); render(true); };
$('cfVol').oninput = e => { S.cf.vol = +e.target.value; $('cfVolN').textContent = S.cf.vol + ' %'; save(); applyVolumes(); };
$('cfUp').onclick = () => { S.cf.oct = Math.min(2, S.cf.oct + 1); save(); syncCF(); render(true); };
$('cfDown').onclick = () => { S.cf.oct = Math.max(-2, S.cf.oct - 1); save(); syncCF(); render(true); };
$('cfSearch').oninput = cfSearch;
$('cfFile').accept = ACCEPT_ALL;
$('cfFile').onchange = e => { if (e.target.files[0]) cfImport(e.target.files[0]); e.target.value = ''; };
$('cfVoice').onchange = () => {};
$('cfUseVoice').onclick = () => { if (CFIMPORT) { const v = CFIMPORT.voices[+$('cfVoice').value]; setCF(v.steps, CFIMPORT.title + ' (' + v.name + ')', false); $('cfVoiceRow').hidden = true; } };
$('cfUseText').onclick = () => { const t = $('cfText').value.trim(); if (/[(]/.test(t) && /[a-m]/i.test(t)) setCF(stepsFromGabc(t), 'Typed chant', false); else setCF(stepsFromNames(t), 'Typed chant', false); };
$('cfClear').onclick = () => { S.cf = { ...S.cf, steps: [], title: '', on: false }; VERT = []; vNext = 0; save(); syncCF(); render(true); };
$('cfHear').onclick = async () => {
  if (!S.cf.steps.length) return;
  const run = ++hearRun;
  patStop.forEach(o => { try { o.stop(); } catch (e) { /* done */ } }); patStop = []; cantor.silence();
  await voiceReady(); if (run !== hearRun) return;
  patCtx = patCtx || new (window.AudioContext || window.webkitAudioContext)();
  const c = ctx && cantor.ready('tenor') ? ctx : patCtx; if (c.state === 'suspended') c.resume();
  const len = Math.min(cfNoteSec(), 2.4), t0 = c.currentTime + .08;
  cfTuner = TEMPER.tuner({ gap: 3 });
  S.cf.steps.forEach((st, k) => cfTone(c, c.destination, cfMidi(st + 7 * S.cf.oct), t0 + k * len, len, 0.2 * Math.pow(S.cf.vol / 100, 1.5)));
};

$('tuningSlot').append(TEMPER.select());
syncSettings(); syncTime(); buildUnits(); buildTools(); renderVoices(); poseHand(.5); render(true); renderRules();
syncCF();
window.canonPage = { S, render, cfCheck, get VERT() { return VERT; }, get DUX() { return DUX; }, set DUX(v) { DUX = v; }, get SLOTS() { return SLOTS; }, liveRules, analysisOf, curTs };
