/* Latinum · the Latin engine.
   From the principal parts of a word it makes every form (declensions, conjugations, participles, comparison, pronouns),
   and from a word in a text it finds the lemma and the form again. Works in the browser (window.Latin) and in Node (require).
   Spelling: u/v and i/j are written as in modern editions (v, i); comparison ignores macrons, v/u, j/i and case. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.Latin = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var CASES = ['nom', 'gen', 'dat', 'acc', 'abl', 'voc'];
  var LANGS = ['en', 'de', 'fr', 'cs', 'es'];

  function key(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i').replace(/v/g, 'u').replace(/^(con|in|ad|sub|ob)(p|m|l|r|c|t|f|g|s)/, function (m, a, b) { if (a === 'con' && /[pbm]/.test(b)) return 'com' + b; if (a === 'con' && b === 'l') return 'coll'; if (a === 'con' && b === 'm') return 'comm'; if (a === 'in' && /[pb]/.test(b)) return 'im' + b; if (a === 'in' && b === 'm') return 'imm'; if (a === 'ad' && b === 't') return 'att'; return m; });
  }
  function uniq(a) { var s = {}, r = []; a.forEach(function (x) { if (x && !s[x]) { s[x] = 1; r.push(x); } }); return r; }
  function cut(s, e) { return s.slice(-e.length) === e ? s.slice(0, -e.length) : s; }
  function ends(s, e) { return s.length >= e.length && s.slice(-e.length) === e; }
  function arr(x) { return Array.isArray(x) ? x : [x]; }

  /* ---------- nouns ---------- */
  var ND = {
    '1': [['a', 'ae', 'ae', 'am', 'a', 'a'], ['ae', 'arum', 'is', 'as', 'is', 'ae']],
    '2m': [[null, 'i', 'o', 'um', 'o', 'V'], ['i', 'orum', 'is', 'os', 'is', 'i']],
    '2n': [[null, 'i', 'o', null, 'o', null], ['a', 'orum', 'is', 'a', 'is', 'a']],
    '3': [[null, 'is', 'i', 'em', 'e', null], ['es', 'um', 'ibus', 'es', 'ibus', 'es']],
    '3i': [[null, 'is', 'i', 'em', 'e', null], ['es', 'ium', 'ibus', 'es', 'ibus', 'es']],
    '3n': [[null, 'is', 'i', null, 'e', null], ['a', 'um', 'ibus', 'a', 'ibus', 'a']],
    '3ni': [[null, 'is', 'i', null, 'i', null], ['ia', 'ium', 'ibus', 'ia', 'ibus', 'ia']],
    '4': [['us', 'us', 'ui', 'um', 'u', 'us'], ['us', 'uum', 'ibus', 'us', 'ibus', 'us']],
    '4n': [['u', 'us', 'u', 'u', 'u', 'u'], ['ua', 'uum', 'ibus', 'ua', 'ibus', 'ua']],
    '5': [['es', 'ei', 'ei', 'em', 'e', 'es'], ['es', 'erum', 'ebus', 'es', 'ebus', 'es']]
  };
  var GENSTRIP = { '1': 'ae', '2': 'i', '3': 'is', '4': 'us', '5': 'ei' };
  var PLSTRIP = { '1': 'arum', '2': 'orum', '3': 'um', '4': 'uum', '5': 'erum' };
  var IRR_N = {
    deus: { sg: ['deus', 'dei', 'deo', 'deum', 'deo', ['deus', 'dee']], pl: [['di', 'dei', 'dii'], ['deorum', 'deum'], ['dis', 'deis', 'diis'], 'deos', ['dis', 'deis', 'diis'], ['di', 'dei']] },
    domus: { sg: ['domus', ['domus', 'domi'], ['domui', 'domo'], 'domum', ['domo', 'domu'], 'domus'], pl: ['domus', ['domuum', 'domorum'], 'domibus', ['domos', 'domus'], 'domibus', 'domus'] },
    vis: { sg: ['vis', null, null, 'vim', 'vi', 'vis'], pl: ['vires', 'virium', 'viribus', ['vires', 'viris'], 'viribus', 'vires'] },
    bos: { sg: ['bos', 'bovis', 'bovi', 'bovem', 'bove', 'bos'], pl: ['boves', ['boum', 'bovum'], ['bobus', 'bubus'], 'boves', ['bobus', 'bubus'], 'boves'] },
    nemo: { sg: ['nemo', ['neminis', 'nullius'], 'nemini', 'neminem', ['nemine', 'nullo'], 'nemo'], pl: null },
    Iuppiter: { sg: ['Iuppiter', 'Iovis', 'Iovi', 'Iovem', 'Iove', 'Iuppiter'], pl: null },
    locus: { sg: ['locus', 'loci', 'loco', 'locum', 'loco', 'loce'], pl: [['loci', 'loca'], 'locorum', 'locis', ['locos', 'loca'], 'locis', ['loci', 'loca']] },
    iocus: { sg: ['iocus', 'ioci', 'ioco', 'iocum', 'ioco', 'ioce'], pl: [['ioci', 'ioca'], 'iocorum', 'iocis', ['iocos', 'ioca'], 'iocis', 'ioci'] },
    plus: { sg: [null, 'pluris', null, null, null, null], pl: [['plures', 'plura'], 'plurium', 'pluribus', ['plures', 'plura', 'pluris'], 'pluribus', null], extraSg: ['plus', 'plus', 'plure'] },
    senex: { sg: ['senex', 'senis', 'seni', 'senem', 'sene', 'senex'], pl: ['senes', 'senum', 'senibus', 'senes', 'senibus', 'senes'] },
    caro: { sg: ['caro', 'carnis', 'carni', 'carnem', 'carne', 'caro'], pl: ['carnes', 'carnium', 'carnibus', 'carnes', 'carnibus', 'carnes'] }
  };
  var FEM_ABUS = { filia: 1, dea: 1, liberta: 1, equa: 1, mula: 1, nata: 1 };

  function nounForms(e) {
    var out = [], p = e.cls.split('.'), m = /^n(\d)([mfn])(i?)$/.exec(p[0]), mods = p.slice(1), lem = e.parts[0], tmp;
    function add(form, c, n) { arr(form).forEach(function (f) { if (f) out.push({ form: f, f: { c: c, n: n, g: e.gender } }); }); }
    if (IRR_N[lem]) {
      var t = IRR_N[lem];
      ['sg', 'pl'].forEach(function (nn) { if (t[nn]) t[nn].forEach(function (x, i) { if (x) add(x, CASES[i], nn === 'sg' ? 's' : 'p'); }); });
      if (t.extraSg) { add('plus', 'nom', 's'); add('plus', 'acc', 's'); add('plure', 'abl', 's'); }
      return out;
    }
    if (p[0] === 'n0') { CASES.forEach(function (c) { add(lem, c, 's'); }); return out; }
    if (!m) throw new Error('bad noun class ' + e.cls + ' (' + lem + ')');
    var d = m[1], g = m[2], ist = !!m[3], plOnly = mods.indexOf('pl') >= 0, tab, stem;
    if (d === '1' || d === '5') tab = ND[d];
    else if (d === '2') tab = ND[g === 'n' ? '2n' : '2m'];
    else if (d === '3') tab = ND[g === 'n' ? (ist ? '3ni' : '3n') : (ist ? '3i' : '3')];
    else tab = ND[g === 'n' ? '4n' : '4'];
    if (plOnly) { stem = ends(e.parts[1], 'ium') ? cut(e.parts[1], 'ium') : cut(e.parts[1], PLSTRIP[d]); if (d === '3' && ist && ends(e.parts[1], 'ium')) stem = cut(e.parts[1], 'ium'); }
    else stem = cut(e.parts[1], GENSTRIP[d]);
    if (!plOnly) {
      tab[0].forEach(function (en, i) {
        var f;
        if (en === null) f = lem;
        else if (en === 'V') f = ends(lem, 'ius') ? stem : (ends(lem, 'us') ? stem + 'e' : lem);
        else f = stem + en;
        if (d === '2' && g !== 'n' && !ends(lem, 'us') && (i === 0 || i === 5)) f = lem;
        if (d === '2' && g !== 'n' && ends(lem, 'us') && i === 0) f = lem;
        var alts = [f];
        if (d === '1' && i === 4 && FEM_ABUS[lem]) alts = [f];
        add(alts, CASES[i], 's');
      });
    }
    tab[1].forEach(function (en, i) {
      var f = stem + en;
      if (plOnly && i === 0) f = e.parts[0];
      if (d === '1' && i === 2 && FEM_ABUS[lem]) f = [f, stem + 'abus'];
      if (d === '3' && g !== 'n' && !ist && i === 3) f = f; /* acc. pl. -es */
      if (d === '3' && ist && g !== 'n' && i === 3) f = [f, stem + 'is'];
      add(f, CASES[i], 'p');
    });
    if (d === '2' && g !== 'n' && (lem === 'deus')) { /* handled above */ }
    return out;
  }

  /* ---------- adjectives (and participles, comparison) ---------- */
  var IRR_COMP = {
    bonus: ['melior', 'melius', 'optim'], malus: ['peior', 'peius', 'pessim'], magnus: ['maior', 'maius', 'maxim'],
    parvus: ['minor', 'minus', 'minim'], multus: ['plus', 'plus', 'plurim'], senex: ['senior', 'senius', 'maxim'],
    iuvenis: ['iunior', 'iunius', 'minim'], vetus: ['vetustior', 'vetustius', 'veterrim'], dexter: ['dexterior', 'dexterius', 'dextim'],
    exterus: ['exterior', 'exterius', 'extrem'], inferus: ['inferior', 'inferius', 'infim'], superus: ['superior', 'superius', 'supremsumm'],
    posterus: ['posterior', 'posterius', 'postrem'], propinquus: ['propinquior', 'propinquius', 'proxim']
  };
  var NOCOMP = { unus: 1, duo: 1, tres: 1, solus: 1, totus: 1, ullus: 1, nullus: 1, alius: 1, alter: 1, uter: 1, neuter: 1, meus: 1, tuus: 1, suus: 1, noster: 1, vester: 1, primus: 1, secundus: 1, tertius: 1, quartus: 1, quintus: 1, sextus: 1, septimus: 1, octavus: 1, nonus: 1, decimus: 1, ultimus: 1, extremus: 1, summus: 1, infimus: 1, imus: 1, medius: 1, proximus: 1, optimus: 1, maximus: 1, minimus: 1, pessimus: 1, plurimus: 1, mortuus: 1, vivus: 1, aeternus: 1, perpetuus: 1, omnis: 1, ipse: 1, idem: 1, unicus: 1, praesens: 1, absens: 1, futurus: 1, nostri: 1 };

  /* adjective endings: [nom, gen, dat, acc, abl, voc] x sg / pl for each gender */
  var AD12 = {
    m: [['US', 'i', 'o', 'um', 'o', 'VOC'], ['i', 'orum', 'is', 'os', 'is', 'i']],
    f: [['a', 'ae', 'ae', 'am', 'a', 'a'], ['ae', 'arum', 'is', 'as', 'is', 'ae']],
    n: [['UM', 'i', 'o', 'UM', 'o', 'UM'], ['a', 'orum', 'is', 'a', 'is', 'a']]
  };
  var AD3 = {
    mf: [[null, 'is', 'i', 'em', 'i', null], ['es', 'ium', 'ibus', 'es', 'ibus', 'es']],
    n: [[null, 'is', 'i', null, 'i', null], ['ia', 'ium', 'ibus', 'ia', 'ibus', 'ia']]
  };
  var AD3C = {
    mf: [[null, 'is', 'i', 'em', 'e', null], ['es', 'um', 'ibus', 'es', 'ibus', 'es']],
    n: [[null, 'is', 'i', null, 'e', null], ['a', 'um', 'ibus', 'a', 'ibus', 'a']]
  };
  var PRONADJ = { unus: 1, solus: 1, totus: 1, ullus: 1, nullus: 1, alius: 1, alter: 1, uter: 1, neuter: 1, uterque: 1 };

  /* returns [{form, f:{c,n,g}}] for an adjective given as {type, parts, ptc} */
  function adjForms(a) {
    var out = [], pr = a.parts, t = a.type;
    function add(form, c, n, g) { arr(form).forEach(function (x) { if (x) out.push({ form: x, f: { c: c, n: n, g: g } }); }); }
    if (t === '12' || t === '12p') {
      var stem = cut(pr[1], 'a'), m0 = pr[0], n0 = pr[2];
      ['m', 'f', 'n'].forEach(function (g) {
        AD12[g][0].forEach(function (en, i) {
          var f;
          if (en === 'US') f = m0;
          else if (en === 'UM') f = n0;
          else if (en === 'VOC') f = ends(m0, 'ius') && a.vocI ? stem + 'i' : (ends(m0, 'us') ? stem + 'e' : m0);
          else f = stem + en;
          if (t === '12p' && (i === 1)) f = stem + 'ius';
          if (t === '12p' && i === 2) f = stem + 'i';
          if (m0 === 'alius' && i === 1) f = ['alterius', 'alius'];
          if (g === 'm' && i === 5 && m0 === 'meus') f = 'mi';
          if (g === 'm' && ends(m0, 'ius') && i === 5 && !a.vocI) f = ends(m0, 'ius') ? stem + 'e' : f;
          if (g === 'm' && i === 5 && ends(m0, 'ius') && a.vocI) f = stem + 'i';
          add(f, CASES[i], 's', g);
        });
        AD12[g][1].forEach(function (en, i) { add(stem + en, CASES[i], 'p', g); });
      });
    } else if (t === '3' || t === '3c') {
      var T = t === '3' ? AD3 : AD3C, stem3, mfn, nn;
      if (pr.length === 3) { stem3 = cut(pr[1], 'is'); mfn = [pr[0], pr[1], pr[2]]; }
      else if (ends(pr[1], 'is') && pr[1] !== pr[0]) { stem3 = cut(pr[1], 'is'); mfn = [pr[0], pr[0], pr[0]]; }
      else { stem3 = cut(pr[0], 'is'); mfn = [pr[0], pr[0], pr[1]]; }
      ['m', 'f', 'n'].forEach(function (g, gi) {
        var tab = g === 'n' ? T.n : T.mf, nomf = mfn[gi];
        tab[0].forEach(function (en, i) {
          var f = en === null ? nomf : stem3 + en;
          if (g === 'm' && pr.length === 3 && i === 5) f = pr[0];
          if (a.ptc && i === 4) f = [stem3 + 'i', stem3 + 'e'];
          add(f, CASES[i], 's', g);
        });
        tab[1].forEach(function (en, i) {
          var f = stem3 + en;
          if (i === 3 && g !== 'n' && t === '3') f = [f, stem3 + 'is'];
          add(f, CASES[i], 'p', g);
        });
      });
    }
    return out;
  }

  function adjSpec(e) {
    var p = e.cls.split('.'), c = p[0];
    if (c === 'a12') return { type: PRONADJ[e.parts[0]] ? '12p' : '12', parts: e.parts, vocI: false };
    if (c === 'a12p') return { type: '12p', parts: e.parts };
    if (c === 'a3') return { type: '3', parts: e.parts };
    if (c === 'a3c') return { type: '3c', parts: e.parts };
    return null;
  }
  function compStem(e) {
    var pr = e.parts, c = e.cls.split('.')[0];
    if (c === 'a12') return cut(pr[1], 'a');
    if (pr.length === 3) return cut(pr[1], 'is');
    if (ends(pr[1], 'is') && pr[1] !== pr[0]) return cut(pr[1], 'is');
    return cut(pr[0], 'is');
  }
  function degreeForms(e) {
    var out = [], lem = e.parts[0], c = e.cls.split('.')[0], st = compStem(e), irr = IRR_COMP[lem];
    if (NOCOMP[lem] || e.mods.indexOf('nc') >= 0 || e.mods.indexOf('ptc') >= 0 || !(c === 'a12' || c === 'a3' || c === 'a3c')) return out;
    var compNomMF = irr ? irr[0] : st + 'ior', compNomN = irr ? irr[1] : st + 'ius';
    var cs = irr ? (irr[0] === 'minor' ? 'minor' : irr[0]) : st + 'ior';
    var stem = compNomMF === 'minor' ? 'minor' : (irr ? compNomMF : st + 'ior');
    if (lem === 'multus') return out;
    adjForms({ type: '3c', parts: [compNomMF, compNomN] }).forEach(function (x) { out.push({ form: x.form, f: { c: x.f.c, n: x.f.n, g: x.f.g, d: 'comp' } }); });
    /* the oblique stem of a comparative is the nominative + (i)s-ending without nom form change */
    var sup;
    if (irr) sup = irr[2] + 'us';
    else if (ends(lem, 'er')) sup = lem + 'rimus';
    else if (['facilis', 'difficilis', 'similis', 'dissimilis', 'humilis', 'gracilis'].indexOf(lem) >= 0) sup = cut(lem, 'is') + 'limus';
    else sup = st + 'issimus';
    var sparts = [sup, cut(sup, 'us') + 'a', cut(sup, 'us') + 'um'];
    adjForms({ type: '12', parts: sparts }).forEach(function (x) { out.push({ form: x.form, f: { c: x.f.c, n: x.f.n, g: x.f.g, d: 'sup' } }); });
    return out;
  }
  function advForm(e) {
    var lem = e.parts[0], c = e.cls.split('.')[0];
    if (e.mods.indexOf('ptc') >= 0 || NOCOMP[lem] && lem !== 'primus') return [];
    var special = { bonus: 'bene', malus: 'male', magnus: 'magnopere', parvus: 'paulum', multus: 'multum' };
    if (special[lem]) return [special[lem]];
    if (c === 'a12' && !PRONADJ[lem]) { var s = cut(e.parts[1], 'a'); return [s + 'e']; }
    if (c === 'a3') {
      if (e.parts.length === 3) return [cut(e.parts[1], 'is') + 'iter'];
      if (ends(e.parts[1], 'is') && e.parts[1] !== e.parts[0]) return [cut(e.parts[1], 'is') + 'er'];
      return [cut(e.parts[0], 'is') + 'iter'];
    }
    return [];
  }

  /* ---------- pronouns and other irregular paradigms ---------- */
  function P(s) { return s.split(' ').map(function (x) { return x === '-' ? null : x.split('/'); }); }
  var PRON = {
    ego: { sg: { '': P('ego mei mihi/mi me me -') }, pl: { '': P('nos nostri/nostrum nobis nos nobis -') } },
    tu: { sg: { '': P('tu tui tibi te te tu') }, pl: { '': P('vos vestri/vestrum vobis vos vobis -') } },
    sui: { sg: { '': P('- sui sibi se/sese se/sese -') }, pl: { '': P('- sui sibi se/sese se/sese -') } },
    is: { sg: { m: P('is eius ei eum eo -'), f: P('ea eius ei eam ea -'), n: P('id eius ei id eo -') }, pl: { m: P('ei/ii/i eorum eis/iis/is eos eis/iis/is -'), f: P('eae earum eis/iis/is eas eis/iis/is -'), n: P('ea eorum eis/iis/is ea eis/iis/is -') } },
    idem: { sg: { m: P('idem eiusdem eidem eundem eodem -'), f: P('eadem eiusdem eidem eandem eadem -'), n: P('idem eiusdem eidem idem eodem -') }, pl: { m: P('eidem/iidem/idem eorundem eisdem/iisdem/isdem eosdem eisdem/iisdem/isdem -'), f: P('eaedem earundem eisdem/iisdem eosdem eisdem/iisdem -'), n: P('eadem eorundem eisdem/iisdem eadem eisdem/iisdem -') } },
    hic: { sg: { m: P('hic huius huic hunc hoc -'), f: P('haec huius huic hanc hac -'), n: P('hoc huius huic hoc hoc -') }, pl: { m: P('hi horum his hos his -'), f: P('hae harum his has his -'), n: P('haec horum his haec his -') } },
    ille: { sg: { m: P('ille illius illi illum illo -'), f: P('illa illius illi illam illa -'), n: P('illud illius illi illud illo -') }, pl: { m: P('illi illorum illis illos illis -'), f: P('illae illarum illis illas illis -'), n: P('illa illorum illis illa illis -') } },
    iste: { sg: { m: P('iste istius isti istum isto -'), f: P('ista istius isti istam ista -'), n: P('istud istius isti istud isto -') }, pl: { m: P('isti istorum istis istos istis -'), f: P('istae istarum istis istas istis -'), n: P('ista istorum istis ista istis -') } },
    ipse: { sg: { m: P('ipse ipsius ipsi ipsum ipso -'), f: P('ipsa ipsius ipsi ipsam ipsa -'), n: P('ipsum ipsius ipsi ipsum ipso -') }, pl: { m: P('ipsi ipsorum ipsis ipsos ipsis -'), f: P('ipsae ipsarum ipsis ipsas ipsis -'), n: P('ipsa ipsorum ipsis ipsa ipsis -') } },
    qui: { sg: { m: P('qui cuius cui quem quo -'), f: P('quae cuius cui quam qua -'), n: P('quod cuius cui quod quo -') }, pl: { m: P('qui quorum quibus/quis quos quibus/quis -'), f: P('quae quarum quibus/quis quas quibus/quis -'), n: P('quae quorum quibus/quis quae quibus/quis -') } },
    quis: { sg: { m: P('quis cuius cui quem quo -'), f: P('quis cuius cui quem qua -'), n: P('quid cuius cui quid quo -') }, pl: { m: P('qui quorum quibus quos quibus -'), f: P('quae quarum quibus quas quibus -'), n: P('quae quorum quibus quae quibus -') } },
    aliquis: { sg: { m: P('aliquis/aliqui alicuius alicui aliquem aliquo -'), f: P('aliqua alicuius alicui aliquam aliqua -'), n: P('aliquid/aliquod alicuius alicui aliquid/aliquod aliquo -') }, pl: { m: P('aliqui aliquorum aliquibus aliquos aliquibus -'), f: P('aliquae aliquarum aliquibus aliquas aliquibus -'), n: P('aliqua aliquorum aliquibus aliqua aliquibus -') } },
    quidam: { sg: { m: P('quidam cuiusdam cuidam quendam quodam -'), f: P('quaedam cuiusdam cuidam quandam quadam -'), n: P('quiddam/quoddam cuiusdam cuidam quiddam/quoddam quodam -') }, pl: { m: P('quidam quorundam quibusdam quosdam quibusdam -'), f: P('quaedam quarundam quibusdam quasdam quibusdam -'), n: P('quaedam quorundam quibusdam quaedam quibusdam -') } },
    quisque: { sg: { m: P('quisque cuiusque cuique quemque quoque -'), f: P('quaeque cuiusque cuique quamque quaque -'), n: P('quidque/quodque cuiusque cuique quidque/quodque quoque -') }, pl: { m: P('quique quorumque quibusque quosque quibusque -'), f: P('quaeque quarumque quibusque quasque quibusque -'), n: P('quaeque quorumque quibusque quaeque quibusque -') } },
    quisquam: { sg: { m: P('quisquam cuiusquam cuiquam quemquam quoquam -'), f: P('quisquam cuiusquam cuiquam quamquam quaquam -'), n: P('quidquam/quicquam cuiusquam cuiquam quidquam/quicquam quoquam -') }, pl: {} },
    quicumque: { sg: { m: P('quicumque cuiuscumque cuicumque quemcumque quocumque -'), f: P('quaecumque cuiuscumque cuicumque quamcumque quacumque -'), n: P('quodcumque cuiuscumque cuicumque quodcumque quocumque -') }, pl: { m: P('quicumque quorumcumque quibuscumque quoscumque quibuscumque -'), f: P('quaecumque quarumcumque quibuscumque quascumque quibuscumque -'), n: P('quaecumque quorumcumque quibuscumque quaecumque quibuscumque -') } },
    quilibet: { sg: { m: P('quilibet cuiuslibet cuilibet quemlibet quolibet -'), f: P('quaelibet cuiuslibet cuilibet quamlibet qualibet -'), n: P('quidlibet/quodlibet cuiuslibet cuilibet quidlibet/quodlibet quolibet -') }, pl: { m: P('quilibet quorumlibet quibuslibet quoslibet quibuslibet -'), f: P('quaelibet quarumlibet quibuslibet quaslibet quibuslibet -'), n: P('quaelibet quorumlibet quibuslibet quaelibet quibuslibet -') } },
    quivis: { sg: { m: P('quivis cuiusvis cuivis quemvis quovis -'), f: P('quaevis cuiusvis cuivis quamvis quavis -'), n: P('quidvis/quodvis cuiusvis cuivis quidvis/quodvis quovis -') }, pl: { m: P('quivis quorumvis quibusvis quosvis quibusvis -'), f: P('quaevis quarumvis quibusvis quasvis quibusvis -'), n: P('quaevis quorumvis quibusvis quaevis quibusvis -') } },
    quisquis: { sg: { m: P('quisquis cuiuscuius cuicui quemquem quoquo -'), f: P('quisquis cuiuscuius cuicui quemquem quoquo -'), n: P('quidquid/quicquid cuiuscuius cuicui quidquid/quicquid quoquo -') }, pl: {} },
    duo: { sg: {}, pl: { m: P('duo duorum duobus duos/duo duobus -'), f: P('duae duarum duabus duas duabus -'), n: P('duo duorum duobus duo duobus -') } },
    ambo: { sg: {}, pl: { m: P('ambo amborum ambobus ambos/ambo ambobus -'), f: P('ambae ambarum ambabus ambas ambabus -'), n: P('ambo amborum ambobus ambo ambobus -') } },
    tres: { sg: {}, pl: { m: P('tres trium tribus tres/tris tribus -'), f: P('tres trium tribus tres/tris tribus -'), n: P('tria trium tribus tria tribus -') } },
    uterque: { sg: { m: P('uterque utriusque utrique utrumque utroque -'), f: P('utraque utriusque utrique utramque utraque -'), n: P('utrumque utriusque utrique utrumque utroque -') }, pl: { m: P('utrique utrorumque utrisque utrosque utrisque -'), f: P('utraeque utrarumque utrisque utrasque utrisque -'), n: P('utraque utrorumque utrisque utraque utrisque -') } }
  };
  function pronForms(e) {
    var t = PRON[e.parts[0]], out = [];
    if (!t) throw new Error('no pronoun table: ' + e.parts[0]);
    ['sg', 'pl'].forEach(function (nn) {
      var gs = t[nn];
      Object.keys(gs).forEach(function (g) {
        gs[g].forEach(function (alts, i) { if (alts) alts.forEach(function (f) { out.push({ form: f, f: { c: CASES[i], n: nn === 'sg' ? 's' : 'p', g: g || null } }); }); });
      });
    });
    return out;
  }

  /* ---------- verbs ---------- */
  var V = { '1': 'a', '2': 'e', '3': 'e', '3i': 'e', '4': 'i' };
  var INF = { '1': 'e', '2': 'e', '3': 'e', '3i': 'e', '4': 'i' };
  var IMPF_INFIX = { '1': 'ab', '2': 'eb', '3': 'eb', '3i': 'ieb', '4': 'ieb' };
  var PRES_A = {
    '1': ['o', 'as', 'at', 'amus', 'atis', 'ant'], '2': ['eo', 'es', 'et', 'emus', 'etis', 'ent'], '3': ['o', 'is', 'it', 'imus', 'itis', 'unt'],
    '3i': ['io', 'is', 'it', 'imus', 'itis', 'iunt'], '4': ['io', 'is', 'it', 'imus', 'itis', 'iunt']
  };
  var PRES_P = {
    '1': ['or', 'aris', 'atur', 'amur', 'amini', 'antur'], '2': ['eor', 'eris', 'etur', 'emur', 'emini', 'entur'], '3': ['or', 'eris', 'itur', 'imur', 'imini', 'untur'],
    '3i': ['ior', 'eris', 'itur', 'imur', 'imini', 'iuntur'], '4': ['ior', 'iris', 'itur', 'imur', 'imini', 'iuntur']
  };
  var FUT_A = {
    '1': ['abo', 'abis', 'abit', 'abimus', 'abitis', 'abunt'], '2': ['ebo', 'ebis', 'ebit', 'ebimus', 'ebitis', 'ebunt'], '3': ['am', 'es', 'et', 'emus', 'etis', 'ent'],
    '3i': ['iam', 'ies', 'iet', 'iemus', 'ietis', 'ient'], '4': ['iam', 'ies', 'iet', 'iemus', 'ietis', 'ient']
  };
  var FUT_P = {
    '1': ['abor', 'aberis', 'abitur', 'abimur', 'abimini', 'abuntur'], '2': ['ebor', 'eberis', 'ebitur', 'ebimur', 'ebimini', 'ebuntur'], '3': ['ar', 'eris', 'etur', 'emur', 'emini', 'entur'],
    '3i': ['iar', 'ieris', 'ietur', 'iemur', 'iemini', 'ientur'], '4': ['iar', 'ieris', 'ietur', 'iemur', 'iemini', 'ientur']
  };
  var SUB_A = {
    '1': ['em', 'es', 'et', 'emus', 'etis', 'ent'], '2': ['eam', 'eas', 'eat', 'eamus', 'eatis', 'eant'], '3': ['am', 'as', 'at', 'amus', 'atis', 'ant'],
    '3i': ['iam', 'ias', 'iat', 'iamus', 'iatis', 'iant'], '4': ['iam', 'ias', 'iat', 'iamus', 'iatis', 'iant']
  };
  var SUB_P = {
    '1': ['er', 'eris', 'etur', 'emur', 'emini', 'entur'], '2': ['ear', 'earis', 'eatur', 'eamur', 'eamini', 'eantur'], '3': ['ar', 'aris', 'atur', 'amur', 'amini', 'antur'],
    '3i': ['iar', 'iaris', 'iatur', 'iamur', 'iamini', 'iantur'], '4': ['iar', 'iaris', 'iatur', 'iamur', 'iamini', 'iantur']
  };
  var IMP = { '1': ['a', 'ate', 'ato', 'atote', 'anto'], '2': ['e', 'ete', 'eto', 'etote', 'ento'], '3': ['e', 'ite', 'ito', 'itote', 'unto'], '3i': ['e', 'ite', 'ito', 'itote', 'iunto'], '4': ['i', 'ite', 'ito', 'itote', 'iunto'] };
  var PINF = { '1': 'ari', '2': 'eri', '3': 'i', '3i': 'i', '4': 'iri' };
  var E_IMPF = ['m', 's', 't', 'mus', 'tis', 'nt'], E_IMPFP = ['r', 'ris', 'tur', 'mur', 'mini', 'ntur'];
  var PF = { perf: ['i', 'isti', 'it', 'imus', 'istis', ['erunt', 'ere']], plupf: ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'], futperf: ['ero', 'eris', 'erit', 'erimus', 'eritis', 'erint'], sperf: ['erim', 'eris', 'erit', 'erimus', 'eritis', 'erint'], splupf: ['issem', 'isses', 'isset', 'issemus', 'issetis', 'issent'] };
  var SUMF = {
    pres: ['sum', 'es', 'est', 'sumus', 'estis', 'sunt'], impf: ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'], fut: ['ero', 'eris', 'erit', 'erimus', 'eritis', 'erunt'],
    spres: ['sim', 'sis', 'sit', 'simus', 'sitis', 'sint'], simpf: ['essem', 'esses', 'esset', 'essemus', 'essetis', 'essent']
  };
  var ESS = { // forms of sum used for the periphrastic perfect passive
    perf: SUMF.pres, plupf: SUMF.impf, futperf: SUMF.fut, sperf: SUMF.spres, splupf: SUMF.simpf
  };

  function wrap(x) { return arr(x).filter(Boolean); }
  function mkRow(stem, ends_) { return ends_.map(function (en) { return arr(en).map(function (x) { return stem + x; }); }); }

  function contract(pstem, row) { /* amavisti -> amasti etc. */
    var alt = [];
    row.forEach(function (cell) {
      cell.forEach(function (f) {
        var m = /^(.*?)(a|e|o|i)v(i(?:s|ss)\w*|e(?:r|ru)\w*)$/.exec(f), g;
        if (!m || m[1] + m[2] + 'v' !== f.slice(0, m[1].length + m[2].length + 1)) return;
        var v = m[2], rest = m[3];
        if (rest.charAt(0) === 'i' && /^is/.test(rest)) g = m[1] + v + rest.slice(1);
        else if (rest.charAt(0) === 'e' && rest.charAt(1) === 'r') g = v === 'i' ? m[1] + v + rest : m[1] + v + rest;
        if (g && g !== f) alt.push(g);
      });
    });
    return alt;
  }
  /* contracted perfects: amavisti > amasti, amaverunt > amarunt, audivisti > audisti, audiverunt > audierunt, novisse > nosse */
  var CONTR_STEM = '';
  function addContr(row) {
    if (!/(av|ev|iv|nov)$/.test(CONTR_STEM)) return row;
    return row.map(function (cell) {
      var ex = [];
      cell.forEach(function (f) {
        var m;
        if (/vere$/.test(f)) return;
        if ((m = /^(.*(?:[ae]|no))vi(s.*)$/.exec(f))) ex.push(m[1] + m[2]);
        else if ((m = /^(.*(?:[ae]|no))ve(r.*)$/.exec(f))) ex.push(m[1] + m[2]);
        else if ((m = /^(.*i)vi(s.*)$/.exec(f))) ex.push(m[1] + m[2]);
        else if ((m = /^(.*i)v(er.*)$/.exec(f))) ex.push(m[1] + m[2]);
      });
      return uniq(cell.concat(ex));
    });
  }
  function addContrOld(row) {
    return row.map(function (cell) {
      var extra = [];
      cell.forEach(function (f) {
        var m = /^(.*)([aeo])v(is|iss|er)(.*)$/.exec(f);
        if (m) extra.push(m[1] + m[2] + (m[3] === 'er' ? 'r' + m[4] : 's' + m[3].slice(1) + m[4]));
        else { var m2 = /^(.*)iv(is|iss)(.*)$/.exec(f); if (m2) extra.push(m2[1] + 'i' + m2[2].slice(1) + m2[3] ? m2[1] + 'i' + m2[2].slice(1) + m2[3] : ''); var m3 = /^(.*)iv(er)(.*)$/.exec(f); if (m3) extra.push(m3[1] + 'ie' + 'r' + m3[3]); }
      });
      return uniq(cell.concat(extra));
    });
  }
  function pstemOf(e) { var t = e.parts[2]; return ends(t, 'i') ? cut(t, 'i') : t; }
  function supStem(e) {
    var s = e.parts[3];
    if (!s || s === '-') return null;
    if (ends(s, 'um')) return cut(s, 'um');
    if (ends(s, 'urus')) return cut(s, 'urus');
    return cut(s, 'us');
  }

  var VPREF = function (lem, base) { return lem.slice(0, lem.length - base.length); };

  /* the irregular verbs: sum, possum, eo, fero, volo, nolo, malo, fio */
  function irregular(e) {
    var lem = e.parts[0], C = { act: { ind: {}, sub: {}, imp: {} }, pas: { ind: {}, sub: {}, imp: {} }, inf: {}, ptc: {}, special: true };
    function row(a) { return a.map(function (x) { return arr(x); }); }
    function simple(forms) { return forms.map(function (x) { return x === null ? [] : arr(x); }); }
    var pf = e.parts[2] ? pstemOf(e) : null;
    function perfSys(stem) {
      C.act.ind.perf = mkRow(stem, PF.perf); C.act.ind.plupf = mkRow(stem, PF.plupf); C.act.ind.futperf = mkRow(stem, PF.futperf);
      C.act.sub.perf = mkRow(stem, PF.sperf); C.act.sub.plupf = mkRow(stem, PF.splupf); C.inf.perf_act = [stem + 'isse'];
    }
    var base = null, pre = '';
    if (lem === 'sum' || /sum$/.test(lem) && lem !== 'possum' && !/^(con|pos)sum$/.test(lem) && lem.length > 3) { base = 'sum'; pre = lem === 'sum' ? '' : lem.slice(0, -3); }
    if (lem === 'possum') {
      var pp = ['possum', 'potes', 'potest', 'possumus', 'potestis', 'possunt'];
      C.act.ind.pres = row(pp); C.act.ind.impf = mkRow('pot', SUMF.impf); C.act.ind.fut = mkRow('pot', SUMF.fut);
      C.act.sub.pres = mkRow('pos', SUMF.spres); C.act.sub.impf = mkRow('pos', SUMF.simpf.map(function (x) { return x.slice(2); }));
      perfSys('potu'); C.inf.pres_act = ['posse']; C.ptc.pres_act = null; C.act.imp = {};
      return C;
    }
    if (base === 'sum') {
      var pr = pre, d = pre === 'pro' ? 'prod' : pre;
      function S(a) { return a.map(function (x) { return [(/^e/.test(x) ? d : pre) + x]; }); }
      C.act.ind.pres = S(SUMF.pres); C.act.ind.impf = S(SUMF.impf); C.act.ind.fut = S(SUMF.fut);
      C.act.sub.pres = S(SUMF.spres); C.act.sub.impf = S(SUMF.simpf).map(function (c, i) { return c.concat([pre + (i === 0 ? 'forem' : ['', 'fores', 'foret', '', '', 'forent'][i])].filter(function (x) { return x !== pre; })); });
      var fu = lem === 'sum' ? 'fu' : (pre + 'fu');
      perfSys(fu);
      C.act.imp.pres = lem === 'sum' ? [['es'], ['este']] : [[pre + 'es'], [pre + 'este']];
      C.act.imp.fut = lem === 'sum' ? [['esto'], ['esto'], ['estote'], ['sunto']] : [];
      C.inf.pres_act = [pre + 'esse']; C.inf.fut_act = [lem === 'sum' ? 'futurus esse' : pre + 'futurus esse', lem === 'sum' ? 'fore' : pre + 'fore'];
      C.ptc.fut_act = { type: '12', parts: [pre + 'futurus', pre + 'futura', pre + 'futurum'] };
      if (lem === 'absum') C.ptc.pres_act = { type: '3c', parts: ['absens', 'absentis'] };
      if (lem === 'praesum' || lem === 'adsum') C.ptc.pres_act = { type: '3c', parts: [pre + 'ens', pre + 'entis'] };
      return C;
    }
    if (lem === 'eo' || /(abe|ade|exe|rede|transe|pere|intere|ine|praetere|sube|ante|circume|obe|prode|introe|coe|disce|adeo|praeteri)o$/.test(lem) || (/eo$/.test(lem) && e.cls === 'vx' && e.parts[1] && /ire$/.test(e.parts[1]))) {
      var q = lem === 'eo' ? '' : cut(lem, 'eo'), qi = q;
      var cs = function (stem, ens) { return mkRow(stem, ens); };
      C.act.ind.pres = row([q + 'eo', q + 'is', q + 'it', q + 'imus', q + 'itis', q + 'eunt']);
      C.act.ind.impf = cs(q + 'ib', ['am', 'as', 'at', 'amus', 'atis', 'ant']); C.act.ind.fut = cs(q + 'ib', ['o', 'is', 'it', 'imus', 'itis', 'unt']);
      C.act.sub.pres = cs(q + 'e', ['am', 'as', 'at', 'amus', 'atis', 'ant']); C.act.sub.impf = cs(q + 'ir', ['em', 'es', 'et', 'emus', 'etis', 'ent']);
      C.act.imp.pres = [[q + 'i'], [q + 'ite']]; C.act.imp.fut = [[q + 'ito'], [q + 'ito'], [q + 'itote'], [q + 'eunto']];
      var pfx = e.parts[2] ? cut(e.parts[2], 'i') : (q + 'i');
      C.act.ind.perf = [[pfx + 'i'], [pfx + 'isti', q + 'isti'], [pfx + 'it'], [pfx + 'imus'], [pfx + 'istis', q + 'istis'], [pfx + 'erunt', pfx + 'ere']];
      C.act.ind.plupf = mkRow(pfx + 'er', ['am', 'as', 'at', 'amus', 'atis', 'ant']); C.act.ind.futperf = mkRow(pfx + 'er', ['o', 'is', 'it', 'imus', 'itis', 'int']);
      C.act.sub.perf = mkRow(pfx + 'er', ['im', 'is', 'it', 'imus', 'itis', 'int']); C.act.sub.plupf = [[pfx + 'issem', q + 'issem'], [pfx + 'isses', q + 'isses'], [pfx + 'isset', q + 'isset'], [pfx + 'issemus', q + 'issemus'], [pfx + 'issetis', q + 'issetis'], [pfx + 'issent', q + 'issent']];
      C.inf.pres_act = [q + 'ire']; C.inf.perf_act = [pfx + 'isse', q + 'isse']; C.inf.fut_act = [q + 'iturus esse'];
      C.ptc.pres_act = { type: '3c', parts: [q + 'iens', q + 'euntis'] }; C.ptc.fut_act = { type: '12', parts: [q + 'iturus', q + 'itura', q + 'iturum'] };
      C.ger = [q + 'eundi', q + 'eundo', q + 'eundum', q + 'eundo']; C.sup = [q + 'itum', q + 'itu'];
      C.pas.ind.pres = [[], [], [q + 'itur'], [], [], []]; C.pas.ind.impf = [[], [], [q + 'ibatur'], [], [], []];
      return C;
    }
    if (lem === 'volo' || lem === 'nolo' || lem === 'malo') {
      var P1 = { volo: ['volo', 'vis', 'vult', 'volumus', 'vultis', 'volunt'], nolo: ['nolo', 'non vis', 'non vult', 'nolumus', 'non vultis', 'nolunt'], malo: ['malo', 'mavis', 'mavult', 'malumus', 'mavultis', 'malunt'] }[lem];
      var vs = { volo: 'vol', nolo: 'nol', malo: 'mal' }[lem], vi = { volo: 'vel', nolo: 'nol', malo: 'mal' }[lem];
      C.act.ind.pres = row(P1); C.act.ind.impf = mkRow(vs + 'eb', ['am', 'as', 'at', 'amus', 'atis', 'ant']); C.act.ind.fut = lem === 'volo' ? mkRow('vol', ['am', 'es', 'et', 'emus', 'etis', 'ent']) : mkRow(vs, ['am', 'es', 'et', 'emus', 'etis', 'ent']);
      C.act.sub.pres = mkRow(vi.replace('vel', 'vel').replace('nol', 'nol').replace('mal', 'mal') + 'i', ['m', 's', 't', 'mus', 'tis', 'nt']);
      if (lem === 'volo') C.act.sub.pres = mkRow('veli', E_IMPF); if (lem === 'nolo') C.act.sub.pres = mkRow('noli', E_IMPF); if (lem === 'malo') C.act.sub.pres = mkRow('mali', E_IMPF);
      C.act.sub.impf = mkRow(lem === 'volo' ? 'velle' : lem === 'nolo' ? 'nolle' : 'malle', ['m', 's', 't', 'mus', 'tis', 'nt']);
      perfSys(vs + 'u'); C.inf.pres_act = [lem === 'volo' ? 'velle' : lem === 'nolo' ? 'nolle' : 'malle'];
      if (lem === 'nolo') C.act.imp = { pres: [['noli'], ['nolite']], fut: [['nolito'], ['nolito'], ['nolitote'], ['nolunto']] };
      if (lem !== 'malo') C.ptc.pres_act = { type: '3c', parts: [vs + 'ens', vs + 'entis'] };
      return C;
    }
    if (lem === 'fio') {
      C.act.ind.pres = row(['fio', 'fis', 'fit', 'fimus', 'fitis', 'fiunt']); C.act.ind.impf = mkRow('fieb', ['am', 'as', 'at', 'amus', 'atis', 'ant']);
      C.act.ind.fut = mkRow('fi', ['am', 'es', 'et', 'emus', 'etis', 'ent']); C.act.sub.pres = mkRow('fi', ['am', 'as', 'at', 'amus', 'atis', 'ant']);
      C.act.sub.impf = mkRow('fier', ['em', 'es', 'et', 'emus', 'etis', 'ent']); C.inf.pres_act = ['fieri']; C.act.imp.pres = [['fi'], ['fite']];
      C.pas.ind.perf = ['factus sum', 'factus es', 'factus est', 'facti sumus', 'facti estis', 'facti sunt'].map(function (x) { return [x]; });
      C.ptc.perf_pas = { type: '12', parts: ['factus', 'facta', 'factum'] };
      return C;
    }
    if (lem === 'fero' || /fero$/.test(lem)) {
      var q2 = cut(lem, 'fero');
      C.act.ind.pres = row([q2 + 'fero', q2 + 'fers', q2 + 'fert', q2 + 'ferimus', q2 + 'fertis', q2 + 'ferunt']);
      C.act.ind.impf = mkRow(q2 + 'fereb', ['am', 'as', 'at', 'amus', 'atis', 'ant']); C.act.ind.fut = mkRow(q2 + 'fer', ['am', 'es', 'et', 'emus', 'etis', 'ent']);
      C.act.sub.pres = mkRow(q2 + 'fer', ['am', 'as', 'at', 'amus', 'atis', 'ant']); C.act.sub.impf = mkRow(q2 + 'ferr', ['em', 'es', 'et', 'emus', 'etis', 'ent']);
      C.act.imp.pres = [[q2 + 'fer'], [q2 + 'ferte']]; C.act.imp.fut = [[q2 + 'ferto'], [q2 + 'ferto'], [q2 + 'fertote'], [q2 + 'ferunto']];
      C.pas.ind.pres = row([q2 + 'feror', q2 + 'ferris', q2 + 'fertur', q2 + 'ferimur', q2 + 'ferimini', q2 + 'feruntur']);
      C.pas.ind.impf = mkRow(q2 + 'fereb', ['ar', 'aris', 'atur', 'amur', 'amini', 'antur']); C.pas.ind.fut = mkRow(q2 + 'fer', ['ar', 'eris', 'etur', 'emur', 'emini', 'entur']);
      C.pas.sub.pres = mkRow(q2 + 'fer', ['ar', 'aris', 'atur', 'amur', 'amini', 'antur']); C.pas.sub.impf = mkRow(q2 + 'ferr', ['er', 'eris', 'etur', 'emur', 'emini', 'entur']);
      C.pas.imp.pres = [[q2 + 'ferre'], [q2 + 'ferimini']];
      C.inf.pres_act = [q2 + 'ferre']; C.inf.pres_pas = [q2 + 'ferri'];
      var ps = e.parts[2] ? pstemOf(e) : 'tul';
      perfSys(ps);
      var sp = supStem(e); if (sp) { C.ptc.perf_pas = { type: '12', parts: [sp + 'us', sp + 'a', sp + 'um'] }; C.ptc.fut_act = { type: '12', parts: [sp + 'urus', sp + 'ura', sp + 'urum'] }; }
      C.ptc.pres_act = { type: '3c', parts: [q2 + 'ferens', q2 + 'ferentis'] };
      C.ger = [q2 + 'ferendi', q2 + 'ferendo', q2 + 'ferendum', q2 + 'ferendo'];
      C.gdv = { type: '12', parts: [q2 + 'ferendus', q2 + 'ferenda', q2 + 'ferendum'] };
      if (sp) C.sup = [sp + 'um', sp + 'u'];
      return C;
    }
    throw new Error('unknown irregular verb ' + lem);
  }

  /* the defective verbs with a present meaning in the perfect: memini, odi, coepi */
  function perfectOnly(e) {
    var C = { act: { ind: {}, sub: {}, imp: {} }, pas: { ind: {}, sub: {}, imp: {} }, inf: {}, ptc: {}, defective: true }, st = pstemOf(e);
    C.act.ind.perf = mkRow(st, PF.perf); C.act.ind.plupf = mkRow(st, PF.plupf); C.act.ind.futperf = mkRow(st, PF.futperf);
    C.act.sub.perf = mkRow(st, PF.sperf); C.act.sub.plupf = mkRow(st, PF.splupf); C.inf.perf_act = [st + 'isse'];
    if (e.parts[0] === 'memini') C.act.imp = { pres: [['memento'], ['mementote']] };
    if (e.parts[0] === 'odi') C.ptc.fut_act = { type: '12', parts: ['osurus', 'osura', 'osurum'] };
    if (e.parts[0] === 'coepi') C.ptc.perf_pas = { type: '12', parts: ['coeptus', 'coepta', 'coeptum'] };
    return C;
  }

  function sumPeriph(row5, ptcM, ptcP, key_) { /* "amatus sum" ... */
    return ESS[key_].map(function (s, i) { return [(i < 3 ? ptcM : ptcP) + ' ' + s]; });
  }

  function regular(e) {
    var p = e.cls.split('.'), m = /^([vds])(3i|[1-4])$/.exec(p[0]);
    if (!m) throw new Error('bad verb class ' + e.cls + ' (' + e.parts[0] + ')');
    var kind = m[1], c = m[2], dep = kind === 'd', semi = kind === 's', lem = e.parts[0], mods = e.mods;
    var C = { act: { ind: {}, sub: {}, imp: {} }, pas: { ind: {}, sub: {}, imp: {} }, inf: {}, ptc: {}, dep: dep, semi: semi };
    var stem = lem.replace(/(io|eo|o|ior|eor|or)$/, function (x) { return ''; });
    if (c === '3i' || c === '4') stem = lem.replace(/(ior|io)$/, ''); else if (c === '2') stem = lem.replace(/(eor|eo)$/, ''); else stem = lem.replace(/(or|o)$/, '');
    if (mods.indexOf('imp') >= 0) {
      var inf0 = e.parts[1], s0 = cut(inf0, 're'); stem = c === '3' ? cut(s0, 'e') : c === '3i' ? cut(s0, 'e') : c === '4' ? cut(s0, 'i') : cut(s0, c === '1' ? 'a' : 'e');
    }
    var v = V[c], act = !dep, pas = true;
    /* present system */
    if (act) {
      C.act.ind.pres = mkRow(stem, PRES_A[c]);
      C.act.ind.impf = mkRow(stem + IMPF_INFIX[c], ['am', 'as', 'at', 'amus', 'atis', 'ant']);
      C.act.ind.fut = mkRow(stem, FUT_A[c]); C.act.sub.pres = mkRow(stem, SUB_A[c]); C.act.sub.impf = mkRow(stem + v + 'r', ['em', 'es', 'et', 'emus', 'etis', 'ent']);
      var imp = IMP[c]; C.act.imp.pres = [[stem + imp[0]], [stem + imp[1]]]; C.act.imp.fut = [[stem + imp[2]], [stem + imp[2]], [stem + imp[3]], [stem + imp[4]]];
      if (/^(dico|[a-z]*duco)$/.test(lem) && e.base === 'v3') C.act.imp.pres[0] = [stem]; /* dic, duc */
      if (lem === 'facio') C.act.imp.pres[0] = ['fac'];
      C.inf.pres_act = [stem + v + 're'];
      if (c === '3') C.inf.pres_act = [stem + 'ere'];
      if (c === '3i') C.inf.pres_act = [stem + 'ere'];
    }
    if (mods.indexOf('imp') >= 0) { /* impersonal: third person singular only */
      ['pres', 'impf', 'fut'].forEach(function (t) { C.act.ind[t] = [[], [], C.act.ind[t][2], [], [], []]; });
      ['pres', 'impf'].forEach(function (t) { C.act.sub[t] = [[], [], C.act.sub[t][2], [], [], []]; });
      C.act.imp = {};
    }
    if ((pas && !act && !semi) || (act && lem !== 'facio' && mods.indexOf('i') < 0 && mods.indexOf('imp') < 0 && !semi)) {
      var P_ = dep ? C.act : C.pas; var tgt = dep ? C.pas : C.pas;
      tgt.ind.pres = mkRow(stem, PRES_P[c]);
      tgt.ind.impf = mkRow(stem + IMPF_INFIX[c], ['ar', 'aris', 'atur', 'amur', 'amini', 'antur']);
      tgt.ind.fut = mkRow(stem, FUT_P[c]); tgt.sub.pres = mkRow(stem, SUB_P[c]); tgt.sub.impf = mkRow(stem + v + 'r', ['er', 'eris', 'etur', 'emur', 'emini', 'entur']);
      tgt.imp.pres = [[stem + v + 're'], [stem + PRES_P[c][4]]];
      if (c === '3') tgt.imp.pres[0] = [stem + 'ere'];
      if (c === '3i') tgt.imp.pres[0] = [stem + 'ere'];
      tgt.imp.fut = [[stem + IMP[c][2].replace(/o$/, 'or')], [stem + IMP[c][2].replace(/o$/, 'or')], [], [stem + IMP[c][4].replace(/o$/, 'or')]];
      C.inf.pres_pas = [stem + PINF[c]];
      if (dep) { C.inf.pres_act = null; C.inf.pres_pas = [e.parts[1]]; }
    }
    if (!dep && lem === 'facio') { C.pas.ind.pres = [['fio'], ['fis'], ['fit'], ['fimus'], ['fitis'], ['fiunt']]; }
    /* participles etc. */
    var pst = stem + (c === '3i' || c === '4' ? 'ie' : (c === '3' ? 'e' : v));
    if (c === '3') pst = stem + 'e';
    if (!mods.some(function (x) { return x === 'imp'; })) {
      C.ptc.pres_act = { type: '3c', parts: [cut(pst, '') + 'ns', pst + 'ntis'], ptc: true };
      if (c === '1') C.ptc.pres_act.parts = [stem + 'ans', stem + 'antis']; else if (c === '2') C.ptc.pres_act.parts = [stem + 'ens', stem + 'entis'];
      else if (c === '3') C.ptc.pres_act.parts = [stem + 'ens', stem + 'entis']; else C.ptc.pres_act.parts = [stem + 'iens', stem + 'ientis'];
      C.ptc.pres_act.type = '3'; C.ptc.pres_act.ptc = true;
      var gst = c === '1' ? stem + 'and' : c === '2' ? stem + 'end' : c === '3' ? stem + 'end' : stem + 'iend';
      C.gdv = { type: '12', parts: [gst + 'us', gst + 'a', gst + 'um'] };
      if (c === '3' && false) { }
      C.ger = [gst + 'i', gst + 'o', gst + 'um', gst + 'o'];
      if (c === '3' || c === '3i') { /* faciendum / regendum, capiendum */ }
    }
    /* perfect system */
    var sp = (dep || semi) ? cut(e.parts[2], 'us') : supStem(e);
    if (!dep && !semi && e.parts[2] && e.parts[2] !== '-') {
      var ps = pstemOf(e); CONTR_STEM = ps;
      C.act.ind.perf = addContr(mkRow(ps, PF.perf)); C.act.ind.plupf = addContr(mkRow(ps, PF.plupf)); C.act.ind.futperf = addContr(mkRow(ps, PF.futperf));
      C.act.sub.perf = addContr(mkRow(ps, PF.sperf)); C.act.sub.plupf = addContr(mkRow(ps, PF.splupf)); C.inf.perf_act = uniq([ps + 'isse'].concat(addContr([[ps + 'isse']])[0]));
    }
    if (sp) {
      var urus = [sp + 'urus', sp + 'ura', sp + 'urum'];
      C.ptc.fut_act = { type: '12', parts: urus };
      C.sup = [sp + 'um', sp + 'u'];
      if (!mods.some(function (x) { return x === 'imp'; })) {
        C.ptc.perf_pas = { type: '12', parts: [sp + 'us', sp + 'a', sp + 'um'] };
        var pm = sp + 'us', pp = sp.replace(/$/, '') + 'i';
        var tgt2 = C.pas;
        ['perf', 'plupf', 'futperf'].forEach(function (t) { tgt2.ind[t] = sumPeriph(null, pm, pp, t); });
        ['sperf', 'splupf'].forEach(function (t) { tgt2.sub[t.slice(1)] = sumPeriph(null, pm, pp, t); });
        C.inf.perf_pas = [sp + 'us esse']; C.inf.fut_act = [sp + 'urus esse']; C.inf.fut_pas = [sp + 'um iri'];
      } else { C.inf.fut_act = [sp + 'urus esse']; }
    } else if (e.parts[3] && /urus$/.test(e.parts[3])) {
      /* handled by supStem */
    }
    if (dep) { /* perfect of deponents: participle + sum; active participles */
      if (sp) { C.ptc.perf_pas = { type: '12', parts: [sp + 'us', sp + 'a', sp + 'um'] }; }
      if (sp) { C.inf.fut_act = [sp + 'urus esse']; C.inf.perf_pas = [sp + 'us esse']; }
    }
    if (semi && sp) { /* audeo, ausus sum */
      C.pas = { ind: {}, sub: {}, imp: {} };
      ['perf', 'plupf', 'futperf'].forEach(function (t) { C.pas.ind[t] = sumPeriph(null, sp + 'us', sp + 'i', t); });
      ['sperf', 'splupf'].forEach(function (t) { C.pas.sub[t.slice(1)] = sumPeriph(null, sp + 'us', sp + 'i', t); });
      C.ptc.perf_pas = { type: '12', parts: [sp + 'us', sp + 'a', sp + 'um'] };
    }
    return C;
  }

  function conjugation(e) {
    var c = e.cls.split('.')[0];
    if (c === 'vx') return irregular(e);
    if (c === 'vp') return perfectOnly(e);
    return regular(e);
  }

  /* all single-word and composite forms of a verb, flat, with features */
  var TENSEKEY = { pres: 'pres', impf: 'impf', fut: 'fut', perf: 'perf', plupf: 'plupf', futperf: 'futperf' };
  function verbForms(e) {
    var C = conjugation(e), out = [];
    function add(form, f) { out.push({ form: form, f: f }); }
    ['act', 'pas'].forEach(function (vc) {
      var V_ = C[vc]; if (!V_) return;
      ['ind', 'sub'].forEach(function (md) {
        var T = V_[md]; if (!T) return;
        Object.keys(T).forEach(function (t) {
          var rows = T[t]; if (!rows) return;
          rows.forEach(function (cell, i) { (cell || []).forEach(function (f) { add(f, { m: md, t: t, v: (C.dep && vc === 'pas') ? 'dep' : vc, p: (i % 3) + 1, n: i < 3 ? 's' : 'p' }); }); });
        });
      });
      var I = V_.imp;
      if (I) {
        if (I.pres) { (I.pres[0] || []).forEach(function (f) { add(f, { m: 'imp', t: 'pres', v: (C.dep && vc === 'pas') ? 'dep' : vc, p: 2, n: 's' }); }); (I.pres[1] || []).forEach(function (f) { add(f, { m: 'imp', t: 'pres', v: (C.dep && vc === 'pas') ? 'dep' : vc, p: 2, n: 'p' }); }); }
        if (I.fut) [[0, 2, 's'], [1, 3, 's'], [2, 2, 'p'], [3, 3, 'p']].forEach(function (x) { (I.fut[x[0]] || []).forEach(function (f) { add(f, { m: 'imp', t: 'fut', v: (C.dep && vc === 'pas') ? 'dep' : vc, p: x[1], n: x[2] }); }); });
      }
    });
    Object.keys(C.inf).forEach(function (k) {
      var kk = k.split('_'); (C.inf[k] || []).forEach(function (f) { add(f, { m: 'inf', t: kk[0], v: kk[1] === 'pas' && C.dep ? 'dep' : kk[1] }); });
    });
    Object.keys(C.ptc).forEach(function (k) {
      var kk = k.split('_'), spec = C.ptc[k]; if (!spec) return;
      adjForms(spec).forEach(function (x) { add(x.form, { m: 'ptc', t: kk[0], v: kk[1] === 'pas' && C.dep ? 'dep' : kk[1], c: x.f.c, n: x.f.n, g: x.f.g }); });
    });
    if (C.gdv) adjForms(C.gdv).forEach(function (x) { add(x.form, { m: 'gdv', c: x.f.c, n: x.f.n, g: x.f.g }); });
    if (C.ger) ['gen', 'dat', 'acc', 'abl'].forEach(function (c, i) { add(C.ger[i], { m: 'ger', c: c }); });
    if (C.sup) { add(C.sup[0], { m: 'sup', c: 'acc' }); add(C.sup[1], { m: 'sup', c: 'abl' }); }
    return out;
  }

  /* ---------- entries ---------- */
  function parseLine(line, tier, id) {
    var f = line.split('|').map(function (s) { return s.trim(); });
    if (f.length < 7) throw new Error('short line: ' + line);
    var cls = f[0], parts = f[1].split(',').map(function (s) { return s.trim(); }), pp = cls.split('.');
    var base = pp[0], pos;
    var FIXED = { adv: 'adv', prep: 'prep', conj: 'conj', part: 'part', int: 'int', pr: 'pron', num: 'num' };
    if (FIXED[base]) pos = FIXED[base]; else if (/^n\d?[0-5]?[mfn]?[i]?$|^n0$/.test(base)) pos = 'n'; else if (/^a\d/.test(base)) pos = 'adj'; else if (/^(v|d|s)[1-4xf]?[ip]?$/.test(base)) pos = 'v';
    else pos = base;
    if (base === 'vx' || base === 'vp') pos = 'v';
    var e = {
      id: id, lemma: parts[0].split(':')[0], cls: cls, base: base, mods: pp.slice(1), pos: pos, parts: parts, tier: tier,
      gloss: { en: f[2], de: f[3], fr: f[4], cs: f[5], es: f[6] }, tags: (f[7] || '').split(/\s+/).filter(Boolean)
    };
    var gm = /^n\d([mfn])/.exec(base); if (gm) e.gender = gm[1]; else if (base === 'n0') e.gender = 'n';
    if (/^n0/.test(base)) e.gender = (e.mods[0] && /^[mfn]$/.test(e.mods[0])) ? e.mods[0] : 'n';
    if (IRR_N[e.lemma] && /^n/.test(base)) e.gender = e.gender || { deus: 'm', domus: 'f', vis: 'f', bos: 'c', nemo: 'c', Iuppiter: 'm', locus: 'm', iocus: 'm', plus: 'n', senex: 'm', caro: 'f' }[e.lemma];
    return e;
  }
  function parseVocab(text, tier, startId) {
    var out = [], id = startId || 0;
    text.split('\n').forEach(function (ln) {
      ln = ln.trim(); if (!ln || ln.charAt(0) === '#') return;
      try { out.push(parseLine(ln, tier, id++)); } catch (err) { throw new Error(err.message); }
    });
    return out;
  }

  /* every form of an entry as [{form, f}], single words only unless composite requested */
  function formsOf(e) {
    if (e._forms) return e._forms;
    var out = [];
    var b = e.base;
    if (e.pos === 'n') out = nounForms(e);
    else if (e.pos === 'adj') {
      out = adjForms(adjSpec(e)).map(function (x) { return { form: x.form, f: x.f }; });
      degreeForms(e).forEach(function (x) { out.push(x); });
      advForm(e).forEach(function (a) { out.push({ form: a, f: { adv: true } }); });
    } else if (e.pos === 'pron') out = pronForms(e);
    else if (e.base === 'vf') e.parts.forEach(function (x) { var q = x.split(':'), d = (q[1] || '').split('.'); out.push({ form: q[0], f: q[1] ? { m: d[0], t: d[1], v: 'act', p: +d[2].charAt(0), n: d[2].charAt(1) } : {} }); });
    else if (e.pos === 'v') out = verbForms(e);
    else if (e.pos === 'num' && PRON[e.parts[0]]) out = pronForms(e);
    else e.parts.forEach(function (x) { out.push({ form: x, f: {} }); });
    out = out.filter(function (x) { return x.form; });
    e._forms = out; return out;
  }

  /* ---------- analysis ---------- */
  function Index() { this.map = Object.create(null); this.entries = []; }
  Index.prototype.add = function (e) {
    this.entries.push(e);
    var self = this;
    formsOf(e).forEach(function (x) {
      if (/ /.test(x.form)) return;
      var k = key(x.form), a = self.map[k] || (self.map[k] = []);
      a.push({ e: e, f: x.f, form: x.form });
    });
    /* adjectives marked .nc have no comparison in the tables, but their regular comparative and superlative still occur in texts */
    if (e.pos === 'adj' && e.mods.indexOf('nc') >= 0 && e.mods.indexOf('ptc') < 0 && !NOCOMP[e.parts[0]]) {
      var e2 = {}; for (var kk in e) e2[kk] = e[kk]; e2.mods = e.mods.filter(function (m) { return m !== 'nc'; }); delete e2._forms;
      try {
        degreeForms(e2).forEach(function (x) {
          var k = key(x.form), a = self.map[k] || (self.map[k] = []);
          a.push({ e: e, f: x.f, form: x.form });
          if (x.f.d === 'sup' && /issimus$/.test(x.form) && x.f.c === 'nom' && x.f.g === 'm' && x.f.n === 's') { var ka = key(x.form.replace(/us$/, 'e')); (self.map[ka] = self.map[ka] || []).push({ e: e, f: { adv: true, d: 'sup' }, form: x.form.replace(/us$/, 'e') }); }
        });
      } catch (err) { /* regular comparison could not be derived */ }
    }
  };
  var ALIAS = [[/^uolt/, 'uult'], [/^uespere$/, 'uespero'], [/^ipsud$/, 'ipsum'], [/^quidq/, 'quicq'], [/^quicq/, 'quidq'], [/^quom$/, 'cum']];
  Index.prototype.lookup = function (word) {
    var k = key(word), r = this.map[k];
    if (r) return r;
    for (var ai = 0; ai < ALIAS.length; ai++) { var k2 = k.replace(ALIAS[ai][0], ALIAS[ai][1]); if (k2 !== k && this.map[k2]) return this.map[k2]; }
    return null;
  };
  Index.prototype.analyze = function (word) {
    var w = word, r = this.lookup(w);
    if (r) return r;
    if (/^[A-ZĀĒĪŌŪ]/.test(w) && w.length > 1) { r = this.lookup(w.toLowerCase()); if (r) return r; }
    var k = key(w), res = [];
    ['que', 'ne', 'ue'].forEach(function (en) {
      if (k.length > en.length + 1 && ends(k, en)) {
        var base = this.lookup(cut(k, en));
        if (base) base.forEach(function (x) { res.push({ e: x.e, f: x.f, form: x.form, enc: en === 'ue' ? 've' : en }); });
      }
    }, this);
    if (!res.length && k.length > 5 && ends(k, 'met')) { var bm = this.lookup(cut(k, 'met')); if (bm) bm.forEach(function (x) { res.push({ e: x.e, f: x.f, form: x.form, enc: 'met' }); }); }
    if (!res.length && ends(k, 'i') && k.length > 2) { /* contracted genitive: imperi, ingeni, consili */
      var bg = this.map[k + 'i']; if (bg) bg.forEach(function (x) { if (x.f.c === 'gen' && x.f.n === 's') res.push({ e: x.e, f: x.f, form: x.form }); });
    }
    if (!res.length) { /* old spellings: suom, aequom, optumus, maxuma, quoi, lubet, reipuplicae */
      var alts = [], mm;
      if (/uom$/.test(k)) alts.push(k.replace(/uom$/, 'um'));
      if (/ai$/.test(k)) alts.push(k.replace(/ai$/, 'ae'));
      if (/(iit|iisti|iimus|iistis|iisse|iissem|iissent|iere|iero|ierit)$/.test(k) && k.length > 5) alts.push(k.replace(/ii(?=(t|sti|mus|stis|sse|ssem|ssent)$)/, 'iu').replace(/iere$/, 'iuere').replace(/iero$/, 'iuero').replace(/ierit$/, 'iuerit')); /* petiit, petiere */
      if (/ier$/.test(k) && k.length > 5) alts.push(k.replace(/ier$/, 'i'));
      if (/^si(em|es|et|ent)$/.test(k)) alts.push(k.replace(/^sie/, 'si'));
      if (/^(.*)(a|e|i|o|u|um|am|em|im)st$/.test(k) && k.length > 4) { /* Plautine contraction: illest, tibist, molestumst, necessest */
        var b1 = k.replace(/st$/, ''), b2 = k.replace(/est$/, 'e');
        [b1, b2].forEach(function (b) { var q = this.map[b]; if (q && !res.length) q.forEach(function (x) { res.push({ e: x.e, f: x.f, form: x.form, enc: 'est' }); }); }, this);
      }
      var accIm = /im$/.test(k) && k.length > 4 ? this.map[k.replace(/im$/, 'is')] : null; /* nauim, sitim, haeresim: -im accusative */
      if (accIm) accIm.forEach(function (x) { if (x.e.pos === 'n' && x.f.c === 'nom' && x.f.n === 's') res.push({ e: x.e, f: { c: 'acc', n: 's', g: x.f.g }, form: k }); });
      var gpl = /um$/.test(k) && k.length > 4 ? this.map[k.replace(/um$/, 'ium')] : null; /* uatum, laudum, urbum: short genitive plural */
      if (gpl) gpl.forEach(function (x) { if (x.f.c === 'gen' && x.f.n === 'p') res.push({ e: x.e, f: x.f, form: k }); });
      var abE = /e$/.test(k) && k.length > 4 ? this.map[k.replace(/e$/, 'i')] : null; /* potente, praesente: -e ablative of adjectives */
      if (abE) abE.forEach(function (x) { if (x.e.pos === 'adj' && x.f.c === 'abl' && x.f.n === 's') res.push({ e: x.e, f: x.f, form: k }); });
      if (/uos$/.test(k)) alts.push(k.replace(/uos$/, 'us'));
      if ((mm = /^(.*[a-z])um(us|a|um|i|ae|o|am|os|as|is|orum|arum|e|ae)$/.exec(k)) && !/^(.*)(an|ten|reg|vin|rum|serum|ual|mun)$/.test(mm[1])) alts.push(mm[1] + 'im' + mm[2]);
      if (/^quoi/.test(k)) alts.push(k.replace(/^quoi/, 'cui'));
      if (/^quicum$/.test(k)) alts.push('quocum');
      if (/^lub/.test(k)) alts.push(k.replace(/^lub/, 'lib'));
      if (/puplic/.test(k)) alts.push(k.replace(/puplic/, 'public'));
      if (/cunque$/.test(k)) alts.push(k.replace(/cunque$/, 'cumque'));
      for (var ai = 0; ai < alts.length && !res.length; ai++) { var va = this.map[alts[ai]]; if (va) va.forEach(function (x) { res.push({ e: x.e, f: x.f, form: x.form }); }); }
    }
    var mc = /^(m|t|nob|vob)(ecum|iscum)$/.exec(k);
    if (!res.length && /(me|te|nobis|vobis|se)cum$/.test(k)) { var bb = this.map[k.replace(/cum$/, '')]; if (bb) bb.forEach(function (x) { res.push({ e: x.e, f: x.f, form: x.form, enc: 'cum' }); }); }
    return res;
  };

  var WORD = /[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+(?:['’][A-Za-z]+)?/g;
  function tokenize(line) {
    var out = [], re = /([A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+)|([^A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+)/g, m;
    while ((m = re.exec(line))) out.push(m[1] ? { w: m[1] } : { p: m[2] });
    return out;
  }

  /* group analyses by lemma, best (most frequent tier) first */
  function rank(a) {
    var P = { n: 1, v: 1, adj: 1, pron: 0, prep: 0, conj: 0, part: 0, adv: 1, num: 1, int: 2 };
    return a.slice().sort(function (x, y) {
      var dx = (x.f.adv ? 2 : 0) + (x.f.m === 'ptc' || x.f.m === 'ger' || x.f.m === 'gdv' || x.f.m === 'sup' ? 1 : 0), dy = (y.f.adv ? 2 : 0) + (y.f.m === 'ptc' || y.f.m === 'ger' || y.f.m === 'gdv' || y.f.m === 'sup' ? 1 : 0);
      if (dx !== dy) return dx - dy;
      if (x.e.tier !== y.e.tier) return x.e.tier - y.e.tier;
      return x.e.id - y.e.id;
    });
  }
  function groups(a) {
    var g = [], by = {};
    rank(a).forEach(function (x) {
      var k = x.e.id, o = by[k];
      if (!o) { o = by[k] = { e: x.e, fs: [], enc: x.enc }; g.push(o); }
      var s = JSON.stringify(x.f);
      if (!o.fs.some(function (y) { return JSON.stringify(y) === s; })) o.fs.push(x.f);
    });
    return g;
  }

  /* ---------- paradigm views for the lessons and the drills ---------- */
  function nounTable(e) {
    var o = { sg: {}, pl: {} };
    formsOf(e).forEach(function (x) { var n = x.f.n === 's' ? 'sg' : 'pl'; (o[n][x.f.c] = o[n][x.f.c] || []).push(x.form); });
    return o;
  }
  function adjTable(e, deg) {
    var o = {};
    formsOf(e).forEach(function (x) { if (x.f.adv || (x.f.d || '') !== (deg || '')) return; var g = x.f.g, n = x.f.n === 's' ? 'sg' : 'pl'; o[g] = o[g] || { sg: {}, pl: {} }; (o[g][n][x.f.c] = o[g][n][x.f.c] || []).push(x.form); });
    return o;
  }
  function alts(x) { return (x || []).join(' / '); }

  /* ---------- answers ---------- */
  function sameAnswer(given, accepted) {
    var g = key(given).replace(/[^a-z\s\/]/g, '').replace(/\s+/g, ' ').trim();
    return arr(accepted).some(function (a) { return key(a).replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim() === g; });
  }
  function glossItems(s) { return s.split(/[;,]/).map(function (x) { return x.replace(/\([^)]*\)/g, '').replace(/^\s*(to|the|a|an)\s+/i, '').trim().toLowerCase(); }).filter(Boolean); }

  return {
    CASES: CASES, LANGS: LANGS, key: key, uniq: uniq, parseVocab: parseVocab, parseLine: parseLine, formsOf: formsOf, conjugation: conjugation, Index: Index,
    tokenize: tokenize, groups: groups, rank: rank, nounTable: nounTable, adjTable: adjTable, adjForms: adjForms, alts: alts, sameAnswer: sameAnswer, glossItems: glossItems, PRON: PRON, IRR_N: IRR_N
  };
});
