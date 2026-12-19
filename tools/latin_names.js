// Generates tier-9 entries (latinum/data/rare-3.js) for proper names (and other forms that the vocabulary lacks) in the readings.
// For each unresolved form several declension guesses are made; each guess is verified with the engine; a greedy cover keeps the fewest lemmas.
// usage: node tools/latin_names.js [--write]
const fs = require('fs'), path = require('path');
const L = require('../latinum/engine.js'); global.window = {};
const dir = path.join(__dirname, '..', 'latinum', 'data');
const load = f => new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(global.window);
fs.readdirSync(dir).filter(f => /^(vocab|rare).*\.js$/.test(f) && f !== 'rare-3.js').sort().forEach(load);
fs.readdirSync(dir).filter(f => /^texts\d*\.js$/.test(f)).sort().forEach(load);
const idx = new L.Index(); let id = 0;
global.window.FV.forEach(b => L.parseVocab(b.text, b.tier, id).forEach(e => { id++; try { idx.add(e); } catch (x) {} }));
const miss = {}, cap = {}, rawf = {};
global.window.FONTES_TEXTS.forEach(t => t.lines.forEach(l => L.tokenize(l[0]).forEach(tk => { if (!tk.w) return; if (!(idx.analyze(tk.w) || []).length) { const k = L.key(tk.w); miss[k] = (miss[k] || 0) + 1; if (/^[A-Z]/.test(tk.w)) cap[k] = (cap[k] || 0) + 1; if (!rawf[k] || /^[A-Z]/.test(tk.w)) rawf[k] = tk.w; } })));
const ROMAN = /^[ivxlcdm]+$/;
const names = Object.keys(miss).filter(k => cap[k] && cap[k] * 2 >= miss[k] && !ROMAN.test(k) && k.length > 2 && !/^(kal|kalend|id|non|nonae)/.test(k));
console.log('name-like forms', names.length);
const T = fs.existsSync(path.join(__dirname, 'names_en.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'names_en.json'), 'utf8')) : {};
const C = s => s.charAt(0).toUpperCase() + s.slice(1);
// candidate lemmas: [cls, nominative, genitive]
const cands = new Map();
const add = (cls, nom, gen) => { if (nom.length < 2) return; const k = cls + '|' + nom + ',' + gen; if (!cands.has(k)) cands.set(k, { cls, nom, gen, line: cls + '|' + C(nom) + ',' + C(gen) }); };
names.forEach(k => {
  let m;
  if ((m = /^(.*)(us|i|o|um|orum|is|os)$/.exec(k))) { const s = m[1]; add('n2m', s + 'us', s + 'i'); add('n2n', s + 'um', s + 'i'); add('n2m.pl', s + 'i', s + 'orum'); add('n2n.pl', s + 'a', s + 'orum'); if (/er$/.test(s)) { add('n2m', s, s + 'i'); } if (/r$/.test(s)) add('n2m', s, s.replace(/([^aeiou])er$/, '$1r') + 'i'); }
  if ((m = /^(.*)(a|ae|am|as|arum|is|e)$/.exec(k))) { const s = m[1]; add('n1f', s + 'a', s + 'ae'); add('n1m', s + 'a', s + 'ae'); add('n1f.pl', s + 'ae', s + 'arum'); add('n1m.pl', s + 'ae', s + 'arum'); }
  if ((m = /^(.*)(em|is|i|e|es|um|ibus|ium|e)$/.exec(k))) { const s = m[1]; add('n3m', s, s + 'is'); add('n3f', s, s + 'is'); add('n3m', s + 'es', s + 'is'); add('n3m', s.replace(/([a-z])$/, '$1'), s + 'is'); if (/t$/.test(s)) add('n3m', s.slice(0, -1) + 's', s + 'is');
  if (/(on|in)$/.test(s)) { add('n3m', s.slice(0, -1) + 'o', s + 'is'); add('n3f', s.slice(0, -1) + 'o', s + 'is'); } if (/(tat|tut)$/.test(s)) add('n3f', s + 's', s + 'is'); add('n3m.pl', s + 'es', s + 'um'); add('n3m.pl', s + 'es', s + 'ium'); if (/[ai]$/.test(s) === false) add('n3n', s, s + 'is'); }
  if ((m = /^(.*)(us|u|ui|ibus)$/.exec(k))) { add('n4m', m[1] + 'us', m[1] + 'us'); }
  if ((m = /^(.*)(es|ei|em|e)$/.exec(k)) && !/i$/.test(m[1])) add('n5f', m[1] + 'es', m[1] + 'ei');
  if ((m = /^(.*)(os|on|ou|o)$/.exec(k))) { add('n2m', m[1] + 'os', m[1] + 'i'); }
});
const manual = fs.readFileSync(path.join(__dirname, 'names_manual.txt'), 'utf8').split('\n').filter(Boolean).map(l => { const f = l.split('|'); return { cls: f[0], nom: f[1].split(',')[0].toLowerCase(), line: f[0] + '|' + f[1], en: f[2], manual: true }; });
console.log('candidates', cands.size, 'manual', manual.length);
// verify
const small = new L.Index(); const cl = [...manual, ...cands.values()]; let cid = 1e6;
const byCand = cl.map(c => { try { const ents = L.parseVocab(c.line + '|' + (c.en || 'x') + '|x|x|x|x|x', 9, cid++); ents.forEach(e => small.add(e)); c.e = ents[0]; } catch (x) { c.bad = true; } return c; });
const cover = new Map();
cl.forEach(c => { c.f = new Set(); });
const byEid = new Map(); cl.forEach(c => { if (c.e) byEid.set(c.e.id, c); });
names.forEach(k => { const r = small.analyze(k) || []; r.forEach(x => { const c = byEid.get(x.e.id); if (c) c.f.add(k); }); });
const PRI = { 'n2m': 0, 'n1f': 1, 'n3m': 2, 'n2n': 3, 'n1m': 4, 'n3f': 5, 'n4m': 6, 'n5f': 7, 'n2m.pl': 3, 'n1f.pl': 4, 'n1m.pl': 5, 'n2n.pl': 6, 'n3m.pl': 6, 'n3n': 6 };
const got = new Set(), pick = [];
for (;;) {
  let best = null, bs = 0;
  cl.forEach(c => { if (c.bad || c.used) return; let s = 0; c.f.forEach(k => { if (!got.has(k)) s += miss[k] + 0.1; }); if (c.manual) s += 5; s -= (PRI[c.cls] || 9) * 0.001; if (!c.manual && /^n3/.test(c.cls) && !/(o|es|is|l|r|x|s)$/.test(c.nom)) s -= 0.3; if (!c.manual && /^n2/.test(c.cls) && /(us|um|er|r)$/.test(c.nom) === false) s -= 0.3; if (s > bs) { bs = s; best = c; } });
  if (!best || bs < 0.05) break;
  best.used = 1; best.f.forEach(k => got.add(k)); pick.push(best);
}
console.log('lemmas', pick.length, 'forms covered', got.size, 'of', names.length);
const rest = names.filter(k => !got.has(k));
fs.writeFileSync('/tmp/names_rest.json', JSON.stringify(rest.map(k => [rawf[k], miss[k]])));
if (process.argv.includes('--write')) {
  const out = pick.map(c => c.manual ? c.line + '|' + c.en + '|||||name' : c.line + '|' + (T[C(c.nom)] || (c.line.split('|')[1].split(',')[0] + ' (proper name)')) + '|||||name');
  const hdr = '/* Fontes · proper names found in the readings (generated by tools/latin_names.js; the declension is deduced from the forms that occur). Used for analysis only, not for flashcards. */\n';
  fs.writeFileSync(path.join(dir, 'rare-3.js'), hdr + '(window.FV = window.FV || []).push({ tier: 9, text: `\n' + out.join('\n') + '\n` });\n');
  console.log('written rare-3.js', out.length);
}
if (process.argv.includes('--top')) { const n = +process.argv[process.argv.indexOf('--top') + 1] || 300; console.log(pick.map(c => { let s = 0; c.f.forEach(k => s += miss[k]); return [c.line.replace(/^[^|]*\|/, ''), s]; }).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x.join(':')).join('  ')); }
