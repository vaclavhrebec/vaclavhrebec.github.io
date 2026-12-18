/* Hellenika · Greek pronunciation: rule-based IPA for three schools, transliteration, speech.
   Schools: att = reconstructed Classical Attic (5th–4th c. BC, after W. S. Allen, Vox Graeca),
            ery = "Erasmian" school pronunciation (a common classroom convention),
            mod = Modern Greek sounds applied to the old text (Reuchlinian / Byzantine tradition).
   Vowel length of α ι υ is not written in ordinary texts; it is shown only where a macron is present. */
(function (root) {
  'use strict';
  var V = 'αεηιουω';
  function parse(word) {
    var s = String(word).normalize('NFD'), out = [], cur = null, i, c;
    for (i = 0; i < s.length; i++) {
      c = s[i];
      if (/[̀-ͯ]/.test(c)) {
        if (!cur) continue;
        if (c === '́') cur.acc = 'a'; else if (c === '̀') cur.acc = 'g'; else if (c === '͂') cur.acc = 'c';
        else if (c === '̓') cur.br = 's'; else if (c === '̔') cur.br = 'r';
        else if (c === 'ͅ') cur.ys = true; else if (c === '̈') cur.di = true;
        else if (c === '̄') cur.long = true; else if (c === '̆') cur.short = true;
        continue;
      }
      var l = c.toLowerCase(); if (l === 'ς') l = 'σ';
      if (!/[α-ω]/.test(l)) continue;
      cur = { c: l, acc: '', br: '', ys: false, di: false, long: false, short: false, cap: c !== l && c !== 'ς' };
      out.push(cur);
    }
    return out;
  }
  function isV(t) { return V.indexOf(t.c) >= 0; }
  // group letters into units: vowel nuclei (single vowels / diphthongs) and consonants
  function units(word) {
    var L = parse(word), U = [], i = 0;
    while (i < L.length) {
      var t = L[i], n = L[i + 1];
      if (isV(t)) {
        var dip = '';
        if (n && isV(n) && !n.di && !t.ys) {
          var p = t.c + n.c;
          if (/^(αι|ει|οι|υι|αυ|ευ|ου|ηυ|ωυ)$/.test(p)) dip = p;
        }
        if (dip) {
          U.push({ k: 'v', g: dip, acc: t.acc || n.acc, br: t.br || n.br, ys: false, long: t.long || n.long });
          i += 2;
        } else { U.push({ k: 'v', g: t.c, acc: t.acc, br: t.br, ys: t.ys, long: t.long, short: t.short }); i++; }
      } else { U.push({ k: 'c', g: t.c, br: t.br }); i++; }
    }
    return U;
  }
  var VOICELESS = 'θκξπστφχψ';
  function vowelIPA(u, sch, next) {
    var g = u.g, r;
    if (sch === 'mod') {
      var M = { 'α': 'a', 'ε': 'e', 'η': 'i', 'ι': 'i', 'ο': 'o', 'υ': 'i', 'ω': 'o', 'αι': 'e', 'ει': 'i', 'οι': 'i', 'υι': 'i', 'ου': 'u' };
      if (M[g]) return M[g];
      var f = next && VOICELESS.indexOf(next.g) >= 0 && next.k === 'c' || !next;
      var v = f ? 'f' : 'v';
      if (g === 'αυ') return 'a' + v; if (g === 'ευ') return 'e' + v; if (g === 'ηυ' || g === 'ωυ') return 'i' + v;
      return g;
    }
    var A = sch === 'att';
    var T = { 'ε': 'e', 'η': 'ɛː', 'ο': 'o', 'ω': 'ɔː', 'υ': 'y', 'αι': 'ai', 'οι': 'oi', 'υι': 'yi', 'αυ': 'au', 'ευ': 'eu', 'ηυ': 'ɛːu', 'ωυ': 'ɔːu' };
    if (g === 'α') r = u.long ? 'aː' : 'a'; else if (g === 'ι') r = u.long ? 'iː' : 'i'; else if (g === 'υ') r = u.long ? 'yː' : 'y';
    else if (g === 'ει') r = A ? 'eː' : 'ei'; else if (g === 'ου') r = A ? 'oː' : 'uː';
    else r = T[g] || g;
    if (u.ys) r = (g === 'α' ? 'aː' : g === 'η' ? 'ɛː' : 'ɔː') + (A ? 'i' : '');
    return r;
  }
  function consIPA(u, prev, next, sch) {
    var g = u.g, nx = next && next.k === 'c' ? next.g : '';
    if (g === 'γ') {
      if (prev && prev.k === 'c' && prev.g === 'γ') return 'g';
      if (nx && 'γκξχ'.indexOf(nx) >= 0) return 'ŋ';
      if (sch === 'mod') return next && next.k === 'v' && /^(ε|η|ι|υ|αι|ει|οι|υι)$/.test(next.g) ? 'ʝ' : 'ɣ';
      return 'g';
    }
    if (g === 'σ') return (nx && 'βγδμ'.indexOf(nx) >= 0) ? 'z' : 's';
    if (g === 'ρ') return u.br === 'r' && sch === 'att' ? 'r̥' : 'r';
    var m = { 'β': 'b', 'δ': 'd', 'ζ': sch === 'att' ? 'zd' : 'z', 'κ': 'k', 'λ': 'l', 'μ': 'm', 'ν': 'n', 'ξ': 'ks', 'π': 'p', 'τ': 't', 'ψ': 'ps' };
    if (sch === 'mod') { m['β'] = 'v'; m['δ'] = 'ð'; m['θ'] = 'θ'; m['φ'] = 'f'; m['χ'] = 'x'; }
    else if (sch === 'att') { m['θ'] = 'tʰ'; m['φ'] = 'pʰ'; m['χ'] = 'kʰ'; }
    else { m['θ'] = 'θ'; m['φ'] = 'f'; m['χ'] = 'x'; }
    return m[g] || g;
  }
  function ipa(word, sch) {
    sch = sch || 'att';
    var U = units(word), out = [], i, nuc = [];
    if (sch === 'mod') {
      // μπ ντ γκ → b d g (inside words)
      for (i = 1; i < U.length - 1; i++) {
        if (U[i].k === 'c' && U[i - 1].k === 'v' || true) {
          var p = U[i].g + (U[i + 1] && U[i + 1].g);
          if (U[i].k === 'c' && U[i + 1].k === 'c') {
            if (p === 'μπ') { U[i].g = 'μ'; U[i + 1].g = 'μπ'; }
          }
        }
      }
    }
    for (i = 0; i < U.length; i++) if (U[i].k === 'v') nuc.push(i);
    // stress: syllable of the accented nucleus
    var stressAt = -1;
    for (i = 0; i < nuc.length; i++) if (U[nuc[i]].acc) stressAt = nuc[i];
    // onset start for each nucleus
    var onsetStart = {};
    for (var q = 0; q < nuc.length; q++) {
      var n = nuc[q], j = n; if (q === 0) { onsetStart[n] = 0; continue; }
      var prevN = nuc[q - 1], cl = n - prevN - 1;
      if (cl <= 0) j = n;
      else if (cl === 1) j = n - 1;
      else {
        var a = U[n - 2].g, b = U[n - 1].g;
        if ((/[πβφκγχτδθ]/.test(a) && /[λρμν]/.test(b)) || (a === 'σ' && /[πτκθφχμν]/.test(b)) || (/[πκτ]/.test(a) && /[τθ]/.test(b) && false)) j = n - 2; else j = n - 1;
      }
      onsetStart[n] = j;
    }
    var res = '', done = {};
    var rough = U[0] && U[0].k === 'v' && U[0].br === 'r';
    for (i = 0; i < U.length; i++) {
      var u = U[i], s;
      if (u.k === 'v') s = vowelIPA(u, sch, U[i + 1]); else s = consIPA(u, U[i - 1], U[i + 1], sch);
      if (u.k === 'c' && U[i + 1] && U[i + 1].k === 'c' && U[i + 1].g === u.g && 'βδζθκλμνπρστφχ'.indexOf(u.g) >= 0) { continue; }
      if (u.k === 'c' && U[i - 1] && U[i - 1].k === 'c' && U[i - 1].g === u.g && u.g !== 'γ' && sch !== 'mod') s += 'ː';
      if (i === 0 && rough && sch !== 'mod') s = 'h' + s;
      if (u.k === 'v' && i > 0 && u.br === 'r' && sch !== 'mod' && i === 0) { }
      if (i === stressAt || (stressAt >= 0 && onsetStart[stressAt] === i)) { if (onsetStart[stressAt] === i && nuc.length > 1) res += 'ˈ'; }
      res += s;
    }
    return res.replace(/ˈ+/g, 'ˈ');
  }
  var TL = { 'α': 'a', 'β': 'b', 'γ': 'g', 'δ': 'd', 'ε': 'e', 'ζ': 'z', 'η': 'ē', 'θ': 'th', 'ι': 'i', 'κ': 'k', 'λ': 'l', 'μ': 'm', 'ν': 'n', 'ξ': 'x', 'ο': 'o', 'π': 'p', 'ρ': 'r', 'σ': 's', 'τ': 't', 'υ': 'y', 'φ': 'ph', 'χ': 'ch', 'ψ': 'ps', 'ω': 'ō' };
  function translit(word) {
    var U = units(word), r = '';
    for (var i = 0; i < U.length; i++) {
      var u = U[i], g = u.g, s;
      if (u.k === 'v') {
        if (g.length === 2) s = TL[g[0]] + (g[1] === 'υ' ? 'u' : TL[g[1]]);
        else s = TL[g] + (u.ys ? 'i' : '');
        if (g === 'ου') s = 'ou';
        if (u.br === 'r') s = 'h' + s;
      } else if (g === 'γ' && U[i + 1] && U[i + 1].k === 'c' && 'γκξχ'.indexOf(U[i + 1].g) >= 0) s = 'n';
      else if (g === 'ρ' && u.br === 'r') s = 'rh';
      else s = TL[g] || g;
      r += s;
    }
    return r;
  }
  function voices() {
    try { return (root.speechSynthesis ? root.speechSynthesis.getVoices() : []).filter(function (v) { return /^el/i.test(v.lang); }); } catch (e) { return []; }
  }
  /* text: one string or an array of strings (sentences). Spoken clause by clause with pauses at the punctuation (see /rhet.js). */
  function speak(text, opt) {
    opt = opt || {};
    try {
      var ss = root.speechSynthesis; if (!ss) return false;
      var vs = voices(), v = null;
      if (opt.voice) vs.forEach(function (x) { if (x.name === opt.voice) v = x; });
      v = v || vs[0];
      var items = (Array.isArray(text) ? text : [text]).map(function (t) { return String(t).normalize('NFC'); });
      if (root.Rhet) {
        root.Rhet.play(items, { greek: true, rate: opt.rate || 0.85, voice: v || null, lang: 'el-GR', onitem: opt.onitem, onend: opt.onend });
        return !!v;
      }
      ss.cancel();
      var u = new SpeechSynthesisUtterance(items.join(' '));
      u.lang = 'el-GR'; if (v) u.voice = v;
      u.rate = opt.rate || 0.85;
      if (opt.onend) u.onend = opt.onend;
      ss.speak(u);
      return !!v;
    } catch (e) { return false; }
  }
  function stop() { try { if (root.Rhet) root.Rhet.stop(); root.speechSynthesis.cancel(); } catch (e) { } }
  root.GreekPron = { ipa: ipa, translit: translit, units: units, parse: parse, speak: speak, stop: stop, voices: voices };
})(typeof window !== 'undefined' ? window : globalThis);
