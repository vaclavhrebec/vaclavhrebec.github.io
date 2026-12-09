/* Atlas of Musical Style — further techniques (December 2026): cadence, counterpoint, notation and harmony.
   Loaded before vault-crosslinks.js. */
(function (V) {
  V.elements.push(
    {id: 'partial-signatures', title: 'Partial (conflicting) signatures', folder: 'pitch', first: 1250, common: 1350, fade: 1520,
      scope: '14th- and 15th-century polyphony: the lower voices carry one flat more than the upper ones',
      text: 'The voices of one piece are written with different key signatures, most often a flat in tenor and contratenor and none in the cantus. It reflects voices lying a fifth apart in the [[hexachord]] system and interacts with [[musica-ficta]]. It becomes rare as the voices are drawn into one common, imitative space.'},
    {id: 'cantilena-texture', title: 'Treble-dominated song texture (cantilena)', folder: 'texture', first: 1300, common: 1340, fade: 1480,
      scope: 'Machaut’s ballades and rondeaux; the chansons of Du Fay and Binchois',
      text: 'A texted, mobile cantus over a slower tenor, with a contratenor filling in around it. Cantus and tenor make a complete two-voice counterpoint by themselves. The normal texture of the [[formes-fixes]]; it gives way when all voices share the same material ([[pervasive-imitation]]).'},
    {id: 'proportions', title: 'Mensural proportions (tripla, sesquialtera)', folder: 'rhythm', first: 1370, common: 1430, fade: 1650,
      scope: 'Tinctoris, Proportionale musices (c. 1473); Gaffurius, Practica musicae (1496)',
      text: 'Signs and fractions change the speed of the notes against the [[tactus]] or against another voice. Extreme in the [[ars-subtilior]], systematised by the theorists of the [[white-notation]] era, and gradually turned into time signatures.'},
    {id: 'eye-music', title: 'Eye music (notation for the eye)', folder: 'rhythm', first: 1390, common: 1480, fade: 1620,
      scope: 'Baude Cordier’s heart-shaped chanson; blackened notes for mourning; the Italian madrigal',
      text: 'Meaning carried by how the music looks: shapes of staves, black notes for death or night, two semibreves for “eyes”. The reader of the partbook is in on a point the listener cannot hear. Related to [[word-painting]].'},
    {id: 'phrygian-cadence', title: 'Cadence on mi (Phrygian cadence)', folder: 'cadence', first: 1300, common: 1450, fade: null,
      scope: 'modal polyphony; later the half cadence iv⁶–V of tonal music',
      text: 'The semitone lies below in the tenor (fa–mi) while the cantus rises a whole tone to the octave. It cannot take a raised leading tone, so it keeps its own colour among the cadences of the [[church-modes]]. In [[tonality]] it survives as a half cadence in minor.'},
    {id: 'parallel-tenths', title: 'Parallel tenths between cantus and bass', folder: 'counterpoint', first: 1450, common: 1480, fade: 1650,
      scope: 'Gaffurius, Practica musicae (1496); Josquin, Isaac, Agricola and their contemporaries',
      text: 'The outer voices move in tenths note against note while the tenor holds the [[cantus-firmus]] or a middle line. Easy to produce on the spot, and therefore a basic recipe of [[super-librum]] that also shows through in written music.'},
    {id: 'stretto-fuga', title: 'Close imitation over one time unit (stretto fuga)', folder: 'counterpoint', first: 1470, common: 1500, fade: 1620,
      scope: 'Josquin’s generation to the Spanish and Italian treatises on counterpoint (Lusitano, Montanos)',
      text: 'A [[canon]] at a very short distance, whose melodic intervals are limited to those that stay consonant, so that it can be invented while singing. *Stretto fuga* is the modern scholarly name (John Milsom). It links improvisation with [[pervasive-imitation]].'},
    {id: 'evaded-cadence', title: 'Evaded cadence (fuggir la cadenza)', folder: 'cadence', first: 1480, common: 1520, fade: 1650,
      scope: 'post-Josquin polyphony; described by Zarlino (1558)',
      text: 'The voices prepare a cadence and then one of them turns aside, so that the music flows on. The main means of the seamless texture of [[pervasive-imitation]]. The tonal deceptive cadence is its descendant.'},
    {id: 'inganno', title: 'Inganno (hexachordal transformation of a subject)', folder: 'counterpoint', first: 1550, common: 1590, fade: 1650,
      scope: 'the Neapolitan keyboard school (Macque, Trabaci); Frescobaldi',
      text: 'A subject is answered with the same solmisation syllables taken from another [[hexachord]], so its intervals change while its “names” stay the same. A learned device of the [[ricercar]] and its relatives that dies with solmisation thinking.'},
    {id: 'invertible-counterpoint', title: 'Invertible (double) counterpoint', folder: 'counterpoint', first: 1550, common: 1600, fade: null,
      scope: 'Vicentino and Zarlino; Sweelinck; Bach; Taneyev (1909)',
      text: 'Two lines written so that either can be the upper one, at the octave, tenth or twelfth. A foundation of [[fugue]] and of learned counterpoint ever since.'},
    {id: 'musica-reservata', title: 'Musica reservata', folder: 'practice', first: 1550, common: 1560, fade: 1620,
      scope: 'Coclico, Compendium musices (1552); the circle around Lassus',
      uncertain: 'what the term meant is disputed: expressive text setting, chromaticism, improvised ornament, or music for a restricted circle of connoisseurs.',
      text: 'A mid-16th-century label for a refined manner of composing or singing. Often connected with [[word-painting]] and [[chromaticism]].'},
    {id: 'corelli-clash', title: 'Corelli clash', folder: 'cadence', first: 1670, common: 1690, fade: 1750,
      scope: 'trio sonatas and concerti grossi of Corelli and his followers',
      text: 'At a cadence one upper part holds the tonic as a suspension or anticipation against the leading note in the other, a second apart. The signature friction of the [[trio-sonata]]. The nickname is modern.'},
    {id: 'cadential-six-four', title: 'Cadential six-four', folder: 'cadence', first: 1680, common: 1740, fade: null,
      scope: 'galant and Classical cadences; the place of the [[cadenza]]',
      text: 'A six-four chord over the dominant bass that resolves to the root-position dominant. It grows out of the double [[suspension]] of the sixth and fourth and becomes the great announcement of a close in [[tonality]].'},
    {id: 'added-sixth', title: 'Added sixth chord (sixte ajoutée)', folder: 'harmony', first: 1720, common: 1850, fade: null,
      scope: 'named and explained by Rameau, Traité de l’harmonie (1722) and later writings; Debussy; jazz',
      uncertain: 'the sonority itself occurs before Rameau; 1720 marks its recognition as a chord of its own.',
      text: 'A triad with a sixth added above the root. For Rameau a subdominant with a dissonance that drives it on; later a stable colour, as in [[jazz-changes]].'}
  );
  const add = (style, ids) => { const s = V.styles.find(x => x.id === style); if (s) ids.forEach(i => s.elements.includes(i) || s.elements.push(i)); };
  add('ars-antiqua', ['partial-signatures']);
  add('ars-nova', ['partial-signatures', 'cantilena-texture', 'phrygian-cadence']);
  add('trecento', ['phrygian-cadence']);
  add('ars-subtilior-style', ['partial-signatures', 'cantilena-texture', 'proportions', 'eye-music']);
  add('burgundian', ['partial-signatures', 'cantilena-texture', 'proportions']);
  add('ockeghem', ['proportions', 'parallel-tenths', 'phrygian-cadence', 'partial-signatures']);
  add('josquin', ['parallel-tenths', 'stretto-fuga', 'evaded-cadence', 'phrygian-cadence', 'proportions']);
  add('franco-flemish', ['evaded-cadence', 'phrygian-cadence']);
  add('palestrina', ['evaded-cadence', 'stretto-fuga', 'phrygian-cadence', 'invertible-counterpoint']);
  add('madrigal', ['eye-music', 'musica-reservata', 'evaded-cadence']);
  add('early-baroque', ['inganno', 'invertible-counterpoint']);
  add('high-baroque', ['corelli-clash', 'invertible-counterpoint', 'phrygian-cadence']);
  add('galant', ['cadential-six-four']);
  add('viennese-classical', ['cadential-six-four', 'invertible-counterpoint']);
  add('swing-era', ['added-sixth']);
  add('impressionism', ['added-sixth']);
})(window.VAULT);
