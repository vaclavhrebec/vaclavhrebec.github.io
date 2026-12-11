/* The catalogue: every treatise of the Treatises tab, with what it holds by way of diminution, section by section.
   `t` is the start of the title in treatises.js; `m` the manner of the engine (engine.js) that follows the book;
   `fig` says what Fiorire can show of the printed figures themselves: 'strips' (cut from the scan), 'play' (a piece in
   the Workshop), or nothing yet. The descriptions are short and cautious: check the source before you cite it. */
export const KINDS = {
  second: 'Seconds (a step up or down)', third: 'Thirds', fourth: 'Fourths', fifth: 'Fifths and larger leaps',
  scale: 'Runs up and down the scale', cadence: 'Cadences (clausulae)', groppo: 'Groppo / gruppo', tremolo: 'Tremolo, trill, redoble',
  trillo: 'Trillo (repeated note)', accento: 'Accenti and esclamazioni', motif: 'Short plain motifs and their passaggio',
  division: 'Dividing a note into smaller values', florid: 'Florid voice over a chant or tenor', tactus: 'Keyboard figures over a tenor',
  piece: 'Whole pieces diminished', ground: 'Divisions on a ground or tenor', ricercar: 'Ricercars and preludes', rules: 'Rules and advice (no table)',
};
const IV = ['second', 'third', 'fourth', 'fifth'];
export const CATALOGUE = [
  { t: 'Ad organum faciendum', m: 'adorg', s: [
    { h: 'The ways of organum', k: ['florid', 'cadence'], d: 'Examples of an added voice over short chant phrases: mostly note against note, but in places more than one note against a note of the chant, above all toward the close.' }] },
  { t: 'De mensuris et discantu', m: 'notredame', s: [
    { h: 'Organum purum, copula and discant', k: ['florid', 'rules'], d: 'A description, without tables, of how the upper voice of Notre-Dame organum flowers over long tenor notes; it names Leoninus and Perotinus and the Magnus liber.' }] },
  { t: 'Pomerium musice mensurate', m: 'trecento', s: [
    { h: 'The divisions of the breve', k: ['division'], d: 'The breve divided into two or three, then into four, six, eight, nine and twelve semibreves (quaternaria, senaria, octonaria, novenaria, duodenaria), with notated examples: the rhythmic ground of ornamented Trecento melody.' }] },
  { t: 'Berkeley Treatise', m: 'trecento', s: [
    { h: 'Treatise II: verbula', k: ['division', 'florid'], d: 'Examples of discant that musicians call verbula: the counterpoint divided into smaller values, given for each mensuration.' }] },
  { t: 'Fundamentum organisandi', m: 'paumann', s: [
    { h: 'Ascensus and descensus', k: ['tactus', ...IV], d: 'A diminished upper voice over tenors that rise or fall by step, third, fourth and fifth.' },
    { h: 'Redeuntes, pausae and clausulae', k: ['tactus', 'cadence'], d: 'Tenors that turn back on themselves, formulas over a held note, and cadences.' }] },
  { t: 'Diffinitorium musice', m: null, s: [
    { h: 'Diminutio and contrapunctus diminutus', k: ['rules'], d: 'Definitions only, no figures: diminution as the shortening of note values, and diminished counterpoint, “which some call florid”. Fiorire has no manner for it.' }] },
  { t: 'Opera intitulata Fontegara', m: 'ganassi', s: [
    { h: 'The breath, the tongue and the fingers', k: ['rules'], d: 'How the recorder imitates the voice, and the syllables of articulation.' },
    { h: 'Diminutions on every interval', k: IV, d: 'For each interval, rising and falling, many ways (modi) of filling it, in four rules (regole) of rhythmic proportion, including groups of five and seven notes.' }] },
  { t: 'Regola Rubertina', m: 'rubertina', s: [
    { h: 'Lettione prima and seconda', k: ['ricercar', 'rules'], d: 'Holding, bowing and fretting the viol, with ricercars for the viol alone; the second part also touches on ornament on viol and lute.' }] },
  { t: 'Compendium musices', m: 'coclico', s: [
    { h: 'De modo ornate canendi', k: ['cadence', 'rules'], d: 'A chapter on singing with ornament, with notated examples of plain and ornamented singing.' }] },
  { t: 'Trattado de glosas', m: 'ortiz', s: [
    { h: 'Book I: glosas on cadences', k: ['cadence'], d: 'Many glosas on cadences, for each voice, to be put in where the music cadences.' },
    { h: 'Book I: glosas on other motions (puntos)', k: IV, d: 'Glosas for two notes moving by step, third, fourth or fifth, in semibreves and minims.' },
    { h: 'Book II: recercadas', k: ['ricercar', 'piece', 'ground'], d: 'Recercadas for the viol alone; on Arcadelt’s O felici occhi miei and Sandrin’s Doulce memoire; over plainsong; and over Italian grounds such as the passamezzo and the romanesca, with the harpsichord.' }] },
  { t: 'Declaración de instrumentos', m: 'bermudo', s: [
    { h: 'Book IV: glosas and redobles', k: ['tremolo', 'rules'], d: 'Glosas only in one’s own music and never in other men’s works; the redoble of a tone and of a semitone.' }] },
  { t: 'Practica musica', m: 'finck', s: [
    { h: 'Book V: De arte eleganter et suaviter cantandi', k: ['rules'], d: 'Coloraturae of the throat (with text) and of the tongue (in solmisation); every voice may be coloured, but not all at once.' }] },
  { t: 'Delle lettere', m: 'maffei', s: [
    { h: 'The letter on singing', k: ['rules', 'scale'], d: 'The voice, the throat and the breath in fast passages (gorgia), with rules for learning them and short notated examples.' }] },
  { t: 'Libro llamado Arte de tañer', m: 'santamaria', s: [
    { h: 'Part I: redobles and quiebros', k: ['tremolo'], d: 'The new redobles and quiebros, and how to play them.' },
    { h: 'Part I: glosas', k: IV, d: 'Glosas taken from a table of figures for each interval.' },
    { h: 'Playing with air', k: ['rules'], d: 'Quick notes played unequally, long–short or short–long.' }] },
  { t: 'Il vero modo di diminuir', m: 'dallacasa', s: [
    { h: 'Book I: passaggi by interval', k: [...IV, 'scale'], d: 'Each interval, rising and falling, diminished in semiminims, then in crome, then in semicrome, and in mixtures.' },
    { h: 'Book I: groppi, tremoli and cadences', k: ['groppo', 'tremolo', 'cadence'], d: 'The ornaments of the close, written out.' },
    { h: 'Book II: madrigals and chansons diminished', k: ['piece'], d: 'Whole pieces with one voice diminished, for cornett, other instruments and voice.' }] },
  { t: 'Ricercate, passaggi et cadentie', m: 'bassano', s: [
    { h: 'Passaggi on intervals', k: IV, d: 'The intervals rising and falling, ornamented.' },
    { h: 'Cadentie', k: ['cadence'], d: 'Ornamented cadences.' },
    { h: 'Ricercate', k: ['ricercar'], d: 'Eight ricercars for one instrument.' },
    { h: 'Signor mio caro', k: ['piece'], d: 'Two complete diminutions of Rore’s madrigal.' }] },
  { t: 'Motetti, madrigali et canzoni francese', m: 'bassano', fig: 'play', play: 'Oncques amour', s: [
    { h: 'Motets, madrigals and chansons diminished', k: ['piece'], d: 'About fifty pieces with one or two voices diminished. One of them, Crecquillon’s Oncques amour, is in the Workshop with all its voices and can be played.' }] },
  { t: 'Passaggi per potersi essercitare', m: 'rrognoni', s: [
    { h: 'Passaggi on intervals', k: IV, d: 'Graded passaggi on the intervals, for voice and instruments.' },
    { h: 'Cadences and rules', k: ['cadence', 'rules'], d: 'Cadences, and rules for fitting the passaggi to the notes.' }] },
  { t: 'Prattica di musica', m: 'zacconi', s: [
    { h: 'Book I: the manner of passaggi', k: ['groppo', 'tremolo', 'rules'], d: 'The gorgia of singers, the tremolo and the groppo, with notated passaggi and a plea for taste.' }] },
  { t: 'Breve et facile maniera', m: 'conforti', s: [
    { h: 'Passaggi on intervals', k: [...IV, 'scale'], d: 'Each interval, rising and falling, with passaggi written out for the singer.' },
    { h: 'Cadences', k: ['cadence'], d: 'Ornamented cadences.' }] },
  { t: 'Il Transilvano', m: 'diruta', s: [
    { h: 'Part I: tremoli and groppi', k: ['tremolo', 'groppo'], d: 'Tremoli and groppi for the organist, with fingering, and toccatas by Merulo and others in the ornate keyboard style.' },
    { h: 'Part II: diminishing', k: [...IV, 'rules'], d: 'How to diminish the intervals when intabulating vocal music.' }] },
  { t: 'Regole, passaggi di musica', m: 'bovicelli', s: [
    { h: 'Regole', k: ['rules'], d: 'Rules for singers: where the passaggi go and how they fit the words.' },
    { h: 'Passaggi on intervals', k: IV, d: 'The intervals ornamented.' },
    { h: 'Madrigals and motets passeggiati', k: ['piece'], d: 'Complete diminished upper voices, by Palestrina, Rore and others, in a rich and elaborate manner.' }] },
  { t: 'Il dolcimelo', m: 'virgiliano', s: [
    { h: 'Book I: passaggi and cadences', k: [...IV, 'cadence'], d: 'Passaggi on intervals and cadences.' },
    { h: 'Book II: ricercars', k: ['ricercar'], d: 'Ricercars for various instruments.' },
    { h: 'Book III: the instruments', k: ['rules'], d: 'Fingering charts for many instruments.' }] },
  { t: 'Le nuove musiche', m: 'caccini', s: [
    { h: 'Preface: the graces', k: ['trillo', 'groppo', 'accento', 'rules'], d: 'The trillo (a quickening repeated note), the gruppo, the esclamazione and the cascata, and a warning against long passaggi on short syllables.' }] },
  { t: 'Libro de passaggi ascendenti', m: 'spadi', s: [
    { h: 'Passaggi ascending and descending', k: [...IV, 'scale'], d: 'Passaggi rising and falling, interval by interval.' }] },
  { t: 'Varii esercitii', m: 'brunelli', s: [
    { h: 'Esercitii', k: ['scale', 'rules'], d: 'Exercises for the agility of the voice.' }] },
  { t: 'Cartella musicale', m: 'banchieri', fig: 'strips', s: [
    { h: 'Cento variati passaggi', k: ['motif', 'cadence'], d: 'A hundred pairs: a plain Memoria followed by its Pasaggio, twenty-five each for soprano, alto, tenor and bass. All hundred are shown below, cut from the scan.' }] },
  { t: 'Selva de varii passaggi', m: 'frognoni', s: [
    { h: 'Part I, for singers', k: ['trillo', 'groppo', 'rules', ...IV], d: 'Rules, the trillo and the gruppo, and passaggi on the intervals.' },
    { h: 'Part II, for instruments', k: [...IV, 'cadence'], d: 'Passaggi on the intervals and on cadences.' },
    { h: 'Pieces diminished', k: ['piece'], d: 'Madrigals and motets with diminished voices, for voice and for instruments.' }] },
];
/* periods for the filter, by year of the treatise */
export const PERIODS = [['', 'all periods'], ['0-1449', 'Middle Ages (to 1450)'], ['1450-1549', '1450–1550'], ['1550-1579', '1550–1580'], ['1580-1599', '1580–1600'], ['1600-1620', '1600–1620']];
