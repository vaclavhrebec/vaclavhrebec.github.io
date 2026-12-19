// prints untranslated Latin readings for translation: node tools/tr_dump.js id1 id2 ...
global.window = {}; const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'latinum', 'data');
fs.readdirSync(dir).filter(f => /^texts\d*\.js$/.test(f)).forEach(f => new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(window));
process.argv.slice(2).forEach(id => { const t = window.FONTES_TEXTS.find(x => x.id === id); if (!t) return console.log('NO', id); console.log('### ' + id + ' | ' + t.author + ', ' + t.work + ' | ' + t.lines.length + ' lines'); t.lines.forEach((l, i) => console.log(i + ': ' + l[0] + '  [' + (l[2] || '') + ']')); });
