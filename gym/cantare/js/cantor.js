/* Cantor: the human voice of Cantare and its sister pages, © 2026 Václav Hřebec.
   This file is the page's side: it fetches the singers' data as it is needed and hands the notes to the singing
   synthesiser in cantor-worklet.js. */
const BASE = new URL('../audio/cantor/', import.meta.url).href;
const WORKLET = new URL('./cantor-worklet.js', import.meta.url).href;

export const SINGERS = ['soprano', 'alto', 'tenor', 'bass'];
const gender = s => (s === 'soprano' || s === 'alto' ? 'female' : 'male');
/* who sings a line, by the middle of its range; a single line (chant, a tune) is given to a man unless it lies high */
export function singerFor(midis, alone = false) {
  const m = [...midis].sort((a, b) => a - b), med = m.length ? m[m.length >> 1] : 55;
  if (alone) return med >= 67 ? 'soprano' : med < 50 ? 'bass' : 'tenor';
  return med >= 67 ? 'soprano' : med >= 60 ? 'alto' : med >= 52 ? 'tenor' : 'bass';
}
export const PAN = { soprano: -.3, alto: .16, tenor: -.16, bass: .3 };

export const CANTOR = { singers: 'auto', breath: true, vibrato: 100 };
try { Object.assign(CANTOR, JSON.parse(localStorage.getItem('cantor') || '{}')); } catch (e) { /* no store */ }

let ctx = null, node = null, starting = null, failed = false;
const banks = new Map(), have = new Set(), waiting = new Map();
export const usable = () => !failed && typeof AudioWorkletNode !== 'undefined';

export function attach(c, outputs) {
  if (starting || !usable()) return starting || Promise.resolve(false);
  ctx = c;
  if (!c.audioWorklet) { failed = true; return Promise.resolve(false); }
  starting = c.audioWorklet.addModule(WORKLET).then(() => {
    node = new AudioWorkletNode(c, 'cantor', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
    node.port.onmessage = e => { if (e.data.type === 'bank') { have.add(e.data.name); const r = waiting.get(e.data.name); if (r) r(); } };
    const g = c.createGain(); g.gain.value = 13; node.connect(g); outputs.forEach(o => g.connect(o));
    sendOptions();
    return true;
  }).catch(() => { failed = true; return false; });
  return starting;
}
function sendOptions() { if (node) node.port.postMessage({ type: 'opt', opt: { breath: CANTOR.breath ? 1 : 0, vibrato: CANTOR.vibrato / 100 } }); }
export function set(o) {
  Object.assign(CANTOR, o);
  try { localStorage.setItem('cantor', JSON.stringify(CANTOR)); } catch (e) { /* no store */ }
  sendOptions();
}
function bank(name) {
  if (!banks.has(name)) {
    banks.set(name, fetch(BASE + name + '.bin').then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
      .then(buf => new Promise(done => { waiting.set(name, done); node.port.postMessage({ type: 'bank', name, buf }, [buf]); }))
      .catch(() => { banks.delete(name); }));
  }
  return banks.get(name);
}
export async function load(singers) {
  if (!(await starting)) return;
  const names = new Set();
  for (const s of singers) { names.add(s); names.add('cons-' + gender(s)); }
  await Promise.all([...names].map(bank));
}
export const ready = s => !!node && have.has(s) && have.has('cons-' + gender(s));
export function note(n) { if (node) node.port.postMessage({ type: 'note', n }); }
export function release(key) { if (node) node.port.postMessage({ type: 'end', key }); }
export function retune(key, at, midi) { if (node) node.port.postMessage({ type: 'retune', key, at, midi }); }
export function silence() { if (node) node.port.postMessage({ type: 'silence' }); }

/* how long before the beat a syllable's first consonants begin (as the synthesiser sings them) */
const LEN = { p: .085, t: .08, k: .09, b: .07, d: .065, g: .075, f: .1, v: .075, s: .11, z: .09, ʃ: .115, ʒ: .09, tʃ: .12, dʒ: .1, ts: .115, dz: .1, pf: .12,
  m: .085, n: .075, ɲ: .09, ŋ: .08, l: .07, ʎ: .08, r: .08, ɾ: .035, j: .06, w: .065, x: .095, ç: .09, h: .075, ɦ: .065, ʁ: .065, θ: .095, ð: .06, ɹ: .065, ɥ: .06, 'r̝': .09 };
export const leadOf = syl => (syl ? syl.on.reduce((a, p, i) => a + (LEN[p] || .08) * (i < syl.on.length - 1 ? .8 : 1) * 1.15, 0) : 0);
