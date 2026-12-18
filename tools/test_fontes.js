// Coverage test: every token of every reading must resolve through vocabulary + engine.
const fs = require('fs'), path = require('path');
const L = require('../latinum/engine.js');
global.window = {};
const dir = path.join(__dirname, '..', 'latinum', 'data');
fs.readdirSync(dir).filter(f => /^(vocab|rare).*\.js$/.test(f)).sort().forEach(f => new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(global.window));
['texts.js','texts2.js','texts3.js','texts4.js','texts5.js','texts6.js'].forEach(f => { if (fs.existsSync(path.join(dir, f))) new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(global.window); });
const idx = new L.Index(), seen = {}; let id = 0, bad = 0;
(global.window.FV || []).forEach(b => L.parseVocab(b.text, b.tier, id).forEach(e => { id++; const kk = e.pos + ':' + e.lemma; if (seen[kk]) { console.log('DUP', kk); bad++; return; } seen[kk] = 1; try { idx.add(e); } catch (err) { console.log('ERR', e.lemma, err.message); bad++; } }));
console.log('entries', idx.entries.length);
const miss = {};
global.window.FONTES_TEXTS.forEach(t => t.lines.forEach(l => L.tokenize(l[0]).forEach(tk => { if (tk.w && !(idx.analyze(tk.w) || []).length) { (miss[tk.w.toLowerCase()] = miss[tk.w.toLowerCase()] || new Set()).add(t.id); } })));
const keys = Object.keys(miss).sort();
console.log('unresolved', keys.length);
keys.forEach(k => console.log(k, [...miss[k]].join(',')));
process.exit(bad ? 1 : 0);
