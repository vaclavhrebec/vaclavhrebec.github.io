/* Sound: a small additive/subtractive synthesiser with a church-like room. */
import { midiOf, hz } from './music.js';
import { word } from './latin.js';
import * as I from './instruments.js';
import * as C from './cantor.js';
export const CANTOR = C.CANTOR, setCantor = C.set, singerFor = C.singerFor, PAN = C.PAN;

export const TIMBRES = {
  voice: { label: 'Voice' },
  chimera: { label: 'Voice (Chimera)' },
  organ: { label: 'Organ, Principal 8′' },
  plenum: { label: 'Organ, full (plenum)' },
  regal: { label: 'Regal' },
  recorder: { label: 'Recorders' },
  cornett: { label: 'Cornett' },
  sackbut: { label: 'Sackbut' },
  crumhorn: { label: 'Crumhorn' },
  chalumeau: { label: 'Chalumeau' },
  harpsichord: { label: 'Harpsichord (Italian)' },
  lute: { label: 'Lute' },
  flute: { label: 'Open flute 8′' },
  gedackt: { label: 'Gedackt 8′ (stopped flute)' },
  sine: { label: 'Sine' },
  custom: { label: 'Your own (drawbars)' },
};

/* The organ registers of the first Cantare: the strength of each harmonic (1 = the note itself, 2 = its octave, …).
   They speak with the pipe settings below; Your own takes the drawbars. */
export const FEET = ['8′', '4′', '2⅔′', '2′', '1⅗′', '1⅓′', '1⅐′', '1′', '8/9′', '4/5′', '8/11′', '2/3′'];
export const SOUND = { bright: 50, room: 40, atk: 120, rel: 150, chiff: 7, ens: .3, wind: 10, scoop: 5, draw: [100, 71, 55, 48, 37, 22, 12, 8, 0, 0, 0, 0] };
export const REG = {
  gedackt: [1, .03, .28, .02, .1, .01, .035],
  flute: [1, .35, .12, .05, .02],
  sine: [1],
  get custom() { return SOUND.draw.map(v => v / 100); },
};
export const drawOf = k => Array.from({ length: 12 }, (_, i) => Math.round(((REG[k] || [])[i] || 0) * 100));

/* Vowel formants (Hz, relative level) for a sung Latin vowel. */
const VOWELS = {
  a: [[800, 1], [1150, .5], [2800, .15]], e: [[420, 1], [2050, .45], [2800, .2]],
  i: [[300, 1], [2300, .35], [3000, .25]], o: [[450, 1], [800, .4], [2830, .1]], u: [[325, 1], [700, .3], [2700, .05]],
};
export const vowelOf = t => { const m = /[aeiouyáéíóúæœ]/i.exec((t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')); const c = m ? m[0].toLowerCase() : 'a'; return c === 'y' ? 'i' : c === 'æ' ? 'e' : c === 'œ' ? 'e' : c; };

/* Voice bank: Latin syllables sung by Chimera's physical vocal-tract model (MIT, Jameson Hodge), rendered offline with its CLI
   at every pitch of the bank, for a male and a female body. Each syllable is sung as two rendered halves:
   CV, its onset consonants and its vowel, held so that it can loop ("kw.i", "stɾ.a", ".a"), and
   VC, the held vowel closing into its final consonants or a diphthong's glide ("u.s", "a.ŋk", "aʊ.").
   The files are fetched as a piece needs them. */
const BANK = { map: null, buf: {}, pending: {}, loops: {} };
const BASE = new URL('../audio/voice/', import.meta.url).href;   /* next to this file, from any page that uses it */
/* 'voice' is Cantor, built from real singers (js/cantor.js); Chimera stays as a second voice, and stands in where a
   browser cannot run Cantor. */
const isSung = t => t === 'voice' || t === 'chimera';
const useCantor = t => t === 'voice' && C.usable();
function cantorUp() { ensure(); return C.attach(ctx, [dry, wet]); }
export function prepare(timbre = 'voice') {
  ensure();
  if (useCantor(timbre)) return cantorUp().then(ok => (ok ? null : prepare('chimera')));
  if (!BANK.ready) BANK.ready = fetch(BASE + 'map.json').then(r => r.json()).then(m => { BANK.map = m; }).catch(() => {});
  return BANK.ready;
}
const bodyOf = midi => (midi < 57 ? 'male' : 'female');
/* the bank's unit for a syllable half, or the nearest one it has: fewer onset consonants (from the front), fewer coda consonants (from the end) */
/* a vowel the bank lacks sings as its nearest neighbour (a nasal vowel as its oral one, [y] as [i] …) */
const NEAR = { 'ɑ̃': 'ɑ̃ a', 'ɔ̃': 'ɔ̃ ɔ', 'ɛ̃': 'ɛ̃ ɛ', 'œ̃': 'œ̃ œ ɛ', y: 'y i', ø: 'ø e', œ: 'œ ɛ', ə: 'ə ɛ', ɪ: 'ɪ i', ʊ: 'ʊ u', aɪ: 'aɪ a', ɔɪ: 'ɔɪ ɔ', aʊ: 'aʊ a', eɪ: 'eɪ ɛ', e: 'e ɛ', o: 'o ɔ' };
function cvUnit(on, v) {
  const u = BANK.map && BANK.map.cv.units; if (!u) return null;
  const vs = (NEAR[v] || v).split(' ');
  for (const w of vs) for (let k = 0; k <= on.length; k++) { const key = on.slice(k).join('') + '.' + w; if (u[key]) return key; }
  return '.a';
}
function vcUnit(v, co) {
  const u = BANK.map && BANK.map.vc.units; if (!u) return null;
  if (!co.length && !u[v + '.']) return null;
  for (const w of (NEAR[v] || v).split(' ')) for (let k = co.length; k >= 1; k--) { const key = w + '.' + co.slice(0, k).join(''); if (u[key]) return key; }
  return u[v + '.'] ? v + '.' : null;
}
/* the halves a syllable needs: {cv, vc} (vc null for an open syllable) */
/* A diphthong is held on its first vowel and glides only at the end of the syllable: the held half of a rendered diphthong
   already contains the glide, and looping it would sing "frau-au-au". So the held half is the first vowel with the same
   onset ("fɾ.a"), and the closing half ("aʊ.", "aʊ.s") carries the glide, on the syllable's last note. */
const DIPH = { aʊ: 'a', aɪ: 'a', ɔɪ: 'ɔ', eɪ: 'e', ɔʏ: 'ɔ' };
export function units(syl) {
  return { ...chimeraUnits(syl), s: syl || null };
}
function chimeraUnits(syl) {
  if (!syl) return { cv: cvUnit([], 'a'), vc: null };
  const d = DIPH[syl.v], u = BANK.map && BANK.map.cv.units;
  if (d && u) {
    const on = syl.on.join(''), held = [d, ...(d === 'e' ? ['ɛ'] : [])].find(w => u[on + '.' + w]);
    if (held) return { cv: on + '.' + held, vc: vcUnit(syl.v, syl.co) || vcUnit(held, syl.co) };
  }
  return { cv: cvUnit(syl.on, syl.v), vc: vcUnit(syl.v, syl.co) };
}
/* fetch the files of these halves for these pitches; resolves when they are in */
export async function load(list, timbre = 'voice') {
  if (useCantor(timbre) && await cantorUp()) {
    const who = new Set(list.map(x => (C.CANTOR.singers !== 'auto' ? C.CANTOR.singers : x.singer || C.singerFor([x.midi], true))));
    return C.load([...who]);
  }
  await prepare('chimera'); if (!BANK.map) return;
  const want = new Set();
  for (const { u, midi } of list) {
    if (!u) continue;
    if (!u.cv) Object.assign(u, chimeraUnits(u.s));
    const b = bodyOf(midi)[0];
    if (u.cv) want.add(`${b}_cv${BANK.map.cv.units[u.cv][0]}`);
    if (u.vc) want.add(`${b}_vc${BANK.map.vc.units[u.vc][0]}`);
  }
  await Promise.all([...want].map(f => {
    if (BANK.buf[f]) return null;
    if (!BANK.pending[f]) BANK.pending[f] = fetch(BASE + f + '.mp3').then(r => r.arrayBuffer()).then(a => ctx.decodeAudioData(a)).then(x => { BANK.buf[f] = x; }).catch(() => { delete BANK.pending[f]; });
    return BANK.pending[f];
  }));
}
export const loaded = (u, midi) => !!(BANK.map && u && u.cv && BANK.buf[`${bodyOf(midi)[0]}_cv${BANK.map.cv.units[u.cv][0]}`]);
/* how long before its beat a syllable's onset consonants begin */
export function leadOf(u, midi, timbre = 'voice') {
  if (useCantor(timbre)) return u ? C.leadOf(u.s) : 0;
  if (!BANK.map || !u || !u.cv) return 0;
  const e = BANK.map.cv.units[u.cv]; return e ? e[bodyOf(midi) === 'male' ? 1 : 2] : 0;
}
function nearest(ps, midi) { let k = 0; ps.forEach((p, i) => { if (Math.abs(p - midi) < Math.abs(ps[k] - midi)) k = i; }); return k; }

/* LOOPSEAM-BEGIN
   The held vowel is a rendered recording that loops. Its loop was cut at a whole number of periods of the NOMINAL pitch,
   but Chimera's real fundamental is up to about 1 % away from it, so over 70 to 200 periods the waveform drifted
   by a good part of a period and every seam was a small jump, a click or a hole in the sound, about 2.5 times a second.
   So the seam is found in the recording itself: the loop starts on an upward zero crossing and ends on the upward
   zero crossing, about 0.4 s later, where the following waveform best matches the start (least squared difference over two periods), searched between 0.22 and 0.4 s. */
function seamLoop(d, sr, a, len, fp, hi) {
  const P = sr / fp;
  let s = Math.max(1, Math.round(a * sr));
  while (s < d.length - 1 && !(d[s - 1] < 0 && d[s] >= 0)) s++;
  const W = Math.round(2 * P), top = Math.min(Math.round(s + len * sr), Math.round(hi * sr) - W - 2), low = Math.round(s + .55 * len * sr);
  const cand = []; let min = Infinity;
  for (let e = Math.max(s + Math.round(4 * P), low); e <= top; e++) {
    if (!(d[e - 1] < 0 && d[e] >= 0)) continue;
    let c = 0;
    for (let i = 0; i < W; i++) { const q = d[s + i] - d[e + i]; c += q * q; }
    cand.push([e, c]); if (c < min) min = c;
  }
  /* among the seams that are nearly as good as the best, the longest loop (the least repetition) */
  let best = -1;
  for (const [e, c] of cand) if (c <= min * 1.5 + 1e-9) best = e;
  if (best < 0) return null;
  /* sub-sample: the crossing instants, so that the loop length is exact to a fraction of a sample */
  const zc = i => i - 1 + (0 - d[i - 1]) / (d[i] - d[i - 1]);
  return [zc(s) / sr, zc(best) / sr];
}
/* Even a well-matched seam leaves a small step where Chimera's natural shimmer and jitter differ between the two ends,
   and the held voice of the Guidonian hand still looped on the nominal pitch, so it cracked about 2.5 times a second.
   Now every held vowel (notes, melismas and the hand) takes its loop from loopOf(), and the last few periods before the
   seam are crossfaded, in the buffer itself, into the periods just before the loop's start. The waveform then arrives
   at the seam already being the waveform that follows the start: no step, at any playback rate, in any browser. */
function crossfadeSeam(d, sr, [a, b], fp) {
  const s = a * sr, e = b * sr, L = e - s, X = Math.round(Math.min(.04 * sr, Math.max(.015 * sr, 4 * sr / fp)));
  const e0 = Math.floor(e);
  if (s - X < 2 || e0 + 3 >= d.length) return;
  const at = p => { const i = Math.floor(p), f = p - i; return d[i] * (1 - f) + d[i + 1] * f; };
  for (let j = e0 - X + 1; j <= e0 + 2; j++) {
    const w = Math.min(1, (j - (e0 - X)) / X);   /* 0 → 1 over the crossfade, 1 at the seam and just past it */
    d[j] = d[j] * (1 - w) + at(j - L) * w;
  }
}
/* the loop [start, end] (seconds in the buffer) of the held vowel of bank slot k, found and smoothed once */
function loopOf(buf, file, k, fp) {
  const m = BANK.map, slot = k * m.cv.slot, a = slot + m.cv.pre + m.cv.loop[0], len = m.cv.loop[1] - m.cv.loop[0];
  const LK = `${file}:${k}`;
  if (!(LK in BANK.loops)) {
    const d = buf.getChannelData(0), lp = seamLoop(d, buf.sampleRate, a, len, fp, slot + m.cv.slot);
    if (lp) crossfadeSeam(d, buf.sampleRate, lp, fp);
    BANK.loops[LK] = lp;
  }
  return BANK.loops[LK] || [a, a + Math.max(1, Math.round(len * fp)) / fp];
}
/* LOOPSEAM-END */
/* One sung note from the bank. tied: it continues its syllable on the vowel (no onset, no accent);
   last: the syllable ends with this note, so its coda (or glide) closes it, finishing at `close`. Returns when the coda's sound ends, or 0 for an open syllable. */
function bankNote({ midi, f0, at, end, env, sources, tied, u, last, close }) {
  const m = BANK.map; if (!m || !u || !u.cv) return false;
  const body = bodyOf(midi), ps = m[body], k = nearest(ps, midi), b = body[0];
  const cvE = m.cv.units[u.cv], buf = BANK.buf[`${b}_cv${cvE[0]}`]; if (!buf) return false;
  const fp = 440 * Math.pow(2, (ps[k] - 69) / 12), rate = f0 / fp;
  const slot = k * m.cv.slot, beat = slot + m.cv.pre;
  const lead = cvE[body === 'male' ? 1 : 2] + .02;
  const oscs = [];
  const vib = src => { const v = ctx.createOscillator(); v.frequency.value = 5.2; oscs.push(v);
    const vg = ctx.createGain(); vg.gain.setValueAtTime(tied ? 14 : 0, at); vg.gain.linearRampToValueAtTime(14, at + (tied ? .01 : .5));
    v.connect(vg); vg.connect(src.detune); v.start(Math.max(ctx.currentTime, at - lead)); v.stop(end + 1); };
  /* the vowel: the attack (its onset consonants before the beat), then the held vowel looped a whole number of periods */
  const lp = loopOf(buf, `${b}_cv${cvE[0]}`, k, fp);   /* before the buffer is given to a source */
  const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
  src.loop = true; src.loopStart = lp[0]; src.loopEnd = lp[1];
  const vg = ctx.createGain(); src.connect(vg); vg.connect(env); vib(src);
  let t1 = at, off = lp[0];
  if (!tied) { t1 = at - lead / rate; off = beat - lead; }
  if (t1 < ctx.currentTime) { off += (ctx.currentTime - t1) * rate; t1 = ctx.currentTime; }
  src.start(t1, off);
  /* the coda: the second half, at this note's pitch, placed so that its last consonant ends at `close`;
     the held vowel crosses into it shortly before the coda begins */
  const vcE = last && u.vc && m.vc.units[u.vc], vbuf = vcE && BANK.buf[`${b}_vc${vcE[0]}`];
  if (vbuf) {
    const tc = vcE[body === 'male' ? 1 : 3], te = vcE[body === 'male' ? 2 : 4];
    const T = close - te / rate;                          /* when the half's beat would fall */
    const sw = Math.max(at + .06, T + (tc - .07) / rate);  /* the crossing */
    const c = ctx.createBufferSource(); c.buffer = vbuf; c.playbackRate.value = rate;
    const cg = ctx.createGain(); cg.gain.setValueAtTime(0, sw - .03); cg.gain.linearRampToValueAtTime(1, sw + .03);
    c.connect(cg); cg.connect(env); vib(c);
    vg.gain.setValueAtTime(1, sw - .03); vg.gain.linearRampToValueAtTime(0, sw + .03);
    c.start(sw - .03, k * m.vc.slot + Math.max(0, (sw - .03 - T) * rate));
    const stop = T + m.vc.slot / rate;
    c.stop(stop + .05); src.stop(sw + .1);
    return stop;
  }
  src.stop(end + .3);
  bankNote.h = { src, vg, oscs, body, fp, rate };
  return 0;
}
/* the closing half of a syllable sung over a held vowel source `src` (gain `vg`), at this note's pitch */
function codaOver(src, vg, env, { midi, f0, at, u, close }) {
  const m = BANK.map, body = bodyOf(midi), k = nearest(m[body], midi), b = body[0];
  const vcE = u && u.vc && m.vc.units[u.vc], vbuf = vcE && BANK.buf[`${b}_vc${vcE[0]}`];
  if (!vbuf) return 0;
  const fp = 440 * Math.pow(2, (m[body][k] - 69) / 12), rate = f0 / fp;
  const tc = vcE[body === 'male' ? 1 : 3], te = vcE[body === 'male' ? 2 : 4];
  const T = close - te / rate, sw = Math.max(at + .06, T + (tc - .07) / rate);
  const c = ctx.createBufferSource(); c.buffer = vbuf; c.playbackRate.value = rate;
  const cg = ctx.createGain(); cg.gain.setValueAtTime(0, sw - .03); cg.gain.linearRampToValueAtTime(1, sw + .03);
  c.connect(cg); cg.connect(env);
  vg.gain.setValueAtTime(1, sw - .03); vg.gain.linearRampToValueAtTime(0, sw + .03);
  c.start(sw - .03, k * m.vc.slot + Math.max(0, (sw - .03 - T) * rate));
  const stop = T + m.vc.slot / rate;
  c.stop(stop + .05); src.stop(sw + .1);
  return stop;
}
/* the held vowel of each voice, while a syllable runs over several notes (a melisma): the next note of the syllable
   does not start a new sound, it moves the same breath to the new pitch with a short portamento, as a singer does */
const LINES = new Map();
const holdAt = (prm, t) => { if (prm.cancelAndHoldAtTime) prm.cancelAndHoldAtTime(t); else { prm.cancelScheduledValues(t); } };
function continueNote(H, { midi, f0, at, dur, level, legato, u, last, close, swell, inWord, fade, lift }) {
  const rate = f0 / H.fp;
  if (bodyOf(midi) !== H.body || Math.abs(12 * Math.log2(rate)) > 6 || H.gate !== gate || at < ctx.currentTime + .02) return null;
  const tg = Math.max(ctx.currentTime + .005, at - .045);
  /* the pitch moves in about 45 ms, arriving on the beat */
  const pr = H.src.playbackRate; holdAt(pr, tg); pr.setValueAtTime(H.rate, tg); pr.exponentialRampToValueAtTime(rate, at + .005);
  const g = H.env.gain; holdAt(g, tg); g.linearRampToValueAtTime(1, tg + .02);
  /* the same pitch again: a gentle lift of the breath, not a new attack */
  if (Math.abs(rate / H.rate - 1) < .01) { g.linearRampToValueAtTime(.72, at - .005); g.linearRampToValueAtTime(1, at + .07); }
  /* a new pair of semiminims: a small fresh breath between the slurs */
  else if (lift) { g.linearRampToValueAtTime(.8, at - .005); g.linearRampToValueAtTime(1, at + .06); }
  const o = H.out.gain; holdAt(o, tg); o.linearRampToValueAtTime(level * 2.6, at + .06);
  holdAt(H.vg.gain, tg); H.vg.gain.setValueAtTime(1, tg + .001);
  if (legato) dur += XF / 2;
  const end = at + dur;
  H.rate = rate;
  if (swell && Math.abs(swell - 1) > .01 && end - at > .15) o.linearRampToValueAtTime(level * 2.6 * swell, end);
  if (fade) { o.setValueAtTime(level * 2.6, at + (end - at) * 2 / 3); o.linearRampToValueAtTime(level * 2.6 * fade, end); }
  const stop = last ? codaOver(H.src, H.vg, H.env, { midi, f0, at, u, close: close == null ? end : Math.max(at + .1, close) }) : 0;
  if (stop) { g.setValueAtTime(1, stop - .03); g.linearRampToValueAtTime(0, stop); H.oscs.forEach(v => v.stop(stop + .2)); return o; }
  if (!last) {
    /* the syllable goes on: keep the breath; the next note takes it over */
    H.src.stop(end + .4); H.oscs.forEach(v => v.stop(end + 1));
    g.setValueAtTime(1, end); g.linearRampToValueAtTime(0, end + .25);
    return o;
  }
  if (legato) {
    const f = close == null ? end : Math.min(end, Math.max(at + .1, close + .02)), x = inWord ? XF * 1.8 : XF;
    g.setValueAtTime(1, Math.max(at + .01, f - x)); g.linearRampToValueAtTime(0, Math.max(at + .02, inWord ? f + XF * .6 : f));
  } else { g.setValueAtTime(1, Math.max(at + .01, end - .12)); g.linearRampToValueAtTime(0, Math.max(at + .02, end + .06)); }
  H.src.stop(end + .4); H.oscs.forEach(v => v.stop(end + 1));
  return o;
}
let ctx = null, master = null, dry = null, wet = null, shelf = null;

/* Lute: a plucked gut string (Karplus–Strong with a tuned all-pass), strung in double courses: two strings a few cents
   apart, and in the bass an octave string beside the fundamental, as on a Renaissance lute. A thumb-and-finger pluck a
   little away from the bridge; a slur (a tied note) is only a soft left-hand sound. Rendered once per pitch and kept. */
const LUTE = new Map();
function luteString(f, secs, bright, seed) {
  const sr = ctx.sampleRate, n = Math.floor(sr * secs), out = new Float32Array(n);
  const P = sr / f, N = Math.max(2, Math.floor(P - .5)), frac = P - N - .5, a = (1 - frac) / (1 + frac);
  const buf = new Float32Array(N); let r = seed;
  const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647 * 2 - 1; };
  for (let i = 0; i < N; i++) buf[i] = rnd();
  /* pluck position about a seventh of the string: a comb, then a softening for gut and flesh */
  const pp = Math.max(1, Math.round(N / 7)); const tmp = buf.slice(); for (let i = 0; i < N; i++) buf[i] = tmp[i] - .85 * tmp[(i + pp) % N];
  for (let pass = 0; pass < (bright ? 1 : 3); pass++) for (let i = 1; i < N; i++) buf[i] = .5 * (buf[i] + buf[i - 1]);
  /* the loop: an averaging filter and a loss tuned so low strings ring longer (about 3 s) than high ones */
  const t60 = Math.max(1.8, 6.5 - (Math.log2(f / 98)) * 1.3), loss = Math.pow(10, -3 / (t60 * f));
  let idx = 0, prev = 0, apx = 0, apy = 0;
  for (let i = 0; i < n; i++) {
    const x = buf[idx], nxt = buf[(idx + 1) % N];
    const lp = loss * (.5 * x + .5 * nxt) * (bright ? 1 : .998);
    const y = a * lp + apx - a * apy; apx = lp; apy = y;   /* tuning all-pass */
    buf[idx] = y; out[i] = x; idx = (idx + 1) % N; prev = y;
  }
  void prev;
  return out;
}
function luteBuffer(f0, soft) {
  const key = Math.round(f0 * 10) + (soft ? 's' : '');
  if (LUTE.has(key)) return LUTE.get(key);
  const secs = Math.min(6, Math.max(2.5, 3.6 - Math.log2(f0 / 98) * .6)), sr = ctx.sampleRate, n = Math.floor(sr * secs);
  const b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  const c1 = luteString(f0, secs, !soft, 12345), c2 = luteString(f0 * Math.pow(2, 3 / 1200), secs, !soft, 777);
  const oct = f0 < 196 ? luteString(f0 * 2 * Math.pow(2, -2 / 1200), secs, !soft, 4242) : null;
  for (let i = 0; i < n; i++) d[i] = .5 * c1[i] + .45 * c2[i] + (oct ? .3 * oct[i] : 0);
  let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); if (m) for (let i = 0; i < n; i++) d[i] /= m;
  LUTE.set(key, b);
  return b;
}

/* iPhone: Safari leaves the audio 'suspended' or 'interrupted' (after a call, the lock screen, another app) and
   mutes Web Audio with the silent switch; so every tap that wants sound resumes the context and plays one silent
   sample, and the page asks to be treated as music playback, which the silent switch does not mute */
function unlock() {
  try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch (e) { /* ignore */ }
}
export function ensure() {
  if (ctx) { if (ctx.state !== 'running') { try { const r = ctx.resume(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* ignore */ } unlock(); } return ctx; }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
  const AC = window.AudioContext || window.webkitAudioContext;
  ctx = new AC();
  unlock();
  master = ctx.createGain(); master.gain.value = .8;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  dry = ctx.createGain(); wet = ctx.createGain(); dry.gain.value = .75; wet.gain.value = roomLevel();
  const room = ctx.createConvolver(); room.buffer = impulse(ctx, 2.4);
  /* brightness: a gentle shelf over everything above 1.5 kHz */
  shelf = ctx.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 1500; shelf.gain.value = shelfDb();
  dry.connect(comp); wet.connect(room); room.connect(comp); comp.connect(shelf); shelf.connect(master); master.connect(ctx.destination);
  return ctx;
}

function impulse(c, seconds) {
  const n = Math.floor(c.sampleRate * seconds), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
  }
  return b;
}

export const now = () => (ctx ? ctx.currentTime : 0);
const roomLevel = () => SOUND.room / 100 * .9;
const shelfDb = () => (SOUND.bright - 50) / 50 * 9;
/* change the sound settings; the room and the brightness follow at once */
export function setSound(o) {
  Object.assign(SOUND, o);
  if (ctx) { wet.gain.setTargetAtTime(roomLevel(), ctx.currentTime, .03); shelf.gain.setTargetAtTime(shelfDb(), ctx.currentTime, .03); }
}
export const setVolume = v => { if (master) master.gain.value = v; };

/* every note of a playback passes through one gate, so that Stop silences at once
   even the notes already scheduled ahead; a new gate opens for what follows */
let gate = null;
function openGate() {
  gate = ctx.createGain(); gate.gain.value = 1; gate.connect(dry); gate.connect(wet);
  gate.click = ctx.createGain(); gate.click.connect(master);
}
export function silence() {
  LINES.clear(); WHO.clear(); C.silence();
  if (!ctx || !gate) return;
  const g = gate, t = ctx.currentTime;
  [g.gain, g.click.gain].forEach(p => { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + .012); });
  setTimeout(() => { try { g.disconnect(); g.click.disconnect(); } catch (e) { /* gone */ } }, 120);
  openGate();
}
function out(node, gain) {
  if (!gate) openGate();
  const g = ctx.createGain(); g.gain.value = gain;
  node.connect(g); g.connect(gate);
  return g;
}


/* a note for Cantor. A line keeps its singer from its first note until the playing stops. */
const WHO = new Map();
function sing({ midi, a4 = 440, at, dur, level = .22, text, tied = false, u = null, last = true, close = null, swell = null, fade = null, key = null, dyn = null, breath = false, singer = null, pan = 0 }) {
  cantorUp();
  const k = key == null ? 'one' : key;
  let who = C.CANTOR.singers !== 'auto' ? C.CANTOR.singers : singer || WHO.get(k) || C.singerFor([midi], true);
  if (!C.ready(who)) { C.load([who]); return false; }
  WHO.set(k, who);
  const syl = u ? u.s : word([text || 'a'])[0];
  C.note({ key: k, voice: who, pan: C.CANTOR.singers !== 'auto' ? 0 : pan, at, end: at + dur, midi, a4, level, dyn: dyn ?? 1, syl, tied, last, close, swell, fade, breath });
  return true;
}

/* One note. `bars` are the organ's drawbar levels; other timbres ignore them. */
/* tied: the note continues a syllable (a ligature, a melisma), so it glides in from the note before without a new attack;
   legato: the next note is tied to this one, so this one fades into it. A note that is not tied carries a gentle accent.
   value: the note's length in minims. For the voice, the lute and the sackbut the lines are sung legato and the accent
   follows the note value: a breve or longer gets a small accent, a semibreve less, a minim very little, semiminims and
   fusae almost none. joined: the note follows another note of its line without a rest. The organ keeps its own speech. */
export const XF = .09;
const FLOW = new Set(['voice', 'chimera', 'lute', 'sackbut']);
/* Recorded and modelled instruments play once they have loaded; until then (and where the browser cannot run the
   models) the synthesised sound of a related instrument stands in, so that nothing is ever silent. */
const STAND_IN = { plenum: 'organ', recorder: 'flute', harpsichord: 'lute', crumhorn: 'regal', cornett: 'sackbut' };
export function warm(t) { return I.warm(ensure(), t); }
export function note(args) {
  ensure();
  if (useCantor(args.timbre) && sing(args)) return true;
  const r = instrumentNote(args);
  if (r) return r;
  const t = args.timbre || 'organ';
  if (I.bankOf(t) || I.isModel(t)) I.warm(ctx, t);
  return synthNote(STAND_IN[t] ? { ...args, timbre: STAND_IN[t] } : args);
}

function instrumentNote({ timbre = 'organ', midi, a4 = 440, at, dur, level = .22, tied = false, legato = false, value = null }) {
  const b = I.bankOf(timbre);
  if (b) {
    const st = I.bank(b);
    if (!st || !st.map) return null;
    const n = I.nearest(st, midi);
    return n ? sampleNote(st, n, b, { timbre, midi, a4, at, dur, level, tied, legato, value }) : null;
  }
  if (I.isModel(timbre) && I.modelsReady()) return modelNote({ timbre, midi, a4, at, dur, level, tied, legato });
  return null;
}

function sampleNote(st, n, b, { timbre, midi, a4, at, dur, level, tied, legato, value }) {
  const buf = st.bufs[n.m], sr = buf.sampleRate, plucked = !st.map.loop;
  if (tied && !plucked) { at -= XF / 2; dur += XF / 2; }
  if (legato && !plucked) dur += XF / 2;
  const end = at + dur;
  const src = ctx.createBufferSource(); src.buffer = buf;
  src.playbackRate.value = hz(midi, a4) / n.hz;
  let offset = 0;
  if (!plucked) {
    const L = st.loops[n.m];
    src.loop = true; src.loopStart = L[0] / sr; src.loopEnd = L[1] / sr;
    if (tied) offset = Math.min(.3, L[0] / sr);          /* a continuing syllable: no new attack */
  }
  const env = ctx.createGain(), g = env.gain;
  const flow = (timbre === 'sackbut' || timbre === 'recorder') && value != null;
  const acc = flow ? .15 * Math.min(1, value / 4) : 0;
  const rel = plucked ? .1 : timbre === 'organ' || timbre === 'plenum' ? .09 : .12;
  const fall0 = legato && !plucked ? end - XF : end, fall1 = legato && !plucked ? end : end + rel;
  g.setValueAtTime(0, at);
  if (tied && !plucked) g.linearRampToValueAtTime(1, at + XF);
  else { g.linearRampToValueAtTime(1 + acc, at + .006); if (acc) g.linearRampToValueAtTime(1, Math.min(at + .2, Math.max(at + .01, fall0 - .01))); }
  g.setValueAtTime(1, Math.max(at + .012, fall0));
  g.linearRampToValueAtTime(0, Math.max(at + .02, fall1));
  src.connect(env);
  src.start(at, offset);
  src.stop(Math.max(at + .03, fall1) + .05);
  return out(env, level * I.GAIN[b]);
}

const BREATH = { chalumeau: .8, crumhorn: .82, cornett: .85, regal: .8 };
const SPEAK = { chalumeau: .05, crumhorn: .03, cornett: .04, regal: .012 };
function modelNote({ timbre, midi, a4, at, dur, level, tied, legato }) {
  if (tied) { at -= XF / 2; dur += XF / 2; }
  if (legato) dur += XF / 2;
  const end = at + dur, rel = timbre === 'regal' ? .05 : .08, stop = legato ? end + .02 : end + rel;
  let node;
  try {
    node = new AudioWorkletNode(ctx, 'pm', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1],
      processorOptions: { type: timbre, f0: hz(midi, a4), end: stop + .15, seed: (Math.random() * 1e6) | 0 } });
  } catch (e) { return null; }
  const b = node.parameters.get('breath'), P = BREATH[timbre], atk = tied ? XF : SPEAK[timbre];
  b.setValueAtTime(0, at);
  b.linearRampToValueAtTime(P * (tied ? 1 : 1.08), at + atk);
  b.linearRampToValueAtTime(P, at + atk + .12);
  b.setValueAtTime(P, Math.max(at + atk + .13, legato ? end - XF : end));
  b.linearRampToValueAtTime(0, Math.max(at + atk + .15, stop));
  const env = ctx.createGain(); env.gain.value = 1; node.connect(env);
  return out(env, level * I.GAIN.model);
}

function synthNote({ timbre = 'organ', midi, a4 = 440, at, dur, level = .22, text, tied = false, legato = false, value = null, joined = false, u = null, last = true, close = null, swell = null, inWord = false, key = null, fade = null, lift = false }) {
  ensure();
  const f0 = hz(midi, a4), vowel = vowelOf(text);
  if (isSung(timbre) && BANK.map && !useCantor(timbre)) {
    const unit = u || units(word([text || 'a'])[0]);
    if (!unit.cv) Object.assign(unit, chimeraUnits(unit.s));
    /* the accent follows the note value (as for the other flowing sounds); a quick note inside a line on a syllable
       without onset consonants glides in from the note before */
    const acc = value != null ? .15 * Math.min(1, value / 4) : .3, glide = tied || (joined && value != null && value < 2 && unit.cv && unit.cv[0] === '.');
    if (loaded(unit, midi)) return sungNote({ midi, f0, at, dur, level, tied: glide, legato, u: unit, last, close, acc, swell, inWord, key, melisma: tied, fade, lift });
    if (!u) load([{ u: unit, midi }], 'chimera');
  }
  if (tied) { at -= XF / 2; dur += XF / 2; }
  if (legato) dur += XF / 2;
  const end = at + dur;
  const flow = FLOW.has(timbre) && value != null;
  const acc = flow ? .15 * Math.min(1, value / 4) : .3;      /* breve .15 · semibreve .075 · minim .04 · semiminim .02 */
  const nz = flow ? Math.min(1, acc / .15) : 1;               /* consonant and tongue noise scale with the accent */
  const soft = flow && joined && value < 2;                   /* a quick note inside a line: no new onset */
  const env = ctx.createGain();
  const reg = REG[timbre];
  const atk = reg ? Math.max(.005, SOUND.atk / 1000) : timbre === 'organ' ? .045 : isSung(timbre) ? .1 : timbre === 'sackbut' ? .08 : .055, rel = reg ? Math.max(.01, SOUND.rel / 1000) : timbre === 'organ' ? .09 : .15;
  /* every point of the envelope later than the one before, also for very short notes */
  const fall0 = legato ? end - XF : end - rel, fall1 = legato ? end : end + rel * .5;
  const rise = Math.min(tied ? at + XF : at + atk, fall0 - .005);
  env.gain.setValueAtTime(0, at);
  if (tied) env.gain.linearRampToValueAtTime(1, Math.max(at + .005, rise));
  else {
    env.gain.linearRampToValueAtTime(1 + acc, Math.max(at + .005, rise));
    const settle = Math.min(rise + .18, fall0 - .002);
    if (settle > rise) env.gain.linearRampToValueAtTime(1, settle);
  }
  env.gain.setValueAtTime(1, Math.max(at + .01, fall0));
  env.gain.linearRampToValueAtTime(0, Math.max(at + .02, fall1));
  const stop = legato ? end + .02 : end + rel;
  const sources = [];
  const sink = out(env, isSung(timbre) ? level * 2.6 : timbre === 'lute' ? level * 1.9 : level);

  const noise = (dur, hp, q, g0) => {
    if (tied) return; g0 *= nz; if (g0 < .002) return;
    const nb = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = nb;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = hp; bp.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(g0, at); g.gain.exponentialRampToValueAtTime(.0005, at + dur);
    src.connect(bp); bp.connect(g); g.connect(env); src.start(at); src.stop(at + dur);
  };
  const wave = amps => { const re = new Float32Array(amps.length + 1), im = new Float32Array(amps.length + 1); amps.forEach((v, i) => { im[i + 1] = v; }); return ctx.createPeriodicWave(re, im); };
  const vibrato = (o, rate, depth, delay) => {
    const v = ctx.createOscillator(); v.frequency.value = rate;
    const vg = ctx.createGain(); vg.gain.setValueAtTime(tied ? f0 * depth : 0, at); vg.gain.linearRampToValueAtTime(f0 * depth, at + (tied ? .01 : delay + .25));
    v.connect(vg); vg.connect(o.frequency); sources.push(v);
  };

  if (timbre === 'organ') {
    /* Principal 8′: a flue pipe, a clear singing tone with a soft chiff on the speech. Two slightly detuned pipes breathe. */
    const w = wave([1, .62, .34, .26, .1, .12, .05, .06, .02, .03]);
    [-1.5, 1.5].forEach(c => { const o = ctx.createOscillator(); o.setPeriodicWave(w); o.frequency.value = f0; o.detune.value = c;
      const g = ctx.createGain(); g.gain.value = .5; o.connect(g); g.connect(env); sources.push(o); });
    noise(.07, Math.min(f0 * 4, 5000), 1.2, .09);
  } else if (timbre === 'regal') {
    /* Regal: a beating reed on a tiny resonator, nasal and buzzing, all harmonics. */
    const amps = Array.from({ length: 24 }, (_, i) => 1 / Math.pow(i + 1, .85) * (i % 2 ? 1 : .9));
    const o = ctx.createOscillator(); o.setPeriodicWave(wave(amps)); o.frequency.value = f0;
    const bp = ctx.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = Math.max(1400, f0 * 6); bp.Q.value = 3; bp.gain.value = 9;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
    o.connect(bp); bp.connect(lp); lp.connect(env); sources.push(o);
    noise(.05, 2500, .8, .05);
  } else if (timbre === 'sackbut') {
    /* Sackbut: a soft, round brass tone that opens as the lips settle. */
    const amps = Array.from({ length: 16 }, (_, i) => Math.pow(.78, i));
    const o = ctx.createOscillator(); o.setPeriodicWave(wave(amps)); o.frequency.setValueAtTime(tied || soft ? f0 : f0 * (1 - .1 * acc), at); o.frequency.linearRampToValueAtTime(f0, at + .07);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.4;
    lp.frequency.setValueAtTime(tied || soft ? Math.min(f0 * 6, 2600) : Math.min(f0 * 6, 2600) * (flow ? 1 - acc * 4 : .37), at); lp.frequency.linearRampToValueAtTime(Math.min(f0 * 6, 2600), at + .16);
    o.connect(lp); lp.connect(env); sources.push(o); vibrato(o, 4.6, .0025, .3);
    noise(.05, Math.min(f0 * 3, 3000), 1.5, .04);
  } else if (timbre === 'chalumeau') {
    /* Chalumeau: single reed on a cylindrical bore, so odd harmonics only, hollow below and bright above. */
    const amps = [1, 0, .42, 0, .22, 0, .12, 0, .06, 0, .03];
    const o = ctx.createOscillator(); o.setPeriodicWave(wave(amps)); o.frequency.value = f0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.max(1600, f0 * 8);
    o.connect(lp); lp.connect(env); sources.push(o); vibrato(o, 4.2, .0015, .5);
    noise(.06, Math.min(f0 * 5, 5000), .8, .05);
  } else if (reg) {
    /* a pipe of the chosen register: its harmonics, tilted by the brightness; two pipes a little apart (ensemble),
       a chiff of wind on the speech, a breath of wind under the tone, and a small scoop up to the pitch */
    const tilt = reg.map((a, i) => a * Math.pow(2, (SOUND.bright / 100 - .5) * i * .55)).map((a, i) => (f0 * (i + 1) < 12000 ? a : 0));
    const max = Math.max(...tilt, 1e-6), w = wave(tilt.map(a => a / max));
    const spread = SOUND.ens, pair = spread > 0 ? [-spread / 2, spread / 2] : [0];
    pair.forEach(c => {
      const o = ctx.createOscillator(); o.setPeriodicWave(w); o.detune.value = c;
      const sc = SOUND.scoop;
      o.frequency.setValueAtTime(tied ? f0 : f0 * Math.pow(2, -sc / 1200), at); o.frequency.linearRampToValueAtTime(f0, at + Math.min(.12, atk + .03));
      const g = ctx.createGain(); g.gain.value = 1 / pair.length; o.connect(g); g.connect(env); sources.push(o);
    });
    if (SOUND.chiff > 0) noise(.06 + SOUND.chiff / 2000, Math.min(f0 * 4, 5000), 1.2, SOUND.chiff / 100 * .5);
    if (SOUND.wind > 0) {
      const nb = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * Math.min(dur + .3, 12)), ctx.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = nb;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(f0 * 2, 4000); bp.Q.value = 2;
      const g = ctx.createGain(); g.gain.value = SOUND.wind / 100 * .04;
      src.connect(bp); bp.connect(g); g.connect(env); src.start(at); src.stop(stop + .05);
    }
  } else if (timbre === 'lute') {
    /* the string rings and dies away by itself; the hand damps it when the note ends. A tied note is a slur, softer. */
    const src = ctx.createBufferSource(); src.buffer = luteBuffer(f0, tied || (flow && value <= .5));
    const body1 = ctx.createBiquadFilter(); body1.type = 'peaking'; body1.frequency.value = 115; body1.Q.value = 1.2; body1.gain.value = 5;
    const body2 = ctx.createBiquadFilter(); body2.type = 'peaking'; body2.frequency.value = 270; body2.Q.value = 1.4; body2.gain.value = 3.5;
    const rose = ctx.createBiquadFilter(); rose.type = 'peaking'; rose.frequency.value = 2600; rose.Q.value = 1; rose.gain.value = -3;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
    src.connect(body1); body1.connect(body2); body2.connect(rose); rose.connect(lp); lp.connect(env);
    const t1 = at + (tied ? XF / 2 : 0), lvl = tied ? .55 : flow ? .8 + acc * 1.35 : 1;
    env.gain.cancelScheduledValues(at); env.gain.setValueAtTime(0, at); env.gain.linearRampToValueAtTime(lvl, t1 + .004);
    const damp = Math.max(t1 + .03, end);
    env.gain.setValueAtTime(lvl, damp); env.gain.linearRampToValueAtTime(0, damp + .12);
    src.start(t1); src.stop(Math.min(damp + .15, t1 + src.buffer.duration)); src.own = true; sources.push(src);
  } else {
    /* Voice (until the bank has loaded): a glottal buzz shaped by the formants of the syllable's vowel, with a gentle vibrato. */
    const o = ctx.createOscillator(); o.setPeriodicWave(wave(Array.from({ length: 30 }, (_, i) => 1 / (i + 1))));
    o.frequency.value = f0; vibrato(o, 5.3, .005, .2);
    const f = VOWELS[vowel] || VOWELS.a, tone = f0 > 330 ? 1.3 : 1;
    f.forEach(([fr, q]) => {
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(fr * tone, 4000); bp.Q.value = 6;
      const g = ctx.createGain(); g.gain.value = q * 2; o.connect(bp); bp.connect(g); g.connect(env);
    });
    sources.push(o);
  }
  sources.forEach(s => { if (s.own) return; if (!s.buffer) s.start(at); s.stop(stop + .05); });
  return sink;
}

/* a note sung from the bank: the attack's consonants come before the beat; only a syllable's first note carries an accent */
function sungNote({ midi, f0, at, dur, level, tied, legato, u, last, close, acc, swell = null, inWord = false, key = null, melisma = false, fade = null, lift = false }) {
  /* the next note of a syllable: the same breath goes on */
  if (melisma && key != null && LINES.has(key)) {
    const H = LINES.get(key); LINES.delete(key);
    const o = continueNote(H, { midi, f0, at, dur, level, legato, u, last, close, swell, inWord, fade, lift });
    if (o) { if (!last) LINES.set(key, H); return o; }
  }
  if (tied) { at -= XF / 2; dur += XF / 2; }
  if (legato) dur += XF / 2;
  const end = at + dur, env = ctx.createGain(), g = env.gain;
  const lead = leadOf(u, midi) + .02;
  if (tied) { g.setValueAtTime(0, at); g.linearRampToValueAtTime(1, at + XF); }
  else {
    g.setValueAtTime(1, Math.max(ctx.currentTime, at - lead));
    g.setValueAtTime(1, at); g.linearRampToValueAtTime(1 + acc, at + .08); g.linearRampToValueAtTime(1, Math.min(at + .26, Math.max(at + .09, end - .01)));
  }
  bankNote.h = null;
  const stop = bankNote({ midi, f0, at, end, env, tied, u, last, close: close == null ? end : Math.max(at + .1, close) });
  const held = !last && key != null && bankNote.h;
  if (key != null) LINES.delete(key);
  if (held) {
    /* the syllable goes on over the next note: no fade here, the next note takes this sound over */
    const H = bankNote.h; H.env = env; H.gate = gate;
    bankNote.h.src.stop(end + .4); H.oscs.forEach(v => v.stop(end + 1));
    g.setValueAtTime(1, end); g.linearRampToValueAtTime(0, end + .25);
    const o = out(env, level * 2.6); H.out = o;
    if (swell && Math.abs(swell - 1) > .01 && end - at > .15) { o.gain.setValueAtTime(level * 2.6, at + .05); o.gain.linearRampToValueAtTime(level * 2.6 * swell, end); }
    LINES.set(key, H);
    return o;
  }
  if (stop) { g.setValueAtTime(1, stop - .03); g.linearRampToValueAtTime(0, stop); }
  else if (legato) {
    /* flowing into the next syllable: the vowel gives way where that syllable's onset consonants begin */
    const f = close == null ? end : Math.min(end, Math.max(at + .1, close + .02));
    /* inside a word the vowel melts into the next syllable over a longer crossing */
    const x = inWord ? XF * 1.8 : XF;
    g.setValueAtTime(1, Math.max(at + .01, f - x)); g.linearRampToValueAtTime(0, Math.max(at + .02, inWord ? f + XF * .6 : f));
  }
  else { g.setValueAtTime(1, Math.max(at + .01, end - .12)); g.linearRampToValueAtTime(0, Math.max(at + .02, end + .06)); }
  const o = out(env, level * 2.6);
  /* the line's shape: the note grows or fades towards the loudness of the next one */
  if (swell && Math.abs(swell - 1) > .01 && end - at > .15) { o.gain.setValueAtTime(level * 2.6, at + .05); o.gain.linearRampToValueAtTime(level * 2.6 * swell, end); }
  /* the long last note of a phrase dies away over its last third */
  if (fade) { o.gain.setValueAtTime(level * 2.6, at + (end - at) * 2 / 3); o.gain.linearRampToValueAtTime(level * 2.6 * fade, end); }
  return o;
}

/* ---------- a held voice, for live playing (the Guidonian hand) ----------
   An open-ended sung note: it starts on a syllable with its onset consonants, holds the vowel as long as the hand
   holds the place, glides when the hand moves to another note on the same syllable (a melisma), closes the syllable
   with its coda and sings the next one with its onset when the text moves on, and ends with the coda when released.
   Returns null until the voice bank's map has loaded; say() and sing() return false when a syllable's files are
   not in yet (load() them first). */
let liveKey = 0;
function cantorHold(a4, level, singer) {
  const key = 'live' + (++liveKey);
  let dead = false, cur = null, who = null;
  const put = (s, midi, tied) => {
    const at = ctx.currentTime + (tied ? .02 : Math.min(.09, C.leadOf(s) + .02));
    who = who || (C.CANTOR.singers !== 'auto' ? C.CANTOR.singers : singer || C.singerFor([midi], true));
    if (!C.ready(who)) { C.load([who]); return false; }
    cur = { s, midi };
    C.note({ key, voice: who, pan: 0, at, end: at + 3600, live: true, midi, a4, level, dyn: 1, syl: s, tied, last: true });
    return true;
  };
  return {
    get alive() { return !dead; },
    get midi() { return cur && cur.midi; },
    sing(u, midi) { return put(u && u.s ? u.s : { on: [], v: 'a', co: [] }, midi, false); },
    say(u, midi) { return put(u && u.s ? u.s : { on: [], v: 'a', co: [] }, midi, false); },
    glide(midi) { return !!cur && put(cur.s, midi, true); },
    release() { dead = true; C.release(key); },
  };
}
export function hold({ a4 = 440, level = .2, timbre = 'voice', singer = null } = {}) {
  ensure();
  if (useCantor(timbre)) { cantorUp(); return cantorHold(a4, level, singer); }
  if (!BANK.map) { prepare('chimera'); return null; }
  const m = BANK.map;
  const env = ctx.createGain(); env.gain.value = 1;
  const sink = out(env, level * 2.6);
  let cur = null, dead = false;
  const fpOf = (body, k) => 440 * Math.pow(2, (m[body][k] - 69) / 12);
  function vowelSrc(u, midi, t, onset) {
    const body = bodyOf(midi), k = nearest(m[body], midi), b = body[0];
    const cvE = m.cv.units[u.cv], buf = cvE && BANK.buf[`${b}_cv${cvE[0]}`]; if (!buf) return null;
    const fp = fpOf(body, k), f0 = hz(midi, a4), rate = f0 / fp;
    const beat = k * m.cv.slot + m.cv.pre, lp = loopOf(buf, `${b}_cv${cvE[0]}`, k, fp);
    const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
    src.loop = true; src.loopStart = lp[0]; src.loopEnd = lp[1];
    const g = ctx.createGain(); g.gain.setValueAtTime(onset ? 1 : 0, t); if (!onset) g.gain.linearRampToValueAtTime(1, t + .06);
    const v = ctx.createOscillator(); v.frequency.value = 5.2;
    const vg = ctx.createGain(); vg.gain.setValueAtTime(onset ? 0 : 14, t); vg.gain.linearRampToValueAtTime(14, t + (onset ? .5 : .02));
    v.connect(vg); vg.connect(src.detune); src.connect(g); g.connect(env);
    /* played live, the onset consonant is shortened so the new pitch arrives at once */
    const lead = onset ? Math.min(cvE[body === 'male' ? 1 : 2], .05) + .01 : 0;
    src.start(t, onset ? beat - lead : beat + m.cv.loop[0]); v.start(t);
    return { src, g, v, u, midi, body, k, rate, fp };
  }
  function fade(x, t, d = .06) {
    if (!x) return;
    x.g.gain.cancelScheduledValues(t); x.g.gain.setValueAtTime(x.g.gain.value, t); x.g.gain.linearRampToValueAtTime(0, t + d);
    try { x.src.stop(t + d + .05); x.v.stop(t + d + .05); } catch (e) { /* stopped */ }
  }
  /* the end of the syllable being held: its coda at the held pitch; returns how long it takes (0 for an open syllable) */
  function coda(x, t, max = Infinity) {
    const vcE = x && x.u.vc && m.vc.units[x.u.vc], vbuf = vcE && BANK.buf[`${x.body[0]}_vc${vcE[0]}`];
    if (!vbuf) { fade(x, t); return 0; }
    const tc = vcE[x.body === 'male' ? 1 : 3], te = vcE[x.body === 'male' ? 2 : 4];
    const c = ctx.createBufferSource(); c.buffer = vbuf; c.playbackRate.value = x.src.playbackRate.value;
    const cg = ctx.createGain(); cg.gain.setValueAtTime(0, t); cg.gain.linearRampToValueAtTime(1, t + .05);
    c.connect(cg); cg.connect(env);
    const from = x.k * m.vc.slot + Math.max(0, tc - .09), len = Math.min(max, (te - Math.max(0, tc - .09)) / c.playbackRate.value);
    if (len < max) { c.start(t, from); c.stop(t + len + .04); }
    else { c.start(t, from); cg.gain.setValueAtTime(1, t + len * .6); cg.gain.linearRampToValueAtTime(0, t + len); c.stop(t + len + .02); }   /* only touched */
    fade(x, t, .05);
    return len;
  }
  return {
    get alive() { return !dead; },
    get midi() { return cur && cur.midi; },
    /* begin (or begin again) a syllable on a pitch, with its onset consonants */
    sing(u, midi) {
      if (dead) return false;
      const t = ctx.currentTime + .005, x = vowelSrc(u, midi, t, true); if (!x) return false;
      if (cur) fade(cur, t, .04);
      cur = x; return true;
    },
    /* move to another pitch on the same vowel: a glide within the bank's pitch, otherwise a new pitch slot faded in */
    glide(midi) {
      if (dead || !cur || midi === cur.midi) return true;
      const t = ctx.currentTime, body = bodyOf(midi);
      if (body === cur.body && Math.abs(m[body][cur.k] - midi) <= 2) {
        const r = hz(midi, a4) / cur.fp;
        cur.src.playbackRate.cancelScheduledValues(t); cur.src.playbackRate.setValueAtTime(cur.src.playbackRate.value, t);
        cur.src.playbackRate.exponentialRampToValueAtTime(r, t + .025); cur.midi = midi; return true;
      }
      const x = vowelSrc(cur.u, midi, t, false); if (!x) return false;
      fade(cur, t, .06); cur = x; return true;
    },
    /* the text moves on: close the syllable held now and sing the next one on this pitch */
    say(u, midi) {
      if (dead) return false;
      midi = midi == null ? cur && cur.midi : midi; if (midi == null) return false;
      /* the end of the old syllable is only touched (60 ms), overlapping the new one, so the new pitch is not late */
      const t = ctx.currentTime + .005, d = cur ? coda(cur, t, .06) : 0;
      const x = vowelSrc(u, midi, t + Math.min(d, .03), true); if (!x) { cur = null; return false; }
      cur = x; return true;
    },
    /* let go: the syllable ends with its coda, then silence */
    release() {
      if (dead) return; dead = true;
      const t = ctx.currentTime, d = cur ? coda(cur, t) : 0;
      setTimeout(() => { try { sink.disconnect(); } catch (e) { /* gone */ } }, (d + .4) * 1000);
      cur = null;
    },
  };
}
export const bankReady = () => !!BANK.map;

export function click(at, strong) {
  ensure();
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = strong ? 1500 : 1000; o.type = 'square';
  g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(strong ? .18 : .1, at + .002); g.gain.exponentialRampToValueAtTime(.0001, at + .05);
  if (!gate) openGate();
  o.connect(g); g.connect(gate.click); o.start(at); o.stop(at + .08);
}

export function pitchOf(n, bflat, shift) { return midiOf(n, bflat, shift); }
