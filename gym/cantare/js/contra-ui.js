/* The window of the Contrapunto button: choose a technique, its options, and which part is yours. */
import { TECHNIQUES, DEFAULTS } from './contrapunto.js';
import { getLang } from './i18n.js';

/* English, German, French, Czech */
const W = {
  title: ['The other singers', 'Die anderen Sänger', 'Les autres chanteurs', 'Ostatní zpěváci'],
  intro: ['The computer adds voices to the melody by the rule you choose, and sings them with you.', 'Der Computer fügt der Melodie nach der gewählten Regel Stimmen hinzu und singt sie mit dir.', 'L’ordinateur ajoute des voix à la mélodie selon la règle choisie et les chante avec vous.', 'Počítač k melodii podle zvoleného pravidla přidá hlasy a zpívá je s vámi.'],
  tech: ['Technique', 'Technik', 'Technique', 'Technika'],
  cf: ['Cantus firmus', 'Cantus firmus', 'Cantus firmus', 'Cantus firmus'],
  g2: ['Two voices', 'Zweistimmig', 'À deux voix', 'Dvojhlas'],
  go: ['Organum and drone', 'Organum und Bordun', 'Organum et bourdon', 'Organum a bordun'],
  g3: ['Three voices', 'Dreistimmig', 'À trois voix', 'Trojhlas'],
  g4: ['Four voices and free', 'Vierstimmig und frei', 'À quatre voix et libre', 'Čtyřhlas a volně'],
  interval: ['Interval', 'Intervall', 'Intervalle', 'Interval'],
  third: ['3rd', 'Terz', 'Tierce', 'Tercie'], sixth: ['6th', 'Sexte', 'Sixte', 'Sexta'], tenth: ['10th', 'Dezime', 'Dixième', 'Decima'],
  fourth: ['4th', 'Quarte', 'Quarte', 'Kvarta'], fifthI: ['5th', 'Quinte', 'Quinte', 'Kvinta'], octave: ['8ve', 'Oktave', 'Octave', 'Oktáva'],
  place: ['New voice', 'Neue Stimme', 'Nouvelle voix', 'Nový hlas'],
  above: ['Above', 'Oben', 'Au-dessus', 'Nad'], below: ['Below', 'Unten', 'En dessous', 'Pod'],
  frame: ['Begin and end on a perfect consonance', 'Anfang und Schluss auf perfekter Konsonanz', 'Commencer et finir sur une consonance parfaite', 'Začít a skončit dokonalou konsonancí'],
  florid: ['Diminished (passing notes)', 'Diminuiert (Durchgänge)', 'Diminué (notes de passage)', 'Diminuovaně (průchody)'],
  cad: ['Sharps at cadences', 'Kreuze in den Kadenzen', 'Dièses aux cadences', 'Křížky v kadencích'],
  voices: ['Voices', 'Stimmen', 'Voix', 'Hlasy'],
  bass: ['Bassus', 'Bassus', 'Bassus', 'Bassus'],
  strict: ['3 and 5 strictly in turn', '3 und 5 streng abwechselnd', '3 et 5 en stricte alternance', '3 a 5 přísně střídavě'],
  freeb: ['3 or 5 as the line wants', '3 oder 5 je nach Linie', '3 ou 5 selon la ligne', '3 nebo 5 podle linie'],
  organ: ['Organal voice', 'Organalstimme', 'Voix organale', 'Organální hlas'],
  d4: ['a fourth below', 'eine Quarte tiefer', 'à la quarte inférieure', 'o kvartu níž'],
  d5: ['a fifth below', 'eine Quinte tiefer', 'à la quinte inférieure', 'o kvintu níž'],
  dbl: ['Doubled at the octave', 'Oktavverdoppelt', 'Doublé à l’octave', 'Zdvojeno v oktávě'],
  fifth: ['Drone with fifth', 'Bordun mit Quinte', 'Bourdon avec quinte', 'Bordun s kvintou'],
  you: ['Your part', 'Deine Stimme', 'Votre partie', 'Váš hlas'],
  listen: ['None: let me hear all', 'Keine: alle hören', 'Aucune : tout entendre', 'Žádný: slyšet všechny'],
  hide: ['Hidden: improvise it', 'Verborgen: improvisieren', 'Masquée : à improviser', 'Skrytý: improvizovat'],
  mute: ['Shown: sing it from the notes', 'Sichtbar: vom Blatt singen', 'Visible : à lire', 'Viditelný: zpívat z not'],
  off: ['Remove the voices', 'Stimmen entfernen', 'Retirer les voix', 'Odebrat hlasy'],
  again: ['Another version', 'Andere Fassung', 'Autre version', 'Jiná verze'],
  keep: ['Keep as my piece', 'Als eigenes Stück behalten', 'Garder comme ma pièce', 'Uložit jako mou skladbu'],
  sing: ['Sing', 'Singen', 'Chanter', 'Zpívat'],
  close: ['Close', 'Schließen', 'Fermer', 'Zavřít'],
  edit: ['The added voices were removed, so that you can edit your melody.', 'Die hinzugefügten Stimmen wurden entfernt, damit du die Melodie bearbeiten kannst.', 'Les voix ajoutées ont été retirées pour que vous puissiez modifier la mélodie.', 'Přidané hlasy byly odebrány, abyste mohli upravit melodii.'],

  par: ['Parallel voice (Schienensatz)', 'Parallelstimme (Schienensatz)', 'Voix parallèle', 'Paralelní hlas (Schienensatz)'],
  gymel: ['Gymel', 'Gymel', 'Gymel', 'Gymel'],
  discant: ['Discant, note against note', 'Diskant, Note gegen Note', 'Déchant note contre note', 'Diskant, nota proti notě'],
  syn: ['Syncopes: 7–6 above, 2–3 below', 'Synkopen: 7–6 oben, 2–3 unten', 'Retards : 7–6 au-dessus, 2–3 en dessous', 'Synkopy: 7–6 nahoře, 2–3 dole'],
  s56: ['5–6 above', '5–6 darüber', '5–6 au-dessus', '5–6 nad cantus firmus'],
  organum: ['Parallel organum', 'Parallelorganum', 'Organum parallèle', 'Paralelní organum'],
  oblique: ['Oblique organum with occursus', 'Schweifendes Organum mit Occursus', 'Organum oblique avec occursus', 'Šikmé organum s occursem'],
  drone: ['Drone', 'Bordun', 'Bourdon', 'Bordun'],
  fauxbourdon: ['Fauxbourdon', 'Fauxbourdon', 'Fauxbourdon', 'Fauxbourdon'],
  faburden: ['English faburden', 'Englischer Faburden', 'Faburden anglais', 'Anglický faburden'],
  t35: ['3–5 model (bass in thirds and fifths)', '3-5-Satz', 'Modèle 3–5', 'Model 3–5'],
  t10: ['Parallel tenths with 5–6', 'Dezimensatz mit 5–6', 'Dixièmes parallèles avec 5–6', 'Paralelní decimy s 5–6'],
  falso: ['Falsobordone (four voices)', 'Falsobordone (vierstimmig)', 'Faux-bourdon à l’italienne (falsobordone)', 'Falsobordone (čtyřhlas)'],
  free: ['Free counterpoint', 'Freier Kontrapunkt', 'Contrepoint libre', 'Volný kontrapunkt'],

  'par?': ['One voice moves with the cantus firmus at a fixed distance. With thirds, sixths and tenths it can begin and end each phrase on a perfect consonance.', 'Eine Stimme geht in festem Abstand mit dem Cantus firmus. Bei Terzen, Sexten und Dezimen kann jede Phrase perfekt beginnen und schließen.', 'Une voix suit le cantus firmus à distance fixe. En tierces, sixtes et dixièmes, chaque phrase peut commencer et finir sur une consonance parfaite.', 'Jeden hlas jde s cantus firmem ve stálé vzdálenosti. U tercií, sext a decim může každá fráze začínat a končit dokonalou konsonancí.'],
  'gymel?': ['Twin song: thirds, from the unison and back to it.', 'Zwillingsgesang: Terzen, vom Einklang aus und in ihn zurück.', 'Des tierces, partant de l’unisson et y revenant.', 'Tercie od unisona a zpět do unisona.'],
  'discant?': ['A free voice of consonances: contrary motion preferred, no consecutive fifths or octaves, no fifth or octave reached in similar motion (hidden fifths and octaves), a clausula at the end.', 'Eine freie Stimme aus Konsonanzen: Gegenbewegung bevorzugt, keine Quint- oder Oktavparallelen, keine verdeckten Quinten oder Oktaven, Klausel am Schluss.', 'Une voix libre en consonances : mouvement contraire de préférence, pas de quintes ni d’octaves consécutives ni cachées, clausule à la fin.', 'Volný hlas z konsonancí: přednost má protipohyb, žádné paralelní ani skryté kvinty a oktávy, na konci klauzule.'],
  'syn?': ['Where the cantus firmus falls by step, the new voice holds its note over and resolves: 7–6 above, 2–3 below.', 'Fällt der Cantus firmus schrittweise, bindet die neue Stimme über und löst auf: 7–6 oben, 2–3 unten.', 'Quand le cantus firmus descend par degrés, la nouvelle voix retarde puis résout : 7–6 au-dessus, 2–3 en dessous.', 'Když cantus firmus klesá po stupních, nový hlas tón zadrží a rozvede: 7–6 nahoře, 2–3 dole.'],
  's56?': ['Over each note first the fifth, then the sixth.', 'Über jeder Note zuerst die Quinte, dann die Sexte.', 'Sur chaque note, d’abord la quinte, puis la sixte.', 'Nad každým tónem nejprve kvinta, potom sexta.'],
  'organum?': ['Musica enchiriadis: the organal voice follows at the fourth or fifth; it may be doubled at the octave.', 'Musica enchiriadis: Die Organalstimme folgt in der Quarte oder Quinte, auch oktavverdoppelt.', 'Musica enchiriadis : la voix organale suit à la quarte ou à la quinte, éventuellement doublée à l’octave.', 'Musica enchiriadis: organální hlas následuje v kvartě nebo kvintě, případně zdvojený v oktávě.'],
  'oblique?': ['The voices part from the unison; the organal voice does not sink below its boundary note (C, F or G), and they meet again at the end of the phrase.', 'Die Stimmen lösen sich aus dem Einklang; die Organalstimme sinkt nicht unter ihren Grenzton (C, F oder G), am Phrasenende treffen sie sich wieder.', 'Les voix quittent l’unisson ; la voix organale ne descend pas sous sa note limite (do, fa ou sol) et elles se rejoignent à la fin de la phrase.', 'Hlasy se rozejdou z unisona; organální hlas neklesne pod hraniční tón (C, F nebo G) a na konci fráze se opět sejdou.'],
  'drone?': ['The final of the melody held beneath it.', 'Die Finalis der Melodie, darunter ausgehalten.', 'La finale de la mélodie, tenue en dessous.', 'Pod melodií drží její finálu.'],
  'fauxbourdon?': ['The melody on top; the tenor a sixth below (an octave at the ends of phrases), the contratenor always a fourth below the top.', 'Melodie oben; Tenor eine Sexte tiefer (an den Phrasenenden eine Oktave), Contratenor stets eine Quarte unter der Oberstimme.', 'La mélodie au-dessus ; le ténor à la sixte inférieure (à l’octave aux extrémités), le contraténor toujours une quarte sous le dessus.', 'Melodie nahoře; tenor o sextu níž (na koncích frází o oktávu), kontratenor stále o kvartu pod vrchním hlasem.'],
  'faburden?': ['The melody in the middle; the faburden a third below (a fifth at the ends), the treble a fourth above.', 'Melodie in der Mitte; Faburden eine Terz tiefer (an den Enden eine Quinte), Oberstimme eine Quarte höher.', 'La mélodie au milieu ; le faburden à la tierce inférieure (à la quinte aux extrémités), le dessus à la quarte supérieure.', 'Melodie uprostřed; faburden o tercii níž (na koncích o kvintu), vrchní hlas o kvartu výš.'],
  't35?': ['The melody in the tenor, the cantus in sixths above it (octaves at the ends), the bass beneath the tenor in turn a fifth and a third.', 'Melodie im Tenor, Cantus in Sexten darüber (an den Enden Oktaven), Bass unter dem Tenor abwechselnd Quinte und Terz.', 'La mélodie au ténor, le cantus en sixtes au-dessus (octaves aux extrémités), la basse sous le ténor tour à tour à la quinte et à la tierce.', 'Melodie v tenoru, cantus v sextách nad ním (na koncích oktávy), bas pod tenorem střídavě v kvintě a tercii.'],
  't10?': ['The melody in the bass, the cantus a tenth above, the tenor between them with the fifth and sixth in turn.', 'Melodie im Bass, Cantus eine Dezime darüber, dazwischen der Tenor abwechselnd in Quinte und Sexte.', 'La mélodie à la basse, le cantus à la dixième, le ténor entre les deux tour à tour à la quinte et à la sixte.', 'Melodie v basu, cantus o decimu výš, tenor mezi nimi střídavě v kvintě a sextě.'],
  'falso?': ['The melody on top, every chord on its root: the chordal recitation of the psalms.', 'Melodie oben, jeder Klang in Grundstellung: das akkordische Psalmrezitieren.', 'La mélodie au-dessus, chaque accord à l’état fondamental : la récitation harmonique des psaumes.', 'Melodie nahoře, každý akord v základním tvaru: akordická recitace žalmů.'],
  'free?': ['Free voices around the melody, in consonances and without consecutive fifths or octaves.', 'Freie Stimmen um die Melodie, in Konsonanzen und ohne Quint- oder Oktavparallelen.', 'Des voix libres autour de la mélodie, en consonances et sans quintes ni octaves consécutives.', 'Volné hlasy kolem melodie, v konsonancích a bez paralelních kvint a oktáv.'],
};
const LI = { en: 0, de: 1, fr: 2, cs: 3 };
export const say = k => (W[k] ? W[k][LI[getLang()] || 0] : k);
export const contraLabel = cfg => say(cfg.t);

/* ---------- the setting written into a link: cp=t:t35,nv:4 ---------- */
const NUMS = ['vi', 'iv', 'frame', 'florid', 'cad', 'nv', 'organ', 'dbl', 'fifth', 'seed'];
export const packContra = cfg => Object.keys(DEFAULTS).filter(k => k === 't' || cfg[k] !== DEFAULTS[k]).map(k => k + ':' + String(cfg[k]).replace(/ /g, '_')).join(',');
export function unpackContra(text) {
  const cfg = { ...DEFAULTS };
  String(text).split(',').forEach(q => {
    const [k, v] = q.split(':');
    if (!(k in DEFAULTS) || v == null) return;
    if (NUMS.includes(k)) { const n = parseInt(v, 10); if (n >= 0 && n < 100000) cfg[k] = n; } else cfg[k] = v.replace(/_/g, ' ').slice(0, 20);
  });
  return Object.prototype.hasOwnProperty.call(TECHNIQUES, cfg.t) ? cfg : null;
}

/* ---------- the window ----------
   api: { el, pop, current(), baseVoices(), outVoices(), set(cfg), keep(), sing() } */
let draft = { ...DEFAULTS };
export function buildContra(api) {
  const { el, pop } = api, on = api.current();
  if (on) draft = { ...on };
  const base = api.baseVoices();
  if (draft.vi >= base.length) draft.vi = 0;
  if (!on && base.length > 1) { const t = base.findIndex(v => /^Tenor/.test(v.name)); if (t >= 0) draft.vi = t; }
  const apply = ch => { Object.assign(draft, ch); api.set({ ...draft }); buildContra(api); };
  const row = (label, ...kids) => el('div', { class: 'row' }, label ? el('label', {}, label) : '', ...kids);
  const chip = (text, pressed, fn) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(!!pressed), onclick: fn }, text);
  const pick = (key, list) => list.map(([v, t]) => chip(t, on && draft[key] === v, () => apply({ [key]: v })));
  const toggle = key => chip(say(key), on && !!draft[key], () => apply({ [key]: on && draft[key] ? 0 : 1 }));
  const opts = TECHNIQUES[draft.t].opts, has = k => opts.includes(k);

  const select = el('select', { class: 'nm-in', 'aria-label': say('tech'), onchange: e => apply({ t: e.target.value, me: '' }) },
    on ? '' : el('option', { value: '', selected: true }, '—'),
    ...[[2, 'g2'], ['o', 'go'], [3, 'g3'], [4, 'g4']].map(([g, label]) => el('optgroup', { label: say(label) },
      ...Object.keys(TECHNIQUES).filter(k => TECHNIQUES[k].group === g).map(k => el('option', { value: k, selected: !!on && k === draft.t }, say(k))))));

  const body = [el('label', {}, say('tech'), select)];
  if (base.length > 1) body.push(el('label', {}, say('cf'), el('select', { class: 'nm-in', onchange: e => apply({ vi: +e.target.value, me: '' }) },
    ...base.map((v, i) => el('option', { value: i, selected: i === draft.vi }, v.name || String(i + 1))))));
  if (!on) body.push(el('p', { class: 'hint' }, say('intro')));
  else {
    body.push(el('p', { class: 'hint' }, say(draft.t + '?')));
    if (has('iv')) body.push(row(say('interval'), ...pick('iv', [[2, say('third')], [5, say('sixth')], [9, say('tenth')], [3, say('fourth')], [4, say('fifthI')], [7, say('octave')]])));
    if (has('dir')) body.push(row(say('place'), ...pick('dir', [['above', say('above')], ['below', say('below')]])));
    if (has('organ')) body.push(row(say('organ'), ...pick('organ', [[5, say('d5')], [4, say('d4')]])), row('', toggle('dbl')));
    if (has('nv')) body.push(row(say('voices'), ...pick('nv', [[3, '3'], [4, '4']])));
    if (has('bass')) body.push(row(say('bass'), ...pick('bass', [['strict', say('strict')], ['free', say('freeb')]])));
    const flags = [has('frame') && [2, 5, 9].includes(draft.iv) ? toggle('frame') : null, has('florid') ? toggle('florid') : null, has('fifth') ? toggle('fifth') : null,
      ['organum', 'oblique', 'drone'].includes(draft.t) ? null : toggle('cad')].filter(Boolean);
    if (flags.length) body.push(row('', ...flags));
    const names = api.outVoices();
    body.push(el('label', {}, say('you'), el('select', { class: 'nm-in', onchange: e => apply({ me: e.target.value }) },
      el('option', { value: '' }, say('listen')),
      ...names.map(v => el('option', { value: v.name, selected: v.name === draft.me }, v.name + (v.cf ? ' · ' + say('cf') : ''))))));
    if (draft.me) body.push(row('', ...pick('how', [['hide', say('hide')], ['mute', say('mute')]])));
  }
  const buttons = on ? [
    el('button', { type: 'button', class: 'chip', onclick: () => { api.set(null); pop.hidden = true; } }, say('off')),
    el('button', { type: 'button', class: 'chip', onclick: () => { pop.hidden = true; api.keep(); } }, say('keep')),
    has('again') || (draft.t === 't35' && (draft.nv === 4 || draft.bass === 'free')) ? el('button', { type: 'button', class: 'chip', onclick: () => apply({ seed: draft.seed + 1 }) }, say('again')) : '',
    el('button', { type: 'button', class: 'chip primary', onclick: () => { pop.hidden = true; api.sing(); } }, '▶ ' + say('sing'))] : [
    el('button', { type: 'button', class: 'chip primary', onclick: () => apply({}) }, say(draft.t) + ' →')];
  const keepScroll = pop.scrollTop;
  pop.replaceChildren(
    el('div', { class: 'clefpop-head' }, el('h3', {}, say('title')), el('button', { type: 'button', 'aria-label': say('close'), onclick: () => { pop.hidden = true; } }, '×')),
    el('div', { class: 'nm' }, ...body, el('div', { class: 'nm-go', style: 'flex-wrap:wrap' }, ...buttons)));
  pop.scrollTop = keepScroll;
}
