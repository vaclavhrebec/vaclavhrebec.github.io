/* Reading a sung line as measured music.

   What the voice does is never what the score says: it sinks or rises as it goes, wavers by a quarter of a tone, and comes
   in a little early or late. The rules below say what is most probably meant. Nothing here touches the page, so the whole
   reading can be tested on its own.

   PITCH (decodePitches). Each sung note is first a number of semitones with a fraction. The written note is found by
   weighing, over the whole melody at once (a Viterbi search), three things:
     1. how far the note is from the candidate once the singer's tuning is taken out. The tuning is the average fraction
        of all notes, then followed as it drifts: for each note, the other notes sung within a few seconds of it say how
        flat or sharp the voice is at that moment, so a singer who sinks by a quarter of a tone over a phrase is not
        misread. A note's own error never enters its own correction.
     2. how likely the leap to it is in the melodies this app is for. Seconds and thirds are the commonest, a fourth, a
        fifth and the octave are normal, an ascending minor sixth is allowed, the tritone, the major sixth, the sevenths
        and the chromatic semitone (C–C♯) are very unlikely, and anything wider than an octave hardly ever happens. So
        a G followed by a "high C♯" is written as D: a fifth is far more probable than an augmented fourth.
     3. whether the note lies in the church modes: the white keys, and B♭ (b molle), cost nothing or little; F♯, C♯,
        E♭ and G♯ are accepted only where the voice clearly sings them. The melody is first placed where the modes lie
        (moved by up to a fourth or a fifth, as the voice allows), and written back at the sung pitch if asked.
   A reading an octave off the notes around it is the tracker's overtone, not the singer: it is brought back unless the
   voice truly leapt there.

   TIME (toGrid, quantizeRhythm). The singer sings to a tactus: one click for each semibrevis. The beginning of each note
   is its rise in loudness (not the moment the pitch was recognised), less the delay of the speakers and microphone,
   less whatever delay is left (found from where most notes begin against the beat, within a quarter of a beat).
   Each beginning is then set on a grid of the smallest value chosen (a semiminim, or a minim or semibrevis; never
   smaller, so eight to a brevis at most). A place costs its distance from the sung moment plus its weakness: the brevis
   and the semibrevis are strong, the minim less, the semiminim weakest. That weakness is eased where the singer is
   running quickly, so that a run of semiminims keeps its semiminims, while a note sung alone is drawn to the beat: one
   that is an eighth of a beat early or late is written on the beat. Lengths come out as brevis, semibrevis, minim and
   semiminim, plain or dotted, with a tie where a length has no single sign. A pause of less than half a beat is a breath
   (the note goes on to the next); a longer one is written as a rest. */
import { spellMidi } from './mic.js';
import { fitClef } from './music.js';

const mod = (a, n) => ((a % n) + n) % n;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ================================================================== pitch */
/* what a note costs by where it lies once the melody is in the white-key frame: C D E F G A B free, B♭ a little, the rest dear */
const PC_COST = [0, 2.6, 0, 2.6, 0, 0, 2.2, 0, 2.6, 0, .5, 0];
const LETTER = [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6]; /* C C♯ D E♭ E F F♯ G G♯ A B♭ B → letter C…B */
/* what a leap of 0 … 12 semitones costs */
const LEAP = [.25, .15, 0, .5, .7, 1.0, 4, 1.3, 2.6, 5, 4.5, 6, 2.2];
const OCT = 3.6; /* an octave away from the note heard: the tracker's overtone, unless the melody asks for it */

function leapCost(pa, pb, k) {
  const d = pb - pa, a = Math.abs(d);
  if (a > 12) return 9 + (a - 12) * .5;
  let c = LEAP[a];
  if (a === 8 && d < 0) c = 4.2; /* a minor sixth is sung upwards, not down */
  const la = LETTER[mod(pa + k, 12)], lb = LETTER[mod(pb + k, 12)];
  if (a === 1 && la === lb) c += 3.3; /* the chromatic semitone, C–C♯ */
  if (a === 3) { const dl = mod(lb - la, 7); if (dl === 1 || dl === 6) c += 3; } /* an augmented second */
  return c;
}

/* the most probable notes for the sung heights xs (semitones with fractions), with their uncertainties sig, in the
   white-key frame shifted by k. With drift on, the singer's tuning is not known yet: each note's distance from its
   candidate (its residual) may differ from the one before only a little, so a voice that sinks slowly is followed
   (r0: where the residual is most likely to lie). Without it, xs have the tuning taken out already. */
function viterbi(xs, sig, k, drift, r0 = 0) {
  const n = xs.length;
  const S = xs.map((x, i) => {
    const c0 = Math.round(x), st = [];
    const o = (p, R, extra) => ({ p, R, o: .5 * (drift ? (R - r0) / .75 : R / sig[i]) ** 2 + PC_COST[mod(p + k, 12)] + extra });
    for (let d = -2; d <= 2; d++) st.push(o(c0 + d, x - (c0 + d), 0));
    for (const sh of [-12, 12]) for (let d = -1; d <= 1; d++) st.push(o(c0 + d + sh, x - (c0 + d), OCT));
    return st;
  });
  const back = [S[0].map(s => ({ c: s.o, b: -1 }))];
  for (let i = 1; i < n; i++) {
    const st = Math.hypot(.12, .6 * sig[i], .6 * sig[i - 1]);
    back.push(S[i].map(s => {
      let best = Infinity, bi = 0;
      S[i - 1].forEach((q, h) => {
        const c = back[i - 1][h].c + leapCost(q.p, s.p, k) + (drift ? .5 * ((s.R - q.R) / st) ** 2 : 0);
        if (c < best) { best = c; bi = h; }
      });
      return { c: best + s.o, b: bi };
    }));
  }
  let j = 0;
  back[n - 1].forEach((s, h) => { if (s.c < back[n - 1][j].c) j = h; });
  const cost = back[n - 1][j].c, p = new Array(n);
  for (let i = n - 1; i >= 0; i--) { p[i] = S[i][j].p; j = back[i][j].b; }
  return { p, cost };
}

/* notes: [{ m (sung semitones, a4 = 69), t0, t1 }]. keep: write the notes where they were sung (otherwise in the white-key frame).
   Returns the written pitches (midi), the shift k that put the melody in the modes, the singer's tuning in cents
   (+ sharp, − flat) and how far it drifted from first to last. */
export function decodePitches(notes, o = {}) {
  const n = notes.length;
  if (!n) return { p: [], k: 0, cents: 0, drift: 0 };
  const dur = notes.map(x => Math.max(.06, x.t1 - x.t0));
  const sig = dur.map(d => .38 + .03 / Math.max(d, .1));
  let sx = 0, sy = 0;
  notes.forEach((x, i) => { const w = dur[i] + .05, ph = 2 * Math.PI * (x.m - Math.round(x.m)); sx += w * Math.cos(ph); sy += w * Math.sin(ph); });
  const off = Math.atan2(sy, sx) / (2 * Math.PI);
  /* where the melody lies in the modes: the shift of the whole line with the least to pay (a shift is paid for: a few B♭ are cheaper) */
  let kBest = 0, first = null;
  for (let k = -6; k <= 5; k++) {
    const r = viterbi(notes.map(x => x.m), sig, k, true, off);
    const c = r.cost + Math.abs(k) * .3;
    if (!first || c < first.c) { first = { c, r }; kBest = k; }
  }
  let res = first.r, d = notes.map(() => off);
  /* the tuning followed as it drifts: each note is corrected by what the others near it in time say */
  const TAU = 2.5;
  for (let it = 0; it < 4; it++) {
    const r = res.p.map((p, i) => { const e = notes[i].m - p; return e - 12 * Math.round(e / 12); });
    d = notes.map((x, i) => {
      const w = notes.map((y, j) => (j === i ? 0 : dur[j] * Math.exp(-.5 * ((x.t0 - y.t0) / TAU) ** 2)));
      let sw = 0, mean = 0;
      w.forEach((v, j) => { sw += v; mean += v * r[j]; });
      if (sw <= .2) return off;
      mean /= sw;
      /* a second pass in which a note far from the others (a leap misread, a slip) counts for little */
      let sw2 = 0, m2 = 0;
      w.forEach((v, j) => { const u = v / (1 + ((r[j] - mean) / .3) ** 2); sw2 += u; m2 += u * r[j]; });
      return clamp(m2 / sw2, off - 1.2, off + 1.2);
    });
    res = viterbi(notes.map((x, i) => x.m - d[i]), sig, kBest, false);
  }
  const shift = o.keep ? 0 : kBest;
  return { p: res.p.map(p => p + shift), k: kBest, cents: Math.round(off * 100), drift: Math.round((d[n - 1] - d[0]) * 100), sung: res.p };
}

/* ================================================================== time */
/* the notes with their beginnings and ends on the grid, in semiminims from the first beat after the count-in */
export function toGrid(notes, o) {
  const sm = o.P / 4, rel = Math.min(.5, .05 / sm);
  let ns = notes.map(n => ({ ...n, u0: ((n.t0r ?? n.t0) - o.lag - o.origin) / sm, u1: (n.t1 - o.lag - o.origin) / sm + rel, w: n.t1 - n.t0 }));
  ns = ns.filter(n => n.u0 > -1.3 && n.t1 > n.t0);
  const delay = estimateDelay(ns);
  if (delay !== null) ns.forEach(n => { n.u0 -= delay; n.u1 -= delay; });
  /* two beginnings closer than the grid can tell apart are one note: the longer keeps its pitch */
  const min = .6 * (o.unit || 1);
  for (let i = 0; i + 1 < ns.length;) {
    if (ns[i + 1].u0 - ns[i].u0 < min) {
      const keep = ns[i + 1].w > ns[i].w ? ns[i + 1] : ns[i];
      const m = { ...keep, u0: ns[i].u0, u1: Math.max(ns[i].u1, ns[i + 1].u1), w: ns[i].w + ns[i + 1].w, t0: ns[i].t0, t1: ns[i + 1].t1 };
      ns.splice(i, 2, m);
    } else i++;
  }
  return { ns, delay: delay === null ? null : delay * sm };
}

/* The delay that is left: most notes begin on a minim or a semibrevis, so their average distance from the nearest
   even place is the delay. Taken only where it is clear: most notes near an even place, close together (a run of
   semiminims says nothing), and never more than a quarter of a beat. In semiminims. */
function estimateDelay(ns) {
  if (ns.length < 4) return null;
  let sx = 0, sy = 0, sw = 0, near = 0;
  for (const n of ns) {
    const r = n.u0 - 2 * Math.round(n.u0 / 2), w = Math.min(n.w, 1) + .2;
    if (Math.abs(r) <= .8) near++;
    sx += w * Math.cos(Math.PI * r); sy += w * Math.sin(Math.PI * r); sw += w;
  }
  if (near < .75 * ns.length || Math.hypot(sx, sy) / sw < .6) return null;
  return Math.atan2(sy, sx) / Math.PI;
}

/* how plain a length is to write (in semiminims): one sign, a dotted sign, or a tie of several */
const PLAIN = o => (o.perfect ? [1, 2, 4, 12, 24] : [1, 2, 4, 8, 16]);
const DOTTED = o => (o.perfect ? [3, 6, 18] : [3, 6, 12]);
const lengthCost = (d, o) => (PLAIN(o).includes(d) ? 0 : DOTTED(o).includes(d) ? .3 : 1);
/* how weak a place on the grid is: the brevis and the semibrevis are strong, the minim less, the semiminim weakest */
export const TUNE = { sig: .5, w: [0, .15, .5, .9], ioi: .1 };
const weak = (g, o) => TUNE.w[g % (o.perfect ? 12 : 8) === 0 ? 0 : g % 4 === 0 ? 1 : g % 2 === 0 ? 2 : 3];

/* the beginnings set on the grid. Returns, for each note, the place of its beginning and its length in semiminims
   (0 length: a rest follows from the next beginning), with the rests between. o: { unit, perfect } */
export function quantizeRhythm(ns, o) {
  const n = ns.length, unit = o.unit || 1, SIG = TUNE.sig;
  if (!n) return [];
  /* how quick the singing is around each note eases the weakness of the weak places (a run of semiminims) */
  const ease = ns.map((x, i) => {
    const a = i ? x.u0 - ns[i - 1].u0 : 9, b = i + 1 < n ? ns[i + 1].u0 - x.u0 : 9;
    return clamp((Math.max(a, b) - 1) / 2.2, .25, 1); /* both neighbours must be close for it to be a run */
  });
  const cand = ns.map(x => {
    const out = [];
    for (let j = Math.max(0, Math.floor((x.u0 - 2) / unit)); j <= Math.max(0, Math.ceil((x.u0 + 2) / unit)); j++) out.push(j * unit);
    return [...new Set(out)];
  });
  const cost = (i, g) => .5 * ((g - ns[i].u0) / SIG) ** 2 + weak(g, o) * ease[i] + (i === 0 && g % 4 ? .4 : 0);
  const best = [cand[0].map(g => ({ c: cost(0, g), b: -1 }))];
  for (let i = 1; i < n; i++) {
    best.push(cand[i].map(g => {
      let bc = Infinity, bi = -1;
      cand[i - 1].forEach((h, hi) => {
        const d = g - h;
        if (d < unit) return;
        const y = ns[i].u0 - ns[i - 1].u0;
        const c = best[i - 1][hi].c + lengthCost(d, o) * .8 + TUNE.ioi * .5 * ((d - y) / (.7 + .2 * y)) ** 2;
        if (c < bc) { bc = c; bi = hi; }
      });
      return bc === Infinity ? { c: Infinity, b: -1 } : { c: bc + cost(i, g), b: bi };
    }));
  }
  let j = 0;
  best[n - 1].forEach((s, h) => { if (s.c < best[n - 1][j].c) j = h; });
  const g = new Array(n);
  for (let i = n - 1; i >= 0; i--) { g[i] = cand[i][j]; j = best[i][j].b; if (j < 0 && i > 0) { /* no path with these places: the notes are pushed apart */ for (let q = i - 1; q >= 0; q--) g[q] = g[q + 1] - unit; break; } }
  /* the notes' ends: on to the next beginning, unless the singer paused for half a beat or more; the last note is set to a plain length */
  const restMin = Math.max(1.5, 1.5 * unit);
  const ev = [];
  if (g[0] > 0) ev.push({ rest: true, g: 0, len: g[0] });
  for (let i = 0; i < n; i++) {
    const nextG = i + 1 < n ? g[i + 1] : null, e = ns[i].u1;
    let end;
    if (nextG !== null && ns[i + 1].u0 - e < restMin) end = nextG;
    else {
      /* the end of the last note is a release, not a place on the beat: the plain length nearest to it is written */
      const sigE = nextG !== null ? .8 + .1 * Math.max(0, e - ns[i].u0) : .7, wk = nextG !== null ? .6 : .15, top = nextG !== null ? nextG : g[i] + unit * Math.max(2, Math.ceil((e - g[i]) / unit) + 2);
      let bc = Infinity; end = nextG !== null ? nextG : g[i] + unit;
      for (let h = g[i] + unit; h <= top; h += unit) {
        const c = .5 * ((h - e) / sigE) ** 2 + wk * weak(h, o) + lengthCost(h - g[i], o) * .8;
        if (c < bc) { bc = c; end = h; }
      }
    }
    ev.push({ rest: false, i, g: g[i], len: end - g[i] });
    if (nextG !== null && end < nextG) ev.push({ rest: true, g: end, len: nextG - end });
  }
  return ev;
}

/* ================================================================== writing it down */
/* the signs a length (in semiminims) is written with, longest first: [length, value, dotted] */
const NOTE_VALUES = o => (o.perfect ? [[24, 'L'], [18, 'B', 1], [12, 'B'], [6, 'S', 1], [4, 'S'], [3, 'M', 1], [2, 'M'], [1, 'Sm']]
  : [[16, 'L'], [12, 'B', 1], [8, 'B'], [6, 'S', 1], [4, 'S'], [3, 'M', 1], [2, 'M'], [1, 'Sm']]);
const REST_VALUES = o => (o.perfect ? [[24, 'L'], [12, 'B'], [4, 'S'], [2, 'M'], [1, 'Sm']] : [[16, 'L'], [8, 'B'], [4, 'S'], [2, 'M'], [1, 'Sm']]);
export function signsOf(len, rest, o) {
  const out = [];
  let left = len;
  for (const [l, v, dot] of rest ? REST_VALUES(o) : NOTE_VALUES(o)) while (left >= l - 1e-9) { out.push({ v, dot: !!dot }); left -= l; }
  return out;
}

/* the whole reading: events with pitches → the item the app keeps ("n" is the note string of the library).
   notes: the sung notes after toGrid; p: their written pitches (midi); tokens: the syllable under each note, or '' */
export function writeItem(ev, p, o) {
  const sounding = ev.filter(e => !e.rest);
  const sp = sounding.map(e => spellMidi(p[e.i]));
  const flats = sp.filter(s => s.L === 6 && s.alt < 0).length, nats = sp.filter(s => s.L === 6 && s.alt === 0).length;
  const bflat = flats > nats;
  const toks = [], parts = []; /* parts: one per sign, with the index of the note it belongs to */
  ev.forEach(e => {
    if (e.rest) { signsOf(e.len, true, o).forEach(s => { toks.push('r' + s.v + (s.dot ? '.' : '')); parts.push({ rest: true }); }); return; }
    const s = spellMidi(p[e.i]), sig = bflat && s.L === 6 ? -1 : 0;
    const acc = s.alt === sig ? '' : s.alt < 0 ? 'b' : s.alt > 0 ? '#' : 'n';
    signsOf(e.len, false, o).forEach((sg, k) => { toks.push(s.s + acc + sg.v + (sg.dot ? '.' : '') + (k ? '~' : '')); parts.push({ i: e.i, first: !k }); });
  });
  const steps = sp.map(s => s.s);
  return { n: toks.join(' '), bflat, clef: fitClef(steps, 5, 'c4').id, parts };
}

/* the whole reading of a take: sung notes (from transcribe) → grid, pitches, rhythm, the signs.
   o: { P: seconds per semibrevis, origin: audio time of the first beat after the count-in, lag: seconds from a click to its
   echo in the singing, unit: smallest value in semiminims (1, 2 or 4), perfect: tempus perfectum, keep: pitch as sung } */
export function readMeasured(notes, o) {
  const g = toGrid(notes, o);
  if (!g.ns.length) return null;
  const pit = decodePitches(g.ns, { keep: o.keep });
  const { ns, p } = mergeRepeats(g.ns, pit.p);
  pit.p = p;
  const ev = quantizeRhythm(ns, o);
  return { ns, ev, pit, delay: g.delay, ...writeItem(ev, p, o) };
}

/* A note slurred on to the one before it at the same written pitch is that note held on (the tracker's octave slips and
   wavering split a note this way). The notes' ends are joined; seconds, and semiminims where they are given. */
export function mergeRepeats(ns, p) {
  if (!ns.length) return { ns, p };
  const q = [p[0]], out = [ns[0]];
  for (let i = 1; i < ns.length; i++) {
    const last = out[out.length - 1];
    if (!ns[i].art && p[i] === q[q.length - 1] && ns[i].t0 - last.t1 < .15) {
      out[out.length - 1] = { ...last, t1: ns[i].t1, w: (last.w || 0) + (ns[i].w || 0), ...(last.u1 !== undefined ? { u1: Math.max(last.u1, ns[i].u1) } : {}) };
    } else { q.push(p[i]); out.push(ns[i]); }
  }
  return { ns: out, p: q };
}
