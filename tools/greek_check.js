// Lists the lemmas of the Hellenika readings that have no entry (gloss) in GRC_VOCAB; names (capital initial) are counted separately.
const fs = require('fs'), path = require('path');
global.window = {}; global.document = {};
const dir = path.join(__dirname, '..', 'hellenika', 'data');
['vocab.js', 'vocab-2.js', 'texts.js', 'texts2.js', 'texts3.js'].forEach(f => new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(global.window));
const have = new Set(); global.window.GRC_VOCAB.split('\n').forEach(l => { const p = l.split('|'); if (p.length >= 5 && p[0]) have.add(p[0]); });
const miss = {}, nm = {}; let tot = 0, bad = 0, badn = 0;
global.window.GRC_TEXTS.forEach(t => t.s.forEach(s => s.forEach(z => { if (z[2].charAt(0) === 'u') return; tot++; const l = z[1]; if (have.has(l)) return; const c = l.normalize('NFD').charAt(0); if (c !== c.toLowerCase()) { badn++; nm[l] = (nm[l] || 0) + 1; return; } bad++; miss[l] = (miss[l] || 0) + 1; })));
console.log('tokens', tot, 'lemma without gloss', bad, 'distinct', Object.keys(miss).length, '| names', badn, 'distinct', Object.keys(nm).length);
fs.writeFileSync('/tmp/gr_miss.json', JSON.stringify(Object.entries(miss).sort((a, b) => b[1] - a[1])));
fs.writeFileSync('/tmp/gr_names.json', JSON.stringify(Object.entries(nm).sort((a, b) => b[1] - a[1])));
