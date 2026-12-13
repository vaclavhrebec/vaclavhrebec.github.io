/* Contrapunto alla mente: the other singers. From one voice (the cantus firmus) the computer writes further voices
   by the rules of a chosen technique. Pure functions: nothing here touches the page or the library entry.
   All pitches are reckoned as they sound on the page (written step + transposition), so intervals stay true. */
import { midiOf, stamp, fitClef } from './music.js';

const mod = (a, n) => ((a % n) + n) % n;
const deg = s => mod(s, 7); /* 0 C, 1 D, 2 E, 3 F, 4 G, 5 A, 6 B */

/* ---------- the techniques ----------
   cf: where the cantus firmus lies (mean step it is brought to by whole octaves: 22 bass, 26 tenor, 30 cantus) */
export const TECHNIQUES = {
  par:       { group: 2, opts: ['iv', 'dir', 'frame', 'florid'] },
  gymel:     { group: 2, opts: ['dir', 'florid'] },
  discant:   { group: 2, opts: ['dir', 'florid', 'again'] },
  syn:       { group: 2, opts: ['dir'] },
  s56:       { group: 2, opts: [] },
  organum:   { group: 'o', opts: ['organ', 'dbl'] },
  oblique:   { group: 'o', opts: [] },
  drone:     { group: 'o', opts: ['fifth'] },
  fauxbourdon: { group: 3, opts: ['florid'] },
  faburden:  { group: 3, opts: [] },
  t35:       { group: 3, opts: ['nv', 'bass', 'florid'] },
  t10:       { group: 3, opts: ['florid'] },
  falso:     { group: 4, opts: ['again'] },
  free:      { group: 4, opts: ['nv', 'florid', 'again'] },
};
export const DEFAULTS = { t: 't35', vi: 0, iv: 2, dir: 'above', frame: 1, florid: 0, cad: 1, nv: 3, bass: 'strict', organ: 5, dbl: 0, fifth: 1, seed: 1, me: '', how: 'hide' };

/* ---------- pitches ---------- */
function context(bf) {
  const sig = s => (bf && deg(s) === 6 ? -1 : 0);
  const midi = p => midiOf({ step: p.s, acc: p.a === 1 ? '#' : p.a === -1 ? 'b' : 'n' }, false, 0);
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
function freeVoice(X, C, fixed, { lo, hi, role, rnd, allowed }) {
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
    cands.push(list);
  }
  const vertical = (p, k) => {
    let c = p.soft ? 1.2 : 0;
    const lowest = Math.min(m(p), ...fixed.map(f => m(f[k])));
    fixed.forEach((f, j) => {
      const o = f[k], iv = X.interval(p, o);
      if (iv === 'x' || (iv === '4' && Math.min(m(p), m(o)) === lowest)) c += 1000;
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
    return c;
  };
  const two = fixed.length === 1; /* two voices only: a perfect consonance may never be reached in similar motion */
  const move = (a, b, k) => {
    const ds = b.s - a.s, d = Math.abs(ds), st = Math.abs(m(b) - m(a));
    let c = d === 0 ? (st ? 20 : 1.1) : d === 1 ? 0 : d === 2 ? .5 : d === 3 ? (role === 'low' ? .8 : 1.5) : d === 4 ? (role === 'low' ? .9 : 2) : d === 5 ? (ds > 0 && st === 8 ? 4 : 40) : d === 7 ? 3.5 : 200;
    if (st === 6) c += 200;
    fixed.forEach(f => {
      const o0 = f[k - 1], o1 = f[k], od = o1.s - o0.s;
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
  return out;
}

/* ---------- the rules of each technique ----------
   C: the cantus firmus notes {s, a, start, end}. Returns voices {role, p: [pitch per note]}, the cantus firmus among them. */
function write(cfg, C, X) {
  const cf = C.map(c => ({ s: c.s, a: c.a }));
  const rnd = random(cfg.seed || 1);
  const mean = Math.round(cf.reduce((t, p) => t + p.s, 0) / Math.max(1, cf.length));
  const edge = k => C[k].start || C[k].end;
  const par = (d, frame) => C.map((c, k) => {
    const dd = frame != null && edge(k) ? frame : d;
    return [0, 3, 4, 7].includes(Math.abs(dd)) ? X.perfect(cf[k], dd) : X.plain(cf[k].s + dd);
  });
  const up = cfg.dir !== 'below', sign = up ? 1 : -1;
  const V = (role, p, extra) => ({ role, p, ...extra });
  const CF = role => V(role, cf, { cf: true });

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
      const top = par(5, 7);
      let bass;
      if (cfg.bass === 'free') {
        bass = freeVoice(X, C, [cf, top], { lo: mean - 7, hi: mean, role: 'low', rnd, allowed: k => (edge(k) ? [X.perfect(cf[k], -7), X.perfect(cf[k], -4)] : [X.plain(cf[k].s - 2), X.perfect(cf[k], -4)]) });
      } else {
        /* strictly in turn, counted back from each end so that the fifth falls before the last note */
        bass = new Array(C.length);
        let left = 0;
        for (let k = C.length - 1; k >= 0; k--) {
          if (C[k].end) { bass[k] = X.perfect(cf[k], -7); left = 0; continue; }
          bass[k] = k === 0 ? X.perfect(cf[k], -7) : left % 2 === 0 ? X.perfect(cf[k], -4) : X.plain(cf[k].s - 2);
          left++;
        }
      }
      const voices = [V('Cantus', top), CF('Tenor'), V('Bassus', bass)];
      if (cfg.nv === 4) voices.splice(1, 0, V('Altus', freeVoice(X, C, [cf, top, bass], { lo: mean - 1, hi: mean + 6, role: 'mid', rnd })));
      return voices;
    }
    case 't10': {
      const top = par(9, 7);
      /* fifth and sixth in turn, counted back from each end; a third or an octave only where both would be false
         or would bring two fifths in a row (with bass or cantus) */
      const turn = new Array(C.length);
      for (let k = C.length - 1, left = 0; k >= 0; k--) { turn[k] = left % 2; left = edge(k) ? 0 : left + 1; }
      const choices = C.map((c, k) => (edge(k) ? [[X.perfect(cf[k], 4), 0], [X.perfect(cf[k], 7), 8], [{ ...cf[k] }, 9]]
        : [[X.plain(cf[k].s + 5), turn[k] ? 3 : 0], [X.plain(cf[k].s + 4), turn[k] ? 0 : 3], [X.plain(cf[k].s + 2), 8], [X.perfect(cf[k], 7), 10]]));
      const false_ = (p, k) => [cf[k], top[k]].some((o, j) => { const iv = X.interval(p, o); return iv === 'x' || (iv === '4' && j === 0); }) ? 1000 : 0;
      const consec = (a, b, k) => [cf, top].reduce((t, v) => {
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
      return [V('Cantus', top), V('Tenor', mid), CF('Bassus')];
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
      const voices = [V('Cantus', top), CF('Tenor'), V('Bassus', bass)];
      if (cfg.nv === 4) voices.splice(1, 0, V('Altus', freeVoice(X, C, [cf, bass, top], { lo: mean - 2, hi: mean + 6, role: 'mid', rnd })));
      return voices;
    }
  }
  return [CF('Tenor')];
}

/* where the cantus firmus is brought, by whole octaves, so that every voice lies where a singer can reach it */
function target(cfg) {
  const up = cfg.dir !== 'below';
  return { par: up ? 26 : 30, gymel: up ? 26 : 29, discant: up ? 26 : 30, syn: up ? 26 : 30, s56: 26, organum: cfg.dbl ? 27 : 30, oblique: 29, drone: 29,
    fauxbourdon: 31, faburden: 28, t35: 26, t10: 22, falso: 31, free: 26 }[cfg.t] || 28;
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

/* the cadential sharp: a voice rising by a half step's place into D, G or A, where it clashes with nothing */
function ficta(voices, C, X) {
  voices.forEach(v => {
    if (v.cf || v.held) return;
    C.forEach((c, k) => {
      if (!c.end || !k) return;
      const a = v.p[k - 1], b = v.p[k];
      if (b.s - a.s !== 1 || a.a !== 0 || b.a !== 0 || ![1, 4, 5].includes(deg(b.s))) return;
      const raised = { s: a.s, a: 1 };
      const clash = voices.some(o => o !== v && [1, 6, 11].includes(mod(Math.abs(X.midi(raised) - X.midi(o.p[k - 1])), 12)));
      if (!clash) v.p[k - 1] = raised;
    });
  });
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
    const alt = n.acc === 'b' ? -1 : n.acc === '#' ? 1 : n.acc === 'n' ? 0 : X.sig(n.step + octaves);
    const before = src.notes[i - 1], after = src.notes[i + 1];
    return { s, a: alt, i,
      start: k === 0 || !!(before && before.rest),
      end: k === at.length - 1 || stop(i) || !!(after && after.rest) };
  });
  C.forEach((c, k) => { if (k && C[k - 1].end) c.start = true; });
  const voices = write(cfg, C, X);
  /* two voices made by rule: mend any fifth or octave reached in similar motion (not in parallel organum,
     which moves in perfect consonances by design) */
  if (voices.length === 2 && TECHNIQUES[cfg.t].group === 2 && !(cfg.t === 'par' && [0, 3, 4, 7].includes(cfg.iv))) {
    const cf = voices.find(v => v.cf).p;
    voices.forEach(v => { if (!v.cf) noHidden(v, cf, X, C); });
  }
  /* the old organum and the drone know no cadential sharps */
  if (cfg.cad && !['organum', 'oblique', 'drone'].includes(cfg.t)) ficta(voices, C, X);

  const acc = q => (q.a === X.sig(q.s) ? '' : q.a === 0 ? 'n' : q.a < 0 ? 'b' : '#');
  /* the highest added voice may break its notes into passing notes (contrapunctus diminutus) */
  const florid = cfg.florid && TECHNIQUES[cfg.t].opts.includes('florid') ? voices.find(v => !v.cf) : null;
  const built = voices.map(v => {
    const notes = [];
    let k = -1;
    src.notes.forEach(n => {
      if (n.rest) { notes.push({ ...n }); return; }
      k++;
      const q = v.p[k];
      const note = x => ({ ...n, step: x.s - shift, acc: acc(x), ficta: !!acc(x) });
      if (v.cf) { notes.push({ ...n, step: n.step + octaves }); return; }
      if (v.held) { const prev = notes[notes.length - 1]; notes.push({ ...note(q), tie: !!(prev && !prev.rest), text: n.text }); return; }
      const half = splittable(n, p.tempus);
      const two = (a, b, first = {}, second = {}) => {
        notes.push({ ...note(a), v: HALF[n.v], ...first, bar: undefined });
        notes.push({ ...note(b), v: HALF[n.v], text: undefined, hyphen: false, vm: undefined, ...second });
      };
      if (v.fiveSix) { /* fifth, then sixth, over every note; the ends stay whole */
        /* but not where the fifth would be reached in similar motion (a hidden fifth), after a fifth, or by a bad leap: then the sixth alone */
        const five = v.fiveSix[k], ok = k && !wrongMove(X, v.p[k - 1], five, C[k - 1], C[k]) && !badLeap(X, v.p[k - 1], five);
        if (half && !C[k].start && !C[k].end && ok) { two(five, q); return; }
        notes.push(note(q)); return;
      }
      if (v.syncope && half && k && C[k - 1].s - C[k].s === 1 && !C[k].end && !C[k].start && !C[k - 1].end) {
        /* the line falls: the voice holds its note over (a seventh above, or a second below), then resolves */
        /* mensural notation has no ties: the held half joins the note before it (twice its value, or a dot) */
        const prev = notes[notes.length - 1], held = note(v.p[k - 1]);
        const same = prev && !prev.rest && !prev.col && !prev.alt && !prev.dot && prev.step === held.step && prev.acc === held.acc;
        if (same && prev.v === HALF[n.v]) prev.v = n.v;
        else if (same && prev.v === n.v && p.tempus !== 'O') prev.dot = true;
        else notes.push({ ...held, v: HALF[n.v], tie: true, bar: undefined, text: undefined, hyphen: false });
        notes.push({ ...note(q), v: HALF[n.v] });
        return;
      }
      if (v === florid && half && k + 1 < v.p.length && !C[k].end && src.notes[C[k].i + 1] && !src.notes[C[k].i + 1].rest) {
        const nx = v.p[k + 1], d = nx.s - q.s;
        if (Math.abs(d) === 2) { /* a third: the step between, on the weak part */
          const pass = X.plain(q.s + d / 2);
          if (HALF[HALF[n.v]]) { notes.push({ ...note(q), v: HALF[n.v], dot: true, bar: undefined }); notes.push({ ...note(pass), v: HALF[HALF[n.v]], text: undefined, hyphen: false, vm: undefined }); return; }
          two(q, pass); return;
        }
        if (Math.abs(d) === 3 && HALF[HALF[n.v]]) { /* a fourth: two passing notes */
          const u = Math.sign(d);
          notes.push({ ...note(q), v: HALF[n.v], bar: undefined });
          notes.push({ ...note(X.plain(q.s + u)), v: HALF[HALF[n.v]], text: undefined, hyphen: false, vm: undefined });
          notes.push({ ...note(X.plain(q.s + 2 * u)), v: HALF[HALF[n.v]], text: undefined, hyphen: false });
          return;
        }
      }
      notes.push(note(q));
    });
    stamp(notes, p.talea || p.abs ? 'C' : p.tempus);
    /* the same words under every voice; a dot where a note carries the syllable on (so the text survives keeping the piece) */
    const lyrics = src.lyrics && !v.cf ? notes.filter(x => !x.rest).map(x => (x.text ? x.text.replace(/ /g, '_') + (x.hyphen ? '-' : '') : '.')).join(' ') : src.lyrics;
    const steps = notes.filter(x => !x.rest).map(x => x.step + shift);
    const mid = steps.reduce((a, b) => a + b, 0) / steps.length;
    const want = mid >= 30 ? 'c1' : mid >= 27.5 ? 'c3' : mid >= 23.5 ? 'c4' : 'bass';
    return { ...src, name: v.role, notes, clef: fitClef(steps, 5, want, ['c1', 'c2', 'c3', 'c4', 'c5', 'baritone', 'bass', 'f5']).id,
      lyrics, signs: src.signs, cf: !!v.cf, userText: false, end: notes.length ? notes.at(-1).t + notes.at(-1).len : 0 };
  });
  return { ...p, contra: true, kind: p.kind === 'chant' || p.kind === 'fractus' ? 'mensural' : p.kind, lines: 5, voices: built, end: Math.max(...built.map(v => v.end)) };
}
