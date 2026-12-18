/* Rhet · rhetorical text-to-speech for Latinum and Hellenika.
   A browser voice given a whole passage reads it as one flow. Rhet cuts the text into breath groups (clauses) at its
   punctuation, and in long clauses also before the main conjunctions, speaks them one after another, and puts a
   silence of the right length between them: short after a comma, longer after a colon or semicolon, longest after a full stop,
   a question or a paragraph. Each group also gets its own pitch and speed: a slight rise before a comma (the voice "holds"
   the sentence open), a fall and a small slowing at a full stop, a rise at a question. Abbreviations such as "C. Caesar" do not
   count as the end of a sentence. Greek: the semicolon is the question mark and the raised dot is the colon.
   API:  Rhet.split(text, {greek:true})            -> [{t, end, q, p}] clauses of one passage (for tests)
         Rhet.plan(items, opts)                    -> the full list of spoken pieces with pause, pitch and speed
         Rhet.play(items, opts) / Rhet.stop()      -> speak a string or an array of strings (lines, sentences) */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.Rhet = factory();
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  /* silence after each mark, in ms, at speed 0.85 (it is scaled with the speed) */
  var PAUSE = { ',': 300, ';': 520, ':': 540, '·': 520, '—': 380, '(': 240, ')': 300, '.': 780, '!': 800, '?': 840, '…': 700, line: 420, soft: 120, none: 160, para: 1000 };

  /* abbreviations that end in a full stop without ending the sentence */
  var ABBR = /^(?:[A-Z]|Cn|Ti|Sex|Ap|Sp|Ser|Mam|Kal|Cf|cf|ib|ibid|sc|viz|vs|cap|lib|op)$/;

  /* conjunctions and subordinators before which a long clause may take a breath (letters only, no accents) */
  var SOFT_LA = /^(et|atque|ac|sed|nam|quia|quod|quoniam|quamquam|quamvis|ut|ne|si|nisi|dum|donec|ubi|postquam|antequam|priusquam|aut|vel|neque|nec|itaque|igitur|tamen|quin|qui|quae|quibus|quorum|quem|quando|sicut|velut|quasi|etsi|licet|quare|quapropter|enim|autem)$/;
  var SOFT_GR = /^(και|αλλα|αλλ|οτι|οτε|επει|επειδη|επειδαν|ως|ει|εαν|ινα|οπως|ωστε|διοτι|οταν|εως|πριν|οπου|οθεν|ουδε|μηδε|ουτε|μητε|ειτε|καιτοι|ωσπερ|οποτε|οπως|αλλα|δη|γαρ)$/;
  /* postpositive particles of Greek never begin a breath group: they are taken with the word before them */
  var POST_GR = /^(γαρ|δη)$/;

  function strip(w, greek) {
    var s = String(w).toLowerCase();
    try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { /* old browser */ }
    return greek ? s.replace(/[^α-ω]/g, '').replace(/ς/g, 'σ') : s.replace(/[^a-z]/g, '');
  }

  /* one passage -> clauses [{t: text without its final mark, p: the mark that ends it ('' at the end of the passage), q: question}] */
  function split(text, o) {
    o = o || {};
    var greek = !!o.greek, s = String(text == null ? '' : text).replace(/\[\s*\d+\s*\]/g, ' ').replace(/\[(?:\s*[a-z]\s*)\]/g, ' ').replace(/[\u00a0\t]+/g, ' ').replace(/[“”«»"‹›\[\]⟨⟩⟦⟧†*⌜⌝]/g, ' ');
    var out = [], buf = '', i, n = s.length, c;
    function flush(p) {
      var t = buf.replace(/\s+/g, ' ').trim(); buf = '';
      if (!t && !p) return;
      if (!t && out.length) { /* a mark with no words before it ("…", a double mark): merge it into the previous clause */
        var pv = out[out.length - 1]; if (PAUSE[p] > (PAUSE[pv.p] || 0)) { pv.p = p; pv.q = pv.q || p === '?'; } return;
      }
      out.push({ t: t, p: p || '', q: p === '?' });
    }
    for (i = 0; i < n; i++) {
      c = s.charAt(i);
      var nx = s.charAt(i + 1), pr = s.charAt(i - 1);
      if (c === ',' || c === '،') { flush(','); continue; }
      if (c === '·' || c === '\u0387' || c === '\u00b7') { flush('·'); continue; }
      if (c === ';' || c === '\u037e') {
        if (greek && (nx === '' || /\s/.test(nx) || nx === '"')) flush('?'); else flush(';');
        continue;
      }
      if (c === ':') { if (/\d/.test(pr) && /\d/.test(nx)) { buf += c; continue; } flush(':'); continue; }
      if (c === '?') { flush('?'); continue; }
      if (c === '!') { flush('!'); continue; }
      if (c === '…') { flush('…'); continue; }
      if (c === '—' || c === '–' || (c === '-' && /\s/.test(pr) && /\s/.test(nx))) { flush('—'); continue; }
      if (c === '(') { flush('('); continue; }
      if (c === ')') { flush(')'); continue; }
      if (c === '.') {
        if (nx === '.' && s.charAt(i + 2) === '.') { i += 2; flush('…'); continue; }
        if (/\d/.test(pr) && /\d/.test(nx)) { buf += c; continue; }            /* 1.2.3 */
        var m = /([A-Za-zÀ-ž]+)$/.exec(buf);
        /* a single capital ("C.", "M.") or a known abbreviation, followed by more text: not the end of a sentence */
        if (!greek && m && ABBR.test(m[1]) && /^\s+\S/.test(s.slice(i + 1))) { buf += c; continue; }
        flush('.'); continue;
      }
      buf += c;
    }
    flush('');
    return out;
  }

  /* cut a long clause into two or three breath groups before a conjunction */
  function breathe(t, o) {
    var words = t.split(' '), n = words.length, max = o.maxWords || 15, min = o.minRun || 5;
    if (n < min + 3) return [t];
    var soft = o.greek ? SOFT_GR : SOFT_LA, post = o.greek ? POST_GR : null, cuts = [], last = 0, i;
    for (i = min; i < n - 3; i++) {
      var k = strip(words[i], o.greek);
      if (i - last >= min && soft.test(k) && !(post && post.test(k))) { cuts.push(i); last = i; }
    }
    /* a very long stretch with no conjunction: breathe near the middle, never inside a two-word piece */
    var edges = [0].concat(cuts, [n]), res = [];
    for (i = 0; i < edges.length - 1; i++) {
      var a = edges[i], b = edges[i + 1], len = b - a;
      if (len > max + 5) { var mid = a + Math.round(len / 2); res.push(words.slice(a, mid).join(' ')); res.push(words.slice(mid, b).join(' ')); }
      else res.push(words.slice(a, b).join(' '));
    }
    return res;
  }

  function wc(t) { return t ? t.split(' ').length : 0; }

  /* the whole plan: pieces [{t, item, pause, pitch, rate, p}] */
  function plan(items, o) {
    o = o || {};
    if (typeof items === 'string') items = [items];
    var pieces = [], base = 1, I, J;
    for (I = 0; I < items.length; I++) {
      var cl = split(items[I], o), start = pieces.length, sentenceStart = true, dec = 0;
      if (!cl.length) continue;
      for (J = 0; J < cl.length; J++) {
        var c = cl[J], parts = breathe(c.t, o), q = c.q, isEnd = /^[.!?…]$/.test(c.p), k;
        for (k = 0; k < parts.length; k++) {
          var last = k === parts.length - 1, p = last ? c.p : 'soft';
          var pitch = base, rate = 1, pause;
          /* the line of the voice: a new sentence starts a little higher, then drifts down (declination) */
          if (sentenceStart) { pitch += 0.05; dec = 0; sentenceStart = false; }
          pitch -= Math.min(0.06, dec * 0.012); dec++;
          if (p === ',' || p === 'soft' || p === '—' || p === '(') pitch += 0.05;          /* open: the sentence goes on */
          else if (p === ';' || p === ':' || p === '·') pitch += 0.02;
          else if (p === '.' || p === '…') { pitch -= 0.06; rate = 0.94; }                    /* closed: fall and slow down */
          else if (p === '!') { pitch += 0.06; rate = 0.97; }
          else if (p === '?') { pitch += 0.12; rate = 0.96; }
          else if (p === ')') pitch -= 0.03;
          if (wc(parts[k]) <= 2 && last) rate *= 0.95;                                         /* a lone vocative or "Ita." is not hurried */
          pause = PAUSE[p === '' ? 'none' : p] != null ? PAUSE[p === '' ? 'none' : p] : PAUSE.none;
          pieces.push({ t: parts[k], item: I, pause: pause, pitch: pitch, rate: rate, p: p, q: q && last });
        }
        if (isEnd) { sentenceStart = true; }
      }
      /* the end of an item (a line or a sentence) */
      var L = pieces[pieces.length - 1];
      if (L && pieces.length > start) {
        var ends = /^[.!?…]$/.test(L.p);
        if (I < items.length - 1) {
          if (!L.p) { L.pause = o.verse ? PAUSE.line : PAUSE.para * 0.6; L.pitch += 0.04; }          /* an unpunctuated line: breathe at the verse end */
          else if (o.verse && L.pause < PAUSE.line + 80) L.pause = PAUSE.line + 80;
          else if (ends && !o.verse) L.pause = Math.max(L.pause, PAUSE.para * 0.78);                   /* between sentences / paragraphs */
        } else L.pause = 0;
      }
    }
    return pieces;
  }

  /* ---- playback ---- */
  var gen = 0, timer = null;
  function synth() { return (typeof window !== 'undefined' && window.speechSynthesis) || (typeof globalThis !== 'undefined' && globalThis.speechSynthesis) || null; }
  function stop() {
    gen++; if (timer) { clearTimeout(timer); timer = null; }
    var ss = synth(); if (ss) { try { ss.cancel(); } catch (e) { /* none */ } }
  }
  /* opts: greek, verse, rate (0.5-1.2), voice (SpeechSynthesisVoice), lang, prep(text) -> spoken string, onitem(i), onend(), onstart() */
  function play(items, o) {
    o = o || {};
    var ss = synth(); if (!ss || typeof SpeechSynthesisUtterance === 'undefined') return false;
    stop();
    var pcs = plan(items, o), me = gen, i = 0, rate = o.rate || 0.85, lastItem = -1;
    var scale = Math.max(0.7, Math.min(1.6, 0.85 / rate));                 /* slower speech, longer silences */
    if (!pcs.length) { if (o.onend) o.onend(); return true; }
    function next() {
      if (me !== gen) return;
      if (i >= pcs.length) { if (o.onend) o.onend(); return; }
      var p = pcs[i++];
      if (p.item !== lastItem) { lastItem = p.item; if (o.onitem) o.onitem(p.item); }
      var spoken = o.prep ? o.prep(p.t, p) : p.t;
      if (!spoken || !/[^\s.,;:!?·]/.test(spoken)) { timer = setTimeout(next, Math.round(p.pause * scale)); return; }
      var u = new SpeechSynthesisUtterance(spoken);
      if (o.voice) { u.voice = o.voice; u.lang = o.voice.lang; } else if (o.lang) u.lang = o.lang;
      u.rate = Math.max(0.3, Math.min(2, rate * p.rate));
      u.pitch = Math.max(0.6, Math.min(1.6, p.pitch));
      var done = false;
      function after() { if (done || me !== gen) return; done = true; timer = setTimeout(next, Math.round(p.pause * scale)); }
      u.onend = after; u.onerror = function (ev) { if (ev && (ev.error === 'canceled' || ev.error === 'interrupted')) return; after(); };
      try { ss.speak(u); } catch (e) { after(); }
    }
    if (o.onstart) o.onstart();
    timer = setTimeout(next, 40);                                          /* some browsers drop a speak() that directly follows cancel() */
    return true;
  }

  return { split: split, plan: plan, play: play, stop: stop, PAUSE: PAUSE };
});
