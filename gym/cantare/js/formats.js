/* Every format in and out. Export: MusicXML (plain and compressed), MEI, MIDI, LilyPond, ABC, Humdrum **kern, GABC,
   Volpiano, CSV, note names, Cantare's own JSON (nothing lost), WAV. Import: all of these (WAV and other audio of one
   voice is transcribed), plus MuseScore through scorefile.js, and ZIP archives holding any of them.
   Everywhere a whole note is a semibrevis. */
import { readScoreFile, unzip, itemFrom } from './scorefile.js';
import { midiOf, alterationOf, fitClef, CLEFS, gridOf, breveStarts, slug } from './music.js';
import { gabcOf, transcribe, toChant } from './singin.js';

const SOFT = 'Cantare super librum';
const xml = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mod = (a, n) => ((a % n) + n) % n;
const LET = 'CDEFGAB';

/* ---------------------------------------------------------------- the piece, ready to be written out
   ticks: 48 to a quarter note, so a minim (written as a half note) is 96 and a brevis 384 */
const T = 96, WHOLE = 192;
const TYPES = [[1536, 'maxima'], [768, 'long'], [384, 'breve'], [192, 'whole'], [96, 'half'], [48, 'quarter'], [24, 'eighth'], [12, '16th'], [6, '32nd'], [3, '64th']];
function written(d) { /* [base ticks, name, dots, triplet] or null */
  for (const tri of [false, true]) {
    const x = tri ? d * 1.5 : d;
    for (const [v, n] of TYPES) for (let k = 0; k < 3; k++) if (Math.abs(x - v * (2 - 1 / 2 ** k)) < .5) return [v, n, k, tri];
  }
  return null;
}
function splitDur(d) {
  const out = []; let left = d;
  while (left > 2) {
    if (written(left)) { out.push(left); break; }
    const t = TYPES.find(([v]) => v <= left + .5); const v = t ? t[0] : left;
    out.push(v); left -= v;
  }
  return out;
}
/* the sounding piece: transposition applied, every note with its real pitch */
export function model(piece, shift = 0) {
  const voices = piece.voices.map((v, i) => ({
    name: v.name || (piece.voices.length > 1 ? 'Voice ' + (i + 1) : 'Cantus'), clef: v.clef,
    notes: v.notes.map(n => {
      const step = n.step + shift;
      const alter = n.rest ? 0 : alterationOf(n, piece.bflat);
      return { rest: !!n.rest, step, L: mod(step, 7), oct: Math.floor(step / 7), alter, acc: n.rest ? '' : n.acc || '', ficta: !!n.ficta,
        midi: n.rest ? null : midiOf(n, piece.bflat, shift), at: Math.round(n.t * T), dur: Math.round(n.len * T),
        tie: !!n.tie && !n.rest, text: n.text || '', hyphen: !!n.hyphen, bar: n.bar || '', v: n.v, col: !!n.col };
    }),
  }));
  voices.forEach(v => v.notes.forEach((n, k) => { n.tieNext = !n.rest && !!v.notes[k + 1]?.tie && !v.notes[k + 1].rest; }));
  const end = Math.max(1, ...voices.map(v => v.notes.length ? v.notes.at(-1).at + v.notes.at(-1).dur : 0));
  /* one bar to each brevis of the tactus */
  const grid = gridOf(piece);
  const cuts = [...new Set([0, ...breveStarts(grid, 0, end / T).map(t => Math.round(t * T)), ...grid.map(g => Math.round(g.t * T))])].filter(t => t >= 0 && t < end).sort((a, b) => a - b);
  const bars = cuts.map((a, i) => {
    let z = cuts[i + 1];
    if (z === undefined) { const g = [...grid].reverse().find(x => x.t * T <= a + 1) || grid[0]; z = a + Math.max(g.bar * T, end - a); }
    return { a, z };
  });
  return { title: piece.title, credit: piece.credit || '', note: piece.note || '', bflat: !!piece.bflat, kind: piece.kind, voices, bars, end };
}
/* each voice bar by bar, as written values; notes over a bar line are tied */
function barred(m, v) {
  let k = 0, wordOpen = false;
  const syl = new Map();
  v.notes.forEach(n => { if (n.text && !n.rest) { syl.set(n, [n.text, wordOpen ? (n.hyphen ? 'middle' : 'end') : (n.hyphen ? 'begin' : 'single')]); wordOpen = n.hyphen; } });
  return m.bars.map(({ a, z }) => {
    const out = []; let t = a;
    while (k < v.notes.length && v.notes[k].at + v.notes[k].dur <= a) k++;
    for (let j = k; j < v.notes.length && v.notes[j].at < z; j++) {
      const n = v.notes[j], s = Math.max(n.at, a), e = Math.min(n.at + n.dur, z);
      if (s > t) splitDur(s - t).forEach(d => out.push({ n: null, d, w: written(d) }));
      let u = s;
      for (const d of splitDur(e - s)) {
        const first = u === n.at;
        out.push({ n: n.rest ? null : n, d, w: written(d), tieStart: !n.rest && (u + d < n.at + n.dur || n.tieNext), tieStop: !n.rest && (!first || n.tie), syl: first ? syl.get(n) : null, first });
        u += d;
      }
      t = e;
    }
    if (t < z) splitDur(z - t).forEach(d => out.push({ n: null, d, w: written(d) }));
    return out;
  });
}
const XCLEF = { c1: ['C', 1], c2: ['C', 2], c3: ['C', 3], c4: ['C', 4], c5: ['C', 5], baritone: ['F', 3], bass: ['F', 4], f5: ['F', 5], g1: ['G', 1], treble: ['G', 2], treble8: ['G', 2, -1], gamma3: ['F', 3], gamma4: ['F', 4], gamma5: ['F', 5] };
const meterOf = b => { const halves = Math.round((b.z - b.a) / 96); return halves > 0 && halves * 96 === b.z - b.a ? [halves, 2] : [Math.round((b.z - b.a) / 24), 8]; };

/* ---------------------------------------------------------------- MusicXML */
export function toMusicXML(m) {
  const parts = m.voices.map((v, i) => {
    const xc = XCLEF[v.clef] || XCLEF.c4;
    let meter = '';
    return `<part id="P${i + 1}">` + barred(m, v).map((frags, j) => {
      const [b, bt] = meterOf(m.bars[j]), sig = b + '/' + bt;
      let head = '';
      if (!j) head = `<attributes><divisions>48</divisions><key><fifths>${m.bflat ? -1 : 0}</fifths></key><time><beats>${b}</beats><beat-type>${bt}</beat-type></time><clef><sign>${xc[0]}</sign><line>${xc[1]}</line>${xc[2] ? `<clef-octave-change>${xc[2]}</clef-octave-change>` : ''}</clef></attributes>`;
      else if (sig !== meter) head = `<attributes><time><beats>${b}</beats><beat-type>${bt}</beat-type></time></attributes>`;
      meter = sig;
      return `<measure number="${j + 1}">` + head + frags.map(f => {
        const n = f.n;
        let x = '<note>' + (n ? `<pitch><step>${LET[n.L]}</step>${n.alter ? `<alter>${n.alter}</alter>` : ''}<octave>${n.oct}</octave></pitch>` : '<rest/>') + `<duration>${f.d}</duration>`;
        if (f.tieStop) x += '<tie type="stop"/>';
        if (f.tieStart) x += '<tie type="start"/>';
        if (f.w) {
          x += `<type>${f.w[1]}</type>` + '<dot/>'.repeat(f.w[2]);
          if (n && n.acc && f.first) x += `<accidental>${n.acc === 'b' ? 'flat' : n.acc === '#' ? 'sharp' : 'natural'}</accidental>`;
          if (f.w[3]) x += '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>';
        }
        if (f.tieStart || f.tieStop) x += `<notations>${f.tieStop ? '<tied type="stop"/>' : ''}${f.tieStart ? '<tied type="start"/>' : ''}</notations>`;
        if (f.syl) x += `<lyric number="1"><syllabic>${f.syl[1]}</syllabic><text>${xml(f.syl[0])}</text></lyric>`;
        return x + '</note>';
      }).join('') + '</measure>';
    }).join('') + '</part>';
  });
  const list = m.voices.map((v, i) => `<score-part id="P${i + 1}"><part-name>${xml(v.name)}</part-name></score-part>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0"><work><work-title>${xml(m.title)}</work-title></work><identification>${m.credit ? `<rights>${xml(m.credit)}</rights>` : ''}<encoding><software>${SOFT}</software></encoding></identification><part-list>${list}</part-list>${parts.join('')}</score-partwise>`;
}

/* ---------------------------------------------------------------- MEI */
const MEIDUR = { maxima: 'maxima', long: 'long', breve: 'breve', whole: '1', half: '2', quarter: '4', eighth: '8', '16th': '16', '32nd': '32', '64th': '64' };
export function toMEI(m) {
  const all = m.voices.map(v => barred(m, v));
  let id = 0;
  const defs = m.voices.map((v, i) => { const c = XCLEF[v.clef] || XCLEF.c4; return `<staffDef n="${i + 1}" lines="5" clef.shape="${c[0]}" clef.line="${c[1]}"${c[2] ? ' clef.dis="8" clef.dis.place="below"' : ''}><label>${xml(v.name)}</label></staffDef>`; }).join('');
  const measures = m.bars.map((b, j) => `<measure n="${j + 1}">` + all.map((bars, i) => `<staff n="${i + 1}"><layer n="1">` + bars[j].map(f => {
    const n = f.n, w = f.w || [0, 'quarter', 0, false];
    let a = ` xml:id="n${++id}" dur="${MEIDUR[w[1]]}"` + (w[2] ? ` dots="${w[2]}"` : '');
    let el;
    if (!n) el = `<rest${a}/>`;
    else {
      const acc = n.alter < 0 ? 'f' : n.alter > 0 ? 's' : 'n';
      a += ` pname="${LET[n.L].toLowerCase()}" oct="${n.oct}"`;
      if (n.acc && f.first) a += ` accid="${n.acc === 'b' ? 'f' : n.acc === '#' ? 's' : 'n'}"`; else if (n.alter) a += ` accid.ges="${acc}"`;
      if (f.tieStart || f.tieStop) a += ` tie="${f.tieStart && f.tieStop ? 'm' : f.tieStart ? 'i' : 't'}"`;
      const syl = f.syl ? `<verse n="1"><syl${f.syl[1] === 'begin' || f.syl[1] === 'middle' ? ' con="d"' : ''}>${xml(f.syl[0])}</syl></verse>` : '';
      el = syl ? `<note${a}>${syl}</note>` : `<note${a}/>`;
    }
    return w[3] ? `<tuplet num="3" numbase="2">${el}</tuplet>` : el;
  }).join('') + '</layer></staff>').join('') + '</measure>').join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0">
<meiHead><fileDesc><titleStmt><title>${xml(m.title)}</title></titleStmt><pubStmt>${m.credit ? `<availability><useRestrict>${xml(m.credit)}</useRestrict></availability>` : ''}</pubStmt></fileDesc></meiHead>
<music><body><mdiv><score><scoreDef meter.count="${meterOf(m.bars[0])[0]}" meter.unit="${meterOf(m.bars[0])[1]}" keysig="${m.bflat ? '1f' : '0'}"><staffGrp symbol="bracket">${defs}</staffGrp></scoreDef><section>
${measures}
</section></score></mdiv></body></music></mei>`;
}

/* ---------------------------------------------------------------- notes with ties joined (for sound) */
function joined(v) {
  const out = [];
  v.notes.forEach(n => {
    if (n.rest) return;
    const p = out.at(-1);
    if (n.tie && p && p.midi === n.midi && Math.abs(p.at + p.dur - n.at) < 2) { p.dur += n.dur; return; }
    out.push({ midi: n.midi, at: n.at, dur: n.dur, text: n.text, hyphen: n.hyphen });
  });
  return out;
}

/* ---------------------------------------------------------------- MIDI (format 1, one track a voice) */
export function toMIDI(m, tempo = 60) {
  const enc = new TextEncoder();
  const vlq = v => { const b = [v & 127]; while ((v >>= 7)) b.unshift((v & 127) | 128); return b; };
  const meta = (type, bytes) => [255, type, ...vlq(bytes.length), ...bytes];
  const track = evs => {
    let t = 0; const out = [];
    evs.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(([at, , bytes]) => { out.push(...vlq(at - t), ...bytes); t = at; });
    out.push(0, 255, 47, 0);
    const n = out.length;
    return [77, 84, 114, 107, n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255, ...out];
  };
  const us = Math.round(60e6 / (tempo * 4)); /* tempo counts semibreves; MIDI counts quarters */
  const tracks = [track([[0, 0, meta(3, [...enc.encode(m.title)])], [0, 0, meta(2, [...enc.encode(m.credit)])], [0, 0, meta(81, [us >> 16 & 255, us >> 8 & 255, us & 255])]])];
  m.voices.forEach((v, i) => {
    const ch = i % 15 >= 9 ? i % 15 + 1 : i % 15; /* never the drum channel */
    const evs = [[0, 0, meta(3, [...enc.encode(v.name)])], [0, 0, [192 | ch, 19]]];
    joined(v).forEach(n => {
      if (n.text) evs.push([n.at, 1, meta(5, [...enc.encode(n.text + (n.hyphen ? '' : ' '))])]);
      evs.push([n.at, 2, [144 | ch, n.midi, 80]], [n.at + n.dur, 0, [128 | ch, n.midi, 0]]);
    });
    tracks.push(track(evs));
  });
  return new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 1, 0, tracks.length, 0, 48, ...tracks.flat()]);
}

/* ---------------------------------------------------------------- LilyPond */
const LYDUR = { maxima: '\\maxima', long: '\\longa', breve: '\\breve', whole: '1', half: '2', quarter: '4', eighth: '8', '16th': '16', '32nd': '32', '64th': '64' };
const LYCLEF = { c1: 'soprano', c2: 'mezzosoprano', c3: 'alto', c4: 'tenor', c5: 'baritone', baritone: 'varbaritone', bass: 'bass', f5: 'subbass', g1: 'french', treble: 'treble', treble8: 'treble_8', gamma3: 'varbaritone', gamma4: 'bass', gamma5: 'subbass' };
export function toLilyPond(m) {
  const q = s => '"' + String(s).replace(/\\/g, '').replace(/"/g, '\\"') + '"';
  const staves = m.voices.map(v => {
    const words = [];
    let meter = '';
    const music = barred(m, v).map((frags, j) => {
      const mt = meterOf(m.bars[j]).join('/');
      const sig = mt !== meter ? `\\time ${mt} ` : ''; meter = mt;
      return sig + frags.map(f => {
        const n = f.n, w = f.w || [0, 'quarter', 0];
        let p = 'r';
        if (n) {
          p = LET[n.L].toLowerCase() + (n.alter > 0 ? 'is' : n.alter < 0 ? (n.L === 2 || n.L === 5 ? 's' : 'es') : '');
          p += n.oct >= 3 ? "'".repeat(n.oct - 3) : ','.repeat(3 - n.oct);
          if (f.first && !n.tie) words.push(f.syl ? q(f.syl[0]) + (f.syl[1] === 'begin' || f.syl[1] === 'middle' ? ' --' : '') : '_');
        }
        const s = p + LYDUR[w[1]] + '.'.repeat(w[2]) + (f.tieStart ? '~' : '');
        return w[3] ? `\\tuplet 3/2 { ${s} }` : s;
      }).join(' ') + ' |';
    }).join('\n      ');
    const texted = v.notes.some(n => n.text);
    return `    \\new Staff \\with { instrumentName = ${q(v.name)} } <<
      \\new Voice = ${q(v.name)} { \\clef "${LYCLEF[v.clef] || 'tenor'}" ${m.bflat ? '\\key f \\major' : ''}
      ${music} }
${texted ? `      \\new Lyrics \\lyricsto ${q(v.name)} { ${words.join(' ')} }\n` : ''}    >>`;
  });
  return `\\version "2.24.0"
\\header { title = ${q(m.title)} ${m.credit ? `copyright = ${q(m.credit)}` : ''} tagline = ##f }
\\score {
  \\new ChoirStaff <<
${staves.join('\n')}
  >>
  \\layout { }
  \\midi { }
}
`;
}

/* ---------------------------------------------------------------- ABC */
export function toABC(m) {
  const head = `X:1\nT:${m.title}\n${m.credit ? 'Z:' + m.credit.replace(/\n/g, ' ') + '\n' : ''}M:${meterOf(m.bars[0]).join('/')}\nL:1/4\n` +
    m.voices.map((v, i) => `V:${i + 1} clef=${['c4', 'c5'].includes(v.clef) ? 'tenor' : /^c[123]$/.test(v.clef) ? 'alto' + v.clef[1] : /bass|f5|gamma|baritone/.test(v.clef) ? 'bass' : v.clef === 'treble8' ? 'treble-8' : 'treble'} name="${v.name}"`).join('\n') +
    `\nK:${m.bflat ? 'F' : 'C'}\n`;
  const len = d => { let a = d, b = 48; const g = (x, y) => y ? g(y, x % y) : x; const k = g(a, b); a /= k; b /= k; return (a === 1 ? '' : a) + (b === 1 ? '' : '/' + b); };
  return head + m.voices.map((v, i) => {
    const words = [];
    const bars = barred(m, v).map(frags => {
      const state = {};
      return frags.map(f => {
        const n = f.n;
        /* a coloured note: written at its full value inside a triplet of one */
        const tri = f.w && f.w[3], pre = tri ? '(3:2:1' : '', d = tri ? Math.round(f.d * 1.5) : f.d;
        if (!n) return pre + 'z' + len(d);
        const key = n.step, now = state[key] ?? (m.bflat && n.L === 6 ? -1 : 0);
        let acc = '';
        if (n.alter !== now) { acc = n.alter < 0 ? '_' : n.alter > 0 ? '^' : '='; state[key] = n.alter; }
        let p = LET[n.L];
        p = n.oct >= 5 ? p.toLowerCase() + "'".repeat(n.oct - 5) : p + ','.repeat(Math.max(0, 4 - n.oct));
        if (!f.tieStop) words.push(f.syl ? f.syl[0].replace(/ /g, '~').replace(/-/g, '\\-') + (f.syl[1] === 'begin' || f.syl[1] === 'middle' ? '-' : ' ') : '* ');
        return pre + acc + p + len(d) + (f.tieStart ? '-' : '');
      }).join(' ');
    });
    return `V:${i + 1}\n${bars.join(' |\n')} |]\n` + (v.notes.some(n => n.text) ? 'w: ' + words.join('') + '\n' : '');
  }).join('');
}

/* ---------------------------------------------------------------- Humdrum **kern (lowest voice leftmost) */
const KCLEF = { c1: 'C1', c2: 'C2', c3: 'C3', c4: 'C4', c5: 'C5', baritone: 'F3', bass: 'F4', f5: 'F5', g1: 'G1', treble: 'G2', treble8: 'Gv2', gamma3: 'F3', gamma4: 'F4', gamma5: 'F5' };
function recip(d) {
  const w = written(d) || [d, '', 0, false];
  const base = w[0] * (w[3] ? 2 / 3 : 1);
  let r;
  if (base === 384) r = '0'; else if (base === 768) r = '00'; else if (base === 1536) r = '000';
  else if (Number.isInteger(WHOLE / base)) r = String(WHOLE / base);
  else { const g = (x, y) => y ? g(y, x % y) : x; const k = g(WHOLE, Math.round(base)); r = WHOLE / k + '%' + Math.round(base) / k; }
  return r + '.'.repeat(w[2]);
}
export function toKern(m) {
  const vs = [...m.voices].reverse();
  const texted = vs.map(v => v.notes.some(n => n.text));
  const row = f => vs.flatMap((v, i) => { const [a, b] = f(v, i); return texted[i] ? [a, b] : [a]; }).join('\t');
  const lines = [`!!!OTL: ${m.title}`, ...(m.credit ? [`!!!YEC: ${m.credit.replace(/\n/g, ' ')}`] : []),
    row(() => ['**kern', '**text']), row(v => ['*I"' + v.name, '*']), row(v => ['*clef' + (KCLEF[v.clef] || 'C4'), '*']), row(() => ['*k[' + (m.bflat ? 'b-' : '') + ']', '*'])];
  const all = vs.map(v => barred(m, v));
  m.bars.forEach((b, j) => {
    lines.push(row(() => ['=' + (j + 1), '=' + (j + 1)]));
    const at = all.map(bars => { const map = new Map(); let t = b.a; bars[j].forEach(f => { map.set(t, f); t += f.d; }); return map; });
    [...new Set(at.flatMap(x => [...x.keys()]))].sort((x, y) => x - y).forEach(t => {
      lines.push(row((v, i) => {
        const f = at[i].get(t);
        if (!f) return ['.', '.'];
        const n = f.n;
        if (!n) return [recip(f.d) + 'r', '.'];
        const p = n.oct >= 4 ? LET[n.L].toLowerCase().repeat(n.oct - 3) : LET[n.L].repeat(4 - n.oct);
        const acc = n.alter < 0 ? '-' : n.alter > 0 ? '#' : n.acc ? 'n' : '';
        const tie = f.tieStart && f.tieStop ? '_' : f.tieStart ? '[' : '';
        const syl = f.syl ? (f.syl[1] === 'middle' || f.syl[1] === 'end' ? '-' : '') + f.syl[0] + (f.syl[1] === 'begin' || f.syl[1] === 'middle' ? '-' : '') : '.';
        return [(tie === '[' ? '[' : '') + recip(f.d) + p + acc + (tie === '_' ? '_' : f.tieStop && !f.tieStart ? ']' : ''), syl];
      }));
    });
  });
  lines.push(row(() => ['==', '==']), row(() => ['*-', '*-']));
  return lines.join('\n') + '\n';
}

/* ---------------------------------------------------------------- chant formats (one voice) */
export function toGABC(m, piece) {
  const v = m.voices[0];
  const steps = v.notes.filter(n => !n.rest).map(n => n.step);
  const clef = fitClef(steps, 4, v.clef === 'c5' ? 'c4' : v.clef, ['c1', 'c2', 'c3', 'c4', 'baritone', 'bass']);
  const MARK = { ',': '(,)', ';': '(;)', ':': '(:)', '::': '(::)' };
  const notes = v.notes.filter(n => !n.rest).map(n => ({ step: n.step, acc: n.acc || (n.alter < 0 ? 'b' : n.alter > 0 ? '#' : ''), text: n.text, hyphen: n.hyphen, bar: n.bar }));
  /* the division lines of the chant book cut the melody into stretches */
  const stretches = [[]];
  notes.forEach(n => { stretches.at(-1).push(n); if (MARK[n.bar]) stretches.push([]); });
  const head = gabcOf(m.title, clef, []).split('\n%%\n')[0];
  const clefTok = gabcOf('', clef, []).split('%%\n')[1].match(/^\([cf]\d\)/)[0];
  const body = stretches.filter(s => s.length).map(s => {
    const out = gabcOf('', clef, s).split('%%\n')[1].replace(/^\([cf]\d\)\s*/, '').replace(/\s*\(::\)\n$/, '');
    return out.trim() + (MARK[s.at(-1).bar] ? ' ' + MARK[s.at(-1).bar] : '');
  }).join(' ');
  return `${head}\n${m.credit ? '%' + m.credit.replace(/\n/g, ' ') + '\n' : ''}%%\n${clefTok} ${body}${/\(::\)$/.test(body) ? '' : ' (::)'}\n`;
}
/* Volpiano: c′ is c, one letter a step (no i: j is b′) */
const VOLP = '9abcdefghjklmnopqrs'; /* from g (step 25) */
export function toVolpiano(m) {
  let out = '1---', started = false;
  /* Volpiano holds f to b″: a lower or higher melody is moved by whole octaves into it */
  const st = m.voices[0].notes.filter(n => !n.rest).map(n => n.step);
  let up = 0; while (Math.min(...st) + up < 24) up += 7; while (Math.max(...st) + up > 43 && Math.min(...st) + up - 7 >= 24) up -= 7;
  m.voices[0].notes.forEach(n => {
    if (n.rest) return;
    if (n.text && started) out += out.endsWith('-') ? '' : (m.voices[0].notes[m.voices[0].notes.indexOf(n) - 1]?.hyphen ? '--' : '---');
    const at = n.step + up, ch = at === 24 ? '8' : VOLP[at - 25];
    if (ch) out += (n.alter < 0 && n.L === 6 ? (Math.floor(at / 7) === 4 ? 'i' : 'y') : '') + ch;
    started = true;
  });
  return out + '---4\n';
}

/* ---------------------------------------------------------------- tables and plain note names */
export function toCSV(m) {
  const q = s => /[",\n]/.test(s) ? '"' + String(s).replace(/"/g, '""') + '"' : s;
  const rows = [['voice', 'name', 'start_minims', 'length_minims', 'value', 'pitch', 'midi', 'tied', 'syllable']];
  m.voices.forEach((v, i) => v.notes.forEach(n => rows.push([i + 1, v.name, n.at / T, n.dur / T, n.v + (n.col ? ' coloured' : ''), n.rest ? 'rest' : LET[n.L] + (n.alter < 0 ? 'b' : n.alter > 0 ? '#' : '') + n.oct, n.rest ? '' : n.midi, n.tie ? 'yes' : '', n.text + (n.hyphen ? '-' : '')])));
  return rows.map(r => r.map(x => q(String(x))).join(',')).join('\n') + '\n';
}
export function toNoteNames(m) {
  return `# ${m.title}\n` + (m.credit ? '# ' + m.credit.replace(/\n/g, ' ') + '\n' : '') +
    m.voices.map(v => `${v.name}: ` + v.notes.filter(n => !n.rest && !n.tie).map(n => LET[n.L] + (n.alter < 0 ? 'b' : n.alter > 0 ? '#' : '') + n.oct).join(' ')).join('\n') + '\n';
}

/* ---------------------------------------------------------------- Cantare's own JSON: nothing is lost */
const tok = (n, shift) => n.rest ? 'r' + n.v + (n.dot ? '.' : '') : (n.step + shift) + (n.ficta && n.acc ? '^' : '') + (n.acc || '') + n.v + (n.col ? 'k' : '') + (n.dot ? '.' : '') + (n.tie ? '~' : '');
export function cantareItem(p, shift = 0) {
  const it = { title: p.title };
  if (p.note) it.desc = p.note;
  if (p.credit) it.cr = p.credit;
  const d = [], vm = {};
  p.voices[0].notes.forEach((n, i) => { if (n.bar) d.push([i, n.bar]); if (n.vm) vm[i] = n.vm; });
  if (d.length) it.d = d;
  if (Object.keys(vm).length) it.vm = vm;
  const plain = p.kind === 'chant' && p.voices.length === 1 && p.voices[0].notes.every((n, i, a) => !n.rest && !n.dot && !n.tie && n.v === (i === a.length - 1 ? 'L' : 'B'));
  if (plain) {
    const ns = p.voices[0].notes;
    Object.assign(it, { c: p.voices[0].clef, s: ns.map(n => n.step + shift), lyr: p.voices[0].lyrics || undefined });
    if (ns.some(n => n.acc)) it.a = ns.map(n => n.acc || '');
    if (p.bflat) it.b = true;
    if (p.lines && p.lines !== 4) it.ln = p.lines;
    return it;
  }
  Object.assign(it, { t: p.tempus, b: p.bflat || undefined, cut: p.cut || undefined, tern: p.ternary || undefined, up: p.beatOff || undefined, abs: p.abs || undefined, noficta: true,
    ms: p.grid ? p.grid.map(g => [g.t, g.bar, g.parts]) : undefined });
  const voice = v => ({ c: v.clef, nm: v.name, n: v.notes.map(n => tok(n, shift)).join(' '), lyr: v.lyrics || undefined, ms: v.signs ? v.signs.map(s => [s.t, s.s]) : undefined });
  if (p.voices.length > 1) it.poly = p.voices.map(voice);
  else { const v = voice(p.voices[0]); Object.assign(it, { c: v.c, n: v.n, lyr: v.lyr }); if (p.kind === 'fractus') it.fr = true; if (p.lines && p.lines !== 5) it.ln = p.lines; }
  return it;
}
export const toCantareJSON = items => JSON.stringify({ format: 'cantare', version: 1, pieces: items }, null, 1);

/* ---------------------------------------------------------------- WAV: the voices that are switched on, in a plain organ tone */
export function toWAV(m, { tempo = 60, a4 = 440, state = [] } = {}) {
  const rate = 32000, sec = 60 / tempo / 2 / T; /* seconds a tick */
  const total = Math.ceil((m.end * sec + .6) * rate);
  if (total > rate * 60 * 20) throw new Error('too long');
  const mix = new Float32Array(total);
  m.voices.forEach((v, i) => {
    if (state[i] === 'mute' || state[i] === 'hide') return;
    joined(v).forEach(n => {
      const f = a4 * 2 ** ((n.midi - 69) / 12), s = Math.round(n.at * sec * rate), len = Math.round(n.dur * sec * rate), rel = Math.round(.08 * rate), atk = .03 * rate;
      const w = 2 * Math.PI * f / rate;
      for (let k = 0; k < len + rel && s + k < total; k++) {
        const env = Math.min(1, k / atk) * (k > len ? 1 - (k - len) / rel : 1);
        mix[s + k] += env * (Math.sin(w * k) + .35 * Math.sin(2 * w * k) + .18 * Math.sin(3 * w * k) + .08 * Math.sin(4 * w * k));
      }
    });
  });
  let peak = 0; for (let i = 0; i < total; i++) peak = Math.max(peak, Math.abs(mix[i]));
  const g = peak ? .85 / peak : 0;
  const out = new DataView(new ArrayBuffer(44 + total * 2));
  const str = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); out.setUint32(4, 36 + total * 2, true); str(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, rate, true); out.setUint32(28, rate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); str(36, 'data'); out.setUint32(40, total * 2, true);
  for (let i = 0; i < total; i++) out.setInt16(44 + i * 2, mix[i] * g * 32767, true);
  return new Uint8Array(out.buffer);
}

/* ---------------------------------------------------------------- ZIP (stored, no compression) */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
export function zip(files) {
  const enc = new TextEncoder(), parts = [], central = [];
  let off = 0;
  for (const [name, data] of files) {
    const body = typeof data === 'string' ? enc.encode(data) : data, nm = enc.encode(name);
    let c = ~0; for (let i = 0; i < body.length; i++) c = CRC[(c ^ body[i]) & 255] ^ (c >>> 8); c = ~c >>> 0;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 33, true); h.setUint32(14, c, true); h.setUint32(18, body.length, true); h.setUint32(22, body.length, true); h.setUint16(26, nm.length, true);
    const d = new DataView(new ArrayBuffer(46));
    d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x800, true); d.setUint16(14, 33, true); d.setUint32(16, c, true); d.setUint32(20, body.length, true); d.setUint32(24, body.length, true); d.setUint16(28, nm.length, true); d.setUint32(42, off, true);
    parts.push(new Uint8Array(h.buffer), nm, body); central.push(new Uint8Array(d.buffer), nm);
    off += 30 + nm.length + body.length;
  }
  const size = central.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
  const all = [...parts, ...central, new Uint8Array(e.buffer)];
  const out = new Uint8Array(off + size + 22);
  let p = 0; for (const a of all) { out.set(a, p); p += a.length; }
  return out;
}
export const toMXL = m => zip([['mimetype', 'application/vnd.recordare.musicxml'], ['META-INF/container.xml', '<?xml version="1.0" encoding="UTF-8"?><container><rootfiles><rootfile full-path="score.musicxml" media-type="application/vnd.recordare.musicxml+xml"/></rootfiles></container>'], ['score.musicxml', toMusicXML(m)]]);

/* ================================================================ reading */
const STEPS_SEMI = [0, 2, 4, 5, 7, 9, 11];
const ev = (at, len, letter, alter, octave) => ({ at, len, midi: 12 * (octave + 1) + STEPS_SEMI[LET.indexOf(letter)] + alter, letter, alter, octave });
const gap = (at, len) => ({ at, len, midi: null });

/* ---------------------------------------------------------------- MEI */
const MDUR = { maxima: 32, long: 16, longa: 16, breve: 8, brevis: 8, 1: 4, semibrevis: 4, 2: 2, minima: 2, 4: 1, semiminima: 1, 8: .5, fusa: .5, 16: .25, semifusa: .25, 32: .125, 64: .0625 };
function fromMEI(text, fileName) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('xml');
  const all = (n, tag) => [...n.getElementsByTagName(tag)];
  const title = all(doc, 'title')[0]?.textContent.trim() || fileName;
  const names = {};
  all(doc, 'staffDef').forEach(s => { names[s.getAttribute('n')] ||= (all(s, 'label')[0]?.textContent || s.getAttribute('label') || '').trim(); });
  const sig = [...all(doc, 'scoreDef'), ...all(doc, 'staffDef'), ...all(doc, 'keySig')].map(x => x.getAttribute('keysig') || x.getAttribute('key.sig') || x.getAttribute('sig')).find(Boolean) || '0';
  const bflat = sig === '1f';
  const body = all(doc, 'body')[0] || doc.documentElement;
  const lanes = new Map(), ids = new Map(), time = new Map();
  let start = 0;
  const layer = (key, node) => {
    if (!lanes.has(key)) lanes.set(key, []);
    const lane = lanes.get(key);
    let t = Math.max(start, time.get(key) || 0);
    const walk = (x, ratio) => [...x.children].forEach(c => {
      const tag = c.localName;
      if (tag === 'tuplet') return walk(c, ratio * (+c.getAttribute('numbase') || 2) / (+c.getAttribute('num') || 3));
      if (['note', 'rest', 'chord', 'space', 'mRest', 'mSpace'].includes(tag)) {
        if (c.getAttribute('grace')) return;
        const holder = tag === 'chord' ? c : null;
        const note = holder ? all(c, 'note')[0] : c;
        let d = MDUR[(holder || c).getAttribute('dur')] ?? MDUR[note?.getAttribute('dur')] ?? (tag.startsWith('m') ? 8 : 1);
        let add = d; for (let k = 0; k < +((holder || c).getAttribute('dots') || 0); k++) { add /= 2; d += add; }
        d *= ratio * ((+c.getAttribute('numbase') || 1) / (+c.getAttribute('num') || 1));
        if ((tag === 'note' || tag === 'chord') && note?.getAttribute('pname')) {
          const a = note.getAttribute('accid') || note.getAttribute('accid.ges') || all(note, 'accid')[0]?.getAttribute('accid') || all(note, 'accid')[0]?.getAttribute('accid.ges');
          const letter = note.getAttribute('pname').toUpperCase();
          const alter = a ? ({ f: -1, s: 1, ff: -2, x: 2, ss: 2, n: 0 }[a] ?? 0) : (bflat && letter === 'B' ? -1 : 0);
          const e = ev(t, d, letter, alter, +note.getAttribute('oct'));
          if (/[mt]/.test(note.getAttribute('tie') || '')) e.tieIn = true;
          const s = all(note, 'syl')[0] || (holder && all(holder, 'syl')[0]);
          if (s) { e.syl = s.textContent.trim(); e.hyph = s.getAttribute('con') === 'd' || /^[im]$/.test(s.getAttribute('wordpos') || ''); }
          lane.push(e); ids.set(note.getAttribute('xml:id'), e);
        } else lane.push(gap(t, d));
        t += d; return;
      }
      walk(c, ratio);
    });
    walk(node, 1);
    time.set(key, t);
  };
  const measures = all(body, 'measure');
  const doStaff = st => { const ls = all(st, 'layer'); (ls.length ? ls : [st]).forEach((l, i) => layer((st.getAttribute('n') || '1') + '/' + (l.getAttribute('n') || i + 1), l)); };
  if (measures.length) measures.forEach(m => { all(m, 'staff').forEach(doStaff); start = Math.max(start, ...time.values()); });
  else all(body, 'staff').forEach(doStaff);
  all(doc, 'tie').forEach(t => { const e = ids.get((t.getAttribute('endid') || '').slice(1)); if (e) e.tieIn = true; });
  const keys = [...lanes.keys()].sort((a, b) => parseFloat(a) - parseFloat(b));
  return itemFrom(title, keys.map(k => ({ name: names[k.split('/')[0]] || '', evs: lanes.get(k) })), bflat);
}

/* ---------------------------------------------------------------- ABC */
const MAJOR = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'C#': 7, F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7 };
const MODE = { maj: 0, ion: 0, '': 0, m: -3, min: -3, aeo: -3, mix: -1, dor: -2, phr: -4, lyd: 1, loc: -5 };
function keyMap(k) {
  const m = /^\s*([A-G])([#b]?)\s*([A-Za-z]*)/.exec(k || '');
  if (!m) return {};
  let tonic = m[1] + m[2];
  const word = m[3].toLowerCase(), mode = word === 'm' || word.startsWith('min') ? 'm' : word.slice(0, 3);
  const base = { C: 0, D: 2, E: 4, F: -1, G: 1, A: 3, B: 5 }[m[1]] + (m[2] === '#' ? 7 : m[2] === 'b' ? -7 : 0);
  const n = tonic in MAJOR && !(mode in MODE) ? MAJOR[tonic] : base + (MODE[mode] ?? 0);
  const out = {};
  if (n > 0) 'FCGDAEB'.slice(0, n).split('').forEach(l => { out[l] = 1; });
  if (n < 0) 'BEADGCF'.slice(0, -n).split('').forEach(l => { out[l] = -1; });
  return out;
}
function oneABC(text, fileName) {
  let title = '', L = null, meter = 1, key = {}, inBody = false, cur = '1';
  const voices = new Map();
  const get = id => { if (!voices.has(id)) voices.set(id, { name: '', t: 0, evs: [], acc: {}, tup: 0, ratio: 1, broken: 1, tie: null, notes: [], wi: 0 }); return voices.get(id); };
  const lines = text.split(/\r?\n/);
  for (let line of lines) {
    if (/^w:/.test(line)) {
      const v = get(cur);
      line.slice(2).replace(/\\-/g, '\u0001').match(/[^\s\-_*|]+-?|[-_*|]/g)?.forEach(w => {
        if (w === '|') return;
        const e = v.notes[v.wi];
        if (w === '-') return;
        v.wi++;
        if (!e || w === '*' || w === '_') return;
        e.hyph = w.endsWith('-'); e.syl = w.replace(/-$/, '').replace(/\u0001/g, '-').replace(/~/g, ' ');
      });
      continue;
    }
    line = line.replace(/(^|[^\\])%.*$/, '$1');
    const field = /^([A-Za-z]):\s*(.*)$/.exec(line);
    if (field) {
      const [, f, val] = field;
      if (f === 'T' && !title) title = val.trim();
      else if (f === 'L') { const [a, b] = val.split('/').map(Number); L = a / b * 4; }
      else if (f === 'M') { const [a, b] = val.split('/').map(Number); meter = b ? a / b : 1; }
      else if (f === 'K') { key = keyMap(val); inBody = true; }
      else if (f === 'V') { const id = val.split(/\s+/)[0]; const v = get(id); const nm = /(?:name|nm)="([^"]*)"/.exec(val); if (nm) v.name = nm[1]; if (inBody) cur = id; }
      continue;
    }
    if (!inBody) continue;
    const unit = L ?? (meter < .75 ? .25 : .5);
    const re = /\[V:\s*([^\]\s]+)[^\]]*\]|\[K:([^\]]*)\]|\[L:(\d+)\/(\d+)\]|\[[A-Za-z]:[^\]]*\]|"[^"]*"|![^!]*!|\+[^+]*\+|\{[^}]*\}|\((\d(?::\d*){0,2})|(\|[\]|:]?|:\||::|\[\|)|(\[[^\]|]*\]|(?:\^{1,2}|_{1,2}|=)?[A-Ga-g][,']*|[zxZ])(\d*)(\/*)(\d*)|([<>]+)|(-)/g;
    let m;
    while ((m = re.exec(line))) {
      const [, vid, kk, la, lb, tup, bar, note, num, slash, den, broken, tie] = m;
      if (vid) { cur = vid; continue; }
      if (kk !== undefined) { key = keyMap(kk); continue; }
      if (la) { L = la / lb * 4; continue; }
      const v = get(cur);
      if (tup) { const [n, q, count] = tup.split(':').map(Number); v.tup = count || n; v.ratio = (q || { 2: 3, 3: 2, 4: 3, 6: 2 }[n] || 2) / n; continue; }
      if (bar) { v.acc = {}; continue; }
      if (broken) {
        const last = v.evs.at(-1);
        if (last) { const k = broken.length, longer = 2 - 1 / 2 ** k, shorter = 1 / 2 ** k, f = broken[0] === '>' ? longer : shorter; v.t += last.len * (f - 1); last.len *= f; v.broken = broken[0] === '>' ? shorter : longer; }
        continue;
      }
      if (tie) { v.tie = v.evs.at(-1) || null; continue; }
      if (!note) continue;
      let mult = (num ? +num : 1);
      if (slash) mult /= den ? +den * 2 ** (slash.length - 1) : 2 ** slash.length;
      let d = (L ?? unit) * mult * v.broken; v.broken = 1;
      if (note === 'Z') d = meter * 4 * (num ? +num : 1);
      if (v.tup > 0) { d *= v.ratio; v.tup--; }
      const first = note.startsWith('[') ? note.slice(1).match(/(?:\^{1,2}|_{1,2}|=)?[A-Ga-g][,']*/)?.[0] : note;
      const p = first && /^(\^{1,2}|_{1,2}|=)?([A-Ga-g])([,']*)$/.exec(first);
      if (!p) { v.evs.push(gap(v.t, d)); v.t += d; continue; }
      const letter = p[2].toUpperCase();
      const oct = (p[2] === letter ? 4 : 5) + [...p[3]].reduce((a, c) => a + (c === "'" ? 1 : -1), 0);
      const k2 = letter + oct;
      if (p[1]) v.acc[k2] = p[1] === '=' ? 0 : p[1][0] === '^' ? p[1].length : -p[1].length;
      const e = ev(v.t, d, letter, v.acc[k2] ?? key[letter] ?? 0, oct);
      if (v.tie && v.tie.letter === letter && v.tie.octave === oct) { e.tieIn = true; e.alter = v.tie.alter; e.midi = v.tie.midi; }
      v.tie = null;
      v.evs.push(e); if (!e.tieIn) v.notes.push(e); v.t += d;
    }
  }
  return itemFrom(title || fileName, [...voices.values()].map(v => ({ name: v.name, evs: v.evs })), key.B === -1 && Object.keys(key).length === 1);
}
const fromABC = (text, fileName) => text.split(/\n(?=X:)/).filter(t => /^K:/m.test(t)).map(t => oneABC(t, fileName));

/* ---------------------------------------------------------------- Humdrum **kern */
function fromKern(text, fileName) {
  let title = '';
  let spines = null; /* each column: { type, voice, main } */
  const voices = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    if (line.startsWith('!!')) { const m = /^!!!OTL[^:]*:\s*(.*)$/.exec(line); if (m && !title) title = m[1]; continue; }
    const f = line.split('\t');
    if (!spines) {
      if (!f[0].startsWith('**')) continue;
      let last = null;
      spines = f.map(x => { if (x === '**kern') { last = { name: '', t: 0, evs: [] }; voices.push(last); return { type: 'kern', voice: last, main: true }; } return { type: x === '**text' || x === '**silbe' ? 'text' : 'other', voice: last, main: true }; });
      continue;
    }
    if (f[0].startsWith('*')) {
      f.forEach((x, i) => { const s = spines[i]; if (!s || s.type !== 'kern') return; if (x.startsWith('*I"')) s.voice.name = x.slice(3); });
      if (f.some(x => x === '*^' || x === '*v' || x === '*-' || x === '*+')) {
        const next = [];
        for (let i = 0; i < spines.length; i++) {
          if (f[i] === '*^') next.push(spines[i], { ...spines[i], main: false });
          else if (f[i] === '*v') { let j = i; while (f[j + 1] === '*v') j++; next.push(spines.slice(i, j + 1).find(s => s.main) || spines[i]); i = j; }
          else if (f[i] !== '*-') next.push(spines[i]);
        }
        spines = next;
      }
      continue;
    }
    if (f[0].startsWith('=') || f[0].startsWith('!')) continue;
    const fresh = new Set();
    f.forEach((x, i) => {
      const s = spines[i];
      if (!s || x === '.' || !s.main || !s.voice) return;
      if (s.type === 'text') { const e = s.voice.evs.at(-1); if (e && e.midi != null && fresh.has(s.voice)) { e.hyph = x.endsWith('-'); e.syl = x.replace(/^-|-$/g, ''); } return; }
      if (s.type !== 'kern' || /q|Q/.test(x)) return;
      const toks = x.split(' ');
      const high = toks.map(t => { const p = /([a-g]+|[A-G]+)(#+|-+|n)?/.exec(t); if (!p) return { t, v: -1 }; const lower = p[1][0] === p[1][0].toLowerCase(); const oct = lower ? 3 + p[1].length : 4 - p[1].length; return { t, p, oct, v: oct * 7 + LET.indexOf(p[1][0].toUpperCase()) }; }).sort((a, b) => b.v - a.v)[0];
      const r = /(\d+)(?:%(\d+))?(\.*)/.exec(high.t);
      if (!r) return;
      let d = /^0+$/.test(r[1]) ? 8 * 2 ** (r[1].length - 1) : 4 * (r[2] ? +r[2] : 1) / +r[1];
      let add = d; for (let k = 0; k < r[3].length; k++) { add /= 2; d += add; }
      const v = s.voice;
      if (!high.p || /r/.test(high.t)) v.evs.push(gap(v.t, d));
      else {
        const a = high.p[2] || '';
        const e = ev(v.t, d, high.p[1][0].toUpperCase(), a[0] === '#' ? a.length : a[0] === '-' ? -a.length : 0, high.oct);
        if (/[\]_]/.test(high.t)) e.tieIn = true;
        v.evs.push(e); fresh.add(v);
      }
      v.t += d;
    });
  }
  if (!voices.length) throw new Error('kern');
  const out = voices.reverse();
  return itemFrom(title || fileName, out, false);
}

/* ---------------------------------------------------------------- LilyPond (notes, rests, durations, ties, \relative, \tuplet, lyrics) */
function fromLilyPond(text, fileName) {
  const src = text.replace(/%\{[\s\S]*?%\}/g, ' ').replace(/%.*$/gm, ' ');
  const title = /\btitle\s*=\s*"((?:[^"\\]|\\.)*)"/.exec(src)?.[1] || fileName;
  const toks = src.match(/"(?:[^"\\]|\\.)*"|\\[A-Za-z]+|<<|>>|\{|\}|<[^<>{}]*>[\d.]*(?:\*\d+(?:\/\d+)?)?~?|\d+\/\d+|--|__|~|[A-Za-z_]+[,']*[!?]?(?:=[,']*)?(?:\d+)?\.*(?:\*\d+(?:\/\d+)?)?|\\breve|[,']+|\d+\.*|=|\S/g) || [];
  const voices = [], lyrics = [];
  const NOTE = /^([a-g])(isis|eses|is|es|ses|s)?([,']*)[!?]?(?:=[,']*)?(\d+)?(\.*)(?:\*(\d+)(?:\/(\d+))?)?$/;
  const REST = /^([rsR])(\d+)?(\.*)(?:\*(\d+)(?:\/(\d+))?)?$/;
  const LONG = { '\\breve': 8, '\\longa': 16, '\\maxima': 32 };
  let i = 0;
  const pitchTok = t => { const m = /^([a-g])(?:isis|eses|is|es|ses|s)?([,']*)/.exec(t || ''); return m ? { L: LET.indexOf(m[1].toUpperCase()), marks: [...m[2]].reduce((a, c) => a + (c === "'" ? 1 : -1), 0) } : null; };
  function block(ctx, voice) { /* from just after "{" or "<<" to its end */
    let own = null;
    const here = () => voice || own || (own = ctx.v = { name: ctx.name || '', t: 0, evs: [], dur: 1, tie: false }, voices.push(own), own);
    let rel = ctx.rel, relative = ctx.relative, ratio = ctx.ratio;
    while (i < toks.length) {
      let t = toks[i++];
      if (t === '}' || t === '>>') return;
      if (t === '{' || t === '<<') { block({ ...ctx, rel, relative, ratio }, voice || own); continue; }
      if (t === '\\relative') { const p = pitchTok(toks[i]); relative = true; if (p && toks[i + 1] === '{') { rel = 7 * (3 + p.marks) + p.L; i++; } else rel = null; if (toks[i] === '{') { i++; block({ ...ctx, rel, relative, ratio }, voice || own); relative = ctx.relative; } continue; }
      if (t === '\\tuplet' || t === '\\times') { const [a, b] = (toks[i++] || '3/2').split('/').map(Number); const r = t === '\\tuplet' ? b / a : a / b; while (toks[i] && toks[i] !== '{') i++; i++; block({ ...ctx, rel, relative, ratio: ratio * r }, here()); continue; }
      if (t === '\\addlyrics' || t === '\\lyricmode' || t === '\\lyricsto') {
        while (toks[i] && toks[i] !== '{') i++; i++;
        const words = []; let depth = 1;
        while (i < toks.length && depth) { const x = toks[i++]; if (x === '{') depth++; else if (x === '}') depth--; else if (x === '--') { if (words.length) words.at(-1).hyph = true; } else if (x !== '__' && !x.startsWith('\\') && !/^\d/.test(x)) words.push({ s: x === '_' ? '' : x.replace(/^"|"$/g, '').replace(/_/g, ' '), hyph: false }); }
        if (words.length) lyrics.push(words);
        continue;
      }
      if (t === '\\new' || t === '\\context') { if (toks[i + 1] === '=') ctx = { ...ctx, name: (toks[i + 2] || '').replace(/"/g, '') }; continue; }
      if (t === '\\header' || t === '\\layout' || t === '\\midi' || t === '\\paper' || t === '\\with' || t === '\\markup') { if (toks[i] === '{') { let depth = 0; do { const x = toks[i++]; if (x === '{') depth++; else if (x === '}') depth--; } while (i < toks.length && depth); } else if (t === '\\markup') i++; continue; }
      if (t === '\\key') { i += 2; continue; }
      if (t === '\\clef' || t === '\\time' || t === '\\tempo' || t === '\\bar' || t === '\\set') { i++; continue; }
      if (t === '~') { if (voice || own) (voice || own).tie = true; continue; }
      const tied = t.endsWith('~'); if (tied) t = t.slice(0, -1);
      let chord = null;
      if (t.startsWith('<')) { const inner = t.slice(1, t.indexOf('>')).trim().split(/\s+/)[0] || 'c'; chord = t.slice(t.indexOf('>') + 1); t = inner + chord; }
      const r = REST.exec(t), n = !r && NOTE.exec(t);
      if (!r && !n) continue;
      const v = here();
      let dur = r ? r[2] : n[4];
      const dots = (r ? r[3] : n[5]).length;
      if (LONG[toks[i]] !== undefined) { v.dur = LONG[toks[i]]; i++; dur = null; } else if (dur) v.dur = 4 / +dur;
      let d = v.dur * (2 - 1 / 2 ** dots) * ratio;
      const mul = r ? [r[4], r[5]] : [n[6], n[7]];
      if (mul[0]) d *= +mul[0] / (+mul[1] || 1);
      while (toks[i] && /^\.+$/.test(toks[i])) { d *= 1.5; i++; }
      if (r) { v.evs.push(gap(v.t, d)); v.t += d; continue; }
      const L = LET.indexOf(n[1].toUpperCase()), marks = [...n[3]].reduce((a, c) => a + (c === "'" ? 1 : -1), 0);
      let step;
      if (relative) {
        if (rel == null) step = 7 * (3 + marks) + L;
        else { step = rel + (mod(L - rel + 3, 7) - 3) + 7 * marks; }
        rel = step;
      } else step = 7 * (3 + marks) + L;
      const s = n[2] || '';
      const alter = s === 'isis' ? 2 : s === 'eses' ? -2 : s === 'is' ? 1 : s ? -1 : 0;
      const e = ev(v.t, d, LET[mod(step, 7)], alter, Math.floor(step / 7));
      if (v.tie) e.tieIn = true;
      v.tie = tied;
      v.evs.push(e); v.t += d;
    }
  }
  const top = { name: '', rel: null, relative: false, ratio: 1 };
  while (i < toks.length) {
    const t = toks[i++];
    if (t === '{' || t === '<<') block(top, null);
    else if (t === '\\relative' || t === '\\addlyrics' || t === '\\lyricmode') { i--; block(top, null); }
    else if (t === '\\header' || t === '\\layout' || t === '\\midi' || t === '\\paper') { let depth = 0; do { const x = toks[i++]; if (x === '{') depth++; else if (x === '}') depth--; } while (i < toks.length && depth); }
  }
  const real = voices.filter(v => v.evs.some(e => e.midi != null));
  real.forEach((v, k) => { const w = lyrics[k]; if (!w) return; let j = 0; v.evs.forEach(e => { if (e.midi == null || e.tieIn || j >= w.length) return; const x = w[j++]; if (x.s) { e.syl = x.s; e.hyph = x.hyph; } }); });
  return itemFrom(title, real, false);
}

/* ---------------------------------------------------------------- GABC (chant stays chant) */
function fromGABC(text, fileName) {
  const cut = text.indexOf('%%');
  const head = cut >= 0 ? text.slice(0, cut) : '';
  const body = (cut >= 0 ? text.slice(cut + 2) : text).replace(/^%.*$/gm, '');
  const title = /name\s*:\s*([^;]*);/.exec(head)?.[1].trim() || fileName;
  const s = [], a = [], d = [], lyr = [];
  let bottom = null, clefId = 'c4', flatClef = false, acc = {};
  const re = /([^()]*)\(([^)]*)\)/g;
  let m, prevSpace = true;
  while ((m = re.exec(body))) {
    const before = m[1];
    const spaced = /^\s/.test(before) || prevSpace;
    prevSpace = /\s$/.test(before);
    if (spaced) acc = {};
    const syl = before.replace(/<[^>]*>/g, '').replace(/\{|\}/g, '').replace(/\[[^\]]*\]/g, '').replace(/[*†]|\b[ij]+\.$/g, '').trim();
    let neume = m[2].replace(/\[[^\]]*\]/g, '').split('|')[0];
    const clef = /^([cf])(b?)([1-4])$/.exec(neume.trim());
    if (clef) {
      const line = +clef[3];
      bottom = (clef[1] === 'c' ? 28 : 24) - 2 * (line - 1);
      clefId = clef[1] === 'c' ? 'c' + line : line === 3 ? 'baritone' : line === 4 ? 'bass' : 'c4';
      flatClef = !!clef[2];
      continue;
    }
    if (bottom == null) bottom = 22;
    const mark = /^\s*(::|:|;|,)[\d?_']*\s*$/.exec(neume);
    if (mark) { if (s.length) d.push([s.length - 1, mark[1]]); continue; }
    neume = neume.replace(/z0?|Z/g, '').replace(/\/+|!|@|\s/g, '');
    const first = s.length;
    for (let k = 0; k < neume.length; k++) {
      const ch = neume[k].toLowerCase();
      if (ch < 'a' || ch > 'm') continue;
      const step = bottom + ch.charCodeAt(0) - 100, nx = neume[k + 1];
      if (nx === 'x' || nx === 'y' || nx === '#') { acc[step] = nx === 'x' ? 'b' : nx === '#' ? '#' : 'n'; k++; continue; }
      if (nx === '+') { k++; continue; } /* custos */
      s.push(step);
      a.push(acc[step] || (flatClef && mod(step, 7) === 6 ? 'b' : ''));
    }
    if (s.length > first) {
      if (syl && !spaced && lyr.length) { for (let j = lyr.length - 1; j >= 0; j--) if (lyr[j] !== '.') { if (!lyr[j].endsWith('-')) lyr[j] += '-'; break; } }
      lyr.push(syl ? syl.replace(/\s+/g, '_') : '.');
      for (let k = first + 1; k < s.length; k++) lyr.push('.');
    }
  }
  if (!s.length) throw new Error('empty');
  const it = { title, c: clefId, s, lyr: lyr.some(x => x !== '.') ? lyr.join(' ') : undefined, mine: true, imported: true };
  if (a.some(Boolean)) it.a = a;
  if (d.length) it.d = d;
  return it;
}

/* ---------------------------------------------------------------- Volpiano, plain note names, CSV */
function chantFrom(title, pitches) { /* [step, acc] */
  if (!pitches.length) throw new Error('empty');
  const it = { title, c: 'c4', s: pitches.map(p => p[0]), mine: true, imported: true };
  if (pitches.some(p => p[1])) it.a = pitches.map(p => p[1]);
  return it;
}
function fromVolpiano(text, fileName) {
  const out = []; let flat = {};
  for (const ch of text.replace(/^\s*\d/, '')) {
    if (ch === 'i' || ch === 'y') { flat[ch === 'i' ? 34 : 27] = true; continue; }
    const lower = ch.toLowerCase(), k = VOLP.indexOf(lower);
    if (ch === '8') { out.push([24, '']); continue; }
    if (k < 0) continue;
    out.push([25 + k, flat[25 + k] ? 'b' : '']);
  }
  return chantFrom(fileName, out);
}
function fromNames(text, fileName) {
  let title = fileName;
  const voices = [];
  text.split(/\r?\n/).forEach(line => {
    if (line.startsWith('#')) { if (!voices.length && title === fileName && line.slice(1).trim()) title = line.slice(1).trim(); return; }
    const body = line.replace(/^[^:]{0,30}:/, '');
    let last = 28;
    const out = [];
    for (const w of body.split(/[\s,;|]+/).filter(Boolean)) {
      const m = /^([A-Ha-h])(#|♯|b|♭)?(-?\d)?$/.exec(w);
      if (!m) { if (/^[-–.]+$/.test(w)) continue; throw new Error('names'); }
      const letter = m[1].toUpperCase() === 'H' ? 'B' : m[1].toUpperCase(), L = LET.indexOf(letter);
      const step = m[3] != null ? 7 * +m[3] + L : last + (mod(L - last + 3, 7) - 3);
      last = step;
      out.push([step, /#|♯/.test(m[2] || '') ? '#' : m[2] ? 'b' : '']);
    }
    if (out.length) voices.push({ name: /^([^:]{0,30}):/.exec(line)?.[1].trim() || '', out });
  });
  if (!voices.length) throw new Error('empty');
  if (voices.length === 1) return chantFrom(title, voices[0].out);
  return { title, t: 'C', mine: true, imported: true, poly: voices.map(v => ({ c: fitClef(v.out.map(p => p[0]), 5, 'c4', ['c1', 'c2', 'c3', 'c4', 'bass']).id, nm: v.name, n: v.out.map(p => p[0] + p[1] + 'B').join(' ') })) };
}
function csvRows(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
function fromCSV(text, fileName) {
  const [head, ...rows] = csvRows(text);
  const col = n => head.indexOf(n);
  if (col('start_minims') < 0 || col('pitch') < 0) throw new Error('csv');
  const voices = new Map();
  rows.filter(r => r.length >= head.length).forEach(r => {
    const id = r[col('voice')] || '1';
    if (!voices.has(id)) voices.set(id, { name: r[col('name')] || '', evs: [] });
    const at = +r[col('start_minims')] * 2, len = +r[col('length_minims')] * 2;
    const p = /^([A-G])(bb|b|##|#)?(-?\d)$/.exec(r[col('pitch')]);
    const e = p ? ev(at, len, p[1], !p[2] ? 0 : p[2][0] === '#' ? p[2].length : -p[2].length, +p[3]) : gap(at, len);
    if (p && r[col('tied')]) e.tieIn = true;
    const syl = r[col('syllable')] || '';
    if (p && syl) { e.hyph = syl.length > 1 && syl.endsWith('-'); e.syl = e.hyph ? syl.slice(0, -1) : syl; }
    voices.get(id).evs.push(e);
  });
  return itemFrom(fileName, [...voices.values()], false);
}

/* ---------------------------------------------------------------- Cantare JSON */
function fromJSON(text) {
  const d = JSON.parse(text);
  const list = Array.isArray(d) ? d : d.pieces || [d];
  const out = list.filter(it => it && typeof it.title === 'string' && (typeof it.n === 'string' || Array.isArray(it.s) || Array.isArray(it.poly)));
  if (!out.length) throw new Error('json');
  return out.map(({ id, jrp, hash, ...it }) => ({ ...it, mine: true, imported: true }));
}

/* ---------------------------------------------------------------- a recording of one voice, written down as chant */
async function fromAudio(buf, fileName) {
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const audio = await new AC(1, 1, 44100).decodeAudioData(buf);
  if (audio.duration > 600) throw new Error('long');
  const chans = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
  const k = Math.max(1, Math.round(audio.sampleRate / 11025)), sr = audio.sampleRate / k;
  const x = new Float32Array(Math.floor(audio.length / k));
  for (let i = 0; i < x.length; i++) { let s = 0; for (const c of chans) for (let j = 0; j < k; j++) s += c[i * k + j]; x[i] = s / (k * chans.length); }
  const W = 512, maxT = Math.ceil(sr / 65), minT = Math.floor(sr / 1100), hop = Math.round(sr * .012), d = new Float32Array(maxT + 1), frames = [];
  let prev = 0;
  for (let p = 0, n = 0; p + W + maxT < x.length; p += hop, n++) {
    let e = 0; for (let i = 0; i < W; i++) e += x[p + i] * x[p + i];
    const rms = Math.sqrt(e / W);
    let midi = null, q = 1;
    if (rms > .004) {
      let run = 0; d[0] = 1;
      for (let t = 1; t <= maxT; t++) { let s = 0; for (let i = 0; i < W; i++) { const v = x[p + i] - x[p + i + t]; s += v * v; } run += s; d[t] = run ? s * t / run : 1; }
      let tau = -1;
      for (let t = minT; t < maxT; t++) if (d[t] < .15) { while (t + 1 < maxT && d[t + 1] < d[t]) t++; tau = t; break; }
      if (tau < 0) { tau = minT; for (let t = minT; t < maxT; t++) if (d[t] < d[tau]) tau = t; }
      q = d[tau];
      if (q < .3) { const a = d[tau - 1], b = d[tau], c = d[tau + 1], den = a + c - 2 * b; midi = 69 + 12 * Math.log2(sr / (tau + (den > 0 ? (a - c) / (2 * den) : 0)) / 440); }
    }
    frames.push({ t: p / sr, m: midi, q, rms, onset: rms > 1.8 * prev && rms > .02 });
    prev = rms;
    if (n % 200 === 199) await new Promise(r => setTimeout(r));
  }
  const notes = transcribe(frames);
  const { s, a } = toChant(notes, true);
  return chantFrom(fileName, s.map((st, i) => [st, a[i]]));
}

/* ---------------------------------------------------------------- the one way in: a file → a list of pieces */
export const IMPORT_EXT = ['mscz', 'mscx', 'musicxml', 'xml', 'mxl', 'mid', 'midi', 'mei', 'abc', 'krn', 'kern', 'ly', 'gabc', 'vol', 'volpiano', 'txt', 'csv', 'json', 'zip', 'wav', 'mp3', 'm4a', 'aac', 'ogg', 'flac', 'webm'];
export const ACCEPT_ALL = IMPORT_EXT.map(e => '.' + e).join(',');
export async function readAnyFile(file, depth = 0) {
  /* what a file says is what is shown: no musica ficta is added by rule to an imported piece */
  return (await readPieces(file, depth)).map(it => (it.poly ? { ...it, noficta: true } : it));
}
async function readPieces(file, depth) {
  const name = file.name.replace(/^.*\//, '').replace(/\.[^.]+$/, ''), ext = (file.name.match(/\.([^.]+)$/) || [])[1]?.toLowerCase() || '';
  if (/^(wav|mp3|m4a|aac|ogg|oga|flac|webm)$/.test(ext)) return [await fromAudio(await file.arrayBuffer(), name)];
  if (/^(mid|midi|mscz|mscx|mxl)$/.test(ext)) return [await readScoreFile(file)];
  if (ext === 'zip') {
    if (depth) return [];
    const buf = await file.arrayBuffer(), z = await unzip(buf), out = [];
    for (const n of z.names.filter(n => /\.(musicxml|xml|mei|abc|krn|kern|ly|gabc|vol|csv|json|txt|mscx)$/i.test(n) && !/^(META-INF|__MACOSX)/.test(n)).slice(0, 300)) {
      try { out.push(...await readAnyFile(new File([await z.read(n)], n), 1)); } catch (e) { /* one bad file does not stop the rest */ }
    }
    if (!out.length) throw new Error('empty');
    return out;
  }
  if (/^(pdf|png|jpe?g|heic|tiff?)$/.test(ext)) throw new Error('picture');
  if (/^(sib|musx|mus|dorico|capx|cap)$/.test(ext)) throw new Error('closed');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const text = new TextDecoder(bytes[0] === 255 && bytes[1] === 254 ? 'utf-16le' : bytes[0] === 254 && bytes[1] === 255 ? 'utf-16be' : 'utf-8').decode(bytes);
  const start = text.slice(0, 3000);
  if (ext === 'json' || /^\s*[[{]/.test(start)) return fromJSON(text);
  if (/<score-(partwise|timewise)\b|<museScore\b/.test(start)) return [await readScoreFile(file)];
  if (ext === 'mei' || /<mei\b/.test(start)) return [fromMEI(text, name)];
  if (ext === 'abc' || (/^X:\s*\d/m.test(start) && /^K:/m.test(text))) return fromABC(text, name);
  if (ext === 'krn' || ext === 'kern' || /^\*\*kern/m.test(start)) return [fromKern(text, name)];
  if (ext === 'ly' || /\\(version|relative|score|new)\b/.test(start)) return [fromLilyPond(text, name)];
  if (ext === 'gabc' || /\([cf]b?[1-4]\)/.test(start)) return [fromGABC(text, name)];
  if (ext === 'vol' || ext === 'volpiano' || /^\s*[12]-{2,}/.test(start)) return [fromVolpiano(text, name)];
  if (ext === 'csv') return [fromCSV(text, name)];
  if (ext === 'txt') return [fromNames(text, name)];
  return [await readScoreFile(file)];
}
export const fileBase = title => (slug(title) || 'cantare').slice(0, 60);
