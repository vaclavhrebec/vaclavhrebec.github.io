/* Cantor: a singing voice for the browser, © 2026 Václav Hřebec.
   It is built from recordings of real people: the vowels (soft and loud, low to high) and the vibrato of
   four singers of the VocalSet collection, and consonants measured from open speech voices (see audio/cantor/README.txt).
   Nothing is played back as a finished syllable: each singer is synthesised while it sings, so it can put any
   syllable on any pitch, glide, swell, fade and take a breath.

   This file is the audio thread. A "line" is one singer; notes arrive ahead of time (cantor.js), and each is planned
   in two steps: its consonants and vowel shortly before it begins, its ending (final consonants, a breath, the way
   into the next note) shortly before it ends, when the next note is known. */

const N = 1024, H = 256, BINS = N / 2 + 1, PULSE = 800, RING = 8192;
const NB = 80, FMAX = 16000, APF = [0, 1000, 2000, 4000, 7000, 11000];
const mel = f => 2595 * Math.log10(1 + f / 700);
const DB2AMP = Math.LN10 / 20;

/* -------------------------------------------------------------- FFT (radix 2, size N) */
const COS = new Float32Array(N / 2), SIN = new Float32Array(N / 2), REV = new Uint16Array(N);
for (let i = 0; i < N / 2; i++) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = Math.sin(2 * Math.PI * i / N); }
for (let i = 0; i < N; i++) { let r = 0; for (let b = 1, v = i; b < N; b <<= 1, v >>= 1) r = (r << 1) | (v & 1); REV[i] = r; }
function fft(re, im, inv) {
  for (let i = 0; i < N; i++) { const j = REV[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= N; len <<= 1) {
    const half = len >> 1, step = N / len;
    for (let i = 0; i < N; i += len) for (let j = 0; j < half; j++) {
      const wr = COS[j * step], wi = inv ? SIN[j * step] : -SIN[j * step], a = i + j, b = a + half;
      const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
    }
  }
  if (inv) for (let i = 0; i < N; i++) { re[i] /= N; im[i] /= N; }
}

/* -------------------------------------------------------------- the voice bank */
function parse(buf) {
  const dv = new DataView(buf), n = dv.getUint32(4, true);
  let s = ''; const hb = new Uint8Array(buf, 8, n);
  for (let i = 0; i < n;) {                       /* UTF-8, without TextDecoder (not in every audio thread) */
    const c = hb[i];
    if (c < 128) { s += String.fromCharCode(c); i++; }
    else if (c < 224) { s += String.fromCharCode((c & 31) << 6 | (hb[i + 1] & 63)); i += 2; }
    else { s += String.fromCharCode((c & 15) << 12 | (hb[i + 1] & 63) << 6 | (hb[i + 2] & 63)); i += 3; }
  }
  return { head: JSON.parse(s), base: 8 + n };
}
const u8 = (buf, base, off, len) => new Uint8Array(buf, base + off, len);
const i16 = (buf, base, off, len) => new Int16Array(buf, base + off, len);
function frames(buf, base, o) {
  const sp = u8(buf, base, o.sp, o.n * NB), ap = u8(buf, base, o.ap, o.n * APF.length);
  const db = new Float32Array(o.n * NB); for (let i = 0; i < db.length; i++) db[i] = sp[i] / 2 - 110;
  const a = new Float32Array(o.n * APF.length); for (let i = 0; i < a.length; i++) a[i] = ap[i] / 255;
  return { n: o.n, db, ap: a, vf: o.vf === undefined ? null : u8(buf, base, o.vf, o.n) };
}
function sample(buf, base, o) {
  const x = i16(buf, base, o.off, o.n), y = new Float32Array(o.n);
  for (let i = 0; i < o.n; i++) y[i] = x[i] / (32767 * 4);
  return { x: y, sr: o.sr };
}

const VOICES = {}, CONS = {};
const BREATH = .0016;  /* how loud a breath is: far below the singing, a light rush of air */
/* air drawn in: noise between about 400 and 3000 Hz (a little higher for the smaller throat), of unit strength at its
   fullest, rising slowly and falling away to nothing */
function air(secs, female, rnd) {
  const n = Math.ceil(secs * sampleRate), y = new Float32Array(n), k = female ? 1.15 : 1;
  const pole = f => 1 - Math.exp(-2 * Math.PI * f * k / sampleRate);
  const lo = pole(2600), hi = pole(450);
  let a = 0, b = 0, c = 0, d = 0, sum = 0;
  for (let i = -512; i < n; i++) {
    const w = rnd() * 2 - 1;
    a += lo * (w - a); b += lo * (a - b); c += hi * (b - c); const h = b - c; d += hi * (h - d);
    if (i >= 0) { y[i] = h - d; sum += y[i] * y[i]; }
  }
  const norm = 1 / Math.sqrt(sum / n + 1e-12), top = .6;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), e = u < top ? .5 - .5 * Math.cos(Math.PI * u / top) : .5 + .5 * Math.cos(Math.PI * (u - top) / (1 - top));
    y[i] *= norm * e;
  }
  return y;
}
function addBank(buf) {
  const { head: h, base } = parse(buf);
  if (h.kind === 'vowels') {
    const v = {}; for (const k in h.v) v[k] = frames(buf, base, h.v[k]);
    const vib = i16(buf, base, h.vib.off, h.vib.n), c = new Float32Array(h.vib.n);
    let s = 0; for (let i = 0; i < c.length; i++) { c[i] = vib[i] / 10; s += c[i] * c[i]; }
    s = Math.sqrt(s / c.length) || 1; for (let i = 0; i < c.length; i++) c[i] = Math.max(-2.2, Math.min(2.2, c[i] / s));
    /* the singer's mean colour, to carry the speech consonants over to this voice */
    const mean = new Float32Array(NB); let m = 0;
    for (const k in v) if (k[1] === 'l') { const f = v[k]; for (let i = 0; i < f.n; i++) { for (let b = 0; b < NB; b++) mean[b] += f.db[i * NB + b]; m++; } }
    for (let b = 0; b < NB; b++) mean[b] /= m;
    VOICES[h.voice] = { v, centres: h.centres, vib: c, rate: h.vib.rate, mean };
  } else if (h.kind === 'cons') {
    const c = {};
    for (const name in h.c) {
      const u = h.c[name], o = { src: u.src, cv: {}, vc: {} };
      for (const side of ['cv', 'vc']) for (const vw in u[side]) {
        const d = u[side][vw];
        o[side][vw] = { t: frames(buf, base, d.t), nc: d.nc, raw: d.raw ? sample(buf, base, d.raw) : null };
      }
      c[name] = o;
    }
    const src = {}; for (const s in h.src) { src[s] = {}; for (const vw in h.src[s].base) src[s][vw] = Float32Array.from(h.src[s].base[vw]); }
    const vow = {}; for (const vw in h.v) vow[vw] = { src: h.v[vw].src, db: Float32Array.from(h.v[vw].db) };
    CONS[h.gender] = { c, src, vow };
  }
}

/* -------------------------------------------------------------- phonemes */
const BASE = { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', ɛ: 'e', ɔ: 'o', y: 'i', ø: 'e', œ: 'e', ə: 'e', 'ɑ̃': 'a', 'ɔ̃': 'o', 'ɛ̃': 'e', 'œ̃': 'e', ɪ: 'i', ʊ: 'u', ʏ: 'i', æ: 'a', ʌ: 'a', ɑ: 'a', ɜ: 'e', ɐ: 'a' };
/* how far the vowel is moved from the singer's own towards the speaker's (the singer's colour is kept) */
const SHIFT = { ɛ: .55, ɔ: .55, y: .9, ø: .9, œ: .9, ə: .8, 'ɑ̃': .9, 'ɔ̃': .9, 'ɛ̃': .9, 'œ̃': .9, ɪ: .8, ʊ: .8, ʏ: .9, æ: .8, ʌ: .8, ɑ: .7, ɜ: .9, ɐ: .7 };
const DIPH = { aʊ: ['a', 'ʊ'], aɪ: ['a', 'ɪ'], ɔɪ: ['ɔ', 'ɪ'], eɪ: ['ɛ', 'ɪ'], ɔʏ: ['ɔ', 'ʏ'], oʊ: ['o', 'ʊ'] };
const ALIAS = { ɡ: 'g', tʂ: 'tʃ', dz̪: 'dz', ɫ: 'l', ʀ: 'ʁ', c: 'k', ɟ: 'd', ʝ: 'j', β: 'v', ɣ: 'g', ʂ: 'ʃ', ʐ: 'ʒ' };
/* sung consonant lengths in seconds */
const LEN = { p: .085, t: .08, k: .09, b: .07, d: .065, g: .075, f: .1, v: .075, s: .11, z: .09, ʃ: .115, ʒ: .09, tʃ: .12, dʒ: .1, ts: .115, dz: .1, pf: .12,
  m: .085, n: .075, ɲ: .09, ŋ: .08, l: .07, ʎ: .08, r: .08, ɾ: .035, j: .06, w: .065, x: .095, ç: .09, h: .075, ɦ: .065, ʁ: .065, θ: .095, ð: .06, ɹ: .065, ɥ: .06, 'r̝': .09 };
const VOICELESS = new Set(['p', 't', 'k', 'f', 's', 'ʃ', 'tʃ', 'ts', 'x', 'ç', 'h', 'θ', 'pf']);
/* loudness of the consonants against the vowel, so that words are heard in a room */
const BOOST = { p: 1.3, t: 1.15, k: 1.2, f: 1.5, θ: 1.5, s: .9, ʃ: .85, m: 1.2, n: 1.2, l: 1.15, ɲ: 1.2, v: 1.2, ɾ: 1.1, r: 1.1 };
const nameOf = p => ALIAS[p] || p;

/* -------------------------------------------------------------- a singer */
class Line {
  constructor(key) {
    this.key = key; this.voice = 'tenor'; this.notes = []; this.planned = 0; this.ended = 0;
    this.segs = [{ t: 0, k: 'sil' }]; this.mods = []; this.raws = [];
    this.env = new Float32Array(NB).fill(-90); this.apn = new Float32Array(APF.length);
    this.gain = 0; this.sing = 0; this.amp = 0; this.phase = 0; this.frame = Math.floor(Math.random() * 200);
    this.vibPh = Math.random() * 100; this.vibPh0 = Math.random() * 6.28; this.jit = 0; this.jitV = 0; this.shim = 0;
    this.ring = new Float32Array(RING); this.h = new Float32Array(PULSE);
    this.hOld = new Float32Array(PULSE); this.phraseStart = 0; this.lastSound = -1; this.pan = 0; this.tmp = new Float32Array(NB);
    this.lastNote = null; this.quiet = 1;
  }
  cut(t) { while (this.segs.length > 1 && this.segs[this.segs.length - 1].t >= t - 1e-4) this.segs.pop(); }
  push(seg) { this.cut(seg.t); this.segs.push(seg); }
}

class Cantor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.polyUntil = -1; this.lines = new Map(); this.opt = { breath: 1, vibrato: 1, consonants: 1, clen: 1.15, cgain: 4, trans: .07, tw: 1, clear: 0 };
    this.re = new Float32Array(N); this.im = new Float32Array(N); this.amp = new Float32Array(BINS); this.ap = new Float32Array(BINS);
    /* linear bins → mel bands and aperiodicity points */
    this.bi = new Uint8Array(BINS); this.bf = new Float32Array(BINS); this.ai = new Uint8Array(BINS); this.af = new Float32Array(BINS);
    for (let k = 0; k < BINS; k++) {
      const f = k * sampleRate / N, x = Math.min(NB - 1.001, mel(f) / mel(FMAX) * (NB - 1));
      this.bi[k] = Math.floor(x); this.bf[k] = x - Math.floor(x);
      let j = 0; while (j < APF.length - 2 && f >= APF[j + 1]) j++;
      this.ai[k] = j; this.af[k] = Math.min(1, Math.max(0, (f - APF[j]) / (APF[j + 1] - APF[j])));
    }
    this.win = new Float32Array(2 * H); for (let i = 0; i < 2 * H; i++) this.win[i] = Math.sin(Math.PI * (i + .5) / (2 * H));
    this.count = 0; this.seed = 12345;
    this.lift = new Float32Array(BINS); for (let k = 0; k < BINS; k++) { const x = Math.log2((k * sampleRate / N + 1) / 3000); this.lift[k] = Math.exp(-x * x / 1.1); }
    this.port.onmessage = e => this.message(e.data);
  }
  rnd() { let s = this.seed; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.seed = s >>> 0; return this.seed / 4294967296; }
  message(m) {
    if (m.type === 'bank') { addBank(m.buf); this.port.postMessage({ type: 'bank', name: m.name }); }
    else if (m.type === 'note') this.note(m.n);
    else if (m.type === 'silence') { for (const l of this.lines.values()) l.dead = true; }
    else if (m.type === 'opt') Object.assign(this.opt, m.opt);
    else if (m.type === 'end') this.release(m.key);
    else if (m.type === 'retune') { const l = this.lines.get(m.key); if (l) for (const n of l.notes) if (Math.abs(n.at - m.at) < 1e-4) n.midi = m.midi; }
  }
  line(key) {
    let l = this.lines.get(key);
    if (!l || l.dead) { if (l) this.lines.set('_' + this.count + key, l); l = new Line(key); this.lines.set(key, l); }
    return l;
  }
  note(n) {
    const l = this.line(n.key);
    l.voice = n.voice; l.pan = n.pan || 0;
    n.plan = 0;
    const before = l.notes[l.notes.length - 1];
    if (before && before.live) before.end = n.at;             /* a held note (live playing) ends where the next begins */
    while (l.notes.length && l.notes[l.notes.length - 1].at >= n.at - 1e-4) l.notes.pop();
    l.notes.push(n);
    if (l.planned > l.notes.length - 1) l.planned = l.notes.length - 1;
  }
  release(key) {
    const l = this.lines.get(key); if (!l || !l.notes.length) return;
    const n = l.notes[l.notes.length - 1];
    n.end = currentTime + .12; n.close = n.end; n.last = true; n.live = false;
  }

  /* ---- planning ---- */
  unit(l, p) {
    const bank = CONS[genderOf(l.voice)]; if (!bank) return null;
    const name = nameOf(p); return bank.c[name] ? { name, u: bank.c[name] } : null;
  }
  onsetPlan(l, syl) {
    const list = [];
    if (!syl || !this.opt.consonants) return list;
    syl.on.forEach((p, i) => {
      const c = this.unit(l, p); if (!c) return;
      let d = (LEN[c.name] || .08) * this.opt.clen; if (i < syl.on.length - 1) d *= .8;
      list.push({ ...c, d });
    });
    return list;
  }
  onsetLength(l, n) { return n.tied ? 0 : this.onsetPlan(l, n.syl).reduce((a, c) => a + c.d, 0); }
  nearestBase(v) { return BASE[v] || 'a'; }
  cvOf(c, side, vowel) { const t = c.u[side]; return t[this.nearestBase(vowel)] || t.a; }

  planStart(l, i, now) {
    const n = l.notes[i], prev = l.notes[i - 1];
    n.plan = 1;
    const joined = prev && n.at - prev.end < .06;
    n.joined = joined;
    n.soft = false;
    if (!joined) l.phraseStart = n.at;
    n.phrase = joined ? (prev.phrase ?? prev.at) : n.at;
    /* a breath taken inside a melisma: the note before fell silent for it (planEnd), so the voice comes in again on the
       same vowel, gently and without the syllable's consonants */
    const again = n.tied && joined && !!n.breath && !!this.opt.breath;
    if (n.tied && joined && !again) return;                          /* the syllable goes on: only the pitch moves */
    const syl = n.syl || { on: [], v: 'a', co: [] };
    let cons = again ? [] : this.onsetPlan(l, syl);
    let total = cons.reduce((a, c) => a + c.d, 0);
    const room = joined ? Math.max(.03, (n.at - prev.at) * .5) : Math.max(0, n.at - now - .005);
    if (total > room && total > 0) { const s = Math.max(.45, room / total); cons.forEach(c => { c.d *= s; }); total *= s; }
    let t = Math.max(now, n.at - total);
    const start = t;
    const vow = syl.v, d = DIPH[vow], v1 = d ? d[0] : vow;
    /* a phrase that opens on a vowel (first note, or after a breath) starts gently, without a catch in the throat */
    n.soft = !cons.length && !n.live && (!joined || !!n.breath);
    cons.forEach((c, k) => {
      const last = k === cons.length - 1, x = this.cvOf(c, 'cv', v1), dur = k === cons.length - 1 ? Math.max(.02, n.at - t) : c.d;
      this.consonant(l, c, x, t, dur, 0, n);
      if (last && x.t.n > x.nc) l.mods.push({ t0: n.at, d: this.opt.trans, fr: x.t, from: x.nc, to: x.t.n, src: c.u.src, base: this.nearestBase(v1), rise: false });
      t += dur;
    });
    l.push({ t: cons.length ? Math.max(t, start) : n.at - (joined ? .035 : .0), k: 'vow', v: v1, note: n });
    if (!joined && this.opt.breath && !n.live) {
      const prevEnd = prev ? prev.end : -1e9;
      const space = prev ? start - prevEnd : start - now;
      if (space > .24) this.breathe(l, start - .02, Math.min(space - .04, .5), n);
    }
  }
  /* one consonant beginning at t and lasting d */
  consonant(l, c, x, t, d, coda, n) {
    const boost = (BOOST[c.name] || 1) * Math.pow(10, this.opt.cgain / 20);
    if (x.raw) {
      const s = x.raw, len = s.x.length / s.sr;
      l.push({ t, k: 'sil' });
      /* a plosive keeps its burst (the end); a hiss is taken from its end too, and lasts as long as it is sung */
      const use = Math.min(len, Math.max(.025, d));
      l.raws.push({ t: t + d - use + (coda ? 0 : .006), s, from: Math.max(0, len - use), len: use, g: boost, note: n });
    } else if (x.nc > 0) {
      const from = coda ? x.t.n - x.nc : 0;
      l.push({ t, k: 'con', fr: x.t, from, to: from + x.nc, d, src: c.u.src, boost, note: n, trill: c.name === 'r' || c.name === 'r̝' });
    }
  }
  /* a breath is only air: soft noise that swells and dies away, with no voice, click or catch in it */
  breathe(l, end, max, n) {
    if (max < .12) return;
    const use = Math.min(.55, max), x = air(use, genderOf(l.voice) === 'female', () => this.rnd());
    l.raws.push({ t: end - use, s: { x, sr: sampleRate }, from: 0, len: use, g: BREATH * this.opt.breath, note: n, breath: true });
  }
  planEnd(l, i, now) {
    const n = l.notes[i], next = l.notes[i + 1];
    n.plan = 2;
    const joined = next && next.at - n.end < .06;
    const syl = n.syl || { on: [], v: 'a', co: [] };
    if (joined && next.tied && !next.breath) return;
    let endT = n.end;
    if (joined) {
      if (next.plan === 0) endT = Math.min(n.end, next.at - this.onsetLength(l, next));
      else endT = Math.min(n.end, next.at - this.onsetLength(l, next));
      if (next.breath && this.opt.breath) {
        const gap = Math.min(.34, Math.max(.16, (n.end - n.at) * .35));
        endT = Math.min(endT, next.at - this.onsetLength(l, next) - gap);
      }
    } else if (n.close != null) endT = Math.min(n.end, Math.max(n.at + .08, n.close));
    endT = Math.max(endT, Math.max(now, n.at) + .03);
    n.stop = endT;
    /* a diphthong moves to its second vowel just before the syllable closes */
    const d = DIPH[syl.v], codaList = [];
    if (n.last !== false && this.opt.consonants) syl.co.forEach((p, k) => { const c = this.unit(l, p); if (c) { let len = (LEN[c.name] || .08) * this.opt.clen; if (k < syl.co.length - 1) len *= .8; else len *= .95; codaList.push({ ...c, d: len }); } });
    let total = codaList.reduce((a, c) => a + c.d, 0);
    const space = Math.max(.02, (endT - n.at) * .5);
    if (total > space) { const s = space / total; codaList.forEach(c => { c.d *= s; }); total = space; }
    let t = endT - total;
    if (d && n.last !== false) {
      const g = Math.min(.14, (t - n.at) * .4);
      if (g > .02) l.push({ t: t - g, k: 'vow', v: d[1], note: n, slow: true });
    }
    const vlast = d ? d[1] : syl.v;
    codaList.forEach((c, k) => {
      const x = this.cvOf(c, 'vc', vlast);
      if (k === 0) l.mods.push({ t0: t - this.opt.trans, d: this.opt.trans, fr: x.t, from: 0, to: Math.min(12, x.t.n), src: c.u.src, base: this.nearestBase(vlast), rise: true });
      this.consonant(l, c, x, t, c.d, 1, n);
      t += c.d;
    });
    const breaks = !joined || (next.breath && this.opt.breath) || codaList.length > 0;
    if (!joined || (next.breath && this.opt.breath)) {
      n.release = codaList.length ? .06 : Math.min(.18, (n.end - n.at) * .4);
      l.push({ t: endT, k: 'sil' });
      if (joined && next.breath && this.opt.breath) {
        const onset = next.at - this.onsetLength(l, next);
        this.breathe(l, onset - .015, onset - endT - .02, next);
      }
    } else if (breaks) l.push({ t: endT, k: 'sil' });
  }
  plan(l, now) {
    for (let i = 0; i < l.notes.length; i++) {
      const n = l.notes[i];
      if (n.plan === 0) {
        /* room is needed for a breath and the consonants before the beat */
        if (n.at - now > .7) break;
        if (i && l.notes[i - 1].plan === 1) this.planEnd(l, i - 1, now);
        this.planStart(l, i, now);
      }
      if (n.plan === 1 && !n.live && n.end - now < .6) this.planEnd(l, i, now);
    }
    while (l.notes.length > 2 && l.notes[1].plan === 2 && l.notes[1].at < now - .5) l.notes.shift();
  }

  /* ---- the spectrum of this moment ---- */
  vowel(l, v, midi, effort, out) {
    const V = VOICES[l.voice], c = V.centres;
    let lo = 0, w = 0;
    if (midi >= c[2]) { lo = 1; w = 1; } else if (midi > c[1]) { lo = 1; w = (midi - c[1]) / (c[2] - c[1]); } else if (midi > c[0]) { lo = 0; w = (midi - c[0]) / (c[1] - c[0]); }
    const base = BASE[v] || 'a';
    out.fill(0); l.apn.fill(0);
    for (const [eff, we] of [['s', 1 - effort], ['l', effort]]) for (const [bk, wb] of [[lo, 1 - w], [lo + 1, w]]) {
      const g = we * wb; if (g < .001) continue;
      const f = V.v[base + eff + bk] || V.v['a' + eff + bk];
      const i = l.frame % f.n, o = i * NB, a = i * APF.length;
      for (let b = 0; b < NB; b++) out[b] += g * f.db[o + b];
      for (let j = 0; j < APF.length; j++) l.apn[j] += g * f.ap[a + j];
    }
    if (v !== base) {
      const bank = CONS[genderOf(l.voice)], s = bank && bank.vow[v];
      if (s) { const ref = bank.src[s.src][base], k = SHIFT[v] ?? .7; for (let b = 0; b < NB; b++) out[b] += k * Math.max(-18, Math.min(18, s.db[b] - ref[b])); }
    }
  }
  /* the sung note sounding at t (or about to) */
  noteAt(l, t) {
    let k = -1;
    for (let i = 0; i < l.notes.length; i++) if (l.notes[i].plan && l.notes[i].at - .09 <= t) k = i;
    if (k < 0) k = l.notes.findIndex(n => n.plan);
    return k < 0 ? null : k;
  }
  control(l, t) {
    const i = this.noteAt(l, t);
    let segI = l.segs.length - 1; while (segI > 0 && l.segs[segI].t > t) segI--;
    if (segI > 2) { l.segs.splice(0, segI - 1); segI = 1; }
    const seg = l.segs[segI];
    const V = VOICES[l.voice];
    if (i === null || !V) { l.sing += (0 - l.sing) * .5; l.f0 = l.f0 || 220; return; }
    const n = l.notes[i], prev = l.notes[i - 1];
    /* pitch */
    let midi = n.midi;
    if (prev && n.at - prev.end < .06 && !n.breath) {
      const span = Math.min(.11, .045 + Math.abs(n.midi - prev.midi) * .006), a = n.at - span * .65;
      let x = Math.max(0, Math.min(1, (t - a) / span)); x = x * x * (3 - 2 * x);
      midi = prev.midi + (n.midi - prev.midi) * x;
    } else {
      const x = Math.max(0, Math.min(1, (t - n.at + .03) / .11));
      midi -= (n.steady ? 0 : n.scoop ?? (n.breath ? .15 : .45)) * (1 - x) * (1 - x);
    }
    /* vibrato from the singer's own movement, coming in late and gently once the note has settled (nothing for the first
       0.35 s, then a slow S-shaped swell over about a second); small random unsteadiness always. When two or more voices
       sing together (or are about to) the vibrato is half as wide, as polyphony wants; a voice alone keeps all of it. */
    const since = t - n.at, long = n.end - n.at;
    let vin = Math.max(0, Math.min(1, (since - .35) / 1.05)); vin = vin * vin * (3 - 2 * vin);
    const target = t < this.polyUntil ? .5 : 1;
    if (l.vs == null) l.vs = target; else l.vs += (target - l.vs) * Math.min(1, H / sampleRate / .8);
    let depth = (n.vib ?? 1) * this.opt.vibrato * 26 * vin * l.vs;
    if ((long < .45 && !n.live) || n.steady) depth = 0;
    l.vibPh += H / sampleRate * (V.rate > 5.3 ? 1 : 5.3 / V.rate) * 200;
    const vp = l.vibPh % (V.vib.length - 1), vi = Math.floor(vp), vib = V.vib[vi] * (1 - vp + vi) + V.vib[vi + 1] * (vp - vi);
    const seam = Math.min(1, Math.min(vp, V.vib.length - 1 - vp) / 8);
    const wave = vib * seam * .55 + .6 * Math.sin(2 * Math.PI * (5.4 * t) + l.vibPh0);
    l.jitV = l.jitV * .9 + (this.rnd() - .5) * 2.2; l.jit = l.jit * .96 + l.jitV * .25;
    const cents = n.steady ? 0 : depth * wave + l.jit;
    l.f0 = n.a4 * Math.pow(2, (midi - 69 + cents / 100) / 12);
    /* loudness */
    let level = n.level;
    const frac = Math.max(0, Math.min(1, since / Math.max(.05, long)));
    if (n.swell != null) level *= 1 + (Math.max(.6, Math.min(1.5, n.swell)) - 1) * frac;
    else if (long > 1.3 && !n.live) level *= .9 + .2 * Math.sin(Math.PI * Math.min(1, frac * 1.15));   /* a long note blooms */
    if (n.fade != null && frac > .6) level *= 1 - (1 - n.fade) * (frac - .6) / .4;
    if (!n.tied && since >= 0 && since < .2) level *= 1 + (n.accent ?? .06) * (1 - since / .2);
    l.shim = l.shim * .92 + (this.rnd() - .5) * .016;
    level *= 1 + l.shim;
    if (n.release && t > n.stop - n.release) level *= Math.max(0, (n.stop - t) / n.release);
    if (n.soft) { const x = Math.max(0, Math.min(1, (t - n.at + .04) / .13)); level *= x * x * (3 - 2 * x); }
    l.level = level;
    const effort = Math.max(0, Math.min(1, .8 + (n.dyn - 1) * 1.3 + (n.swell != null ? (n.swell - 1) * frac : 0)));
    l.effort = effort;
    /* the colour */
    const tmp = l.tmp; let on = 1, voiced = 1, speed = .6;
    if (seg.k === 'vow') {
      this.vowel(l, seg.v, midi, effort, tmp);
      if (seg.slow) speed = .16;
    } else if (seg.k === 'con') {
      const fr = seg.fr, p = Math.max(0, Math.min(.999, (t - seg.t) / seg.d));
      let k = seg.from + Math.floor(p * (seg.to - seg.from)); k = Math.max(0, Math.min(fr.n - 1, k));
      const bank = CONS[genderOf(l.voice)], ref = bank.src[seg.src], o = k * NB;
      const gdb = 20 * Math.log10(seg.boost);
      for (let b = 0; b < NB; b++) {
        const spk = (ref.a[b] + ref.e[b] + ref.i[b] + ref.o[b] + ref.u[b]) / 5;
        tmp[b] = fr.db[o + b] + .65 * Math.max(-14, Math.min(14, V.mean[b] - spk)) + gdb;
      }
      for (let j = 0; j < APF.length; j++) l.apn[j] = fr.ap[k * APF.length + j];
      voiced = fr.vf[k] ? 1 : 0; speed = .75;
      if (seg.trill) { const beat = .5 + .5 * Math.cos(2 * Math.PI * 27 * (t - seg.t)); for (let b = 0; b < NB; b++) tmp[b] -= 8 * beat; }
    } else { on = 0; for (let b = 0; b < NB; b++) tmp[b] = l.env[b]; }
    /* the way out of a consonant and into the next: the formants move */
    for (let m = l.mods.length - 1; m >= 0; m--) {
      const x = l.mods[m];
      if (t > x.t0 + x.d + .02) { l.mods.splice(m, 1); continue; }
      if (t < x.t0 || t > x.t0 + x.d || seg.k !== 'vow') continue;
      const p = (t - x.t0) / x.d, k = Math.min(x.to - 1, x.from + Math.floor(p * (x.to - x.from)));
      const bank = CONS[genderOf(l.voice)], ref = bank.src[x.src][x.base], w = (x.rise ? p : 1 - p) * this.opt.tw / .85;
      for (let b = 0; b < NB; b++) tmp[b] += w * .85 * Math.max(-22, Math.min(9, x.fr.db[k * NB + b] - ref[b]));
    }
    if (on && l.sing < .02) l.env.set(tmp);                          /* a fresh start: no memory of the last sound */
    else if (on) for (let b = 0; b < NB; b++) l.env[b] += speed * (tmp[b] - l.env[b]);
    l.voiced = voiced;
    l.sing += ((on) - l.sing) * (on > l.sing ? .5 : .55);
    if (l.sing < .001) l.sing = 0;
    l.frame++;
  }

  /* ---- synthesis of one hop of one line into its ring buffer, starting at ring position `at` ---- */
  synth(l, at) {
    const re = this.re, im = this.im, amp = this.amp, ap = this.ap, bi = this.bi, bf = this.bf, env = l.env;
    if (l.sing <= 0) return false;
    const f0 = l.f0, T = sampleRate / f0, hp = .75 * f0 * N / sampleRate;
    const breathy = 1 + .35 * (1 - l.effort);
    for (let k = 0; k < BINS; k++) {
      const i = bi[k], db = env[i] + (env[i + 1] - env[i]) * bf[k];
      let a = Math.exp(db * DB2AMP);
      if (k < hp) a *= (k / hp) * (k / hp);
      if (this.opt.clear) a *= Math.exp(this.opt.clear * this.lift[k] * DB2AMP);
      amp[k] = a;
      const j = this.ai[k]; let p = (l.apn[j] + (l.apn[j + 1] - l.apn[j]) * this.af[k]) * breathy;
      if (p > 1) p = 1; if (p < .002) p = .002;
      ap[k] = l.voiced ? p : 1;
    }
    /* the pulse: minimum phase, through the cepstrum */
    if (l.voiced) {
      for (let k = 0; k < BINS; k++) { re[k] = Math.log(amp[k] * Math.sqrt(1 - ap[k] * ap[k]) + 1e-7); im[k] = 0; }
      for (let k = 1; k < N / 2; k++) { re[N - k] = re[k]; im[N - k] = 0; }
      fft(re, im, true);
      for (let i = 1; i < N / 2; i++) { re[i] *= 2; re[N - i] = 0; }
      im.fill(0);
      fft(re, im, false);
      for (let k = 0; k < BINS; k++) { const e = Math.exp(re[k]), c = e * Math.cos(im[k]), s = e * Math.sin(im[k]); re[k] = c; im[k] = s; if (k && k < N / 2) { re[N - k] = c; im[N - k] = -s; } }
      im[N / 2] = 0;
      fft(re, im, true);
      l.hOld.set(l.h);
      for (let i = 0; i < PULSE; i++) l.h[i] = re[i] * (i > PULSE - 128 ? (PULSE - i) / 128 : 1);
    }
    const ring = l.ring, mask = RING - 1;
    if (l.voiced) {
      const scale = Math.sqrt(T) * l.sing, inc = 1 / T;
      for (let s = 0; s < H; s++) {
        l.phase += inc;
        if (l.phase >= 1) {
          l.phase -= 1;
          const fr = Math.min(.999, l.phase / inc), x = s - fr, i0 = Math.floor(x), u = x - i0;
          /* cubic fractional delay, so the period is exact and the top of the voice stays clear */
          const c0 = -u * (u - 1) * (u - 2) / 6, c1 = (u + 1) * (u - 1) * (u - 2) / 2, c2 = -(u + 1) * u * (u - 2) / 2, c3 = (u + 1) * u * (u - 1) / 6;
          let p = (at + i0 - 1 + 2 + RING) & mask;
          const h = l.h, w = (s + .5) / H, o = l.hOld;
          let a = 0, b = 0, c = 0;
          for (let j = 0; j < PULSE + 3; j++) {
            const d = j < PULSE ? (o[j] + (h[j] - o[j]) * w) * scale : 0;
            ring[p] += c0 * d + c1 * a + c2 * b + c3 * c;
            c = b; b = a; a = d; p = (p + 1) & mask;
          }
        }
      }
    }
    /* breath noise in the tone, and the hiss of voiced consonants */
    for (let k = 0; k < BINS; k++) {
      const m = amp[k] * ap[k], ph = this.rnd() * 6.283185307;
      re[k] = m * Math.cos(ph); im[k] = m * Math.sin(ph);
      if (k && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; }
    }
    im[0] = 0; im[N / 2] = 0;
    fft(re, im, true);
    const g = Math.sqrt(N) * l.sing;
    for (let i = 0; i < 2 * H; i++) ring[(at + i + 2) & mask] += re[i] * this.win[i] * g;
    return true;
  }

  process(inputs, outputs) {
    const out = outputs[0], L = out[0], R = out[1] || out[0], len = L.length;
    /* polyphony: two or more voices sounding now or within the next 1.5 s; it counts as polyphony for 4 s after */
    let sounding = 0;
    for (const l of this.lines.values()) if (!l.dead && l.notes.some(n => n.at < currentTime + 1.5 && n.end > currentTime)) sounding++;
    if (sounding > 1) this.polyUntil = currentTime + 4;
    for (const [key, l] of this.lines) {
      const ring = l.ring, mask = RING - 1;
      let pos = l.pos || 0, fill = l.fill || 0;
      if (l.dead) {
        const g = l.amp, pl = Math.cos((l.pan + 1) * Math.PI / 4), pr = Math.sin((l.pan + 1) * Math.PI / 4);
        for (let s = 0; s < len; s++) { const v = ring[pos] * g * (1 - s / len); ring[pos] = 0; pos = (pos + 1) & mask; L[s] += v * pl; if (R !== L) R[s] += v * pr; }
        this.lines.delete(key); continue;
      }
      this.plan(l, currentTime);
      const pl = Math.cos((l.pan + 1) * Math.PI / 4) * 1.414, pr = Math.sin((l.pan + 1) * Math.PI / 4) * 1.414;
      for (let s = 0; s < len; s++) {
        if (fill <= 0) {
          this.control(l, currentTime + s / sampleRate);
          l.ampTo = (l.level || 0);
          this.synth(l, pos);
          fill = H;
        }
        l.amp += (l.ampTo - l.amp) * .004;
        let v = ring[pos] * l.amp; ring[pos] = 0; pos = (pos + 1) & mask; fill--;
        L[s] += v * pl; if (R !== L) R[s] += v * pr;
      }
      l.pos = pos; l.fill = fill;
      /* the recorded noises: plosives, hisses, breaths */
      for (let r = l.raws.length - 1; r >= 0; r--) {
        const x = l.raws[r], s = x.s;
        if (currentTime > x.t + x.len + .02) { l.raws.splice(r, 1); continue; }
        if (currentTime + len / sampleRate <= x.t) continue;
        const n = x.note, gain = x.g * n.level * (x.breath ? 1 : .9 + .1 * n.dyn);
        const i0 = x.from * s.sr, fade = .006, fin = .008;
        for (let k = 0; k < len; k++) {
          const t = currentTime + k / sampleRate - x.t; if (t < 0 || t >= x.len) continue;
          const p = i0 + t * s.sr, j = Math.floor(p); if (j + 1 >= s.x.length) continue;
          const v = (s.x[j] + (s.x[j + 1] - s.x[j]) * (p - j)) * gain * (x.breath ? 1 : Math.min(1, t / fin + (x.from ? 0 : .3), 1) * Math.min(1, (x.len - t) / fade));
          L[k] += v * pl; if (R !== L) R[k] += v * pr;
        }
      }
      const last = l.notes[l.notes.length - 1];
      if (last && !last.live && currentTime > last.end + 1 && !l.raws.length) this.lines.delete(key);
    }
    return true;
  }
}
function genderOf(voice) { return voice === 'soprano' || voice === 'alto' ? 'female' : 'male'; }
registerProcessor('cantor', Cantor);
