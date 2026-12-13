/* The challenge bank of Cantare super librum: more than 200 ideas for singing, showing on the hand and
   improvising canons over a chant, in groups. The texts are in English; the group names in every language.
   exercises.js shows them in Cantare's Exercises window (window.GYM_CH_DRAW); today.js picks one a day. */
(function () {
  'use strict';
  var G = [
    /* ------------------------------------------------------------------ 1 */
    { n: { en: 'The silent hand', de: 'Die stille Hand', fr: 'La main silencieuse', cs: 'Tichá ruka', es: 'La mano silenciosa' }, x: [
      ['Shadow the chant', 'Let the chant play and show every note of it on your left hand, in time, without singing. Then on the right hand. Then with your eyes closed.'],
      ['One note ahead', 'Show each note of the chant on your hand just before the player sings it. Slow the tempo until you never fall behind.'],
      ['The third above, silently', 'While the chant plays, show only the third above each note. Mutate on the hand where the chant changes hexachord.'],
      ['The sixth below, silently', 'Show the sixth below every chant note; at the end of each phrase let the sixth open to the octave.'],
      ['Octave hands', 'Left hand: the chant. Right hand: the same note an octave higher. Where the octave runs off the top of the hand (above ee la), take the unison instead.'],
      ['Only the cadences', 'Show nothing during the phrase. When the chant reaches its cadence, show the sixth on the penultimate note and the octave on the final, both hands at once.'],
      ['The mirror hand', 'One hand shows the chant, the other its inversion around the final: when the chant rises a third, the mirror hand falls a third. Note where the two hands make a dissonance.'],
      ['Silent discant', 'Show a note-against-note counterpoint above the chant on your hand. Name each interval under your breath: 8, 6, 3, 5 …'],
      ['Silent counterpoint below', 'The same below the chant. Remember: with two voices, the fourth counts as a dissonance.'],
      ['Three voices, no voice', 'One hand above the chant, the other below it, both note against note: three-voice counterpoint without making a sound.'],
      ['Contrary hand', 'Show a voice in contrary motion to the chant: when the chant goes up, your hand goes down by step or third, always landing on a consonance.'],
      ['Final and fifth', 'One hand holds the final of the mode, the other its fifth. Move a hand only when the chant forces it into a dissonance, and then by the smallest step.'],
      ['Every second note', 'Show a counterpoint only on every second note of the chant and rest on the others, like a hocket between you and the player.'],
      ['Three on the hand', 'At the slowest tempo, show three notes to each chant note (3 : 1) on your hand, the first always consonant.'],
      ['Gymel on the hand', 'Show a gymel voice: thirds above the chant, opening to the fifth and closing to the unison at phrase ends.'],
      ['Fauxbourdon fingers', 'Transpose the chant up, so that it is the top voice. Left hand shows the sixth below, right hand the fourth below; both hands open to octave and fifth at the cadence.'],
      ['Listen, then show', 'Hide the score. Show the chant on your hand by ear only, then open the score and compare.'],
      ['Hand dictation', 'Let a partner sing a short counterpoint to the chant; show it back on your hand at once, a breve later.']
    ] },
    /* ------------------------------------------------------------------ 2 */
    { n: { en: 'Sing one, show another', de: 'Eine singen, eine zeigen', fr: 'Chanter l’une, montrer l’autre', cs: 'Jednu zpívat, druhou ukazovat', es: 'Cantar una, mostrar otra' }, x: [
      ['Chant and its third', 'Sing the chant yourself and show the third above it on your hand.'],
      ['Chant and its discant', 'Sing the chant and show a note-against-note counterpoint above on your hand.'],
      ['Sing the third, show the sixth', 'With the chant in the player as the lowest voice, sing a third above it and show a sixth above it: parallel sixth chords, opening to fifth and octave at the cadence.'],
      ['Tenths, reversed roles', 'Sing the lower tenth and show the upper tenth: the Dezimensatz with the hand on top.'],
      ['Fast voice, slow hand', 'Sing two notes against one above the chant; show a plain note-against-note voice below.'],
      ['Fast hand, slow voice', 'Sing note against note below the chant; let your hand move two against one above.'],
      ['The hand sings the cadence', 'Sing the counterpoint during the phrase; at every cadence fall silent and let your hand show the clausula.'],
      ['Swap at the phrase', 'Phrase one: sing above, show below. Phrase two: sing below, show above. Keep swapping to the end.'],
      ['One voice, two bodies', 'Improvise one counterpoint line, but alternate note by note between singing it and showing it.'],
      ['Drone and dancer', 'Sing a drone on the final; show a moving counterpoint on your hand that agrees with both the drone and the chant.'],
      ['Organum on the hand', 'Sing the chant, and show it a fifth higher on your hand; then a fourth lower. Hear how the parallels sound.'],
      ['Follow yourself', 'Sing a counterpoint in contrary motion to the chant; let your hand follow your own voice in parallel thirds.'],
      ['Tenths with yourself', 'Sing a free counterpoint below; show the tenth above what you sing, and check it against the chant too.'],
      ['Hand leads, voice follows', 'Show a counterpoint on your hand; one breve later, sing exactly what your hand showed: a canon between hand and voice.'],
      ['Voice leads, hand follows', 'Sing a counterpoint; your hand repeats it an octave lower, one breve later.'],
      ['Syllable against syllable', 'Sing the counterpoint on its solmisation syllables while your hand shows the chant’s syllables. Notice the mutations that disagree.'],
      ['The bass of four', 'With the chant playing, sing the lowest voice; your two hands show the two upper voices.'],
      ['The alto of four', 'Chant in the tenor, a hand above, a hand below, and you sing in the middle: the voice that must agree with everyone.']
    ] },
    /* ------------------------------------------------------------------ 3 */
    { n: { en: 'Parallel models and formulas', de: 'Parallelmodelle und Formeln', fr: 'Modèles parallèles et formules', cs: 'Paralelní modely a formule', es: 'Modelos paralelos y fórmulas' }, x: [
      ['Gymel above', 'Sing in thirds above the chant; at each cadence open to the fifth or close to the unison.'],
      ['Gymel below', 'Sing in sixths below the chant (or thirds below), closing to the octave or the unison at each cadence.'],
      ['Fauxbourdon, the middle voice', 'Turn on Contrapunto › Fauxbourdon, choose the middle voice as Your part and improvise it: a fourth below the chant throughout.'],
      ['English faburden', 'Sing a faburden below the chant: a fifth below at beginnings and ends, thirds below between them.'],
      ['5–6 over a rising line', 'Where the chant rises by step, sing two notes to each: the fifth, then the sixth.'],
      ['6–5 over a falling line', 'Where the chant falls by step, sing the sixth then the fifth on each note.'],
      ['Third and fifth', 'Alternate thirds and fifths above the chant; never two fifths in a row.'],
      ['Tenths and fifths below', 'Below a stepwise chant, alternate a tenth and a fifth below; your voice leaps while the chant walks.'],
      ['Falsobordone', 'Take a psalm tone: hold one chord on the reciting tone with a partner or your hand, and close each half-verse with a cadence formula.'],
      ['The full Dezimensatz', 'Sing the lower tenth, show the upper tenth, and hear the chant fill the middle. Close on octave and fifth.'],
      ['7–6 chains', 'Over a falling chant, sing a chain of syncopations above it: seventh resolving to sixth, again and again.'],
      ['2–3 chains', 'Below a falling chant, sing syncopated: a second resolving down to a third on each note.'],
      ['4–3 in three voices', 'Sing the 4–3 suspension above the lowest voice, while your hand shows the bass of a cadence.'],
      ['Parallel organum', 'Sing the chant a fourth below, and where it would fall under the limit, hold the note and meet the chant in unison at the end (the occursus of Musica enchiriadis).'],
      ['Composite organum', 'Sing the chant a fourth below and show the chant an octave below on your hand: three voices from one chant. A partner an octave above makes four.'],
      ['Free organum', 'Mix unisons, fourths, fifths and octaves, mainly in contrary motion to the chant, as in Ad organum faciendum.'],
      ['Discant in mode', 'Give your voice the first rhythmic mode (long–short, long–short) above the chant in long notes, as in Notre-Dame discant.'],
      ['Sixths to the octave', 'Run parallel sixths over three or four notes, then open to the octave; begin again.']
    ] },
    /* ------------------------------------------------------------------ 4 */
    { n: { en: 'Note against note, with rules', de: 'Note gegen Note, mit Regeln', fr: 'Note contre note, avec règles', cs: 'Nota proti notě, s pravidly', es: 'Nota contra nota, con reglas' }, x: [
      ['Only contrary motion', 'Note against note above the chant, every move in contrary motion. Where that is impossible, use oblique motion, never similar.'],
      ['Perfect only at the edges', 'Use perfect consonances only on the first and last note of each phrase; thirds and sixths everywhere else.'],
      ['Never the same twice', 'Never use the same interval on two notes in a row.'],
      ['One summit', 'Your counterpoint reaches its highest note once only, about two-thirds into the chant.'],
      ['Inside a sixth', 'Keep your whole counterpoint within the range of a sixth. The chant moves; you may not leave your cage.'],
      ['Steps only', 'Your counterpoint may move only by step or stay on the same note.'],
      ['Leaps only', 'Every move of yours is a leap of a third or more. Find the consonances.'],
      ['Cross over', 'Begin below the chant, cross it in the middle of the piece, and finish above it.'],
      ['Compound only', 'Use only compound consonances: tenths, twelfths, thirteenths, fifteenths. Then the same below.'],
      ['Musica ficta', 'Make every cadence with the sixth opening to the octave and sing the raised leading tone. Avoid mi against fa anywhere else.'],
      ['Double speed', 'Set the tempo twice as fast and keep the note-against-note counterpoint clean.'],
      ['Varietas', 'Follow Tinctoris’s rule of variety: no melodic figure may return in your counterpoint.'],
      ['Con obligo: a repeated paso', 'Choose a four-note motive and repeat it in your counterpoint as often as the chant allows, at any pitch.'],
      ['Two pitches only', 'Your counterpoint uses only two notes, for example a and d. Rest where neither fits.'],
      ['Turn at each syllable', 'Change the direction of your line at every new syllable of the text.'],
      ['Leap against step', 'When the chant moves by step, you leap; when the chant leaps, you move by step.'],
      ['Sing the words', 'Sing your counterpoint on the chant’s text, syllable with syllable, instead of on a vowel.'],
      ['Below the final', 'Never go below the final of the mode. Find the counterpoint above and around it.']
    ] },
    /* ------------------------------------------------------------------ 5 */
    { n: { en: 'Diminution and proportion', de: 'Diminution und Proportion', fr: 'Diminution et proportion', cs: 'Diminuce a proporce', es: 'Disminución y proporción' }, x: [
      ['Consonant 2 : 1', 'Two notes against each chant note, both consonant. Leap from consonance to consonance.'],
      ['Passing 2 : 1', 'Two notes against one, the second a passing dissonance by step between two consonances.'],
      ['Tripla', 'Three notes against each chant note in tempus perfectum; the first and the third consonant, the middle one passing.'],
      ['4 : 1 with the cambiata', 'Four against one, and once in each phrase the nota cambiata: step down to a dissonance, leap a third down, step up.'],
      ['Sesquialtera', 'Sing two notes to each chant note, then switch to three in the time of two; change back at the cadence.'],
      ['Accelerando of proportions', 'Within one phrase go from 1 : 1 to 2 : 1, 3 : 1 and 4 : 1; in the next phrase go back to 1 : 1.'],
      ['Dotted figures', 'Make each pair of notes long–short (dotted), keeping the long note consonant.'],
      ['Ortiz’s glosas', 'Sing a plain note-against-note counterpoint first; then ornament the same line with passaggi in the manner of Diego Ortiz’s recercadas.'],
      ['Groppo at the cadence', 'Diminish freely, and on every penultimate note make a groppo (a written-out trill) into the cadence.'],
      ['Syncopes throughout', 'A whole chant in syncopated 2 : 1: every note tied over the bar, the dissonances prepared and resolved down by step.'],
      ['Proportion by contour', 'Decide the proportion on each chant note by the next interval: step, 2 : 1; third, 3 : 1; larger leap, 4 : 1.'],
      ['Rest first', 'On each chant note, rest for a minim, then sing three notes: as if you breathed with the chant.'],
      ['Fill the leaps', 'Sing a skeleton with leaps; on the repeat, fill every leap with running semiminims.'],
      ['Anticipate the chant', 'In 4 : 1, quote the next three notes of the chant before the chant sings them: Vorimitation.'],
      ['Echo the chant', 'Quote the previous neume of the chant in diminution while it moves on.'],
      ['Long chant, fast voice', 'Augment the chant (each note two breves, or slowest tempo) and sing eight notes to each.'],
      ['Three layers', 'Same chant three times: first a 1 : 1 skeleton, then the same skeleton in 2 : 1, then in 4 : 1. The skeleton stays audible.'],
      ['Duple, triple, duple', 'Change mensuration at every phrase: duple, triple, duple, triple. Keep the cadences clean.']
    ] },
    /* ------------------------------------------------------------------ 6 */
    { n: { en: 'Dissonance and cadence', de: 'Dissonanz und Kadenz', fr: 'Dissonance et cadence', cs: 'Disonance a kadence', es: 'Disonancia y cadencia' }, x: [
      ['Cantizans with 7–6', 'Above the chant, approach each cadence with the syncopated seventh resolving to the sixth, opening to the octave.'],
      ['Tenorizans below', 'Below the chant, make the cadence by stepping down to the final while the chant rises.'],
      ['Bassizans', 'In three voices (you, hand, chant), take the lowest voice at each cadence: a leap of a fourth up or a fifth down to the final.'],
      ['Altizans', 'Take the middle voice of a three-voice cadence, which often leaps to the fifth of the final chord.'],
      ['Cadence on every degree', 'In one chant, cadence on as many different notes as you can: the final, the fifth, the third, and the others the mode allows.'],
      ['Fuggir la cadenza', 'Prepare a cadence clearly and then avoid it at the last moment (Zarlino’s evaded cadence). Make the real one only at the end.'],
      ['Double leading tone', 'Make a Burgundian cadence: show the sixth opening to the octave and sing the raised fourth rising to the fifth.'],
      ['Landini', 'Close each phrase above the chant with the Landini figure: the leading tone, one step down, then a leap of a third up to the final.'],
      ['Phrygian cadence', 'In an E mode: the lower voice falls a semitone F–E, the upper rises D–E, sixth to octave.'],
      ['Anticipation at the cadence', 'Before the final octave, sing the final note once early, as a short anticipation.'],
      ['Dissonant weak quarters', 'In 4 : 1, place dissonances only on the second and fourth note; the third must be consonant or passing.'],
      ['4–3 and 7–6 together', 'Alternate the two suspensions phrase by phrase: 7–6 above in one, 4–3 in the middle of three voices in the next.'],
      ['9–8', 'Above the chant, prepare a ninth on a tie and resolve it down to the octave.'],
      ['The consonant fourth', 'Find a place where your sung voice and your hand make a fourth between them, while both are consonant with the chant below.'],
      ['Final pedal', 'On the last note of the chant, hold the final in your voice while your hand shows a short falling line in thirds and sixths above it, closing on the octave.'],
      ['Cadence ornament', 'Ornament every cadence differently: groppo, tremolo, a run, or a simple passing note.'],
      ['Dissonance hunt', 'At a slow tempo, place as many legitimate dissonances as you can in one phrase. Count them.'],
      ['Cadence before the end', 'The chant sings its final; you cadence one note earlier and hold the octave while the chant arrives.']
    ] },
    /* ------------------------------------------------------------------ 7 */
    { n: { en: 'Canons around the chant', de: 'Kanons um den Choral', fr: 'Canons autour du chant', cs: 'Kánony kolem chorálu', es: 'Cánones alrededor del canto' }, x: [
      ['Unison after two breves', 'A canon at the unison above the chant, the comes entering two chant notes later.'],
      ['Stretto: after a semibreve', 'A canon at the unison, the comes after half a chant note. Use mostly 2 : 1 motion.'],
      ['Octave sandwich', 'Dux above the chant, comes an octave below it: the chant between the two canon voices.'],
      ['At the upper fourth', 'Dux below the chant, comes a fourth higher, one breve later.'],
      ['At the second', 'A canon at the upper second, one breve later. Hard: plan your steps carefully.'],
      ['At the third', 'A canon at the third below, one breve later, both voices above the chant.'],
      ['At the sixth', 'A canon at the sixth below: the dux high above the chant, the comes a sixth lower, still above the chant.'],
      ['Show the comes', 'Sing the dux over the chant and show the comes on your hand, at the fifth below.'],
      ['Show the dux', 'Show the dux on your hand and sing the comes: you must remember what your hand did a breve ago.'],
      ['Inversion canon', 'The comes answers in contrary motion: when the dux rises a third, the comes falls a third.'],
      ['Augmentation canon', 'The comes sings your melody twice as slowly. Start the comes together with the dux.'],
      ['Diminution over the chant', 'Dux in 2 : 1, comes at the octave in 1 : 1, both against the chant.'],
      ['Three in canon, plus the chant', 'Dux, comes at the fifth, comes at the octave, over the chant. Sing one, show one, let a partner or a recording take the third.'],
      ['The chant as dux', 'Find out where the chant itself can be a canon: let a partner sing it a fifth higher, one note later. Mark where it works and fix the rest with rests or ficta.'],
      ['Your table of moves', 'Before improvising a canon at the fifth after one breve, test each melodic move (step up, step down, third, fourth) and keep a list of those that work.'],
      ['Canon with rests', 'Let the dux pause for a breve in each phrase; the comes must make sense alone over the chant.'],
      ['Turn the roles', 'At every phrase the comes becomes the dux of a new canon.'],
      ['Proportion canon', 'The comes sings the dux in sesquialtera (3 in the time of 2). Keep it short and find where it fits.']
    ] },
    /* ------------------------------------------------------------------ 8 */
    { n: { en: 'Canons on the hands', de: 'Kanons auf den Händen', fr: 'Canons sur les mains', cs: 'Kánony na rukou', es: 'Cánones en las manos' }, x: [
      ['Hand canon at the unison', 'The chant plays; your left hand shows the dux, the right the comes at the unison, one breve later. Silent.'],
      ['Hand canon at the fifth', 'The same, the right hand a fifth higher.'],
      ['Hand canon at the octave below', 'The right hand answers an octave lower, two breves later.'],
      ['Three voices, one body', 'Sing the dux; left hand shows the comes at the fifth, right hand the comes at the octave.'],
      ['Read your hand', 'Show the dux and sing the comes at the fourth below, one breve later.'],
      ['Mirror hands', 'The right hand answers the left in contrary motion: an inversion canon on the hands.'],
      ['Slow hand', 'The right hand moves once for every two moves of the left: an augmentation canon.'],
      ['Partner reads', 'You show the dux; your partner sings the comes at the unison from your hand, one breve later.'],
      ['Partner shows', 'Your partner shows a dux; you sing the comes at the fifth.'],
      ['Pass the hand', 'A round in a group: each singer shows on the hand what the next singer will sing.'],
      ['Canon plus free voice', 'Hands make a two-voice canon over the chant; you sing a free fourth voice that agrees with all.'],
      ['Hands at the octave, voice at the fifth', 'Left hand dux, right hand comes at the octave, and you sing a third canon voice at the fifth.'],
      ['Hand canon in 2 : 1', 'Left hand moves note against note; the right hand answers the same melody in diminution.'],
      ['Random walk', 'The left hand wanders freely by step and third; the right follows at the upper fifth, two notes later.'],
      ['Backwards', 'After a hand canon, show the dux backwards from memory.'],
      ['Check with Visualize', 'Sing the comes your hand showed, with Visualize on; compare the notation with what your hand did.'],
      ['Canon at the tenth', 'Left hand dux, right hand comes a tenth higher, one breve later.'],
      ['Entries on demand', 'A partner calls the interval (unison, fourth, fifth, octave) at the start of each phrase; your hands follow.']
    ] },
    /* ------------------------------------------------------------------ 9 */
    { n: { en: 'Solmisation and the hexachord', de: 'Solmisation und Hexachord', fr: 'Solmisation et hexacorde', cs: 'Solmizace a hexachord', es: 'Solmisación y hexacordo' }, x: [
      ['Counterpoint in syllables', 'Sing your counterpoint on its solmisation syllables, mutating where needed.'],
      ['Mutate late', 'Sing the chant and keep each hexachord as long as possible; mutate only at the last moment.'],
      ['Mutate early', 'The opposite: mutate at the first possible note.'],
      ['Syllable pairs', 'At each note, say both syllables, the chant’s and yours (re against la, fa against ut …), then sing.'],
      ['Mi contra fa hunt', 'Improvise freely and stop every time mi stands against fa: a tritone or diminished fifth. Fix it.'],
      ['Sing the intervals', 'Sing your counterpoint not on syllables but on the numbers of the intervals with the chant: 8, 6, 3, 5 …'],
      ['Chant backwards in syllables', 'Sing the chant backwards with its syllables, then improvise a third above the backwards chant.'],
      ['In the soft hexachord', 'Transpose the chant a fourth up (with b flat) and sing the same counterpoint, with new syllables.'],
      ['The hexachord as cantus', 'Take one of the hexachord exercises in the library and improvise over it: thirds, 1 : 1, 2 : 1, canon.'],
      ['Show syllables, sing syllables', 'Sing the counterpoint’s syllables while the hand shows the chant’s syllables.'],
      ['Your name as a soggetto', 'Turn your name into vowels and syllables, as in Josquin’s Hercules dux Ferrariae (re ut re ut re fa mi re); use it as a cantus firmus and improvise over it.'],
      ['Ut re mi fa sol la as ostinato', 'Repeat the hexachord as a cantus firmus, up and down, and improvise a canon over it.'],
      ['Ficta hexachords', 'Take a chant with b flat and sing it in the soft hexachord on F; then find a counterpoint that needs E flat, fa of a hexachord on B flat.'],
      ['Syllable dictation', 'A partner improvises; you name the syllables of their voice as they sing.'],
      ['Hand without names', 'Show the chant on the hand and sing only the syllables, no pitches: let the hand carry the pitch.'],
      ['Mode by the final', 'Before singing, name the mode by final and range, then sing the counterpoint so that it confirms the mode.'],
      ['Hexachord on G', 'Sing a counterpoint that stays entirely in the hard hexachord, G to e.'],
      ['Mutation on the hand', 'Each time you mutate in the counterpoint, tap the joint where the syllable changes.']
    ] },
    /* ------------------------------------------------------------------ 10 */
    { n: { en: 'The chant transformed', de: 'Der verwandelte Choral', fr: 'Le chant transformé', cs: 'Proměněný chorál', es: 'El canto transformado' }, x: [
      ['Chant as bass', 'Transpose the chant down so that it is the lowest voice; sing above it and show a third voice.'],
      ['Chant as tenor', 'Chant in the middle: sing above, show below.'],
      ['Migrating chant', 'Phrase one: the chant high, you below. Phrase two: the chant low, you above.'],
      ['Inverted chant', 'Sing the chant in inversion as your counterpoint, against the chant itself. Correct where it clashes.'],
      ['Chant in retrograde', 'Sing the chant backwards against the chant forwards. Find where it works.'],
      ['Paraphrase', 'Sing the chant yourself, ornamented, as the top voice of Contrapunto’s setting.'],
      ['Isorhythm', 'Give the chant a talea (a rhythmic pattern) in Cantare and improvise over the measured chant.'],
      ['Chant in triple time', 'Give the chant tempus perfectum and improvise in 3 : 1.'],
      ['Transposed', 'Transpose the chant a fifth up; repeat the same exercise and listen to the change of colour.'],
      ['Song tenor', 'Take the tenor of a chanson from the library as your cantus firmus.'],
      ['Psalm tone', 'Improvise over a psalm tone: a long reciting tone with intonation and cadence.'],
      ['Alternatim hymn', 'Odd verses: sing the chant. Even verses: improvise over it with a different technique each time.'],
      ['Nine Kyries', 'For each of the nine invocations of a Kyrie choose a new technique: thirds, sixths, 1 : 1, 2 : 1, canon …'],
      ['Sequence pairs', 'In a sequence, sing one kind of counterpoint on the first verse of each pair and its opposite on the second.'],
      ['Organum purum', 'Turn on Organum purum: each chant note lasts until you give the sign. Sing melismas over it as at Notre-Dame.'],
      ['Folia ground', 'Use the Folia from the library as a ground and improvise diminutions over its bass.'],
      ['Chant in long notes', 'Each chant note lasts four breves: improvise a melody that could stand alone.'],
      ['Chant in fragments', 'Use only the first five notes of the chant as an ostinato cantus firmus and vary your counterpoint each time.']
    ] },
    /* ------------------------------------------------------------------ 11 */
    { n: { en: 'With partners', de: 'Mit anderen', fr: 'Avec d’autres', cs: 'S ostatními', es: 'Con otros' }, x: [
      ['Above and below', 'Two singers: one above the chant, the other below. Agree only on the final.'],
      ['Chain', 'Each singer takes one phrase of the counterpoint and passes it on without a break.'],
      ['Hocket', 'Two singers share one counterpoint, note by note.'],
      ['Mirror partner', 'Your partner improvises; you sing in contrary motion to them, consonant with the chant.'],
      ['Teacher and student', 'One shows a counterpoint on the hand, the other sings it at sight; then swap.'],
      ['Sortisatio', 'Three singers improvise simultaneously over the chant, each keeping to agreed rules (one in tenths, one in sixths, one free).'],
      ['Contrapunto alla mente', 'A whole group improvises over the chant at once, as Banchieri described. Begin with consonances only.'],
      ['Guess the technique', 'One partner improvises in one of the models; the others name it.'],
      ['Spot the fifths', 'One partner sneaks in a parallel fifth or octave; the others raise a hand.'],
      ['Echo canon', 'Your partner answers your phrase after one breve, at the unison, around the chant.'],
      ['Call the change', 'The leader signals with the hand when to switch technique; the singers follow at once.'],
      ['Blind canon', 'Your partner starts a dux you do not know; you follow at the fifth as soon as you hear it.'],
      ['Recorded partner', 'Record a counterpoint in the Studio, then sing a new voice against your own recording.'],
      ['Layer by layer', 'Record 1 : 1, then add a 2 : 1 voice, then a canon voice. Save it as your own piece.'],
      ['Cadence answer', 'A partner sings a phrase ending on an open cadence; you answer with a phrase that closes it.'],
      ['Two hands, two people', 'Each partner shows one voice on one hand while a third person sings the voice between them.'],
      ['Who is the comes?', 'Two partners improvise a canon; the listeners say who leads and at which interval.'],
      ['Concert of the day', 'Choose one chant and perform it alternatim with friends: every verse a different improvisation.']
    ] },
    /* ------------------------------------------------------------------ 12 */
    { n: { en: 'Memory and reflection', de: 'Gedächtnis und Nachdenken', fr: 'Mémoire et réflexion', cs: 'Paměť a reflexe', es: 'Memoria y reflexión' }, x: [
      ['Res facta', 'Improvise a counterpoint, then write it down from memory. What changed?'],
      ['The same twice', 'Improvise a counterpoint, then sing exactly the same again.'],
      ['Learn a model', 'Learn a two-voice model from the library by heart, then improvise in its style over another chant.'],
      ['Hide and seek', 'Open a canon from the library, hide the following voice, and improvise it yourself.'],
      ['Visualize and check', 'Sing a counterpoint with Visualize on; then check every interval with the chant.'],
      ['One minute', 'Choose a chant at random and start improvising within one minute. No planning.'],
      ['Ten ways, one chant', 'Do ten different exercises on the same chant in one session.'],
      ['Weekly chant', 'Keep the same chant for a week and add one technique each day.'],
      ['Phrase by phrase', 'Loop the first phrase and improvise ten different counterpoints over it before going on.'],
      ['Contrapunto’s answer', 'Let Contrapunto compose a voice, hide it, sing your own, then show it and compare.'],
      ['Error diary', 'Each day write down your one most frequent error and correct it the next day.'],
      ['Explain it', 'Teach one technique to someone in five minutes, then sing it together.'],
      ['Sight-improvise', 'Open an unknown chant and improvise above it straight away at a slow tempo.'],
      ['Memorise the chant first', 'Learn the chant by heart; sing your counterpoint with the score hidden.'],
      ['Without the player', 'Imagine the chant in your head and sing only the counterpoint.'],
      ['Sing, rest, sing', 'Sing a counterpoint, wait a phrase, then sing a variant of it.'],
      ['Record your best', 'Keep your best counterpoint of the week under Your melodies and give it a name.'],
      ['Compare with a master', 'Sing your counterpoint over a chant that a composer set (a hymn by Dufay, for example) and compare yours with his.']
    ] },
    /* ------------------------------------------------------------------ 13 */
    { n: { en: 'Champion challenges', de: 'Meisterprüfungen', fr: 'Défis de champion', cs: 'Mistrovské výzvy', es: 'Retos de campeón' }, x: [
      ['Five voices', 'Chant in the player; show one voice on each hand, sing a fourth, and let a partner sing a fifth. All by rule.'],
      ['Double canon', 'Two canons at once over the chant: your hands make one canon at the fifth, you and a partner another at the octave.'],
      ['Canon at all intervals', 'In one chant, change the canon interval at every phrase: unison, fifth, fourth, octave, third.'],
      ['Invertible counterpoint', 'Improvise a counterpoint above the chant that still works when sung an octave below it.'],
      ['Canon over a song tenor', 'Improvise a canon at the fifth over the tenor of a chanson from the library.'],
      ['Diminished canon in 4 : 1', 'A canon at the upper fifth in 4 : 1 over a slow chant, the comes after one breve.'],
      ['Three proportions, three voices', 'Your voice 3 : 1, your left hand 2 : 1, your right hand 1 : 1.'],
      ['Canon with the chant as fourth voice', 'A three-voice canon in the hands and the voice, at unison, fifth and octave, around the chant.'],
      ['Mirror canon on the hands, voice free', 'The hands make an inversion canon; you sing a free counterpoint over all of it.'],
      ['Tinctoris’s eight rules', 'Improvise a whole chant observing Tinctoris’s eight general rules of counterpoint, then check yourself against them.'],
      ['Lusitano’s canons', 'Following Vicente Lusitano, improvise canons at the fifth above and below the chant, two breves apart, with diminutions.'],
      ['Contrapunto doppio', 'Improvise two voices that can be swapped (upper and lower) and still be correct.'],
      ['Change on the downbeat', 'A partner calls a new technique at random moments; switch without a gap.'],
      ['A whole Mass movement', 'Improvise a Kyrie, a Gloria phrase and an Agnus over the chant, each with a different technique.'],
      ['Silent quartet', 'Chant playing; show two voices on the hands while imagining a fourth; then sing the imagined one.'],
      ['Ad libitum entry', 'Begin a canon wherever you like; the comes enters at the fifth whenever a partner decides.'],
      ['The longest canon', 'Keep a canon at the unison over the chant going without a single error to the end.'],
      ['Your own model', 'Invent a new rule-based model (a fixed pattern of intervals), teach it, and sing it over three chants.']
    ] }
  ];

  var T = {
    en: { h: 'Challenges', rnd: 'Random challenge', note: '' },
    de: { h: 'Herausforderungen', rnd: 'Zufällige Herausforderung', note: 'Die Texte sind auf Englisch.' },
    fr: { h: 'Défis', rnd: 'Un défi au hasard', note: 'Les textes sont en anglais.' },
    cs: { h: 'Výzvy', rnd: 'Náhodná výzva', note: 'Texty jsou v angličtině.' },
    es: { h: 'Retos', rnd: 'Un reto al azar', note: 'Los textos están en inglés.' }
  };
  var ALL = [];
  G.forEach(function (g, gi) { g.x.forEach(function (x) { ALL.push({ g: gi, t: x[0], d: x[1] }); }); });
  window.GYM_CH = { groups: G, all: ALL, T: T };

  /* in Cantare's Exercises window, after the fourteen levels */
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  var st = document.createElement('style');
  st.textContent = '.gym-ch h3{margin:1rem 0 .3rem;font-size:1.05rem}.gym-ch .gym-ch-n{opacity:.7;font-size:.9em}' +
    '.gym-ch button{font:inherit;padding:.35rem .8rem;border-radius:8px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;cursor:pointer;margin:.2rem 0 .4rem}' +
    '.gym-ch .gym-ch-pick{border-left:3px solid currentColor;padding:.2rem .7rem;margin:.3rem 0 .6rem}.gym-ch .gym-ch-pick b{display:block}' +
    '.gym-ch details{margin:.15rem 0}.gym-ch summary{cursor:pointer;padding:.3rem 0;font-weight:600}' +
    '.gym-ch ol{margin:.2rem 0 .6rem;padding-left:1.6rem;line-height:1.45}.gym-ch li{margin:.4rem 0}.gym-ch li b{display:block}.gym-ch li span{opacity:.85}';
  document.head.appendChild(st);
  var shown = null;
  window.GYM_CH_DRAW = function (box, l) {
    var t = T[l] || T.en;
    var w = el('div', 'gym-ch');
    var h = el('h3', '', t.h + ' '); h.appendChild(el('span', 'gym-ch-n', '(' + ALL.length + ')')); w.appendChild(h);
    if (t.note) w.appendChild(el('p', 'gym-ch-n', t.note));
    var pick = el('div', 'gym-ch-pick');
    function showPick() {
      pick.textContent = '';
      if (shown == null) { pick.hidden = true; return; }
      var c = ALL[shown]; pick.hidden = false;
      pick.appendChild(el('small', 'gym-ch-n', (G[c.g].n[l] || G[c.g].n.en)));
      pick.appendChild(el('b', '', c.t)); pick.appendChild(document.createTextNode(c.d));
    }
    var b = el('button', '', '🎲 ' + t.rnd); b.type = 'button';
    b.addEventListener('click', function () { var n; do { n = Math.floor(Math.random() * ALL.length); } while (n === shown && ALL.length > 1); shown = n; showPick(); });
    w.appendChild(b); w.appendChild(pick); showPick();
    G.forEach(function (g) {
      var d = el('details'), s = el('summary', '', (g.n[l] || g.n.en) + ' (' + g.x.length + ')'); d.appendChild(s);
      var ol = el('ol');
      g.x.forEach(function (x) { var li = el('li'); li.appendChild(el('b', '', x[0])); li.appendChild(el('span', '', x[1])); ol.appendChild(li); });
      d.appendChild(ol); w.appendChild(d);
    });
    box.appendChild(w);
  };
})();
