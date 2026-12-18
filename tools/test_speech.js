/* Regression tests for the speech of Latinum and Hellenika: node tools/test_speech.js */
const assert = require('assert'), P = require('../latinum/pron.js'), R = require('../rhet.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const rs = (w, sch, st) => P.respell(w, sch, null, st);
/* Spanish voices read "ch" as [tʃ]: it must never stand for /k/ */
for (const w of ['faciam', 'caesar', 'nec', 'hic', 'doctus', 'centum', 'ecclesia'])
  ok(!/ch/.test(rs(w, 'cla', 'es')), 'cla/es ' + w + ' -> ' + rs(w, 'cla', 'es'));
ok(!/ch/.test(rs('nec', 'ecc', 'es')) && !/ch$/.test(rs('nec', 'ecc', 'it')), 'final c is k');
ok(/^m.?iki$|^m.?ki$/.test(rs('mihi', 'ecc', 'it').replace(/[ìí]/, 'i')) && /kil$/.test(rs('nihil', 'ecc', 'it')), 'ecclesiastical mihi/nihil');
ok(/ti/.test(rs('hostium', 'ecc', 'it')) && !/zi/.test(rs('hostium', 'ecc', 'it')), 'ti after s stays ti');
ok(/zi/.test(rs('gratia', 'ecc', 'it')), 'gratia -> zi');
ok(/gü/.test(rs('sanguine', 'cla', 'es')), 'Spanish needs gü');
ok(/ss/.test(rs('casa', 'cla', 'it')), 'no voiced s between vowels');
/* clauses and pauses */
const cl = (t, o) => R.split(t, o).map(c => c.t + '|' + c.p).join(' / ');
ok(cl('Odi et amo. Quare id faciam, fortasse requiris.') === 'Odi et amo|. / Quare id faciam|, / fortasse requiris|.', cl('Odi et amo. Quare id faciam, fortasse requiris.'));
ok(cl('C. Iulius Caesar, cum esset consul, M. Crassum rogavit: quid vis?') === 'C. Iulius Caesar|, / cum esset consul|, / M. Crassum rogavit|: / quid vis|?', 'abbreviations');
ok(cl('τί οὖν; ἀλλ’ ὅμως · ἔστι.', { greek: true }) === 'τί οὖν|? / ἀλλ’ ὅμως|· / ἔστι|.', 'greek ; and ·');
ok(cl('οὐκ ἂν εἴη·[0] ὅστις', { greek: true }) === 'οὐκ ἂν εἴη|· / ὅστις|', 'footnote marker is not spoken');
const pl = R.plan(['Gallia est omnis divisa in partes tres, quarum unam incolunt Belgae.', 'Hi omnes lingua differunt.']);
ok(pl.every(p => p.pause >= 0) && pl[pl.length - 1].pause === 0, 'plan pauses');
ok(pl.find(p => p.p === '.').pause > pl.find(p => p.p === ',').pause, 'full stop longer than comma');
ok(pl.find(p => p.p === '.').pitch < pl.find(p => p.p === ',').pitch, 'fall at the stop, rise at the comma');
console.log('speech tests passed:', n);
