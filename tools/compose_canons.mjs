/* Compose two-voice practice canons (Renaissance style, note against note) for the intervals where the
   library of canons had none: the comes one semibreve after the dux, at the given step of the scale.
   Every example is checked with the page's own check() (gym/canon/patterns.js): consonances against the
   lowest voice, no parallel fifths/octaves/unisons, no tritone leaps.
   Melodic style: mostly steps, a leap is followed by a step the other way, no two leaps in the same direction,
   range within a ninth, the dux begins and ends on the same note (or its octave) and closes by step.
   Run: node tools/compose_canons.mjs [intervals...]   (writes into gym/canon/library.json) */
import { readFileSync, writeFileSync } from 'fs';
import { realise, check } from '../gym/canon/patterns.js';

const SCN = [0, 2, 4, 5, 7, 9, 11];
const LEN = 16, WANT = 3;
const want = process.argv.slice(2).map(Number);
const INTS = want.length ? want : [8, -8, 9, -9, 10, -10, 11, -11, 14, -14];
let seed = 12345;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const MOVES = [[1, 6], [-1, 6], [2, 3], [-2, 3], [3, 1.5], [-3, 1.5], [4, .6], [-4, .6], [0, .4], [5, .25]];
function pickOrder() { /* weighted random order */
  return MOVES.map(([m, w]) => [m, Math.pow(rnd(), 1 / w)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
const mod7 = x => ((x % 7) + 7) % 7;
function melodicOK(d) {
  const n = d.length, m = d.slice(1).map((x, i) => x - d[i]);
  if (Math.max(...d) - Math.min(...d) > 8) return false;
  const k = m.length - 1; if (k < 0) return true;
  const a = m[k], p = m[k - 1];
  if (k > 0 && Math.abs(p) >= 3 && Math.sign(a) === Math.sign(p) && a !== 0) return false;   /* a fourth or more is answered the other way */
  if (k > 0 && Math.abs(a) >= 2 && Math.abs(p) >= 2 && Math.sign(a) === Math.sign(p)) return false; /* no two leaps the same way */
  if (a === 0 && (p === 0 || k === 0)) return false;                                      /* hold a note at most once, not at the start */
  if (k >= 2 && a === m[k - 1] && a === m[k - 2]) return false;                           /* the same motion at most twice running */
  if (k >= 3 && a === m[k - 2] && m[k - 1] === m[k - 3] && Math.abs(a) <= 1 && Math.abs(m[k - 1]) <= 1) return false; /* no trill-like back and forth */
  if (k >= 5 && a === m[k - 2] && m[k - 1] === m[k - 3] && a === m[k - 4] && m[k - 1] === m[k - 5]) return false;
  if (Math.abs(stepMidiOf(d[n - 1]) - stepMidiOf(d[n - 2])) === 6) return false;
  return true;
}
const stepMidiOf = s => 12 * (Math.floor(s / 7) + 1) + SCN[mod7(s)];
function voicesOf(dux, t) { return realise(dux, [t], SCN, {}); }
function compose(t, start, tries = 4000) {
  const d = [start]; let steps = 0;
  function go() {
    if (++steps > tries) return false;
    if (d.length === LEN) {
      const fin = d[LEN - 1];
      if (mod7(fin - start) !== 0 || Math.abs(d[LEN - 1] - d[LEN - 2]) > 2 || d[LEN - 1] === d[LEN - 2]) return false;
      return check(voicesOf(d, t)) === null;
    }
    for (const m of pickOrder()) {
      d.push(d.at(-1) + m);
      if (melodicOK(d) && check(voicesOf(d, t)) === null && go()) return true;
      d.pop();
    }
    return false;
  }
  return go() ? d.slice() : null;
}
const lib = JSON.parse(readFileSync('gym/canon/library.json', 'utf8'));
const comp = lib.find(g => g.c);
const motions = d => [...new Set(d.slice(1).map((x, i) => x - d[i]))].sort().join(',');
/* a good line: a real range, a clear high point, more steps than leaps, several kinds of motion */
function score(d) {
  const m = d.slice(1).map((x, i) => x - d[i]), rng = Math.max(...d) - Math.min(...d);
  const steps = m.filter(x => Math.abs(x) === 1).length, kinds = new Set(m).size;
  const hi = Math.max(...d), hiCount = d.filter(x => x === hi).length;
  const turns = m.slice(1).filter((x, i) => x && m[i] && Math.sign(x) !== Math.sign(m[i])).length;
  const back = m.slice(2).filter((x, i) => x === -m[i + 1] && Math.abs(x) <= 2 && m[i] === x).length; /* x, -x, x zigzags */
  return rng * 1.5 + steps * 0.5 + kinds * 0.8 - (hiCount - 1) * 1.2 - turns * 0.9 - back * 2;
}
for (const t of INTS) {
  const pool = [], seen = new Set();
  const base = t > 0 ? 22 : 29;
  for (let attempt = 0; attempt < 120 && pool.length < 40; attempt++) {
    const start = base + [0, 1, 2, 3, 4, -1][attempt % 6];
    const d = compose(t, start);
    if (!d || seen.has(d.join())) continue;
    seen.add(d.join()); pool.push(d);
  }
  pool.sort((x, y) => score(y) - score(x));
  const out = [], kinds = new Set();
  for (const d of pool) { const k = motions(d); if (kinds.has(k)) continue; kinds.add(k); out.push(d); if (out.length === WANT) break; }
  console.log('interval', t, out.length, out.map(d => d.join(' ')).join(' | '));
  if (!out.length) continue;
  const old = comp.sub.findIndex(s => s.v === 2 && s.ts.length === 1 && s.ts[0] === t);
  const entry = { v: 2, ts: [t], items: out.map(dux => ({ dux })) };
  if (old >= 0) comp.sub[old] = entry; else comp.sub.push(entry);
}
/* two voices first, then by the size of the interval, upper before lower */
comp.sub.sort((a, b) => a.v - b.v || (a.v === 2 ? Math.abs(a.ts[0]) - Math.abs(b.ts[0]) || b.ts[0] - a.ts[0] : 0));
writeFileSync('gym/canon/library.json', JSON.stringify(lib));
