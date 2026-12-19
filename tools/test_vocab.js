// Loads every vocabulary file the way the app does and reports entries that the engine cannot build (they would break the app).
const fs = require('fs'), path = require('path');
const L = require('../latinum/engine.js'); global.window = {};
const dir = path.join(__dirname, '..', 'latinum', 'data');
let bad = 0, n = 0;
fs.readdirSync(dir).filter(f => /^(vocab|rare).*\.js$/.test(f)).sort().forEach(f => {
  new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(global.window);
});
const idx = new L.Index(); let id = 0;
global.window.FV.forEach(b => {
  let ents; try { ents = L.parseVocab(b.text, b.tier, id); } catch (e) { console.log('PARSE', b.tier, e.message); bad++; return; }
  ents.forEach(e => { id++; n++; try { idx.add(e); } catch (x) { bad++; console.log('ADD', e.cls + '|' + e.parts.join(','), x.message); } });
});
console.log('entries', n, 'errors', bad);
process.exit(bad ? 1 : 0);
