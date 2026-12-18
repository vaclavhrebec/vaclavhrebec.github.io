/* Latinum · pronunciation of Latin by rule.
   Four schools: 'cla' (restored classical, after W. S. Allen, Vox Latina), 'ecc' (ecclesiastical, Italianate),
   'ger' (German school pronunciation), 'fra' (French school pronunciation).
   The texts carry no macrons, so vowel length is not shown, and stress is computed (see stress()).
   IPA is the reference; respell() only feeds an approximate spelling to the browser's speech voice. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.LatinPron = factory();
})(this, function () {
  'use strict';
  var VOW = 'aeiouy';
  var SCHOOLS = ['cla', 'ecc', 'ger', 'fra'];
  var DIPH_EU = /^(ceu|heu|eheu|neu|seu|neutiquam|neuter)$/;
  var HIATUS_OE = /^(poe[mt]|poesis|coet|coerc)/;   /* poeta, poema, coetus: o-e, not a diphthong; coerceo has oe */

  function norm(w) {
    return String(w).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i').replace(/[^a-z]/g, '');
  }
  function isV(ch) { return VOW.indexOf(ch) >= 0; }

  /* Break the word into units: {t:'v'|'c', s:'text', cons:true for consonantal i/u} */
  function units(w) {
    var u = [], i = 0, n = w.length;
    function prev() { return u.length ? u[u.length - 1] : null; }
    while (i < n) {
      var c = w.charAt(i), d = w.substr(i, 2), t3 = w.substr(i, 3);
      if (d === 'qu' && isV(w.charAt(i + 2))) { u.push({ t: 'c', s: 'qu' }); i += 2; continue; }
      if (d === 'gu' && w.charAt(i - 1) === 'n' && isV(w.charAt(i + 2))) { u.push({ t: 'c', s: 'gu' }); i += 2; continue; }
      if (d === 'su' && (i === 0 || !isV(w.charAt(i - 1))) && /^su(a[dv]|e[st])/.test(w.substr(i)) && /^(suad|suav|suet|suesc)/.test(w.substr(i))) { u.push({ t: 'c', s: 'su' }); i += 2; continue; }
      if ((d === 'ph' || d === 'th' || d === 'ch') ) { u.push({ t: 'c', s: d }); i += 2; continue; }
      if (c === 'x') { u.push({ t: 'c', s: 'x' }); i++; continue; }
      if (c === 'u' && (i === 0 || !isV(w.charAt(i - 1)) ) && false) { /* u is written v in the corpus when consonantal */ }
      if (c === 'v') { u.push({ t: 'c', s: 'v' }); i++; continue; }
      if (c === 'i' && i === 0 && isV(w.charAt(1))) { u.push({ t: 'c', s: 'j', cons: true }); i++; continue; }
      if (c === 'i' && i > 0 && /[aeou]/.test(w.charAt(i - 1)) && isV(w.charAt(i + 1))) { u.push({ t: 'c', s: 'j', cons: true, dbl: true }); u.push({ t: 'c', s: 'j', cons: true }); i++; continue; }
      if (!isV(c)) { u.push({ t: 'c', s: c }); i++; continue; }
      /* vowels and diphthongs */
      if (d === 'ae' || d === 'au' || (d === 'oe' && !HIATUS_OE.test(w))) { u.push({ t: 'v', s: d }); i += 2; continue; }
      if (d === 'eu' && DIPH_EU.test(w)) { u.push({ t: 'v', s: d }); i += 2; continue; }
      if (d === 'ui' && /^(cui|hui|huic|cuique)$/.test(w) && i > 0) { u.push({ t: 'v', s: d }); i += 2; continue; }
      u.push({ t: 'v', s: c }); i++;
    }
    /* how many letters of the (normalised) word each unit stands for */
    var firstJ = false;
    u.forEach(function (x, k) {
      if (x.s === 'j') { x.len = (u[k - 1] && u[k - 1].s === 'j' && u[k - 1].len === 1 && u[k - 1].cons && x.cons && u[k - 1].dbl) ? 0 : 1; }
      else x.len = x.s.length;
    });
    return u;
  }

  var LIQ = { l: 1, r: 1 };
  var STOP = { b: 1, c: 1, d: 1, g: 1, p: 1, t: 1, f: 1, ph: 1, th: 1, ch: 1, qu: 0 };

  /* group the units into syllables: [{on:[], nu:unit, co:[]}] ; returns arrays of unit lists */
  function syllables(us) {
    var nuc = [];
    us.forEach(function (x, i) { if (x.t === 'v') nuc.push(i); });
    if (!nuc.length) return [us.slice()];
    var syl = [], start = 0;
    for (var k = 0; k < nuc.length; k++) {
      var a = nuc[k], b = nuc[k + 1];
      if (b === undefined) { syl.push(us.slice(start)); break; }
      var cons = us.slice(a + 1, b), cut;      /* consonants between two nuclei */
      if (cons.length === 0) cut = a + 1;
      else if (cons.length === 1) cut = a + 1;
      else {
        var last = cons[cons.length - 1].s, pen = cons[cons.length - 2].s;
        if (STOP[pen] && LIQ[last]) cut = a + 1 + cons.length - 2;                  /* V.CLV : stop + liquid go together */
        else if (cons.length >= 3 && (pen === 's' && /^(t|p|c|qu)$/.test(last))) cut = a + 1 + cons.length - 2;   /* mon.stra */
        else cut = a + 1 + 1;                                                          /* VC.CV */
        if (cons.length >= 3 && cut === a + 2 && !(STOP[pen] && LIQ[last])) { /* VC.CCV vs VCC.CV */
          if (!(pen === 's' && /^(t|p|c|qu)$/.test(last))) cut = a + 1 + cons.length - 1;
        }
      }
      /* x belongs to the preceding syllable */
      syl.push(us.slice(start, cut)); start = cut;
    }
    return syl;
  }
  function heavy(syl) {
    var nu = syl.filter(function (x) { return x.t === 'v'; })[0];
    if (nu && nu.s.length === 2) return true;                 /* diphthong */
    var idx = syl.indexOf(nu); return syl.length - 1 > idx;    /* closed by a consonant (x counts) */
  }

  /* morphological hints that the open penult is long (the texts have no macrons): used by stress() */
  function penultLongByMorph(w, ana) {
    if (/(arum|orum)$/.test(w)) return true;                       /* genitive plural: amicorum */
    if (/(tat(is|em|e|i|um|ibus|es))$/.test(w)) return true;     /* veritatis */
    if (/ion(is|em|e|i|es|um)$/.test(w)) return true;              /* rationis */
    if (ana && ana.verb && /erunt$/.test(w)) return true;          /* amaverunt */
    if (!ana || !ana.verb) return false;
    var c = ana.verb;                                              /* thematic vowel: 1 a, 2 e, 4 i; 3 short */
    if (c === '3' || c === '3i') return false;
    var V = c === '1' ? 'a' : (c === '2' ? 'e' : 'i');
    var re = new RegExp(V + '(re|ri|mus|tis|bam|bas|bat|bamus|batis|bant|bo|bis|bit|bimus|bitis|bunt|bor|bar|batur|bantur|vi|vit|vimus|vere|ndi|ndo|ndum|nda|ntur)$');
    if (re.test(w)) return true;
    if ((c === '1' || c === '4') && new RegExp(V + '(tus|ta|tum|ti|tos|tas|tis)$').test(w)) return true;
    if (c === '2' && /e(amus|atis|ant|at|as)$/.test(w) === false && new RegExp('e(mus|tis)$').test(w)) return true;
    return false;
  }

  /* index of the stressed syllable */
  function stressIndex(sy, w, ana) {
    var n = sy.length;
    if (n === 1) return 0;
    if (n === 2) return 0;
    var pen = sy[n - 2];
    if (heavy(pen) || penultLongByMorph(w, ana)) return n - 2;
    return n - 3;
  }

  function stressOf(sy, w, school, ana) {
    return school === 'fra' ? sy.length - 1 : (ana && ana.enc && sy.length > 1 ? sy.length - 2 : stressIndex(sy, w, ana));
  }
  /* unit index of the stressed vowel (-1 for a monosyllable) */
  function stressUnit(w, school, ana) {
    var us = units(w), sy = syllables(us);
    if (sy.length < 2) return { us: us, k: -1 };
    var si = stressOf(sy, w, school, ana), n = 0, k;
    for (var j = 0; j < si; j++) n += sy[j].length;
    for (k = n; k < n + sy[si].length; k++) if (us[k].t === 'v') break;
    return { us: us, k: k };
  }
  var ACUTE = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', y: 'ý', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', Y: 'Ý' };
  /* the word as written, with an acute accent on the stressed vowel (diphthongs: ae oe on the second letter, au eu on the first) */
  function accent(word, school, ana) {
    var w = norm(word); if (!w) return word;
    if (String(word).toLowerCase().replace(/j/g, 'i') !== w) return word;
    var r = stressUnit(w, school || 'cla', ana); if (r.k < 0) return word;
    var off = 0; for (var i = 0; i < r.k; i++) off += r.us[i].len;
    if (r.us[r.k].s === 'ae' || r.us[r.k].s === 'oe') off += 1;
    var ch = word.charAt(off); if (!ACUTE[ch]) return word;
    return word.slice(0, off) + ACUTE[ch] + word.slice(off + 1);
  }

  /* ---- phoneme tables ---- */
  var FRONT = /^(e|i|y|ae|oe)/;
  function front(us, i) { var x = us[i + 1]; return x && x.t === 'v' && FRONT.test(x.s) || (x && x.s === 'j' && false); }
  function nextIsV(us, i) { return us[i + 1] && us[i + 1].t === 'v'; }
  function prevIsV(us, i) { return us[i - 1] && us[i - 1].t === 'v'; }

  function vowelIPA(s, school, flags) {
    if (s.length === 1) {
      if (s === 'y') return school === 'ecc' ? 'i' : (school === 'fra' ? 'i' : 'y');
      if (s === 'u' && school === 'fra') return 'y';
      return s;
    }
    var D = {
      cla: { ae: 'ae̯', oe: 'oe̯', au: 'au̯', eu: 'eu̯', ui: 'ui̯' },
      ecc: { ae: 'e', oe: 'e', au: 'au̯', eu: 'eu̯', ui: 'ui̯' },
      ger: { ae: 'ɛː', oe: 'øː', au: 'aʊ̯', eu: 'ɔʏ̯', ui: 'uɪ̯' },
      fra: { ae: 'e', oe: 'e', au: 'o', eu: 'ø', ui: 'ɥi' }
    };
    return D[school][s] || s;
  }

  /* IPA for one word: returns {ipa, syl:[ipa syllables], stress:index, text:[plain syllables]} */
  function transcribe(word, school, ana) {
    var w = norm(word); if (!w) return { ipa: '', syl: [], text: [], stress: -1 };
    school = school || 'cla';
    var us = units(w), isFinalWord = true;
    var out = us.map(function (x, i) {
      var s = x.s, prevU = us[i - 1], nextU = us[i + 1], nn = nextU && nextU.s;
      if (x.t === 'v') {
        if (school === 'fra' && s === 'e' && i === us.length - 1) return 'e';
        if (school === 'fra' && s === 'u' && i === us.length - 2 && us[i + 1] && us[i + 1].s === 'm' && false) return 'ɔ';
        return vowelIPA(s, school);
      }
      switch (s) {
        case 'qu': return school === 'ger' ? 'kv' : (school === 'cla' ? 'kʷ' : (school === 'fra' ? 'k' : 'kw'));
        case 'gu': return school === 'cla' ? 'gʷ' : (school === 'fra' ? 'g' : (school === 'ger' ? 'gv' : 'gw'));
        case 'su': return school === 'cla' ? 'sw' : 'sv';
        case 'ph': return school === 'cla' ? 'pʰ' : 'f';
        case 'th': return school === 'cla' ? 'tʰ' : 't';
        case 'ch': return school === 'cla' ? 'kʰ' : 'k';
        case 'x': return 'ks';
        case 'v': return school === 'cla' ? 'w' : 'v';
        case 'j': return school === 'fra' ? 'ʒ' : 'j';
        case 'h': return school === 'cla' ? 'h' : ((school === 'ecc' && /^(mihi|nihil)$/.test(w)) ? 'k' : (school === 'ger' ? 'h' : ''));
        case 'z': return school === 'cla' ? 'z' : (school === 'ecc' ? 'dz' : (school === 'ger' ? 'ts' : 'z'));
        case 'c':
          if (school === 'cla') return 'k';
          if (nextU && nextU.s === 'c' && front(us, i + 1)) return school === 'ecc' ? 't' : 'k';
          if (front(us, i)) return school === 'ecc' ? (nextU && nextU.s === 'c' ? 'tʃ' : 'tʃ') : 'ts' + (school === 'fra' ? '' : '');
          return 'k';
        case 'g':
          if (school === 'cla') return nn === 'n' ? 'ŋ' : 'g';
          if (front(us, i)) return school === 'ecc' ? 'dʒ' : (school === 'fra' ? 'ʒ' : 'g');
          if (nn === 'n' && school === 'ecc') return 'ɲ';
          return 'g';
        case 'n':
          if (school === 'ecc' && prevU && prevU.s === 'g' && false) return '';
          if (school === 'cla' && nextU && /^(c|g|q|qu|x)$/.test(nn) ) return 'ŋ';
          return 'n';
        case 's':
          if (school === 'ger' && ((i === 0 && nextIsV(us, i)) || (prevIsV(us, i) && nextIsV(us, i)))) return 'z';
          if (school === 'fra' && prevIsV(us, i) && nextIsV(us, i)) return 'z';
          return 's';
        case 't':
          if (school !== 'cla' && school !== 'fra' ? false : false) return 't';
          /* ti + vowel: ts / s (not after s, t, x) */
          if (nextU && nextU.t === 'v' && nextU.s === 'i' && us[i + 2] && us[i + 2].t === 'v' && !(prevU && /^(s|t|x)$/.test(prevU.s)) && school !== 'cla') return school === 'fra' ? 's' : 'ts';
          return 't';
        case 'r': return 'r';
        default: return s;
      }
    });
    /* sc before front vowel (ecc): ʃ ; gn (ecc): ɲɲ ; x+c, ti handled above */
    if (school === 'ecc') {
      for (var i = 0; i < us.length - 1; i++) {
        if (us[i].s === 's' && us[i + 1].s === 'c' && front(us, i + 1)) { out[i] = 'ʃ'; out[i + 1] = ''; }
        if (us[i].s === 'g' && us[i + 1].s === 'n') { out[i] = 'ɲ'; out[i + 1] = 'ɲ'; }
        if (us[i].s === 'x' && us[i + 1].s === 'c' && front(us, i + 1)) { out[i] = 'kʃ'; out[i + 1] = ''; }
      }
    }
    if (school === 'fra' && us.length > 2) {
      var L = us.length;
      if (us[L - 1].s === 'm' && us[L - 2].s === 'u') { out[L - 2] = 'ɔ'; }
    }
    /* syllables */
    var sy = syllables(us), pos = 0, ipaSyl = [], textSyl = [];
    var si = stressOf(sy, w, school, ana);
    sy.forEach(function (g) {
      var parts = [], tx = [];
      g.forEach(function () { parts.push(out[pos]); tx.push(us[pos].s); pos++; });
      ipaSyl.push(parts.join('')); textSyl.push(tx.join(''));
    });
    var ipa = ipaSyl.map(function (s, k) { return (k === si && sy.length > 1 ? 'ˈ' : '') + s; }).join('.').replace('.ˈ', 'ˈ');
    if (sy.length === 1) ipa = ipaSyl[0];
    return { ipa: ipa, syl: ipaSyl, text: textSyl, stress: si };
  }

  /* ---- respelling for a speech-synthesis voice ---- */
  var VOICE_LANG = { cla: ['la', 'it-IT', 'es-ES'], ecc: ['la', 'it-IT'], ger: ['de-DE'], fra: ['fr-FR'] };
  function respell(word, school, ana, style) {
    var w = norm(word); if (!w) return '';
    var us = units(w);
    var o = us.map(function (x, i) {
      var s = x.s, nx = us[i + 1];
      if (x.t === 'v') {
        if (school === 'cla' || school === 'ecc') {
          if (s === 'ae') return school === 'cla' ? 'ai' : 'e'; if (s === 'oe') return school === 'cla' ? 'oi' : 'e';
          if (s === 'au') return 'au'; if (s === 'eu') return 'eu'; if (s === 'y') return 'i';
        }
        if (school === 'ger') { if (s === 'ae') return 'ä'; if (s === 'oe') return 'ö'; if (s === 'y') return 'ü'; }
        if (school === 'fra') { if (s === 'ae' || s === 'oe') return 'é'; if (s === 'au') return 'o'; if (s === 'eu') return 'eu'; }
        return s;
      }
      switch (s) {
        case 'qu': return school === 'ger' ? 'kw' : 'cu';
        case 'gu': return (style === 'es' && nx && nx.t === 'v' && FRONT.test(nx.s)) ? 'gü' : 'gu';     /* sanguine: Spanish needs gü to sound the u */
        case 'su': return 'su';
        case 'ph': return school === 'cla' ? 'p' : 'f';
        case 'th': return 't';
        case 'ch': return 'k';
        case 'x': return 'ks';
        case 'v': return school === 'cla' ? 'u' : 'v';
        case 'j': return school === 'fra' ? 'j' : 'i';
        case 'h': return (school === 'ecc' && /^(mihi|nihil)$/.test(w)) ? 'k' : '';       /* ecclesiastical: [miki], [nikil] */
        case 'z': return school === 'ger' ? 'ts' : (style === 'es' ? 'ds' : 'z');
        case 'c':
          /* /k/ is written ch before e/i for an Italian voice (che, chi), but Spanish reads ch as [tʃ]: there it is k */
          if (school === 'cla') return (nx && nx.t === 'v' && FRONT.test(nx.s)) ? (style === 'es' ? 'k' : 'ch') : 'c';
          if (nx && nx.t === 'v' && FRONT.test(nx.s)) {
            if (school === 'ecc') return (us[i - 1] && us[i - 1].s === 's' && style === 'es') ? '' : (style === 'es' ? 'ch' : 'c');   /* [tʃ]; sce/sci: [ʃ] */
            return school === 'ger' ? 'z' : 's';
          }
          if (school === 'fra' || school === 'ger') return 'k';
          return nx && nx.t === 'v' && /^(a|o|u)/.test(nx.s) ? 'c' : 'k';    /* before a consonant or at the end: k (nec -> nek, never nech) */
        case 'g':
          if (school === 'cla') return (nx && nx.t === 'v' && /^(e|i|y|ae|oe)/.test(nx.s)) ? 'gh' : 'g';
          if (school === 'ecc' && style === 'es' && nx && nx.s === 'n') return 'ñ';
          if (nx && nx.t === 'v' && FRONT.test(nx.s)) return school === 'ecc' ? (style === 'es' ? 'y' : 'g') : (school === 'fra' ? 'j' : 'g');   /* Spanish has no [dʒ]: y */
          return 'g';
        case 'n': return (school === 'ecc' && style === 'es' && us[i - 1] && us[i - 1].s === 'g') ? '' : 'n';
        case 't': return 't';
        case 's':
          if (school === 'ecc' && style === 'es' && nx && nx.s === 'c' && us[i + 2] && us[i + 2].t === 'v' && FRONT.test(us[i + 2].s)) return 'sh';
          if ((school === 'cla' || school === 'ecc') && us[i - 1] && us[i - 1].t === 'v' && nx && nx.t === 'v') return 'ss';   /* never voiced between vowels */
          return 's';
        default: return s;
      }
    });
    if (style) {
      var su = stressUnit(w, school, ana);
      if (su.k >= 0 && o[su.k]) {
        var m = { it: { a: 'à', e: 'é', i: 'ì', o: 'ó', u: 'ù' }, es: { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' } }[style];
        if (m) o[su.k] = o[su.k].replace(/[aeiou]/, function (c) { return m[c]; });
      }
    }
    o = o.join('');
    if (school === 'ecc') o = o.replace(/([a-z]?)ti(?=[aeou])/g, function (m, p) { return /[stx]/.test(p) ? m : p + (style === 'es' ? 'tsi' : 'zi'); });   /* gratia, but not hostia, ostium */
    if (school === 'ger') o = o.replace(/ti(?=[aeou])/g, 'tsi');
    if (school === 'fra') o = o.replace(/ti(?=[aeou])/g, 'si').replace(/um$/, 'om').replace(/e$/, 'é');
    return o;
  }

  /* abbreviated first names are read out in full ("C. Iulius Caesar" -> Gaius ...) */
  var PRAE = { 'A.': 'Aulus', 'App.': 'Appius', 'Ap.': 'Appius', 'C.': 'Gaius', 'Cn.': 'Gnaeus', 'D.': 'Decimus', 'K.': 'Kaeso', 'L.': 'Lucius', 'M.': 'Marcus', "M'.": 'Manius', 'Mam.': 'Mamercus', 'N.': 'Numerius', 'P.': 'Publius', 'Q.': 'Quintus', 'Ser.': 'Servius', 'Sex.': 'Sextus', 'Sp.': 'Spurius', 'T.': 'Titus', 'Ti.': 'Tiberius', 'Tib.': 'Tiberius' };

  function pickVoice(school, voices) {
    var want = VOICE_LANG[school] || ['it-IT'];
    for (var i = 0; i < want.length; i++) {
      var l = want[i].toLowerCase();
      var m = voices.filter(function (v) { return v.lang && v.lang.toLowerCase().replace('_', '-').indexOf(l) === 0; });
      if (m.length) { m.sort(function (a, b) { return (b.localService ? 1 : 0) - (a.localService ? 1 : 0); }); return { voice: m[0], native: i === 0 && l === 'la' }; }
    }
    return null;
  }

  /* speak a line (or one word) in a school; callback on end */
  function styleFor(v) {
    var l = v && v.lang ? v.lang.toLowerCase().replace('_', '-') : '';
    return l.indexOf('it') === 0 ? 'it' : l.indexOf('es') === 0 ? 'es' : null;
  }
  function voicesNow() { return ('speechSynthesis' in window) ? (window.speechSynthesis.getVoices() || []) : []; }
  function speak(text, school, opts) {
    opts = opts || {};
    if (!('speechSynthesis' in window)) { if (opts.fail) opts.fail('nosynth'); return false; }
    var voices = voicesNow();
    var pv = null;
    if (opts.voiceName) { var vv = voices.filter(function (v) { return v.name === opts.voiceName; })[0]; if (vv) pv = { voice: vv, native: /^la/i.test(vv.lang) }; }
    if (!pv) pv = pickVoice(school, voices);
    if (!pv && voices.length === 0) { /* voices load late in some browsers */ window.speechSynthesis.onvoiceschanged = function () { window.speechSynthesis.onvoiceschanged = null; speak(text, school, opts); }; return true; }
    var style = pv ? styleFor(pv.voice) : null;
    /* the browser voice gets respelled Latin; a native Latin voice gets the text as it is */
    function prep(chunk) {
      return String(chunk).split(/(\s+)/).map(function (t) { t = PRAE[t] || t; return /^\s+$/.test(t) ? t : (pv && pv.native ? t : respell(t.replace(/[^A-Za-zÀ-ž]/g, ''), school, opts.ana ? opts.ana(t.replace(/[^A-Za-zÀ-ž]/g, '')) : null, style)); }).join('');
    }
    var lang = pv ? pv.voice.lang : (VOICE_LANG[school] || ['it-IT']).slice(-1)[0];
    /* a passage (a string or an array of lines) is spoken clause by clause, with pauses at its punctuation (see /rhet.js) */
    if (typeof window !== 'undefined' && window.Rhet) {
      return window.Rhet.play(opts.items || text, { greek: false, verse: !!opts.verse, rate: opts.rate || 0.85, voice: pv ? pv.voice : null, lang: lang, prep: prep, onitem: opts.onitem, onend: opts.onend });
    }
    var u = new SpeechSynthesisUtterance(prep(Array.isArray(text) ? text.join(' ') : text));
    u.lang = lang; if (pv) u.voice = pv.voice;
    u.rate = opts.rate || 0.85;
    if (opts.onend) u.onend = opts.onend;
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    return true;
  }
  function stop() { if (typeof window !== 'undefined' && window.Rhet) window.Rhet.stop(); if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }

  return { SCHOOLS: SCHOOLS, norm: norm, units: units, syllables: syllables, transcribe: transcribe, accent: accent, voices: voicesNow, respell: respell, speak: speak, stop: stop, pickVoice: pickVoice };
});
