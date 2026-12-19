// Checks that every translation in data/tr-texts-*.js has exactly one English line for each Latin line; prints coverage.
global.window = {}; const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'latinum', 'data');
fs.readdirSync(dir).filter(f => /^texts\d*\.js$/.test(f)).forEach(f => new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(window));
fs.readdirSync(dir).filter(f => /^tr-texts-\d+\.js$/.test(f)).sort().forEach(f => new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(window));
let bad = 0, ok = 0, words = 0, all = 0;
window.FONTES_TEXTS.forEach(t => { const w = t.lines.reduce((a, l) => a + l[0].split(/\s+/).length, 0); all += w; const tr = (window.FONTES_TR || {})[t.id]; if (tr) { if (tr.length !== t.lines.length || tr.some(x => !x || !x.trim())) { bad++; console.log('MISMATCH', t.id, tr.length, 'vs', t.lines.length); } else { ok++; words += w; } } else if (t.lines.some(l => l[1])) { ok++; words += w; } });
Object.keys(window.FONTES_TR || {}).forEach(id => { if (!window.FONTES_TEXTS.some(t => t.id === id)) { bad++; console.log('UNKNOWN id', id); } });
console.log('readings with translation', ok, 'of', window.FONTES_TEXTS.length, '| words', words, 'of', all, '| problems', bad);
process.exit(bad ? 1 : 0);
