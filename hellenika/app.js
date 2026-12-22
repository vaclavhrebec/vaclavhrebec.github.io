/* Hellenika · app. Client-side only; progress is kept in localStorage ('hellenika.v1'). */
(function () {
  'use strict';
  var HI = window.HI, GP = window.GreekPron, t = HI.t;
  var LANGS = ['en', 'de', 'fr', 'cs', 'es'], IDX = HI.IDX, lang = 'en';
  var KEY = 'hellenika.v1';
  var DAY = 86400000, INTERVALS = [0, 1, 2, 4, 8, 16, 32, 64];
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / DAY); }
  function L5(a) { return a[IDX[lang]] || a[0]; }

  /* ---------- data ---------- */
  var VOC = [], RANK = {};
  window.GRC_VOCAB.split('\n').forEach(function (ln) {
    var p = ln.split('|'); if (p.length < 5 || !p[0]) return;
    var e = { l: p[0], pos: p[1], g: p[2], f: p[3], u: p[4] === '?', r: VOC.length + 1 };
    VOC.push(e); RANK[e.l] = e;
  });
  var TEXTS = window.GRC_TEXTS;
  TEXTS.forEach(function (x, i) { x.rid = x.id; x.id = i; });
  var LESSONS = window.HL.map(function (x, i) { x._i = i; return x; }).sort(function (a, b) { return (a.kind === 'abc' ? 0 : 1) - (b.kind === 'abc' ? 0 : 1) || a.lv - b.lv || a._i - b._i; });

  /* ---------- state ---------- */
  var st = (function () {
    var d = { school: 'att', voice: '', perDay: 10, deck: 1000, cards: {}, lessons: {}, texts: {}, log: {}, intro: {}, ipa: false, tr: true, rate: 0.85 };
    try { var o = JSON.parse(localStorage.getItem(KEY)); if (o) for (var k in o) d[k] = o[k]; } catch (e) { /* none */ }
    return d;
  })();
  /* quiz and table texts: window.TRQ maps an English original to [de, fr, es, cs] */
  function qt(x) { var m = window.TRQ && window.TRQ[x], k = { de: 0, fr: 1, es: 2, cs: 3 }[lang]; return m && k != null && m[k] ? m[k] : x; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode */ } }
  function logAnswer() { var d = today(); st.log[d] = (st.log[d] || 0) + 1; }

  /* ---------- level ---------- */
  function known() { var n = 0; for (var k in st.cards) if (st.cards[k].b >= 4) n++; return n; }
  function doneN(o) { return Object.keys(o).length; }
  function progress() {
    var P = 0.4 * Math.min(1, doneN(st.lessons) / LESSONS.length) + 0.4 * Math.min(1, known() / Math.min(5000, VOC.length)) + 0.2 * Math.min(1, doneN(st.texts) / TEXTS.length);
    return P;
  }
  function level() { return 1 + Math.floor(progress() * 39.999); }
  function band(lv) { return lv >= 37 ? 'C2' : lv >= 31 ? 'C1' : lv >= 23 ? 'B2' : lv >= 15 ? 'B1' : lv >= 8 ? 'A2' : 'A1'; }

  /* ---------- helpers ---------- */
  var route = { tab: 'today', arg: null };
  function go(tab, arg) { location.hash = '#' + tab + (arg != null ? '/' + arg : ''); }
  function parseHash() {
    var h = location.hash.replace(/^#/, '').split('/');
    route = { tab: ['today', 'course', 'words', 'read', 'progress'].indexOf(h[0]) >= 0 ? h[0] : 'today', arg: h[1] != null ? h[1] : null };
    render();
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function ipa(w) { try { return GP.ipa(w, st.school); } catch (e) { return ''; } }
  function say(w) { var ok = GP.speak(w, { voice: st.voice, rate: st.rate }); if (!ok) { var n = $('#nov'); if (n) n.hidden = false; } }
  /* the text of a treebank sentence as it is written: no space before punctuation */
  function sentText(sent) { return sent.map(function (tk, i) { return (i === 0 || tk[2].charAt(0) === 'u' ? '' : ' ') + tk[0]; }).join(''); }
  function markSpeaking(i) {
    document.querySelectorAll('#txt .ln.speaking').forEach(function (n) { n.classList.remove('speaking'); });
    if (i == null) return;
    var n = document.querySelector('#txt .ln[data-si="' + i + '"]');
    if (n) { n.classList.add('speaking'); try { n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* none */ } }
  }
  /* read sentences from..to of the open text aloud, clause by clause; the sentence being read is highlighted */
  function sayText(from, to) {
    var idx = [], i;
    for (i = from; i <= to; i++) idx.push(i);
    var ok = GP.speak(idx.map(function (k) { return sentText(CUR.s[k]); }), { voice: st.voice, rate: st.rate, onitem: function (k) { markSpeaking(idx[k]); }, onend: function () { markSpeaking(null); } });
    if (!ok) { var n = $('#nov'); if (n) n.hidden = false; }
  }
  function spk(w) { return '<button class="btn sec sm" data-say="' + esc(w) + '" aria-label="' + esc(t('listen')) + '">&#9658; ' + esc(t('listen')) + '</button>'; }
  function schoolSel() {
    return '<label>' + esc(t('school')) + ' <select id="school">' + ['att', 'ery', 'mod'].map(function (s) { return '<option value="' + s + '"' + (st.school === s ? ' selected' : '') + '>' + esc(t('sch_' + s)) + '</option>'; }).join('') + '</select></label>';
  }

  /* ---------- analysis of a token ---------- */
  function posName(p) { var m = { n: 'n', v: 'v', a: 'a', d: 'd', l: 'l', p: 'p', c: 'c', r: 'r', g: 'g', m: 'm', i: 'i', x: 'x', e: 'e', u: 'u', t: 't' }; return t('pos_' + (m[p] || 'x')); }
  function decode(tag) {
    var p = tag.split(''), pos = p[0], out = [posName(pos)];
    function add(g, c) { if (c && c !== '-') out.push(HI.tm(g, c)); }
    if (pos === 'v') {
      if (p[4] === 'p') { add('tense', p[3]); add('voice', p[5]); out.push(HI.tm('mood', 'p')); add('gender', p[6]); add('cas', p[7]); add('number', p[2]); }
      else if (p[4] === 'n') { add('tense', p[3]); add('voice', p[5]); out.push(HI.tm('mood', 'n')); }
      else { add('person', p[1]); add('number', p[2]); add('tense', p[3]); add('mood', p[4]); add('voice', p[5]); }
    } else { add('gender', p[6]); add('cas', p[7]); add('number', p[2]); add('degree', p[8]); if (p[1] !== '-') add('person', p[1]); }
    return out.join(' · ');
  }
  /* gloss in the interface language when window.GRC_GLOSS has one, else the English gloss */
  function gl(e) { var m = window.GRC_GLOSS && window.GRC_GLOSS[e.l], k = { de: 0, fr: 1, cs: 2, es: 3 }[lang]; return m && k != null && m[k] ? m[k] : e.g; }
  function glossOf(lem) {
    var e = RANK[lem];
    if (e) return { g: e.g, e: e };
    return { g: null, e: null };
  }
  function isName(l) { var c = l.normalize('NFD').charAt(0); return c !== c.toLowerCase(); }
  function lsjLink(lem) { return 'https://www.perseus.tufts.edu/hopper/morph?l=' + encodeURIComponent(lem) + '&la=greek'; }

  /* ---------- TODAY ---------- */
  function viewToday() {
    var due = dueCards().length, d = today(), introduced = st.intro[d] || 0, newLeft = Math.max(0, st.perDay - introduced);
    var nl = nextLesson(), lv = level();
    var rt = suggestText();
    return '<div class="grid">' +
      '<div class="card"><h2>' + esc(t('level')) + ' ' + lv + ' <span class="pill">' + band(lv) + '</span></h2><div class="bar"><i style="width:' + Math.round(progress() * 100) + '%"></i></div><p class="small muted">' + esc(t('level_note')) + '</p></div>' +
      '<div class="card"><h3>' + esc(t('tab_words')) + '</h3><p>' + esc(t('due_reviews')) + ': <b>' + due + '</b><br>' + esc(t('new_words')) + ': <b>' + newLeft + '</b></p>' +
      '<button class="btn" data-go="words/study">' + esc(t('start')) + '</button></div>' +
      '<div class="card"><h3>' + esc(t('next_lesson')) + '</h3>' + (nl ? '<p class="lesson-body"><b>' + esc(L5(nl.t)) + '</b></p><button class="btn" data-go="course/' + nl.id + '">' + esc(t('start')) + '</button>' : '<p>' + esc(t('all_lessons_done')) + '</p>') + '</div>' +
      '<div class="card"><h3>' + esc(t('today_reading')) + '</h3>' + (rt ? '<p class="lesson-body"><b>' + esc(rt.t) + '</b><br><span class="small muted">' + rt.n + ' ' + esc(t('words_n')) + '</span></p><button class="btn" data-go="read/' + rt.id + '">' + esc(t('start')) + '</button>' : '') + '</div>' +
      '</div>';
  }
  function nextLesson() { for (var i = 0; i < LESSONS.length; i++) if (!st.lessons[LESSONS[i].id]) return LESSONS[i]; return null; }
  function suggestText() {
    var lv = level(), best = null, bd = 1e9;
    TEXTS.forEach(function (x) { if (st.texts[x.id]) return; var dd = Math.abs(x.lv - lv); if (dd < bd) { bd = dd; best = x; } });
    return best;
  }

  /* ---------- COURSE ---------- */
  function viewCourse() {
    if (route.arg) { var ls = LESSONS.filter(function (x) { return x.id === route.arg; })[0]; if (ls) return viewLesson(ls); }
    function list(kind, title) {
      return '<h3>' + esc(t(title)) + '</h3>' + LESSONS.filter(function (x) { return x.kind === kind; }).map(function (x, i) {
        return '<button class="tcard" data-go="course/' + x.id + '"><b>' + esc(L5(x.t)) + '</b>' + (x.gen ? ' <span class="pill">' + esc(t('general')) + '</span>' : '') + (st.lessons[x.id] ? ' <span class="pill">&#10003; ' + esc(t('done')) + '</span>' : '') + '</button>';
      }).join('');
    }
    return '<div class="card"><h2>' + esc(t('tab_course')) + '</h2><p class="muted">' + esc(t('course_note')) + '</p>' + list('abc', 'part_alpha') + list('gram', 'part_gram') + '</div>';
  }
  function letterTable(from, to) {
    var ix = { att: 4, ery: 5, mod: 6 }[st.school];
    var rows = window.HL_LETTERS.slice(from, to).map(function (r) {
      return '<tr><td class="gr">' + esc(r[0] + ' ' + r[1]) + '</td><td class="gr">' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td><td class="ipa">[' + esc(r[ix]) + ']</td><td>' + esc(r[7]) + '</td></tr>';
    }).join('');
    return '<div class="scroll"><table class="par"><tr><th>' + esc(t('col_letter')) + '</th><th>' + esc(t('col_name')) + '</th><th>' + esc(t('col_translit')) + '</th><th>IPA</th><th>Latin</th></tr>' + rows + '</table></div>';
  }
  function viewLesson(ls) {
    var d = ls.demo, h = '<div class="card"><button class="btn sec sm" data-go="course">&#8592; ' + esc(t('back')) + '</button><h2>' + esc(L5(ls.t)) + '</h2><div class="lesson-body">' + L5(ls.b) + '</div>';
    if (d && d.type === 'letters') h += '<div class="row">' + schoolSel() + '</div>' + letterTable(d.from, d.to);
    else if (d && d.type === 'words') {
      h += '<div class="row">' + schoolSel() + '</div><div class="scroll"><table class="par"><tr><th>' + esc(t('col_word')) + '</th><th>IPA</th><th>Latin</th><th></th></tr>' + d.w.map(function (w) { return '<tr><td class="gr">' + esc(w) + '</td><td class="ipa">' + esc(ipa(w)) + '</td><td>' + esc(GP.translit(w)) + '</td><td><button class="btn sec sm" data-say="' + esc(w) + '">&#9658;</button></td></tr>'; }).join('') + '</table></div>';
    } else if (d && d.type === 'table') {
      h += '<div class="scroll"><table class="par"><tr>' + d.h.map(function (x) { return '<th>' + esc(qt(x)) + '</th>'; }).join('') + '</tr>' + d.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i === 0 && d.h[0] === '' ? '<th>' + esc(qt(c)) + '</th>' : '<td>' + esc(qt(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    }
    h += '<p class="small muted" id="nov" hidden>' + esc(t('novoice')) + '</p><p class="small muted">' + esc(t('audio_note')) + '</p></div>';
    h += '<div class="card"><h3>' + esc(t('practice')) + '</h3><div id="quiz"></div></div>';
    h += '<div class="card"><button class="btn" id="mark" ' + (st.lessons[ls.id] ? 'disabled' : '') + '>' + esc(st.lessons[ls.id] ? '✓ ' + t('done') : t('mark_done')) + '</button></div>';
    setTimeout(function () { startQuiz(ls); }, 0);
    return h;
  }
  function makeQuestions(ls) {
    var d = ls.demo, qs = [];
    if (d && d.type === 'letters') {
      var R = window.HL_LETTERS.slice(d.from, d.to), all = window.HL_LETTERS;
      shuffle(R).slice(0, 8).forEach(function (r, i) {
        var dist = shuffle(all.filter(function (x) { return x !== r; })).slice(0, 3);
        if (i % 2 === 0) qs.push({ p: t('q_name'), big: r[0] + r[1].charAt(0), o: [r[3]].concat(dist.map(function (x) { return x[3]; })), a: 0 });
        else qs.push({ p: t('q_letter') + ' ' + r[3], big: '', o: [r[0] + ' ' + r[1]].concat(dist.map(function (x) { return x[0] + ' ' + x[1]; })), a: 0 });
      });
    } else if (d && d.type === 'words') {
      var W = shuffle(d.w).slice(0, 8);
      W.forEach(function (w) {
        var tr = GP.translit(w), others = shuffle(d.w.filter(function (x) { return x !== w; })).map(GP.translit).filter(function (x) { return x !== tr; });
        var seen = {}, dist = []; others.forEach(function (x) { if (!seen[x] && dist.length < 3) { seen[x] = 1; dist.push(x); } });
        qs.push({ p: t('q_translit'), big: w, o: [tr].concat(dist), a: 0 });
      });
    }
    if (ls.quiz) ls.quiz.forEach(function (q) { qs.push({ p: t('q_analyse'), big: q.f, o: q.o.map(qt), a: q.a }); });
    return qs.map(function (q) { var right = q.o[q.a], o = shuffle(q.o); return { p: q.p, big: q.big, o: o, a: o.indexOf(right) }; });
  }
  var QZ = null;
  function startQuiz(ls) { QZ = { qs: makeQuestions(ls), i: 0, s: 0 }; drawQ(); }
  function drawQ() {
    var box = $('#quiz'); if (!box || !QZ) return;
    if (QZ.i >= QZ.qs.length) { box.innerHTML = '<p class="big">' + esc(t('score')) + ': ' + QZ.s + ' / ' + QZ.qs.length + '</p><button class="btn" id="again">' + esc(t('again_btn')) + '</button>'; return; }
    var q = QZ.qs[QZ.i];
    box.innerHTML = '<p class="muted small">' + (QZ.i + 1) + ' / ' + QZ.qs.length + '</p><p>' + esc(q.p) + '</p>' + (q.big ? '<div class="q">' + esc(q.big) + '</div>' : '') + '<div class="opts">' + q.o.map(function (o, i) { return '<button class="opt" data-ans="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div><div id="fbq"></div>';
  }
  function answerQ(i, btn) {
    var q = QZ.qs[QZ.i], ok = i === q.a; logAnswer(); if (ok) QZ.s++; save();
    document.querySelectorAll('#quiz .opt').forEach(function (b, k) { b.disabled = true; if (k === q.a) b.classList.add('ok'); else if (k === i) b.classList.add('no'); });
    $('#fbq').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '">' + esc(ok ? t('correct') : t('wrong') + ' ' + q.o[q.a]) + '</div><button class="btn" id="nextq">' + esc(t('next')) + '</button>';
  }

  /* ---------- WORDS ---------- */
  var SES = null, BR = { q: '', pos: '', n: 100 };
  function deckList() { var D = VOC.slice(0, st.deck); return st.revOnly ? D.filter(function (e) { return !e.u; }) : D; }
  function dueCards() {
    var d = today(), r = [];
    for (var k in st.cards) if (st.cards[k].d <= d && RANK[k]) r.push(k);
    return r;
  }
  function newCards() {
    var d = today(), left = Math.max(0, st.perDay - (st.intro[d] || 0)), r = [];
    var D = deckList();
    for (var i = 0; i < D.length && r.length < left; i++) if (!st.cards[D[i].l]) r.push(D[i].l);
    return r;
  }
  function learnedKeys() { var r = []; for (var k in st.cards) if (RANK[k]) r.push(k); return r; }
  function startSession(mode) {
    var q, fresh = [];
    if (mode === 'repeat') q = shuffle((st.last || []).filter(function (k) { return RANK[k]; }));
    else if (mode === 'practice') q = shuffle(learnedKeys().sort(function (a, b) { return (st.cards[a].b - st.cards[b].b) + (Math.random() - 0.5) * 3; }).slice(0, 25));
    else {
      q = mode === 'new' ? newCards() : dueCards();
      if (mode === 'study') { fresh = newCards(); q = dueCards().concat(fresh); }
      else if (mode === 'new') fresh = q.slice();
      q = q.slice(0, 40); fresh = fresh.filter(function (k) { return q.indexOf(k) >= 0; });
      if (q.length) { st.last = q.slice(); save(); }
    }
    SES = { q: q.slice(0, 40), shown: false, n: 0, free: mode === 'repeat' || mode === 'practice', fresh: fresh, r2: false };
  }
  function viewWords() {
    if (route.arg === 'study' || route.arg === 'new' || route.arg === 'due' || route.arg === 'repeat' || route.arg === 'practice') { if (!SES || route.arg !== SES.mode) { startSession(route.arg === 'due' ? 'due' : route.arg); SES.mode = route.arg; } return viewSession(); }
    SES = null;
    var D = deckList(), h = '<div class="card"><h2>' + esc(t('tab_words')) + '</h2><p class="muted small">' + esc(t('words_note')) + '</p><div class="row wrap">' +
      '<label>' + esc(t('deck')) + ' <select id="deck">' + [[1000, 'deck_core'], [2500, 'deck_mid'], [5000, 'deck_5k'], [VOC.length, 'deck_all']].map(function (x) { return '<option value="' + x[0] + '"' + (st.deck === x[0] ? ' selected' : '') + '>' + esc(t(x[1])) + '</option>'; }).join('') + '</select></label>' +
      '<label><input type="checkbox" id="revonly"' + (st.revOnly ? ' checked' : '') + '> ' + esc(t('rev_only')) + '</label>' + '<label>' + esc(t('per_day')) + ' <select id="perday">' + [5, 10, 15, 20, 30, 50].map(function (n) { return '<option' + (st.perDay === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div>' +
      '<p>' + esc(t('due_reviews')) + ': <b>' + dueCards().length + '</b> · ' + esc(t('new_words')) + ': <b>' + newCards().length + '</b> · ' + esc(t('words_known')) + ': <b>' + known() + '</b></p>' +
      '<div class="row wrap"><button class="btn" data-go="words/study">' + esc(t('study_new')) + ' / ' + esc(t('study_due')) + '</button><button class="btn sec" data-go="words/repeat"' + ((st.last || []).length ? '' : ' disabled') + '>' + esc(t('repeat_last')) + '</button><button class="btn sec" data-go="words/practice"' + (learnedKeys().length ? '' : ' disabled') + '>' + esc(t('practise_learned')) + ' (' + learnedKeys().length + ')</button></div></div>';
    h += '<div class="card"><h3>' + esc(t('browse')) + '</h3><div class="row wrap"><input type="search" id="bq" placeholder="' + esc(t('search')) + '" value="' + esc(BR.q) + '"><select id="bpos"><option value="">' + esc(t('all_pos')) + '</option>' + 'nvadlpcrgm'.split('').map(function (p) { return '<option value="' + p + '"' + (BR.pos === p ? ' selected' : '') + '>' + esc(posName(p)) + '</option>'; }).join('') + '</select></div><div id="blist"></div></div>';
    setTimeout(drawBrowse, 0);
    return h;
  }
  function drawBrowse() {
    var box = $('#blist'); if (!box) return;
    var q = BR.q.trim().toLowerCase(), qn = q.normalize('NFD').replace(/[̀-ͯ]/g, ''), res = [];
    for (var i = 0; i < VOC.length; i++) {
      var e = VOC[i];
      if (BR.pos && e.pos !== BR.pos) continue;
      if (q && e.l.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().indexOf(qn) < 0 && e.g.toLowerCase().indexOf(q) < 0 && gl(e).toLowerCase().indexOf(q) < 0) continue;
      res.push(e);
    }
    var show = res.slice(0, BR.n);
    box.innerHTML = '<p class="small muted">' + show.length + ' / ' + res.length + ' ' + esc(t('shown')) + '</p><div class="scroll"><table class="lib"><tr><th>#</th><th>' + esc(t('col_word')) + '</th><th>' + esc(t('col_gloss')) + '</th><th>' + esc(t('forms_attested')) + '</th></tr>' + show.map(function (e) {
      return '<tr><td class="muted">' + e.r + '</td><td class="gr"><b>' + esc(e.l) + '</b> <span class="pill">' + esc(posName(e.pos)) + '</span><span class="ipaline ipa">' + esc(ipa(e.l)) + '</span></td><td>' + esc(gl(e)) + (e.u ? ' <span class="pill" title="' + esc(t('unverified')) + '">?</span>' : '') + '</td><td class="gr small">' + esc(e.f) + '</td></tr>';
    }).join('') + '</table></div>' + (res.length > show.length ? '<button class="btn sec" id="bmore">' + esc(t('more')) + '</button>' : '');
  }
  function viewSession() {
    if (!SES.q.length && SES.fresh && SES.fresh.length && !SES.r2) { SES.r2 = true; SES.q = shuffle(SES.fresh); SES.shown = false; }
    if (!SES.q.length) { return '<div class="card"><p class="big">' + esc(t('session_done')) + '</p><p class="muted">' + esc(t('nothing_due')) + '</p><div class="row wrap"><button class="btn" data-go="words/repeat"' + ((st.last || []).length ? '' : ' disabled') + '>' + esc(t('repeat_last')) + '</button><button class="btn sec" data-go="words/practice"' + (learnedKeys().length ? '' : ' disabled') + '>' + esc(t('practise_learned')) + '</button><button class="btn sec" data-go="words">' + esc(t('back')) + '</button></div></div>'; }
    var l = SES.q[0], e = RANK[l], isNew = !st.cards[l];
    var h = '<div class="card"><button class="btn sec sm" data-go="words">&#8592; ' + esc(t('back')) + '</button> <span class="muted small"> ' + SES.q.length + (SES.r2 ? ' · ' + esc(t('round_two')) : '') + '</span><div class="row wrap" style="margin-top:8px">' + schoolSel() + '</div>' +
      '<div class="q">' + esc(e.l) + '</div><div style="text-align:center" class="ipa">' + esc(ipa(e.l)) + ' · ' + esc(GP.translit(e.l)) + '</div><p style="text-align:center">' + spk(e.l) + '</p>';
    if (!SES.shown) h += '<p style="text-align:center"><button class="btn" id="reveal">' + esc(t('reveal')) + '</button></p>';
    else {
      h += '<div class="an"><div class="feat"><b>' + esc(gl(e)) + '</b> <span class="pill">' + esc(posName(e.pos)) + '</span>' + (e.u ? '<span class="pill">?</span>' : '') + '</div>' + (e.f ? '<div class="feat gr">' + esc(t('forms_attested')) + ': ' + esc(e.f) + '</div>' : '') + '<div class="feat small muted">#' + e.r + '</div></div>' +
        '<div class="row" style="justify-content:center"><button class="btn sec" data-grade="0">' + esc(t('grade_again')) + '</button><button class="btn" data-grade="1">' + esc(t('grade_good')) + '</button><button class="btn sec" data-grade="2">' + esc(t('grade_easy')) + '</button></div>';
    }
    return h + '<p class="small muted" id="nov" hidden>' + esc(t('novoice')) + '</p><p class="small muted">' + esc(t('audio_note')) + '</p></div>';
  }
  function grade(g) {
    var l = SES.q.shift(), d = today(), c = st.cards[l];
    if (SES.free || SES.r2) { logAnswer(); if (g === 0) SES.q.push(l); SES.shown = false; save(); render(); return; }
    if (!c) { c = st.cards[l] = { b: 0, d: d }; st.intro[d] = (st.intro[d] || 0) + 1; }
    logAnswer();
    if (g === 0) { c.b = 1; c.d = d; SES.q.push(l); }
    else { c.b = Math.min(7, c.b + (g === 2 ? 2 : 1)); c.d = d + INTERVALS[c.b]; }
    SES.shown = false; save(); render();
  }

  /* ---------- READ ---------- */
  var SEL = null;
  var RTOPIC = 'all';
  function viewRead() {
    if (route.arg != null && TEXTS[+route.arg]) return viewText(TEXTS[+route.arg]);
    var h = '<div class="card"><h2>' + esc(t('tab_read')) + '</h2><p class="muted">' + esc(t('reading_intro')) + '</p>';
    var TP = ['all', 'epic', 'drama', 'hist', 'bio', 'orat', 'phil', 'myth', 'fable', 'symp'];
    h += '<div class="row wrap" style="margin-bottom:8px">' + TP.map(function (k) { var n = k === 'all' ? TEXTS.length : TEXTS.filter(function (x) { return x.k === k; }).length; return '<button class="btn sec sm" data-topic="' + k + '"' + (RTOPIC === k ? ' style="outline:2px solid var(--gold)"' : '') + '>' + esc(t('tp_' + k)) + ' (' + n + ')</button>'; }).join('') + '</div>';
    TEXTS.slice().filter(function (x) { return RTOPIC === 'all' || x.k === RTOPIC; }).sort(function (a, b) { return a.lv - b.lv || a.id - b.id; }).forEach(function (x) {
      h += '<button class="tcard" data-go="read/' + x.id + '"><b class="gr">' + esc(x.t) + '</b> <span class="pill">' + esc(t('level')) + ' ' + x.lv + '</span>' + (st.texts[x.id] ? '<span class="pill">&#10003; ' + esc(t('read_done')) + '</span>' : '') + '<br><span class="small muted">' + esc(x.c) + ' · ' + x.n + ' ' + esc(t('words_n')) + ' · ' + Math.round(x.cov * 100) + '% ' + esc(t('covered')) + '</span></button>';
    });
    return h + '</div>';
  }
  var CUR = null;
  function viewText(x) {
    CUR = x; SEL = null;
    var h = '<div class="card"><button class="btn sec sm" data-go="read">&#8592; ' + esc(t('back')) + '</button><h2>' + esc(x.t) + '</h2><p class="small muted">' + esc(t('source')) + ': ' + esc(x.c) + ' · Perseus Ancient Greek Dependency Treebank 2.1 (CC BY-SA 3.0)</p>' +
      '<div class="row wrap">' + schoolSel() + '<label><input type="checkbox" id="showipa"' + (st.ipa ? ' checked' : '') + '> ' + esc(t('show_ipa')) + '</label> <label><input type="checkbox" id="showtr"' + (st.tr !== false ? ' checked' : '') + '> ' + esc(t('show_tr')) + '</label></div>' +
      '<div class="row wrap" style="margin-top:8px"><button class="btn sec sm" id="sayall">&#128266; ' + esc(t('listen_all')) + '</button><button class="btn sec sm" id="saystop">&#9632; ' + esc(t('stop')) + '</button><label class="small">' + esc(t('speed')) + ' <input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="' + st.rate + '"></label></div></div>' +
      '<div class="reader"><div class="card text' + (st.ipa ? ' showipa' : '') + '" id="txt">';
    x.s.forEach(function (sent, si) {
      h += '<p class="ln" data-si="' + si + '">';
      sent.forEach(function (tk) {
        var punct = tk[2].charAt(0) === 'u';
        if (punct) { h += '<span>' + esc(tk[0]) + '</span>'; return; }
        var inner = '<span class="w' + (RANK[tk[1]] ? '' : ' nf') + '" data-s="' + si + '" data-i="' + tk[5] + '">' + esc(tk[0]) + '</span>';
        h += st.ipa ? '<span class="tk">' + inner + '<span class="ipaline ipa">' + esc(ipa(tk[0])) + '</span></span> ' : inner + ' ';
      });
      h += ' <button class="btn sec sm" data-says="' + si + '" title="' + esc(t('listen')) + '" aria-label="' + esc(t('listen')) + '">&#128266;</button>';
      var trs = window.GRC_TR && window.GRC_TR[x.rid];
      if (trs && trs.length === x.s.length && trs[si]) h += '<span class="trl small muted" style="display:' + (st.tr !== false ? 'block' : 'none') + ';font-style:italic">' + esc(trs[si]) + '</span>';
      h += '</p>';
    });
    h += '</div><div class="card panel" id="panel"><p class="muted">' + esc(t('click_word')) + '</p></div></div>' +
      '<div class="card"><button class="btn" id="markread" ' + (st.texts[x.id] ? 'disabled' : '') + '>' + esc(st.texts[x.id] ? '✓ ' + t('read_done') : t('mark_read')) + '</button><p class="small muted" id="nov" hidden>' + esc(t('novoice')) + '</p><p class="small muted">' + esc(t('audio_note')) + '</p><p class="small muted">' + esc(t('pause_note')) + '</p></div>';
    return h;
  }
  function showToken(si, ti) {
    var sent = CUR.s[si], tk = sent.filter(function (z) { return z[5] === ti; })[0]; if (!tk) return;
    document.querySelectorAll('#txt .w').forEach(function (n) { n.classList.remove('sel', 'h1', 'h2'); });
    function mark(idx, cls) { var n = $('#txt .w[data-s="' + si + '"][data-i="' + idx + '"]'); if (n) n.classList.add(cls); }
    mark(ti, 'sel');
    var head = tk[4] >= 0 ? sent.filter(function (z) { return z[5] === tk[4]; })[0] : null;
    if (head && head[2].charAt(0) !== 'u') mark(head[5], 'h1');
    var deps = sent.filter(function (z) { return z[4] === ti && z[2].charAt(0) !== 'u'; });
    deps.forEach(function (z) { mark(z[5], 'h2'); });
    var g = glossOf(tk[1]), e = g.e, h = '<div class="head gr">' + esc(tk[0]) + '</div><div class="ipa">' + esc(ipa(tk[0])) + ' · ' + esc(GP.translit(tk[0])) + '</div><p>' + spk(tk[0]) + '</p>';
    h += '<div class="an"><div class="feat muted small">' + esc(t('lemma')) + '</div><div class="feat gr"><b>' + esc(tk[1]) + '</b> <span class="pill">' + esc(posName(tk[2].charAt(0))) + '</span></div>' +
      '<div class="feat">' + (e ? esc(gl(e)) + (e.u ? ' <span class="pill" title="' + esc(t('unverified')) + '">?</span>' : '') : (isName(tk[1]) ? '<i>' + esc(t('proper_name')) + '</i>' : esc(t('no_gloss')) + ' <a href="' + lsjLink(tk[1]) + '" target="_blank" rel="noopener">Perseus / LSJ</a>')) + '</div>' +
      (e && e.f ? '<div class="feat gr small">' + esc(t('forms_attested')) + ': ' + esc(e.f) + '</div>' : '') + '</div>';
    h += '<div class="an"><div class="feat muted small">' + esc(t('analysis')) + '</div><div class="feat">' + esc(decode(tk[2])) + '</div></div>';
    h += '<div class="an"><div class="feat muted small">' + esc(t('syntax')) + '</div><div class="feat"><b>' + esc(HI.tr(tk[3])) + '</b> <span class="muted small">(' + esc(tk[3]) + ')</span></div>' +
      '<div class="feat">' + (head ? '<span class="key" style="background:var(--hl2)"></span>' + esc(t('depends_on')) + ' <span class="gr"><b>' + esc(head[0]) + '</b></span> <span class="muted small">(' + esc(decode(head[2]).split(' · ')[0]) + ')</span>' : esc(t('root'))) + '</div>' +
      (deps.length ? '<div class="feat"><span class="key" style="background:var(--hl3)"></span>' + deps.map(function (z) { return '<span class="gr">' + esc(z[0]) + '</span> <span class="muted small">' + esc(z[3]) + '</span>'; }).join(' · ') + '</div>' : '') + '</div>';
    $('#panel').innerHTML = h;
  }

  /* ---------- PROGRESS ---------- */
  function viewProgress() {
    var lv = level(), d = today(), days = [], mx = 1, i;
    for (i = 13; i >= 0; i--) { var n = st.log[d - i] || 0; days.push(n); if (n > mx) mx = n; }
    var bands = [['A1', 1], ['A2', 8], ['B1', 15], ['B2', 23], ['C1', 31], ['C2', 37]];
    return '<div class="card"><h2>' + esc(t('level')) + ' ' + lv + ' / 40 <span class="pill">' + band(lv) + '</span></h2><div class="bar"><i style="width:' + Math.round(progress() * 100) + '%"></i></div>' +
      '<p class="small muted">' + esc(t('level_note')) + '</p><p class="small muted">' + bands.map(function (b) { return b[0] + ' ' + b[1] + '+'; }).join(' · ') + '</p>' +
      '<p>' + esc(t('lessons_done')) + ': <b>' + doneN(st.lessons) + ' / ' + LESSONS.length + '</b><br>' + esc(t('words_known')) + ': <b>' + known() + '</b> / ' + VOC.length + '<br>' + esc(t('texts_read')) + ': <b>' + doneN(st.texts) + ' / ' + TEXTS.length + '</b></p></div>' +
      '<div class="card"><h3>' + esc(t('activity')) + '</h3><div class="chart">' + days.map(function (n) { return '<i style="height:' + Math.max(2, Math.round(n / mx * 100)) + '%" title="' + n + '"></i>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>' + esc(t('settings')) + '</h3><div class="row wrap">' + schoolSel() + '<label>' + esc(t('voice')) + ' <select id="voice"><option value="">' + esc(t('voice_auto')) + '</option>' + GP.voices().map(function (v) { return '<option value="' + esc(v.name) + '"' + (st.voice === v.name ? ' selected' : '') + '>' + esc(v.name) + ' (' + esc(v.lang) + ')</option>'; }).join('') + '</select></label><label>' + esc(t('speed')) + ' <input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="' + st.rate + '"></label><button class="btn sec sm" data-say="Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν.">&#128266; ' + esc(t('test')) + '</button></div>' +
      '<p class="small muted">' + esc(t('audio_note')) + '</p><p class="small muted">' + esc(t('pause_note')) + '</p><p class="small muted">' + esc(t('storage_note')) + '</p><button class="btn sec" id="reset">' + esc(t('reset')) + '</button></div>' +
      '<div class="card"><h3>' + esc(t('credits')) + '</h3><p class="small">' + L5(HI.S.credits_body) + '</p></div>';
  }

  /* ---------- shell ---------- */
  function render() {
    var tabs = ['today', 'course', 'words', 'read', 'progress'];
    var h = '<div class="hero"><h1>Hellenika <span class="gr">Ἑλληνικά</span></h1><p>' + esc(t('tagline')) + '</p></div><div class="tabs" role="tablist">' + tabs.map(function (k) { return '<button data-go="' + k + '"' + (route.tab === k ? ' aria-current="page"' : '') + '>' + esc(t('tab_' + k)) + '</button>'; }).join('') + '</div>';
    h += route.tab === 'today' ? viewToday() : route.tab === 'course' ? viewCourse() : route.tab === 'words' ? viewWords() : route.tab === 'read' ? viewRead() : viewProgress();
    $('#app').innerHTML = h;
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('[data-go]'))) { go.apply(null, el.dataset.go.split('/')); return; }
    if ((el = e.target.closest('[data-topic]'))) { RTOPIC = el.dataset.topic; render(); return; }
    if ((el = e.target.closest('[data-says]'))) { sayText(+el.dataset.says, +el.dataset.says); return; }
    if ((el = e.target.closest('[data-say]'))) { say(el.dataset.say); return; }
    if ((el = e.target.closest('[data-ans]'))) { answerQ(+el.dataset.ans); return; }
    if ((el = e.target.closest('[data-grade]'))) { grade(+el.dataset.grade); return; }
    if ((el = e.target.closest('.w'))) { showToken(+el.dataset.s, +el.dataset.i); return; }
    var id = e.target.id;
    if (id === 'sayall') { sayText(0, CUR.s.length - 1); }
    else if (id === 'saystop') { GP.stop(); markSpeaking(null); }
    else if (id === 'nextq') { QZ.i++; drawQ(); }
    else if (id === 'again') { var ls = LESSONS.filter(function (x) { return x.id === route.arg; })[0]; startQuiz(ls); }
    else if (id === 'mark') { st.lessons[route.arg] = 1; save(); render(); }
    else if (id === 'markread') { st.texts[CUR.id] = 1; save(); e.target.disabled = true; e.target.textContent = '✓ ' + t('read_done'); }
    else if (id === 'reveal') { SES.shown = true; render(); }
    else if (id === 'bmore') { BR.n += 100; drawBrowse(); }
    else if (id === 'reset') { if (confirm(t('reset_confirm'))) { try { localStorage.removeItem(KEY); } catch (x) { /* none */ } location.reload(); } }
  });
  document.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id === 'school') { st.school = e.target.value; save(); render(); }
    else if (id === 'voice') { st.voice = e.target.value; save(); }
    else if (id === 'rate') { st.rate = +e.target.value; save(); }
    else if (id === 'deck') { st.deck = +e.target.value; save(); render(); }
    else if (id === 'revonly') { st.revOnly = e.target.checked; save(); render(); }
    else if (id === 'perday') { st.perDay = +e.target.value; save(); render(); }
    else if (id === 'bpos') { BR.pos = e.target.value; BR.n = 100; drawBrowse(); }
    else if (id === 'showipa') { st.ipa = e.target.checked; save(); render(); }
    else if (id === 'showtr') { st.tr = e.target.checked; save(); document.querySelectorAll('#txt .trl').forEach(function (n) { n.style.display = st.tr ? 'block' : 'none'; }); }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'bq') { BR.q = e.target.value; BR.n = 100; drawBrowse(); } });
  window.addEventListener('hashchange', parseHash);

  function setLang(l, first) {
    if (LANGS.indexOf(l) < 0) l = 'en';
    lang = l; HI.setLang(l); document.documentElement.lang = l;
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
  window.Hellenika = { st: function () { return st; }, VOC: VOC, TEXTS: TEXTS };
})();
