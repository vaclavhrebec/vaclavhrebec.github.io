// Finds the words of all Latin readings that the Fontes engine cannot analyse and fills the gaps from Whitaker's Words
// (candidates in /tmp/wh.json from tools/whitaker_convert.py). Writes latinum/data/vocab-7.js (tier 7, English glosses).
// usage: node tools/latin_fill.js [--json /tmp/wh.json] [--out vocab-7] [--only-lower] [--write]
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'vocab-7'), JSON_IN = arg('json', '/tmp/wh.json');
const fs = require('fs'), path = require('path');
const L = require('../latinum/engine.js');
global.window = {};
const dir = path.join(__dirname, '..', 'latinum', 'data');
const load = f => new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(global.window);
fs.readdirSync(dir).filter(f => /^(vocab|rare).*\.js$/.test(f) && f !== OUT + '.js').sort().forEach(load);
fs.readdirSync(dir).filter(f => /^texts\d*\.js$/.test(f)).sort().forEach(load);
const build = () => { const idx = new L.Index(); let id = 0; (global.window.FV || []).forEach(b => L.parseVocab(b.text, b.tier, id).forEach(e => { id++; try { idx.add(e); } catch (err) {} })); return idx; };
const idx = build();
const hk = (cls, parts) => cls.slice(0, 1) + ':' + parts.map(x => L.key(x)).join(',');
const have = new Set(); (global.window.FV || []).forEach(b => b.text.split('\n').forEach(l => { const p = l.split('|'); if (p.length > 2) have.add(hk(p[0].replace(/\..*/, ''), p[1].split(',').map(x => x.split(':')[0].trim()))); }));
const miss = {}, capc = {};
global.window.FONTES_TEXTS.forEach(t => t.lines.forEach(l => L.tokenize(l[0]).forEach(tk => { if (tk.w && !(idx.analyze(tk.w) || []).length) { const k = L.key(tk.w); miss[k] = (miss[k] || 0) + 1; if (/^[A-Z]/.test(tk.w)) capc[k] = (capc[k] || 0) + 1; } })));
Object.keys(miss).forEach(k => { if (process.argv.includes('--only-lower') && capc[k] && capc[k] * 2 >= miss[k]) delete miss[k]; });
const keys = Object.keys(miss);
console.log('distinct unresolved', keys.length, 'tokens', keys.reduce((a, k) => a + miss[k], 0));
const cand = JSON.parse(fs.readFileSync(JSON_IN, 'utf8'));
const byForm = new Map();
cand.forEach((c, i) => c.exp.forms.forEach(f => { const k = L.key(f[0]); if (!miss[k]) return; if (!byForm.has(k)) byForm.set(k, new Set()); byForm.get(k).add(i); }));
const FR = { A: 0, B: 1, C: 2, D: 3, E: 4 }, AG = { X: 0, C: 0, B: 1, A: 2, D: 1, E: 2, F: 3, G: 3, H: 3 };
const score = c => (FR[c.freq] === undefined ? 5 : FR[c.freq]) * 10 + (c.exp.src === 'O' ? 0 : 2) + (AG[c.exp.age] || 0);
// greedy cover: the candidate that explains the most token occurrences of still-unresolved forms (ties: commoner first)
const covered = new Set(), pick = [];
const forms = i => [...new Set(cand[i].exp.forms.map(f => L.key(f[0])))].filter(k => miss[k]);
const pool = new Set(); byForm.forEach(s => s.forEach(i => pool.add(i)));
let rounds = 0;
while (rounds++ < 20000) {
  let best = -1, bs = 0, bsc = 1e9;
  pool.forEach(i => { let s = 0; forms(i).forEach(k => { if (!covered.has(k)) s += miss[k] + 0.01; }); if (s > bs || (s === bs && s > 0 && score(cand[i]) < bsc)) { best = i; bs = s; bsc = score(cand[i]); } });
  if (best < 0 || bs <= 0) break;
  pool.delete(best); forms(best).forEach(k => covered.add(k)); pick.push(best);
}
const left = keys.filter(k => !covered.has(k));
console.log('lemmas picked', pick.length, 'forms covered', covered.size, 'not in Whitaker', left.length, 'tokens left', left.reduce((a, k) => a + miss[k], 0));
fs.writeFileSync('/tmp/not_in_whitaker.json', JSON.stringify(left.sort((a, b) => miss[b] - miss[a]).map(k => [k, miss[k]])));
// skip lemmas already present in the vocabulary under the same part of speech
const lines = [], lines8 = []; let dup = 0;
pick.forEach(i => { const c = cand[i]; const cls = c.line.split('|')[0], lem = c.line.split('|')[1].split(',')[0]; const key = hk(cls.replace(/\..*/, ''), c.line.split('|')[1].split(',').map(x => x.trim())); if (have.has(key)) { dup++; if (process.argv.includes('--show-dup')) console.log('DUP', c.line.slice(0, 60), forms(i).slice(0, 4).join(',')); return; } have.add(key); (/[ABCD]/.test(c.freq) ? lines : lines8).push(c.line.replace(/\|?$/, '') + '||||'); });
console.log('new lines', lines.length, 'skipped as already present', dup);
if (process.argv.includes('--write')) {
  const hdr = '/* Fontes · further vocabulary needed so that every word of the readings can be looked up (tier 7: ordinary words; tier 8: rare words).\n   Chosen by tools/latin_fill.js from William Whitaker\'s WORDS (DICTLINE.GEN / INFLECTS.LAT; free for any use with credit).\n   English glosses are shortened from the same source; the other four languages fall back to English. */\n';
  const blk = (t, a) => '(window.FV = window.FV || []).push({ tier: ' + t + ', text: `\n' + a.join('\n').replace(/`/g, "'") + '\n` });\n';
  fs.writeFileSync(path.join(dir, OUT + '.js'), hdr + (lines.length ? blk(7, lines) : '') + (lines8.length ? blk(8, lines8) : ''));
  console.log('written', OUT, lines.length, lines8.length);
}
