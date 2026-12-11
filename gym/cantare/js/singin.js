/* Sing in a chant. The singer sings a new chant into the microphone; its pitches are read (YIN, as for the tuner),
   cut into notes and written as plainchant: square notes on four lines, one breve each, in a clef that holds them.
   The text is typed (or, where the browser can, heard as it is sung, to be corrected), divided into Latin syllables,
   and laid under the notes: a new syllable where the voice articulated (a breath, a consonant, a fresh attack), a
   ligature where it moved to another pitch on the same vowel. The chant is kept in this browser under Your melodies. */
import { createMic, spellMidi, median } from './mic.js';
import { decodePitches, mergeRepeats, readMeasured } from './sing-measure.js';

/* ---------- Latin syllables, as chant books divide them ---------- */
const VOW = 'aeiouy';
const isVow = c => !!c && VOW.includes(c);
const base = ch => ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace('æ', 'e').replace('œ', 'e');
const MUTA = 'bcdgptf', LIQ = 'lr';

/* one word → its syllables, keeping the letters as written (accents, capitals, punctuation) */
export function syllabify(word) {
  const ch = [...word], b = ch.map(base);
  const isL = i => /[a-z]/.test(b[i] || '');
  /* which letters are vowels here: u after q (and after ng) and i before a vowel at the start or between vowels sound as consonants */
  const vow = [];
  b.forEach((c, i) => {
    let v = isVow(c);
    if (v && c === 'u' && (b[i - 1] === 'q' || (b[i - 1] === 'g' && b[i - 2] === 'n')) && isVow(b[i + 1])) v = false;
    if (v && c === 'i' && isVow(b[i + 1]) && (i === 0 || !isL(i - 1) || vow[i - 1])) v = false;
    vow.push(v);
  });
  /* nuclei: a vowel, or a diphthong ae oe au (eu, ei only when written with no accent on the second vowel) */
  const nuc = [];
  for (let i = 0; i < ch.length; i++) {
    if (!vow[i]) continue;
    const pair = b[i] + (b[i + 1] || '');
    const second = ch[i + 1] && ch[i + 1].normalize('NFD').length > 1;
    if (vow[i + 1] && (pair === 'ae' || pair === 'oe' || pair === 'au') && !second) { nuc.push([i, i + 1]); i++; }
    else nuc.push([i, i]);
  }
  if (nuc.length < 2) return [word];
  const cuts = [];
  for (let k = 0; k + 1 < nuc.length; k++) {
    const a = nuc[k][1] + 1, z = nuc[k + 1][0];
    const cons = []; for (let i = a; i < z; i++) if (isL(i)) cons.push(i);
    if (!cons.length) { cuts.push(a); continue; }
    /* the consonants as units (ch ph th, qu gu, gn, muta cum liquida, s before p t c); the last unit begins the next
       syllable, except x, which stays with the vowel before it (ex-áu-di) */
    const units = [];
    for (let j = 0; j < cons.length;) {
      const i = cons[j], c = b[i], d = cons[j + 1] === i + 1 ? b[i + 1] : '';
      const pair = d && ((d === 'h' && 'cpt'.includes(c)) || (MUTA.includes(c) && LIQ.includes(d)) || (c === 'g' && d === 'n') || (c === 's' && 'ptc'.includes(d)) || ((c === 'q' || c === 'g') && d === 'u'));
      units.push(i); j += pair ? 2 : 1;
    }
    const last = units[units.length - 1];
    cuts.push(units.length === 1 && b[last] === 'x' ? last + 1 : last);
  }
  /* punctuation before the first letter stays with the first syllable, after the last with the last */
  const out = []; let from = 0;
  cuts.forEach(c => { out.push(ch.slice(from, c).join('')); from = c; });
  out.push(ch.slice(from).join(''));
  return out.filter(Boolean);
}
export const syllablesOfText = text => (text || '').trim().split(/\s+/).filter(Boolean).map(syllabify);

/* ---------- the singing, cut into notes ---------- */
export function transcribe(frames, opt = {}) {
  /* opt.fast: measured music, where notes are short: they may last 40 ms (slurred, 90 ms) before they are taken for a blip */
  const minArt = opt.fast ? .04 : .08, minSlur = opt.fast ? .09 : .13, newGap = opt.fast ? .055 : .07;
  const voicedRms = frames.filter(f => f.m !== null).map(f => f.rms).sort((a, b) => a - b);
  if (voicedRms.length < 10) return [];
  const peak = voicedRms[Math.floor(voicedRms.length * .9)];
  const ok = f => f.m !== null && f.q < .25 && f.rms > .1 * peak;
  const segs = [];
  let cur = null, lastT = -1e9, onsetSince = false, pend = [];
  const close = () => { if (cur) { segs.push(cur); cur = null; } };
  for (const f of frames) {
    if (f.onset) onsetSince = true;
    if (!ok(f)) continue;
    const gap = f.t - lastT; lastT = f.t;
    if (!cur || gap > newGap || onsetSince) {
      close(); pend = [];
      cur = { fr: [f], art: true, gap: Math.min(gap, 2), onset: onsetSince };
      onsetSince = false; continue;
    }
    /* the first frames of a note are its scoop up to the pitch: they are not held against the frames that follow */
    const med = median((cur.fr.length > 4 ? cur.fr.slice(3) : cur.fr).slice(-7).map(x => x.m));
    if (Math.abs(f.m - med) > (cur.fr.length <= 4 ? 1.6 : .7)) {
      pend.push(f);
      while (pend.length > 1 && Math.abs(pend[pend.length - 1].m - pend[0].m) >= .7) pend.shift(); /* still on its way */
      /* the voice has moved to another pitch and stays there: a new note in the same breath (a ligature) */
      if (pend.length >= 3 && Math.abs(pend[pend.length - 1].m - pend[0].m) < .7 && pend[pend.length - 1].t - pend[0].t >= .04) {
        close(); cur = { fr: pend, art: false, gap: 0, onset: false }; pend = [];
      }
    } else { cur.fr.push(f); pend = []; }
  }
  close();
  /* a consonant sung through (m, n, l, d…) does not stop the voice but makes it dip: the note is cut there, and the
     syllable after it begins with a fresh attack */
  const cutAtDips = sg => {
    const fr = sg.fr, n = fr.length, r = fr.map((x, i) => (fr[Math.max(0, i - 1)].rms + x.rms + fr[Math.min(n - 1, i + 1)].rms) / 3);
    for (let i = 1; i < n - 1; i++) {
      if (!(r[i] <= r[i - 1] && r[i] < r[i + 1])) continue;
      if (fr[i].t - fr[0].t < .1 || fr[n - 1].t - fr[i].t < .1) continue;
      let a = 0, b = 0;
      for (let j = i; j >= 0 && fr[i].t - fr[j].t < .16; j--) a = Math.max(a, r[j]);
      for (let j = i; j < n && fr[j].t - fr[i].t < .16; j++) b = Math.max(b, r[j]);
      if (r[i] < .72 * Math.min(a, b)) {
        return [{ ...sg, fr: fr.slice(0, i) }, ...cutAtDips({ fr: fr.slice(i), art: true, gap: 0, onset: false, dip: 1 - r[i] / Math.min(a, b) })];
      }
    }
    return [sg];
  };
  const cutSegs = segs.flatMap(cutAtDips);
  segs.length = 0; segs.push(...cutSegs);
  /* the pitch of each note, leaving out its first moments (the scoop into the note). t0 is when the pitch was first
     recognised; t0r is when the voice began: the foot of the rise in loudness just before it (not for a note slurred on
     from the one before, which begins where its pitch changes) */
  const at = new Map(frames.map((f, i) => [f, i]));
  let prevEnd = -1e9;
  let notes = segs.map(s => {
    const fr = s.fr, skip = Math.floor(fr.length * .3), body = fr.length - skip >= 2 ? fr.slice(skip) : fr;
    let t0r = fr[0].t;
    const i0 = at.get(fr[0]);
    if (s.art && i0 !== undefined) {
      let L = 0;
      for (let j = i0; j < Math.min(frames.length, i0 + 8); j++) L = Math.max(L, frames[j].rms);
      let j = i0;
      while (j > 0 && frames[j - 1].t > prevEnd && fr[0].t - frames[j - 1].t < .2 && frames[j - 1].rms >= .3 * L && frames[j - 1].rms <= frames[j].rms * 1.15) j--;
      t0r = frames[j].t;
    }
    prevEnd = fr[fr.length - 1].t;
    return { m: median(body.map(x => x.m)), t0: fr[0].t, t0r, t1: fr[fr.length - 1].t, art: s.art, gap: s.gap, onset: s.onset, dip: s.dip || 0 };
  });
  /* glides and blips: a short slurred note is a passage between two others; a short attack belongs to the note it begins */
  notes = notes.filter((n, i) => {
    const d = n.t1 - n.t0;
    if (d >= (n.art ? minArt : minSlur)) return true;
    if (n.art && notes[i + 1] && !notes[i + 1].art) { notes[i + 1].art = true; notes[i + 1].gap = n.gap; notes[i + 1].onset = n.onset; }
    return false;
  });
  /* one note held on: two neighbours of the same pitch in one breath are one note */
  const out = [];
  for (const n of notes) {
    const p = out[out.length - 1];
    if (p && !n.art && Math.abs(p.m - n.m) < .5) { p.t1 = n.t1; continue; }
    out.push({ ...n });
  }
  return out;
}

/* the notes as chant: the most probable written notes (see sing-measure.js for the rules: the singer's tuning followed,
   likely leaps preferred), moved (unless kept) so that the notes fall on the white keys, where the church modes lie;
   b molle where the music needs it. ns are the notes after a held note split by the tracker is joined again. */
export function toChant(notes, keepPitch = false) {
  if (!notes.length) return { s: [], a: [], ns: [] };
  const pit = decodePitches(notes, { keep: keepPitch });
  const { ns, p } = mergeRepeats(notes, pit.p);
  const s = [], a = [];
  p.forEach(m => {
    const sp = spellMidi(m);
    s.push(sp.s); a.push(sp.alt < 0 ? 'b' : sp.alt > 0 ? '#' : '');
  });
  return { s, a, ns, pit };
}

/* the syllables laid under the notes: a new syllable on the notes the voice began most clearly. One token for each note:
   the syllable (a hyphen when the word goes on), or "." for a note that goes on with the syllable before it */
export function underlayTokens(notes, words) {
  const syl = words.flatMap(w => w.map((x, i) => (i < w.length - 1 ? x + '-' : x)));
  if (!notes.length) return [];
  if (!syl.length) return [];
  const n = notes.length, k = Math.min(syl.length, n);
  const score = notes.map((x, i) => (i === 0 ? 1e9 : (x.art ? 3 : 0) + (x.onset ? 2 : 0) + x.dip * 2 + Math.min(x.gap, .5) * 8 + Math.min(x.t1 - x.t0, 1) * .5 - i * 1e-6));
  const starts = new Set(score.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0]).slice(0, k).map(p => p[1]));
  let j = 0;
  const toks = notes.map((_, i) => (starts.has(i) ? syl[j++].replace(/ /g, '_') : '.'));
  /* syllables left over (more text than notes) go with the last note */
  if (syl.length > n) toks[n - 1] = syl.slice(n - 1).join('').replace(/-/g, '');
  return toks;
}
export const underlay = (notes, words) => underlayTokens(notes, words).join(' ');

/* ---------- GABC, the plain-text form of chant (Gregorio), for sending and keeping ---------- */
export function gabcOf(title, clef, notes) {
  /* clef: { kind, line, bottom } of the four-line staff */
  const head = `name:${title};\n%%\n(${clef.kind === 'F' ? 'f' : 'c'}${clef.line})`;
  const letter = st => String.fromCharCode(100 + st - clef.bottom); /* the lowest line is d */
  let out = '', group = '', text = null, joined = false;
  /* the syllables of one word are written together: Cón(e)di(c)tor(e) al(g)me(h) */
  const flush = () => { if (text !== null || group) out += (text || '') + '(' + group + ')' + (joined ? '' : ' '); group = ''; text = null; };
  notes.forEach(n => {
    if (n.rest) return;
    if (n.text != null && n.text !== '') { flush(); text = n.text; joined = !!n.hyphen; }
    const l = letter(n.step);
    group += (n.acc === 'b' ? l + 'x' : n.acc === '#' ? l + '#' : n.acc === 'n' ? l + 'y' : '') + l;
  });
  flush();
  return head + ' ' + out + '(::)\n';
}

/* ---------- the dialog ---------- */
const fmt = (str, o) => str.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const UNITS = [['S', 4, 'Semibrevis'], ['M', 2, 'Minima'], ['Sm', 1, 'Semiminima']];
const KEEP = 'cantare-next:sing-';
const kget = (k, d) => { try { const v = localStorage.getItem(KEEP + k); return v === null ? d : v; } catch (e) { return d; } };
const kput = (k, v) => { try { localStorage.setItem(KEEP + k, String(v)); } catch (e) { /* ignore */ } };

export function openSingIn(app) {
  const { el, tr, pop, getCtx, draw, play, save, a4 } = app;
  const mic = createMic(getCtx);
  mic.opt = { flex: true, phones: true, a4: a4(), dipMs: 30 };
  let frames = [], raw = [], notes = [], res = null, rec = false, t0 = 0, timer = 0, sr = null, heard = '';
  /* the settings: plainchant (one breve to a note, no rhythm) or measured music (a tactus, rhythm on a grid) */
  let measured = kget('mode', 'chant') === 'measured', tempo = Math.max(20, Math.min(160, +kget('tempo', 60) || 60));
  let perfect = kget('tempus', 'C') === 'O', unit = UNITS.some(u => u[0] === kget('unit', 'Sm')) ? kget('unit', 'Sm') : 'Sm';
  let take = null; /* the beat of the last take: { P, origin, lag } */
  let clickT = 0, beats = [], lastBeat = null;
  const unitOf = () => UNITS.find(u => u[0] === unit)[1];

  const live = el('div', { class: 'si-live' }, el('span', { class: 'si-dot' }), el('b', { class: 'si-note' }, '–'), el('span', { class: 'si-time' }, '0:00'));
  const beat = el('span', { class: 'si-beat', 'aria-hidden': 'true' }, '');
  const recBtn = el('button', { type: 'button', class: 'chip primary si-rec' }, tr('Start singing'));
  const name = el('input', { type: 'text', class: 'nm-in', maxlength: 120, placeholder: tr('e.g. Conditor alme siderum'), 'aria-label': tr('Name of the chant') });
  const text = el('textarea', { class: 'nm-in si-text', rows: 3, placeholder: tr('Cónditor alme síderum, aetérna lux credéntium …'), 'aria-label': tr('The text') });
  const keep = el('input', { type: 'checkbox' });
  const listen = el('input', { type: 'checkbox' });
  const clickBox = el('input', { type: 'checkbox', checked: kget('click', 'on') === 'on' });
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const view = el('div', { class: 'si-view' });
  const info = el('div', { class: 'si-info' });
  const sylView = el('p', { class: 'hint si-syl' });
  const actions = el('div', { class: 'nm-go' });
  let send = false; try { send = localStorage.getItem('cantare-next:send') === 'yes'; } catch (e) { /* ignore */ }
  const sendBox = el('input', { type: 'checkbox', checked: send });

  /* ----- the options of measured singing ----- */
  const chip = (label, pressed, fn, title) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(!!pressed), title: title || '', onclick: fn }, label);
  const tempoIn = el('input', { type: 'number', class: 'nm-in si-tempo', min: 20, max: 160, step: 1, value: tempo, inputmode: 'numeric', 'aria-label': tr('Semibreves per minute') });
  const tempoHint = el('p', { class: 'hint si-fast' });
  const modeRow = el('div', { class: 'si-row si-modes' });
  const tempusRow = el('div', { class: 'si-row' });
  const unitRow = el('div', { class: 'si-row' });
  const buildOpts = () => {
    modeRow.replaceChildren(
      chip(tr('Plainchant'), !measured, () => setMode(false), tr('Plainchant: one breve to a note, no rhythm')),
      chip(tr('Measured'), measured, () => setMode(true), tr('Measured music: sing to a tactus; the rhythm is written down')));
    tempusRow.replaceChildren(el('span', {}, tr('Mensuration')),
      chip(tr('Imperfectum') + ' (C)', !perfect, () => { perfect = false; kput('tempus', 'C'); buildOpts(); refresh(); }, tr('Tempus imperfectum')),
      chip(tr('Perfectum') + ' (O)', perfect, () => { perfect = true; kput('tempus', 'O'); buildOpts(); refresh(); }, tr('Tempus perfectum')));
    unitRow.replaceChildren(el('span', {}, tr('Smallest note')),
      ...UNITS.map(([k, , n]) => chip(tr(n), unit === k, () => { unit = k; kput('unit', k); buildOpts(); refresh(); })));
    tempoHint.textContent = unit === 'Sm' && tempo > 80 ? tr('Semiminims come quickly at this tempo: a slower tempo gives a clearer reading.') : '';
  };
  tempoIn.addEventListener('change', () => { tempo = Math.max(20, Math.min(160, Math.round(+tempoIn.value) || 60)); tempoIn.value = tempo; kput('tempo', tempo); buildOpts(); });
  clickBox.addEventListener('change', () => kput('click', clickBox.checked ? 'on' : 'off'));
  const optsBox = el('div', { class: 'si-opts' },
    el('div', { class: 'si-row' }, el('span', {}, tr('Tempo')), tempoIn, el('span', {}, tr('semibreves per minute'))),
    tempoHint, tempusRow, unitRow,
    el('label', { class: 'nm-send' }, clickBox, el('span', {}, tr('Click: a count-in of two breves, then the tactus. Use headphones, or switch the click off and follow the flashing beat.'))),
    el('p', { class: 'hint' }, tr('Sing with the tactus. A note an eighth of a beat early or late is written on the beat, and nothing shorter than a semiminim is written: eight to a brevis at most.')));
  const head = el('h3', {});
  const intro = () => el('p', { class: 'hint' }, measured
    ? tr('Sing the melody to the tactus, on a vowel or with its words. The notes appear here when you stop.')
    : tr('Sing the chant on a vowel or with its words. The notes appear here when you stop.'));
  const setMode = m => {
    measured = m; kput('mode', m ? 'measured' : 'chant');
    optsBox.hidden = !measured; head.textContent = measured ? tr('Sing a measured melody') : tr('Sing a new chant');
    name.placeholder = measured ? tr('e.g. My cantus firmus') : tr('e.g. Conditor alme siderum');
    buildOpts();
    if (!raw.length) view.replaceChildren(intro()); else { analyse(); refresh(); }
  };

  /* ----- what was sung → the item ----- */
  const wordsOf = () => syllablesOfText(text.value);
  const analyse = () => {
    notes = []; res = null;
    if (!raw.length) return;
    if (measured && take) {
      res = readMeasured(raw, { P: take.P, origin: take.origin, lag: take.lag, unit: unitOf(), perfect, keep: keep.checked });
      notes = res ? res.ns : [];
    } else if (!measured) notes = toChant(raw, keep.checked).ns;
  };
  const item = () => {
    const words = wordsOf();
    if (measured && res) {
      const toks = underlayTokens(res.ns, words);
      const lyr = toks.length ? res.parts.filter(q => !q.rest).map(q => (q.first ? toks[q.i] : '.')).join(' ') : '';
      const it = { title: name.value.trim() || tr('My sung melody'), c: res.clef, t: perfect ? 'O' : 'C', n: res.n, sung: true, mine: true };
      if (res.bflat) it.b = 1;
      if (lyr) it.lyr = lyr;
      return it;
    }
    const { s, a, ns } = toChant(raw, keep.checked);
    const it = { title: name.value.trim() || tr('My sung chant'), c: 'c4', s, sung: true, mine: true };
    if (a.some(Boolean)) it.a = a;
    const lyr = underlay(ns, words);
    if (lyr) it.lyr = lyr;
    return it;
  };
  /* what the reading did, in a few plain lines */
  const explain = () => {
    const lines = [];
    const pit = measured ? res && res.pit : raw.length ? toChant(raw, keep.checked).pit : null;
    if (pit) {
      if (Math.abs(pit.cents) >= 15) lines.push(fmt(pit.cents < 0 ? tr('You sang about {c} cents flat; the notes are written as you meant them.') : tr('You sang about {c} cents sharp; the notes are written as you meant them.'), { c: Math.abs(pit.cents) }));
      if (Math.abs(pit.drift) >= 25) lines.push(fmt(pit.drift < 0 ? tr('Your voice sank by about {c} cents as you sang; it was followed.') : tr('Your voice rose by about {c} cents as you sang; it was followed.'), { c: Math.abs(pit.drift) }));
      if (!keep.checked && pit.k) lines.push(fmt(pit.k > 0 ? tr('The melody was moved up {n} semitones to lie on the white keys, where the modes are. Tick “Keep the pitch I sang” to leave it where you sang it.') : tr('The melody was moved down {n} semitones to lie on the white keys, where the modes are. Tick “Keep the pitch I sang” to leave it where you sang it.'), { n: Math.abs(pit.k) }));
    }
    if (measured && res && res.delay !== null && Math.abs(res.delay) >= .04) lines.push(fmt(res.delay > 0 ? tr('You came in about {ms} ms behind the click; this was allowed for.') : tr('You came in about {ms} ms ahead of the click; this was allowed for.'), { ms: Math.round(Math.abs(res.delay) * 1000 / 10) * 10 }));
    return lines;
  };
  const refresh = () => {
    const words = wordsOf();
    sylView.textContent = words.length ? words.map(w => w.join('-')).join(' ') : '';
    if (!raw.length) return;
    analyse();
    if (!notes.length) { view.replaceChildren(el('p', { class: 'hint warn' }, tr('No notes were heard. Sing a little louder or nearer the microphone.'))); info.replaceChildren(); actions.hidden = true; return; }
    view.innerHTML = draw(item());
    const nsyl = words.reduce((x, w) => x + w.length, 0);
    if (nsyl > notes.length) view.append(el('p', { class: 'hint warn' }, tr('More syllables than notes: the rest go with the last note.')));
    info.replaceChildren(...explain().map(l => el('p', { class: 'hint' }, l)));
    actions.hidden = false;
  };
  text.addEventListener('input', refresh); name.addEventListener('input', () => { if (notes.length) refresh(); });
  keep.addEventListener('change', refresh);

  /* ----- singing ----- */
  mic.onFrame = hit => { live.querySelector('.si-note').textContent = hit ? noteName(hit.midi) : '–'; live.classList.toggle('on', !!hit); };
  mic.onRaw = (now, m, q, rms, onset) => {
    if (!rec) return;
    /* a reading an octave or two off the note the tracker is following is that note's overtone */
    if (m !== null && mic.shown !== null && Math.abs(m - mic.shown) > 9) { const w = m + 12 * Math.round((mic.shown - m) / 12); if (Math.abs(w - mic.shown) < 1) m = w; }
    frames.push({ t: now, m, q, rms, onset });
  };

  /* the tactus: a count-in of two breves, then the beat goes on; the first beat after the count-in is the beginning of the music */
  const startClick = () => {
    const ctx = getCtx(), P = 60 / tempo, N = perfect ? 6 : 4, lag0 = (() => { const c = app.cal ? app.cal() : null; return mic.lag(c) + (c != null ? 0 : +kget('lag', 0)); })();
    let at = ctx.currentTime + .5, i = 0;
    beats = []; lastBeat = null;
    take = { P, origin: at + N * P, lag: lag0, N, perfect };
    const tick = () => {
      while (at < ctx.currentTime + .35) {
        const strong = perfect ? i % 3 === 0 : i % 2 === 0;
        if (clickBox.checked && app.click) app.click(at, strong);
        beats.push({ t: at, i, strong }); at += P; i++;
      }
      /* the flashing beat, as the singer hears it */
      const now = ctx.currentTime - (ctx.outputLatency || 0);
      let b = null; for (const x of beats) if (x.t <= now) b = x;
      if (b && b !== lastBeat) {
        lastBeat = b; beat.textContent = b.i < N ? String(b.i + 1) : '●';
        beat.classList.add('on'); beat.classList.toggle('strong', b.strong); setTimeout(() => beat.classList.remove('on'), 130);
      }
      beats = beats.filter(x => x.t > now - 1);
    };
    tick(); clickT = setInterval(tick, 30);
  };
  const stopClick = () => { clearInterval(clickT); clickT = 0; beat.textContent = ''; beat.classList.remove('on'); };

  const startRec = async () => {
    mic.opt.dipMs = measured ? 25 : 30;
    const r = await mic.start();
    if (r !== 'ok') { view.replaceChildren(el('p', { class: 'hint warn' }, r === 'blocked' ? tr('The microphone is blocked. Allow it for this page and try again.') : tr('This browser cannot open the microphone.'))); return; }
    frames = []; raw = []; notes = []; res = null; take = null; heard = ''; rec = true; t0 = performance.now();
    info.replaceChildren(); actions.hidden = true;
    recBtn.textContent = tr('Stop'); recBtn.classList.add('on');
    tempoIn.disabled = true;
    if (measured) startClick();
    timer = setInterval(() => { const s = Math.floor((performance.now() - t0) / 1000); live.querySelector('.si-time').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 250);
    if (listen.checked && SR) {
      try {
        sr = new SR(); sr.lang = 'it-IT'; sr.continuous = true; sr.interimResults = false;
        sr.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) heard += ' ' + e.results[i][0].transcript; };
        sr.start();
      } catch (e) { sr = null; }
    }
  };
  const stopRec = () => {
    rec = false; clearInterval(timer); stopClick(); mic.stop();
    recBtn.textContent = tr('Sing again'); recBtn.classList.remove('on');
    tempoIn.disabled = false;
    const finish = () => {
      if (heard.trim() && !text.value.trim()) text.value = heard.trim();
      window.__singFrames = frames; /* for checking the transcription */
      raw = transcribe(frames, { fast: measured });
      /* a measured take: everything before the first beat after the count-in is the count-in, not singing */
      if (measured && take) raw = raw.filter(n => (n.t0r ?? n.t0) > take.origin - take.lag - .3 * take.P);
      if (!raw.length) { view.replaceChildren(el('p', { class: 'hint warn' }, tr('No notes were heard. Sing a little louder or nearer the microphone.'))); return; }
      refresh();
      /* the delay the take showed (speakers, microphone) is kept for the next one, unless it was measured with the clap test */
      if (measured && res && res.delay !== null && !(app.cal && app.cal() != null)) {
        const cur = +kget('lag', 0); kput('lag', Math.max(-.1, Math.min(.3, cur + res.delay * .5)).toFixed(3));
      }
    };
    if (sr) { try { sr.onend = finish; sr.stop(); } catch (e) { finish(); } sr = null; setTimeout(() => { if (!raw.length && frames.length) finish(); }, 1500); }
    else finish();
  };
  recBtn.addEventListener('click', () => (rec ? stopRec() : startRec()));
  const close = () => { if (rec) stopRec(); stopClick(); mic.stop(); pop.hidden = true; pop.classList.remove('singin'); };

  actions.hidden = true;
  actions.append(
    el('button', { type: 'button', class: 'chip', onclick: () => play(item(), { tempo }) }, tr('Listen')),
    el('button', { type: 'button', class: 'chip primary', onclick: () => {
      if (!name.value.trim()) { name.focus(); name.classList.add('need'); return; }
      try { localStorage.setItem('cantare-next:send', sendBox.checked ? 'yes' : 'no'); } catch (e) { /* ignore */ }
      close(); save(item());
    } }, tr('Save')));

  const how = el('details', { class: 'si-how' }, el('summary', {}, tr('How your singing is read')),
    el('ul', {},
      el('li', {}, tr('Your tuning is allowed for, and followed if your voice sinks or rises: a melody sung a quarter of a tone flat is still the same melody.')),
      el('li', {}, tr('Each note is the most probable one for the whole melody: steps, thirds, fourths, fifths and the octave are likely; the tritone, sixths and sevenths are not. A G followed by a high C♯ is written as D.')),
      el('li', {}, tr('Notes outside the church modes (the white keys and B♭) are written only where you clearly sang them.')),
      el('li', {}, tr('A note that leaps an octave for a moment, as the microphone sometimes hears it, is brought back.')),
      el('li', {}, tr('Notes begin where the voice begins, and are set on the beat: a quick run keeps its semiminims, a note sung alone is drawn to the beat. A pause of less than half a beat is a breath, not a rest.'))));

  pop.classList.add('singin');
  pop.replaceChildren(
    el('div', { class: 'clefpop-head' }, head, el('button', { type: 'button', 'aria-label': tr('Close'), onclick: close }, '×')),
    el('div', { class: 'nm' },
      modeRow, optsBox,
      el('div', { class: 'si-bar' }, recBtn, beat, live),
      view, info,
      el('label', {}, tr('Name of the chant'), name),
      el('label', {}, tr('The text (in Latin, as you sang it; it is divided into syllables for you)'), text),
      sylView,
      el('label', { class: 'nm-send' }, keep, el('span', {}, tr('Keep the pitch I sang (otherwise the chant is moved to where the modes lie, on the white keys)'))),
      SR ? el('label', { class: 'nm-send' }, listen, el('span', {}, tr('Also listen for the words while I sing (experimental: the browser hears Latin as Italian; correct the text afterwards)'))) : '',
      el('label', { class: 'nm-send' }, sendBox, el('span', {}, tr('Propose this chant for the collection: Václav Hřebec, who looks after the library, will see it (the notes, the text and a link that opens the score) and may add it for everyone. Optional: if you leave this unticked, nothing is sent.'))),
      how,
      el('p', { class: 'hint' }, tr('Your chant is saved in this browser under Your melodies in the library; there you can correct it with Edit and save it as a PDF.')),
      actions));
  optsBox.hidden = !measured;
  head.textContent = measured ? tr('Sing a measured melody') : tr('Sing a new chant');
  name.placeholder = measured ? tr('e.g. My cantus firmus') : tr('e.g. Conditor alme siderum');
  buildOpts(); view.replaceChildren(intro());
  pop.hidden = false;
  /* closed any way (×, Escape, a click outside): the microphone is closed with it */
  const mo = new MutationObserver(() => { if (pop.hidden) { mo.disconnect(); rec = false; clearInterval(timer); stopClick(); try { sr && sr.stop(); } catch (e) { /* ignore */ } mic.stop(); pop.classList.remove('singin'); } });
  mo.observe(pop, { attributes: true, attributeFilter: ['hidden'] });
}

const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
const noteName = m => { const r = Math.round(m); return NAMES[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1); };
