/* Contrapunto alla mente: the other singers. From one voice (the cantus firmus) the computer writes further voices
   by the rules of a chosen technique. Pure functions: nothing here touches the page or the library entry.
   All pitches are reckoned as they sound on the page (written step + transposition), so intervals stay true. */
import { midiOf, stamp, fitClef } from './music.js';

const mod = (a, n) => ((a % n) + n) % n;
const deg = s => mod(s, 7); /* 0 C, 1 D, 2 E, 3 F, 4 G, 5 A, 6 B */

/* ---------- the techniques ----------
   cf: where the cantus firmus lies (mean step it is brought to by whole octaves: 22 bass, 26 tenor, 30 cantus) */
export const TECHNIQUES = {
  par:       { group: 2, opts: ['iv', 'dir', 'frame', 'dim'] },
  gymel:     { group: 2, opts: ['dir', 'dim'] },
  discant:   { group: 2, opts: ['dir', 'dim', 'again'] },
  syn:       { group: 2, opts: ['dir'] },
  s56:       { group: 2, opts: [] },
  sp2:       { group: 's', opts: ['dir', 'again'] },
  sp3:       { group: 's', opts: ['dir', 'again'] },
  sp4:       { group: 's', opts: ['dir', 'again'] },
  organum:   { group: 'o', opts: ['organ', 'dbl'] },
  oblique:   { group: 'o', opts: [] },
  drone:     { group: 'o', opts: ['fifth'] },
  fauxbourdon: { group: 3, opts: ['dim'] },
  faburden:  { group: 3, opts: ['dim'] },
  t35:       { group: 3, opts: ['lay', 'nv', 'bass', 'dim'] },
  t10:       { group: 3, opts: ['lay', 'dim'] },
  falso:     { group: 4, opts: ['dim', 'again'] },
  free:      { group: 4, opts: ['nv', 'dim', 'again'] },
  canon:     { group: 'c', opts: ['ci', 'fol', 'cd', 'cr', 'fx', 'pos', 'end', 'dim', 'again'] },
};
export const DEFAULTS = { t: 't35', vi: 0, iv: 2, dir: 'above', frame: 1, florid: 0, cad: 1, nv: 3, bass: 'strict', organ: 5, dbl: 0, fifth: 1, seed: 1, me: '', how: 'hide',
  lay: 'auto', dim: 0, figs: 1, ci: 4, cd: 2, cp: 0, cv: 2, cr: 2, fx: 0, fol: 'above', pos: 'above', end: 'auto' };
/* the voices a technique may have (nv) */
export const VOICES = { t35: [3, 4, 5, 6], free: [3, 4, 5, 6] };
/* where the given voice (the reference voice, Bezugsstimme) lies in a model: t35 top, middle (tenor) or bass;
   t10 on top (the tenths below it: the lower Dezimensatz) or in the bass (the tenths above it) */
export const LAYS = { t35: ['top', 'mid', 'low'], t10: ['top', 'low'] };
export const layOf = cfg => { const l = LAYS[cfg.t]; if (!l) return null; return l.includes(cfg.lay) ? cfg.lay : cfg.t === 't10' ? 'low' : 'mid'; };

/* ---------- pitches ---------- */
function context(bf) {
  const sig = s => (bf && deg(s) === 6 ? -1 : 0);
  /* kept on the pitch, for speed: a pitch {s, a} is never changed once made */
  const midi = p => (p.m !== undefined && p.ms === p.s && p.ma === p.a ? p.m : (p.ms = p.s, p.ma = p.a, p.m = midiOf({ step: p.s, acc: p.a === 1 ? '#' : p.a === -1 ? 'b' : 'n' }, false, 0)));
  const plain = s => ({ s, a: sig(s) });
  /* d steps from p at a perfect interval (unison, fourth, fifth, octave, twelfth): mi contra fa is mended */
  const SEMI = { 0: 0, 3: 5, 4: 7, 7: 12, 10: 17, 11: 19 };
  const perfect = (p, d) => {
    const s = p.s + d, want = midi(p) + Math.sign(d) * SEMI[Math.abs(d)], a = want - midi({ s, a: 0 });
    return Math.abs(a) <= 1 ? { s, a } : plain(s);
  };
  /* what two notes make: 'p' perfect consonance, 'i' imperfect, '4' fourth, 'x' dissonance */
  const interval = (x, y) => {
    const sd = mod(Math.abs(x.s - y.s), 7), st = mod(Math.abs(midi(x) - midi(y)), 12);
    if (sd === 0 && st === 0) return 'p';
    if (sd === 4 && st === 7) return 'p';
    if (sd === 2 && (st === 3 || st === 4)) return 'i';
    if (sd === 5 && (st === 8 || st === 9)) return 'i';
    if (sd === 3 && st === 5) return '4';
    return 'x';
  };
  return { sig, midi, plain, perfect, interval };
}

function random(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- a free voice: the best path through the consonances ----------
   fixed: the voices already there (arrays of pitches, one per cantus firmus note); fixed[0] is the cantus firmus.
   role: 'low' | 'mid' | 'high'. allowed(k) may narrow the pitches at a note. */
function freeVoice(X, C, fixed, { lo, hi, role, rnd, allowed, extra, prev, held, still, pass, rests }) {
  const cf = fixed[0], n = cf.length;
  if (!n) return [];
  const m = X.midi;
  const cands = [];
  for (let k = 0; k < n; k++) {
    let list = allowed ? allowed(k) : null;
    if (!list) {
      list = [];
      for (let s = lo; s <= hi; s++) { list.push(X.plain(s)); if (deg(s) === 6 && !X.sig(s)) list.push({ s, a: -1, soft: true }); }
    }
    /* where it is allowed, the voice may pause (a rest is consonant with everything), though never at a phrase's ends */
    if (rests && k && k < n - 1 && !C[k].start && !C[k].end) list = [...list, null];
    cands.push(list);
  }
  const vertical = (p, k) => {
    if (!p) return 8;
    let c = p.soft ? 1.2 : 0;
    const lowest = Math.min(m(p), ...fixed.filter(f => f[k]).map(f => m(f[k])));
    fixed.forEach((f, j) => {
      const o = f[k];
      if (!o) return;
      const iv = X.interval(p, o);
      if (iv === 'x' || (iv === '4' && Math.min(m(p), m(o)) === lowest)) {
        /* against a note held over as a suspension (it falls by step after): 7–6, 4–3, 9–8 above, 2–3 below */
        const dd = Math.abs(o.s - p.s), r = dd % 7;
        c += held && held[j] && held[j][k] && (o.s > p.s ? r === 6 || r === 3 || (r === 1 && dd > 7) : r === 1) ? 1 : 1000;
      }
      else if (iv === 'p') c += p.s === o.s ? (j ? 2.5 : 3) : mod(p.s - o.s, 7) === 0 ? .8 : .3;
      if (j && p.s === o.s) c += 1.5;
    });
    const o = cf[k];
    if (role === 'low' && p.s > o.s) c += 4;
    if (role === 'high' && p.s < o.s) c += 4;
    /* a phrase begins and ends on perfect consonances */
    if (C[k].start || C[k].end) {
      if (X.interval(p, o) !== 'p') c += role === 'mid' && X.interval(p, o) === 'i' ? 6 : 60;
      else if ((C[k].end || k === 0) && role === 'low' && mod(o.s - p.s, 7) !== 0) c += 9;
    }
    c += Math.abs(p.s - (lo + hi) / 2) * .08;
    if (extra) c += extra(p, k);
    return c;
  };
  const two = fixed.length === 1; /* two voices only: a perfect consonance may never be reached in similar motion */
  const move = (a, b, k) => {
    if (!a || !b) return 0;
    const ds = b.s - a.s, d = Math.abs(ds), st = Math.abs(m(b) - m(a));
    let c = d === 0 ? (st ? 20 : 1.1) : d === 1 ? 0 : d === 2 ? .5 : d === 3 ? (role === 'low' ? .8 : 1.5) : d === 4 ? (role === 'low' ? .9 : 2) : d === 5 ? (ds > 0 && st === 8 ? 4 : 40) : d === 7 ? 3.5 : 200;
    if (st === 6) c += 200;
    fixed.forEach((f, j) => {
      /* the note just before: in two against one, the second half of the last note */
      const o0 = (prev && prev[j] && prev[j][k]) || f[k - 1], o1 = f[k];
      if (!o0 || !o1) return;
      const od = o1.s - o0.s;
      const i0 = mod(Math.abs(m(a) - m(o0)), 12), i1 = mod(Math.abs(m(b) - m(o1)), 12);
      const perf = i1 === 0 || i1 === 7;
      if (perf && i0 === i1 && ds && od) c += 500;                          /* no consecutive perfect consonances */
      else if (perf && ds * od > 0) c += two ? 500 : d > 1 ? 7 : 3.5;        /* nor a perfect one reached in similar motion
                                                                               (in two voices never: hidden fifths and octaves) */
      else if (ds * od < 0) c -= .35;                                       /* contrary motion is the nobler */
      else if (ds && ds === od) c += .25;                                   /* too long in parallel palls */
    });
    /* the clausula: where the cantus firmus falls by step to the end of a phrase, an upper voice rises to meet it */
    if (C[k].end && cf[k - 1].s === cf[k].s + 1) {
      if (role !== 'low' && ds === 1) c -= role === 'high' ? 8 : 3;
      if (role === 'low' && (ds === 3 || ds === -4)) c -= 4;
    }
    /* in parts of a chant note (still): the voice may hold its note on, and a passing note of another voice may then
       sound against it */
    if (still && still(k)) {
      c += d === 0 && !st ? -1.1 : 1;
      if (d === 0 && !st && pass) {
        const lowest = Math.min(m(b), ...fixed.filter(f => f[k]).map(f => m(f[k])));
        fixed.forEach((f, j) => {
          const o = f[k];
          if (!o || !pass(k, j)) return;
          const iv = X.interval(b, o);
          if (iv === 'x' || (iv === '4' && Math.min(m(b), m(o)) === lowest)) c -= 999;
        });
      }
    }
    return c;
  };
  let cost = cands[0].map(p => vertical(p, 0) + rnd() * 1.3);
  const back = [];
  for (let k = 1; k < n; k++) {
    const next = [], from = [];
    cands[k].forEach((p, j) => {
      let best = Infinity, at = 0;
      cands[k - 1].forEach((q, i) => { const c = cost[i] + move(q, p, k); if (c < best) { best = c; at = i; } });
      next[j] = best + vertical(p, k) + rnd() * 1.3; from[j] = at;
    });
    cost = next; back.push(from);
  }
  let j = cost.indexOf(Math.min(...cost));
  const out = new Array(n);
  for (let k = n - 1; k >= 0; k--) { out[k] = cands[k][j]; if (k) j = back[k - 1][j]; }
  /* the places where no note could keep every rule */
  out.flaws = 0;
  for (let k = 0; k < n; k++) if ((k ? move(out[k - 1], out[k], k) : 0) + vertical(out[k], k) >= 400) out.flaws++;
  return out;
}

/* ---------- the rules of each technique ----------
   C: the cantus firmus notes {s, a, start, end}. Returns voices {role, p: [pitch per note]}, the cantus firmus among them. */
function write(cfg, C, X) {
  const cf = C.map(c => ({ s: c.s, a: c.a }));
  const rnd = random(cfg.seed || 1);
  const mean = Math.round(cf.reduce((t, p) => t + p.s, 0) / Math.max(1, cf.length));
  const edge = k => C[k].start || C[k].end;
  const parOn = (line, d, frame) => C.map((c, k) => {
    const dd = frame != null && edge(k) ? frame : d;
    return [0, 3, 4, 7].includes(Math.abs(dd)) ? X.perfect(line[k], dd) : X.plain(line[k].s + dd);
  });
  const par = (d, frame) => parOn(cf, d, frame);
  const up = cfg.dir !== 'below', sign = up ? 1 : -1;
  const V = (role, p, extra) => ({ role, p, ...extra });
  const CF = role => V(role, cf, { cf: true });
  const R = (role, line) => (line === cf ? CF(role) : V(role, line));
  const meanOf = line => Math.round(line.reduce((t, p) => t + p.s, 0) / Math.max(1, line.length));
  /* the notes of the chord over the bass: its root, third and fifth, anywhere between lo and hi */
  const chordTones = (bass, lo, hi) => k => {
    const b = bass[k], out = [];
    for (let s = lo; s <= hi; s++) {
      const r = mod(s - b.s, 7);
      if (r === 0) out.push({ s, a: b.a });
      else if (r === 2) out.push(X.plain(s));
      else if (r === 4) out.push({ s, a: X.perfect(b, 4).a });
    }
    return out.length ? out : null;
  };
  /* a further voice takes, where it can, the note the chord still lacks (a third, then a fifth) rather than doubling one */
  const complete = fixed => (p, k) => {
    const low = fixed.reduce((a, f) => (X.midi(f[k]) < X.midi(a) ? f[k] : a), fixed[0][k]);
    const have = new Set(fixed.map(f => mod(f[k].s - low.s, 7))), r = mod(p.s - low.s, 7);
    return have.has(r) ? 1.2 : r === 2 ? -1.6 : r === 4 ? -1 : 0;
  };
  /* the fuller settings: a second cantus above the altus, a second altus beneath it */
  const more = (voices, fixed, nv, ranges, chord) => {
    const add = (lo, hi) => { const q = freeVoice(X, C, fixed, { lo, hi, role: 'mid', rnd, allowed: chord ? chord(lo, hi) : null, extra: complete(fixed) }); fixed.push(q); return q; };
    if (nv >= 4) voices.splice(1, 0, V('Altus', add(...ranges.A)));
    if (nv >= 5) { voices[0].role = 'Cantus 1'; voices.splice(1, 0, V('Cantus 2', add(...ranges.C2))); }
    if (nv >= 6) { const a = voices.find(v => v.role === 'Altus'); a.role = 'Altus 1'; voices.splice(voices.indexOf(a) + 1, 0, V('Altus 2', add(...ranges.A2))); }
    return voices;
  };

  switch (cfg.t) {
    case 'par': {
      const iv = cfg.iv, imperfect = iv === 2 || iv === 5 || iv === 9;
      const frame = imperfect && cfg.frame ? sign * (iv === 2 ? 0 : 7) : null;
      return up ? [V('Cantus', par(iv, frame)), CF('Tenor')] : [CF('Cantus'), V(iv > 5 ? 'Bassus' : 'Tenor', par(-iv, frame))];
    }
    case 'gymel':
      return up ? [V('Cantus', par(2, 0)), CF('Tenor')] : [CF('Cantus'), V('Tenor', par(-2, 0))];
    case 'discant':
      return up ? [V('Cantus', freeVoice(X, C, [cf], { lo: mean, hi: mean + 9, role: 'high', rnd })), CF('Tenor')]
        : [CF('Cantus'), V('Tenor', freeVoice(X, C, [cf], { lo: mean - 9, hi: mean, role: 'low', rnd }))];
    case 'syn': /* parallel sixths above, or thirds below; the delay that makes them 7–6 or 2–3 is added with the rhythm */
      return up ? [V('Cantus', par(5, 7), { syncope: true }), CF('Tenor')] : [CF('Cantus'), V('Tenor', par(-2, 0), { syncope: true })];
    case 's56':
      return [V('Cantus', par(5, 7), { fiveSix: C.map((c, k) => X.perfect(cf[k], 4)) }), CF('Tenor')];
    case 'organum': {
      const d = cfg.organ === 4 ? 3 : 4;
      const org = cf.map(p => X.perfect(p, -d));
      if (!cfg.dbl) return [CF('Cantus'), V('Tenor', org)];
      /* composite organum: both voices doubled at the octave */
      return [V('Cantus', org.map(p => X.perfect(p, 7))), CF('Altus'), V('Tenor', org), V('Bassus', cf.map(p => X.perfect(p, -7)))];
    }
    case 'oblique': {
      const org = [];
      let floor = 0;
      C.forEach((c, k) => {
        if (c.start || k === 0) { /* the organal voice does not sink below the C, F or G at or under the final of the phrase */
          let e = k; while (e < C.length - 1 && !C[e].end) e++;
          floor = cf[e].s; while (![0, 3, 4].includes(deg(floor))) floor--;
        }
        let p = edge(k) ? cf[k] : X.plain(Math.min(cf[k].s, Math.max(cf[k].s - 3, floor)));
        if (X.interval(p, cf[k]) === 'x' && p.s < cf[k].s - 1) p = X.plain(p.s + 1);
        org.push(p);
      });
      return [CF('Cantus'), V('Tenor', org)];
    }
    case 'drone': {
      let fin = cf[cf.length - 1].s;
      while (fin > mean - 5) fin -= 7;
      const low = X.plain(fin), voices = [CF('Cantus')];
      if (cfg.fifth) voices.push(V('Tenor', C.map(() => X.perfect(low, 4)), { held: true }));
      voices.push(V(cfg.fifth ? 'Bassus' : 'Tenor', C.map(() => low), { held: true }));
      return voices;
    }
    case 'fauxbourdon':
      return [CF('Cantus'), V('Altus', cf.map(p => X.perfect(p, -3))), V('Tenor', par(-5, -7))];
    case 'faburden':
      return [V('Cantus', cf.map(p => X.perfect(p, 3))), CF('Tenor'), V('Bassus', par(-2, -4))];
    case 't35': {
      /* the model is reckoned from the tenor: the given voice is the tenor, or the cantus (the tenor then a sixth
         beneath it), or the bassus (the tenor then over it a fifth and a third in turn) */
      const lay = layOf(cfg);
      let ten = cf, top = null, bass = null;
      if (lay === 'top') { top = cf; ten = par(-5, -7); }
      if (lay === 'low') {
        bass = cf; ten = new Array(C.length);
        for (let k = C.length - 1, left = 0; k >= 0; k--) {
          if (C[k].end || k === 0) { ten[k] = X.perfect(cf[k], 7); left = 0; continue; }
          ten[k] = left % 2 === 0 ? X.perfect(cf[k], 4) : X.plain(cf[k].s + 2);
          left++;
        }
      }
      if (!top) top = parOn(ten, 5, 7);
      const tm = meanOf(ten);
      if (bass) { /* given */ } else if (cfg.bass === 'free') {
        bass = freeVoice(X, C, [ten, top], { lo: tm - 7, hi: tm, role: 'low', rnd, allowed: k => (edge(k) ? [X.perfect(ten[k], -7), X.perfect(ten[k], -4)] : [X.plain(ten[k].s - 2), X.perfect(ten[k], -4)]) });
      } else {
        /* strictly in turn, counted back from each end so that the fifth falls before the last note */
        bass = new Array(C.length);
        let left = 0;
        for (let k = C.length - 1; k >= 0; k--) {
          if (C[k].end) { bass[k] = X.perfect(ten[k], -7); left = 0; continue; }
          bass[k] = k === 0 ? X.perfect(ten[k], -7) : left % 2 === 0 ? X.perfect(ten[k], -4) : X.plain(ten[k].s - 2);
          left++;
        }
      }
      const vs = [R('Cantus', top), R('Tenor', ten), R('Bassus', bass)];
      /* the voice reckoned by the 3–5 rule keeps it (varietas changes the other voices around it) */
      if (lay === 'low') vs[1].rel = true;
      else if (cfg.bass !== 'free') vs[2].rel = true;
      return more(vs, [ten, top, bass], cfg.nv,
        { A: [tm - 1, tm + 6], C2: [tm + 2, tm + 8], A2: [tm - 2, tm + 4] }, (lo, hi) => chordTones(bass, lo, hi));
    }
    case 't10': {
      /* the given voice in the bass, the cantus a tenth above; or the given voice on top and the bassus a tenth
         beneath it (the lower Dezimensatz). The tenor is reckoned from the bassus either way. */
      const low = layOf(cfg) === 'top' ? par(-9, -7) : cf, top = low === cf ? par(9, 7) : cf;
      /* fifth and sixth in turn, counted back from each end; a third or an octave only where both would be false
         or would bring two fifths in a row (with bass or cantus) */
      const turn = new Array(C.length);
      for (let k = C.length - 1, left = 0; k >= 0; k--) { turn[k] = left % 2; left = edge(k) ? 0 : left + 1; }
      const choices = C.map((c, k) => (edge(k) ? [[X.perfect(low[k], 4), 0], [X.perfect(low[k], 7), 8], [{ ...low[k] }, 9]]
        : [[X.plain(low[k].s + 5), turn[k] ? 3 : 0], [X.plain(low[k].s + 4), turn[k] ? 0 : 3], [X.plain(low[k].s + 2), 8], [X.perfect(low[k], 7), 10]]));
      const false_ = (p, k) => [low[k], top[k]].some((o, j) => { const iv = X.interval(p, o); return iv === 'x' || (iv === '4' && j === 0); }) ? 1000 : 0;
      const consec = (a, b, k) => [low, top].reduce((t, v) => {
        const i0 = mod(Math.abs(X.midi(a) - X.midi(v[k - 1])), 12), i1 = mod(Math.abs(X.midi(b) - X.midi(v[k])), 12);
        return t + ((i1 === 0 || i1 === 7) && i0 === i1 && a.s !== b.s && v[k - 1].s !== v[k].s ? 500 : 0);
      }, 0);
      let cost = choices[0].map(([p, w]) => w + false_(p, 0));
      const back = [];
      for (let k = 1; k < C.length; k++) {
        const from = [];
        cost = choices[k].map(([p, w], j) => {
          let best = Infinity;
          choices[k - 1].forEach(([q], i) => { const c = cost[i] + consec(q, p, k) + Math.abs(p.s - q.s) * .05; if (c < best) { best = c; from[j] = i; } });
          return best + w + false_(p, k);
        });
        back.push(from);
      }
      const mid = new Array(C.length);
      for (let k = C.length - 1, j = cost.indexOf(Math.min(...cost)); k >= 0; k--) { mid[k] = choices[k][j][0]; if (k) j = back[k - 1][j]; }
      return [R('Cantus', top), V('Tenor', mid), R('Bassus', low)];
    }
    case 'falso': {
      /* every chord on its root: the bass lies an octave, a tenth or a twelfth under the tune */
      const bass = freeVoice(X, C, [cf], { lo: mean - 11, hi: mean - 7, role: 'low', rnd, allowed: k => {
        const all = [X.perfect(cf[k], -7), X.plain(cf[k].s - 9), X.perfect(cf[k], -11)].filter(p => X.interval(p, cf[k]) !== 'x' && X.interval(p, X.plain(p.s + 4)) === 'p');
        if (edge(k) || !all.length) return [X.perfect(cf[k], -7)];
        return all;
      } });
      /* the two inner voices fill the chord: the pair that completes it and moves least, without consecutives */
      const alto = [], tenor = [];
      C.forEach((c, k) => {
        const root = bass[k], top = cf[k];
        const tones = [];
        for (let s = root.s; s <= top.s; s++) {
          const m = mod(s - root.s, 7);
          if (m !== 0 && m !== 2 && m !== 4) continue;
          const q = m === 4 ? X.perfect(root, s - root.s > 7 ? 11 : 4) : m === 0 && s === root.s ? { ...root } : m === 0 && s - root.s === 7 ? X.perfect(root, 7) : X.plain(s);
          tones.push(q);
        }
        const wantA = k ? alto[k - 1].s : mean - 2, wantT = k ? tenor[k - 1].s : mean - 4;
        let best = null, low = Infinity;
        tones.forEach(a => tones.forEach(t => {
          if (t.s > a.s) return;
          const set = new Set([top, a, t, root].map(q => mod(q.s - root.s, 7)));
          let cost = (set.has(2) ? 0 : 30) + (set.has(4) ? 0 : 6) + Math.abs(a.s - wantA) + Math.abs(t.s - wantT) + (a.s === t.s ? 3 : 0) + (a.s === top.s ? 2 : 0) + (t.s === root.s ? 1 : 0);
          [[a, t], [a, top], [t, top], [a, root], [t, root]].forEach(([x, y]) => { if (['x'].includes(X.interval(x, y))) cost += 1000; });
          if (k) {
            const now = [top, a, t, root], was = [cf[k - 1], alto[k - 1], tenor[k - 1], bass[k - 1]];
            for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
              if (i === 0 && j === 3) continue;
              const i1 = mod(Math.abs(X.midi(now[i]) - X.midi(now[j])), 12), i0 = mod(Math.abs(X.midi(was[i]) - X.midi(was[j])), 12);
              if ((i1 === 0 || i1 === 7) && i0 === i1 && now[i].s !== was[i].s && now[j].s !== was[j].s) cost += 40;
            }
          }
          if (cost < low) { low = cost; best = [a, t]; }
        }));
        alto.push(best[0]); tenor.push(best[1]);
      });
      return [CF('Cantus'), V('Altus', alto), V('Tenor', tenor), V('Bassus', bass)];
    }
    case 'free': {
      const bass = freeVoice(X, C, [cf], { lo: mean - 9, hi: mean - 1, role: 'low', rnd });
      const top = freeVoice(X, C, [cf, bass], { lo: mean + 1, hi: mean + 9, role: 'high', rnd });
      return more([V('Cantus', top), CF('Tenor'), V('Bassus', bass)], [cf, bass, top], cfg.nv,
        { A: [mean - 2, mean + 6], C2: [mean + 1, mean + 8], A2: [mean - 3, mean + 3] });
    }
    case 'sp2': case 'sp3': case 'sp4': {
      const sp = +cfg.t[2];
      let main = sp === 4 ? fourthSpecies(X, C, cf, up, mean, rnd) : null;
      const flag = main || sp < 4 ? { species: sp } : {};
      if (!main) main = up ? freeVoice(X, C, [cf], { lo: mean, hi: mean + 9, role: 'high', rnd }) : freeVoice(X, C, [cf], { lo: mean - 9, hi: mean, role: 'low', rnd });
      return up ? [V('Cantus', main, flag), CF('Tenor')] : [CF('Cantus'), V('Tenor', main, flag)];
    }
    case 'canon':
      return canon(cfg, C, X, rnd, mean);
  }
  return [CF('Tenor')];
}

/* where the cantus firmus is brought, by whole octaves, so that every voice lies where a singer can reach it */
function target(cfg) {
  const up = cfg.dir !== 'below';
  return { par: up ? 26 : 30, gymel: up ? 26 : 29, discant: up ? 26 : 30, syn: up ? 26 : 30, s56: 26, organum: cfg.dbl ? 27 : 30, oblique: 29, drone: 29,
    fauxbourdon: 31, faburden: 28, t35: (cfg.nv >= 5 ? -1 : 0) + { top: 31, mid: 26, low: 21 }[layOf(cfg)], t10: layOf(cfg) === 'top' ? 31 : 22, falso: 31, free: cfg.nv >= 5 ? 25 : 26,
    sp2: up ? 26 : 30, sp3: up ? 26 : 30, sp4: up ? 26 : 30, canon: Math.round(27 - canonBlock(cfg).lift / 2) }[cfg.t] || 28;
}

/* Two voices: no fifth, octave or unison reached in similar motion (hidden fifths and octaves, verdeckte Quinten
   und Oktaven), nor two perfect consonances of one kind in a row. This holds in two-voice counterpoint in every
   century. A voice made by rule (parallel thirds or sixths closing on a perfect consonance) can fall into one at
   a phrase's end or beginning: the note is then moved to the perfect consonance reached in contrary or oblique
   motion, or, where none can be, to a consonance reached that way. */
const perfOf = (X, p, o) => { const i = mod(Math.abs(X.midi(p) - X.midi(o)), 12); return i === 0 || i === 7 ? i : -1; };
/* a perfect consonance reached in similar motion, or the same one twice in a row (by sounding pitch: B to B flat is a move too) */
function wrongMove(X, a, b, o0, o1) {
  const ds = X.midi(b) - X.midi(a), od = X.midi(o1) - X.midi(o0), i1 = perfOf(X, b, o1);
  if (i1 < 0 || !ds || !od) return false;
  return ds * od > 0 || perfOf(X, a, o0) === i1;
}
/* a leap no singer of the time would take: a chromatic semitone, a tritone, a seventh, beyond the octave, a sixth but the minor one upwards */
function badLeap(X, a, b) {
  const d = Math.abs(b.s - a.s), st = Math.abs(X.midi(b) - X.midi(a));
  return (d === 0 && st > 0) || st === 6 || d === 6 || d > 7 || (d === 5 && !(b.s > a.s && st === 8));
}
function noHidden(v, cf, X, C) {
  const n = cf.length;
  const side = Math.sign(v.p.reduce((t, p, k) => t + p.s - cf[k].s, 0)) || 1;
  const wrong = (a, b, o0, o1) => wrongMove(X, a, b, o0, o1), leap = (a, b) => badLeap(X, a, b);
  let fine = true;
  for (let k = 1; k < n && fine; k++) if (wrong(v.p[k - 1], v.p[k], cf[k - 1], cf[k])) fine = false;
  if (fine) return;
  /* the notes as made cost nothing; another perfect consonance costs a little, an imperfect one more
     (most at the ends of a phrase, which want a perfect one); then the cheapest path without a hidden or parallel perfect */
  const cands = cf.map((o, k) => {
    const edge = C[k].start || C[k].end, list = [[v.p[k], 0]];
    [0, 4, 7, 11].forEach((d, i) => list.push([X.perfect(o, side * d), (edge ? 2 : 6) + i * .3]));
    [2, 5, 9].forEach((d, i) => list.push([X.plain(o.s + side * d), (edge ? 25 : 5) + i * .3]));
    return list.filter(([q]) => { const iv = X.interval(q, o); return iv === 'p' || iv === 'i'; });
  });
  let cost = cands[0].map(([, c]) => c);
  const back = [];
  for (let k = 1; k < n; k++) {
    const from = [];
    cost = cands[k].map(([q, c], j) => {
      let best = Infinity;
      cands[k - 1].forEach(([a], i) => {
        const t = cost[i] + (wrong(a, q, cf[k - 1], cf[k]) ? 1e4 : 0) + (leap(a, q) ? 1e3 : 0) + Math.abs(q.s - a.s) * .1;
        if (t < best) { best = t; from[j] = i; }
      });
      return best + c;
    });
    back.push(from);
  }
  for (let k = n - 1, j = cost.indexOf(Math.min(...cost)); k >= 0; k--) { v.p[k] = cands[k][j][0]; if (k) j = back[k - 1][j]; }
}

/* ---------- varietas ----------
   Where the cantus firmus repeats its note, the other voices do not repeat their chord: each new note of the chant gets
   a new constellation of the added voices (another consonance, another position, a voice exchange), different from the
   one just before it and, where possible, from the one before that. The ends of phrases keep their perfect
   consonances; no dissonance, no fourth against the lowest voice, no consecutive fifths or octaves (in two voices no
   hidden ones either), no false leap; the voices keep their order and their ranges. */
const VARIETAS_SKIP = new Set(['organum', 'oblique', 'drone', 'syn', 's56', 'sp2', 'sp3', 'sp4', 'canon', 'falso']);
function varietas(voices, C, X) {
  const cfv = voices.find(v => v.cf);
  if (!cfv || voices.some(v => v.held || v.syncope || v.fiveSix || v.species)) return;
  const cf = cfv.p, n = cf.length, m = X.midi;
  const add = voices.filter(v => !v.cf);
  if (!add.length) return;
  const same = (x, y) => !!(x && y && x.s === y.s && m(x) === m(y));
  const range = add.map(v => { const s = v.p.filter(Boolean).map(p => p.s); return [Math.min(...s) - 1, Math.max(...s) + 1]; });
  const all = k => voices.map(v => v.p[k]);
  const two = voices.length === 2;
  const consec = (a0, a1, b0, b1) => {
    if (!a0 || !a1 || !b0 || !b1) return false;
    const i0 = mod(Math.abs(m(a0) - m(b0)), 12), i1 = mod(Math.abs(m(a1) - m(b1)), 12), perf = i1 === 0 || i1 === 7;
    const da = m(a1) - m(a0), db = m(b1) - m(b0);
    if (perf && i0 === i1 && da && db) return true;
    return two && perf && da * db > 0;
  };
  for (let k = 1; k < n - 1; k++) {
    if (!same(cf[k], cf[k - 1]) || C[k].end || C[k].start) continue;
    const was = all(k - 1), now = all(k), twoBack = k > 1 && same(cf[k - 2], cf[k]) ? all(k - 2) : null;
    /* a voice that stays where it was while the chant repeats its note is a voice to move */
    if (!add.some(v => same(v.p[k], v.p[k - 1])) && !(twoBack && add.every(v => same(v.p[k], v.p[k - 2])))) continue;
    /* the order of the voices at this note, top to bottom, is kept */
    const order = voices.map((v, i) => i).sort((a, b) => m(now[b]) - m(now[a]));
    const cands = add.map((v, i) => {
      const cur = v.p[k], out = [];
      if (v.rel) return [cur]; /* the voice the model builds by rule (the bassus strictly in thirds and fifths) keeps its course */
      for (let s = Math.max(range[i][0], cur.s - 5); s <= Math.min(range[i][1], cur.s + 5); s++) {
        const list = [X.plain(s)];
        if (deg(s) === 6 && !X.sig(s)) list.push({ s, a: -1, soft: true });
        /* fifths and octaves to the chant are kept true */
        const d = s - cf[k].s, r = mod(Math.abs(d), 7);
        if (r === 0 || r === 4 || r === 3) list.splice(0, list.length, X.perfect(cf[k], d));
        list.forEach(p => { const iv = X.interval(p, cf[k]); if (iv === 'p' || iv === 'i' || iv === '4') out.push(p); });
      }
      return out;
    });
    let best = null, low = Infinity;
    const P = now.slice(), ai = add.map(v => voices.indexOf(v));
    const score = () => {
      /* the order of the voices */
      for (let j = 1; j < order.length; j++) if (m(P[order[j - 1]]) < m(P[order[j]])) return Infinity;
      if (add.every((v, i) => same(P[ai[i]], was[ai[i]]))) return Infinity;
      const lowest = Math.min(...P.map(m));
      for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) {
        const iv = X.interval(P[a], P[b]);
        if (iv === 'x' || (iv === '4' && Math.min(m(P[a]), m(P[b])) === lowest)) return Infinity;
      }
      let c = 0;
      for (let i = 0; i < add.length; i++) {
        const j = ai[i], p = P[j], a = was[j], b = voices[j].p[k + 1];
        if (badLeap(X, a, p) || (b && badLeap(X, p, b))) return Infinity;
        const d0 = Math.abs(p.s - a.s), d1 = b ? Math.abs(b.s - p.s) : 0;
        const lp = d => (d <= 1 ? d * .2 : d === 2 ? .6 : d * .9);
        c += lp(d0) + lp(d1) + (p.soft ? 1 : 0);
        if (p.s === now[j].s) c += .4;
        if (same(p, a)) c += 1.2;
        if (p.s === cf[k].s) c += 1.5; /* a unison with the chant in the middle of a phrase is empty */

        for (let o = 0; o < P.length; o++) {
          if (o === j) continue;
          if (consec(a, p, was[o], P[o]) || (b && consec(p, b, P[o], voices[o].p[k + 1]))) return Infinity;
        }
      }
      if (twoBack && add.every((v, i) => same(P[ai[i]], twoBack[ai[i]]))) c += 3;
      /* in three or more voices the chord keeps its third */
      if (P.length > 2) { const bass = P.reduce((x, y) => (m(y) < m(x) ? y : x)); if (!P.some(p => mod(p.s - bass.s, 7) === 2)) c += 2.5; }
      return c;
    };
    const go = i => {
      if (i === add.length) { const c = score(); if (c < low) { low = c; best = P.slice(); } return; }
      for (const p of cands[i]) { P[ai[i]] = p; go(i + 1); }
      P[ai[i]] = now[ai[i]];
    };
    go(0);
    if (best) add.forEach((v, i) => { v.p[k] = best[ai[i]]; });
  }
}

/* the cadential sharp: a voice rising by a half step's place into D, G or A, where it clashes with nothing */
function ficta(voices, C, X) {
  voices.forEach(v => {
    if (v.cf || v.held || v.species === 4) return;
    C.forEach((c, k) => {
      if (!c.end || !k) return;
      const a = v.p[k - 1], b = v.p[k];
      if (!a || !b || b.s - a.s !== 1 || a.a !== 0 || b.a !== 0 || ![1, 4, 5].includes(deg(b.s))) return;
      const raised = { s: a.s, a: 1 };
      const clash = voices.some(o => o !== v && o.p[k - 1] && [1, 6, 11].includes(mod(Math.abs(X.midi(raised) - X.midi(o.p[k - 1])), 12)));
      if (!clash) {
        v.p[k - 1] = raised;
        const f = v.fig && v.fig[k - 1];
        if (f) { if (f[0][0]) f[0] = [raised, f[0][1]]; f.forEach((e, j) => { if (j && e[0] && e[0].s === a.s) f[j] = [raised, e[1]]; }); }
      }
    });
  });
}

/* ---------- fourth species: the voice syncopated against the cantus firmus ----------
   Each note enters on the second half of a cantus firmus note and is held over the next one. Held over, it is either
   consonant, or a dissonance that falls by step to a consonance: 7–6 and 4–3 (or 9–8) above, 2–3 below. The last but
   one note is the resolution (a sixth above, a third below), the last an octave or unison. Returns null where the
   cantus firmus cannot be halved. */
function fourthSpecies(X, C, cf, up, mean, rnd) {
  const n = cf.length;
  if (n < 3 || C.slice(0, n - 1).some(c => !c.split)) return null;
  const m = X.midi, lo = up ? mean + 1 : mean - 9, hi = up ? mean + 9 : mean - 1;
  const list = [];
  for (let s = lo; s <= hi; s++) { list.push(X.plain(s)); if (deg(s) === 6 && !X.sig(s)) list.push({ s, a: -1, soft: true }); }
  const iv = (p, o) => X.interval(p, o);
  /* how a note fares held against cf[k]: 0 consonant, 1 a suspension that may resolve, -1 a dissonance that may not */
  const held = (p, k) => {
    const i = iv(p, cf[k]);
    if (i === 'p' || i === 'i') return 0;
    const d = mod(Math.abs(p.s - cf[k].s), 7);
    if (p.s > cf[k].s) return d === 6 || d === 3 || (d === 1 && p.s - cf[k].s > 7) ? 1 : -1;
    return d === 1 ? 1 : -1;
  };
  const arsis = (p, k) => {
    const i = iv(p, cf[k]);
    let c = i === 'x' || i === '4' ? 1000 : i === 'p' ? (p.s === cf[k].s ? 2.5 : .7) : 0;
    if (up ? p.s < cf[k].s : p.s > cf[k].s) c += 3;
    if (k === 0 && i !== 'p') c += 6;
    if (k === n - 2 && i === 'p') c += 3;
    return c + (p.soft ? 1.2 : 0) + Math.abs(p.s - (lo + hi) / 2) * .06 + rnd() * .8;
  };
  const step = (q, p, k) => {
    const h = held(q, k);
    if (h < 0) return 1000;
    const ds = p.s - q.s, d = Math.abs(ds), st = Math.abs(m(p) - m(q));
    if (h === 1) return ds === -1 ? -2.2 : 1000;
    if (st === 6) return 1000;
    let c = d === 0 ? 3 : d === 1 ? (ds < 0 ? .3 : .6) : d === 2 ? 1 : d === 3 ? 1.5 : d === 4 ? 2 : d === 5 ? (ds > 0 && st === 8 ? 3 : 1000) : d === 7 ? 3 : 1000;
    const i0 = mod(Math.abs(m(q) - m(cf[k - 1])), 12), i1 = mod(Math.abs(m(p) - m(cf[k])), 12);
    if ((i1 === 0 || i1 === 7) && i0 === i1) c += 60;
    return c;
  };
  let cost = list.map(p => arsis(p, 0));
  const back = [];
  for (let k = 1; k <= n - 2; k++) {
    const from = [];
    cost = list.map((p, j) => {
      let best = Infinity;
      list.forEach((q, i) => { const c = cost[i] + step(q, p, k); if (c < best) { best = c; from[j] = i; } });
      return best + arsis(p, k);
    });
    back.push(from);
  }
  /* the end: the resolution moves by step to the octave or unison */
  const last = cf[n - 1], finals = [X.perfect(last, 7), { ...last }, X.perfect(last, -7)].filter(f => (up ? f.s >= last.s : f.s <= last.s));
  let best = Infinity, at = 0, fin = finals[0];
  list.forEach((p, j) => finals.forEach(f => { const c = cost[j] + (Math.abs(f.s - p.s) === 1 ? 0 : 25); if (c < best) { best = c; at = j; fin = f; } }));
  const out = new Array(n);
  out[n - 1] = fin;
  for (let k = n - 2; k >= 0; k--) { out[k] = list[at]; if (k) at = back[k - 1][at]; }
  return out;
}

/* ---------- canon on the cantus firmus ----------
   Two to four voices sing one melody (the dux), each entering cd notes after the one before, at its interval:
   the comes at the chosen interval, the third voice at the octave, the fourth at the octave of the comes (for a canon
   at the unison all at the unison, at the octave the octave and the unison in turn). Every note of the dux is chosen
   with all the voices in view, consonant with the cantus firmus and with one another, without consecutive fifths or
   octaves between any two of them, and closing the phrases of the cantus firmus on perfect consonances. At the end the
   followers take a free cadence; where no good one is to be had, the cantus firmus holds its last note while the
   followers sing the canon to its end (a coda). */
export const canonOffsets = (ci, cv, fol) => Array.from({ length: cv }, (_, i) => (fol === 'below' ? -1 : 1) * (ci === 0 ? 0 : ci === 7 ? (i % 2) * 7 : (i % 2) * ci + Math.floor(i / 2) * 7));
function canonBlock(cfg) {
  const o = canonOffsets(cfg.ci, cfg.cv, cfg.fol), spread = Math.max(...o) - Math.min(...o);
  const b = spread / 2 + (cfg.cv > 2 ? 3.5 : 4.5);
  return { o, lift: cfg.pos === 'below' ? -b : cfg.pos === 'around' ? 0 : b };
}
/* a pitch moved o steps along the scale; fourths, fifths and octaves are kept true (mi contra fa mended) */
function trans(X, p, o) {
  if (!o) return { s: p.s, a: p.a };
  const r = mod(Math.abs(o), 7), oct = Math.floor(Math.abs(o) / 7), sg = Math.sign(o);
  if (r === 0) return { s: p.s + o, a: p.a };
  if (r === 3 || r === 4) {
    const s = p.s + o, want = X.midi(p) + sg * ((r === 3 ? 5 : 7) + 12 * oct), a = want - X.midi({ s, a: 0 });
    return Math.abs(a) <= 1 ? { s, a } : X.plain(s);
  }
  return X.plain(p.s + o);
}
function canon(cfg0, C, X, rnd, mean) {
  const cfg = { ...cfg0, cv: 2 }; /* a strict canon in more than two voices over a given melody clashes too often: further voices are free */
  const cf = C.map(c => ({ s: c.s, a: c.a })), n = cf.length, m = X.midi;
  const { o: off, lift } = canonBlock(cfg);
  const V = off.length, d = Math.max(1, Math.min(4, cfg.cd || 1)), lag = off.map((_, i) => i * d);
  /* the rhythm: note against note, or 2, 3 or 4 notes against each note of the cantus firmus (an imperfect brevis in two
     semibreves, a perfect brevis in three, a brevis in four minims); the notes after the first may pass */
  const want = [2, 3, 4].includes(cfg.cr) ? cfg.cr : 1;
  const fits = c => (want === 2 ? c.split : want === 3 ? c.p3 : want === 4 ? c.q4 : true);
  const per = want > 1 && n > 1 && C.slice(0, n - 1).every(fits) ? want : 1;
  /* the delay: whole chant notes, or one or more of these parts (a canon at the minim, at the semibreve) */
  const sub = cfg.cp > 0 && cfg.cp < per ? cfg.cp : 0;
  const lagS = sub ? off.map((_, i) => i * sub) : lag.map(l => l * per), lastS = lagS[V - 1], S = per * (n - 1) + 1;
  const last = Math.ceil(lastS / per); /* the chant notes of a coda */
  const Lc = Math.round(mean + lift - (Math.max(...off) + Math.min(...off)) / 2), R = 4;
  const cands = [];
  for (let s = Lc - R; s <= Lc + R; s++) { cands.push(X.plain(s)); if (deg(s) === 6 && !X.sig(s)) cands.push({ s, a: -1, soft: true }); }
  /* a rest is the last choice: the canon may pause where a note would break a rule, and the comes pauses there too */
  const REST = cands.length;
  const T = off.map(o => [...cands.map(p => trans(X, p, o)), null]);
  const W = per === 1 ? 300 : per === 2 ? 150 : 110;
  const melo = (a, b, hold) => {
    const ds = b.s - a.s, d1 = Math.abs(ds), st = Math.abs(m(b) - m(a));
    if (!d1) return st ? 20 : hold ? (per > 2 ? .5 : 0) : per > 1 ? .7 : 1.1;
    if (st === 6) return 200;
    return d1 === 1 ? 0 : d1 === 2 ? .5 : d1 === 3 ? 1.2 : d1 === 4 ? 1.4 : d1 === 5 ? (ds > 0 && st === 8 ? 4 : 40) : d1 === 7 ? 3.5 : 200;
  };
  const bad = (x, y, low) => { const iv = X.interval(x, y); return iv === 'x' || (iv === '4' && Math.min(m(x), m(y)) === low); };
  const run = coda => {
    const N = n + (coda ? last : 0), Sx = per * (N - 1) + 1;
    const kOf = u => (u >= per * (N - 1) ? N - 1 : Math.floor(u / per));
    const strong = u => u % per === 0 || u === Sx - 1;
    const cfAt = u => cf[Math.min(kOf(u), n - 1)];
    const edge = u => strong(u) && (kOf(u) >= N - 1 || (kOf(u) < n && (C[kOf(u)].start || C[kOf(u)].end)));
    /* the cost of slot u: P the notes there (the cantus firmus first), Q those before, R those two before.
       A voice is struck at u, or holds its note on from u-1 (in two against one a repeated note is tied).
       A dissonance between two struck notes is never allowed. On the weak half a struck note may pass against a held one
       (reached and left by step); on the beat a held note may be a suspension against the struck ones (it must then
       fall by step to a consonance). */
    const same = (x, y) => !!(x && y && x.s === y.s && x.a === y.a);
    const heldAt = (a, u, P, Q) => (a === 0 ? !(strong(u) && kOf(u) < n) && u > 0 : !!Q && same(P[a], Q[a]) && (per > 1 || kOf(u) >= n));
    const cost = (u, P, Q, R) => {
      let c = 0;
      const k = kOf(u), live = P.filter(Boolean), low = Math.min(...live.map(m)), sg = strong(u);
      for (let a = 0; a < P.length; a++) {
        const x = P[a];
        if (!x) continue;
        if (a && Q && Q[a]) c += melo(Q[a], x, k >= n || (per > 1 && !sg));
        if (x.soft) c += .8;
        /* in many parts to the note, a line that swings back and forth (a b a b) is a trill, not a melody */
        if (a && per > 2 && R && R[a] && Q && Q[a] && x.s === R[a].s && x.s !== Q[a].s) {
          c += 2.5;
          /* above one held note the voice never swings back to a fourth or a dissonance it has just left (4–3–4):
             the music of the time knows no such figure */
          if (kOf(u - 2) === k) { const iv = X.interval(x, P[0]); if (iv === '4' || iv === 'x') c += 1000; }
        }
        for (let b = a + 1; b < P.length; b++) {
          const y = P[b];
          if (!y) continue;
          if (bad(x, y, low)) {
            const ha = heldAt(a, u, P, Q), hb = heldAt(b, u, P, Q);
            if (ha === hb) c += 1000;
            else if (sg) { /* on the beat only a held added voice: a suspension, 7–6, 4–3 or 9–8 above, 2–3 below */
              const [h, o] = ha ? [x, y] : [y, x], up = h.s > o.s, dd = Math.abs(h.s - o.s), r = dd % 7;
              c += (ha ? a : b) && (up ? r === 6 || r === 3 || (r === 1 && dd > 7) : r === 1) ? 1 : 1000;
            }
            else c += 3;
          } else if (X.interval(x, y) === 'p' && x.s === y.s && u && k < n) c += a ? 2.5 : 1;
          /* (across a rest, the note sung before it counts) */
          const qa = Q && (Q[a] || (R && R[a])), qb = Q && (Q[b] || (R && R[b]));
          if (qa && qb) {
            const dx = x.s - qa.s, dy = y.s - qb.s;
            const i0 = mod(Math.abs(m(qa) - m(qb)), 12), i1 = mod(Math.abs(m(x) - m(y)), 12), perf = i1 === 0 || i1 === 7;
            if (perf && i0 === i1 && dx && dy) c += 500;
            else if (perf && dx * dy > 0) c += Math.abs(dx) > 1 && Math.abs(dy) > 1 ? 5 : 2;
            else if (dx * dy < 0) c -= .3;
          }
          /* fifths or octaves from beat to beat, with only a passing note between */
          if (per === 2 && sg && R && R[a] && R[b] && Q && Q[a] && Q[b]) {
            const i0 = mod(Math.abs(m(R[a]) - m(R[b])), 12), i1 = mod(Math.abs(m(x) - m(y)), 12);
            if ((i1 === 0 || i1 === 7) && i0 === i1 && x.s !== R[a].s && y.s !== R[b].s) c += 30;
          }
        }
        if (a) {
          const iv = X.interval(x, P[0]);
          if (edge(u)) { if (iv !== 'p') c += m(x) === low || m(P[0]) === low ? 14 : 3; }
          else if (iv === 'p' && sg) c += .3;
          /* the clausula: a voice meets the cantus firmus by step in contrary motion, at the octave or unison */
          if (sg && k && k < n && C[k].end && Q && Q[a]) {
            const dcf = cf[k].s - cf[k - 1].s, dx = x.s - Q[a].s;
            if (Math.abs(dx) === 1 && Math.abs(dcf) === 1 && dx * dcf < 0 && mod(x.s - cf[k].s, 7) === 0) c -= 6;
          }
        }
      }
      /* the slot before, now that what follows it is known */
      if (u >= 1 && Q) {
        const lowQ = Math.min(...Q.filter(Boolean).map(m)), sq = strong(u - 1);
        for (let a = 1; a < Q.length; a++) {
          if (!Q[a]) continue;
          if (!Q.some((y, b) => b !== a && y && bad(Q[a], y, lowQ))) continue;
          if (!P[a]) { if (coda || u !== S - 1) c += 1000; continue; } /* a dissonance is not left into a rest */
          const h = heldAt(a, u - 1, Q, R);
          if (sq && h) { if (P[a].s !== Q[a].s - 1) c += 1000; else c -= .5; } /* the suspension falls by step */
          else if (!sq && !h && (!R || !R[a] || Math.abs(Q[a].s - R[a].s) !== 1 || Math.abs(P[a].s - Q[a].s) !== 1)) c += 1000; /* the passing note */
        }
      }
      return c;
    };
    const keep = Math.max(lastS, 2 * per) + 2; /* the notes a state remembers */
    let beam = [{ tail: [], c: 0, up: null, ci: -1 }];
    const B = cands.length + 2;
    for (let j = 0; j < S; j++) {
      const kids = new Map();
      for (const st of beam) {
        /* what this state has already fixed: the notes before, the followers now, and what lies ahead */
        const tl = st.tail, A = t => tl[tl.length - 1 - (j - 1 - t)];
        const slot = u => (u < 0 ? null : [cfAt(u), ...off.map((_, i) => { const t = u - lagS[i]; if (t < 0 || (!coda && i && u === S - 1)) return null; return T[i][A(Math.min(t, S - 1))]; })]);
        const Q = slot(j - 1), R = slot(j - 2);
        const P = [cfAt(j), null, ...off.slice(1).map((_, i0) => { const i = i0 + 1, t = j - lagS[i]; if (t < 0 || (!coda && j === S - 1)) return null; return T[i][A(t)]; })];
        const ahead = [];
        for (let i = 1; i < V; i++) {
          const u = j + lagS[i];
          if (u >= (coda ? Sx : S - 1)) continue;
          const here = [[cfAt(u), u ? cfAt(u - 1) : null]];
          for (let l = 1; l < V; l++) if (l !== i && lagS[l] >= lagS[i]) {
            const t = u - lagS[l], t0 = t - 1;
            here.push([t < 0 ? null : (t === j ? 'new' : T[l][A(t)]), t0 < 0 ? null : T[l][A(t0)]]);
          }
          ahead.push([i, u, j ? T[i][A(j - 1)] : null, here]);
        }
        for (let ci = 0; ci <= REST; ci++) {
          if (ci === REST && (j === 0 || j === S - 1)) continue; /* the dux begins and ends with a note */
          P[1] = T[0][ci];
          let c = st.c + cost(j, P, Q, R) + rnd() * 1.2;
          /* varietas: on a new note of the chant the canon does not sing the chord it sang on the note before (nor the
             one before that), above all where the chant repeats its note */
          if (strong(j) && j >= per && ci !== REST) {
            const sameAll = (Pp, D) => { let any = false; for (let a = 1; a < P.length; a++) { const x = a === 1 ? D : P[a], y = Pp[a]; if (!x && !y) continue; if (!x || !y || x.s !== y.s || x.a !== y.a) return false; any = true; } return any; };
            const Pp = slot(j - per), rep = same(cfAt(j), cfAt(j - per));
            if (Pp && sameAll(Pp, T[0][ci])) c += rep ? 9 : 2.5;
            if (j >= 2 * per) { const P2 = slot(j - 2 * per); if (P2 && rep && same(cfAt(j), cfAt(j - 2 * per)) && sameAll(P2, T[0][ci])) c += 4; }
          }
          if (ci === REST) c += edge(j) ? 20 : strong(j) ? 9 : 7;
          /* looking ahead: what this note will make when a follower sings it, against the cantus firmus and against
             every voice whose note at that moment is already decided (those that entered later) */
          for (const [i, u, h, here] of ahead) {
            const f = T[i][ci];
            if (!f) continue;
            for (const [g1, g0] of here) {
              const g = g1 === 'new' ? T[0][ci] : g1;
              if (!g) continue;
              const iv = X.interval(f, g);
              if (iv === 'x') c += !strong(u) ? 2 : per > 1 && h && f.s === h.s && f.a === h.a ? 15 : 1000;
              else if (iv === '4' && m(g) < m(f) && strong(u)) c += 40;
              if (h && g0) {
                const dx = f.s - h.s, dy = g.s - g0.s; /* (no consecutive fifths across a rest are counted) */
                const i0 = mod(Math.abs(m(h) - m(g0)), 12), i1 = mod(Math.abs(m(f) - m(g)), 12);
                if ((i1 === 0 || i1 === 7) && i0 === i1 && dx && dy) c += 500;
              }
            }
          }
          const tail = tl.length > keep ? tl.slice(1) : tl.slice();
          tail.push(ci);
          if (j === S - 1 && coda) {
            const Af = t => tail[tail.length - 1 - (j - t)];
            const sl = u => (u < 0 ? null : [cfAt(u), ...off.map((_, i) => { const t = u - lagS[i]; return t < 0 ? null : T[i][Af(Math.min(t, S - 1))]; })]);
            for (let u = S; u < Sx; u++) c += cost(u, sl(u), sl(u - 1), sl(u - 2));
          }
          let key = 0;
          for (let q = Math.max(0, tail.length - lastS - 2); q < tail.length; q++) key = key * B + tail[q] + 1;
          const old = kids.get(key);
          if (!old || old.c > c) kids.set(key, { tail, c, up: st, ci });
        }
      }
      beam = [...kids.values()].sort((a, b) => a.c - b.c).slice(0, W);
    }
    const recon = st => { const A = []; for (let x = st; x && x.ci >= 0; x = x.up) A.unshift(x.ci); return A; };
    const full = (A, u) => (u < 0 ? null : [cfAt(u), ...off.map((_, i) => { const t = u - lagS[i]; return t < 0 ? null : T[i][A[Math.min(t, S - 1)]]; })]);
    const shape = { N, Sx, per, kOf, strong };
    /* how many places the best canon could not keep every rule (shown, so that another interval or delay can be tried) */
    const flaws = A => { let b = 0; for (let u = 0; u < (coda ? Sx : S - 1); u++) if (cost(u, full(A, u), full(A, u - 1), full(A, u - 2)) >= 400) b++; return b; };
    if (coda) { const A = recon(beam[0]); return { A, fin: null, c: beam[0].c, end: 0, flaws: flaws(A), ...shape }; }
    /* the followers' last notes: the canonic one where it makes a good close, otherwise the nearest that does */
    let res = null;
    beam.slice(0, 30).forEach(st => {
      const A = recon(st), Q = full(A, S - 2), Rr = full(A, S - 3);
      const opts = off.map((_, i) => {
        if (!i) return [[T[0][A[S - 1]], 0]];
        const t = S - 1 - lagS[i];
        if (t < 0) return [[null, 0]];
        const c0 = T[i][A[t]] || T[i][A[S - 1]], l = [[c0, 0]];
        for (let s = c0.s - 3; s <= c0.s + 3; s++) if (s !== c0.s) l.push([X.plain(s), 1.5 + Math.abs(s - c0.s) * .2]);
        return l;
      });
      let best = Infinity, fin = null;
      const P = [cf[n - 1]];
      const go = (i, b) => {
        if (i === V) { const c = cost(S - 1, P, Q, Rr) + b; if (c < best) { best = c; fin = P.slice(1); } return; }
        for (const [p, x] of opts[i]) { P[i + 1] = p; go(i + 1, b + x); }
      };
      go(0, 0);
      if (!res || st.c + best < res.c) res = { A, fin, c: st.c + best, end: best, ...shape };
    });
    res.flaws = flaws(res.A) + (res.end >= 400 ? 1 : 0);
    return res;
  };
  let res = run(false);
  if (cfg.end === 'coda' || (cfg.end !== 'free' && res.end >= 30 && V > 1)) res = run(true);
  /* each canonic voice: its note on the beat of every chant note (p) and, where it moves within the note, the parts as
     [pitch or null for a rest, length in quarters of the chant note] (fig); a note sung on over parts is one note */
  const out = off.map((_, i) => {
    const at = u => { const t = u - lagS[i]; return t < 0 ? null : T[i][res.A[Math.min(t, S - 1)]]; };
    const p = [], fig = [], same = (x, y) => (!x && !y) || (x && y && x.s === y.s && x.a === y.a);
    for (let k = 0; k < res.N; k++) {
      const u = k === res.N - 1 ? res.Sx - 1 : k * res.per;
      p.push(at(u));
      if (res.per > 1 && k < res.N - 1) {
        const runs = [];
        for (let j = 0; j < res.per; j++) { const x = at(u + j), r = runs[runs.length - 1]; if (r && same(r[0], x)) r[1]++; else runs.push([x, 1]); }
        if (runs.length > 1 || !runs[0][0]) fig[k] = runs.map(([x, r]) => [x, r * 4 / res.per]);
      }
    }
    if (res.fin && res.fin[i]) p[n - 1] = res.fin[i];
    return { role: '', p, lag: lagS[i] / res.per, lagS: lagS[i], per: res.per, canon: i, fig: res.per > 1 ? fig : undefined, tied: res.per > 1 };
  });
  /* free voices beside the canon: whole notes, consonant with every voice on the beat; against the second half of a
     canonic note they hold, so that note may pass against them only by step */
  const N = res.N, fx = Math.max(0, Math.min(2, cfg.fx | 0));
  const avg = v => { const q = v.p.filter(Boolean); return q.reduce((a, x) => a + m(x), 0) / q.length; };
  const avgS = v => { const q = v.p.filter(Boolean); return q.reduce((a, x) => a + x.s, 0) / q.length; };
  const frees = [];
  if (fx) {
    const cfx = Array.from({ length: N }, (_, k) => cf[Math.min(k, n - 1)]);
    const Cx = Array.from({ length: N }, (_, k) => (k < n ? C[k] : { start: false, end: k === N - 1 }));
    /* the last note a canonic voice sings within chant note k */
    const lastIn = (v, k) => { const f = v.fig && v.fig[k]; if (!f) return v.p[k]; for (let j = f.length - 1; j >= 0; j--) if (f[j][0]) return f[j][0]; return null; };
    const before = out.map(v => Array.from({ length: N }, (_, k) => (k ? lastIn(v, k - 1) : null)));
    /* a canonic note struck after the beat, against the held free note: consonant, or passing by step */
    const passing = (p, k) => {
      let c = 0;
      out.forEach((v, i) => {
        const f = v.fig && v.fig[k];
        if (!f || !p) return;
        f.forEach(([w], j) => {
          if (!j || !w) return;
          const iv = X.interval(w, p), low = Math.min(m(w), m(p), m(cfx[k]));
          if (iv === 'x' || (iv === '4' && Math.min(m(w), m(p)) === low)) {
            const pr = f[j - 1][0], nx = j < f.length - 1 ? f[j + 1][0] : v.p[k + 1];
            c += pr && nx && Math.abs(w.s - pr.s) === 1 && Math.abs(nx.s - w.s) === 1 ? 1 : 1000;
          }
        });
        void i;
      });
      return c;
    };
    const cfMean = avgS({ p: cfx }), sMeans = out.map(avgS), lowAll = Math.min(cfMean, ...sMeans), highAll = Math.max(cfMean, ...sMeans);
    const add = (lo, hi, role) => {
      const fixed = [cfx, ...out.map(v => v.p), ...frees.map(v => v.p)];
      const prev = [null, ...before, ...frees.map(() => null)];
      const held = [null, ...out.map((v, i) => v.p.map((q, k) => !!(v.tied && q && k && before[i][k] && before[i][k].s === q.s && before[i][k].a === q.a && v.fig && v.fig[k] && v.fig[k][1] && v.fig[k][1][0] && v.fig[k][1][0].s === q.s - 1))), ...frees.map(() => null)];
      const p = freeVoice(X, Cx, fixed, { lo: Math.round(lo), hi: Math.round(hi), role, rnd, prev, held, extra: passing, rests: true });
      frees.push({ role: '', p, free: true });
      res.flaws += p.flaws || 0;
    };
    /* in a canon at a part of the chant note, or in three or four parts to it, the free voices move in those parts too:
       consonant with every voice wherever they strike, held on against a passing note */
    const per = res.per;
    if (per > 2 || (per > 1 && sub)) {
      const Sx = res.Sx, kOf = u => Math.min(Math.floor(u / per), N - 1);
      const slotsOf = v => { const r = []; for (let k = 0; k < N; k++) {
        if (k === N - 1) { r.push(v.p[k]); break; }
        const f = v.fig && v.fig[k];
        if (!f) for (let j = 0; j < per; j++) r.push(v.p[k]);
        else f.forEach(([x, q]) => { for (let j = 0; j < Math.round(q * per / 4); j++) r.push(x); });
      } return r; };
      const cfs = Array.from({ length: Sx }, (_, u) => cfx[kOf(u)]);
      const Cs = Array.from({ length: Sx }, (_, u) => { const k = kOf(u), on = u % per === 0 || u === Sx - 1; return { start: on && !!Cx[k].start, end: u === Sx - 1 || (on && !!Cx[k].end) }; });
      const lines = out.map(slotsOf), same = (x, y) => x && y && x.s === y.s && x.a === y.a;
      const addS = (lo, hi, role) => {
        const fixed = [cfs, ...lines, ...frees.map(v => v.slots)];
        const pass = (u, j) => { const f = fixed[j], x = f[u]; if (!j || !x || u % per === 0 || !f[u - 1] || same(x, f[u - 1])) return false;
          const nx = f[u + 1]; return !!nx && Math.abs(x.s - f[u - 1].s) === 1 && Math.abs(nx.s - x.s) === 1; };
        const q = freeVoice(X, Cs, fixed, { lo: Math.round(lo), hi: Math.round(hi), role, rnd, still: u => u % per !== 0 && u !== Sx - 1, pass });
        const p = [], fig = [];
        for (let k = 0; k < N; k++) {
          p.push(q[Math.min(k * per, Sx - 1)]);
          if (k === N - 1) break;
          const runs = [];
          for (let j = 0; j < per; j++) { const x = q[k * per + j], r = runs[runs.length - 1]; if (r && same(r[0], x)) r[1]++; else runs.push([x, 1]); }
          if (runs.length > 1) fig[k] = runs.map(([x, r]) => [x, r * 4 / per]);
        }
        frees.push({ role: '', p, fig, per, lagS: 0, parts: true, tied: true, free: true, slots: q });
        res.flaws += q.flaws || 0;
      };
      if (cfg.pos === 'below') addS(highAll - 1, highAll + 9, 'high'); else addS(lowAll - 10, lowAll, 'low');
      if (fx > 1) {
        if (cfg.pos === 'above') addS(cfMean + 1, Math.min(...sMeans) + 2, 'mid');
        else if (cfg.pos === 'below') addS(Math.max(...sMeans) - 1, cfMean + 1, 'mid');
        else addS(lowAll - 1, highAll + 1, 'mid');
      }
    } else {
    if (cfg.pos === 'below') add(highAll - 1, highAll + 9, 'high'); else add(lowAll - 10, lowAll, 'low');
    if (fx > 1) {
      if (cfg.pos === 'above') add(cfMean + 1, Math.min(...sMeans) + 2, 'mid');
      else if (cfg.pos === 'below') add(Math.max(...sMeans) - 1, cfMean + 1, 'mid');
      else add(lowAll - 1, highAll + 1, 'mid');
    }
    }
  }
  const all = [{ role: '', p: cf, cf: true }, ...out, ...frees];
  all.sort((a, b) => avg(b) - avg(a));
  const NAMES = { 3: ['Cantus', 'Tenor', 'Bassus'], 4: ['Cantus', 'Altus', 'Tenor', 'Bassus'], 5: ['Cantus', 'Altus', 'Tenor 1', 'Tenor 2', 'Bassus'] };
  all.forEach((v, i) => { v.role = NAMES[all.length][i]; });
  all.extra = res.N - n;
  all.warn = res.flaws;
  return all;
}

/* ---------- diminution: passing notes, only where the rules allow them ----------
   A note of an added voice is broken into a figure. The note itself stands on the beat; the middle of the note is
   treated as a beat too, so whatever falls there is consonant with every voice. A dissonance is allowed only on a weak
   part (the second or fourth quarter), and only stepwise: reached by step and left by step (transitus regularis, or
   a neighbour note), or left by the repetition of the following note (an anticipation). It never falls on the beat
   (transitus irregularis) and never clashes with a note struck at the same moment. No figure makes consecutive
   fifths or octaves with any voice. Five levels: 0 none, 1 thirds filled, 2 fourths and fifths too (and consonant
   leaps), 3 nearly every note moves, 4 runs in quarters. Every added voice is diminished; the cantus firmus never. */
function figuresFor(d, L, q4) {
  const u = Math.sign(d) || 1, a = Math.abs(d), out = [];
  const add = (lv, f) => { if (lv <= L && (q4 || f.every(([, q]) => q % 2 === 0))) out.push({ lv, f }); };
  if (a === 2) { add(4, [[0, 1], [-u, 1], [0, 1], [u, 1]]); add(4, [[0, 1], [u, 1], [2 * u, 1], [3 * u, 1]]); add(1, [[0, 3], [u, 1]]); add(1, [[0, 2], [u, 2]]);
    add(3, [[0, 1], [u, 1], [0, 2]]); add(4, [[null, 1], [0, 1], [u, 2]]); }
  if (a === 3) { add(2, [[0, 2], [u, 1], [2 * u, 1]]); add(2, [[0, 2], [2 * u, 2]]); add(2, [[0, 2], [u, 2]]); add(3, [[0, 1], [u, 1], [2 * u, 2]]);
    add(3, [[0, 3], [2 * u, 1]]); add(4, [[null, 1], [0, 1], [u, 1], [2 * u, 1]]); }
  if (a === 4) { add(4, [[0, 1], [u, 1], [2 * u, 1], [3 * u, 1]]); add(2, [[0, 2], [2 * u, 2]]); add(3, [[0, 2], [3 * u, 2]]); add(3, [[0, 1], [u, 1], [2 * u, 2]]); }
  if (a === 1) { add(4, [[0, 1], [-u, 1], [0, 2]]); add(3, [[0, 2], [-u, 2]]); add(3, [[0, 2], [2 * u, 2]]); add(3, [[0, 3], [u, 1]]);
    add(4, [[0, 2], [2 * u, 1], [u, 1]]); add(4, [[0, 2], [-u, 1], [-2 * u, 1]]); }
  if (a === 0) { add(4, [[0, 1], [1, 1], [0, 1], [-1, 1]]); add(3, [[0, 3], [-1, 1]]); add(3, [[0, 2], [2, 2]]); add(3, [[0, 2], [-2, 2]]);
    add(2, [[0, 2], [1, 2]]); add(2, [[0, 2], [-1, 2]]); add(4, [[0, 2], [-1, 1], [-2, 1]]); }
  if (a === 5) { add(3, [[0, 2], [2 * u, 2]]); add(3, [[0, 2], [3 * u, 2]]); add(3, [[0, 2], [4 * u, 2]]); }
  if (a === 7) { add(3, [[0, 2], [4 * u, 2]]); add(3, [[0, 2], [2 * u, 2]]); }
  /* pauses: the voice breathes after its note (a minim rest before the next), or enters late, a minim after the beat */
  if (a <= 7 && a !== 6) { add(2, [[0, 2], [null, 2]]); add(3, [[null, 2], [0, 2]]); }
  return out;
}
/* the shape of a figure, to tell one figure from another */
const shapeOf = f => f.map(([o, q]) => (o === null ? 'r' : o) + ':' + q).join(' ');
function makeChecker(voices, X) {
  const m = X.midi;
  const pAt = (o, k) => (o.cf ? o.p[Math.min(k, o.p.length - 1)] : o.p[k]);
  const sounding = (o, k, s) => {
    if (s >= 4) { const q = pAt(o, k + 1); return q ? { p: q, att: true } : null; }
    const f = o.fig && o.fig[k];
    if (f) { let t = 0; for (const [p, q] of f) { if (s < t + q) return p ? { p, att: s === t } : null; t += q; } }
    const p = pAt(o, k);
    return p ? { p, att: s === 0 } : null;
  };
  const cfV = voices.find(o => o.cf);
  /* is the figure f (a list of [pitch or null for a rest, quarters]) good for voice v at place k? */
  return (v, k, f, { strong = true, passOnly = false } = {}) => {
    const next = v.p[k + 1];
    const others = voices.filter(o => o !== v && (pAt(o, k) || (o.fig && o.fig[k])));
    const atk = [];
    let t = 0;
    f.forEach(([p, q]) => { atk.push([t, p]); t += q; });
    atk.push([4, next]);
    for (let j = 1; j < atk.length; j++) {
      const [s, x] = atk[j], [s0, x0] = atk[j - 1];
      if (!x) continue; /* a rest clashes with nothing */
      if (x0 && Math.abs(m(x) - m(x0)) === 6) return false;
      /* above one note of the chant the voice never swings back to a fourth or a dissonance it has just left (4–3–4) */
      if (s < 4 && j >= 2 && cfV && cfV !== v) {
        const z = atk[j - 2][1], c0 = pAt(cfV, k);
        if (z && x0 && c0 && z.s === x.s && x0.s !== x.s) { const iv = X.interval(x, c0); if (iv === '4' || iv === 'x') return false; }
      }
      if (s < 4) {
        const here = others.map(o => sounding(o, k, s)).filter(Boolean);
        const low = Math.min(m(x), ...here.map(h => m(h.p)));
        const bad = h => { const iv = X.interval(x, h.p); return iv === 'x' || (iv === '4' && Math.min(m(x), m(h.p)) === low); };
        if (here.some(h => h.att && bad(h))) return false;
        if (here.some(bad)) {
          if (strong && s % 2 === 0) return false;
          const x1 = atk[j + 1][1];
          if (!x0 || !x1) return false; /* a dissonance is neither reached from a rest nor left into one */
          const in1 = x.s - x0.s, out1 = x1.s - x.s;
          if (Math.abs(in1) !== 1) return false;
          if (!(Math.abs(out1) === 1 || (out1 === 0 && j === atk.length - 2))) return false;
          if (passOnly && in1 !== out1) return false;
        }
      }
      for (const o of voices) {
        if (o === v || !x0) continue;
        const a = sounding(o, k, s0), b = sounding(o, k, s);
        if (!a || !b) continue;
        const i0 = mod(Math.abs(m(x0) - m(a.p)), 12), i1 = mod(Math.abs(m(x) - m(b.p)), 12);
        if ((i1 === 0 || i1 === 7) && i0 === i1 && x.s !== x0.s && a.p.s !== b.p.s) return false;
      }
    }
    /* and from quarter to quarter, where the other voice moves as well */
    const own = s => { let p = atk[0][1]; for (const [t, q] of atk) if (t <= s) p = q; return p; };
    for (let s = 1; s <= 4; s++) {
      const x0 = own(s - 1), x = own(s);
      if (!x || !x0 || x.s === x0.s) continue;
      for (const o of voices) {
        if (o === v) continue;
        const a = sounding(o, k, s - 1), b = sounding(o, k, s);
        if (!a || !b || a.p.s === b.p.s) continue;
        const i0 = mod(Math.abs(m(x0) - m(a.p)), 12), i1 = mod(Math.abs(m(x) - m(b.p)), 12);
        if ((i1 === 0 || i1 === 7) && i0 === i1) return false;
      }
    }
    return true;
  };
}
function diminish(voices, POS, X, L, rnd, nC) {
  if (!L) return;
  const ok = makeChecker(voices, X);
  /* every added voice may be diminished (the bassus too); only the given voice, the cantus firmus, stays plain */
  const able = voices.filter(v => !v.cf && !v.held && !v.syncope && !v.fiveSix && !v.species && !v.fig && v.p.some(Boolean));
  if (!able.length) return;
  const units = [];
  const canonic = able.filter(v => v.canon != null);
  if (canonic.length) units.push({ members: canonic, canon: true });
  able.filter(v => v.canon == null).forEach(v => units.push({ members: [v] }));
  units.forEach(u => u.members.forEach(v => { v.fig = []; }));
  const len = u => (u.canon ? nC - 1 : u.members[0].p.length - 1);
  const T = Math.max(...units.map(len));
  /* note by note, the voices take their turn in a fresh order each time, so no voice has the first choice throughout;
     each figure is checked against the figures already given to the other voices. The structural note keeps its
     place on the beat, so a bassus moving between fifth and third still lands on them where the model needs it. */
  for (let t = 0; t < T; t++) {
    const order = units.slice();
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (const { members, canon: isCanon } of order) {
      if (t >= len({ members, canon: isCanon })) continue;
      /* in a canon the dux's figure is sung by every follower in its turn, so it must be good wherever it sounds */
      const occ = members.map(v => [v, t + (v.lag || 0)]).filter(([v, k]) => k < v.p.length - 1);
      if (!occ.length) continue;
      const valid = occ.every(([v, k]) => v.p[k] && v.p[k + 1] && POS[k] && POS[k].split && !(POS[k].end && !isCanon));
      if (!valid) continue;
      const ds = occ.map(([v, k]) => v.p[k + 1].s - v.p[k].s);
      if (ds.some(x => x !== ds[0])) continue;
      const q4 = occ.every(([, k]) => POS[k].q4);
      /* varietas: not the figure the voice has just sung, nor one a voice sings at the same moment; a pause now and
         then, never two in a row; a voice that carries the harmony (the lowest, or one held to the model's rule) does
         not leave the beat empty */
      const key = members[0], hist = key.figs || (key.figs = []), lastRest = hist.length && /r/.test(hist[hist.length - 1]);
      const lowest = occ.some(([v, k]) => voices.every(o => o === v || !o.p[k] || X.midi(o.p[k]) >= X.midi(v.p[k])));
      const here = new Set(order.filter(o => o.members !== members && o.members[0].fig && o.members[0].fig[t]).map(o => shapeOf(o.members[0].fig[t].map(([p, q]) => [p ? 1 : null, q]))));
      const list = figuresFor(ds[0], L, q4).filter(f => !(f.f[0][0] === null && (lowest || occ.some(([v]) => v.rel) || t === 0 || occ.some(([, k]) => !k || POS[k - 1].end))))
        .map(f => { const sh = shapeOf(f.f), rest = f.f.some(([o]) => o === null);
          return { ...f, sh, r: (L - f.lv) + rnd() * 1.6 + (sh === hist[hist.length - 1] ? 4 : 0) + (sh === hist[hist.length - 2] ? 3 : 0)
            + (rest ? (lastRest ? 12 : lowest || occ.some(([v]) => v.rel) ? 7 : 3) : 0) + (here.has(shapeOf(f.f.map(([o, q]) => [o === null ? null : 1, q]))) ? .8 : 0) }; });
      /* the plain note is always a choice too, so that a pause is never the only way out */
      list.push({ f: null, sh: 'plain', r: L * .85 + rnd() * 1.6 + (hist[hist.length - 1] === 'plain' ? 1.5 : 0) });
      list.sort((a, b) => a.r - b.r);
      let done = false;
      for (const f of list) {
        if (!f.f) break;
        const made = occ.map(([v, k]) => f.f.map(([o, q]) => [o === null ? null : o ? X.plain(v.p[k].s + o) : v.p[k], q]));
        if (occ.every(([v, k], j) => ok(v, k, made[j]))) { occ.forEach(([v, k], j) => { v.fig[k] = made[j]; }); hist.push(f.sh); done = true; break; }
      }
      if (!done) hist.push('plain');
    }
  }
}
/* second and third species: two or four notes against each note of the cantus firmus */
function species(voices, POS, X, rnd) {
  const v = voices.find(x => x.species === 2 || x.species === 3);
  if (!v) return;
  const ok = makeChecker(voices, X);
  const leap = d => { d = Math.abs(d); return d <= 1 ? 0 : d === 2 ? .8 : d === 3 ? 1.6 : d === 4 ? 2.4 : d === 7 ? 3 : 99; };
  v.fig = [];
  for (let k = 0; k < v.p.length - 1; k++) {
    const P = POS[k];
    if (!P || !P.split || P.end || (v.species === 3 && !P.q4)) continue;
    const q = v.p[k], nx = v.p[k + 1], opts = [];
    if (v.species === 2) {
      for (let s = q.s - 4; s <= q.s + 4; s++) {
        if (s === q.s) continue;
        const c = leap(s - q.s) + leap(nx.s - s) + (s === nx.s ? 2 : 0) + (Math.abs(s - q.s) === 1 && Math.abs(nx.s - s) === 1 ? -.4 : 0) + rnd() * .9;
        if (c < 50) opts.push({ c, f: [[q, 2], [X.plain(s), 2]] });
      }
    } else {
      for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let e = -3; e <= 3; e++) {
        if (!a || !b || !e) continue;
        const s1 = q.s + a, s2 = s1 + b, s3 = s2 + e, out = nx.s - s3;
        if (!out || Math.abs(out) > 3) continue;
        const c = leap(a) + leap(b) + leap(e) + leap(out) + (Math.sign(a) !== Math.sign(b) ? .3 : 0) + (Math.sign(b) !== Math.sign(e) ? .3 : 0) + rnd() * 1.2;
        opts.push({ c, f: [[q, 1], [X.plain(s1), 1], [X.plain(s2), 1], [X.plain(s3), 1]] });
      }
    }
    opts.sort((x, y) => x.c - y.c);
    const hit = opts.find(o => ok(v, k, o.f, { strong: false, passOnly: v.species === 2 }));
    if (hit) v.fig[k] = hit.f;
  }
}

/* ---------- rhythm ---------- */
const HALF = { Mx: 'L', L: 'B', B: 'S', S: 'M', M: 'Sm', Sm: 'F' };
const splittable = (n, tempus) => HALF[n.v] && !n.dot && !n.col && !n.alt && !n.tie && !(tempus === 'O' && (n.v === 'Mx' || n.v === 'L' || n.v === 'B'));

/* Returns a new piece: the chosen voice of p, and the voices made from it. */
export function contrapunto(p, cfg, shift = 0) {
  const src = p.voices[Math.min(cfg.vi || 0, p.voices.length - 1)];
  const X = context(!!p.bflat);
  const at = [];
  src.notes.forEach((n, i) => { if (!n.rest) at.push(i); });
  if (!at.length) return p;
  /* a canon in three semibreves to the note reads the chant's breves as perfect (tempus perfectum), one in two semibreves
     or four minims as imperfect; a melody already measured otherwise keeps its own mensuration */
  let tempus = p.tempus;
  const breves = !p.talea && !p.abs && at.slice(0, -1).every(i => { const n = src.notes[i]; return n.v === 'B' && !n.dot && !n.col && !n.alt && !n.tie; });
  if (cfg.t === 'canon' && breves && at.length > 1) { if (cfg.cr === 3) tempus = 'O'; else if (cfg.cr === 2 || cfg.cr === 4) tempus = 'C'; }
  const changed = tempus !== p.tempus;
  const written = at.reduce((t, i) => t + src.notes[i].step, 0) / at.length;
  const octaves = 7 * Math.round((target(cfg) - written) / 7);
  /* a phrase ends at a division of the chant books, and where a clause of the text ends (its punctuation) */
  const stop = i => {
    const n = src.notes[i], after = src.notes[i + 1];
    if (n.bar === ';' || n.bar === ':' || n.bar === '::') return true;
    if (!after || !after.text) return false;
    let j = i;
    while (j >= 0 && !src.notes[j].text) j--;
    return j >= 0 && !src.notes[j].hyphen && /[.,;:!?]$/.test(src.notes[j].text);
  };
  const C = at.map((i, k) => {
    const n = src.notes[i], s = n.step + octaves + shift;
    /* an editorial fa-super-la flat that is shown but not sung (modes 3, 4, 7, 8) counts as B mi, as it sounds */
    const alt = n.acc === 'b' && n.mute && n.ficta ? 0 : n.acc === 'b' ? -1 : n.acc === '#' ? 1 : n.acc === 'n' ? 0 : X.sig(n.step + octaves);
    const before = src.notes[i - 1], after = src.notes[i + 1];
    return { s, a: alt, i,
      start: k === 0 || !!(before && before.rest),
      end: k === at.length - 1 || stop(i) || !!(after && after.rest) };
  });
  C.forEach((c, k) => {
    if (k && C[k - 1].end) c.start = true;
    const n = src.notes[c.i];
    c.split = !!splittable(n, tempus); c.q4 = c.split && !!HALF[HALF[n.v]];
    c.p3 = tempus === 'O' && n.v === 'B' && !n.dot && !n.col && !n.alt && !n.tie; /* a perfect brevis: three semibreves */
  });
  const voices = write(cfg, C, X);
  /* two voices made by rule: mend any fifth or octave reached in similar motion (not in parallel organum,
     which moves in perfect consonances by design) */
  if (voices.length === 2 && TECHNIQUES[cfg.t].group === 2 && !(cfg.t === 'par' && [0, 3, 4, 7].includes(cfg.iv))) {
    const cf = voices.find(v => v.cf).p;
    voices.forEach(v => { if (!v.cf) noHidden(v, cf, X, C); });
  }
  /* varietas: over a repeated note of the chant the other voices change their constellation */
  if (!VARIETAS_SKIP.has(cfg.t)) varietas(voices, C, X);
  const nC = C.length, extra = voices.extra || 0, N = nC + extra;
  /* the old organum and the drone know no cadential sharps */
  if (cfg.cad && !['organum', 'oblique', 'drone'].includes(cfg.t)) ficta(voices, C, X);

  /* the coda of a canon: the cantus firmus holds its last note while the followers sing to the end */
  const lastSrc = src.notes[C[nC - 1].i];
  const counts = {};
  C.forEach(c => { const v = src.notes[c.i].v; counts[v] = (counts[v] || 0) + 1; });
  const common = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  const NOTEXT = { text: undefined, hyphen: false, vm: undefined };
  const coda = Array.from({ length: extra }, (_, j) => ({ ...lastSrc, v: j === extra - 1 ? lastSrc.v : common, dot: false, col: false, ...NOTEXT, bar: j === extra - 1 ? lastSrc.bar : undefined }));
  const POS = [];
  for (let k = 0; k < N; k++) {
    if (k < nC) POS.push({ split: C[k].split, q4: C[k].q4, end: C[k].end });
    else { const sp = !!splittable(coda[k - nC], tempus); POS.push({ split: sp, q4: sp && !!HALF[HALF[coda[k - nC].v]], end: k === N - 1 }); }
  }
  const rnd = random((cfg.seed || 1) * 7 + 3);
  const level = TECHNIQUES[cfg.t].opts.includes('dim') ? (cfg.dim || (cfg.florid ? 2 : 0)) : 0;
  diminish(voices, POS, X, level, rnd, nC);
  species(voices, POS, X, rnd);

  const acc = q => (q.a === X.sig(q.s) ? '' : q.a === 0 ? 'n' : q.a < 0 ? 'b' : '#');
  const val = (n, q) => (q === 4 ? {} : q === 2 ? { v: HALF[n.v], dot: false } : q === 1 ? { v: HALF[HALF[n.v]], dot: false } : { v: HALF[n.v], dot: true });
  const cfLast = { ...lastSrc, step: lastSrc.step + octaves };
  const built = voices.map(v => {
    const notes = [];
    const note = (n, x, more) => ({ ...n, step: x.s - shift, acc: acc(x), ficta: !!acc(x), mute: false, auto: false, ...more });
    const first = v.p.find(Boolean);
    /* a canonic voice sings the words the dux sang at its notes */
    const words = k => {
      if (!v.lag) return {};
      const t = k - v.lag;
      if (t < 0 || t >= nC) return NOTEXT;
      const s = src.notes[C[t].i];
      return { text: s.text, hyphen: s.hyphen, vm: s.vm };
    };
    /* a canonic voice in 2, 3 or 4 parts to the chant note. Its parts come as [pitch or rest, quarters]; a note sung on
       into the next chant note is tied, or written as one longer note across the beat where its value allows (a syncope).
       In tempus perfectum a note of two semibreves is a coloured brevis (made imperfect by its colour).
       The words follow the dux: a syllable is sung where the dux sang it, one delay later. */
    const pend = [];
    let endSung = false; /* whether the last syllable has come: a follower cut short by a free cadence sings it on its last note */ /* syllables waiting for a struck note (where the dux held its note across the beat) */
    const canonic = (k, n, q) => {
      const per = v.per, last = k === N - 1, U = per === 4 ? HALF[HALF[n.v]] : HALF[n.v];
      const runs = last || !(v.fig && v.fig[k]) ? [[q, 4]] : v.fig[k];
      const valOf = r => (r === per ? { v: n.v, dot: false } : per === 3 && r === 2 ? { v: n.v, dot: false, col: true } /* a coloured brevis: imperfect, two semibreves */ : per === 4 ? (r === 1 ? { v: U, dot: false } : { v: HALF[n.v], dot: r === 3 }) : { v: U, dot: false });
      const sylAt = g => { /* the syllable the dux sang at slot g - lagS, if a chant note began there */
        const t = (g - (v.lagS || 0)) / per;
        if (!Number.isInteger(t) || t < 0 || t >= nC) return null;
        const s = src.notes[C[t].i];
        if (t === nC - 1) endSung = true;
        return s.text || s.vm ? { text: s.text, hyphen: s.hyphen, vm: s.vm } : null; /* a note of a melisma brings no syllable */
      };
      let o = 0;
      runs.forEach(([x, qq], j) => {
        const r = last ? 1 : Math.round(qq * per / 4), g = k * per + o, end = j === runs.length - 1;
        const bar = end ? {} : { bar: undefined };
        o += r;
        for (let h = 0; h < r; h++) { const syl = sylAt(g + h); if (syl) pend.push(syl); }
        if (last && !endSung) { const s = src.notes[C[nC - 1].i]; if (s.text) pend.push({ text: s.text, hyphen: s.hyphen, vm: s.vm }); }
        if (last && pend.length > 1) pend.splice(0, pend.length - 1);
        if (!x) { /* rests: in single parts where no one value holds them */
          for (let e = 0; e < r;) {
            const w = r - e === per ? per : per === 4 && r - e >= 2 && e % 2 === 0 ? 2 : 1;
            notes.push({ ...n, ...valOf(w), rest: true, acc: '', ficta: false, tie: false, ...NOTEXT, step: first ? first.s - shift : n.step, ...(end && e + w === r ? {} : { bar: undefined }) });
            e += w;
          }
          return;
        }
        const prev = notes[notes.length - 1], cont = prev && !prev.rest && prev.step === x.s - shift && prev.acc === acc(x);
        const pieces = last ? [{}] : [valOf(r)];
        pieces.forEach((val, e) => {
          const tie = e > 0 || (cont && !(last && pend.length)), text = !tie ? (pend.shift() || NOTEXT) : NOTEXT;
          const lastPiece = e === pieces.length - 1;
          /* across the beat, two equal parts of one pitch become one note of twice the value (not in tempus perfectum) */
          if (e === 0 && cont && !last && per !== 3 && j === 0 && !prev.dot && !prev.col && !valOf(r).dot && prev.v === valOf(r).v) {
            const twice = r * 2 === per ? n.v : r * 2 < per ? HALF[n.v] : null;
            if (twice) { prev.v = twice; prev.bar = undefined; return; }
          }
          notes.push(note(n, x, { ...val, ...text, tie, ...(lastPiece ? bar : { bar: undefined }) }));
        });
      });
    };
    const place = (k, n0) => {
      const n = k === nC - 1 && extra ? { ...n0, bar: undefined } : n0;
      if (v.cf) {
        if (k < nC) notes.push({ ...n, step: n.step + octaves });
        else notes.push({ ...cfLast, v: n.v, dot: false, col: false, tie: true, ...NOTEXT, bar: n.bar });
        return;
      }
      const q = v.p[k];
      if ((v.canon != null || v.parts) && v.per > 1) { canonic(k, n, q); return; }
      if (!q) { notes.push({ ...n, rest: true, acc: '', ficta: false, tie: false, ...NOTEXT, step: first ? first.s - shift : n.step }); return; }
      if (v.canon != null ? k - (v.lag || 0) > nC - 1 : k >= nC) { /* holding the last note */
        const prev = notes[notes.length - 1];
        notes.push(note(n, q, { tie: !!(prev && !prev.rest), ...NOTEXT }));
        return;
      }
      if (v.held) { const prev = notes[notes.length - 1]; notes.push({ ...note(n, q), tie: !!(prev && !prev.rest), text: n.text }); return; }
      const half = splittable(n, tempus);
      if (v.species === 4) { /* the voice enters after the beat and is held over the next one */
        if (k === nC - 1) { notes.push(note(n, q)); return; }
        const h = { v: HALF[n.v], dot: false }, prev = notes[notes.length - 1];
        if (k === 0 || !prev || prev.rest) notes.push({ ...n, rest: true, acc: '', ficta: false, tie: false, ...NOTEXT, ...h, step: q.s - shift, bar: undefined });
        else if (prev.v === HALF[n.v] && !prev.dot) prev.v = n.v;
        else notes.push({ ...prev, ...h, tie: true, ...NOTEXT, bar: undefined });
        notes.push(note(n, q, h));
        return;
      }
      const two = (a, b, first = {}, second = {}) => {
        notes.push({ ...note(n, a), v: HALF[n.v], ...first, bar: undefined });
        notes.push({ ...note(n, b), v: HALF[n.v], ...NOTEXT, ...second });
      };
      if (v.fiveSix) { /* fifth, then sixth, over every note; the ends stay whole */
        /* but not where the fifth would be reached in similar motion (a hidden fifth), after a fifth, or by a bad leap: then the sixth alone */
        const five = v.fiveSix[k], ok = k && !wrongMove(X, v.p[k - 1], five, C[k - 1], C[k]) && !badLeap(X, v.p[k - 1], five);
        if (half && !C[k].start && !C[k].end && ok) { two(five, q); return; }
        notes.push(note(n, q)); return;
      }
      if (v.syncope && half && k && C[k - 1].s - C[k].s === 1 && !C[k].end && !C[k].start && !C[k - 1].end) {
        /* the line falls: the voice holds its note over (a seventh above, or a second below), then resolves */
        /* mensural notation has no ties: the held half joins the note before it (twice its value, or a dot) */
        const prev = notes[notes.length - 1], held = note(n, v.p[k - 1]);
        const same = prev && !prev.rest && !prev.col && !prev.alt && !prev.dot && prev.step === held.step && prev.acc === held.acc;
        if (same && prev.v === HALF[n.v]) prev.v = n.v;
        else if (same && prev.v === n.v && tempus !== 'O') prev.dot = true;
        else notes.push({ ...held, v: HALF[n.v], tie: true, bar: undefined, ...NOTEXT });
        notes.push({ ...note(n, q), v: HALF[n.v] });
        return;
      }
      const w = words(k), seq = (v.fig && v.fig[k]) || [[q, 4]];
      /* two against one: a note sung on into the next beat is one note (a syncope), or tied */
      let from = 0, tie = false;
      const prev = notes[notes.length - 1], x0 = seq[0][0];
      if (v.tied && x0 && prev && !prev.rest && prev.step === x0.s - shift && prev.acc === acc(x0)) {
        if (seq[0][1] === 2 && seq.length > 1 && prev.v === HALF[n.v] && !prev.dot && !prev.col) { prev.v = n.v; prev.bar = undefined; from = 1; }
        else tie = true;
      }
      for (let j = from; j < seq.length; j++) {
        const [x, qq] = seq[j], first = j === from;
        if (!x) { notes.push({ ...n, ...val(n, qq), rest: true, acc: '', ficta: false, tie: false, ...NOTEXT, ...(j < seq.length - 1 ? { bar: undefined } : {}) }); continue; }
        const lead = seq.findIndex((e, jj) => jj >= from && e[0] && !(jj === from && tie)); /* the syllable goes to the first note sung */
        const text = j === lead ? w : NOTEXT;
        notes.push(note(n, x, { ...val(n, qq), ...(Object.keys(text).length ? text : {}), ...(first && tie ? { tie: true, ...NOTEXT } : {}), ...(j < seq.length - 1 ? { bar: undefined } : {}) }));
      }
      if (tie && seq.length === 1) { /* nothing struck here: the syllable waits */ }
    };
    let k = -1;
    /* with a coda the chant's last note is one note like the others, held on (tied) through the coda */
    src.notes.forEach(n => { if (n.rest) { notes.push({ ...n }); return; } k++; place(k, extra && k === nC - 1 && n.v !== common ? { ...n, v: common, dot: false } : n); });
    coda.forEach((n, j) => place(nC + j, n));
    stamp(notes, p.talea || p.abs ? 'C' : tempus);
    /* the same words under every voice; a dot where a note carries the syllable on (so the text survives keeping the piece) */
    const lyrics = src.lyrics && !v.cf ? notes.filter(x => !x.rest).map(x => (x.text ? x.text.replace(/ /g, '_') + (x.hyphen ? '-' : '') : '.')).join(' ') : src.lyrics;
    const steps = notes.filter(x => !x.rest).map(x => x.step + shift);
    const mid = steps.reduce((a, b) => a + b, 0) / steps.length;
    const want = mid >= 30 ? 'c1' : mid >= 27.5 ? 'c3' : mid >= 23.5 ? 'c4' : 'bass';
    return { ...src, name: v.role, notes, clef: fitClef(steps, 5, want, ['c1', 'c2', 'c3', 'c4', 'c5', 'baritone', 'bass', 'f5']).id,
      lyrics, signs: src.signs, cf: !!v.cf, canon: v.canon, free: v.free, userText: false, end: notes.length ? notes.at(-1).t + notes.at(-1).len : 0 };
  });
  if (cfg.figs) intervals(built, X, shift);
  built.warn = voices.warn || 0;
  return { ...p, ...(changed ? { tempus, grid: null } : {}), contra: true, kind: p.kind === 'chant' || p.kind === 'fractus' ? 'mensural' : p.kind, lines: 5, voices: built, end: Math.max(...built.map(v => v.end)) };
}

/* the interval of every note of an added voice to the cantus firmus (to each of its notes, where it goes on over
   more than one: a syncope shows 6–7), counted as the singers count it: 3, 5, 6, 8, 10, 12 */
function intervals(built, X, shift) {
  const cfv = built.find(v => v.cf);
  if (!cfv) return;
  const cn = cfv.notes.filter(x => !x.rest), E = 1e-6;
  const aOf = x => (x.acc === '#' ? 1 : x.acc === 'b' ? -1 : x.acc === 'n' ? 0 : X.sig(x.step + shift));
  const under = x => cn.filter(c => (c.t <= x.t + E && x.t < c.t + c.len - E) || (c.t > x.t + E && c.t < x.t + x.len - E));
  built.forEach(v => {
    if (v.cf) return;
    const own = v.notes.filter(x => !x.rest);
    const side = Math.sign(own.reduce((a, x) => { const c = under(x)[0]; return a + (c ? Math.sign(x.step - c.step) : 0); }, 0)) || 1;
    own.forEach(x => {
      const hits = under(x);
      if (!hits.length) return;
      x.fig = hits.map(c => Math.abs(x.step - c.step) + 1).filter((a, i, l) => !i || a !== l[i - 1]).join('–');
      const c0 = hits[0];
      x.figD = X.interval({ s: x.step + shift, a: aOf(x) }, { s: c0.step + shift, a: aOf(c0) }) === 'x';
      x.figX = Math.sign(x.step - c0.step) === -side;
    });
  });
}
