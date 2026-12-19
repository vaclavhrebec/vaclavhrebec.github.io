// Lists the words of all Latin readings that the engine cannot analyse (with vocab-7 and rare-3 included).
const fs = require('fs'), path = require('path');
const L = require('../latinum/engine.js'); global.window = {};
const dir = path.join(__dirname, '..', 'latinum', 'data');
const load = f => new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(global.window);
fs.readdirSync(dir).filter(f => /^(vocab|rare).*\.js$/.test(f)).sort().forEach(load);
fs.readdirSync(dir).filter(f => /^texts\d*\.js$/.test(f)).sort().forEach(load);
const idx = new L.Index(); let id = 0;
global.window.FV.forEach(b => L.parseVocab(b.text, b.tier, id).forEach(e => { id++; try { idx.add(e); } catch (x) {} }));
const miss = {}, cap = {}; let tot = 0, bad = 0;
global.window.FONTES_TEXTS.forEach(t => t.lines.forEach(l => L.tokenize(l[0]).forEach(tk => { if (!tk.w) return; tot++; if (!(idx.analyze(tk.w) || []).length) { bad++; const k = L.key(tk.w); miss[k] = (miss[k] || 0) + 1; if (/^[A-Z]/.test(tk.w)) cap[k] = (cap[k] || 0) + 1; } })));
console.log('tokens', tot, 'unresolved tokens', bad, 'distinct', Object.keys(miss).length);
fs.writeFileSync('/tmp/miss.json', JSON.stringify(Object.entries(miss).sort((a, b) => b[1] - a[1]).map(([k, c]) => [k, c, cap[k] || 0])));
