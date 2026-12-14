/* The window of the Contrapunto button: choose a technique, its options, and which part is yours. */
import { TECHNIQUES, DEFAULTS, VOICES, LAYS, layOf } from './contrapunto.js';
import { getLang } from './i18n.js';

/* English, German, French, Czech */
const W = {
  title: ['The other singers', 'Die anderen Sänger', 'Les autres chanteurs', 'Ostatní zpěváci'],
  intro: ['The computer adds voices to the melody by the rule you choose, and sings them with you.', 'Der Computer fügt der Melodie nach der gewählten Regel Stimmen hinzu und singt sie mit dir.', 'L’ordinateur ajoute des voix à la mélodie selon la règle choisie et les chante avec vous.', 'Počítač k melodii podle zvoleného pravidla přidá hlasy a zpívá je s vámi.'],
  tech: ['Technique', 'Technik', 'Technique', 'Technika'],
  cf: ['Cantus firmus', 'Cantus firmus', 'Cantus firmus', 'Cantus firmus'],
  ref: ['Reference voice', 'Bezugsstimme', 'Voix de référence', 'Referenční hlas'],
  'ref?': ['This piece has several voices. Which one should the model be built on? It is kept, the model’s voices are written to it, and the other voices of the piece are left out.', 'Das Stück ist mehrstimmig. Auf welche Stimme soll das Modell gebaut werden? Sie bleibt, die Stimmen des Modells werden zu ihr gesetzt, die übrigen Stimmen des Stücks entfallen.', 'Cette pièce a plusieurs voix. Sur laquelle construire le modèle ? Elle est gardée, les voix du modèle s’écrivent sur elle, et les autres voix de la pièce sont omises.', 'Skladba je vícehlasá. Na kterém hlasu má model stát? Ten zůstane, hlasy modelu se k němu připíšou a ostatní hlasy skladby se vynechají.'],
  pickref: ['Choose the reference voice first', 'Zuerst die Bezugsstimme wählen', 'Choisissez d’abord la voix de référence', 'Nejprve zvolte referenční hlas'],
  lay: ['The given voice lies', 'Die gegebene Stimme liegt', 'La voix donnée est', 'Daný hlas leží'],
  layTop: ['On top', 'Oben', 'En haut', 'Nahoře'], layMid: ['In the tenor', 'Im Tenor', 'Au ténor', 'V tenoru'], layLow: ['In the bass', 'Im Bass', 'À la basse', 'V basu'],
  t10top: ['On top: tenths below (lower Dezimensatz)', 'Oben: Dezimen darunter (unterer Dezimensatz)', 'En haut : dixièmes en dessous', 'Nahoře: decimy pod ním (spodní Dezimensatz)'],
  't10?top': ['The melody on top, the bassus a tenth beneath it (an octave at the ends), the tenor between them with the fifth and sixth above the bassus in turn: the lower Dezimensatz.', 'Melodie oben, der Bassus eine Dezime darunter (an den Enden eine Oktave), dazwischen der Tenor abwechselnd in Quinte und Sexte über dem Bassus: der untere Dezimensatz.', 'La mélodie au-dessus, la basse une dixième en dessous (une octave aux extrémités), le ténor entre les deux tour à tour à la quinte et à la sixte au-dessus de la basse.', 'Melodie nahoře, bassus o decimu níž (na koncích o oktávu), tenor mezi nimi střídavě v kvintě a sextě nad bassem: spodní Dezimensatz.'],
  't35?top': ['The melody on top, the tenor a sixth beneath it (an octave at the ends), the bass beneath the tenor in turn a fifth and a third.', 'Melodie oben, der Tenor eine Sexte darunter (an den Enden eine Oktave), der Bass unter dem Tenor abwechselnd Quinte und Terz.', 'La mélodie au-dessus, le ténor une sixte en dessous (une octave aux extrémités), la basse sous le ténor tour à tour à la quinte et à la tierce.', 'Melodie nahoře, tenor o sextu níž (na koncích o oktávu), bas pod tenorem střídavě v kvintě a tercii.'],
  't35?low': ['The melody in the bass, the tenor over it in turn a fifth and a third (an octave at the ends), the cantus a sixth above the tenor.', 'Melodie im Bass, der Tenor darüber abwechselnd Quinte und Terz (an den Enden eine Oktave), der Cantus eine Sexte über dem Tenor.', 'La mélodie à la basse, le ténor au-dessus tour à tour à la quinte et à la tierce (une octave aux extrémités), le cantus une sixte au-dessus du ténor.', 'Melodie v basu, tenor nad ní střídavě v kvintě a tercii (na koncích oktáva), cantus o sextu nad tenorem.'],
  t10low: ['In the bass: tenths above', 'Im Bass: Dezimen darüber', 'À la basse : dixièmes au-dessus', 'V basu: decimy nad ním'],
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
  gs: ['Species (one voice in shorter notes)', 'Gattungen (eine Stimme in kleineren Noten)', 'Espèces (une voix en valeurs plus brèves)', 'Druhy (jeden hlas v kratších notách)'],
  gc: ['Canon on the cantus firmus', 'Kanon über dem Cantus firmus', 'Canon sur le cantus firmus', 'Kánon nad cantus firmus'],
  sp2: ['Second species: two notes against one', '2. Gattung: zwei Noten gegen eine', '2e espèce : deux notes contre une', '2. druh: dvě noty proti jedné'],
  sp3: ['Third species: four notes against one', '3. Gattung: vier Noten gegen eine', '3e espèce : quatre notes contre une', '3. druh: čtyři noty proti jedné'],
  sp4: ['Fourth species: syncopes and suspensions', '4. Gattung: Synkopen und Vorhalte', '4e espèce : syncopes et retards', '4. druh: synkopy a průtahy'],
  canon: ['Canon (fuga) on the cantus firmus', 'Kanon (Fuga) über dem Cantus firmus', 'Canon (fuga) sur le cantus firmus', 'Kánon (fuga) nad cantus firmus'],
  'sp2?': ['Two notes against each note: the first consonant, the second consonant or a passing note.', 'Zwei Noten gegen jede Note: die erste konsonant, die zweite konsonant oder Durchgang.', 'Deux notes contre chaque note : la première consonante, la seconde consonante ou note de passage.', 'Dvě noty proti každé notě: první konsonantní, druhá konsonantní nebo průchodná.'],
  'sp3?': ['Four notes against each note: the first consonant, the others consonant or passing and neighbour notes by step.', 'Vier Noten gegen jede Note: die erste konsonant, die übrigen konsonant oder schrittweise Durchgänge und Nebennoten.', 'Quatre notes contre chaque note : la première consonante, les autres consonantes ou notes de passage et broderies par degrés.', 'Čtyři noty proti každé notě: první konsonantní, ostatní konsonantní nebo průchody a střídavé tóny krokem.'],
  'sp4?': ['Each note enters after the beat and is held over it: consonant, or a suspension that falls by step.', 'Jede Note setzt nach dem Schlag ein und wird übergebunden: konsonant oder ein Vorhalt, der schrittweise fällt.', 'Chaque note entre après le temps et se prolonge au-delà : consonante, ou retard qui descend par degré.', 'Každá nota nastupuje po době a přetrvá přes ni: konsonantně, nebo jako průtah, který klesne krokem.'],
  'canon?': ['Two voices sing one melody, the second (comes) after the first (dux), at the interval you choose, against the chant.', 'Zwei Stimmen singen eine Melodie, die zweite (Comes) nach der ersten (Dux), im gewählten Intervall, gegen den Choral.', 'Deux voix chantent une même mélodie, la seconde (comes) après la première (dux), à l’intervalle choisi, contre le plain-chant.', 'Dva hlasy zpívají jednu melodii, druhý (comes) po prvním (dux), v zvoleném intervalu, proti chorálu.'],
  dim: ['Diminution', 'Diminution', 'Diminution', 'Diminuce'],
  dim0: ['None', 'Keine', 'Aucune', 'Žádná'], dim1: ['Light', 'Leicht', 'Légère', 'Lehká'], dim2: ['Moderate', 'Mäßig', 'Modérée', 'Střední'], dim3: ['Rich', 'Reich', 'Riche', 'Bohatá'], dim4: ['Florid', 'Blühend', 'Fleurie', 'Květnatá'],
  'dim?': ['Passing notes only on the weak part of the beat, reached and left by step (transitus regularis), never on the beat; no figure makes fifths or octaves. Every added voice is diminished, the bassus too; only the given voice (the tenor, the cantus firmus) stays plain, and the structural notes still fall where the model puts them. The figures vary, with a minim rest now and then; no 4–3–4 above a held note.', 'Durchgänge nur auf dem leichten Taktteil, schrittweise erreicht und verlassen (transitus regularis), nie auf dem Schlag; keine Figur ergibt Quinten oder Oktaven. Alle hinzugefügten Stimmen werden diminuiert, auch der Bassus; nur die gegebene Stimme (der Tenor, der Cantus firmus) bleibt schlicht, und die Gerüsttöne stehen weiterhin dort, wo das Modell sie verlangt. Die Figuren wechseln, hin und wieder mit einer Minima-Pause; kein 4–3–4 über einer gehaltenen Note.', 'Notes de passage seulement sur la partie faible, atteintes et quittées par degré (transitus regularis), jamais sur le temps ; aucune figure ne donne de quintes ni d’octaves. Toutes les voix ajoutées sont diminuées, la basse aussi ; seule la voix donnée (le ténor, le cantus firmus) reste simple, et les notes structurelles tombent toujours là où le modèle les place. Les figures varient, avec de temps à autre un soupir de minime ; pas de 4–3–4 au-dessus d’une note tenue.', 'Průchodné tóny jen na lehké části doby, dosažené a opuštěné krokem (transitus regularis), nikdy na době; žádná figura nevytvoří kvinty ani oktávy. Diminuují se všechny přidané hlasy, i bassus; jen daný hlas (tenor, cantus firmus) zůstává prostý a kostrové tóny stojí tam, kde je model žádá. Figury se střídají, občas s minimovou pauzou; žádné 4–3–4 nad drženým tónem.'],
  figs: ['Intervals to the cantus firmus', 'Intervalle zum Cantus firmus', 'Intervalles avec le cantus firmus', 'Intervaly k cantus firmus'],
  ci: ['Canon at the', 'Kanon in der', 'Canon à la', 'Kánon v'],
  fol: ['The comes enters', 'Der Comes setzt ein', 'Le comes entre', 'Comes nastupuje'],
  cd: ['After (chant notes)', 'Nach (Choralnoten)', 'Après (notes du chant)', 'Po (notách chorálu)'],
  cr: ['Rhythm', 'Rhythmus', 'Rythme', 'Rytmus'], cr1: ['Note against note', 'Note gegen Note', 'Note contre note', 'Nota proti notě'], cr2: ['Two against one', 'Zwei gegen eine', 'Deux contre une', 'Dvě proti jedné'],
  cr3: ['Three against one (perfect brevis)', 'Drei gegen eine (perfekte Brevis)', 'Trois contre une (brève parfaite)', 'Tři proti jedné (perfektní brevis)'],
  cr4: ['Four against one (minims)', 'Vier gegen eine (Minimen)', 'Quatre contre une (minimes)', 'Čtyři proti jedné (minimy)'],
  'cr?': ['Two semibreves or four minims to the brevis read the chant in tempus imperfectum; three semibreves to the brevis in tempus perfectum (O).', 'Zwei Semibreven oder vier Minimen auf die Brevis lesen den Choral im Tempus imperfectum, drei Semibreven im Tempus perfectum (O).', 'Deux semi-brèves ou quatre minimes par brève lisent le chant en tempus imperfectum ; trois semi-brèves en tempus perfectum (O).', 'Dvě semibrevis nebo čtyři minimy na brevis čtou chorál v tempus imperfectum, tři semibrevis v tempus perfectum (O).'],
  'cp?': ['A fraction: the comes enters after part of a chant note, one or more minims (M) or semibreves (S) after the dux, as in improvised canons; 1 to 4: after whole chant notes.', 'Ein Bruch: Der Comes setzt nach einem Teil der Choralnote ein, eine oder mehrere Minimen (M) oder Semibreven (S) nach dem Dux, wie in improvisierten Kanons; 1 bis 4: nach ganzen Choralnoten.', 'Une fraction : le comes entre après une partie de la note du chant, une ou plusieurs minimes (M) ou semi-brèves (S) après le dux, comme dans les canons improvisés ; 1 à 4 : après des notes entières du chant.', 'Zlomek: comes nastoupí po části noty chorálu, jednu či více minim (M) nebo semibrevis (S) po duxu, jako v improvizovaných kánonech; 1 až 4: po celých notách chorálu.'],
  fx: ['Free voices beside it', 'Freie Stimmen dazu', 'Voix libres en plus', 'Volné hlasy navíc'],
  pos: ['The canon lies', 'Der Kanon liegt', 'Le canon est', 'Kánon leží'], around: ['Around', 'Ringsum', 'Autour', 'Kolem'],
  end: ['Ending', 'Schluss', 'Fin', 'Závěr'], endauto: ['Cadence, or a coda if needed', 'Kadenz, sonst eine Coda', 'Cadence, ou une coda s’il le faut', 'Kadence, nebo coda, je-li třeba'],
  endfree: ['Free cadence', 'Freie Kadenz', 'Cadence libre', 'Volná kadence'], endcoda: ['Always a coda', 'Immer eine Coda', 'Toujours une coda', 'Vždy coda'],
  dux: ['dux', 'Dux', 'dux', 'dux'], comes: ['comes', 'Comes', 'comes', 'comes'], freev: ['free voice', 'freie Stimme', 'voix libre', 'volný hlas'],
  warn: [' places could not keep every rule: try another interval, delay or version.', ' Stellen konnten nicht alle Regeln einhalten: anderes Intervall, anderen Abstand oder andere Fassung versuchen.', ' endroits n’ont pu respecter toutes les règles : essayez un autre intervalle, un autre délai ou une autre version.', ' míst nesplňuje všechna pravidla: zkuste jiný interval, odstup nebo verzi.'],
  more: ['How it works', 'Wie es funktioniert', 'Comment ça marche', 'Jak to funguje'],
  'par!': ['The oldest way of singing in two parts by ear: the added voice shadows the chant at one interval. Fourths, fifths and octaves are the parallel organum of the ninth century; thirds, sixths and tenths sound fuller, but each phrase should open and close on a perfect consonance (unison, fifth or octave).', 'Die älteste Art, nach Gehör zweistimmig zu singen: Die neue Stimme begleitet den Choral in einem festen Intervall. Quarten, Quinten und Oktaven sind das Parallelorganum des 9. Jahrhunderts; Terzen, Sexten und Dezimen klingen voller, doch jede Phrase sollte auf einer perfekten Konsonanz (Einklang, Quinte, Oktave) beginnen und schließen.', 'La plus ancienne manière de chanter à deux voix d’oreille : la voix ajoutée suit le chant à un intervalle fixe. Quartes, quintes et octaves forment l’organum parallèle du IXe siècle ; tierces, sixtes et dixièmes sonnent plus pleines, mais chaque phrase doit commencer et finir sur une consonance parfaite (unisson, quinte ou octave).', 'Nejstarší způsob dvojhlasého zpěvu podle sluchu: přidaný hlas provází chorál v pevném intervalu. Kvarty, kvinty a oktávy jsou paralelní organum 9. století; tercie, sexty a decimy znějí plněji, ale každá fráze má začít a skončit dokonalou konsonancí (unisono, kvinta, oktáva).'],
  'gymel!': ['Gymel (cantus gemellus, “twin song”) is the fifteenth-century English way of singing in thirds: the voices part from a unison, move in thirds, and meet again on the unison or octave at the cadence. Thirds are imperfect consonances and may follow one another; perfect consonances may not.', 'Gymel (cantus gemellus, „Zwillingsgesang“) ist die englische Art des 15. Jahrhunderts, in Terzen zu singen: Die Stimmen lösen sich aus dem Einklang, gehen in Terzen und treffen sich in der Kadenz wieder im Einklang oder in der Oktave. Terzen sind imperfekte Konsonanzen und dürfen aufeinander folgen, perfekte nicht.', 'Le gymel (cantus gemellus, « chant jumeau ») est la manière anglaise du XVe siècle de chanter en tierces : les voix quittent l’unisson, avancent en tierces et se retrouvent à l’unisson ou à l’octave à la cadence. Les tierces, consonances imparfaites, peuvent se suivre ; les consonances parfaites non.', 'Gymel (cantus gemellus, „dvojčí zpěv“) je anglický způsob zpěvu v terciích z 15. století: hlasy se rozejdou z unisona, postupují v terciích a v kadenci se znovu setkají v unisonu či oktávě. Tercie jsou nedokonalé konsonance a smějí jít po sobě, dokonalé ne.'],
  'discant!': ['Discantus: a newly invented voice, one note against each note of the chant, as the treatises teach from the thirteenth century to Tinctoris (1477). Every note is a consonance; perfect consonances may not follow one another in parallel; contrary motion is preferred; each phrase ends in a clausula, the voices moving by step in contrary motion from a sixth to an octave (or a third to a unison).', 'Discantus: eine neu erfundene Stimme, Note gegen Note zum Choral, wie es die Traktate vom 13. Jahrhundert bis Tinctoris (1477) lehren. Jede Note ist konsonant; perfekte Konsonanzen dürfen nicht parallel aufeinander folgen; Gegenbewegung wird bevorzugt; jede Phrase endet mit einer Klausel, in der die Stimmen schrittweise in Gegenbewegung von der Sexte in die Oktave (oder von der Terz in den Einklang) gehen.', 'Discantus : une voix nouvelle, note contre note avec le chant, comme l’enseignent les traités du XIIIe siècle à Tinctoris (1477). Chaque note est une consonance ; les consonances parfaites ne peuvent se suivre en parallèle ; le mouvement contraire est préféré ; chaque phrase finit par une clausule, les voix allant par degrés en mouvement contraire de la sixte à l’octave (ou de la tierce à l’unisson).', 'Discantus: nově vymyšlený hlas, nota proti notě chorálu, jak učí traktáty od 13. století po Tinctorise (1477). Každá nota je konsonance; dokonalé konsonance nesmějí jít paralelně po sobě; přednost má protipohyb; každá fráze končí klauzulí, v níž hlasy krokem v protipohybu přejdou ze sexty do oktávy (nebo z tercie do unisona).'],
  'syn!': ['Syncopation: the added voice is held over while the cantus firmus moves, so that it becomes dissonant on the beat and then resolves down by step: 7–6 above the chant, 2–3 below it. This is the most expressive figure of the old counterpoint and the heart of every cadence.', 'Synkope: Die neue Stimme wird übergebunden, während der Cantus firmus weitergeht, wird so auf dem Schlag dissonant und löst schrittweise abwärts auf: 7–6 über dem Choral, 2–3 darunter. Die ausdrucksvollste Figur des alten Kontrapunkts und das Herz jeder Kadenz.', 'Syncope : la voix ajoutée est prolongée pendant que le cantus firmus avance ; elle devient dissonante sur le temps puis se résout en descendant par degré : 7–6 au-dessus du chant, 2–3 en dessous. C’est la figure la plus expressive de l’ancien contrepoint et le cœur de toute cadence.', 'Synkopa: přidaný hlas se přidrží, zatímco cantus firmus postoupí; na době tak vznikne disonance, která se rozvede krokem dolů: 7–6 nad chorálem, 2–3 pod ním. Nejvýraznější figura starého kontrapunktu a srdce každé kadence.'],
  's56!': ['Over each note of the chant the voice first takes the fifth, then moves to the sixth. The 5–6 turns parallel motion, which would give forbidden fifths, into a lawful chain of fifths and sixths: a pattern of the improvisation manuals (sortisatio) from the fifteenth century on.', 'Über jeder Choralnote nimmt die Stimme zuerst die Quinte, dann die Sexte. Das 5–6 verwandelt Parallelbewegung, die verbotene Quinten ergäbe, in eine erlaubte Kette von Quinten und Sexten: ein Modell der Improvisationslehren (sortisatio) seit dem 15. Jahrhundert.', 'Sur chaque note du chant, la voix prend d’abord la quinte, puis passe à la sixte. Le 5–6 transforme un mouvement parallèle, qui donnerait des quintes interdites, en une chaîne permise de quintes et de sixtes : un modèle des manuels d’improvisation (sortisatio) dès le XVe siècle.', 'Nad každou notou chorálu vezme hlas nejprve kvintu, pak přejde do sexty. Postup 5–6 mění paralelní pohyb, který by dal zakázané kvinty, v dovolený řetěz kvint a sext: model improvizačních příruček (sortisatio) od 15. století.'],
  'sp2!': ['Second species (Fux, Gradus ad Parnassum, 1725, codifying much older practice): two notes against each note of the cantus firmus. The first, on the beat, is consonant; the second may be dissonant only as a passing note between two consonances, reached and left by step in the same direction. The last note is whole.', 'Zweite Gattung (Fux, Gradus ad Parnassum, 1725, nach viel älterer Praxis): zwei Noten gegen jede Note des Cantus firmus. Die erste, auf dem Schlag, ist konsonant; die zweite darf nur als Durchgang zwischen zwei Konsonanzen dissonieren, schrittweise in derselben Richtung erreicht und verlassen. Die letzte Note ist ganz.', 'Deuxième espèce (Fux, Gradus ad Parnassum, 1725, d’après une pratique bien plus ancienne) : deux notes contre chaque note du cantus firmus. La première, sur le temps, est consonante ; la seconde ne peut être dissonante que comme note de passage entre deux consonances, atteinte et quittée par degré dans le même sens. La dernière note est entière.', 'Druhý druh (Fux, Gradus ad Parnassum, 1725, podle mnohem starší praxe): dvě noty proti každé notě cantus firmus. První, na době, je konsonantní; druhá smí být disonantní jen jako průchod mezi dvěma konsonancemi, dosažený a opuštěný krokem týmž směrem. Poslední nota je celá.'],
  'sp3!': ['Third species: four notes against each note. The first quarter is consonant; the others may be dissonant only as passing or neighbour notes, reached and left by step. No note is repeated, leaps go only to consonances, and no fifths or octaves follow one another, from note to note or from beat to beat.', 'Dritte Gattung: vier Noten gegen jede Note. Das erste Viertel ist konsonant; die übrigen dürfen nur als Durchgänge oder Nebennoten dissonieren, schrittweise erreicht und verlassen. Keine Note wird wiederholt, Sprünge gehen nur in Konsonanzen, und keine Quinten oder Oktaven folgen aufeinander, weder von Note zu Note noch von Schlag zu Schlag.', 'Troisième espèce : quatre notes contre chaque note. La première est consonante ; les autres ne peuvent être dissonantes que comme notes de passage ou broderies, atteintes et quittées par degré. Aucune note n’est répétée, les sauts ne vont qu’à des consonances, et aucune quinte ni octave ne se suit, de note à note ni de temps à temps.', 'Třetí druh: čtyři noty proti každé notě. První je konsonantní; ostatní smějí být disonantní jen jako průchody či střídavé tóny, dosažené a opuštěné krokem. Žádná nota se neopakuje, skoky vedou jen do konsonancí a nenásledují po sobě kvinty ani oktávy, od noty k notě ani od doby k době.'],
  'sp4!': ['Fourth species: the voice is shifted by half a note, each note tied over the beat. Held over, it is either consonant, or a suspension that falls by step to a consonance: 7–6, 4–3 and 9–8 above, 2–3 below. The chain of suspensions leads to the cadence: 7–6–8 above, 2–3–1 below.', 'Vierte Gattung: Die Stimme ist um eine halbe Note verschoben, jede Note über den Schlag gebunden. Übergebunden ist sie konsonant oder ein Vorhalt, der schrittweise in eine Konsonanz fällt: 7–6, 4–3 und 9–8 oben, 2–3 unten. Die Kette der Vorhalte führt in die Kadenz: 7–6–8 oben, 2–3–1 unten.', 'Quatrième espèce : la voix est décalée d’une demi-note, chaque note liée par-dessus le temps. Prolongée, elle est consonante, ou un retard qui descend par degré vers une consonance : 7–6, 4–3 et 9–8 au-dessus, 2–3 en dessous. La chaîne de retards mène à la cadence : 7–6–8 au-dessus, 2–3–1 en dessous.', 'Čtvrtý druh: hlas je posunut o půl noty, každá nota přivázána přes dobu. Přidržená je buď konsonantní, nebo průtah, který krokem klesne do konsonance: 7–6, 4–3 a 9–8 nahoře, 2–3 dole. Řetěz průtahů vede do kadence: 7–6–8 nahoře, 2–3–1 dole.'],
  'organum!': ['Parallel organum as described in Musica enchiriadis (c. 900): the vox organalis doubles the chant a fourth or a fifth below, and either voice may be doubled at the octave, giving three or four voices in parallel perfect consonances.', 'Parallelorganum nach der Musica enchiriadis (um 900): Die Vox organalis verdoppelt den Choral eine Quarte oder Quinte tiefer, und jede Stimme kann oktaviert werden; so entstehen drei oder vier Stimmen in parallelen perfekten Konsonanzen.', 'Organum parallèle d’après la Musica enchiriadis (vers 900) : la vox organalis double le chant à la quarte ou à la quinte inférieure, et chaque voix peut être doublée à l’octave, ce qui donne trois ou quatre voix en consonances parfaites parallèles.', 'Paralelní organum podle Musica enchiriadis (kolem 900): vox organalis zdvojuje chorál o kvartu či kvintu níž a každý hlas lze zdvojit v oktávě; vznikají tak tři či čtyři hlasy v paralelních dokonalých konsonancích.'],
  'oblique!': ['In the oblique organum of Musica enchiriadis and Guido’s Micrologus (c. 1026) the organal voice starts in unison and stays on its boundary note (it may not go below C, F or G, avoiding the tritone) while the chant rises; then it follows at the fourth and returns to the unison at the end of the phrase: the occursus.', 'Im schweifenden Organum der Musica enchiriadis und von Guidos Micrologus (um 1026) beginnt die Organalstimme im Einklang und bleibt auf ihrem Grenzton (sie darf nicht unter C, F oder G sinken, um den Tritonus zu meiden), während der Choral steigt; dann folgt sie in der Quarte und kehrt am Phrasenende in den Einklang zurück: der Occursus.', 'Dans l’organum oblique de la Musica enchiriadis et du Micrologus de Gui d’Arezzo (vers 1026), la voix organale part de l’unisson et reste sur sa note limite (elle ne descend pas sous do, fa ou sol, pour éviter le triton) tandis que le chant monte ; puis elle suit à la quarte et revient à l’unisson en fin de phrase : l’occursus.', 'V šikmém organu Musica enchiriadis a Guidova Micrologu (kolem 1026) začíná organální hlas v unisonu a zůstává na své hraniční notě (nesmí klesnout pod C, F nebo G, aby se vyhnul tritónu), zatímco chorál stoupá; pak jde v kvartě a na konci fráze se vrací do unisona: occursus.'],
  'drone!': ['A drone (bourdon, ison) sustains the final of the mode under the chant, as in Byzantine chant, in folk practice and on the organ. With the fifth added, the open fifth frames the mode.', 'Ein Bordun (Ison) hält die Finalis des Modus unter dem Choral aus, wie im byzantinischen Gesang, in der Volksmusik und auf der Orgel. Mit der Quinte rahmt die leere Quinte den Modus.', 'Un bourdon (ison) tient la finale du mode sous le chant, comme dans le chant byzantin, la pratique populaire et à l’orgue. Avec la quinte, la quinte à vide encadre le mode.', 'Bordun (ison) drží pod chorálem finálu modu, jako v byzantském zpěvu, v lidové praxi a na varhanách. S přidanou kvintou rámuje modus prázdná kvinta.'],
  'fauxbourdon!': ['Fauxbourdon (Du Fay, c. 1430): the chant on top, a tenor written a sixth below it that closes on the octave; the third voice is not written but sung throughout a fourth below the top. The result is a chain of 6/3 sounds opening into 8/5 at the cadences.', 'Fauxbourdon (Du Fay, um 1430): der Choral oben, darunter ein notierter Tenor in Sexten, der in der Oktave schließt; die dritte Stimme wird nicht notiert, sondern durchweg eine Quarte unter der Oberstimme gesungen. So entsteht eine Kette von Sextakkorden, die sich in den Kadenzen zu 8/5 öffnen.', 'Faux-bourdon (Du Fay, vers 1430) : le chant au-dessus, un ténor écrit à la sixte inférieure qui conclut à l’octave ; la troisième voix n’est pas écrite mais chantée constamment une quarte sous le dessus. Il en résulte une chaîne d’accords 6/3 qui s’ouvrent en 8/5 aux cadences.', 'Fauxbourdon (Du Fay, kolem 1430): chorál nahoře, pod ním zapsaný tenor v sextách, který končí oktávou; třetí hlas se nezapisuje, zpívá se stále o kvartu pod vrchním hlasem. Vzniká řetěz sextakordů, které se v kadencích otevírají do 8/5.'],
  'faburden!': ['English faburden: the chant in the middle voice; the faburden a third below it (a fifth at the beginning and end of phrases), the treble a fourth above. The English counterpart of fauxbourdon, improvised “by sight” in the fifteenth century.', 'Englischer Faburden: der Choral in der Mittelstimme; der Faburden eine Terz darunter (am Anfang und Ende der Phrasen eine Quinte), die Oberstimme eine Quarte darüber. Das englische Gegenstück zum Fauxbourdon, im 15. Jahrhundert „by sight“ improvisiert.', 'Faburden anglais : le chant à la voix médiane ; le faburden une tierce en dessous (une quinte au début et à la fin des phrases), le dessus une quarte au-dessus. L’équivalent anglais du faux-bourdon, improvisé « by sight » au XVe siècle.', 'Anglický faburden: chorál ve středním hlasu; faburden o tercii níž (na začátku a konci frází o kvintu), vrchní hlas o kvartu výš. Anglický protějšek fauxbourdonu, improvizovaný v 15. století „by sight“.'],
  't35!': ['The 3–5 model of the early sixteenth century (Guilielmus Monachus and others): the chant in the tenor, the cantus a sixth above (an octave at the ends), the bass beneath the tenor alternately a fifth and a third. Altus, second cantus and second altus take the remaining notes of each sound (root, third, fifth), first the note the sound still lacks, never in parallel fifths or octaves.', 'Der 3-5-Satz des frühen 16. Jahrhunderts (Guilielmus Monachus u. a.): der Choral im Tenor, der Cantus eine Sexte darüber (an den Enden eine Oktave), der Bass unter dem Tenor abwechselnd in Quinte und Terz. Altus, zweiter Cantus und zweiter Altus nehmen die übrigen Töne jedes Klangs (Grundton, Terz, Quinte), zuerst den, der dem Klang noch fehlt, nie in Quint- oder Oktavparallelen.', 'Le modèle 3–5 du début du XVIe siècle (Guilielmus Monachus et d’autres) : le chant au ténor, le cantus une sixte au-dessus (une octave aux extrémités), la basse sous le ténor tour à tour à la quinte et à la tierce. Altus, second cantus et second altus prennent les autres notes de chaque accord (fondamentale, tierce, quinte), d’abord celle qui manque encore, jamais en quintes ou octaves parallèles.', 'Model 3–5 z počátku 16. století (Guilielmus Monachus a další): chorál v tenoru, cantus o sextu výš (na koncích oktáva), bas pod tenorem střídavě v kvintě a tercii. Altus, druhý cantus a druhý altus berou zbylé tóny každého souzvuku (základ, tercie, kvinta), nejprve ten, který souzvuku ještě chybí, nikdy v paralelních kvintách či oktávách.'],
  't10!': ['Guilielmus Monachus’ model in tenths: the chant in the bass, the cantus in parallel tenths above it, the tenor between them alternately on the fifth and the sixth above the bass. Tenths are imperfect and may run in parallel; the alternation 5–6 avoids consecutive fifths.', 'Das Dezimenmodell des Guilielmus Monachus: der Choral im Bass, der Cantus in parallelen Dezimen darüber, der Tenor dazwischen abwechselnd auf Quinte und Sexte über dem Bass. Dezimen sind imperfekt und dürfen parallel laufen; der Wechsel 5–6 vermeidet Quintparallelen.', 'Le modèle en dixièmes de Guilielmus Monachus : le chant à la basse, le cantus en dixièmes parallèles au-dessus, le ténor entre les deux tour à tour à la quinte et à la sixte de la basse. Les dixièmes, imparfaites, peuvent être parallèles ; l’alternance 5–6 évite les quintes consécutives.', 'Decimový model Guilielma Monacha: chorál v basu, cantus v paralelních decimách nad ním, tenor mezi nimi střídavě na kvintě a sextě nad basem. Decimy jsou nedokonalé a smějí jít paralelně; střídání 5–6 brání kvintovým paralelám.'],
  'falso!': ['Falsobordone (Italy and Spain, from about 1480): the psalm tone in the top voice, set in four voices with every chord in root position; the reciting note is held as one sound and the cadences ornamented.', 'Falsobordone (Italien und Spanien, ab etwa 1480): der Psalmton in der Oberstimme, vierstimmig gesetzt, jeder Klang in Grundstellung; der Rezitationston wird als ein Klang gehalten, die Kadenzen verziert.', 'Falsobordone (Italie et Espagne, à partir de 1480 environ) : le ton psalmodique au dessus, à quatre voix, chaque accord à l’état fondamental ; la corde de récitation est tenue comme un seul accord, les cadences ornées.', 'Falsobordone (Itálie a Španělsko, asi od 1480): žalmový nápěv ve vrchním hlasu, čtyřhlasně, každý akord v základním tvaru; recitační tón se drží jako jeden souzvuk, kadence se zdobí.'],
  'free!': ['Free counterpoint in three to six voices: each voice is invented note against note with all the rules of consonance and voice leading. No dissonance on the beat, no consecutive fifths or octaves between any two voices, and each further voice takes the note the sound still lacks.', 'Freier Kontrapunkt in drei bis sechs Stimmen: Jede Stimme wird Note gegen Note nach allen Regeln von Konsonanz und Stimmführung erfunden. Keine Dissonanz auf dem Schlag, keine Quint- oder Oktavparallelen zwischen zwei Stimmen, und jede weitere Stimme nimmt den Ton, der dem Klang noch fehlt.', 'Contrepoint libre à trois à six voix : chaque voix est inventée note contre note selon toutes les règles de consonance et de conduite des voix. Aucune dissonance sur le temps, ni quintes ni octaves consécutives entre deux voix, et chaque voix ajoutée prend la note qui manque encore à l’accord.', 'Volný kontrapunkt ve třech až šesti hlasech: každý hlas se vymýšlí nota proti notě podle všech pravidel konsonance a vedení hlasů. Žádná disonance na době, žádné paralelní kvinty či oktávy mezi dvěma hlasy a každý další hlas bere tón, který souzvuku ještě chybí.'],
  'canon!': ['A canon (fuga) on the cantus firmus, as sixteenth-century singers improvised it (Lusitano, Montanos, Cerreto): the dux invents a melody against the chant, and the comes repeats it exactly a set number of chant notes later at the chosen interval. Each note of the dux must work three times: against the chant now, against the comes, and again when the comes sings it against later notes of the chant. In two, three or four notes against one (semibreves against an imperfect or a perfect brevis, minims against a brevis) the notes after the first may pass by step, and a held note may be a suspension. The comes may also follow after only part of a chant note, one minim or one semibreve, the canon of the improvisers at the minima or semibrevis. Free voices may be added beside the canon. Phrases close on perfect consonances; where the strict canon cannot cadence at the end, the chant holds its last note while the comes finishes (a coda). Where a note would break a rule, the canon rests instead: a rest is consonant with everything, and the comes rests at the same place.', 'Ein Kanon (Fuga) über dem Cantus firmus, wie ihn Sänger des 16. Jahrhunderts improvisierten (Lusitano, Montanos, Cerreto): Der Dux erfindet eine Melodie gegen den Choral, der Comes wiederholt sie genau, einige Choralnoten später, im gewählten Intervall. Jede Note des Dux muss dreimal stimmen: jetzt gegen den Choral, gegen den Comes, und noch einmal, wenn der Comes sie gegen spätere Choralnoten singt. Bei zwei, drei oder vier Noten gegen eine (Semibreven gegen eine imperfekte oder perfekte Brevis, Minimen gegen eine Brevis) dürfen die Noten nach der ersten schrittweise durchgehen, und eine übergebundene Note kann ein Vorhalt sein. Der Comes kann auch schon nach einem Teil der Choralnote folgen, einer Minima oder einer Semibrevis: der Kanon der Improvisatoren ad minimam oder ad semibrevem. Freie Stimmen können dazukommen. Die Phrasen schließen auf perfekten Konsonanzen; kann der strenge Kanon am Ende nicht kadenzieren, hält der Choral seine letzte Note, bis der Comes fertig ist (eine Coda). Wo eine Note eine Regel bräche, pausiert der Kanon stattdessen: Die Pause ist immer konsonant, und der Comes pausiert an derselben Stelle.', 'Un canon (fuga) sur le cantus firmus, tel que l’improvisaient les chanteurs du XVIe siècle (Lusitano, Montanos, Cerreto) : le dux invente une mélodie contre le chant, et le comes la répète exactement quelques notes plus tard, à l’intervalle choisi. Chaque note du dux doit convenir trois fois : contre le chant maintenant, contre le comes, et de nouveau quand le comes la chante contre des notes ultérieures du chant. En deux, trois ou quatre notes contre une (semi-brèves contre une brève imparfaite ou parfaite, minimes contre une brève), les notes après la première peuvent passer par degré, et une note prolongée peut être un retard. Le comes peut aussi suivre après une partie seulement de la note du chant, une minime ou une semi-brève : le canon des improvisateurs à la minime ou à la semi-brève. Des voix libres peuvent s’ajouter. Les phrases finissent sur des consonances parfaites ; si le canon strict ne peut cadencer à la fin, le chant tient sa dernière note pendant que le comes termine (une coda). Là où une note enfreindrait une règle, le canon se tait : le silence est toujours consonant, et le comes se tait au même endroit.', 'Kánon (fuga) nad cantus firmus, jak jej improvizovali zpěváci 16. století (Lusitano, Montanos, Cerreto): dux vymýšlí melodii proti chorálu a comes ji přesně opakuje o několik not chorálu později v zvoleném intervalu. Každá nota duxu musí obstát třikrát: teď proti chorálu, proti comitovi a znovu, až ji comes zazpívá proti pozdějším notám chorálu. Při dvou, třech nebo čtyřech notách proti jedné (semibrevis proti nedokonalé či dokonalé brevis, minimy proti brevis) smějí noty po první projít krokem a přidržená nota může být průtahem. Comes může následovat i jen po části noty chorálu, po jedné minimě nebo semibrevis: kánon improvizátorů na minimu či semibrevis. Lze přidat volné hlasy. Fráze končí dokonalými konsonancemi; nemůže-li přísný kánon na konci kadencovat, chorál drží poslední notu, dokud comes nedozpívá (coda). Kde by nota porušila pravidlo, kánon místo ní pauzuje: pauza je vždy konsonantní a comes pauzuje na stejném místě.'],
};
/* Spanish: the fifth column of every entry above */
const W_ES = {
  "ref": "Voz de referencia",
  "ref?": "Esta pieza tiene varias voces. ¿Sobre cuál debe construirse el modelo? Esa voz se conserva, las voces del modelo se escriben sobre ella y las demás voces de la pieza se omiten.",
  "pickref": "Elige primero la voz de referencia",
  "lay": "La voz dada está",
  "layTop": "Arriba",
  "layMid": "En el tenor",
  "layLow": "En el bajo",
  "t10top": "Arriba: décimas por debajo (Dezimensatz inferior)",
  "t10?top": "La melodía arriba, el bassus una décima por debajo (una octava al final), el tenor entre ambos alternando la quinta y la sexta sobre el bassus: el Dezimensatz inferior.",
  "t35?top": "La melodía arriba, el tenor una sexta por debajo (una octava al final), el bajo bajo el tenor alternando quinta y tercera.",
  "t35?low": "La melodía en el bajo, el tenor encima alternando quinta y tercera (una octava al final), el cantus una sexta por encima del tenor.",
  "t10low": "En el bajo: décimas por encima",
  "title": "Los otros cantores",
  "intro": "El ordenador añade voces a la melodía según la regla que elijas, y las canta contigo.",
  "tech": "Técnica",
  "cf": "Cantus firmus",
  "g2": "Dos voces",
  "go": "Organum y bordón",
  "g3": "Tres voces",
  "g4": "Cuatro voces y libre",
  "interval": "Intervalo",
  "third": "3.ª",
  "sixth": "6.ª",
  "tenth": "10.ª",
  "fourth": "4.ª",
  "fifthI": "5.ª",
  "octave": "8.ª",
  "place": "Nueva voz",
  "above": "Arriba",
  "below": "Abajo",
  "frame": "Empezar y terminar en una consonancia perfecta",
  "florid": "Disminuida (notas de paso)",
  "cad": "Sostenidos en las cadencias",
  "voices": "Voces",
  "bass": "Bassus",
  "strict": "3 y 5 estrictamente alternadas",
  "freeb": "3 o 5 según pida la línea",
  "organ": "Voz organal",
  "d4": "una cuarta por debajo",
  "d5": "una quinta por debajo",
  "dbl": "Doblada a la octava",
  "fifth": "Bordón con quinta",
  "you": "Tu parte",
  "listen": "Ninguna: quiero oírlas todas",
  "hide": "Oculta: improvísala",
  "mute": "Visible: cántala leyendo las notas",
  "off": "Quitar las voces",
  "again": "Otra versión",
  "keep": "Guardar como pieza mía",
  "sing": "Cantar",
  "close": "Cerrar",
  "edit": "Se han quitado las voces añadidas para que puedas editar tu melodía.",
  "par": "Voz paralela (Schienensatz)",
  "gymel": "Gymel",
  "discant": "Discanto, nota contra nota",
  "syn": "Síncopas: 7–6 arriba, 2–3 abajo",
  "s56": "5–6 arriba",
  "organum": "Organum paralelo",
  "oblique": "Organum oblicuo con occursus",
  "drone": "Bordón",
  "fauxbourdon": "Fauxbourdon",
  "faburden": "Faburden inglés",
  "t35": "Modelo 3–5 (bajo en terceras y quintas)",
  "t10": "Décimas paralelas con 5–6",
  "falso": "Fabordón (cuatro voces)",
  "free": "Contrapunto libre",
  "par?": "Una voz se mueve con el cantus firmus a una distancia fija. Con terceras, sextas y décimas puede empezar y terminar cada frase en una consonancia perfecta.",
  "gymel?": "Canto gemelo: terceras, desde el unísono y de vuelta a él.",
  "discant?": "Una voz libre de consonancias: se prefiere el movimiento contrario, sin quintas ni octavas consecutivas, sin quinta ni octava alcanzada por movimiento directo (quintas y octavas ocultas), y una clausula al final.",
  "syn?": "Donde el cantus firmus baja por grado, la nueva voz mantiene su nota y resuelve: 7–6 arriba, 2–3 abajo.",
  "s56?": "Sobre cada nota, primero la quinta y luego la sexta.",
  "organum?": "Musica enchiriadis: la voz organal sigue a la cuarta o a la quinta; puede doblarse a la octava.",
  "oblique?": "Las voces parten del unísono; la voz organal no baja de su nota límite (do, fa o sol), y se reencuentran al final de la frase.",
  "drone?": "La final de la melodía sostenida por debajo de ella.",
  "fauxbourdon?": "La melodía arriba; el tenor una sexta por debajo (una octava al final de las frases), el contratenor siempre una cuarta por debajo de la voz superior.",
  "faburden?": "La melodía en medio; el faburden una tercera por debajo (una quinta al final), el treble una cuarta por encima.",
  "t35?": "La melodía en el tenor, el cantus en sextas por encima (octavas al final), el bajo bajo el tenor alternando quinta y tercera.",
  "t10?": "La melodía en el bajo, el cantus una décima por encima, el tenor entre ambos alternando quinta y sexta.",
  "falso?": "La melodía arriba, cada acorde en estado fundamental: la recitación acordal de los salmos.",
  "free?": "Voces libres alrededor de la melodía, en consonancias y sin quintas ni octavas consecutivas.",
  "gs": "Especies (una voz en notas más breves)",
  "gc": "Canon sobre el cantus firmus",
  "sp2": "Segunda especie: dos notas contra una",
  "sp3": "Tercera especie: cuatro notas contra una",
  "sp4": "Cuarta especie: síncopas y retardos",
  "canon": "Canon (fuga) sobre el cantus firmus",
  "sp2?": "Dos notas contra cada nota: la primera consonante, la segunda consonante o nota de paso.",
  "sp3?": "Cuatro notas contra cada nota: la primera consonante, las demás consonantes o notas de paso y bordaduras por grado.",
  "sp4?": "Cada nota entra después del tiempo y se mantiene sobre él: consonante, o un retardo que desciende por grado.",
  "canon?": "Dos voces cantan una misma melodía, la segunda (comes) después de la primera (dux), al intervalo que elijas, contra el canto.",
  "dim": "Disminución",
  "dim0": "Ninguna",
  "dim1": "Ligera",
  "dim2": "Moderada",
  "dim3": "Rica",
  "dim4": "Florida",
  "dim?": "Notas de paso solo en la parte débil del tiempo, alcanzadas y abandonadas por grado (transitus regularis), nunca en el tiempo; ninguna figura forma quintas ni octavas. Florida disminuye también una segunda voz.",
  "figs": "Intervalos con el cantus firmus",
  "ci": "Canon a la",
  "fol": "El comes entra",
  "cd": "Después de (notas del canto)",
  "cr": "Ritmo",
  "cr1": "Nota contra nota",
  "cr2": "Dos contra una",
  "cr3": "Tres contra una (breve perfecta)",
  "cr4": "Cuatro contra una (mínimas)",
  "cr?": "Dos semibreves o cuatro mínimas por breve leen el canto en tempus imperfectum; tres semibreves por breve, en tempus perfectum (O).",
  "cp?": "Una fracción: el comes entra tras una parte de una nota del canto, una o más mínimas (M) o semibreves (S) después del dux, como en los cánones improvisados; de 1 a 4: tras notas enteras del canto.",
  "fx": "Voces libres junto a él",
  "pos": "El canon está",
  "around": "Alrededor",
  "end": "Final",
  "endauto": "Cadencia, o una coda si hace falta",
  "endfree": "Cadencia libre",
  "endcoda": "Siempre una coda",
  "dux": "dux",
  "comes": "comes",
  "freev": "voz libre",
  "warn": " lugares no pudieron cumplir todas las reglas: prueba otro intervalo, otra distancia u otra versión.",
  "more": "Cómo funciona",
  "par!": "La forma más antigua de cantar a dos voces de oído: la voz añadida sigue al canto a un mismo intervalo. Cuartas, quintas y octavas son el organum paralelo del siglo IX; terceras, sextas y décimas suenan más llenas, pero cada frase debe empezar y terminar en una consonancia perfecta (unísono, quinta u octava).",
  "gymel!": "El gymel (cantus gemellus, «canto gemelo») es la manera inglesa del siglo XV de cantar en terceras: las voces parten de un unísono, avanzan en terceras y se reencuentran en el unísono o la octava en la cadencia. Las terceras son consonancias imperfectas y pueden sucederse; las consonancias perfectas no.",
  "discant!": "Discantus: una voz nueva, una nota contra cada nota del canto, tal como la enseñan los tratados desde el siglo XIII hasta Tinctoris (1477). Cada nota es una consonancia; las consonancias perfectas no pueden sucederse en paralelo; se prefiere el movimiento contrario; cada frase termina en una clausula, con las voces moviéndose por grado en movimiento contrario de una sexta a una octava (o de una tercera a un unísono).",
  "syn!": "Síncopa: la voz añadida se mantiene mientras el cantus firmus se mueve, de modo que se vuelve disonante en el tiempo y luego resuelve descendiendo por grado: 7–6 por encima del canto, 2–3 por debajo. Es la figura más expresiva del contrapunto antiguo y el corazón de toda cadencia.",
  "s56!": "Sobre cada nota del canto, la voz toma primero la quinta y luego pasa a la sexta. El 5–6 convierte el movimiento paralelo, que daría quintas prohibidas, en una cadena lícita de quintas y sextas: un modelo de los manuales de improvisación (sortisatio) desde el siglo XV.",
  "sp2!": "Segunda especie (Fux, Gradus ad Parnassum, 1725, que codifica una práctica mucho más antigua): dos notas contra cada nota del cantus firmus. La primera, en el tiempo, es consonante; la segunda solo puede ser disonante como nota de paso entre dos consonancias, alcanzada y abandonada por grado en la misma dirección. La última nota es entera.",
  "sp3!": "Tercera especie: cuatro notas contra cada nota. La primera negra es consonante; las demás solo pueden ser disonantes como notas de paso o bordaduras, alcanzadas y abandonadas por grado. Ninguna nota se repite, los saltos van solo a consonancias, y no se suceden quintas ni octavas, ni de nota a nota ni de tiempo a tiempo.",
  "sp4!": "Cuarta especie: la voz se desplaza media nota y cada nota se liga sobre el tiempo. Mantenida, es consonante o un retardo que desciende por grado a una consonancia: 7–6, 4–3 y 9–8 arriba, 2–3 abajo. La cadena de retardos lleva a la cadencia: 7–6–8 arriba, 2–3–1 abajo.",
  "organum!": "Organum paralelo tal como lo describe la Musica enchiriadis (c. 900): la vox organalis dobla el canto una cuarta o una quinta por debajo, y cualquiera de las dos voces puede doblarse a la octava, lo que da tres o cuatro voces en consonancias perfectas paralelas.",
  "oblique!": "En el organum oblicuo de la Musica enchiriadis y del Micrologus de Guido (c. 1026), la voz organal empieza al unísono y se queda en su nota límite (no puede bajar de do, fa o sol, para evitar el tritono) mientras el canto sube; luego lo sigue a la cuarta y vuelve al unísono al final de la frase: el occursus.",
  "drone!": "Un bordón (bourdon, ison) sostiene la final del modo bajo el canto, como en el canto bizantino, en la práctica popular y en el órgano. Con la quinta añadida, la quinta vacía enmarca el modo.",
  "fauxbourdon!": "Fauxbourdon (Du Fay, c. 1430): el canto arriba, un tenor escrito una sexta por debajo que cierra en la octava; la tercera voz no se escribe, sino que se canta siempre una cuarta por debajo de la superior. El resultado es una cadena de sonoridades 6/3 que se abren a 8/5 en las cadencias.",
  "faburden!": "Faburden inglés: el canto en la voz central; el faburden una tercera por debajo (una quinta al principio y al final de las frases), el treble una cuarta por encima. El equivalente inglés del fauxbourdon, improvisado «a la vista» en el siglo XV.",
  "t35!": "El modelo 3–5 de principios del siglo XVI (Guilielmus Monachus y otros): el canto en el tenor, el cantus una sexta por encima (una octava al final), el bajo bajo el tenor alternando quinta y tercera. Altus, segundo cantus y segundo altus toman las notas restantes de cada sonoridad (fundamental, tercera, quinta), primero la nota que aún le falta al acorde, nunca en quintas ni octavas paralelas.",
  "t10!": "El modelo en décimas de Guilielmus Monachus: el canto en el bajo, el cantus en décimas paralelas por encima, el tenor entre ambos alternando la quinta y la sexta sobre el bajo. Las décimas son imperfectas y pueden ir en paralelo; la alternancia 5–6 evita las quintas consecutivas.",
  "falso!": "Fabordón (falsobordone; Italia y España, desde hacia 1480): el tono salmódico en la voz superior, armonizado a cuatro voces con todos los acordes en estado fundamental; la nota de recitación se sostiene como un solo acorde y las cadencias se ornamentan.",
  "free!": "Contrapunto libre a tres hasta seis voces: cada voz se inventa nota contra nota con todas las reglas de consonancia y conducción de voces. Ninguna disonancia en el tiempo, ni quintas ni octavas consecutivas entre dos voces cualesquiera, y cada voz añadida toma la nota que aún le falta al acorde.",
  "canon!": "Un canon (fuga) sobre el cantus firmus, tal como lo improvisaban los cantores del siglo XVI (Lusitano, Montanos, Cerreto): el dux inventa una melodía contra el canto, y el comes la repite exactamente, un número fijo de notas del canto más tarde, al intervalo elegido. Cada nota del dux debe funcionar tres veces: contra el canto ahora, contra el comes, y otra vez cuando el comes la canta contra notas posteriores del canto. Con dos, tres o cuatro notas contra una (semibreves contra una breve imperfecta o perfecta, mínimas contra una breve) las notas después de la primera pueden pasar por grado, y una nota mantenida puede ser un retardo. El comes también puede seguir tras solo una parte de una nota del canto, una mínima o una semibreve: el canon de los improvisadores a la mínima o a la semibreve. Pueden añadirse voces libres junto al canon. Las frases terminan en consonancias perfectas; donde el canon estricto no puede cadenciar al final, el canto mantiene su última nota mientras el comes termina (una coda). Donde una nota rompería una regla, el canon hace silencio en su lugar: un silencio es consonante con todo, y el comes calla en el mismo lugar."
};
for (const k in W_ES) if (W[k]) W[k][4] = W_ES[k];
const LI = { en: 0, de: 1, fr: 2, cs: 3, es: 4 };
export const say = k => (W[k] ? W[k][LI[getLang()] || 0] : k);
export const contraLabel = cfg => say(cfg.t);

/* ---------- the setting written into a link: cp=t:t35,nv:4 ---------- */
const NUMS = ['vi', 'iv', 'frame', 'florid', 'cad', 'nv', 'organ', 'dbl', 'fifth', 'seed', 'dim', 'figs', 'ci', 'cd', 'cp', 'cv', 'cr', 'fx'];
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
let draft = { ...DEFAULTS }, askedFor = null;
/* where a voice of the piece lies: by its name, else by its mean pitch among the voices */
function roleOf(base, i) {
  const n = String(base[i].name || '');
  if (/^(Cantus|Superius|Discantus|Soprano|Treble)/i.test(n)) return 'top';
  if (/^Bass/i.test(n)) return 'low';
  if (/^(Altus|Tenor|Contra|Quinta|Sexta|Vagans)/i.test(n)) return 'mid';
  const mean = v => { const ns = v.notes.filter(x => !x.rest); return ns.reduce((t, x) => t + x.step, 0) / Math.max(1, ns.length); };
  const m = base.map(mean), r = m.filter(x => x > m[i]).length;
  return r === 0 ? 'top' : r === base.length - 1 ? 'low' : 'mid';
}
export function buildContra(api) {
  const { el, pop } = api, on = api.current();
  if (on) draft = { ...on };
  const base = api.baseVoices();
  if (draft.vi >= base.length) draft.vi = 0;
  /* a piece of several voices: ask first which voice the model is built on (nothing is chosen for you) */
  if (!on && base.length > 1 && askedFor !== base) { askedFor = base; draft.vi = -1; }
  if (base.length < 2) draft.vi = 0;
  const needVoice = !on && base.length > 1 && draft.vi < 0;
  const apply = ch => { Object.assign(draft, ch); api.set({ ...draft }); buildContra(api); };
  const go = ch => (needVoice ? (Object.assign(draft, ch), buildContra(api)) : apply(ch));
  /* choosing the reference voice places the model to fit it: under a cantus the new voices go below, over a bassus above */
  const chooseVoice = i => {
    const r = roleOf(base, i), ch = { vi: i, me: '', lay: r, dir: r === 'top' ? 'below' : 'above' };
    if (on) apply(ch); else { Object.assign(draft, ch); buildContra(api); }
  };
  const row = (label, ...kids) => el('div', { class: 'row' }, label ? el('label', {}, label) : '', ...kids);
  const chip = (text, pressed, fn) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(!!pressed), onclick: fn }, text);
  const pick = (key, list) => list.map(([v, t]) => chip(t, on && draft[key] === v, () => apply({ [key]: v })));
  const toggle = key => chip(say(key), on && !!draft[key], () => apply({ [key]: on && draft[key] ? 0 : 1 }));
  const opts = TECHNIQUES[draft.t].opts, has = k => opts.includes(k);

  const select = el('select', { class: 'nm-in', 'aria-label': say('tech'), onchange: e => go({ t: e.target.value, me: '' }) },
    on ? '' : el('option', { value: '', selected: true }, '—'),
    ...[[2, 'g2'], ['s', 'gs'], ['o', 'go'], [3, 'g3'], [4, 'g4'], ['c', 'gc']].map(([g, label]) => el('optgroup', { label: say(label) },
      ...Object.keys(TECHNIQUES).filter(k => TECHNIQUES[k].group === g).map(k => el('option', { value: k, selected: !!on && k === draft.t }, say(k))))));

  const body = [];
  if (base.length > 1) {
    body.push(row(say('ref'), ...base.map((v, i) => chip(v.name || String(i + 1), i === draft.vi, () => chooseVoice(i)))));
    if (needVoice) body.push(el('p', { class: 'hint' }, say('ref?')));
  }
  body.push(el('label', {}, say('tech'), select));
  if (!on) body.push(el('p', { class: 'hint' }, say('intro')));
  else {
    const lk = draft.t + '?' + (layOf(draft) || ''), hintKey = W[lk] ? lk : draft.t + '?';
    body.push(el('p', { class: 'hint' }, say(hintKey)));
    body.push(el('details', { class: 'more' }, el('summary', {}, say('more')), el('p', {}, say(draft.t + '!'))));
    if (has('iv')) body.push(row(say('interval'), ...pick('iv', [[2, say('third')], [5, say('sixth')], [9, say('tenth')], [3, say('fourth')], [4, say('fifthI')], [7, say('octave')]])));
    if (has('lay')) {
      const cur = layOf(draft), L = draft.t === 't10' ? { top: say('t10top'), low: say('t10low') } : { top: say('layTop'), mid: say('layMid'), low: say('layLow') };
      body.push(row(say('lay'), ...LAYS[draft.t].map(l => chip(L[l], cur === l, () => apply({ lay: l })))));
    }
    if (has('dir')) body.push(row(say('place'), ...pick('dir', [['above', say('above')], ['below', say('below')]])));
    if (has('organ')) body.push(row(say('organ'), ...pick('organ', [[5, say('d5')], [4, say('d4')]])), row('', toggle('dbl')));
    if (has('nv')) body.push(row(say('voices'), ...pick('nv', (VOICES[draft.t] || [3, 4]).map(n => [n, String(n)]))));
    if (has('ci')) {
      body.push(row(say('ci'), ...pick('ci', [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i, String(i + 1)]))));
      body.push(row(say('fol'), ...pick('fol', [['above', say('above')], ['below', say('below')]])));
      /* the delay: a part of the chant note (one or more minims or semibreves, as the rhythm divides it) or whole chant notes */
      const per = [2, 3, 4].includes(draft.cr) ? draft.cr : 1, sub = draft.cp > 0 && draft.cp < per ? draft.cp : 0;
      const PARTS = { 2: [['½', 'S']], 3: [['⅓', 'S'], ['⅔', '2 S']], 4: [['¼', 'M'], ['½', '2 M'], ['¾', '3 M']] }[per] || [];
      body.push(row(say('cr'), ...[[1, say('cr1')], [2, say('cr2')], [3, say('cr3')], [4, say('cr4')]].map(([v, t]) =>
        chip(t, on && per === v, () => apply({ cr: v, cp: draft.cp < v ? draft.cp : 0 })))));
      if (per > 1) body.push(el('p', { class: 'hint' }, say('cr?')));
      body.push(row(say('cd'), ...PARTS.map(([f, val], j) => chip(f + ' (' + val + ')', on && sub === j + 1, () => apply({ cp: j + 1 }))),
        ...[1, 2, 3, 4].map(n => chip(String(n), on && !sub && draft.cd === n, () => apply({ cd: n, cp: 0 })))));
      if (per > 1) body.push(el('p', { class: 'hint' }, say('cp?')));
      body.push(row(say('fx'), ...pick('fx', [0, 1, 2].map(n => [n, String(n)]))));
      body.push(row(say('pos'), ...pick('pos', [['above', say('above')], ['around', say('around')], ['below', say('below')]])));
      body.push(row(say('end'), ...pick('end', [['auto', say('endauto')], ['free', say('endfree')], ['coda', say('endcoda')]])));
    }
    if (has('dim') && !(draft.t === 'canon' && draft.cr >= 2 && (!draft.fx || draft.cr > 2 || (draft.cp > 0 && draft.cp < draft.cr)))) {
      body.push(row(say('dim'), ...pick('dim', [0, 1, 2, 3, 4].map(n => [n, say('dim' + n)]))));
      if (on && draft.dim) body.push(el('p', { class: 'hint' }, say('dim?')));
    }
    if (has('bass')) body.push(row(say('bass'), ...pick('bass', [['strict', say('strict')], ['free', say('freeb')]])));
    const flags = [has('frame') && [2, 5, 9].includes(draft.iv) ? toggle('frame') : null, has('fifth') ? toggle('fifth') : null,
      ['organum', 'oblique', 'drone'].includes(draft.t) ? null : toggle('cad'), toggle('figs')].filter(Boolean);
    if (flags.length) body.push(row('', ...flags));
    const names = api.outVoices();
    if (names.warn) body.push(el('p', { class: 'hint warn' }, names.warn + say('warn')));
    body.push(el('label', {}, say('you'), el('select', { class: 'nm-in', onchange: e => apply({ me: e.target.value }) },
      el('option', { value: '' }, say('listen')),
      ...names.map(v => el('option', { value: v.name, selected: v.name === draft.me }, v.name + (v.cf ? ' · ' + say('cf') : v.canon === 0 ? ' · ' + say('dux') : v.canon ? ' · ' + say('comes') : v.free ? ' · ' + say('freev') : ''))))));
    if (draft.me) body.push(row('', ...pick('how', [['hide', say('hide')], ['mute', say('mute')]])));
  }
  const buttons = on ? [
    el('button', { type: 'button', class: 'chip', onclick: () => { api.set(null); pop.hidden = true; } }, say('off')),
    el('button', { type: 'button', class: 'chip', onclick: () => { pop.hidden = true; api.keep(); } }, say('keep')),
    has('again') || (draft.t === 't35' && (draft.nv >= 4 || draft.bass === 'free')) ? el('button', { type: 'button', class: 'chip', onclick: () => apply({ seed: draft.seed + 1 }) }, say('again')) : '',
    el('button', { type: 'button', class: 'chip primary', onclick: () => { pop.hidden = true; api.sing(); } }, '▶ ' + say('sing'))] : [
    needVoice ? el('button', { type: 'button', class: 'chip primary', disabled: true }, say('pickref'))
      : el('button', { type: 'button', class: 'chip primary', onclick: () => apply({}) }, say(draft.t) + ' →')];
  const keepScroll = pop.scrollTop;
  pop.replaceChildren(
    el('div', { class: 'clefpop-head' }, el('h3', {}, say('title')), el('button', { type: 'button', 'aria-label': say('close'), onclick: () => { pop.hidden = true; } }, '×')),
    el('div', { class: 'nm' }, ...body, el('div', { class: 'nm-go', style: 'flex-wrap:wrap' }, ...buttons)));
  pop.scrollTop = keepScroll;
}
