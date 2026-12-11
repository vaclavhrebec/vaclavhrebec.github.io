/* The Tuner — the temperament library. Nothing is typed in as a table of cents: every tuning is computed from its
   construction (tempered fifths, ratios, string lengths or equal divisions).
   Circle order of the twelve fifths: C–G, G–D, D–A, A–E, E–B, B–F♯, F♯–C♯, C♯–G♯, G♯–E♭, E♭–B♭, B♭–F, F–C. */
(function () {
  'use strict';
  const lg = r => 1200 * Math.log2(r);
  const FIFTH = lg(3 / 2), PC = lg(531441 / 524288), SC = lg(81 / 80), SCH = PC - SC;
  const CIRCLE = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
  const mod = x => ((x % 1200) + 1200) % 1200;

  /* twelve narrowings in cents (negative = wider than pure) -> cents above C */
  function circle(d) {
    const c = Array(12).fill(0);
    let x = 0;
    for (let i = 0; i < 11; i++) { x += FIFTH - d[i]; c[CIRCLE[i + 1]] = mod(x); }
    return c;
  }
  /* a regular chain of one fifth size from E♭ to G♯ (the wolf falls on G♯–E♭) */
  function chain(fifth) {
    const c = Array(12);
    for (let k = -3; k <= 8; k++) c[((7 * k) % 12 + 12) % 12] = mod(k * fifth);
    return c;
  }
  /* narrow the listed fifths by x, all others pure */
  const some = (x, list) => Array.from({length: 12}, (_, i) => (list.includes(i) ? x : 0));
  /* Pythagorean with the wolf on fifth number w */
  const pythWolf = w => circle(Array.from({length: 12}, (_, i) => (i === w ? PC : 0)));
  const ratios = list => list.map(r => lg(r[0] / r[1]));
  const R = s => ratios(s.split(' ').map(x => x.split('/').map(Number)));
  const edoChain = n => chain(Math.round(n * Math.log2(1.5)) * 1200 / n);

  const T = [];
  const add = (group, id, name, who, c, note) => T.push({group, id, name, who, c, note});

  /* ---- equal ---- */
  add('equal', 'equal', 'Equal temperament', 'Zhu Zaiyu 1584, Stevin c. 1605', Array.from({length: 12}, (_, i) => i * 100), 'Twelve equal semitones of 100 cents. Every fifth is 2 c narrow, every major third 13.7 c wide.');

  /* ---- Pythagorean ---- */
  add('pyth', 'pyth', 'Pythagorean, wolf G♯–E♭', 'medieval theory', pythWolf(8), 'Eleven pure fifths. Fifths and fourths still, major thirds 21.5 c wide.');
  add('pyth', 'pyth-bfs', 'Pythagorean, wolf B–F♯', 'Arnaut de Zwolle c. 1440', pythWolf(5), 'The late medieval keyboard disposition: the sharps are tuned as flats, so that D, A and E carry almost pure thirds.');
  add('pyth', 'pyth-fscs', 'Pythagorean, wolf F♯–C♯', 'medieval keyboards', pythWolf(6), 'Eleven pure fifths with the wolf between F♯ and C♯.');
  add('pyth', 'pyth-csgs', 'Pythagorean, wolf C♯–G♯', 'medieval keyboards', pythWolf(7), 'Eleven pure fifths with the wolf between C♯ and A♭.');
  add('pyth', 'schism', 'Schismatic (⅛ schisma)', 'Helmholtz 1863', chain(FIFTH - SCH / 8), 'Fifths narrowed by an eighth of the schisma: the diminished fourths become pure major thirds.');
  add('pyth', 'grammateus', 'Grammateus', 'Henricus Grammateus 1518', (() => {
    const p = [0, 0, lg(9 / 8), 0, lg(81 / 64), lg(4 / 3), 0, lg(3 / 2), 0, lg(27 / 16), 0, lg(243 / 128)];
    p[1] = (p[0] + p[2]) / 2; p[3] = (p[2] + p[4]) / 2; p[6] = (p[5] + p[7]) / 2; p[8] = (p[7] + p[9]) / 2; p[10] = (p[9] + p[11]) / 2;
    return p;
  })(), 'Pythagorean naturals; each of the five chromatic keys exactly halves its whole tone.');

  /* ---- pure ---- */
  add('just', 'just', 'Just intonation, Ptolemy / Zarlino', 'Zarlino 1558', R('1/1 16/15 9/8 6/5 5/4 4/3 45/32 3/2 8/5 5/3 9/5 15/8'), 'Pure triads on C, F, G; the fifth D–A is a syntonic comma narrow.');
  add('just', 'ramos', 'Ramos de Pareja', 'Musica practica 1482', R('1/1 135/128 10/9 32/27 5/4 4/3 45/32 3/2 128/81 5/3 16/9 15/8'), 'The first printed monochord with pure thirds.');
  add('just', 'kepler', 'Kepler, monochord', 'Harmonices mundi 1619', R('1/1 135/128 9/8 6/5 5/4 4/3 45/32 3/2 8/5 27/16 9/5 15/8'), 'A just chromatic monochord from the Harmony of the World.');
  add('just', 'just25', 'Just chromatic (25:24 sharps)', 'after Marpurg 1776', R('1/1 25/24 9/8 6/5 5/4 4/3 45/32 3/2 25/16 5/3 9/5 15/8'), 'Chromatic semitones of 25:24.');
  add('just', 'euler', 'Euler, diatonic-chromatic genus', 'Tentamen 1739', R('1/1 25/24 9/8 75/64 5/4 4/3 45/32 3/2 25/16 5/3 225/128 15/8'), 'All notes made of at most three fifths and two major thirds.');
  add('just', 'sept', 'Septimal (7-limit) chromatic', 'modern', R('1/1 15/14 8/7 6/5 5/4 4/3 7/5 3/2 8/5 5/3 7/4 15/8'), 'Includes the harmonic seventh 7:4 and the septimal tritone 7:5.');
  add('just', 'harm', 'Harmonic series (partials 16–30)', 'natural harmonics', R('1/1 17/16 9/8 19/16 5/4 21/16 11/8 3/2 13/8 27/16 7/4 15/8'), 'The keys are tuned to the overtones of C.');

  /* ---- meantone ---- */
  const mt = (id, name, who, k, note) => add('mean', id, name, who, chain(FIFTH - SC * k), note);
  mt('m13', '⅓-comma meantone', 'Salinas 1577', 1 / 3, 'Pure minor thirds; close to 19 equal parts.');
  mt('m27', '²⁄₇-comma meantone', 'Zarlino 1558', 2 / 7, 'Major and minor thirds equally impure.');
  mt('m518', '⁵⁄₁₈-comma meantone', 'Robert Smith 1749', 5 / 18, 'Smith’s system of “equal harmony”.');
  mt('m726', '⁷⁄₂₆-comma meantone', 'W. S. B. Woolhouse 1835', 7 / 26, 'Least squared error of the three consonances.');
  mt('m14', '¼-comma meantone', 'Aron 1523', 1 / 4, 'Eight pure major thirds. The common keyboard tuning of the Renaissance.');
  mt('m29', '²⁄₉-comma meantone', 'Lemme Rossi 1666', 2 / 9, 'Slightly wide major thirds.');
  mt('m15', '⅕-comma meantone', 'a milder meantone', 1 / 5, 'Major thirds 4.3 c wide.');
  mt('m16', '⅙-comma meantone', 'associated with Silbermann', 1 / 6, 'A gentle meantone, close to 55 equal parts.');
  mt('m17', '⅐-comma meantone', 'regular temperament', 1 / 7, 'Between meantone and equal temperament.');
  mt('m18', '⅛-comma meantone', 'regular temperament', 1 / 8, 'Between meantone and equal temperament.');
  add('mean', 'golden', 'Golden meantone', 'Thorvald Kornerup 1935', chain(1200 * (3 * ((1 + Math.sqrt(5)) / 2) + 1) / (5 * ((1 + Math.sqrt(5)) / 2) + 2)), 'The two semitones stand in the golden ratio.');
  add('mean', 'lucy', 'LucyTuning', 'after John Harrison (18th c.)', chain(600 + 300 / Math.PI), 'The whole tone is the octave divided by 2π.');
  add('mean', 'edo19', '19 equal parts (12 keys)', 'Costeley, Salinas', edoChain(19), 'Twelve notes of the 19-fold division.');
  add('mean', 'edo31', '31 equal parts (12 keys)', 'Vicentino, Huygens', edoChain(31), 'Twelve notes of the 31-fold division, almost ¼-comma meantone.');
  add('mean', 'edo43', '43 equal parts (12 keys)', 'Joseph Sauveur 1701', edoChain(43), 'Sauveur’s “merides”.');
  add('mean', 'edo50', '50 equal parts (12 keys)', 'Conrad Henfling 1710', edoChain(50), 'Close to ²⁄₇-comma meantone.');
  add('mean', 'edo55', '55 equal parts (12 keys)', 'Tosi, Telemann, the Mozarts', edoChain(55), 'Nine commas to the whole tone.');
  add('mean', 'ordinaire', 'Tempérament ordinaire (typical form)', 'French, late 17th–18th c.', circle((() => {
    const w = (PC - 7 * SC / 4) / 2, d = some(SC / 4, [10, 11, 0, 1, 2, 3, 4]); d[8] = d[9] = w; return d;
  })()), 'A modified meantone: B♭ to B in ¼ comma, B–G♯ pure, the last two fifths wide. French sources differ in detail.');

  /* ---- well temperaments ---- */
  const well = (id, name, who, d, note) => add('well', id, name, who, circle(d), note);
  well('werck3', 'Werckmeister III', 'Musicalische Temperatur 1691', some(PC / 4, [0, 1, 2, 5]), 'C–G–D–A and B–F♯ a quarter comma narrow.');
  well('werck4', 'Werckmeister IV', '1691', [PC / 3, 0, PC / 3, 0, PC / 3, 0, PC / 3, 0, -PC / 3, -PC / 3, PC / 3, 0], 'Thirds of the comma, two fifths wide.');
  well('werck5', 'Werckmeister V', '1691', [0, 0, PC / 4, PC / 4, 0, 0, PC / 4, PC / 4, -PC / 4, 0, 0, PC / 4], 'Five narrow fifths, one wide.');
  add('well', 'werck6', 'Werckmeister VI (septenarius)', '1691', [196, 186, 176, 165, 156, 147, 139, 131, 124, 117, 110, 104].map(l => lg(196 / l)), 'Computed from string lengths (D = 176).');
  well('kirn1', 'Kirnberger I', 'c. 1766', (() => { const d = some(0, []); d[2] = SC; d[6] = SCH; return d; })(), 'The whole syntonic comma on D–A.');
  well('kirn2', 'Kirnberger II', '1771', [0, 0, SC / 2, SC / 2, 0, 0, SCH, 0, 0, 0, 0, 0], 'D–A and A–E half a comma narrow.');
  well('kirn3', 'Kirnberger III', 'c. 1779', [SC / 4, SC / 4, SC / 4, SC / 4, 0, 0, SCH, 0, 0, 0, 0, 0], 'Pure C–E, the comma on four fifths.');
  well('vallotti', 'Vallotti', 'Padua, pub. 1779', some(PC / 6, [11, 0, 1, 2, 3, 4]), 'F to B in sixths of the comma.');
  well('young1', 'Young I', 'Thomas Young 1800', (() => { const r = (PC - 3 * SC / 4) / 4, d = some(3 * SC / 16, [0, 1, 2, 3]); d[4] = d[5] = d[10] = d[11] = r; return d; })(), 'A finely graded circle.');
  well('young2', 'Young II', 'Thomas Young 1800', some(PC / 6, [0, 1, 2, 3, 4, 5]), 'C to F♯ in sixths of the comma.');
  well('neid', 'Neidhardt, large city', 'Sectio canonis 1724', [PC / 6, PC / 6, PC / 6, PC / 12, 0, PC / 12, PC / 12, PC / 12, 0, PC / 12, PC / 12, 0], 'Close to equal, favouring the common keys.');
  well('bend1', 'Bendeler I', 'J. Ph. Bendeler c. 1690', some(PC / 3, [0, 1, 4]), 'C–G, G–D, E–B a third of the comma.');
  well('bend2', 'Bendeler II', 'c. 1690', some(PC / 3, [0, 2, 6]), 'C–G, D–A, F♯–C♯ a third of the comma.');
  well('bend3', 'Bendeler III', 'c. 1690', some(PC / 4, [0, 1, 5, 8]), 'C–G, G–D, B–F♯, G♯–E♭ a quarter of the comma.');
  well('lambert', 'Lambert', 'J. H. Lambert 1774', some(PC / 7, [11, 0, 1, 2, 3, 4, 5]), 'F to F♯ in sevenths of the comma.');
  well('barnes', 'Barnes (Bach)', 'John Barnes 1979', some(PC / 6, [11, 0, 1, 2, 3, 5]), 'Like Vallotti, with E–B pure and B–F♯ tempered.');
  well('kellner', 'Kellner (Bach)', 'H. A. Kellner 1977', some(PC / 5, [0, 1, 2, 3, 5]), 'Fifths of the comma on five fifths.');
  well('lehman', 'Lehman (Bach)', 'Bradley Lehman 2005', [PC / 6, PC / 6, PC / 6, PC / 6, 0, 0, 0, PC / 12, PC / 12, PC / 12, -PC / 12, PC / 6], 'A reading of the loops on the title page of the Well-Tempered Clavier.');

  /* ---- frets ---- */
  add('fret', 'galilei', '18:17 frets', 'Vincenzo Galilei 1581', Array.from({length: 12}, (_, i) => i * lg(18 / 17)), 'Each fret takes one eighteenth of the remaining string. For lutes and viols.');
  add('fret', 'dowland', 'Dowland’s frets', 'Varietie of Lute Lessons 1610', R('1/1 33/31 9/8 33/28 264/211 4/3 24/17 3/2 99/62 27/16 99/56 396/211'), 'The fret positions printed under John Dowland’s name.');

  window.TUNER_T = T;
  window.TUNER_GROUPS = {equal: 'Equal temperament', pyth: 'Pythagorean family', just: 'Pure tunings', mean: 'Meantone', well: 'Well temperaments', fret: 'Fretted instruments'};
})();
