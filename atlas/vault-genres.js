/* Atlas of Musical Style — genres.
   Adds the folder "Genres" (the genres that were mixed into "Form" move here), about thirty new genres, the links to their scores,
   and puts them into the styles they belong to. Dates are approximate (see vault.js): first = earliest clear instances,
   common = a normal part of the repertory, fade = no longer normal (null = still alive).
   Loaded after vault-forces.js. */
(function (V) {
  const el = id => V.elements.find(e => e.id === id), st = id => V.styles.find(s => s.id === id);

  /* ---------- the folder: placed after "Form"; "Form & genre" is now "Form & structure" ---------- */
  const old = V.folders, ordered = {};
  for (const k in old) { ordered[k] = old[k]; if (k === 'form') ordered.genre = 'Genres'; }
  ordered.form = 'Form & structure';
  V.folders = ordered;

  /* genres that were filed under Form, Counterpoint or Texture */
  ['opera', 'oratorio', 'motet', 'conductus', 'sequence-trope', 'troubadour-song', 'liturgical-drama', 'lauda', 'carol', 'villancico',
    'frottola', 'battaglia', 'ricercar', 'toccata', 'chorale', 'chorale-prelude', 'trio-sonata', 'concerto-grosso', 'solo-concerto',
    'dance-suite', 'french-overture', 'opera-buffa', 'symphony', 'string-quartet', 'lied', 'character-piece', 'program-music',
    'music-drama', 'film-score', 'estampie', 'caccia', 'quodlibet', 'dance-pairs', 'lute-song'
  ].forEach(id => { const e = el(id); if (e) e.folder = 'genre'; });

  /* the first opera: dated and spelled out */
  const op = el('opera');
  op.scope = 'Peri and Corsi’s Dafne (Florence, carnival 1598 – 1597 by Florentine reckoning; the music is almost entirely lost), Peri’s Euridice (6 October 1600, the earliest surviving opera), Monteverdi’s Orfeo (1607); first public opera house in Venice (1637)';
  op.text = 'Drama sung throughout, born from the [[intermedio|intermedi]] and [[monody]] of the Florentine humanists, who thought they were reviving Greek tragedy ([[greek-humanism]]). From 1637 a public business in Venice, then the leading genre of Italian music for two centuries: [[da-capo-aria]], [[ensemble-finale]], [[leitmotif]], [[music-drama]]. Its local varieties are [[opera-buffa]], [[tragedie-lyrique]], [[opera-comique]], [[singspiel]], [[grand-opera]] and [[verismo]].';

  /* ---------- the new genres ---------- */
  V.elements.push(
    /* --- Middle Ages --- */
    {id: 'hymn', title: 'Office hymn', folder: 'genre', first: 380, common: 600, fade: null, forces: 'v',
      scope: 'Ambrose of Milan (Aeterne rerum conditor, Veni redemptor gentium); the Rule of St Benedict (6th c.); Aquinas, Pange lingua (1264); Dufay’s Hymni; Palestrina, Hymni totius anni (1589)',
      text: 'A metrical Latin poem in stanzas of equal length, sung to one melody for every stanza at the hours of the Office. In the 15th century every second stanza is set in polyphony ([[alternatim]]), often in [[fauxbourdon]] with the chant paraphrased in the top voice; in Lutheran church song it lives on as the [[chorale]].'},
    {id: 'trecento-madrigal', title: 'Madrigal (Trecento)', folder: 'genre', first: 1330, common: 1340, fade: 1420, forces: 'vi',
      scope: 'first described by Antonio da Tempo (1332); Giovanni da Cascia, Jacopo da Bologna (Aquil’altera), Piero; Rossi Codex; Landini’s Musica son; the Squarcialupi Codex',
      text: 'A song for two (rarely three) voices on a pastoral, amorous or satirical poem: two three-line stanzas (*terzetti*) sung to the same music, then a two-line *ritornello* in a different metre. It flourishes about 1340–1370 and revives around 1400. It is a different genre from the [[cinquecento-madrigal]], with which it shares only the name; its near relative is the [[caccia]].'},
    {id: 'ballata', title: 'Ballata (Italian dance song)', folder: 'genre', first: 1330, common: 1380, fade: 1430, forces: 'vi',
      scope: 'monophonic ballate in the Rossi Codex; Landini and the later Trecento composers; the Squarcialupi Codex',
      text: 'The Italian counterpart of the French *virelai* ([[formes-fixes]]): a refrain (*ripresa*), two stanzas of its own music, then the refrain again. At first monophonic, from the middle of the century in two or three voices; it replaces the [[trecento-madrigal]] as the leading form and carries the [[under-third-cadence|Landini cadence]].'},
    {id: 'requiem', title: 'Requiem (Missa pro defunctis)', folder: 'genre', first: 1460, common: 1550, fade: null, forces: 'vi',
      scope: 'the first polyphonic Requiem was probably Guillaume Dufay’s, which is lost (in his will of 1474 he asks for it to be sung); the earliest that survives is Ockeghem’s; then La Rue, Brumel; Victoria, Officium defunctorum (1605); Mozart (1791); Berlioz; Verdi (1874); Fauré',
      uncertain: 'the order of the first two Requiems and their dates. Dufay’s setting is lost and is known only from his will (1474); Ockeghem’s survives but its date is open – one proposal is 1461, which would make it as early as Dufay’s.',
      text: 'The Mass for the dead, without Gloria and Credo, with the sequence *Dies irae* kept by the Missal of 1570 ([[sequence-trope]]). Polyphony comes late to it: the first polyphonic Requiem was probably Dufay’s, but only Ockeghem’s survives, so his is the earliest we can sing. From Mozart on the Requiem is a concert work for chorus and orchestra.'},

    /* --- Renaissance --- */
    {id: 'cinquecento-madrigal', title: 'Madrigal (16th-century Italian)', folder: 'genre', first: 1530, common: 1540, fade: 1640, forces: 'vi',
      scope: 'Madrigali de diversi musici: libro primo de la Serena (Rome, 1530), the first book to carry the name; Verdelot (1533); Arcadelt, Il primo libro di madrigali (1539), the most reprinted madrigal book of the century; Willaert; Rore; Marenzio; Gesualdo; Monteverdi, books I–VIII (1587–1638)',
      text: 'A through-composed setting of a refined poem, free in the mixture of seven- and eleven-syllable lines, for four to six voices. Around 1540 it follows the words phrase by phrase ([[word-painting]]); by 1600 it is the workshop of every dissonance and chromatic device of the [[seconda-pratica]]. It shares only the name with the [[trecento-madrigal]] of two centuries earlier.'},
    {id: 'english-madrigal', title: 'English madrigal', folder: 'genre', first: 1588, common: 1595, fade: 1630, forces: 'v',
      scope: 'Yonge, Musica transalpina (1588); Morley (1593–95); Weelkes (1597); Wilbye (1598); The Triumphs of Oriana (1601)',
      text: 'It begins with Italian madrigals printed with English words in 1588 and is quickly naturalised: lighter, more tuneful, in three to six voices, with a taste for [[word-painting]] and for the *fa-la-la* refrain of the ballett ([[canzonetta]]). One singer to a part, for amateurs at home.'},
    {id: 'canzonetta', title: 'Canzonetta, villanella & balletto', folder: 'genre', first: 1545, common: 1590, fade: 1630, forces: 'v',
      scope: 'Willaert, Canzone villanesche alla napolitana (1545); Gastoldi, Balletti a cinque voci (1591); Vecchi, L’Amfiparnaso (1597); Morley’s canzonets and balletts (1593–95)',
      text: 'The light strophic part-song: three to five voices, mostly [[homophony|homophonic]], syllabic, with dance rhythm and a refrain. The popular counterpart of the learned [[cinquecento-madrigal]] and the successor of the [[frottola]]; in England the balletts of Morley and Weelkes.'},
    {id: 'intermedio', title: 'Intermedio', folder: 'genre', first: 1539, common: 1565, fade: 1630, forces: 'm',
      scope: 'Corteccia for the Medici wedding of 1539; the Florentine intermedi of 1565 and 1589 (Striggio, Malvezzi, Marenzio, Cavalieri, Peri, Caccini)',
      text: 'A musical spectacle between the acts of a spoken comedy at a princely wedding: madrigals, solos to the lute, dances and stage machinery on mythological subjects. It is the direct forerunner of [[opera]]; Peri and Caccini sing in the intermedi of 1589.'},
    {id: 'canzona', title: 'Canzona (instrumental)', folder: 'genre', first: 1523, common: 1580, fade: 1650, forces: 'i',
      scope: 'Marco Antonio Cavazzoni, Recerchari, motetti, canzoni (1523); Maschera, Libro primo de canzoni da sonare (1584); Giovanni Gabrieli; Frescobaldi, Canzoni da sonare (1628)',
      text: 'The instrumental chanson: a lively, imitative piece whose themes open with the long–short–short rhythm of the French chanson, in several contrasting sections. Played on the organ, then by ensembles; it gives the [[trio-sonata]] and the church sonata their shape.'},
    {id: 'fantasia', title: 'Fantasia (fancy)', folder: 'genre', first: 1536, common: 1570, fade: null, forces: 'i',
      scope: 'Milán, El Maestro (1536); Francesco da Milano; Narváez (1538); English consort fancies of Byrd and Gibbons; Sweelinck; Bach, Chromatic Fantasia (c.1720); Mozart K. 475; Schubert, Wanderer-Fantasie (1822)',
      text: 'An instrumental piece whose form comes from the player’s “fantasy”. First it is imitative like the [[ricercar]]; from the 17th century it is free, with sudden turns and virtuoso passages ([[stylus-phantasticus|stylus phantasticus]]); in the 19th century it is a large piece of Romantic invention.'},
    {id: 'tiento', title: 'Tiento (Iberian keyboard & vihuela)', folder: 'genre', first: 1557, common: 1580, fade: 1720, forces: 'i',
      scope: 'Venegas de Henestrosa, Libro de cifra nueva (1557); Cabezón, Obras de música (1578); Correa de Arauxo, Facultad orgánica (1626); Cabanilles',
      text: 'The Spanish and Portuguese counterpart of the [[ricercar]]: an imitative piece in one mode, “trying out” the instrument. Correa de Arauxo adds the *medio registro* (a different stop for each hand, for solos in the treble or bass) and the *falsas*, with bold dissonance.'},
    {id: 'anthem', title: 'Anthem (Anglican)', folder: 'genre', first: 1549, common: 1580, fade: null, forces: 'vi',
      scope: 'Tallis, If ye love me; Byrd; Gibbons, This is the record of John (verse anthem); Purcell; Handel, Chandos Anthems (1717–18); S. S. Wesley',
      text: 'A choral piece on an English text for the Anglican service, born when the Book of Common Prayer (1549) replaces Latin. The *full* anthem is a short imitative [[motet]] in English; the *verse* anthem alternates soloists with accompaniment on organ or viols with the full choir. After 1660 it has strings.'},
    {id: 'ballet-de-cour', title: 'Ballet de cour', folder: 'genre', first: 1581, common: 1610, fade: 1690, forces: 'm',
      scope: 'Beaujoyeulx, Balet comique de la Royne (1581); the ballets of Louis XIII; Lully’s court ballets for Louis XIV (Alcidiane, 1658)',
      text: 'A French court spectacle in which nobles dance and professional singers and instrumentalists perform: airs, dances, spoken verse and machines. In Lully’s hands it supplies the [[french-overture]], the dance suite and the dances of the [[tragedie-lyrique]].'},
    {id: 'masque', title: 'Masque', folder: 'genre', first: 1605, common: 1610, fade: 1642, forces: 'm',
      scope: 'Jonson and Inigo Jones, The Masque of Blackness (1605); Campion’s Lords’ Masque (1613); Henry Lawes, Comus (1634)',
      text: 'The English court entertainment of poetry, song, dance and stage machinery. It takes up the [[lute-song]] and the declaiming [[monody|recitative]], ends with the Civil War (1642), and leads through Davenant’s Siege of Rhodes (1656), the first English opera, to the semi-opera of Purcell.'},

    /* --- Baroque --- */
    {id: 'solo-sonata', title: 'Solo sonata (melody instrument and continuo)', folder: 'genre', first: 1617, common: 1650, fade: null, forces: 'i',
      scope: 'Marini, Affetti musicali (1617); Fontana (1641); Biber, Rosary Sonatas (c.1676); Corelli op. 5 (1700)',
      text: 'One violin (or recorder, viol, later cello) over the [[basso-continuo]]. It takes over the virtuoso passage-work of the voice and the *affetti* of [[monody]]; Corelli’s op. 5 fixes the four-movement church sonata (slow–fast–slow–fast).'},
    {id: 'keyboard-sonata', title: 'Keyboard sonata', folder: 'genre', first: 1696, common: 1740, fade: null, forces: 'i',
      scope: 'Kuhnau, Frische Clavier Früchte (1696) and Biblical Sonatas (1700); Domenico Scarlatti, Essercizi (1738); C. P. E. Bach’s Prussian Sonatas (1742); Haydn, Mozart, Beethoven',
      text: 'A solo piece for harpsichord or piano in several movements, first in the manner of the Italian [[solo-sonata]], then a single-movement binary form (Scarlatti’s more than five hundred), and from the 1770s the home of [[sonata-form]].'},
    {id: 'solo-cantata', title: 'Chamber cantata', folder: 'genre', first: 1620, common: 1650, fade: 1780, forces: 'm',
      scope: 'Grandi, Cantade et arie a voce sola (1620); Carissimi; Luigi Rossi; Barbara Strozzi (1651); Alessandro Scarlatti (about six hundred cantatas); Handel’s Italian cantatas',
      text: 'A secular piece for one or two voices and continuo: a chain of recitatives and arias ([[da-capo-aria]]) on a pastoral or amorous text, sung in a private academy. It is [[opera]] without staging.'},
    {id: 'church-cantata', title: 'Lutheran church cantata', folder: 'genre', first: 1700, common: 1710, fade: 1770, forces: 'm',
      scope: 'Neumeister’s cantata libretti (from c.1700), after the sacred concerto (Schütz, Buxtehude’s Membra Jesu nostri, 1680); Telemann; Bach’s Leipzig annual cycles (from 1723)',
      text: 'A work for the Sunday service in recitatives, arias and chorus, framing a sermon, with [[chorale]] stanzas as the congregation’s own voice. Bach writes about two hundred of them; the form disappears when the sermon text is no longer sung.'},
    {id: 'tragedie-lyrique', title: 'Tragédie lyrique', folder: 'genre', first: 1673, common: 1680, fade: 1790, forces: 'm',
      scope: 'Lully and Quinault, Cadmus et Hermione (1673), Atys (1676), Armide (1686); Rameau, Hippolyte et Aricie (1733); Gluck’s Paris operas',
      text: 'French serious opera in five acts and a prologue: the recitative follows the accents of spoken French declamation, there are few arias, a great deal of chorus and dance in every act, and it opens with a [[french-overture]]. The rival of Italian [[opera]]; the *Querelle des Bouffons* (1752) sets the two camps against each other.'},
    {id: 'ballad-opera', title: 'Ballad opera', folder: 'genre', first: 1728, common: 1730, fade: 1790, forces: 'm',
      scope: 'Gay and Pepusch, The Beggar’s Opera (1728); Dibdin; later Weill and Brecht, Threepenny Opera (1928)',
      text: 'A satirical English play with spoken dialogue and songs set to popular tunes – ballads, folk melodies, borrowed airs. A parody of Italian [[opera-seria|opera seria]], and an ancestor of the [[singspiel]] and of [[musical-theatre]].'},

    /* --- 18th and 19th centuries --- */
    {id: 'opera-comique', title: 'Opéra comique', folder: 'genre', first: 1715, common: 1750, fade: 1920, forces: 'm',
      scope: 'the Paris fair theatres and the Opéra-Comique (1715); Rousseau, Le devin du village (1752); Monsigny, Philidor, Grétry; Boieldieu; Bizet, Carmen (1875)',
      text: 'French opera with spoken dialogue between the musical numbers, grown out of the vaudeville plays at the Paris fairs. The French counterpart of the Italian [[opera-buffa]] and the German [[singspiel]]; with the 19th century it takes serious and tragic subjects too.'},
    {id: 'singspiel', title: 'Singspiel', folder: 'genre', first: 1752, common: 1770, fade: 1830, forces: 'm',
      scope: 'Standfuss and Weisse, Der Teufel ist los (1752); Hiller, Die Jagd (1770); Mozart, Die Entführung aus dem Serail (1782) and Die Zauberflöte (1791); Beethoven, Fidelio (1805); Weber, Der Freischütz (1821)',
      text: 'German opera in the vernacular with spoken dialogue, beginning as an adaptation of the English [[ballad-opera]]. Mozart makes it serious and metaphysical; with Weber it becomes German Romantic opera and leads to [[music-drama]].'},
    {id: 'ballet', title: 'Ballet (stage dance with its own score)', folder: 'genre', first: 1761, common: 1841, fade: null, forces: 'i',
      scope: 'Gluck and Angiolini (1761); Beethoven, The Creatures of Prometheus (1801); Adam, Giselle (1841); Delibes, Coppélia (1870); Tchaikovsky, Swan Lake (1877), The Sleeping Beauty (1890), The Nutcracker (1892); Stravinsky, The Firebird (1910)',
      text: 'The *ballet d’action* tells a story in dance and mime, and the orchestra writes the score for it alone. The Romantic and classical ballet of Paris and St Petersburg makes the dance score a concert genre; the stage dance with its own orchestral piece is the successor of the [[ballet-de-cour]].'},
    {id: 'song-cycle', title: 'Song cycle', folder: 'genre', first: 1816, common: 1823, fade: null, forces: 'm',
      scope: 'Beethoven, An die ferne Geliebte (1816); Schubert, Die schöne Müllerin (1823) and Winterreise (1827); Schumann, Dichterliebe (1840); Mahler; Britten',
      text: 'A set of songs bound by one poet, a story or a plan of keys, so that the whole is heard as one. The [[lied]] grows into a lyric narrative; Schubert’s Winterreise ends in a standstill.'},
    {id: 'etude', title: 'Étude (concert study)', folder: 'genre', first: 1804, common: 1830, fade: null, forces: 'i',
      scope: 'Cramer, Studio per il pianoforte (1804–10); Clementi, Gradus ad Parnassum (1817); Chopin, Études op. 10 (1833) and op. 25; Liszt, Études d’exécution transcendante (1852); Debussy (1915); Ligeti (1985–2001)',
      text: 'A piece on one technical problem. With Chopin and Liszt the exercise becomes a work of art for the concert hall, and the technical problem a subject of invention: a [[character-piece]] with a difficulty. Debussy and Ligeti turn it into a study of sound and rhythm.'},
    {id: 'concert-overture', title: 'Concert overture', folder: 'genre', first: 1826, common: 1830, fade: 1900, forces: 'i',
      scope: 'Mendelssohn, A Midsummer Night’s Dream (1826) and The Hebrides (1830); Berlioz; Brahms, Academic Festival Overture (1880)',
      text: 'An overture with no opera or play to follow: one movement in [[sonata-form]], often with a literary or pictorial subject. The younger relative of the opera overture and an early form of [[program-music]].'},
    {id: 'grand-opera', title: 'Grand opéra', folder: 'genre', first: 1828, common: 1835, fade: 1880, forces: 'm',
      scope: 'Auber, La muette de Portici (1828); Rossini, Guillaume Tell (1829); Meyerbeer, Robert le diable (1831) and Les Huguenots (1836); Halévy, La Juive (1835)',
      text: 'Five-act historical opera at the Paris Opéra: a large chorus, a ballet in the third act, spectacular staging and orchestral colour. The model for the whole of European opera between [[bel-canto-opera]] and the [[music-drama]].'},
    {id: 'operetta', title: 'Operetta', folder: 'genre', first: 1855, common: 1870, fade: 1940, forces: 'm',
      scope: 'Offenbach, Orphée aux enfers (1858); Johann Strauss II, Die Fledermaus (1874); Gilbert and Sullivan; Lehár, Die lustige Witwe (1905)',
      text: 'A light stage work with spoken dialogue, couplets and waltz: the French operetta of Offenbach at the Bouffes-Parisiens (1855), the Viennese operetta of Strauss and Lehár, the English comic operas of Gilbert and Sullivan. A forerunner of [[musical-theatre]].'},
    {id: 'verismo', title: 'Verismo', folder: 'genre', first: 1890, common: 1892, fade: 1920, forces: 'm',
      scope: 'Mascagni, Cavalleria rusticana (1890); Leoncavallo, Pagliacci (1892); Puccini, La bohème (1896)',
      text: 'The “realist” opera: contemporary and often rural or working-class subjects, violent passion, voices declaiming in short, broken phrases over a continuous orchestra. It closes the Italian tradition that began with [[opera]] in Florence.'},
    {id: 'musical-theatre', title: 'Musical theatre', folder: 'genre', first: 1866, common: 1927, fade: null, forces: 'm',
      scope: 'The Black Crook (1866); vaudeville and revue; Kern and Hammerstein, Show Boat (1927); Gershwin, Porgy and Bess (1935); Rodgers and Hammerstein, Oklahoma! (1943)',
      text: 'American stage works of songs, spoken dialogue and dance, fed by [[ragtime-syncopation]], [[jazz-changes|jazz harmony]] and the popular song. Show Boat (1927) welds songs and plot; the “integrated musical” of the 1940s makes the songs part of the drama.'}
,

    /* --- second batch: the uncertain ones, and more --- */
    {id: 'passion', title: 'Passion (setting of the Passion narrative)', folder: 'genre', first: 1450, common: 1500, fade: null, forces: 'vi',
      scope: 'chanted Passion (at least from the 8th c.); responsorial Passions with polyphonic crowd (turba) choruses (15th c.); through-composed “motet” Passions – the earliest is sometimes attributed to Obrecht; Longueval, Passio Domini nostri (presumed 1504); Johann Walter (c.1550); Bach’s St Matthew Passion; Penderecki, St Luke Passion (1963–66)',
      uncertain: 'the beginning. The Gospel was intoned long before polyphony; when the first polyphonic parts were added (in the 15th century) and who wrote the first motet Passion (Obrecht is doubtful) are open questions.',
      text: 'The Gospel of the Passion, sung in Holy Week. By the 13th century different singers take the narrator, Christ and the crowd; in the later 15th century the crowd (and sometimes Christ) is set in polyphony (responsorial Passion), or the whole text is (motet Passion, with a [[cantus-firmus]] of the chant tones). The Lutheran and Baroque Passion adds chorales and arias and leads to the Passion oratorio ([[oratorio]]).'},
    {id: 'zarzuela', title: 'Zarzuela', folder: 'genre', first: 1648, common: 1657, fade: null, forces: 'm',
      scope: 'Calderón: El jardín de Falerina (1648), El laurel de Apolo (1657, the first work called zarzuela; music by Juan Hidalgo, lost); Hidalgo, Celos aun del aire matan (1660, called an opera); 19th-century Spanish zarzuela',
      uncertain: 'the date of the first zarzuela. Calderón’s El jardín de Falerina (1648) is often called its first forerunner but was not yet called zarzuela, and the music of the early works is lost.',
      text: 'Spanish musical theatre in which spoken scenes alternate with song, first at the Madrid court, and named after the royal hunting lodge, the Zarzuela, where the early works were given. It comes back in the 19th century as a Spanish national genre, beside the [[opera-comique|opéra comique]] and the [[operetta]].'},
    {id: 'magnificat', title: 'Magnificat (polyphonic)', folder: 'genre', first: 1420, common: 1480, fade: null, forces: 'vi',
      scope: 'English and Burgundian settings (Dufay, Dunstaple); Josquin; Lassus (over a hundred); Palestrina; Monteverdi (Vespers, 1610); Bach’s Magnificat (1723)',
      uncertain: 'the beginning of the polyphonic Magnificat; the early settings are hard to date.',
      text: 'The canticle of Mary at Vespers, in the eight tones, set in polyphony verse by verse in [[alternatim]] with the chant. It is the one Office piece that composers set in every century; the Magnificat on each of the eight modes is a favourite exercise in the [[church-modes]].'},
    {id: 'lamentations', title: 'Lamentations of Jeremiah', folder: 'genre', first: 1506, common: 1550, fade: 1800, forces: 'vi',
      scope: 'Petrucci’s Lamentationum Jeremiae prophetae liber primus (1506); Tallis; Palestrina; Cavalieri’s Lamentations; Couperin, Leçons de ténèbres',
      text: 'The Latin text of Jeremiah for the last three days of Holy Week (Tenebrae), with the Hebrew letters (Aleph, Beth …) set as little melismas. The mourning genre of the Renaissance, and in France a solo vocal work with continuo.'},
    {id: 'metrical-psalm', title: 'Metrical psalm (Genevan Psalter)', folder: 'genre', first: 1539, common: 1562, fade: null, forces: 'vi',
      scope: 'the Strasbourg psalter (1539); the Genevan Psalter (complete 1562); Goudimel (1565); Sternhold and Hopkins (1562); Sweelinck’s Genevan psalms (1604–21); the Bay Psalm Book (1640)',
      text: 'The Psalms in rhymed verse, sung to one tune per psalm by the whole congregation – the Calvinist alternative to the chant. Composers set the tunes in four voices, mostly note against note ([[homophony]]), for the home; Sweelinck makes whole motets of them.'},
    {id: 'tenorlied', title: 'Tenorlied (German polyphonic song)', folder: 'genre', first: 1450, common: 1500, fade: 1600, forces: 'vi',
      scope: 'Lochamer Liederbuch (c.1452); Isaac (Innsbruck, ich muss dich lassen); Senfl; Hofhaimer; Forster, Frische teutsche Liedlein (1539)',
      text: 'The German song for three to five voices with the melody in the tenor, which the other voices accompany or play around – a [[cantus-firmus]] in secular dress. Its descendant is the [[chorale]] setting.'},
    {id: 'air-de-cour', title: 'Air de cour', folder: 'genre', first: 1571, common: 1600, fade: 1670, forces: 'm',
      scope: 'Adrian Le Roy, Livre d’airs de cour miz sur le luth (1571); Guédron; Boësset; Lambert',
      text: 'The French strophic song for one voice and lute, or for four or five voices, on a courtly love poem; the lute versions are decorated in the second verse (*double*). The French counterpart of the English [[lute-song]], and the source of the songs of the [[ballet-de-cour]].'},
    {id: 'sacred-concerto', title: 'Sacred concerto (geistliches Konzert)', folder: 'genre', first: 1602, common: 1620, fade: 1700, forces: 'm',
      scope: 'Viadana, Cento concerti ecclesiastici (1602); Monteverdi; Schein; Schütz, Kleine geistliche Konzerte (1636); Buxtehude',
      text: 'A sacred piece for one to a few voices with [[basso-continuo]], sometimes with instruments – the church counterpart of [[monody]]. It is the school of the [[church-cantata]].'},
    {id: 'opera-ballet', title: 'Opéra-ballet', folder: 'genre', first: 1697, common: 1710, fade: 1760, forces: 'm',
      scope: 'Campra, L’Europe galante (1697); Rameau, Les Indes galantes (1735)',
      text: 'French stage work of a series of self-contained acts (*entrées*) with different stories under one theme, with song and dance of equal weight; a lighter alternative to the five-act [[tragedie-lyrique]].'},
    {id: 'italian-overture', title: 'Italian overture (sinfonia avanti l’opera)', folder: 'genre', first: 1680, common: 1700, fade: 1780, forces: 'i',
      scope: 'the opera sinfonias of Venice and Naples; Alessandro Scarlatti; Handel; the Neapolitan opera of Hasse, Jommelli',
      uncertain: 'the exact beginning – the three-part type grows gradually in the 1680s and 90s.',
      text: 'The overture of Italian opera in three parts, fast–slow–fast, against the two-part [[french-overture]]. Played at concerts, it gives the first movements of the [[symphony]].'},
    {id: 'divertimento', title: 'Serenade & divertimento', folder: 'genre', first: 1750, common: 1770, fade: null, forces: 'i',
      scope: 'Haydn’s early divertimenti (c.1757–60); Mozart, Haffner Serenade (1776), Gran Partita, Eine kleine Nachtmusik (1787); Beethoven, Serenade op. 8; Dvořák’s and Tchaikovsky’s Serenades for strings (1875, 1880)',
      uncertain: 'the beginning – the names serenade, divertimento and cassation were used loosely, and many early works are undated.',
      text: 'Light music for the evening, outdoors or at table, in five to eight short movements with minuets, for strings or winds ([[wind-harmonie|Harmonie]]) – a social music rather than a concert one. Part of its form passes to the [[string-quartet]] and [[symphony]].'},
    {id: 'melodrama', title: 'Melodrama (spoken word over music)', folder: 'genre', first: 1770, common: 1775, fade: 1900, forces: 'm',
      scope: 'Rousseau, Pygmalion (Lyon, 1770); Georg Benda, Ariadne auf Naxos and Medea (1775); Weber, the Wolf’s Glen in Der Freischütz; Schumann’s Manfred',
      text: 'The actor speaks, the orchestra plays between and under the words. A scene of heightened feeling, in a play or an opera, in which singing would be too much; a distant ancestor of [[sprechstimme]].'},
    {id: 'orchestral-song', title: 'Orchestral song', folder: 'genre', first: 1856, common: 1890, fade: null, forces: 'm',
      scope: 'Berlioz, Les nuits d’été (orchestrated 1856); Mahler, Lieder eines fahrenden Gesellen and Des Knaben Wunderhorn; Richard Strauss, Four Last Songs (1948)',
      uncertain: 'the first date – other early orchestral accompaniments to songs exist.',
      text: 'The [[lied]] with an orchestra instead of a piano: the song gets colour and a wider dynamic range, and the cycle ([[song-cycle]]) becomes a concert piece.'},
    {id: 'spiritual', title: 'Spiritual', folder: 'genre', first: 1867, common: 1871, fade: null, forces: 'vi',
      scope: 'Slave Songs of the United States (1867); the Fisk Jubilee Singers (from 1871); Harry Burleigh’s concert arrangements',
      uncertain: 'the date is that of the first printed collection and the first touring choir; the songs are much older and were passed on orally.',
      text: 'The sacred song of African Americans, with [[blue-notes]], call and response and syncopation. From 1871 the Fisk Jubilee Singers bring it to the concert hall; it is the root of gospel, [[twelve-bar-blues]] and later popular song.'},

    /* --- third batch: the Mass, the tombeau, the capriccio, the piano and the violin --- */
    {id: 'chant-mass', title: 'Mass (plainchant)', folder: 'genre', first: 600, common: 900, fade: null, forces: 'v',
      scope: 'the chants of the Roman Mass: the Proper (Introit, Gradual, Alleluia or Tract, Offertory, Communion) and the Ordinary (Kyrie, Gloria, Credo, Sanctus, Agnus Dei); the Kyriale; Missa de Angelis',
      uncertain: 'the dates. The Mass chants were gathered and fixed in stages (the Agnus Dei is added about 700, the Credo enters the Roman Mass only in 1014) and the earliest notated books are from the 10th century.',
      text: 'The Mass sung in unison, as it is still in the Gregorian rite. The Proper changes with the day; the Ordinary is the same every Sunday and is collected in the Kyriale. It is the monophonic Mass, to be told apart from the [[polyphonic-mass]], which sets the same Ordinary texts for several voices and often on a chant as [[cantus-firmus]].'},
    {id: 'polyphonic-mass', title: 'Polyphonic Mass (Ordinary)', folder: 'genre', first: 1330, common: 1450, fade: null, forces: 'v',
      scope: 'single Ordinary movements in the Ivrea and Apt codices; the Tournai Mass (14th c.), the first Mass copied as one setting of the whole Ordinary, put together from movements; Machaut, Messe de Nostre Dame (before 1365), the earliest complete Ordinary that can be assigned to one composer; Dufay, Ockeghem, Josquin, Palestrina',
      uncertain: 'the beginning. Polyphonic movements of the Ordinary appear in the early 14th century, but the Tournai Mass cannot be dated closely, and it is a compilation of movements, not one composer’s work.',
      text: 'The Ordinary of the Mass sung in several voices, against the [[chant-mass]] in unison. At first single movements – Gloria and Credo in pairs, Kyrie, Sanctus, Agnus Dei – then whole Masses; from about 1420 one tenor and one head-motif bind all movements together ([[cyclic-mass]]), and with the [[parody-mass]] the Mass becomes the main genre of the Renaissance composer.'},
    {id: 'tombeau', title: 'Tombeau', folder: 'genre', first: 1638, common: 1652, fade: 1760, forces: 'i',
      scope: 'Ennemond Gaultier, Tombeau de Mezangeau (1638), the earliest example; the tombeaux for the lutenist Blancrocher (d. 1652) by Froberger, Louis Couperin, Dufaut and Denis Gaultier; Gallot; Ravel, Le Tombeau de Couperin (1914–17)',
      uncertain: 'the first tombeau. Gaultier’s Tombeau de Mezangeau (1638) is said to be the earliest; memorial pavans like Holborne’s (1599) lead up to it.',
      text: 'A “tombstone”: a piece in memory of a dead friend or patron, for the lute and then the harpsichord, in the style of an allemande or a slow pavan. French taste does not want open mourning, so it is restrained, in contrast to the Italian lament ([[lament-bass]]). It falls out of use in the 18th century and is taken up again by Ravel.'},
    {id: 'capriccio', title: 'Capriccio', folder: 'genre', first: 1599, common: 1624, fade: null, forces: 'i',
      scope: 'Stivori, Ricercari, Capricci et Canzoni (1599), the earliest printed pieces with the name; Trabaci (1603); Frescobaldi, Il primo libro di capricci (1624); Farina, Capriccio stravagante (1627); Bach’s Capriccio on the departure of his beloved brother; Locatelli and Paganini’s violin caprices',
      text: 'A lively, loosely built piece, often humorous, in which the composer follows his “caprice”. At first the name is given to [[canzona|canzonas]], [[fantasia|fantasias]] and [[ricercar|ricercars]] built on one theme; Frescobaldi’s twelve capricci of 1624 are variations on a theme with changing time; Farina’s Capriccio stravagante imitates animals on four string instruments; the violin caprice becomes a study in virtuosity ([[etude]]).'},
    {id: 'semi-opera', title: 'Semi-opera (English dramatic opera)', folder: 'genre', first: 1674, common: 1690, fade: 1710, forces: 'm',
      scope: 'Betterton’s adaptation of The Tempest (1674); Locke and Shadwell, Psyche (1675); Purcell, Dioclesian (1690), King Arthur (1691), The Fairy-Queen (1692), The Indian Queen (1695)',
      uncertain: 'the first semi-opera. The Tempest (1674) and Psyche (1673 or 1675 in different sources) are both named; the term itself is a modern one.',
      text: 'A spoken play with large musical episodes – songs, dances, masque scenes – sung by minor characters, supernatural or pastoral figures, while the heroes only speak. A Restoration spectacle with stage machines; it grows from the [[masque]] and is pushed out by Italian [[opera]] early in the 18th century.'},
    {id: 'piano-sonata', title: 'Piano sonata', folder: 'genre', first: 1732, common: 1775, fade: null, forces: 'i',
      scope: 'Giustini, Sonate da cimbalo di piano e forte (Florence, 1732), the earliest music in any genre written specifically for the piano; C. P. E. Bach; Haydn; Mozart; Beethoven’s 32 sonatas; Schubert; Chopin; Liszt',
      text: 'The [[keyboard-sonata]] written for the piano, which Cristofori built in Florence around 1700. Giustini’s twelve sonatas are church sonatas of four or five alternating fast and slow sections; from the 1770s it is the home of [[sonata-form]] and the great solo genre of the piano.'},
    {id: 'unaccompanied-violin', title: 'Unaccompanied solo violin', folder: 'genre', first: 1683, common: 1700, fade: null, forces: 'i',
      scope: 'Westhoff, a suite in the Dresden Mercure galant (1683), the earliest known multi-movement piece for solo violin, and six partitas (published 1696); Biber’s Passacaglia; Bach, Sonatas and Partitas for solo violin (1720); Ysaÿe',
      uncertain: 'the beginning. Westhoff’s collection of 1682 is lost, and the surviving 1696 print may be a reprint of an earlier one.',
      text: 'The violin alone, with no continuo: the player carries melody, bass and harmony by double stops, chords and [[figurenlehre|figures]] that imply several voices. It follows the [[solo-sonata]] with continuo and reaches its summit in Bach’s sonatas and partitas.'},
    {id: 'stabat-mater', title: 'Stabat Mater', folder: 'genre', first: 1400, common: 1550, fade: null, forces: 'vi',
      scope: 'the 13th-century sequence text; Josquin; Palestrina; Pergolesi (1736); Rossini (1841); Dvořák (1877)',
      uncertain: 'the beginning of the polyphonic settings; the text is from the 13th century and was only admitted to the liturgy in 1727, so the early settings were not for the Mass.',
      text: 'A setting of the medieval sequence on the sorrow of Mary at the Cross ([[sequence-trope]]). First a motet-like piece for voices, then, from the 18th century, a work for solo voices, chorus and orchestra: a concert piece with [[word-painting]] of every stanza.'},
    {id: 'organ-mass', title: 'Organ Mass (alternatim)', folder: 'genre', first: 1531, common: 1600, fade: 1780, forces: 'i',
      scope: 'Attaingnant’s Tabulature pour le jeu d’orgues (1531); Cabezón; Frescobaldi, Fiori musicali (1635); Couperin’s organ masses; Nivers',
      uncertain: 'the beginning. Organ pieces for the Mass are older than the first prints, but there is no manuscript source that is easy to date.',
      text: 'The organ plays the verses of the Kyrie, Gloria, Sanctus, Agnus and Magnificat in turn with the choir singing the chant ([[alternatim]]) – a Mass in which half of the music is for instrument. Frescobaldi’s Fiori musicali are the Italian model, Couperin’s Messe pour les paroisses the French.'},
    {id: 'madrigal-comedy', title: 'Madrigal comedy', folder: 'genre', first: 1597, common: 1597, fade: 1610, forces: 'v',
      scope: 'Vecchi, L’Amfiparnaso (Venice, 1597); Banchieri',
      uncertain: 'the date. L’Amfiparnaso was printed in 1597 but the music was sung earlier; the genre is short-lived and has only a few works.',
      text: 'A comedy in madrigals: the stock characters of the *commedia dell’arte* are sung by five voices, in a sequence of short, light pieces. It is not staged, so it is not [[opera]], and its closest relative is the [[canzonetta]].'},
    {id: 'nocturne', title: 'Nocturne', folder: 'genre', first: 1812, common: 1830, fade: 1930, forces: 'i',
      scope: 'Field’s nocturnes; Chopin, Nocturnes op. 9 (1832); Liszt; Fauré; Debussy’s Nocturnes (for orchestra)',
      uncertain: 'the first date. Field’s early nocturnes were published in several steps from about 1812.',
      text: 'A [[character-piece]] for piano with a singing melody for the right hand over a broken-chord accompaniment in the left, as in the [[bel-canto-opera]] aria. Field begins it, Chopin gives it a rich ornamental melody and a wide, singing line.'},
    {id: 'piano-ballade', title: 'Piano ballade', folder: 'genre', first: 1835, common: 1840, fade: null, forces: 'i',
      scope: 'Chopin, Ballade No. 1 in G minor (composed 1831–35); Liszt’s ballades; Brahms, Ballades op. 10 (1854); Fauré',
      uncertain: 'the first date. Chopin’s first Ballade was composed between 1831 and 1835 and printed in 1836.',
      text: 'A narrative piece for piano alone, named after the verse ballad: a lyrical theme returns and is transformed through a series of episodes to a dramatic climax. It is a big form between [[character-piece]] and [[program-music]], in which the story is felt but not told.'},
    {id: 'rhapsody', title: 'Rhapsody', folder: 'genre', first: 1810, common: 1846, fade: null, forces: 'i',
      scope: 'Tomášek, Rhapsodies op. 40 (from 1810); Liszt, Hungarian Rhapsodies (from 1846); Brahms, Rhapsodies op. 79; Dvořák’s Slavonic Rhapsodies; Gershwin, Rhapsody in Blue',
      uncertain: 'the first date. The Czech composer Václav Tomášek is usually named as the creator of the piano rhapsody (about 1810), but the term was used loosely.',
      text: 'A free, improvisatory piece of changing moods, often with a folk or “Gypsy” flavour and a slow-fast ([[stile-concitato|fast and passionate]]) alternation. From the piano it passes to the orchestra with Liszt, Enescu and Dvořák, and into jazz with Gershwin.'},
    {id: 'sinfonia-concertante', title: 'Sinfonia concertante', folder: 'genre', first: 1770, common: 1780, fade: 1830, forces: 'i',
      scope: 'Paris and Mannheim in the 1770s (Cambini, the Stamitzes); Mozart, Sinfonia concertante K. 364; Haydn’s Sinfonia concertante (1792)',
      uncertain: 'the beginning. Paris is the centre of the genre in the 1770s but the first one is hard to name.',
      text: 'A symphony in which two or more soloists stand out against the orchestra: a double [[solo-concerto]] and a [[symphony]] in one. A favourite genre of the Paris concert and of the [[mannheim|Mannheim]] school.'}

  );

  V.elements.push(
    {id: 'psalmody', title: 'Psalmody & psalm tones', folder: 'genre', first: 350, common: 800, fade: null, forces: 'v',
      scope: 'the Psalms of the Office and the Mass on eight psalm tones; antiphonal and responsorial singing; the tonaries (Regino of Prüm, c.900)',
      uncertain: 'the beginning. Christian psalm singing goes back to the first centuries; the eight tones are fixed in the Carolingian period.',
      text: 'The Psalms are chanted on a reciting note with a formula at the start, middle and end, in one of the eight tones ([[church-modes]]), framed by an antiphon. It is the daily bread of the Office and the model of [[falsobordone]].'},
    {id: 'antiphon', title: 'Antiphon & responsory', folder: 'genre', first: 350, common: 800, fade: null, forces: 'v',
      scope: 'the antiphons of the Office; the Marian antiphons (Salve Regina, Alma redemptoris mater, Ave Regina caelorum, Regina caeli); the responsories of Matins',
      uncertain: 'the beginning; antiphonal singing ([[antiphony]]) is attested from the 4th century but the repertory was fixed in the Carolingian period.',
      text: 'The two great families of Office chants. The antiphon is a short melody that frames a psalm; the responsory is a longer chant for soloist and choir with a repeated respond. The four Marian antiphons close the day and become favourite texts for [[motet-renaissance|motets]].'},
    {id: 'planctus', title: 'Planctus (lament)', folder: 'genre', first: 814, common: 1130, fade: 1300, forces: 'v',
      scope: 'Planctus de obitu Karoli (814); the planctus of Peter Abelard; Marian planctus in the Easter plays',
      uncertain: 'the dates. The first planctus is a lament on the death of Charlemagne (814); Abelard’s are of the 12th century and only partly dated.',
      text: 'A Latin lament on a death or a sorrow, in strophes, at first monophonic. The Marian planctus enters the Easter plays ([[liturgical-drama]]); the [[stabat-mater]] is its late child.'},
    {id: 'goliardic-song', title: 'Latin secular song (Goliards)', folder: 'genre', first: 1050, common: 1150, fade: 1300, forces: 'v',
      scope: 'the Cambridge Songs (11th c.); the Carmina Burana manuscript (written c.1230); the Archpoet',
      uncertain: 'the dates. The Cambridge Songs are copied about 1050, the Carmina Burana about 1230, and many of the melodies cannot be read.',
      text: 'Latin songs on love, wine, the seasons and satire, in the style of the courtly song ([[troubadour-song]]), often with a neumed melody. A secular counterpart to the [[conductus]].'},
    {id: 'cantiga', title: 'Cantiga', folder: 'genre', first: 1250, common: 1270, fade: 1350, forces: 'v',
      scope: 'the Cantigas de Santa Maria of Alfonso X of Castile; Martin Codax’s cantigas de amigo',
      uncertain: 'the dates. Alfonso X’s collection was compiled in the later 13th century in several stages.',
      text: 'The Galician-Portuguese song of the Iberian courts: the Marian Cantigas de Santa Maria, with a refrain and strophes, and the secular cantigas of love and friendship. The Iberian counterpart of the [[troubadour-song]] and an ancestor of the [[villancico]].'},
    {id: 'lai', title: 'Lai', folder: 'genre', first: 1200, common: 1300, fade: 1400, forces: 'v',
      scope: 'the Old French lai; Machaut’s lais; the German Leich',
      uncertain: 'the dates. The monophonic lai is of the 12th and 13th centuries and its relation to the sequence is much discussed.',
      text: 'A long song of many strophes, each with its own melody, often sung in pairs like the [[sequence-trope|sequence]]. In Machaut it is the largest of the lyric forms, before the [[formes-fixes]] take over.'},
    {id: 'chanson', title: 'Polyphonic chanson', folder: 'genre', first: 1420, common: 1450, fade: 1600, forces: 'vi',
      scope: 'Binchois, Dufay, Busnois, Ockeghem, Josquin; Sermisy and Janequin (La guerre); the Paris prints of Attaingnant (from 1528)',
      text: 'French secular song in three or four voices. In the 15th century it is a *forme fixe* with a leading top voice and a [[contratenor-bassus|contratenor]]; in the 16th the Parisian chanson becomes lively, syllabic and [[homophony|homophonic]], and is arranged for lute and keyboard ([[intabulation]]).'},
    {id: 'musique-mesuree', title: 'Musique mesurée à l’antique', folder: 'genre', first: 1570, common: 1580, fade: 1610, forces: 'v',
      scope: 'Baïf’s Académie de poésie et de musique (1570); Claude Le Jeune; Jacques Mauduit',
      text: 'French verse set in long and short note values after the metres of Greek and Latin poetry, in simple chordal polyphony. The most extreme result of [[greek-humanism]] in France.'},
    {id: 'humanist-ode', title: 'Humanist ode', folder: 'genre', first: 1507, common: 1520, fade: 1560, forces: 'v',
      scope: 'Petrus Tritonius, Melopoiae (1507); Hofhaimer; Senfl; settings of the odes of Horace',
      text: 'A Latin ode of Horace or a Renaissance poet set note against note, one chord for each syllable, in the metre of the original. Written for school and university, an early meeting of [[greek-humanism|humanism]] and printed music.'},
    {id: 'bicinium', title: 'Bicinium', folder: 'genre', first: 1545, common: 1550, fade: 1620, forces: 'vi',
      scope: 'Georg Rhau, Bicinia gallica, latina, germanica (1545); Lassus, Bicinia (1577)',
      text: 'A piece for two voices, for school: the singers learn to read, to keep their part and to sing in [[two-voice]] counterpoint, mostly in imitation. A teaching genre of the Lutheran schools and a model for [[canon]] and for improvised counterpoint ([[super-librum]]).'},
    {id: 'motet-renaissance', title: 'Motet (Renaissance and later)', folder: 'genre', first: 1450, common: 1480, fade: null, forces: 'vi',
      scope: 'Josquin; Gombert; Lassus; Palestrina; Byrd and Tallis; Gabrieli; Bach, Jesu meine Freude (c.1723); Brahms, op. 74 (1878); Bruckner; Poulenc',
      uncertain: 'the beginning. There is no sharp break between the isorhythmic and the text-based motet, which grows out of the Burgundian and English style about 1450–80.',
      text: 'A sacred piece in several voices on a single Latin text, each phrase worked in a point of [[pervasive-imitation]]. It replaces the polytextual [[motet]] of the Middle Ages and runs on to the 20th century.'},
    {id: 'consort-song', title: 'Consort song (voice and viols)', folder: 'genre', first: 1550, common: 1580, fade: 1620, forces: 'm',
      scope: 'Byrd, Psalmes, Sonets & Songs (1588); Gibbons; songs of the boy actors of the choir schools',
      uncertain: 'the beginning; the earliest consort songs are of the mid-16th century and the sources are hard to date.',
      text: 'A solo voice with three or four viols in imitation, the voice leading in a plain, declaiming line. The English counterpart of the [[lute-song]] and a source of the [[consort]] fantasia.'},
    {id: 'in-nomine', title: 'In nomine', folder: 'genre', first: 1525, common: 1550, fade: 1680, forces: 'i',
      scope: 'Taverner, Missa Gloria tibi Trinitas (c.1525), the Benedictus “In nomine”; Tye; Tallis; Byrd; Gibbons; Purcell (c.1680)',
      uncertain: 'the first date; Taverner’s Mass is of the 1520s and the first separate arrangements are hard to date.',
      text: 'An English instrumental piece on the [[plainchant]] tune of the Benedictus of Taverner’s Mass, held in long notes while the other voices weave imitation round it – for viols, the best-loved [[cantus-firmus]] of the [[consort]]. The last examples are by Purcell.'},
    {id: 'te-deum', title: 'Te Deum', folder: 'genre', first: 1450, common: 1650, fade: null, forces: 'vi',
      scope: 'Lully (1677); Charpentier; Handel, Utrecht (1713) and Dettingen (1743); Haydn; Berlioz (1849); Bruckner (1884); Dvořák (1892)',
      uncertain: 'the beginning. The chant is old; polyphonic settings appear from the 15th century and the ceremonial Te Deum with orchestra is of the 17th.',
      text: 'The hymn of thanks, sung in the Office and on state occasions – coronations, victories, the end of a war – in a ceremonial style with trumpets and drums. A public music of the [[orchestra]] and the chorus.'},
    {id: 'orchestral-suite', title: 'Orchestral suite (overture-suite)', folder: 'genre', first: 1695, common: 1710, fade: 1760, forces: 'i',
      scope: 'Georg Muffat, Florilegium primum (1695); Telemann; Bach, Orchestral Suites BWV 1066–1069; Handel, Water Music (1717)',
      text: 'A [[french-overture]] followed by a series of dances (allemande, courante, sarabande, minuet, gavotte, gigue) for the orchestra; the German answer to Lully’s ballet suites ([[dance-suite]], [[ballet-de-cour]]).'},
    {id: 'intermezzo', title: 'Intermezzo (comic interlude)', folder: 'genre', first: 1706, common: 1720, fade: 1760, forces: 'm',
      scope: 'Pergolesi, La serva padrona (1733), given between the acts of an opera seria; Orlandini; Hasse',
      uncertain: 'the first date; the comic intermezzi of Venice and Naples appear in the first decade of the 18th century.',
      text: 'A short comic piece for two or three singers, given between the acts of a serious opera ([[opera-seria|opera seria]]) and growing into the [[opera-buffa]].'},
    {id: 'ode', title: 'Ode (court and cecilian)', folder: 'genre', first: 1680, common: 1700, fade: 1800, forces: 'm',
      scope: 'Purcell’s welcome songs for Charles II (from 1680) and Come, ye sons of art (1694); Handel, Ode for St Cecilia’s Day (1739)',
      uncertain: 'the first date; the court odes grow out of the welcome songs of the 1680s.',
      text: 'An English choral work with soloists and orchestra for a birthday, a royal return or St Cecilia’s Day (22 November), in recitative, aria and chorus. A secular cousin of the [[church-cantata]] and an ancestor of the English [[oratorio]].'},
    {id: 'dramma-giocoso', title: 'Dramma giocoso', folder: 'genre', first: 1749, common: 1770, fade: 1830, forces: 'm',
      scope: 'Goldoni and Galuppi (from 1749); Mozart and Da Ponte, Don Giovanni (1787)',
      uncertain: 'the first date; Goldoni’s label is used about 1749–50 and its meaning shifts.',
      text: 'The “jocular drama” of the mid-18th century: comic and serious characters stand side by side, from peasants to nobles, so that the [[opera-buffa]] takes in the pathos of serious opera. The form of Mozart’s comic operas with Da Ponte.'},
    {id: 'concert-aria', title: 'Concert aria', folder: 'genre', first: 1760, common: 1780, fade: 1850, forces: 'm',
      scope: 'Mozart, Ch’io mi scordi di te (1786) and Alma grande e nobil core (1789); Beethoven, Ah! perfido (1796)',
      uncertain: 'the beginning; concert arias go back to the 1760s.',
      text: 'A scene of recitative and aria written for a singer to give in a concert, or as an extra number in somebody else’s opera. A free-standing form of the [[da-capo-aria]].'},
    {id: 'string-quintet', title: 'String quintet', folder: 'genre', first: 1771, common: 1785, fade: null, forces: 'i',
      scope: 'Boccherini, quintets with two cellos (from 1771); Mozart, viola quintets K. 515 and 516 (1787); Schubert, C major (1828); Brahms; Dvořák',
      uncertain: 'the first date; Boccherini’s quintets are the first large set but earlier ones exist.',
      text: 'Five string players: a [[string-quartet]] with an extra viola or cello, giving a fuller, orchestral sound. Mozart and Schubert make it a genre of its own.'},
    {id: 'piano-trio', title: 'Piano trio', folder: 'genre', first: 1760, common: 1785, fade: null, forces: 'i',
      scope: 'Haydn; Mozart, K. 496 (1786); Beethoven, op. 1 (1795); Schubert, op. 99 (1827); Brahms; Dvořák, Dumky (1891)',
      uncertain: 'the first date; the early trios are a transition from the accompanied keyboard sonata and cannot be dated closely.',
      text: 'Piano, violin and cello. It grows out of the sonata for keyboard with accompaniment, where the strings only double; with Beethoven the three are equal partners. A central genre of chamber music with the [[string-quartet]].'},
    {id: 'piano-quartet', title: 'Piano quartet', folder: 'genre', first: 1785, common: 1800, fade: null, forces: 'i',
      scope: 'Mozart, G minor K. 478 (1785) and E-flat K. 493 (1786); Beethoven; Brahms, op. 25 (1861); Dvořák; Fauré',
      text: 'Piano with violin, viola and cello. Mozart’s two quartets are the first masterpieces; a larger, more orchestral relative of the [[piano-trio]].'},
    {id: 'piano-quintet', title: 'Piano quintet', folder: 'genre', first: 1797, common: 1842, fade: null, forces: 'i',
      scope: 'Boccherini; Schubert, Trout Quintet (1819); Schumann, op. 44 (1842); Brahms, op. 34 (1864); Dvořák, op. 81 (1887)',
      uncertain: 'the first date; Boccherini’s piano quintets are of the 1790s, but Schumann’s quintet is the model.',
      text: 'A [[string-quartet]] with a piano. Schumann’s quintet of 1842 sets the model of a piano against the full strings: a piece almost for orchestra.'},
    {id: 'wind-quintet', title: 'Wind quintet', folder: 'genre', first: 1811, common: 1820, fade: null, forces: 'i',
      scope: 'Antonín Reicha, 24 wind quintets (1811–20); Danzi; Farrenc; Nielsen (1922); Ligeti, Ten Pieces (1968)',
      uncertain: 'the first date; wind chamber music is older, but the combination is Reicha’s.',
      text: 'Flute, oboe, clarinet, horn and bassoon: five different colours, in the form of a [[string-quartet]]. The Prague-trained Antonín Reicha fixes the genre with his two dozen quintets.'},
    {id: 'sonatina', title: 'Sonatina', folder: 'genre', first: 1790, common: 1797, fade: null, forces: 'i',
      scope: 'Clementi, op. 36 (1797); Kuhlau, op. 20 (1820); Dussek; Ravel, Sonatine (1905)',
      uncertain: 'the first date; sonatinas for teaching appear in the later 18th century.',
      text: 'A short, easy sonata for the pupil, in two or three movements with a small development – the first sonata for the piano student. Later the name is used for light, concise concert works.'},
    {id: 'scherzo', title: 'Scherzo', folder: 'genre', first: 1781, common: 1800, fade: null, forces: 'i',
      scope: 'Haydn’s op. 33 (1781), called “Gli scherzi”; Beethoven; Chopin’s four scherzos (1831–43); Mendelssohn; Bruckner; Mahler',
      text: 'A quick triple-time “joke” that takes the place of the [[minuet-trio|minuet]] in the [[symphony]] and string quartet; Chopin’s scherzos are independent concert pieces.'},
    {id: 'orchestral-mass', title: 'Orchestral Mass', folder: 'genre', first: 1700, common: 1780, fade: null, forces: 'm',
      scope: 'the Neapolitan cantata Mass; Haydn’s late masses (1796–1802); Mozart, C minor Mass (1783); Beethoven, Missa solemnis (1823); Schubert; Bruckner',
      uncertain: 'the beginning; the Mass with orchestra is of the late 17th century and develops gradually.',
      text: 'The Ordinary set for solo voices, chorus and orchestra, with arias and symphonic movements. It continues the [[polyphonic-mass]] in the style of [[opera]] and [[symphony]]; Beethoven’s Missa solemnis is a concert work of the largest scale.'},
    {id: 'auto-sacramental', title: 'Auto sacramental', folder: 'genre', first: 1550, common: 1600, fade: 1765, forces: 'm',
      scope: 'Calderón’s autos for Corpus Christi; Lope de Vega; the villancicos and songs of the Madrid theatres',
      uncertain: 'the beginning; the autos are older than Calderón and the musical parts are mostly lost.',
      text: 'A one-act allegorical play on the Eucharist, performed on Corpus Christi on wagons in the streets, with songs and dances. A Spanish theatre genre with music, banned in 1765.'},
    {id: 'tonadilla', title: 'Tonadilla escénica', folder: 'genre', first: 1750, common: 1770, fade: 1810, forces: 'm',
      scope: 'Luis Misón; Blas de Laserna; the Madrid theatres of 1750–1800',
      uncertain: 'the first date; the early tonadillas are only partly preserved.',
      text: 'A short comic piece with songs for three or four actor-singers, in Spanish and in a popular style, given between the acts of a play in Madrid. A Spanish answer to the [[intermezzo]] and the [[opera-buffa]].'},
    {id: 'waltz', title: 'Waltz', folder: 'genre', first: 1780, common: 1820, fade: null, forces: 'i',
      scope: 'the Ländler and Deutsche in Vienna from the 1780s; Schubert; Lanner; Johann Strauss I and II, The Blue Danube (1867); Chopin; Ravel, La valse',
      uncertain: 'the beginning. The waltz grows out of the Ländler gradually; no single first piece can be named.',
      text: 'The turning dance in 3/4 time. At first a peasant Ländler, it becomes a ballroom dance in Vienna, a piece for the concert hall with Chopin and a symbol of an age in Strauss. A source of the [[character-piece]].'},
    {id: 'polka', title: 'Polka', folder: 'genre', first: 1830, common: 1840, fade: null, forces: 'i',
      scope: 'Bohemia (c.1830) and Prague (1837); Paris (1840); Smetana; Johann Strauss; the polka in The Bartered Bride',
      uncertain: 'the first date; the dance is said to come from Bohemia about 1830, but the origin is not well documented.',
      text: 'A lively dance in 2/4 time from Bohemia, which spreads through the ballrooms of Europe in the 1840s. Smetana and Dvořák set it in their concert and stage music ([[national-opera]]).'},
    {id: 'march', title: 'March', folder: 'genre', first: 1650, common: 1700, fade: null, forces: 'i',
      scope: 'Lully’s marches (from the 1650s); Janissary music; Beethoven; Berlioz; Sousa, The Stars and Stripes Forever (1896)',
      uncertain: 'the beginning; marches for ceremonies exist before Lully but are not preserved in notation.',
      text: 'A piece in even steps in duple time for soldiers on the march and for ceremonies. From Lully’s ceremonial marches to the military band ([[wind-harmonie]]) of the 19th century, and a movement of the [[symphony]] (the funeral march).'},
    {id: 'impromptu', title: 'Impromptu', folder: 'genre', first: 1822, common: 1827, fade: 1930, forces: 'i',
      scope: 'Voříšek, Impromptus op. 7 (1822); Schubert’s impromptus (1827); Chopin; Fauré',
      uncertain: 'the first date; Voříšek’s Impromptus (1822) are the usual starting point.',
      text: 'A piano piece in the manner of an improvisation, with a free-flowing line and a simple form. The Czech composer Jan Václav Voříšek is usually named as the creator; Schubert’s two sets bring it its fame. A [[character-piece]].'},
    {id: 'song-without-words', title: 'Song without words', folder: 'genre', first: 1829, common: 1832, fade: 1900, forces: 'i',
      scope: 'Mendelssohn, Lieder ohne Worte (first book 1832); Tchaikovsky; Fauré',
      uncertain: 'the first date; Mendelssohn wrote the first pieces from 1829 and printed them in 1832.',
      text: 'A piano piece in which the right hand sings a song-like melody over an accompaniment. Mendelssohn invents the title and the genre; it takes the [[lied]] into the parlour. A [[character-piece]].'},
    {id: 'part-song', title: 'Part-song & Liedertafel', folder: 'genre', first: 1809, common: 1840, fade: 1950, forces: 'v',
      scope: 'Zelter’s Berliner Liedertafel (1809); Schubert’s men’s quartets; Mendelssohn; Brahms, Liebeslieder-Walzer op. 52 (1869); the English part-song',
      text: 'A song for several voices, mostly unaccompanied or with a piano, for the amateur [[choral-society]]: the men’s choir (Liedertafel), the mixed choir, the glee club. The main music of civic and national feeling in the 19th century.'},
    {id: 'melodie', title: 'Mélodie (French art song)', folder: 'genre', first: 1840, common: 1870, fade: null, forces: 'm',
      scope: 'Berlioz, Les nuits d’été (1841); Gounod; Fauré, Après un rêve (1877); Duparc; Debussy; Ravel; Poulenc',
      uncertain: 'the first date; the French romance of the 1820s is a forerunner and the name is not fixed until later.',
      text: 'The French counterpart of the German [[lied]]: a song for voice and piano on a poem of the Parnassians and Symbolists, subtle in declamation, with harmony of colour rather than drama. The song of [[impressionism]].'},
    {id: 'choral-symphony', title: 'Choral symphony', folder: 'genre', first: 1824, common: 1840, fade: null, forces: 'm',
      scope: 'Beethoven, Symphony No. 9 (1824); Mendelssohn, Lobgesang (1840); Mahler, Symphonies 2, 3 and 8; Vaughan Williams, A Sea Symphony (1909)',
      text: 'A [[symphony]] with a chorus and soloists, which sings a text in the finale or throughout. Beethoven’s Ninth breaks the line between the symphony and the cantata and gives a model for the monumental choral work.'},
    {id: 'national-opera', title: 'National opera', folder: 'genre', first: 1836, common: 1866, fade: null, forces: 'm',
      scope: 'Glinka, A Life for the Tsar (1836); Moniuszko, Halka (1848); Smetana, The Bartered Bride (1866); Mussorgsky, Boris Godunov; Dvořák, Rusalka (1901); Janáček, Jenůfa (1904)',
      text: 'Opera in the national language, on national history or folk subjects, with folk melody and dance in the score. Against the Italian, French and German models of [[grand-opera]] and [[verismo]] the Russian, Polish, Czech and Hungarian schools make their own repertory, tied to the [[nationalism]] of the time.'},
    {id: 'organ-symphony', title: 'Organ symphony', folder: 'genre', first: 1862, common: 1872, fade: 1940, forces: 'i',
      scope: 'Franck, Grande pièce symphonique (published 1868); Widor, ten organ symphonies (from 1872); Vierne, six symphonies',
      uncertain: 'the first date; Franck’s Grande pièce symphonique is of the 1860s.',
      text: 'A large work for organ in several movements of the Romantic orchestral type, made possible by the orchestral organ of Cavaillé-Coll in Paris. The home of the French symphonic organist: Widor, Vierne and later Messiaen.'},
    {id: 'english-hymn', title: 'English hymn', folder: 'genre', first: 1707, common: 1740, fade: null, forces: 'vi',
      scope: 'Isaac Watts, Hymns and Spiritual Songs (1707); Charles Wesley; Hymns Ancient and Modern (1861)',
      text: 'A congregational song in English on a new religious poem, in stanzas, to a tune that all can sing. It replaces the [[metrical-psalm]] in the Anglican and Methodist churches and is the English counterpart of the [[chorale]].'},
    {id: 'shape-note', title: 'Shape-note singing', folder: 'genre', first: 1801, common: 1840, fade: null, forces: 'v',
      scope: 'The Easy Instructor (1801); Southern Harmony (1835); The Sacred Harp (1844)',
      text: 'American unaccompanied part-singing from tune-books in which each note has its own shape (fa, sol, la, mi): the four-shape system takes [[hexachord|solmisation]] to the singing schools of the American South. Fuguing tunes and open fifths keep a sound of [[open-final|medieval harmony]] alive.'},
    {id: 'country-dance', title: 'Country dance', folder: 'genre', first: 1651, common: 1700, fade: 1830, forces: 'i',
      scope: 'Playford, The English Dancing Master (1651); the contredanse in France; Mozart’s and Beethoven’s contredanses',
      text: 'A set dance of couples in two long lines to a lively tune, from Playford’s *English Dancing Master*. In France it becomes the contredanse, and a source of the final [[rondo]] of the [[symphony]].'},
    {id: 'catch-and-glee', title: 'Catch & glee', folder: 'genre', first: 1761, common: 1780, fade: 1850, forces: 'v',
      scope: 'the Noblemen and Gentlemen’s Catch Club (1761); Webbe; Stevens; Purcell’s catches',
      text: 'English convivial part-music for male voices: a round, often with a double meaning (catch), or a short piece in chordal style (glee). A product of the gentlemen’s club.'},
    {id: 'chamber-symphony', title: 'Chamber symphony', folder: 'genre', first: 1906, common: 1920, fade: null, forces: 'i',
      scope: 'Schoenberg, Chamber Symphony op. 9 (1906); Webern, op. 21; Shostakovich; Britten',
      text: 'A symphony for a small ensemble – fifteen soloists in Schoenberg’s – with the concentration of chamber music and the form of a [[symphony]]. Schoenberg’s op. 9 builds its opening on [[quartal-harmony]].'},
    {id: 'blues', title: 'Blues', folder: 'genre', first: 1900, common: 1912, fade: null, forces: 'vi',
      scope: 'W. C. Handy’s published blues (1912); Mamie Smith, Crazy Blues (1920), the first blues recording; Bessie Smith; Robert Johnson',
      uncertain: 'the beginning. The blues grows up about 1900 as an oral tradition; the first printed blues are of 1908–12 and the first recordings of 1920.',
      text: 'The song of the African-American South: the AAB lyric of three lines on the [[twelve-bar-blues]] form, with [[blue-notes]] and call and response between voice and guitar. The root of jazz, rhythm and blues and rock.'},
    {id: 'tin-pan-alley', title: 'Tin Pan Alley song', folder: 'genre', first: 1890, common: 1920, fade: 1960, forces: 'm',
      scope: 'Irving Berlin; Jerome Kern; George Gershwin; Cole Porter; Harold Arlen; the American Songbook',
      uncertain: 'the first date. The Tin Pan Alley publishers appear about 1890; the AABA 32-bar chorus is fixed by the 1920s.',
      text: 'The popular song of the New York publishers: a short verse and a chorus of 32 bars in AABA form, easily sung and sold as sheet music. Its chords are the material of the [[jazz-changes]] and its tunes the “standards” of the jazz improviser ([[improvised-solo]]).'},
    {id: 'gospel', title: 'Gospel', folder: 'genre', first: 1930, common: 1945, fade: null, forces: 'vi',
      scope: 'Thomas A. Dorsey, Take My Hand, Precious Lord (1932); Mahalia Jackson; Sister Rosetta Tharpe',
      uncertain: 'the first date; the name and style are of the 1930s, though the roots are much older.',
      text: 'The African-American church song of solo and choir, with blues inflection, syncopation and improvised ornament, in the Black churches from the 1930s. Rooted in the [[spiritual]] and a source of soul and rock.'},
    {id: 'tango', title: 'Tango', folder: 'genre', first: 1880, common: 1917, fade: null, forces: 'vi',
      scope: 'Buenos Aires and Montevideo from the 1880s; Carlos Gardel, Mi noche triste (1917); Piazzolla’s nuevo tango (1950s)',
      uncertain: 'the beginning; the tango grows in the 1880s in the port districts and no first piece can be named.',
      text: 'The song and dance of the Río de la Plata, in 2/4 or 4/4 with a marked beat, played by bandoneon, violin, piano and bass. In the concert hall with Piazzolla’s *nuevo tango*.'},
    {id: 'bossa-nova', title: 'Bossa nova', folder: 'genre', first: 1958, common: 1962, fade: null, forces: 'm',
      scope: 'João Gilberto, Chega de saudade (1958); Antônio Carlos Jobim; Stan Getz and João Gilberto (1964)',
      text: 'The Brazilian song of quiet singing and a syncopated guitar rhythm taken from the samba, with the extended chords of cool jazz ([[jazz-changes]]). It goes round the world in the early 1960s.'},
    {id: 'ambient', title: 'Ambient music', folder: 'genre', first: 1978, common: 1990, fade: null, forces: 'i',
      scope: 'Brian Eno, Ambient 1: Music for Airports (1978); Satie’s musique d’ameublement (1917), a forerunner',
      uncertain: 'the beginning; Satie’s “furniture music” of 1917 is a forerunner and the term itself is Eno’s of 1978.',
      text: 'Music designed to be as ignorable as it is interesting: slow, without development, with soft textures, played at low volume in a space. Its ancestors are Satie’s furniture music and the [[minimalism|minimalist]] drone.'}
  );

  /* the first violin sonatas: which is first is open */
  const ss = el('solo-sonata');
  ss.first = 1610;
  ss.scope = 'Cima, Concerti ecclesiastici (1610); Marini, Affetti musicali (1617); Fontana (1641); Biber, Rosary Sonatas (c.1676); Corelli op. 5 (1700)';
  ss.uncertain = 'which violin sonata is the first. Cima’s sonata for violin and violone (1610) and Marini’s Affetti musicali (1617) are the usual candidates; Farina’s Capriccio stravagante (1627) is for four string instruments, and the first unaccompanied violin pieces are later ([[unaccompanied-violin]]).';
  const ks = el('keyboard-sonata'); if (!/piano-sonata/.test(ks.text)) ks.text += ' The sonata written for the piano is the [[piano-sonata]].';

  /* ---------- dates that are open: shown smaller and dashed on the page ---------- */
  [['etude', 'the first date. Collections of exercises exist before Cramer; 1804 is a convenient marker.'],
    ['ballet', 'the beginning. 1761 (Gluck and Angiolini’s Don Juan) is the usual marker of the story ballet, while the court ballet is older ([[ballet-de-cour]]).'],
    ['tiento', 'the beginning. Early Iberian tientos for vihuela and keyboard are hard to date.'],
    ['singspiel', 'the first date. 1752 (Der Teufel ist los) is the usual marker; earlier German comic stage works with songs exist.']
  ].forEach(([id, n]) => { const e = el(id); if (e && !e.uncertain) e.uncertain = n; });

  /* ---------- the new genres in their styles ---------- */
  const add = (sid, ids) => { const s = st(sid); if (s) ids.forEach(i => { if (el(i) && !s.elements.includes(i)) s.elements.push(i); }); };
  add('chant-style', ['hymn']);
  add('trecento', ['trecento-madrigal', 'ballata']);
  add('madrigal', ['cinquecento-madrigal']);
  add('tudor', ['anthem', 'english-madrigal']);
  add('instrumental-ren', ['canzona', 'fantasia']);
  add('english-instrumental', ['fantasia']);
  add('spanish-instrumental', ['tiento', 'fantasia']);
  add('early-baroque', ['solo-cantata', 'solo-sonata', 'canzona', 'masque']);
  add('high-baroque', ['church-cantata', 'solo-sonata']);
  add('french-baroque', ['tragedie-lyrique', 'ballet-de-cour']);
  add('galant', ['keyboard-sonata', 'opera-comique', 'ballad-opera']);
  add('viennese-classical', ['keyboard-sonata', 'singspiel', 'requiem']);
  add('early-romantic', ['song-cycle', 'etude', 'concert-overture', 'grand-opera']);
  add('late-romantic', ['operetta', 'verismo', 'ballet', 'orchestral-song']);
  add('high-baroque', ['passion', 'magnificat', 'italian-overture']);
  add('opera-seria', ['italian-overture']);
  add('burgundian', ['magnificat']);
  add('franco-flemish', ['lamentations', 'tenorlied', 'passion']);
  add('tudor', ['metrical-psalm']);
  add('french-baroque', ['air-de-cour', 'opera-ballet']);
  add('early-baroque', ['sacred-concerto']);
  add('galant', ['divertimento', 'piano-sonata']);
  add('ars-nova', ['polyphonic-mass']);
  add('chant-style', ['chant-mass']);
  add('chant-style', ['psalmody', 'antiphon', 'planctus']);
  add('aquitanian', ['goliardic-song']);
  add('notre-dame', ['lai']);
  add('ars-antiqua', ['cantiga']);
  add('parisian-chanson', ['chanson']);
  add('franco-flemish', ['humanist-ode', 'bicinium', 'motet-renaissance']);
  add('josquin', ['musique-mesuree']);
  add('english-instrumental', ['consort-song', 'in-nomine']);
  add('palestrina', ['te-deum']);
  add('high-baroque', ['orchestral-suite', 'ode']);
  add('opera-seria', ['intermezzo']);
  add('viennese-classical', ['dramma-giocoso', 'concert-aria', 'string-quintet', 'piano-trio', 'piano-quartet', 'sonatina', 'scherzo', 'orchestral-mass']);
  add('galant', ['tonadilla', 'orchestral-mass', 'country-dance']);
  
  add('early-romantic', ['waltz', 'polka', 'impromptu', 'song-without-words', 'part-song', 'piano-quintet', 'wind-quintet', 'melodie', 'choral-symphony']);
  add('nationalism', ['national-opera', 'polka']);
  add('late-romantic', ['organ-symphony', 'march', 'english-hymn', 'shape-note']);
  add('expressionism', ['chamber-symphony']);
  add('early-jazz', ['blues', 'tin-pan-alley']);
  add('swing-era', ['gospel', 'tango']);
  add('minimalism', ['ambient']);

  add('french-baroque', ['tombeau']);
  add('early-baroque', ['capriccio', 'organ-mass']);
  add('high-baroque', ['semi-opera', 'unaccompanied-violin']);
  add('josquin', ['stabat-mater']);
  add('madrigal', ['madrigal-comedy']);
  add('early-romantic', ['nocturne', 'piano-ballade', 'rhapsody', 'piano-sonata']);
  add('late-romantic', ['rhapsody']);
  add('viennese-classical', ['piano-sonata', 'sinfonia-concertante']);
  add('viennese-classical', ['divertimento', 'melodrama']);

  /* the Italian madrigal style: say that the Trecento madrigal is another genre */
  const mad = st('madrigal'); if (mad && !/Trecento/.test(mad.text)) mad.text += ' (The Trecento madrigal of the 14th century is a different genre; see [[trecento-madrigal]].)';

  /* ---------- links to scores and manuscripts (IMSLP, DIAMM) ---------- */
  const url = V.sourceUrl, S = V.works;
  [
    ['Rossi Codex', 'diamm', 'Rossi 215'],
    ['Squarcialupi Codex', 'diamm', 'Squarcialupi'],
    ['Madrigali de diversi musici', 'imslp', 'Madrigali de diversi musici (Various)'],
    ['Il primo libro di madrigali', 'imslp', 'Il primo libro di madrigali (Arcadelt, Jacques)'],
    ['Musica transalpina', 'imslp', 'Musica transalpina (Yonge, Nicholas)'],
    ['Canzone villanesche alla napolitana', 'imslp', 'Canzone villanesche alla napolitana (Willaert, Adrian)'],
    ['Balletti a cinque voci', 'imslp', 'Balletti a cinque voci (Gastoldi, Giovanni Giacomo)'],
    ['L’Amfiparnaso', 'imslp', 'L\'Amfiparnaso (Vecchi, Orazio)'],
    ['Recerchari, motetti, canzoni', 'imslp', 'Recerchari, motetti, canzoni (Cavazzoni, Marco Antonio)'],
    ['Libro primo de canzoni da sonare', 'imslp', 'Libro primo de canzoni da sonare (Maschera, Florentio)'],
    ['Canzoni da sonare', 'imslp', 'Canzoni da sonare (Frescobaldi, Girolamo)'],
    ['Libro de cifra nueva', 'imslp', 'Libro de cifra nueva (Venegas de Henestrosa, Luis)'],
    ['Obras de música', 'imslp', 'Obras de música (Cabezón, Antonio de)'],
    ['Facultad orgánica', 'imslp', 'Facultad orgánica (Correa de Arauxo, Francisco)'],
    ['If ye love me', 'imslp', 'If ye love me (Tallis, Thomas)'],
    ['This is the record of John', 'imslp', 'This is the record of John (Gibbons, Orlando)'],
    ['Chandos Anthems', 'imslp', 'Chandos Anthems, HWV 246-256 (Handel, George Frideric)'],
    ['Balet comique de la Royne', 'imslp', 'Le Balet comique de la Royne (Beaulieu, Lambert de)'],
    ['Affetti musicali', 'imslp', 'Affetti musicali, Op.1 (Marini, Biagio)'],
    ['Corelli op. 5', 'imslp', '12 Violin Sonatas, Op.5 (Corelli, Arcangelo)'],
    ['Frische Clavier Früchte', 'imslp', 'Frische Clavier Früchte (Kuhnau, Johann)'],
    ['Biblical Sonatas', 'imslp', 'Biblische Historien (Kuhnau, Johann)'],
    ['Essercizi', 'imslp', 'Essercizi per gravicembalo (Scarlatti, Domenico)'],
    ['Cantade et arie a voce sola', 'imslp', 'Cantade et arie a voce sola (Grandi, Alessandro)'],
    ['Membra Jesu nostri', 'imslp', 'Membra Jesu nostri, BuxWV 75 (Buxtehude, Dietrich)'],
    ['Cadmus et Hermione', 'imslp', 'Cadmus et Hermione, LWV 49 (Lully, Jean-Baptiste)'],
    ['Atys', 'imslp', 'Atys, LWV 53 (Lully, Jean-Baptiste)'],
    ['Armide', 'imslp', 'Armide, LWV 71 (Lully, Jean-Baptiste)'],
    ['Hippolyte et Aricie', 'imslp', 'Hippolyte et Aricie (Rameau, Jean-Philippe)'],
    ['Le devin du village', 'imslp', 'Le devin du village (Rousseau, Jean-Jacques)'],
    ['Carmen', 'imslp', 'Carmen (Bizet, Georges)'],
    ['The Beggar’s Opera', 'imslp', 'The Beggar\'s Opera (Pepusch, Johann Christoph)'],
    ['Die Entführung aus dem Serail', 'imslp', 'Die Entführung aus dem Serail, K.384 (Mozart, Wolfgang Amadeus)'],
    ['Die Zauberflöte', 'imslp', 'Die Zauberflöte, K.620 (Mozart, Wolfgang Amadeus)'],
    ['Fidelio', 'imslp', 'Fidelio, Op.72 (Beethoven, Ludwig van)'],
    ['Der Freischütz', 'imslp', 'Der Freischütz, J.277 (Weber, Carl Maria von)'],
    ['La muette de Portici', 'imslp', 'La muette de Portici (Auber, Daniel)'],
    ['Guillaume Tell', 'imslp', 'Guillaume Tell (Rossini, Gioachino)'],
    ['Robert le diable', 'imslp', 'Robert le diable (Meyerbeer, Giacomo)'],
    ['Les Huguenots', 'imslp', 'Les Huguenots (Meyerbeer, Giacomo)'],
    ['La Juive', 'imslp', 'La Juive (Halévy, Fromental)'],
    ['Orphée aux enfers', 'imslp', 'Orphée aux enfers (Offenbach, Jacques)'],
    ['Die Fledermaus', 'imslp', 'Die Fledermaus (Strauss Jr., Johann)'],
    ['Die lustige Witwe', 'imslp', 'Die lustige Witwe (Lehár, Franz)'],
    ['Cavalleria rusticana', 'imslp', 'Cavalleria rusticana (Mascagni, Pietro)'],
    ['Pagliacci', 'imslp', 'Pagliacci (Leoncavallo, Ruggero)'],
    ['La bohème', 'imslp', 'La bohème (Puccini, Giacomo)'],
    ['An die ferne Geliebte', 'imslp', 'An die ferne Geliebte, Op.98 (Beethoven, Ludwig van)'],
    ['Die schöne Müllerin', 'imslp', 'Die schöne Müllerin, D.795 (Schubert, Franz)'],
    ['Winterreise', 'imslp', 'Winterreise, D.911 (Schubert, Franz)'],
    ['Dichterliebe', 'imslp', 'Dichterliebe, Op.48 (Schumann, Robert)'],
    ['Studio per il pianoforte', 'imslp', 'Studio per il pianoforte (Cramer, Johann Baptist)'],
    ['Gradus ad Parnassum', 'imslp', 'Gradus ad Parnassum (Clementi, Muzio)'],
    ['Études op. 10', 'imslp', 'Études, Op.10 (Chopin, Frédéric)'],
    ['Études d’exécution transcendante', 'imslp', 'Transcendental Etudes, S.139 (Liszt, Franz)'],
    ['A Midsummer Night’s Dream', 'imslp', 'A Midsummer Night\'s Dream, Op.21 (Mendelssohn, Felix)'],
    ['The Hebrides', 'imslp', 'The Hebrides, Op.26 (Mendelssohn, Felix)'],
    ['Academic Festival Overture', 'imslp', 'Akademische Festouvertüre, Op.80 (Brahms, Johannes)'],
    ['The Creatures of Prometheus', 'imslp', 'Die Geschöpfe des Prometheus, Op.43 (Beethoven, Ludwig van)'],
    ['Giselle', 'imslp', 'Giselle (Adam, Adolphe)'],
    ['Coppélia', 'imslp', 'Coppélia (Delibes, Léo)'],
    ['Swan Lake', 'imslp', 'Swan Lake, Op.20 (Tchaikovsky, Pyotr)'],
    ['The Sleeping Beauty', 'imslp', 'The Sleeping Beauty, Op.66 (Tchaikovsky, Pyotr)'],
    ['The Nutcracker', 'imslp', 'The Nutcracker, Op.71 (Tchaikovsky, Pyotr)'],
    ['The Firebird', 'imslp', 'The Firebird (Stravinsky, Igor)'],
    ['Passio Domini nostri', 'imslp', 'Passio Domini nostri Iesu Christi secundum Matthaeum (Longueval, Antoine de)'],
    ['Lamentationum Jeremiae prophetae liber primus', 'imslp', 'Lamentationum Jeremiae prophetae liber primus (Various)'],
    ['Leçons de ténèbres', 'imslp', 'Leçons de ténèbres (Couperin, François)'],
    ['Frische teutsche Liedlein', 'imslp', 'Frische teutsche Liedlein (Forster, Georg)'],
    ['Livre d’airs de cour', 'imslp', 'Livre d\'airs de cour miz sur le luth (Le Roy, Adrian)'],
    ['Kleine geistliche Konzerte', 'imslp', 'Kleine geistliche Konzerte (Schütz, Heinrich)'],
    ['L’Europe galante', 'imslp', 'L\'Europe galante (Campra, André)'],
    ['Les Indes galantes', 'imslp', 'Les Indes galantes (Rameau, Jean-Philippe)'],
    ['Haffner Serenade', 'imslp', 'Serenade in D major, K.250/248b (Mozart, Wolfgang Amadeus)'],
    ['Eine kleine Nachtmusik', 'imslp', 'Serenade in G major, K.525 (Mozart, Wolfgang Amadeus)'],
    ['Les nuits d’été', 'imslp', 'Les nuits d\'été, Op.7 (Berlioz, Hector)'],
    ['Slave Songs of the United States', 'imslp', 'Slave Songs of the United States (Various)'],
    ['Tombeau de Mezangeau', 'imslp', 'Tombeau de Mezangeau (Gaultier, Ennemond)'],
    ['Le Tombeau de Couperin', 'imslp', 'Le Tombeau de Couperin (Ravel, Maurice)'],
    ['Il primo libro di capricci', 'imslp', 'Capricci, F 1862 (Frescobaldi, Girolamo)'],
    ['Capriccio stravagante', 'imslp', 'Capriccio stravagante (Farina, Carlo)'],
    ['King Arthur', 'imslp', 'King Arthur, Z.628 (Purcell, Henry)'],
    ['The Fairy-Queen', 'imslp', 'The Fairy-Queen, Z.629 (Purcell, Henry)'],
    ['Dioclesian', 'imslp', 'Dioclesian, Z.627 (Purcell, Henry)'],
    ['Sonate da cimbalo di piano e forte', 'imslp', '12 Sonate da cimbalo di piano e forte, Op.1 (Giustini, Lodovico)'],
    ['Sonatas and Partitas for solo violin', 'imslp', 'Sei Solo à Violino senza Basso accompagnato, BWV 1001-1006 (Bach, Johann Sebastian)'],
    ['Fiori musicali', 'imslp', 'Fiori musicali, Op.12 (Frescobaldi, Girolamo)'],
    ['Ballade No. 1', 'imslp', 'Ballade No.1, Op.23 (Chopin, Frédéric)'],
    ['Hungarian Rhapsodies', 'imslp', 'Hungarian Rhapsodies, S.244 (Liszt, Franz)'],
    ['Concerti ecclesiastici', 'imslp', 'Concerti ecclesiastici (Cima, Giovanni Paolo)']
  ].forEach(([text, where, q]) => { if (!S.some(w => w.text === text)) S.push({text, where, href: url(where, q)}); });
})(window.VAULT);
