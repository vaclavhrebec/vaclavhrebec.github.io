/* Latinum · the application: Today, Words, Grammar, Reading, Bibliotheca, Progress.
   Client-side only; progress is kept in localStorage ('fontes.v1'). */
(function () {
  'use strict';
  var L = window.Latin, P = window.LatinPron, FI = window.FI, t = FI.t;
  var LANGS = ['en', 'de', 'fr', 'cs', 'es'];
  var LEVELS = 40;
  var BANDS = [[1, 'A1'], [8, 'A2'], [15, 'B1'], [23, 'B2'], [31, 'C1'], [37, 'C2']];
  var BOX_DAYS = [0, 1, 2, 4, 8, 16, 32, 64];
  var CASES = ['nom', 'gen', 'dat', 'acc', 'abl', 'voc'];
  var HAS_TTS = 'speechSynthesis' in window;
  var lang = 'en';
  /* self-test texts: window.TRQ maps an English original to [de, fr, es, cs] */
  function qt(x) { var m = window.TRQ && window.TRQ[x], k = { de: 0, fr: 1, es: 2, cs: 3 }[lang]; return m && k != null && m[k] ? m[k] : x; }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- data ---------- */
  var ENT = [], IDX = new L.Index(), BYKEY = {}, SEEN = {}, BYID = {}, nid = 0;
  (window.FV || []).forEach(function (b) {
    L.parseVocab(b.text, b.tier, nid).forEach(function (e) {
      nid++; var k = e.pos + ':' + e.lemma, k2 = k + ':' + (e.parts || []).join(','); if (SEEN[k2]) return; SEEN[k2] = 1;
      if (!BYKEY[k]) BYKEY[k] = e; BYID[e.id] = e; ENT.push(e); IDX.add(e);
    });
  });
  var TEXTS = window.FONTES_TEXTS || [], TBYID = {};
  /* English translations written line by line (data/tr-texts-*.js): fill in the empty second element of each line */
  TEXTS.forEach(function (x) { var tr = window.FONTES_TR && window.FONTES_TR[x.id]; if (tr && tr.length === x.lines.length) x.lines.forEach(function (ln, i) { if (!ln[1] && tr[i]) ln[1] = tr[i]; }); });
  TEXTS.forEach(function (x) { TBYID[x.id] = x; });
  var GRAM = (window.FG || []).map(function (x, i) { x._i = i; return x; }).sort(function (a, b) { return (a.lv || ((a.gr || 1) - 1) * 5 + 1) - (b.lv || ((b.gr || 1) - 1) * 5 + 1) || a._i - b._i; }), GBYID = {};
  GRAM.forEach(function (x) { GBYID[x.id] = x; });

  /* ---------- state ---------- */
  var KEY = 'fontes.v1';
  function defState() { return { v: 1, xp: 0, cards: {}, lessons: {}, reads: {}, days: {}, set: { school: 'cla', rate: 0.85, perDay: 8, deck: 'full', mus: false, tr: true, stress: true, voice: '' } }; }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY));
      if (o && o.v === 1) { var d = defState(); o.set = o.set || {}; for (var k in d.set) if (!(k in o.set)) o.set[k] = d.set[k]; ['cards', 'lessons', 'reads', 'days'].forEach(function (x) { o[x] = o[x] || {}; }); return o; }
    } catch (e) { /* none */ }
    return defState();
  }
  var st = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode */ } }
  function dayNo(d) { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }
  function log(n) { var k = dayNo(); st.days[k] = (st.days[k] || 0) + n; save(); }
  function lvlOf(x) { return x.lv || ((x.gr || 1) - 1) * 5 + 1; }
  function bandOf(l) { var b = BANDS[0][1]; BANDS.forEach(function (x) { if (l >= x[0]) b = x[1]; }); return b; }
  /* the level is computed from what has been learnt (lessons done, words known, texts read), not from points */
  function overall() {
    var done = Object.keys(st.lessons).filter(function (k) { return st.lessons[k] && st.lessons[k].done; }).length;
    var known = 0; for (var k in st.cards) if (st.cards[k].b >= 4) known++;
    var tgt = Math.max(1, Math.min(5000, deckList().length));
    var g = done / Math.max(1, GRAM.length), v = Math.min(1, known / tgt), r = Math.min(1, Object.keys(st.reads).length / Math.max(1, TEXTS.length));
    var p = 0.4 * g + 0.4 * v + 0.2 * r, lv = Math.max(1, Math.min(LEVELS, 1 + Math.floor(p * (LEVELS - 0.001))));
    return { p: p, level: lv, band: bandOf(lv), g: g, v: v, r: r, done: done, known: known, tgt: tgt };
  }

  /* ---------- formatting ---------- */
  function gloss(e) { return e.gloss[lang] || e.gloss.en; }
  function gsym(g) { return (g === 'm' || g === 'f' || g === 'n') ? t(g + '_') : ''; }
  function partsLine(e) {
    var p = e.parts;
    if (e.pos === 'n') return p.join(', ') + (e.gender && e.gender !== 'c' ? ' ' + gsym(e.gender) : '');
    if (e.pos === 'v') {
      if (e.base === 'vf') return p.map(function (x) { return x.split(':')[0]; }).join(', ');
      var q = p.slice(); if (/^[ds]\d/.test(e.base) && q[2]) q[2] = q[2] + ' sum';
      return q.filter(function (x) { return x && x !== '-'; }).join(', ');
    }
    return p.join(', ');
  }
  function describe(e) {
    var s = [t('pos_' + e.pos)], b = e.base, m;
    if (e.pos === 'n') { if ((m = /^n(\d)/.exec(b))) s.push(t('decl') + ' ' + m[1]); else s.push(t('indecl')); if (e.gender && e.gender !== 'c') s.push(t(e.gender)); }
    else if (e.pos === 'v') {
      if (b === 'vx') s.push(t('irreg')); else if (b === 'vf') s.push(t('defective')); else if (b === 'vp') s.push(t('defective'));
      else if (b.charAt(0) === 'd') s.push(t('dep')); else if (b.charAt(0) === 's') s.push(t('semi'));
      else if ((m = /\d/.exec(b))) s.push(t('conj') + ' ' + (m[0]));
    } else if (e.pos === 'adj') { if ((m = /^a(\d)/.exec(b))) s.push(t('decl') + ' ' + (m[1] === '1' ? '1/2' : '3')); }
    else if (e.pos === 'prep') s.push(/accabl/.test(e.cls) ? t('governs_both') : /abl/.test(e.cls) ? t('governs_abl') : t('governs_acc'));
    return s.join(' · ');
  }
  function voice(v) { return v === 'pas' ? t('pas') : v === 'dep' ? t('dep_v') : t('act'); }
  function nominal(f) {
    var s = [];
    if (f.c) s.push(t(f.c)); if (f.n) s.push(t(f.n === 's' ? 'sg' : 'pl'));
    var g = gsym(f.g); if (g) s.push(g); if (f.d) s.push(t(f.d === 'comp' ? 'd_comp' : 'd_sup'));
    return s.join(' ');
  }
  function fmtF(f) {
    if (f.adv) return t('adv_form');
    if (f.m === 'ind' || f.m === 'sub' || f.m === 'imp') return t('p' + f.p) + ' ' + t(f.n === 's' ? 'sg' : 'pl') + ' · ' + t(f.t) + ' ' + t(f.m) + ' ' + voice(f.v);
    if (f.m === 'inf') return t(f.t) + ' ' + t('inf') + ' ' + voice(f.v);
    if (f.m === 'ptc') return t(f.t) + ' ' + voice(f.v) + ' ' + t('ptc') + ' · ' + nominal(f);
    if (f.m === 'gdv') return t('gdv') + ' · ' + nominal(f);
    if (f.m === 'ger') return t('ger') + ' · ' + t(f.c);
    if (f.m === 'sup') return t('sup') + ' · ' + t(f.c);
    return nominal(f);
  }
  function fkey(f) { return [f.m, f.t, f.v, f.p, f.n, f.c, f.g, f.d, f.adv ? 'adv' : ''].join('|'); }

  /* ---------- pronunciation helpers ---------- */
  function ana(word) { return IDX.analyze(word) || []; }
  function hintFor(r) {
    if (!r || !r.length) return {};
    var x = L.rank(r)[0], h = {};
    if (x.e.pos === 'v') { var m = /\d.*/.exec(x.e.base); if (m && /^[1-4]i?$/.test(m[0])) h.verb = m[0]; }
    if (x.enc === 'que' || x.enc === 'ne' || x.enc === 've' || x.enc === 'ue') h.enc = true;
    return h;
  }
  function ipaOf(word) { return P.transcribe(word, st.set.school, hintFor(ana(word))).ipa; }
  function say(text) { P.speak(text, st.set.school, { rate: st.set.rate, voiceName: st.set.voice, ana: function (w) { return hintFor(ana(w)); } }); }
  /* verse (poetry, hymns, short unpunctuated lines) is breathed at the end of every line; prose runs on from sentence to sentence */
  function isVerse(x) {
    if (x.topic === 'poet' || x.track === 'poet' || x.track === 'med') return true;
    var n = x.lines.length, un = 0, w = 0;
    x.lines.forEach(function (l) { if (!/[.!?:]\s*$/.test(l[0])) un++; w += l[0].split(/\s+/).length; });
    return n > 3 && un / n > 0.5 && w / n < 12;
  }
  function markSpeaking(i) {
    document.querySelectorAll('#rtext .ln.speaking').forEach(function (n) { n.classList.remove('speaking'); });
    if (i == null) return;
    var n = document.querySelector('#rtext .ln[data-li="' + i + '"]');
    if (n) { n.classList.add('speaking'); try { n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* none */ } }
  }
  /* read lines of the open text aloud, clause by clause, pausing at the punctuation; the line being read is highlighted */
  function sayLines(from, to) {
    var x = CUR.x, idx = [], i;
    for (i = from; i <= to; i++) idx.push(i);
    P.speak(idx.map(function (k) { return x.lines[k][0]; }), st.set.school, {
      rate: st.set.rate, voiceName: st.set.voice, verse: isVerse(x), ana: function (w) { return hintFor(ana(w)); },
      onitem: function (k) { markSpeaking(idx[k]); }, onend: function () { markSpeaking(null); }
    });
  }
  function voiceOptions() {
    var vs = P.voices().slice().sort(function (a, b) { return (a.lang || '').localeCompare(b.lang || '') || a.name.localeCompare(b.name); });
    var h = '<option value="">' + esc(t('voice_auto')) + '</option>';
    vs.forEach(function (v) { h += '<option value="' + esc(v.name) + '"' + (st.set.voice === v.name ? ' selected' : '') + '>' + esc(v.name + ' (' + v.lang + ')') + '</option>'; });
    return h;
  }
  function acc(word, r) { return st.set.stress ? P.accent(word, st.set.school, hintFor(r || ana(word))) : word; }
  function lemAcc(e) {
    if (!st.set.stress) return e.lemma;
    var h = {}, m = /^[vds](3i|[1-4])/.exec(e.base); if (e.pos === 'v' && m) h.verb = m[1];
    return P.accent(e.lemma, st.set.school, h);
  }
  function btnSay(w, label) { return HAS_TTS ? '<button class="btn sec sm" data-act="say" data-w="' + esc(w) + '" title="' + esc(t('listen')) + '">🔊' + (label ? ' ' + esc(t('listen')) : '') + '</button>' : ''; }

  /* ---------- paradigm tables ---------- */
  function cell(a) { return a && a.length ? a.map(esc).join(' / ') : '–'; }
  function nounTab(e) {
    var o = L.nounTable(e), h = '<div class="scroll"><table class="par"><tr><th></th><th>' + t('sg') + '</th><th>' + t('pl') + '</th></tr>';
    CASES.forEach(function (c) { h += '<tr><th>' + t(c) + '</th><td>' + cell(o.sg[c]) + '</td><td>' + cell(o.pl[c]) + '</td></tr>'; });
    return h + '</table></div>';
  }
  function matrix(forms) {
    var gs = ['m', 'f', 'n'].filter(function (g) { return forms.some(function (x) { return x.f.g === g; }); });
    if (!gs.length) gs = [''];
    var o = {}; forms.forEach(function (x) { var g = gs[0] === '' ? '' : (x.f.g || ''); if (gs[0] !== '' && !g) return; var k = x.f.n + g + x.f.c; (o[k] = o[k] || []).push(x.form); });
    var h = '<div class="scroll"><table class="par"><tr><th></th>';
    ['s', 'p'].forEach(function (n) { gs.forEach(function (g) { h += '<th>' + t(n === 's' ? 'sg_' : 'pl_') + (g ? ' ' + gsym(g) : '') + '</th>'; }); });
    h += '</tr>';
    CASES.forEach(function (c) { h += '<tr><th>' + t(c) + '</th>'; ['s', 'p'].forEach(function (n) { gs.forEach(function (g) { h += '<td>' + cell(L.uniq(o[n + g + c] || [])) + '</td>'; }); }); h += '</tr>'; });
    return h + '</table></div>';
  }
  function adjTab(e, deg) {
    var forms = L.formsOf(e).filter(function (x) { return !x.f.adv && (x.f.d || '') === (deg || ''); });
    return forms.length ? (deg ? '<h4 class="small muted">' + t(deg === 'comp' ? 'd_comp' : 'd_sup') + '</h4>' : '') + matrix(forms) : '';
  }
  function personTab(rows) {
    var h = '<div class="scroll"><table class="par"><tr><th></th><th>' + t('sg') + '</th><th>' + t('pl') + '</th></tr>';
    for (var i = 0; i < 3; i++) h += '<tr><th>' + t('p' + (i + 1)) + '</th><td>' + cell(rows[i]) + '</td><td>' + cell(rows[i + 3]) + '</td></tr>';
    return h + '</table></div>';
  }
  function verbSection(C, path) {
    var q = path.split('.'), voiceK = q[0] === 'dep' ? 'pas' : q[0], v = C[voiceK];
    if (q.length === 3) {
      var rows = v && v[q[1]] && v[q[1]][q[2]]; if (!rows) return '';
      var title = t(q[2]) + ' ' + t(q[1]) + ' ' + voice(q[0] === 'dep' ? 'dep' : q[0]);
      if (q[1] === 'imp') return '<h4 class="small muted">' + esc(title) + '</h4><div class="scroll"><table class="par"><tr><th>2 ' + t('sg_') + '</th><th>2 ' + t('pl_') + '</th></tr><tr><td>' + cell(rows[0]) + '</td><td>' + cell(rows[1]) + '</td></tr></table></div>';
      return '<h4 class="small muted">' + esc(title) + '</h4>' + personTab(rows);
    }
    var key = q[0];
    if (key === 'inf' && C.inf) return '<h4 class="small muted">' + t('inf') + '</h4><p class="lat">' + Object.keys(C.inf).map(function (k) { var a = k.split('_'); return '<span class="pill">' + t(a[0]) + ' ' + voice(a[1] === 'pas' && C.dep ? 'dep' : a[1]) + '</span>' + cell(C.inf[k]); }).join(' · ') + '</p>';
    if (key === 'ptc' && C.ptc) return '<h4 class="small muted">' + t('ptc') + '</h4><p class="lat">' + Object.keys(C.ptc).map(function (k) { var a = k.split('_'); return '<span class="pill">' + t(a[0]) + ' ' + voice(a[1]) + '</span>' + esc(C.ptc[k].parts.join(', ')); }).join(' · ') + '</p>';
    if (key === 'ger' && C.ger) return '<h4 class="small muted">' + t('ger') + '</h4><p class="lat">' + ['gen', 'dat', 'acc', 'abl'].map(function (c, i) { return '<span class="pill">' + t(c) + '</span>' + esc(C.ger[i]); }).join(' · ') + '</p>';
    if (key === 'gdv' && C.gdv) return '<h4 class="small muted">' + t('gdv') + '</h4><p class="lat">' + esc(C.gdv.parts.join(', ')) + '</p>';
    if (key === 'sup' && C.sup) return '<h4 class="small muted">' + t('sup') + '</h4><p class="lat">' + C.sup.map(function (x, i) { return '<span class="pill">' + t(i ? 'abl' : 'acc') + '</span>' + esc(x); }).join(' · ') + '</p>';
    return '';
  }
  function verbTab(e, sel) {
    var C; try { C = L.conjugation(e); } catch (err) { return ''; }
    if (!sel) {
      sel = [];
      ['act', 'pas'].forEach(function (vo) { if (!C[vo]) return; ['ind', 'sub', 'imp'].forEach(function (m) { if (C[vo][m]) Object.keys(C[vo][m]).forEach(function (tt) { sel.push(vo + '.' + m + '.' + tt); }); }); });
      ['inf', 'ptc', 'ger', 'gdv', 'sup'].forEach(function (k) { sel.push(k); });
    }
    return sel.map(function (p) { return verbSection(C, p); }).join('');
  }
  function paradigm(e, sel) {
    try {
      if (e.pos === 'n') return nounTab(e);
      if (e.pos === 'adj') return adjTab(e, '') + adjTab(e, 'comp') + adjTab(e, 'sup');
      if (e.pos === 'pron' || (e.pos === 'num' && L.PRON[e.parts[0]])) return matrix(L.formsOf(e));
      if (e.pos === 'v') return e.base === 'vf' ? '<p class="lat">' + esc(e.parts.map(function (x) { return x.split(':')[0]; }).join(', ')) + '</p>' : verbTab(e, sel);
    } catch (err) { return ''; }
    return '<p class="lat">' + esc(L.uniq(e.parts).join(', ')) + '</p>';
  }

  /* ---------- word analysis panel ---------- */
  function lemmaBlock(g) {
    var e = g.e, seen = {}, feats = [];
    (g.fs || []).forEach(function (f) { var s = fmtF(f); if (s && !seen[s]) { seen[s] = 1; feats.push(s); } });
    var s = '<div class="an"><div><b class="lat">' + esc(partsLine(e)) + '</b></div>';
    s += '<div class="small muted">' + esc(describe(e)) + (e.tags.indexOf('mus') >= 0 ? ' · ♪' : '') + '</div>';
    s += '<div>' + esc(gloss(e)) + '</div>';
    if (feats.length) s += feats.slice(0, 8).map(function (x) { return '<div class="feat">▸ ' + esc(x) + (g.enc ? ' <span class="muted">' + esc(t('enc_' + (g.enc === 'ue' ? 've' : g.enc))) + '</span>' : '') + '</div>'; }).join('') + (feats.length > 8 ? '<div class="small muted">… +' + (feats.length - 8) + '</div>' : '');
    s += '<div style="margin-top:.4rem"><button class="btn sec sm" data-act="forms" data-id="' + e.id + '">' + esc(t('show_forms')) + '</button></div><div class="forms" data-id="' + e.id + '"></div></div>';
    return s;
  }
  function analysisHTML(word) {
    var r = ana(word), h = '<div class="head lat">' + esc(acc(word, r)) + '</div>';
    h += '<div class="row small"><span class="ipa">/' + esc(ipaOf(word)) + '/</span>' + btnSay(word, true) + '</div>';
    if (!r.length) return h + '<p class="muted">' + esc(t('no_analysis')) + '</p>';
    L.groups(r).forEach(function (g, i) { if (i === 1) h += '<h3 class="small muted">' + esc(t('possible')) + '</h3>'; h += lemmaBlock(g); });
    return h;
  }

  /* ---------- sentence structure hints ---------- */
  var SUBORD = { ut: 1, cum: 1, quod: 1, quia: 1, quoniam: 1, si: 1, nisi: 1, ne: 1, dum: 1, donec: 1, postquam: 1, antequam: 1, priusquam: 1, quamquam: 1, quamvis: 1, etsi: 1, licet: 1, quasi: 1, tamquam: 1, quatenus: 1, ubi: 1, sicut: 1, quom: 1 };
  function lineToks(text) {
    return L.tokenize(text).filter(function (x) { return x.w; }).map(function (x) { return { w: x.w, r: ana(x.w) }; });
  }
  function isFin(a) { return (a.f.m === 'ind' || a.f.m === 'sub' || a.f.m === 'imp') && a.f.p; }
  function isMod(a) { return a.e.pos === 'adj' || a.f.m === 'ptc' || a.f.m === 'gdv' || (a.e.pos === 'pron' && a.f.g); }
  function gcompat(x, y) { return !x || !y || x === y || x === 'c' || y === 'c'; }
  function agrees(a, b) {
    if (!a.f.c || !b.f.c || a.f.c !== b.f.c || a.f.n !== b.f.n || !gcompat(a.f.g, b.f.g)) return false;
    return (isMod(a) && b.e.pos === 'n') || (isMod(b) && a.e.pos === 'n');
  }
  function governed(e) { return /accabl/.test(e.cls) ? ['acc', 'abl'] : /abl/.test(e.cls) ? ['abl'] : ['acc']; }
  function structure(toks, k) {
    var cur = toks[k], notes = [], hl = {}, seenN = {};
    function note(txt) { if (!seenN[txt]) { seenN[txt] = 1; notes.push(txt); } }
    function mark(j, c) { if (j !== k && !hl[j]) hl[j] = c; }
    var cr = cur.r;
    cr.forEach(function (a) {
      if (isFin(a)) {
        note(t('h_verb') + (a.f.m === 'imp' ? ' · ' + t('h_imp') : '') + (a.f.m === 'sub' ? ' · ' + t('h_sub_mood') : ''));
        if (a.f.p !== 3 && a.f.m !== 'imp') note(t('h_subj_end'));
        toks.forEach(function (o, j) { if (j === k) return; o.r.forEach(function (b) { if (a.f.p === 3 && b.f.c === 'nom' && b.f.n === a.f.n && (b.e.pos === 'n' || (b.e.pos === 'pron' && !/^(qui|quis|ego|tu|quicumque|aliquis)$/.test(b.e.lemma)))) { mark(j, 'h1'); note(t('h_subject') + ': ' + o.w); } else if (a.f.m !== 'imp' || true) if (b.f.c === 'acc' && (b.e.pos === 'n' || b.e.pos === 'pron') && !(j > 0 && toks[j - 1].r.some(function (p) { return p.e.pos === 'prep'; }))) { mark(j, 'h2'); note(t('h_object') + ': ' + o.w); } }); });
      }
      if (a.f.c && !a.f.m) {
        if (a.f.c === 'nom' && (a.e.pos === 'n' || (a.e.pos === 'pron' && !/^(qui|quis|ego|tu|quicumque|aliquis)$/.test(a.e.lemma)))) toks.forEach(function (o, j) { if (j !== k) o.r.forEach(function (b) { if (isFin(b) && b.f.p === 3 && b.f.n === a.f.n) { mark(j, 'h3'); note(t('h_subject') + ' → ' + o.w); } }); });
        if (a.f.c === 'acc') toks.forEach(function (o, j) { if (j !== k) o.r.forEach(function (b) { if (isFin(b)) { mark(j, 'h3'); note(t('h_object') + ' → ' + o.w); } }); });
      }
      if (a.f.c) toks.forEach(function (o, j) { if (j !== k) o.r.forEach(function (b) { if (agrees(a, b)) { mark(j, 'h1'); note(t('h_agrees') + ': ' + o.w); } }); });
      if (a.e.pos === 'prep') {
        var gv = governed(a.e);
        for (var j = k + 1; j < Math.min(toks.length, k + 5); j++) { if (toks[j].r.some(function (b) { return b.f.c && gv.indexOf(b.f.c) >= 0 && !b.f.m; })) { mark(j, 'h2'); note(t('h_prep') + ' ' + gv.map(function (c) { return t(c); }).join('/') + ': ' + toks[j].w); if (toks[j].r.some(function (b) { return b.e.pos === 'n'; })) break; } }
      }
      if (a.f.c && !a.f.m && k > 0) for (var p = Math.max(0, k - 3); p < k; p++) toks[p].r.forEach(function (b) { if (b.e.pos === 'prep' && governed(b.e).indexOf(a.f.c) >= 0) { mark(p, 'h2'); note(t('h_prep') + ' ' + t(a.f.c) + ': ' + toks[p].w); } });
      if (a.e.pos === 'conj' && SUBORD[a.e.lemma]) note(t('h_sub'));
      if (a.e.pos === 'pron' && (a.e.lemma === 'qui' || a.e.lemma === 'quicumque')) note(t('h_rel'));
      if (a.f.m === 'ptc') note(t('h_ptc'));
      if (a.f.m === 'gdv') note(t('h_gdv'));
      if (a.f.m === 'ptc' && a.f.c === 'abl') toks.forEach(function (o, j) { if (j !== k) o.r.forEach(function (b) { if (b.f.c === 'abl' && b.e.pos === 'n' && agrees(a, b)) { mark(j, 'h1'); note(t('h_abl_abs') + ': ' + o.w); } }); });
      if (a.f.m === 'inf') toks.forEach(function (o, j) { if (j !== k) o.r.forEach(function (b) { if (b.f.c === 'acc' && (b.e.pos === 'n' || b.e.pos === 'pron')) { mark(j, 'h2'); note(t('h_aci') + ' ' + o.w); } }); });
    });
    var cs = {}; cr.forEach(function (a) { if (a.f.c && !a.f.m) cs[a.f.c] = 1; });
    if (Object.keys(cs).length <= 2) ['gen', 'dat', 'abl', 'voc'].forEach(function (c) { if (cs[c]) note(t('h_' + c)); });
    return { notes: notes, hl: hl };
  }
  function lineOverview(toks) {
    var notes = [];
    toks.forEach(function (o) {
      var a = L.rank(o.r)[0]; if (!a) return;
      if (o.r.some(isFin)) notes.push(o.w + ' — ' + t('h_verb'));
      else if (a.e.pos === 'conj' && SUBORD[a.e.lemma]) notes.push(o.w + ' — ' + t('h_sub'));
      else if (a.e.pos === 'pron' && a.e.lemma === 'qui') notes.push(o.w + ' — ' + t('h_rel'));
      else if (o.r.some(function (b) { return b.f.m === 'ptc'; })) notes.push(o.w + ' — ' + t('h_ptc'));
      else if (o.r.some(function (b) { return b.f.m === 'inf'; })) notes.push(o.w + ' — ' + t('inf'));
    });
    return notes;
  }

  /* ---------- quiz runner ---------- */
  var Q = null;
  function runQuiz(el, cfg) {
    Q = { el: el, queue: cfg.queue.slice(), total: cfg.total || cfg.queue.length, i: 0, score: 0, answered: 0, cfg: cfg };
    pump();
  }
  function pump() {
    var q = Q.queue.shift(), el = Q.el;
    if (!q) { Q.cfg.done(Q); return; }
    Q.cur = q; Q.tries = 0;
    var h = '<div class="muted small">' + (Q.i + 1) + ' / ' + Q.total + (q.label ? ' · <span class="pill">' + esc(q.label) + '</span>' : '') + '</div>';
    if (q.type === 'intro') {
      var e = q.e;
      h += '<h3>' + esc(t('new_word_intro')) + '</h3><div class="big lat">' + esc(lemAcc(e)) + '</div><div class="row"><span class="ipa">/' + esc(ipaOf(e.lemma)) + '/</span>' + btnSay(e.lemma) + '</div>';
      h += '<p class="muted">' + esc(partsLine(e)) + '</p><p class="small muted">' + esc(describe(e)) + '</p><p style="font-size:1.2rem">' + esc(gloss(e)) + '</p>';
      h += '<button class="btn" data-act="qnext">' + esc(t('got_it')) + '</button>';
    } else {
      h += '<div>' + q.prompt + '</div>';
      if (q.type === 'choice') h += q.options.map(function (o, i) { return '<button class="opt" data-act="qpick" data-i="' + i + '">' + o.html + '</button>'; }).join('');
      else h += '<div class="row" style="margin-top:8px"><input type="text" id="qin" autocomplete="off" autocapitalize="off" spellcheck="false" style="flex:1;min-width:10rem"><button class="btn" data-act="qcheck">' + esc(t('check')) + '</button><button class="btn sec" data-act="qskip">' + esc(t('skip')) + '</button></div><div class="small muted">' + esc(t('tapped_hint')) + '</div>';
      h += '<div id="qfb"></div>';
    }
    el.innerHTML = h;
    var inp = $('#qin', el); if (inp) { inp.focus(); inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); qcheck(); } }); }
  }
  function qfinish(ok, shown) {
    var q = Q.cur; if (q.done) return; q.done = true; Q.i++; Q.answered++; if (ok) Q.score++;
    if (q.onAnswer) q.onAnswer(ok);
    if (!ok && q.retry && (!q.retried || q.until)) { var c = Object.assign({}, q, { retried: true, done: false, onAnswer: null, options: q.options ? shuffle(q.options) : q.options }); Q.queue.push(c); Q.total++; }
    var fb = $('#qfb', Q.el);
    fb.innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + esc(ok ? t('correct') : t('wrong')) + '</b>' + (shown ? ' ' + esc(t('answer_is')) + ' <span class="lat">' + shown + '</span>' : '') + (q.note ? '<div class="small muted">' + q.note + '</div>' : '') + '</div><button class="btn" data-act="qnext">' + esc(t('next')) + '</button>';
    $('[data-act=qnext]', fb).focus();
  }
  function qpick(i) {
    var q = Q.cur; if (q.done) return;
    var btns = Q.el.querySelectorAll('.opt'), ok = q.options[i].ok;
    btns.forEach(function (b, j) { if (q.options[j].ok) b.classList.add('ok'); else if (j === i) b.classList.add('no'); b.disabled = true; });
    qfinish(ok, ok ? '' : q.options.filter(function (o) { return o.ok; })[0].html);
  }
  function qcheck() {
    var q = Q.cur; if (q.done) return; var v = ($('#qin', Q.el).value || '').trim(); if (!v) return;
    var ok = L.sameAnswer(v, q.accept);
    qfinish(ok, ok ? '' : esc(q.accept.filter(function (x, i, a) { return a.indexOf(x) === i; }).join(' / ')));
  }

  /* ---------- word cards & session ---------- */
  var DECK_TIERS = { core: [1, 2], wide: [1, 2, 3], freq: [1, 2, 3, 5], full: [1, 2, 3, 5, 6, 7] };
  function inDeck(e) {
    if (e.pos === 'part' || e.lemma === 'l') return false;
    if ((DECK_TIERS[st.set.deck] || DECK_TIERS.full).indexOf(e.tier) < 0) return false;
    if (e.tags.indexOf('mus') >= 0 && !st.set.mus) return false;
    return true;
  }
  function ckey(e) { return e.pos + ':' + e.lemma; }
  var DL = null;
  function deckList() { var k = st.set.deck + (st.set.mus ? 'm' : ''); if (!DL || DL.k !== k) DL = { k: k, a: ENT.filter(inDeck).sort(function (a, b) { return a.tier - b.tier || a.id - b.id; }) }; return DL.a; }
  function dueList() { var n = dayNo(); return deckList().filter(function (e) { var c = st.cards[ckey(e)]; return c && c.d <= n; }).sort(function (a, b) { return st.cards[ckey(a)].d - st.cards[ckey(b)].d; }); }
  function newList(k) { return deckList().filter(function (e) { return !st.cards[ckey(e)]; }).slice(0, k); }
  function grade(e, ok, isNew) {
    var k = ckey(e), c = st.cards[k] || { b: 0, d: 0, n: 0, w: 0 };
    c.n++; if (ok) { c.b = Math.min(7, c.b + 1); c.d = dayNo() + BOX_DAYS[c.b]; } else { c.w++; c.b = Math.max(1, c.b - 2); c.d = dayNo(); }
    st.cards[k] = c; log(1);
  }
  function mcWord(e, isNew, noGrade) {
    var pool = deckList().filter(function (x) { return x !== e && x.pos === e.pos && gloss(x) !== gloss(e); });
    var opts = shuffle(pool).slice(0, 3).map(function (x) { return { html: esc(gloss(x)), ok: false }; });
    opts.push({ html: esc(gloss(e)), ok: true });
    return { type: 'choice', prompt: '<div class="muted small">' + esc(t('what_means')) + '</div><div class="big lat">' + esc(lemAcc(e)) + '</div><div class="row small"><span class="ipa">/' + esc(ipaOf(e.lemma)) + '/</span>' + btnSay(e.lemma) + '<span class="muted">' + esc(describe(e)) + '</span></div>', options: shuffle(opts), retry: true, note: esc(partsLine(e)), onAnswer: function (ok) { if (!this.tried) { this.tried = true; if (!noGrade) grade(e, ok, isNew); } }.bind({}) };
  }
  function recallWord(e, noGrade) {
    var acc = /^(n|v|adj|pron)$/.test(e.pos) ? [e.lemma] : e.parts.filter(function (x) { return x && x !== '-'; });
    return { type: 'type', prompt: '<div class="muted small">' + esc(t('type_latin')) + ' · <span class="pill">' + esc(t('pos_' + e.pos)) + '</span></div><div class="big">' + esc(gloss(e)) + '</div>', accept: acc, retry: true, note: esc(partsLine(e)), onAnswer: function (ok) { if (!this.tried) { this.tried = true; if (!noGrade) grade(e, ok, false); } }.bind({}) };
  }
  /* reverse question: meaning shown, pick the Latin word */
  function revWord(e) {
    var pool = deckList().filter(function (x) { return x !== e && x.pos === e.pos && x.lemma !== e.lemma; });
    var opts = shuffle(pool).slice(0, 3).map(function (x) { return { html: esc(lemAcc(x)), ok: false }; });
    opts.push({ html: esc(lemAcc(e)), ok: true });
    return { type: 'choice', prompt: '<div class="muted small">' + esc(t('which_latin')) + ' · <span class="pill">' + esc(t('pos_' + e.pos)) + '</span></div><div class="big">' + esc(gloss(e)) + '</div>', options: shuffle(opts), retry: true, until: true, note: esc(partsLine(e)) };
  }
  /* second round: the same words again, shuffled, each asked until it is right */
  function roundTwo(words, noGrade) {
    return shuffle(words).map(function (e, i) {
      var q = (i % 2 && /^(n|v|adj|pron)$/.test(e.pos)) ? recallWord(e, true) : revWord(e);
      q.until = true; q.label = t('round_two'); return q;
    });
  }
  function learnedList() { return deckList().filter(function (e) { return st.cards[ckey(e)]; }); }
  function sessionEnd(q, el) {
    var h = '<h3>' + esc(t('session_done')) + '</h3><p>' + esc(t('score')) + ': ' + q.score + ' / ' + q.answered + '</p><div class="row wrap">';
    if (st.last && st.last.length) h += '<button class="btn" data-act="wrepeat">' + esc(t('repeat_last')) + '</button>';
    if (learnedList().length) h += '<button class="btn sec" data-act="wpractice">' + esc(t('practise_learned')) + '</button>';
    h += '<a class="btn sec" href="#today">' + esc(t('tab_today')) + '</a></div>';
    el.innerHTML = h;
  }
  function wordsSession(el, mode) {
    var queue = [], words = [];
    if (mode === 'repeat') {
      words = (st.last || []).map(function (k) { return ENT.filter(function (e) { return ckey(e) === k; })[0]; }).filter(Boolean);
      roundTwo(words).forEach(function (q) { queue.push(q); });
      shuffle(words).forEach(function (e) { var q = mcWord(e, false, true); q.until = true; queue.push(q); });
      queue = shuffle(queue);
    } else if (mode === 'practice') {
      var lr = learnedList().sort(function (a, b) { var ca = st.cards[ckey(a)], cb = st.cards[ckey(b)]; return (ca.b - cb.b) + (Math.random() - 0.5) * 3; });
      words = lr.slice(0, 20);
      shuffle(words).forEach(function (e) { var c = st.cards[ckey(e)], q = (c.b >= 3 && Math.random() < 0.5) ? recallWord(e, true) : (Math.random() < 0.5 ? mcWord(e, false, true) : revWord(e)); q.until = true; queue.push(q); });
    } else {
      var due = dueList().slice(0, 25), fresh = newList(st.set.perDay);
      due.forEach(function (e) { var c = st.cards[ckey(e)]; queue.push(c.b >= 3 && Math.random() < 0.7 ? recallWord(e) : mcWord(e, false)); });
      /* round one: every new word is shown, confirmed ("got it"), then asked once */
      fresh.forEach(function (e) { queue.push({ type: 'intro', e: e }); queue.push(mcWord(e, true)); });
      /* round two: all new words together again, shuffled, until each one is right */
      roundTwo(fresh).forEach(function (q) { queue.push(q); });
      words = due.concat(fresh);
      st.last = words.map(ckey); save();
    }
    if (!queue.length) {
      el.innerHTML = '<p>' + esc(t(learnedList().length ? 'nothing_due' : 'nothing_yet')) + '</p>' + (learnedList().length ? '<div class="row wrap"><button class="btn" data-act="wpractice">' + esc(t('practise_learned')) + '</button>' + (st.last && st.last.length ? '<button class="btn sec" data-act="wrepeat">' + esc(t('repeat_last')) + '</button>' : '') + '</div>' : '');
      return;
    }
    runQuiz(el, { queue: queue, total: queue.filter(function (x) { return x.type !== 'intro'; }).length, done: function (q) { sessionEnd(q, el); } });
  }

  /* ---------- grammar drills ---------- */
  function matchF(f, spec) { if (!spec) return true; for (var k in spec) { var v = spec[k]; if (Array.isArray(v) ? v.indexOf(f[k]) < 0 : f[k] !== v) return false; } return true; }
  function drillPool(d) {
    return ENT.filter(function (e) { return e.tier <= 3 && e.pos === d.pos && (!d.cls || new RegExp(d.cls).test(e.cls)) && (!d.notcls || !new RegExp(d.notcls).test(e.cls)) && (!d.lemmas || d.lemmas.indexOf(e.lemma) >= 0) && e.tags.indexOf('name') < 0; });
  }
  function makeDrill(lesson, n) {
    var d = lesson.drill, pool = drillPool(d), out = [], guard = 0;
    while (out.length < n && guard++ < 400 && pool.length) {
      var e = pick(pool), forms = L.formsOf(e).filter(function (x) {
        if (x.form.indexOf(' ') >= 0 || x.f.adv) return false;
        if (d.f) return matchF(x.f, d.f);
        if (e.pos === 'n' || e.pos === 'adj' || e.pos === 'pron') return x.f.c && x.f.c !== 'voc' && !x.f.d;
        return true;
      });
      if (forms.length < 2) continue;
      var target = pick(forms), key = fkey(target.f);
      var same = forms.filter(function (x) { return fkey(x.f) === key; }).map(function (x) { return x.form; });
      var parse = d.parse || Math.random() < 0.35;
      if (parse) {
        var good = {}; L.formsOf(e).forEach(function (x) { if (x.form === target.form) good[fmtF(x.f)] = 1; });
        var wrongs = shuffle(forms.map(function (x) { return fmtF(x.f); }).filter(function (s, i, a) { return !good[s] && a.indexOf(s) === i; })).slice(0, 3);
        if (wrongs.length < 2) continue;
        var opts = wrongs.map(function (s) { return { html: esc(s), ok: false }; }); opts.push({ html: esc(fmtF(target.f)), ok: true });
        out.push({ type: 'choice', prompt: '<div class="muted small">' + esc(t('drill_parse')) + '</div><div class="big lat">' + esc(target.form) + '</div><div class="small muted">' + esc(e.lemma) + ' — ' + esc(gloss(e)) + '</div>', options: shuffle(opts), note: esc(e.lemma + ' · ' + fmtF(target.f)) });
      } else {
        out.push({ type: 'type', prompt: '<div class="muted small">' + esc(t('drill_forms')) + '</div><div style="font-size:1.15rem"><b>' + esc(fmtF(target.f)) + '</b> ' + esc(t('of')) + ' <span class="lat"><b>' + esc(e.lemma) + '</b></span></div><div class="small muted">' + esc(partsLine(e)) + ' — ' + esc(gloss(e)) + '</div>', accept: L.uniq(same) });
      }
    }
    return out;
  }

  /* ---------- views ---------- */
  var VIEW, route = { tab: 'today', arg: '' };
  function meter(label, frac, txt) { return '<div class="small" style="min-width:150px;flex:1"><div class="muted">' + esc(label) + ' · ' + esc(txt) + '</div><div class="bar"><i style="width:' + Math.round(frac * 100) + '%"></i></div></div>'; }
  function levelBlock() {
    var o = overall();
    return '<div class="row"><div><div class="muted small">' + esc(t('level')) + '</div><div class="big">' + o.level + ' <span class="pill">' + o.band + '</span> <span class="muted small">/ ' + LEVELS + '</span></div></div>' +
      meter(t('prog_lessons'), o.g, o.done + ' / ' + GRAM.length) + meter(t('prog_words'), o.v, o.known + ' / ' + o.tgt) + meter(t('prog_texts'), o.r, Object.keys(st.reads).length + ' / ' + TEXTS.length) + '</div><p class="small muted" style="margin:.5rem 0 0">' + esc(t('level_note')) + '</p>';
  }
  function analyseCard() {
    return '<div class="card"><h3>' + esc(t('analyse_title')) + '</h3><form data-act="analyse" class="row"><input type="search" id="anin" placeholder="' + esc(t('analyse_ph')) + '" style="flex:1;min-width:12rem" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" type="submit">' + esc(t('analysis')) + '</button></form><div id="anres" style="margin-top:8px"></div></div>';
  }
  function readingOfDay() {
    var g = overall().level, pool = TEXTS.filter(function (x) { return !st.reads[x.id] && Math.abs(lvlOf(x) - g) <= 6; });
    if (!pool.length) pool = TEXTS.filter(function (x) { return !st.reads[x.id]; });
    if (!pool.length) pool = TEXTS;
    return pool[dayNo() % pool.length];
  }
  function viewToday() {
    var due = dueList().length, nw = newList(st.set.perDay).length, rd = readingOfDay();
    var nl = GRAM.filter(function (l) { return !st.lessons[l.id]; })[0];
    var h = '<div class="card">' + levelBlock() + '</div><div class="grid">';
    h += '<div class="card"><h3>' + esc(t('tab_words')) + '</h3><p>' + esc(t('due_reviews')) + ': <b>' + due + '</b><br>' + esc(t('new_words')) + ': <b>' + nw + '</b></p><a class="btn" href="#words">' + esc(t('start')) + '</a></div>';
    if (rd) h += '<div class="card"><h3>' + esc(t('today_reading')) + '</h3><p><b>' + esc(rd.title) + '</b><br><span class="muted small">' + esc(rd.author) + ' · ' + esc(rd.work) + '</span></p><a class="btn" href="#read/' + esc(rd.id) + '">' + esc(t('tab_read')) + '</a></div>';
    if (nl) h += '<div class="card"><h3>' + esc(t('next_lesson')) + '</h3><p><b>' + esc(nl.t[FI.IDX[lang]] || nl.t[0]) + '</b></p><a class="btn" href="#grammar/' + nl.id + '">' + esc(t('tab_grammar')) + '</a></div>';
    h += '</div>' + analyseCard();
    return h;
  }
  function viewWords() {
    var h = analyseCard();
    h += '<div class="card"><h3>' + esc(t('tab_words')) + '</h3><div class="row"><span>' + esc(t('due_reviews')) + ': <b>' + dueList().length + '</b></span><span>' + esc(t('new_words')) + ': <b>' + newList(st.set.perDay).length + '</b></span><span class="sp"></span><label class="small">' + esc(t('deck')) + ' <select data-act="deck"><option value="core"' + (st.set.deck === 'core' ? ' selected' : '') + '>' + esc(t('deck_core')) + '</option><option value="wide"' + (st.set.deck === 'wide' ? ' selected' : '') + '>' + esc(t('deck_wide')) + '</option><option value="freq"' + (st.set.deck === 'freq' ? ' selected' : '') + '>' + esc(t('deck_freq')) + '</option><option value="full"' + (st.set.deck === 'full' ? ' selected' : '') + '>' + esc(t('deck_full')) + '</option></select></label><label class="small"><input type="checkbox" data-act="mus"' + (st.set.mus ? ' checked' : '') + '> ' + esc(t('deck_mus')) + '</label><button class="btn" data-act="wstart">' + esc(t('start')) + '</button></div><div class="row wrap" style="margin-top:8px"><button class="btn sec" data-act="wrepeat"' + (st.last && st.last.length ? '' : ' disabled') + '>' + esc(t('repeat_last')) + '</button><button class="btn sec" data-act="wpractice"' + (learnedList().length ? '' : ' disabled') + '>' + esc(t('practise_learned')) + ' (' + learnedList().length + ')</button></div><div id="quiz" style="margin-top:12px"></div></div>';
    h += '<div class="card"><h3>' + esc(t('deck')) + ' <span class="muted small">(' + deckList().length + ')</span></h3><input type="search" id="wsearch" placeholder="' + esc(t('search')) + '" style="width:100%"><div id="wlist" style="margin-top:8px"></div></div>';
    return h;
  }
  function wordList(q) {
    q = (q || '').trim().toLowerCase(); var qk = L.key(q);
    var list = ENT.filter(function (e) { return e.tier !== 4 && e.tier !== 9 && e.tags.indexOf('name') < 0 && (!q || L.key(e.lemma).indexOf(qk) >= 0 || gloss(e).toLowerCase().indexOf(q) >= 0); }).slice(0, 120);
    return list.map(function (e) { var c = st.cards[ckey(e)]; return '<button class="tcard" data-act="wopen" data-id="' + e.id + '"><b class="lat">' + esc(e.lemma) + '</b> <span class="muted small">' + esc(partsLine(e)) + '</span> — ' + esc(gloss(e)) + (c ? ' <span class="pill">' + c.b + '</span>' : '') + '</button>'; }).join('') || '<p class="muted">–</p>';
  }
  function viewGrammar(arg) {
    var h = '';
    if (!arg) {
      h += '<div class="card"><h2>' + esc(t('tab_grammar')) + '</h2>';
      GRAM.forEach(function (l, i) { var d = st.lessons[l.id]; h += '<a class="tcard" href="#grammar/' + l.id + '" style="text-decoration:none;color:inherit"><span class="pill">' + esc(t('level')) + ' ' + lvlOf(l) + '</span>' + (l.gen ? '<span class="pill">' + esc(t('general')) + '</span>' : '') + '<b>' + (i + 1) + '. ' + esc((l.t[FI.IDX[lang]] || l.t[0])) + '</b>' + (d ? ' <span style="color:var(--green)">✓ ' + (d.best || '') + '</span>' : '') + '</a>'; });
      return h + '</div>';
    }
    var l = GBYID[arg]; if (!l) return viewGrammar('');
    var i = GRAM.indexOf(l), ix = FI.IDX[lang];
    h += '<div class="card"><a class="small" href="#grammar">← ' + esc(t('tab_grammar')) + '</a><h2>' + (i + 1) + '. ' + esc(l.t[ix] || l.t[0]) + '</h2><div class="lesson-body"><p>' + (l.b[ix] || l.b[0]) + '</p></div></div>';
    if (l.demo && l.demo.length) {
      h += '<div class="card"><h3>' + esc(t('paradigms')) + '</h3>';
      l.demo.forEach(function (d) {
        if (d.k === 'pron') { h += pronDemo(); return; }
        var e = BYKEY[(d.k === 'pron-tab' ? 'pron' : d.k === 'noun' ? 'n' : d.k === 'adj' ? 'adj' : 'v') + ':' + d.l]; if (!e) return;
        h += '<h4><span class="lat">' + esc(e.lemma) + '</span> <span class="muted small">' + esc(partsLine(e)) + ' — ' + esc(gloss(e)) + '</span></h4>';
        h += d.k === 'adj' ? adjTab(e, d.deg || '') : d.k === 'verb' ? verbTab(e, d.sel) : paradigm(e);
      });
      h += '</div>';
    }
    if (l.mc && l.mc.length) {
      h += '<div class="card"><h3>' + esc(t('mc_head')) + '</h3>' + l.mc.map(function (q, qi) { return '<div class="mcq" data-q="' + qi + '"><p class="lat">' + esc(qt(q.p)) + '</p>' + q.o.map(function (o, oi) { return [o, oi]; }).sort(function () { return Math.random() - 0.5; }).map(function (z) { return '<button class="btn sec sm" style="margin:2px" data-act="mcans" data-id="' + l.id + '" data-q="' + qi + '" data-o="' + z[1] + '">' + esc(qt(z[0])) + '</button>'; }).join('') + '</div>'; }).join('') + '<p id="mcres" class="muted"></p></div>';
    } else if (!l.drill) h += '<div class="card"><button class="btn" data-act="gdone" data-id="' + l.id + '"' + (st.lessons[l.id] ? ' disabled' : '') + '>' + esc(st.lessons[l.id] ? '✓' : t('mark_done')) + '</button></div>';
    if (l.drill) h += '<div class="card"><h3>' + esc(t('practise')) + '</h3><div id="quiz"><button class="btn" data-act="gstart" data-id="' + l.id + '">' + esc(t('practise')) + '</button></div></div>';
    if (i + 1 < GRAM.length) h += '<p><a class="btn sec" href="#grammar/' + GRAM[i + 1].id + '">' + esc((GRAM[i + 1].t[ix] || GRAM[i + 1].t[0])) + ' →</a></p>';
    return h;
  }
  function pronDemo() {
    var ws = ['gratia', 'caelum', 'cogito', 'ecce', 'lingua', 'ratio', 'aequor', 'iustitia', 'facies', 'Iesus'];
    var h = '<div class="scroll"><table class="par"><tr><th>Latin</th>' + P.SCHOOLS.map(function (s) { return '<th>' + esc(t('sch_' + s)) + '</th>'; }).join('') + '<th></th></tr>';
    ws.forEach(function (w) { h += '<tr><td>' + esc(w) + '</td>' + P.SCHOOLS.map(function (s) { return '<td class="ipa">/' + esc(P.transcribe(w, s, hintFor(ana(w))).ipa) + '/</td>'; }).join('') + '<td>' + btnSay(w) + '</td></tr>'; });
    return h + '</table></div><p class="small muted">' + esc(t('sch_note')) + '</p>';
  }
  function viewRead(arg) {
    if (arg && TBYID[arg]) return viewReader(TBYID[arg]);
    var h = '<div class="card"><h2>' + esc(t('curated')) + '</h2><p class="muted small">' + esc(t('translation_note')) + '</p>';
    var tr = route.track || 'all';
    h += '<div class="row wrap" style="margin-bottom:8px">' + ['all'].concat(TOPICS).map(function (k) { return '<button class="btn sec sm" data-act="track" data-k="' + k + '"' + (tr === k ? ' style="outline:2px solid var(--gold)"' : '') + '>' + esc(t(k === 'all' ? 'all_tracks' : 'tp_' + k)) + ' (' + topicCount(k) + ')</button>'; }).join('') + '</div>';
    TEXTS.filter(function (x) { return tr === 'all' || topicOf(x) === tr; }).sort(function (a, b) { return lvlOf(a) - lvlOf(b); }).forEach(function (x) {
      h += '<a class="tcard" href="#read/' + esc(x.id) + '" style="text-decoration:none;color:inherit"><span class="pill">' + esc(t('level')) + ' ' + lvlOf(x) + '</span><span class="pill">' + esc(t('tp_' + topicOf(x))) + '</span><b>' + esc(x.title) + '</b>' + (st.reads[x.id] ? ' <span style="color:var(--green)">✓</span>' : '') + '<br><span class="muted small">' + esc(x.author) + ' · ' + esc(x.work) + '</span></a>';
    });
    return h + '</div>';
  }
  var CUR = null;
  function viewReader(x) {
    CUR = { x: x, toks: x.lines.map(function (ln) { return lineToks(ln[0]); }), sel: null };
    var h = '<div class="card"><a class="small" href="#read">← ' + esc(t('tab_read')) + '</a><h2>' + esc(x.title) + '</h2><div class="muted small">' + esc(x.author) + ' · ' + esc(x.work) + ' · <span class="pill">' + esc(t('level')) + ' ' + lvlOf(x) + '</span><span class="pill">' + esc(t('tr_' + x.track)) + '</span></div>';
    h += '<div class="small" style="margin-top:6px">' + esc(t('source')) + ': ' + (x.url ? '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.url.replace(/^https?:\/\//, '').slice(0, 70)) + '</a>' : '–') + '<br>' + esc(t('edition')) + ': ' + esc(x.ed || '') + '</div>';
    h += '<div class="row" style="margin-top:10px">' + (HAS_TTS ? '<button class="btn sec sm" data-act="sayall">🔊 ' + esc(t('listen_all')) + '</button><button class="btn sec sm" data-act="saystop">■ ' + esc(t('stop')) + '</button>' : '') + '<label class="small"><input type="checkbox" data-act="trtoggle"' + (st.set.tr ? ' checked' : '') + '> ' + esc(t('show_tr')) + '</label><label class="small"><input type="checkbox" data-act="stresstoggle"' + (st.set.stress ? ' checked' : '') + '> ' + esc(t('show_stress')) + '</label><span class="sp"></span><button class="btn sm" data-act="markread"' + (st.reads[x.id] ? ' disabled' : '') + '>' + esc(st.reads[x.id] ? t('is_read') + ' ✓' : t('mark_read')) + '</button></div></div>';
    h += '<div class="reader"><div class="card text" id="rtext">';
    x.lines.forEach(function (ln, li) {
      var k = 0, body = L.tokenize(ln[0]).map(function (tk) {
        if (!tk.w) return esc(tk.p);
        var ix = k++, T = CUR.toks[li][ix];
        return '<span class="w' + (T && !T.r.length ? ' nf' : '') + '" data-l="' + li + '" data-k="' + ix + '">' + esc(T ? acc(tk.w, T.r) : tk.w) + '</span>';
      }).join('');
      h += '<p class="ln" data-li="' + li + '">' + (ln[2] ? '<span class="ref">' + esc(ln[2]) + '</span>' : '') + body + ' ' + (HAS_TTS ? '<button class="btn sec sm" data-act="sayline" data-l="' + li + '" title="' + esc(t('listen')) + '">🔊</button> ' : '') + '<button class="btn sec sm" data-act="lstruct" data-l="' + li + '" title="' + esc(t('structure')) + '">⎇</button>' + '<span class="tr" style="' + (st.set.tr ? '' : 'display:none') + '">' + esc(ln[1] || '') + '</span></p>';
    });
    h += '</div><div class="card panel" id="panel"><p class="muted">' + esc(t('click_word')) + '</p><p class="small muted">' + esc(t('translation_note')) + '</p></div></div>';
    return h;
  }
  function selectWord(li, k) {
    var toks = CUR.toks[li], tk = toks[k]; if (!tk) return;
    document.querySelectorAll('#rtext .w').forEach(function (n) { n.classList.remove('sel', 'h1', 'h2', 'h3'); });
    var node = $('#rtext .w[data-l="' + li + '"][data-k="' + k + '"]'); node.classList.add('sel');
    var s = structure(toks, k);
    Object.keys(s.hl).forEach(function (j) { var n = $('#rtext .w[data-l="' + li + '"][data-k="' + j + '"]'); if (n) n.classList.add(s.hl[j]); });
    var h = analysisHTML(tk.w);
    if (s.notes.length) h += '<h3 style="margin-top:12px">' + esc(t('structure')) + '</h3>' + s.notes.slice(0, 10).map(function (n) { return '<div class="hint">' + esc(n) + '</div>'; }).join('') + '<p class="small muted">' + esc(t('structure_note')) + '</p>';
    $('#panel').innerHTML = h;
  }
  var TOPICS = ['hist', 'poet', 'dram', 'orat', 'bible', 'fath', 'med', 'hum', 'mus'];
  var AUTH = { Caesar: 'hist', Augustus: 'hist', Sallust: 'hist', Tacitus: 'hist', Suetonius: 'hist', Catullus: 'poet', Horace: 'poet', Virgil: 'poet', Ovid: 'poet', Martial: 'poet', Propertius: 'poet', Phaedrus: 'poet', Cicero: 'orat', Seneca: 'orat', Various: 'orat', Vulgate: 'bible', Liturgy: 'bible', Augustine: 'fath' };
  function topicOf(x) {
    if (x.topic) return x.topic;
    if (AUTH[x.author]) return AUTH[x.author];
    return x.track === 'scr' ? 'bible' : x.track === 'cla' ? 'orat' : x.track;
  }
  function topicCount(k) { return TEXTS.filter(function (x) { return k === 'all' || topicOf(x) === k; }).length; }
  function viewLibrary() {
    var h = '<div class="card"><h2>' + esc(t('lib_topics')) + '</h2><p class="muted">' + esc(t('lib_topics_intro')) + '</p><div class="grid">' + TOPICS.map(function (k) { return '<button class="tcard" data-act="libtopic" data-k="' + k + '"><b>' + esc(t('tp_' + k)) + '</b><br><span class="muted small">' + topicCount(k) + ' ' + esc(t('tp_count')) + ' · ' + esc(t('tpd_' + k)) + '</span></button>'; }).join('') + '</div></div>' + '<div class="card"><h2>' + esc(t('tml_title')) + '</h2><p class="muted">' + esc(t('tml_intro')) + '</p><div class="row"><input type="search" id="lsearch" placeholder="' + esc(t('search')) + '" style="flex:1;min-width:12rem"><select id="lcent"><option value="">' + esc(t('century')) + ': ' + esc(t('all_tracks')) + '</option></select></div><p class="small muted" id="lcount"></p><div class="scroll"><table class="lib" id="ltable"></table></div></div>';
    h += '<div class="card"><h3>' + esc(t('curated')) + ' · ' + esc(t('tr_mus')) + '</h3>' + TEXTS.filter(function (x) { return x.track === 'mus'; }).map(function (x) { return '<a class="tcard" href="#read/' + esc(x.id) + '" style="text-decoration:none;color:inherit"><span class="pill">' + esc(t('reading_badge')) + '</span><b>' + esc(x.title) + '</b><br><span class="muted small">' + esc(x.author) + ' · ' + esc(x.work) + '</span></a>'; }).join('') + '</div>';
    return h;
  }
  var TMLMAP = null;
  function fillLibrary() {
    function go() {
      if (typeof TML === 'undefined') return;
      TMLMAP = {}; TEXTS.forEach(function (x) { var m = /\/tml\/[^/]+\/([^/?#]+)/.exec(x.url || ''); if (m) TMLMAP[m[1]] = x.id; });
      var cs = {}; TML.forEach(function (r) { cs[r.c] = 1; });
      var sel = $('#lcent'); Object.keys(cs).forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c; sel.appendChild(o); });
      var draw = function () {
        var q = L.key($('#lsearch').value || ''), c = sel.value, n = 0, rows = '';
        TML.forEach(function (r) { if (c && r.c !== c) return; if (q && L.key(r.a + ' ' + r.t).indexOf(q) < 0) return; n++; if (n > 150) return; var rid = TMLMAP[r.id]; rows += '<tr><td>' + esc(r.c) + '</td><td>' + esc(r.a) + '</td><td>' + esc(r.t) + (rid ? ' <a class="pill" href="#read/' + esc(rid) + '">' + esc(t('reading_badge')) + '</a>' : '') + '</td><td><a href="' + esc(TML_BASE + r.c + '/' + r.id) + '" target="_blank" rel="noopener">' + esc(t('open_tml')) + '</a></td></tr>'; });
        $('#ltable').innerHTML = rows; $('#lcount').textContent = n + ' ' + t('results') + (n > 150 ? ' (150)' : '');
      };
      $('#lsearch').addEventListener('input', draw); sel.addEventListener('change', draw); draw();
    }
    if (typeof TML !== 'undefined') return go();
    var s = document.createElement('script'); s.src = '../concordantia/tml.js'; s.onload = go; document.head.appendChild(s);
  }
  function viewProgress() {
    var cards = Object.keys(st.cards).map(function (k) { return st.cards[k]; }), known = cards.filter(function (c) { return c.b >= 4; }).length;
    var h = '<div class="card">' + levelBlock() + '</div><div class="grid">';
    h += '<div class="card"><h3>' + esc(t('prog_words')) + '</h3><div class="big">' + cards.length + '</div><div class="small muted">' + known + ' ' + esc(t('prog_known')) + ' · ' + (cards.length - known) + ' ' + esc(t('prog_learning')) + '</div></div>';
    h += '<div class="card"><h3>' + esc(t('prog_lessons')) + '</h3><div class="big">' + Object.keys(st.lessons).length + ' / ' + GRAM.length + '</div></div>';
    h += '<div class="card"><h3>' + esc(t('prog_texts')) + '</h3><div class="big">' + Object.keys(st.reads).length + ' / ' + TEXTS.length + '</div></div></div>';
    var n = dayNo(), vals = []; for (var i = 29; i >= 0; i--) vals.push(st.days[n - i] || 0); var mx = Math.max.apply(null, vals.concat([1]));
    h += '<div class="card"><h3>' + esc(t('activity')) + ' · 30</h3><div class="chart">' + vals.map(function (v) { return '<i style="height:' + Math.round(v / mx * 100) + '%" title="' + v + '"></i>'; }).join('') + '</div></div>';
    h += '<div class="card"><h3>' + esc(t('settings')) + '</h3><div class="row"><label>' + esc(t('school')) + ' <select data-act="school">' + P.SCHOOLS.map(function (s) { return '<option value="' + s + '"' + (st.set.school === s ? ' selected' : '') + '>' + esc(t('sch_' + s)) + '</option>'; }).join('') + '</select></label><label>' + esc(t('voice')) + ' <select data-act="voice" style="max-width:16rem">' + voiceOptions() + '</select></label><button class="btn sec sm" data-act="voicetest">🔊 ' + esc(t('test')) + '</button><label class="small"><input type="checkbox" data-act="stresstoggle"' + (st.set.stress ? ' checked' : '') + '> ' + esc(t('show_stress')) + '</label><label>' + esc(t('speed')) + ' <input type="range" min="0.5" max="1.2" step="0.05" value="' + st.set.rate + '" data-act="rate"></label><label>' + esc(t('per_day')) + ' <input type="number" min="3" max="30" value="' + st.set.perDay + '" data-act="perday" style="width:4.5rem"></label></div><p class="small muted">' + esc(t('sch_note')) + '</p><p class="small muted">' + esc(t('voice_note')) + '</p><p class="small muted">' + esc(t('pause_note')) + '</p>';
    h += '<div class="row"><button class="btn sec sm" data-act="export">' + esc(t('export')) + '</button><label class="btn sec sm">' + esc(t('import')) + '<input type="file" accept="application/json" data-act="import" hidden></label><button class="btn sec sm" data-act="reset">' + esc(t('reset')) + '</button></div><p class="small muted">' + esc(t('saved_local')) + '</p></div>';
    h += '<div class="card"><h3>' + esc(t('sources_title')) + '</h3><p>' + esc(t('sources_body')) + '</p></div>';
    return h;
  }

  /* ---------- shell and routing ---------- */
  var TABS = ['today', 'words', 'grammar', 'read', 'library', 'progress'];
  function shell() {
    var h = '<div class="hero"><h1>Latinum</h1><p>' + esc(t('tagline')) + '</p></div><div class="tabs" role="tablist">';
    TABS.forEach(function (k) { h += '<button role="tab" data-act="tab" data-k="' + k + '"' + (route.tab === k ? ' aria-current="page"' : '') + '>' + esc(t('tab_' + k)) + '</button>'; });
    h += '<span class="tools"><label>' + esc(t('school')) + ' <select data-act="school">' + P.SCHOOLS.map(function (s) { return '<option value="' + s + '"' + (st.set.school === s ? ' selected' : '') + '>' + esc(t('sch_' + s)) + '</option>'; }).join('') + '</select></label></span></div><div id="view"></div>';
    $('#app').innerHTML = h; VIEW = $('#view');
  }
  function render() {
    shell(); var a = route.arg, h = '';
    switch (route.tab) {
      case 'words': h = viewWords(); break;
      case 'grammar': h = viewGrammar(a); break;
      case 'read': h = viewRead(a); break;
      case 'library': h = viewLibrary(); break;
      case 'progress': h = viewProgress(); break;
      default: h = viewToday();
    }
    VIEW.innerHTML = h;
    if (route.tab === 'words') { $('#wlist').innerHTML = wordList(''); $('#wsearch').addEventListener('input', function (e) { $('#wlist').innerHTML = wordList(e.target.value); }); }
    if (route.tab === 'library') fillLibrary();
    window.scrollTo(0, 0);
  }
  function parseHash() {
    var m = /^#\/?([a-z]+)(?:\/(.+))?$/.exec(location.hash || ''), tab = m && TABS.indexOf(m[1]) >= 0 ? m[1] : 'today';
    route = { tab: tab, arg: m && m[2] ? decodeURIComponent(m[2]) : '', track: route.track };
    P.stop(); render();
  }
  window.addEventListener('hashchange', parseHash);

  /* ---------- events ---------- */
  document.addEventListener('click', function (ev) {
    var wEl = ev.target.closest('.w'); if (wEl && CUR && $('#rtext')) { selectWord(+wEl.dataset.l, +wEl.dataset.k); return; }
    var b = ev.target.closest('[data-act]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT' || b.tagName === 'FORM') return;
    var a = b.dataset.act, d = b.dataset;
    switch (a) {
      case 'tab': location.hash = '#' + d.k; break;
      case 'say': say(d.w); break;
      case 'forms': { var box = b.parentNode.nextElementSibling, e = BYID[d.id]; box.innerHTML = box.innerHTML ? '' : paradigm(e); break; }
      case 'wopen': { var e2 = BYID[d.id]; $('#wlist').innerHTML = '<div class="card">' + lemmaBlock({ e: e2, fs: [] }).replace('<div class="forms"', '<div class="forms"') + '<button class="btn sec sm" data-act="wback">←</button></div>'; $('#wlist .forms').innerHTML = paradigm(e2); break; }
      case 'wback': $('#wlist').innerHTML = wordList($('#wsearch').value); break;
      case 'wstart': wordsSession($('#quiz')); break;
      case 'wrepeat': wordsSession($('#quiz') || b.parentNode.parentNode, 'repeat'); break;
      case 'wpractice': wordsSession($('#quiz') || b.parentNode.parentNode, 'practice'); break;
      case 'qnext': pump(); break;
      case 'qpick': qpick(+d.i); break;
      case 'qcheck': qcheck(); break;
      case 'qskip': qfinish(false, esc(Q.cur.accept.join(' / '))); break;
      case 'mcans': {
        var ml = GBYID[d.id], mq = ml.mc[+d.q], okm = +d.o === mq.a, row = b.parentNode;
        if (row.dataset.done) break; row.dataset.done = okm ? '1' : '0';
        row.querySelectorAll('button').forEach(function (x) { x.disabled = true; var k = +x.dataset.o; if (k === mq.a) x.style.outline = '2px solid var(--green)'; else if (k === +d.o) x.style.outline = '2px solid var(--red)'; });
        var rows = document.querySelectorAll('.mcq'), all = true, good = 0; rows.forEach(function (r) { if (!r.dataset.done) all = false; else if (r.dataset.done === '1') good++; });
        log(1);
        if (all) { var pass = good >= Math.ceil(rows.length * 0.7); if (pass) { st.lessons[ml.id] = { done: true, best: good }; save(); } $('#mcres').innerHTML = esc(t('score') + ': ' + good + ' / ' + rows.length + (pass ? ' ✓' : '')) + ' <button class="btn sec sm" data-act="gagain">' + esc(t('again')) + '</button>'; }
        break;
      }
      case 'gagain': render(); break;
      case 'gdone': st.lessons[d.id] = { done: true, best: 0 }; save(); b.disabled = true; b.textContent = '✓'; break;
      case 'gstart': {
        var l = GBYID[d.id], qs = makeDrill(l, 10);
        runQuiz($('#quiz'), { queue: qs, done: function (q) { var ok = q.score >= 8, rec = st.lessons[l.id]; log(q.total); if (ok) st.lessons[l.id] = { done: true, best: Math.max(q.score, rec ? rec.best : 0) }; save(); $('#quiz').innerHTML = '<h3>' + esc(t('score')) + ': ' + q.score + ' / ' + q.total + (ok ? ' ✓' : '') + '</h3><button class="btn" data-act="gstart" data-id="' + l.id + '">' + esc(t('again')) + '</button>'; } });
        break;
      }
      case 'track': route.track = d.k; render(); break;
      case 'libtopic': route.track = d.k; if (d.k === 'mus') { var lt = document.getElementById('lsearch'); if (lt) lt.scrollIntoView(); } else location.hash = '#read'; break;
      case 'voicetest': say('Arma virumque cano, Troiae qui primus ab oris'); break;
      case 'sayall': sayLines(0, CUR.x.lines.length - 1); break;
      case 'saystop': P.stop(); markSpeaking(null); break;
      case 'sayline': sayLines(+d.l, +d.l); break;
      case 'lstruct': { var li = +d.l, ov = lineOverview(CUR.toks[li]); $('#panel').innerHTML = '<h3>' + esc(t('structure')) + '</h3><p class="lat">' + esc(CUR.x.lines[li][0]) + '</p>' + (ov.length ? ov.map(function (n) { return '<div class="hint">' + esc(n) + '</div>'; }).join('') : '<p class="muted">–</p>') + '<p class="small muted">' + esc(t('structure_note')) + '</p>'; break; }
      case 'markread': if (!st.reads[CUR.x.id]) { st.reads[CUR.x.id] = true; log(5); b.disabled = true; b.textContent = t('is_read') + ' ✓'; } break;
      case 'export': { var blob = new Blob([JSON.stringify(st)], { type: 'application/json' }), u = URL.createObjectURL(blob), aa = document.createElement('a'); aa.href = u; aa.download = 'fontes-progress.json'; aa.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); break; }
      case 'reset': if (confirm(t('reset_ask'))) { st = defState(); save(); render(); } break;
    }
  });
  document.addEventListener('change', function (ev) {
    var b = ev.target, a = b.dataset && b.dataset.act; if (!a) return;
    if (a === 'school') { st.set.school = b.value; save(); render(); }
    else if (a === 'stresstoggle') { st.set.stress = b.checked; save(); var sc = window.scrollY; render(); window.scrollTo(0, sc); }
    else if (a === 'voice') { st.set.voice = b.value; save(); }
    else if (a === 'rate') { st.set.rate = +b.value; save(); }
    else if (a === 'perday') { st.set.perDay = Math.max(3, Math.min(30, +b.value || 8)); save(); }
    else if (a === 'deck') { st.set.deck = b.value; save(); render(); }
    else if (a === 'mus') { st.set.mus = b.checked; save(); render(); }
    else if (a === 'trtoggle') { st.set.tr = b.checked; save(); document.querySelectorAll('#rtext .tr').forEach(function (n) { n.style.display = b.checked ? '' : 'none'; }); }
    else if (a === 'import') {
      var f = b.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () { try { var o = JSON.parse(r.result); if (o && o.v === 1) { st = o; save(); st = load(); render(); } } catch (e) { /* bad file */ } };
      r.readAsText(f);
    }
  });
  document.addEventListener('submit', function (ev) {
    var f = ev.target; if (f.dataset && f.dataset.act === 'analyse') {
      ev.preventDefault(); var w = (($('#anin').value || '').trim().split(/\s+/)[0] || '').replace(/[^A-Za-zĀ-ſ]/g, ''); if (!w) return;
      $('#anres').innerHTML = analysisHTML(w);
    }
  });

  /* ---------- language ---------- */
  function setLang(l, first) {
    if (LANGS.indexOf(l) < 0) l = 'en';
    lang = l; FI.setLang(l); document.documentElement.lang = l;
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === l); });
    try { localStorage.setItem('lang', l); } catch (e) { /* none */ }
    try { var u = new URL(location.href); if (l === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', l); history.replaceState(null, '', u); } catch (e) { /* none */ }
    document.title = t('app');
    var md = document.querySelector('meta[name="description"]'); if (md) md.content = t('tagline');
    if (!first) render();
  }
  document.addEventListener('click', function (e) { var lb = e.target.closest('.lang button'); if (lb) setLang(lb.dataset.lang); });
  (function () {
    var l = new URL(location.href).searchParams.get('lang');
    if (!l) { try { l = localStorage.getItem('lang'); } catch (e) { /* none */ } }
    if (!l) { var pref = (navigator.languages || [navigator.language || 'en']).map(function (x) { return x.slice(0, 2).toLowerCase(); }); l = pref.filter(function (x) { return ['de', 'fr', 'cs', 'es', 'sk', 'en'].indexOf(x) >= 0; })[0] || 'en'; if (l === 'sk') l = 'cs'; }
    setLang(l, true); parseHash();
  })();
  if ('speechSynthesis' in window) window.speechSynthesis.addEventListener('voiceschanged', function () { if (route.tab === 'progress') render(); });
  window.Latinum = { IDX: IDX, ENT: ENT, st: function () { return st; } };
})();
