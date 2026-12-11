/* Tuning Lab — dictionary. Each entry: id, category, room to hear it, related terms, and term + definition in en, de, fr, cs. */
window.GLOSSARY = [
 {
  "id": "cent",
  "cat": "measure",
  "room": "tuner/",
  "see": [
   "ratio",
   "beat",
   "equal-temperament"
  ],
  "l": {
   "en": [
    "Cent",
    "The unit for measuring intervals: one hundredth of an equal-tempered semitone, so 1200 cents make an octave. Because it is logarithmic, the same number of cents is the same musical distance anywhere on the keyboard. A pure fifth is 701.96 c, a pure major third 386.31 c. Trained ears notice a difference of a few cents between two notes sounded one after the other, and much less when they sound together and beat."
   ],
   "de": [
    "Cent",
    "Die Maßeinheit für Intervalle: ein Hundertstel eines gleichstufigen Halbtons, also 1200 Cent auf die Oktave. Da die Skala logarithmisch ist, bedeutet dieselbe Centzahl überall auf der Klaviatur denselben musikalischen Abstand. Eine reine Quinte misst 701,96 c, eine reine große Terz 386,31 c. Geübte Ohren hören bei nacheinander erklingenden Tönen einen Unterschied von wenigen Cent, beim Zusammenklang, wenn er schwebt, noch viel weniger."
   ],
   "fr": [
    "Cent",
    "L’unité de mesure des intervalles : un centième de demi-ton égal, donc 1200 cents à l’octave. L’échelle étant logarithmique, le même nombre de cents représente partout sur le clavier la même distance musicale. Une quinte pure vaut 701,96 c, une tierce majeure pure 386,31 c. Une oreille exercée perçoit quelques cents d’écart entre deux notes successives, et bien moins quand elles sonnent ensemble et battent."
   ],
   "cs": [
    "Cent",
    "Jednotka pro měření intervalů: setina rovnoměrného půltónu, takže oktáva má 1200 centů. Protože je stupnice logaritmická, znamená stejný počet centů na celé klaviatuře stejnou hudební vzdálenost. Čistá kvinta má 701,96 c, čistá velká tercie 386,31 c. Vycvičené ucho rozliší několik centů mezi dvěma tóny znějícími po sobě a mnohem méně, když zní společně a zázněje."
   ],
   "es": [
    "Cent",
    "La unidad para medir intervalos: una centésima parte de un semitono igual temperado, de modo que 1200 cents forman una octava. Como es logarítmica, el mismo número de cents es la misma distancia musical en cualquier lugar del teclado. Una quinta justa mide 701,96 c, una tercera mayor justa 386,31 c. Un oído entrenado percibe una diferencia de pocos cents entre dos notas que suenan una tras otra, y mucho menos cuando suenan juntas y baten."
   ]
  }
 },
 {
  "id": "ratio",
  "cat": "measure",
  "room": "commas/",
  "see": [
   "cent",
   "monochord",
   "harmonic-series"
  ],
  "l": {
   "en": [
    "Frequency ratio",
    "An interval can be described by the ratio of two frequencies, or of two string lengths on the monochord: the octave is 2:1, the fifth 3:2, the fourth 4:3, the major third 5:4, the minor third 6:5. The simpler the ratio, the more the partials of the two notes coincide and the calmer the interval sounds. Ratios are multiplied when intervals are added, and cents are added: that is why both are used."
   ],
   "de": [
    "Frequenzverhältnis",
    "Ein Intervall lässt sich durch das Verhältnis zweier Frequenzen oder zweier Saitenlängen am Monochord beschreiben: Oktave 2:1, Quinte 3:2, Quarte 4:3, große Terz 5:4, kleine Terz 6:5. Je einfacher das Verhältnis, desto mehr Teiltöne beider Töne fallen zusammen und desto ruhiger klingt das Intervall. Beim Zusammensetzen von Intervallen multipliziert man Verhältnisse, während man Cent addiert; deshalb benutzt man beides."
   ],
   "fr": [
    "Rapport de fréquences",
    "On peut décrire un intervalle par le rapport de deux fréquences, ou de deux longueurs de corde au monocorde : l’octave 2:1, la quinte 3:2, la quarte 4:3, la tierce majeure 5:4, la tierce mineure 6:5. Plus le rapport est simple, plus les harmoniques des deux notes coïncident et plus l’intervalle semble calme. Les rapports se multiplient quand on additionne les intervalles, alors que les cents s’additionnent : c’est pourquoi on emploie les deux."
   ],
   "cs": [
    "Poměr frekvencí",
    "Interval lze popsat poměrem dvou frekvencí nebo dvou délek struny na monochordu: oktáva 2:1, kvinta 3:2, kvarta 4:3, velká tercie 5:4, malá tercie 6:5. Čím jednodušší poměr, tím více alikvotních tónů obou tónů splývá a tím klidněji interval zní. Při skládání intervalů se poměry násobí, kdežto centy se sčítají; proto se používají obojí."
   ],
   "es": [
    "Razón de frecuencias",
    "Un intervalo puede describirse por la razón de dos frecuencias, o de dos longitudes de cuerda en el monocordio: la octava es 2:1, la quinta 3:2, la cuarta 4:3, la tercera mayor 5:4, la tercera menor 6:5. Cuanto más simple es la razón, más coinciden los parciales de las dos notas y más sereno suena el intervalo. Las razones se multiplican cuando se suman intervalos, y los cents se suman: por eso se usan ambos."
   ]
  }
 },
 {
  "id": "beat",
  "cat": "measure",
  "room": "commas/",
  "see": [
   "cent",
   "partial"
  ],
  "l": {
   "en": [
    "Beat",
    "When two notes are almost, but not exactly, in tune, their sound swells and fades at a steady speed, equal to the difference of their frequencies. This slow pulsing is the tuner’s main tool: a pure interval is perfectly still; a tempered one beats at a rate that depends on how far it is from pure and how high it lies. Tuners count beats per second to set a temperament by ear."
   ],
   "de": [
    "Schwebung",
    "Wenn zwei Töne fast, aber nicht ganz rein zusammenklingen, schwillt der Klang in gleichmäßigem Tempo an und ab; die Schwebungszahl ist der Unterschied ihrer Frequenzen. Dieses langsame Pulsieren ist das wichtigste Werkzeug des Stimmers: Ein reines Intervall steht völlig still, ein temperiertes schwebt, und zwar umso schneller, je weiter es von rein abweicht und je höher es liegt. Zum Legen einer Temperatur nach Gehör zählt man Schwebungen pro Sekunde."
   ],
   "fr": [
    "Battement",
    "Quand deux notes sont presque, mais pas tout à fait, accordées, le son gonfle et s’atténue à vitesse régulière, égale à la différence de leurs fréquences. Cette lente pulsation est l’outil principal de l’accordeur : un intervalle pur est parfaitement immobile, un intervalle tempéré bat d’autant plus vite qu’il s’écarte du pur et qu’il est aigu. On compte les battements par seconde pour poser un tempérament à l’oreille."
   ],
   "cs": [
    "Zázněj",
    "Když dva tóny ladí téměř, ale ne přesně, zvuk se v pravidelném tempu zesiluje a zeslabuje; rychlost záznějů se rovná rozdílu frekvencí. Toto pomalé pulzování je hlavním nástrojem ladiče: čistý interval stojí zcela klidně, temperovaný zázněje, tím rychleji, čím víc se od čistého liší a čím výš leží. Při ladění temperatury podle sluchu se počítají zázněje za sekundu."
   ],
   "es": [
    "Batimiento",
    "Cuando dos notas están casi, pero no del todo, afinadas, su sonido se hincha y se apaga a una velocidad constante, igual a la diferencia de sus frecuencias. Esta lenta pulsación es la herramienta principal del afinador: un intervalo justo está perfectamente quieto; uno temperado bate a una velocidad que depende de cuánto se aleja de lo justo y de lo agudo que sea. Los afinadores cuentan batimientos por segundo para fijar un temperamento de oído."
   ]
  }
 },
 {
  "id": "partial",
  "cat": "measure",
  "room": "tuner/",
  "see": [
   "harmonic-series",
   "beat"
  ],
  "l": {
   "en": [
    "Partial, overtone",
    "A musical note is a sum of sine waves: the fundamental and higher partials at roughly whole-number multiples of its frequency. Pipes, strings and voices differ in how strong each partial is, which is what we call timbre. Beats between two notes arise mainly where partials of the one nearly coincide with partials of the other."
   ],
   "de": [
    "Teilton, Oberton",
    "Ein Ton besteht aus Sinusschwingungen: dem Grundton und höheren Teiltönen mit etwa ganzzahligen Vielfachen seiner Frequenz. Pfeifen, Saiten und Stimmen unterscheiden sich darin, wie stark jeder Teilton ist; das nennt man Klangfarbe. Schwebungen zwischen zwei Tönen entstehen vor allem dort, wo Teiltöne des einen fast mit Teiltönen des anderen zusammenfallen."
   ],
   "fr": [
    "Harmonique, partiel",
    "Une note est une somme d’ondes sinusoïdales : le fondamental et des partiels plus aigus, à peu près aux multiples entiers de sa fréquence. Tuyaux, cordes et voix diffèrent par l’intensité de chaque partiel, ce qu’on appelle timbre. Les battements entre deux notes naissent surtout là où des partiels de l’une coïncident presque avec ceux de l’autre."
   ],
   "cs": [
    "Alikvotní tón, parciál",
    "Tón se skládá ze sinusových vln: základního tónu a vyšších složek, jejichž frekvence jsou zhruba celými násobky základní. Píšťaly, struny a hlasy se liší tím, jak silná je každá složka, a tomu říkáme barva zvuku. Zázněje mezi dvěma tóny vznikají hlavně tam, kde složky jednoho téměř splývají se složkami druhého."
   ],
   "es": [
    "Parcial, armónico",
    "Una nota musical es una suma de ondas senoidales: el fundamental y parciales más agudos en frecuencias aproximadamente múltiplos enteros de la suya. Los tubos, las cuerdas y las voces se diferencian en la intensidad de cada parcial, lo que llamamos timbre. Los batimientos entre dos notas surgen sobre todo allí donde parciales de una casi coinciden con parciales de la otra."
   ]
  }
 },
 {
  "id": "harmonic-series",
  "cat": "measure",
  "room": "edo/",
  "see": [
   "partial",
   "ratio",
   "harmonic-seventh"
  ],
  "l": {
   "en": [
    "Harmonic series",
    "The series of partials 1, 2, 3, 4, 5 … above a fundamental, with frequencies in the ratios 1:2:3:4:5. Its early members give the octave (2:1), the fifth (3:2), the fourth (4:3), the major third (5:4) and the minor third (6:5), so it is often taken as the natural source of the pure intervals. From the seventh partial on, the intervals no longer fit the usual twelve-note system."
   ],
   "de": [
    "Obertonreihe",
    "Die Reihe der Teiltöne 1, 2, 3, 4, 5 … über einem Grundton, deren Frequenzen sich wie 1:2:3:4:5 verhalten. Ihre ersten Glieder ergeben Oktave (2:1), Quinte (3:2), Quarte (4:3), große Terz (5:4) und kleine Terz (6:5); man sieht in ihr deshalb oft die natürliche Quelle der reinen Intervalle. Ab dem siebten Teilton passen die Intervalle nicht mehr in das gewohnte System der zwölf Töne."
   ],
   "fr": [
    "Série harmonique",
    "La suite des partiels 1, 2, 3, 4, 5 … au-dessus d’un fondamental, dont les fréquences sont dans les rapports 1:2:3:4:5. Ses premiers termes donnent l’octave (2:1), la quinte (3:2), la quarte (4:3), la tierce majeure (5:4) et la tierce mineure (6:5) ; on y voit donc souvent la source naturelle des intervalles purs. À partir du septième partiel, les intervalles ne rentrent plus dans le système habituel de douze notes."
   ],
   "cs": [
    "Řada alikvotních tónů",
    "Řada složek 1, 2, 3, 4, 5 … nad základním tónem, jejichž frekvence jsou v poměrech 1:2:3:4:5. Její první členy dávají oktávu (2:1), kvintu (3:2), kvartu (4:3), velkou tercii (5:4) a malou tercii (6:5), a proto se v ní často vidí přirozený zdroj čistých intervalů. Od sedmé složky už intervaly do obvyklé soustavy dvanácti tónů nezapadají."
   ],
   "es": [
    "Serie armónica",
    "La serie de parciales 1, 2, 3, 4, 5 … sobre un fundamental, con frecuencias en las razones 1:2:3:4:5. Sus primeros miembros dan la octava (2:1), la quinta (3:2), la cuarta (4:3), la tercera mayor (5:4) y la tercera menor (6:5), por lo que a menudo se toma como fuente natural de los intervalos justos. A partir del séptimo parcial, los intervalos ya no encajan en el sistema habitual de doce notas."
   ]
  }
 },
 {
  "id": "harmonic-seventh",
  "cat": "measure",
  "room": "temperaments/#euler",
  "see": [
   "harmonic-series",
   "limit"
  ],
  "l": {
   "en": [
    "Harmonic seventh (7:4)",
    "The minor seventh taken from the seventh partial: 7:4, 968.8 cents, about 31 cents narrower than the equal-tempered minor seventh. It is the colour many hear in a dominant seventh chord sung or played pure. No ordinary keyboard tuning contains it."
   ],
   "de": [
    "Naturseptime (7:4)",
    "Die kleine Septime aus dem siebten Teilton: 7:4, 968,8 Cent, rund 31 Cent enger als die gleichstufige kleine Septime. Es ist die Farbe, die viele im rein gesungenen oder gespielten Dominantseptakkord hören. Keine gewöhnliche Tastenstimmung enthält sie."
   ],
   "fr": [
    "Septième harmonique (7:4)",
    "La septième mineure issue du septième partiel : 7:4, 968,8 cents, environ 31 cents plus étroite que la septième mineure égale. C’est la couleur que beaucoup entendent dans un accord de septième de dominante chanté ou joué pur. Aucun accord ordinaire de clavier ne la contient."
   ],
   "cs": [
    "Přirozená septima (7:4)",
    "Malá septima odvozená ze sedmé složky: 7:4, 968,8 centů, asi o 31 centů užší než rovnoměrná malá septima. Je to barva, kterou mnozí slyší v čistě zpívaném nebo hraném dominantním septakordu. Žádné běžné ladění kláves ji neobsahuje."
   ],
   "es": [
    "Séptima armónica (7:4)",
    "La séptima menor tomada del séptimo parcial: 7:4, 968,8 cents, unos 31 cents más estrecha que la séptima menor del temperamento igual. Es el color que muchos oyen en un acorde de séptima de dominante cantado o tocado justo. Ninguna afinación corriente de teclado la contiene."
   ]
  }
 },
 {
  "id": "limit",
  "cat": "measure",
  "room": "temperaments/#euler",
  "see": [
   "ratio",
   "harmonic-series",
   "euler-lattice"
  ],
  "l": {
   "en": [
    "Limit (5-limit, 7-limit …)",
    "A way of classifying pure tunings by the largest prime number that occurs in their ratios. The Pythagorean tuning is 3-limit (only the primes 2 and 3), ordinary just intonation 5-limit (it adds the pure third 5:4), and tunings with the harmonic seventh 7:4 are 7-limit. A higher limit means more kinds of pure interval, but also more notes to the octave."
   ],
   "de": [
    "Limit (5-Limit, 7-Limit …)",
    "Eine Einteilung reiner Stimmungen nach der größten Primzahl in ihren Verhältnissen. Die pythagoreische Stimmung ist 3-Limit (nur die Primzahlen 2 und 3), die übliche reine Stimmung 5-Limit (sie fügt die reine Terz 5:4 hinzu), Stimmungen mit der Naturseptime 7:4 sind 7-Limit. Ein höheres Limit bedeutet mehr Arten reiner Intervalle, aber auch mehr Töne pro Oktave."
   ],
   "fr": [
    "Limite (limite 5, limite 7 …)",
    "Une façon de classer les accords purs d’après le plus grand nombre premier présent dans leurs rapports. L’accord pythagoricien est de limite 3 (seulement les nombres premiers 2 et 3), l’intonation juste ordinaire de limite 5 (elle ajoute la tierce pure 5:4), les accords avec la septième harmonique 7:4 de limite 7. Une limite plus élevée donne plus de sortes d’intervalles purs, mais aussi plus de notes à l’octave."
   ],
   "cs": [
    "Limit (5-limit, 7-limit …)",
    "Způsob třídění čistých ladění podle největšího prvočísla v jejich poměrech. Pythagorejské ladění je 3-limit (jen prvočísla 2 a 3), běžné čisté ladění 5-limit (přidává čistou tercii 5:4) a ladění s přirozenou septimou 7:4 je 7-limit. Vyšší limit znamená více druhů čistých intervalů, ale také více tónů v oktávě."
   ],
   "es": [
    "Límite (límite 5, límite 7 …)",
    "Una manera de clasificar las afinaciones justas por el mayor número primo que aparece en sus razones. La afinación pitagórica es de límite 3 (solo los primos 2 y 3), la entonación justa ordinaria de límite 5 (añade la tercera justa 5:4) y las afinaciones con la séptima armónica 7:4 son de límite 7. Un límite más alto significa más clases de intervalos justos, pero también más notas por octava."
   ]
  }
 },
 {
  "id": "comma",
  "cat": "ivl",
  "room": "commas/",
  "see": [
   "pythagorean-comma",
   "syntonic-comma",
   "schisma",
   "diesis"
  ],
  "l": {
   "en": [
    "Comma",
    "A very small interval that appears when two ways of reaching “the same” note disagree. The word comes from the Greek for a piece cut off. The two commas that matter most for tuning are the Pythagorean comma (about 23.5 c) and the syntonic comma (about 21.5 c); the schisma and the diesis are two further ones. Every temperament is a decision about where to hide these commas."
   ],
   "de": [
    "Komma",
    "Ein sehr kleines Intervall, das entsteht, wenn zwei Wege zum „selben“ Ton nicht übereinstimmen. Das Wort kommt aus dem Griechischen und meint ein abgeschnittenes Stück. Die beiden wichtigsten Kommata für die Stimmung sind das pythagoreische (etwa 23,5 c) und das syntonische Komma (etwa 21,5 c); Schisma und Diesis sind zwei weitere. Jede Temperatur entscheidet, wo man diese Kommata versteckt."
   ],
   "fr": [
    "Comma",
    "Un très petit intervalle qui apparaît quand deux chemins vers la « même » note ne coïncident pas. Le mot vient du grec et désigne un morceau coupé. Les deux commas les plus importants pour l’accord sont le comma pythagoricien (environ 23,5 c) et le comma syntonique (environ 21,5 c) ; le schisma et la diésis en sont deux autres. Tout tempérament décide où cacher ces commas."
   ],
   "cs": [
    "Koma",
    "Velmi malý interval, který vznikne, když se dvě cesty k „témuž“ tónu neshodnou. Slovo pochází z řečtiny a znamená odříznutý kousek. Dvě nejdůležitější komata pro ladění jsou pythagorejské (asi 23,5 c) a syntonické (asi 21,5 c); schisma a diesis jsou další dvě. Každá temperatura rozhoduje o tom, kam se tato komata ukryjí."
   ],
   "es": [
    "Coma",
    "Un intervalo muy pequeño que aparece cuando dos maneras de llegar a «la misma» nota no coinciden. La palabra viene del griego, «trozo cortado». Las dos comas que más importan para la afinación son la coma pitagórica (unos 23,5 c) y la coma sintónica (unos 21,5 c); el esquisma y la diesis son otras dos. Todo temperamento es una decisión sobre dónde esconder estas comas."
   ]
  }
 },
 {
  "id": "pythagorean-comma",
  "cat": "ivl",
  "room": "commas/",
  "see": [
   "comma",
   "wolf",
   "circle-of-fifths"
  ],
  "l": {
   "en": [
    "Pythagorean comma",
    "The amount by which twelve pure fifths overshoot seven octaves: the ratio 531441:524288, about 23.46 cents. Because 3 and 2 never meet in powers, the circle of fifths cannot close with pure fifths. In Pythagorean tuning the whole comma lands on one fifth, the wolf; in equal temperament it is shared among all twelve, each narrowed by 1.96 cents."
   ],
   "de": [
    "Pythagoreisches Komma",
    "Der Betrag, um den zwölf reine Quinten sieben Oktaven übersteigen: das Verhältnis 531441:524288, etwa 23,46 Cent. Weil Potenzen von 3 und 2 nie zusammentreffen, kann sich der Quintenzirkel mit reinen Quinten nicht schließen. In der pythagoreischen Stimmung trägt eine einzige Quinte, der Wolf, das ganze Komma; in der gleichstufigen Stimmung verteilt es sich auf alle zwölf, jede um 1,96 Cent verengt."
   ],
   "fr": [
    "Comma pythagoricien",
    "La quantité dont douze quintes pures dépassent sept octaves : le rapport 531441:524288, environ 23,46 cents. Comme les puissances de 3 et de 2 ne se rencontrent jamais, le cycle des quintes ne peut se refermer avec des quintes pures. Dans l’accord pythagoricien, tout le comma tombe sur une seule quinte, le loup ; dans le tempérament égal, il est réparti sur les douze, chacune rétrécie de 1,96 cent."
   ],
   "cs": [
    "Pythagorejské koma",
    "Míra, o kterou dvanáct čistých kvint přesahuje sedm oktáv: poměr 531441:524288, asi 23,46 centu. Protože mocniny čísel 3 a 2 se nikdy nesejdou, kvintový kruh se z čistých kvint nikdy neuzavře. V pythagorejském ladění nese celé koma jediná kvinta, vlk; v rovnoměrném ladění se rozdělí na všech dvanáct, každá je užší o 1,96 centu."
   ],
   "es": [
    "Coma pitagórica",
    "La cantidad en que doce quintas justas superan a siete octavas: la razón 531441:524288, unos 23,46 cents. Como 3 y 2 nunca coinciden en sus potencias, el círculo de quintas no puede cerrarse con quintas justas. En la afinación pitagórica toda la coma recae sobre una quinta, el lobo; en el temperamento igual se reparte entre las doce, cada una estrechada 1,96 cents."
   ]
  }
 },
 {
  "id": "syntonic-comma",
  "cat": "ivl",
  "room": "commas/",
  "see": [
   "comma",
   "meantone",
   "just-intonation"
  ],
  "l": {
   "en": [
    "Syntonic comma",
    "The difference between the Pythagorean major third (81:64) and the pure one (5:4): the ratio 81:80, about 21.51 cents. It is also the amount by which four pure fifths exceed two octaves plus a pure major third. Meantone temperaments narrow the fifths by a fraction of this comma so that thirds become pure; in just intonation it appears as the two sizes of whole tone, 9:8 and 10:9."
   ],
   "de": [
    "Syntonisches Komma",
    "Der Unterschied zwischen der pythagoreischen großen Terz (81:64) und der reinen (5:4): das Verhältnis 81:80, etwa 21,51 Cent. Um diesen Betrag übertreffen vier reine Quinten zwei Oktaven plus eine reine große Terz. Mitteltönige Temperaturen verengen die Quinten um einen Bruchteil dieses Kommas, damit die Terzen rein werden; in der reinen Stimmung zeigt es sich als die zwei Ganztongrößen 9:8 und 10:9."
   ],
   "fr": [
    "Comma syntonique",
    "La différence entre la tierce majeure pythagoricienne (81:64) et la tierce pure (5:4) : le rapport 81:80, environ 21,51 cents. C’est aussi ce dont quatre quintes pures dépassent deux octaves plus une tierce majeure pure. Les tempéraments mésotoniques rétrécissent les quintes d’une fraction de ce comma pour rendre les tierces pures ; dans l’intonation juste, il apparaît sous la forme des deux tons 9:8 et 10:9."
   ],
   "cs": [
    "Syntonické koma",
    "Rozdíl mezi pythagorejskou velkou tercií (81:64) a čistou (5:4): poměr 81:80, asi 21,51 centu. O tolik čtyři čisté kvinty přesahují dvě oktávy a čistou velkou tercii. Středotónová ladění zužují kvinty o zlomek tohoto komatu, aby tercie byly čisté; v čisté intonaci se projevuje jako dvě velikosti celého tónu, 9:8 a 10:9."
   ],
   "es": [
    "Coma sintónica",
    "La diferencia entre la tercera mayor pitagórica (81:64) y la justa (5:4): la razón 81:80, unos 21,51 cents. Es también la cantidad en que cuatro quintas justas superan a dos octavas más una tercera mayor justa. Los temperamentos mesotónicos estrechan las quintas en una fracción de esta coma para que las terceras sean justas; en la entonación justa aparece como los dos tamaños de tono entero, 9:8 y 10:9."
   ]
  }
 },
 {
  "id": "schisma",
  "cat": "ivl",
  "room": "commas/",
  "see": [
   "comma",
   "pythagorean-comma",
   "syntonic-comma"
  ],
  "l": {
   "en": [
    "Schisma",
    "The tiny difference between the Pythagorean and the syntonic comma: 32805:32768, about 1.95 cents. It is so small that eight pure fifths and one pure major third together almost exactly make five octaves. Temperaments such as Kirnberger’s treat a fifth “a schisma narrow” as practically pure."
   ],
   "de": [
    "Schisma",
    "Der winzige Unterschied zwischen pythagoreischem und syntonischem Komma: 32805:32768, etwa 1,95 Cent. Er ist so klein, dass acht reine Quinten und eine reine große Terz zusammen fast genau fünf Oktaven ergeben. In Temperaturen wie der Kirnbergers gilt eine „ein Schisma zu enge“ Quinte als praktisch rein."
   ],
   "fr": [
    "Schisma",
    "La minuscule différence entre le comma pythagoricien et le comma syntonique : 32805:32768, environ 1,95 cent. Elle est si petite que huit quintes pures et une tierce majeure pure font ensemble presque exactement cinq octaves. Dans des tempéraments comme celui de Kirnberger, une quinte « trop étroite d’un schisma » passe pour pratiquement pure."
   ],
   "cs": [
    "Schisma",
    "Nepatrný rozdíl mezi pythagorejským a syntonickým komatem: 32805:32768, asi 1,95 centu. Je tak malý, že osm čistých kvint a jedna čistá velká tercie dají dohromady téměř přesně pět oktáv. V temperaturách jako Kirnbergerova se kvinta „užší o schisma“ považuje prakticky za čistou."
   ],
   "es": [
    "Esquisma",
    "La diminuta diferencia entre la coma pitagórica y la sintónica: 32805:32768, unos 1,95 cents. Es tan pequeña que ocho quintas justas y una tercera mayor justa juntas hacen casi exactamente cinco octavas. Temperamentos como el de Kirnberger tratan una quinta «estrecha en un esquisma» como prácticamente justa."
   ]
  }
 },
 {
  "id": "diesis",
  "cat": "ivl",
  "room": "clavemusicum/",
  "see": [
   "comma",
   "enharmonic"
  ],
  "l": {
   "en": [
    "Diesis",
    "Originally a small interval smaller than a semitone. Today the great diesis is meant (128:125, 41.06 cents): the amount by which three pure major thirds fall short of an octave, and the gap between G♯ and A♭ in a tuning with pure thirds. Vicentino’s keyboards have extra keys to play the diesis."
   ],
   "de": [
    "Diesis",
    "Ursprünglich ein kleines Intervall unterhalb des Halbtons. Heute meint man meist die große Diesis (128:125, 41,06 Cent): den Betrag, um den drei reine große Terzen hinter einer Oktave zurückbleiben, und den Abstand zwischen G♯ und A♭ in einer Stimmung mit reinen Terzen. Vicentinos Tasteninstrumente haben zusätzliche Tasten, um die Diesis zu spielen."
   ],
   "fr": [
    "Diésis",
    "À l’origine un petit intervalle inférieur au demi-ton. Aujourd’hui on entend surtout la grande diésis (128:125, 41,06 cents) : ce qui manque à trois tierces majeures pures pour faire une octave, et l’écart entre sol♯ et la♭ dans un accord à tierces pures. Les claviers de Vicentino ont des touches supplémentaires pour jouer la diésis."
   ],
   "cs": [
    "Diesis",
    "Původně malý interval menší než půltón. Dnes se obvykle míní velká diesis (128:125, 41,06 centu): o tolik tři čisté velké tercie nedosahují oktávy, a také rozdíl mezi G♯ a A♭ v ladění s čistými tercemi. Vicentinovy klávesové nástroje mají navíc klávesy pro hru diesis."
   ],
   "es": [
    "Diesis",
    "Originalmente un intervalo pequeño, menor que un semitono. Hoy se entiende la diesis mayor (128:125, 41,06 cents): la cantidad en que tres terceras mayores justas quedan cortas de una octava, y el hueco entre G♯ y A♭ en una afinación con terceras justas. Los teclados de Vicentino tienen teclas adicionales para tocar la diesis."
   ]
  }
 },
 {
  "id": "limma",
  "cat": "ivl",
  "room": "temperaments/",
  "see": [
   "pythagorean-comma",
   "pythagorean-tuning"
  ],
  "l": {
   "en": [
    "Limma and apotome",
    "The two Pythagorean semitones. The limma (256:243, 90.2 cents) is the diatonic semitone, what is left of a fourth after two whole tones. The apotome (2187:2048, 113.7 cents) is the chromatic semitone, the difference between a whole tone and a limma. Their difference is the Pythagorean comma. The Pythagorean sharps are high and the flats low because of this."
   ],
   "de": [
    "Limma und Apotome",
    "Die zwei pythagoreischen Halbtöne. Das Limma (256:243, 90,2 Cent) ist der diatonische Halbton, was von einer Quarte nach zwei Ganztönen übrig bleibt. Die Apotome (2187:2048, 113,7 Cent) ist der chromatische Halbton, der Unterschied zwischen einem Ganzton und einem Limma. Ihr Unterschied ist das pythagoreische Komma. Deshalb sind pythagoreische Kreuztöne hoch und B-Töne tief."
   ],
   "fr": [
    "Limma et apotomé",
    "Les deux demi-tons pythagoriciens. Le limma (256:243, 90,2 cents) est le demi-ton diatonique, ce qui reste d’une quarte après deux tons. L’apotomé (2187:2048, 113,7 cents) est le demi-ton chromatique, la différence entre un ton et un limma. Leur différence est le comma pythagoricien. C’est pourquoi, dans l’accord pythagoricien, les dièses sont hauts et les bémols bas."
   ],
   "cs": [
    "Limma a apotome",
    "Dva pythagorejské půltóny. Limma (256:243, 90,2 centu) je diatonický půltón, to, co zbude z kvarty po dvou celých tónech. Apotome (2187:2048, 113,7 centu) je chromatický půltón, rozdíl mezi celým tónem a limmatem. Jejich rozdíl je pythagorejské koma. Proto jsou v pythagorejském ladění křížky vysoko a béčka nízko."
   ],
   "es": [
    "Limma y apótome",
    "Los dos semitonos pitagóricos. El limma (256:243, 90,2 cents) es el semitono diatónico, lo que queda de una cuarta tras dos tonos enteros. El apótome (2187:2048, 113,7 cents) es el semitono cromático, la diferencia entre un tono entero y un limma. Su diferencia es la coma pitagórica. Por eso los sostenidos pitagóricos son altos y los bemoles bajos."
   ]
  }
 },
 {
  "id": "wolf",
  "cat": "ivl",
  "room": "temperaments/",
  "see": [
   "pythagorean-comma",
   "circle-of-fifths",
   "enharmonic"
  ],
  "l": {
   "en": [
    "Wolf fifth",
    "The one fifth in the circle that has to take up what the others leave over, so it is badly out of tune and “howls”. In Pythagorean tuning it is 23.5 cents too narrow; in quarter-comma meantone it is about 35.7 cents too wide. Players avoided it by keeping to keys that do not use it, and instruments sometimes had split keys. Well temperaments spread the leftover so that there is no wolf."
   ],
   "de": [
    "Wolfsquinte",
    "Die eine Quinte im Zirkel, die aufnehmen muss, was die anderen übrig lassen, und deshalb stark verstimmt „heult“. In der pythagoreischen Stimmung ist sie um 23,5 Cent zu eng, in der Viertelkomma-Mitteltönigkeit um etwa 35,7 Cent zu weit. Spieler mieden sie, indem sie in Tonarten blieben, die sie nicht brauchen, und manche Instrumente hatten geteilte Tasten. Wohltemperierte Stimmungen verteilen den Rest, sodass es keinen Wolf gibt."
   ],
   "fr": [
    "Quinte du loup",
    "La seule quinte du cycle qui doit absorber ce que les autres laissent, et qui donc est très fausse et « hurle ». Dans l’accord pythagoricien, elle est trop étroite de 23,5 cents ; dans le mésotonique au quart de comma, trop large d’environ 35,7 cents. Les musiciens l’évitaient en restant dans des tonalités qui ne s’en servent pas, et certains instruments avaient des touches brisées. Les tempéraments inégaux répartissent le reste, de sorte qu’il n’y a plus de loup."
   ],
   "cs": [
    "Vlčí kvinta",
    "Jediná kvinta v kruhu, která musí pojmout to, co ostatní nechají, a proto je silně rozladěná a „vyje“. V pythagorejském ladění je o 23,5 centu užší, ve čtvrtkomatovém středotónovém asi o 35,7 centu širší. Hráči se jí vyhýbali tím, že zůstávali v tóninách, které ji nepoužívají, a některé nástroje měly dělené klávesy. Dobře temperovaná ladění zbytek rozdělí, takže vlk zmizí."
   ],
   "es": [
    "Quinta del lobo",
    "La única quinta del círculo que tiene que absorber lo que dejan las demás, por lo que desafina mucho y «aúlla». En la afinación pitagórica es 23,5 cents demasiado estrecha; en el mesotónico de cuarto de coma es unos 35,7 cents demasiado ancha. Los intérpretes la evitaban manteniéndose en tonalidades que no la usan, y a veces los instrumentos tenían teclas partidas. Los temperamentos buenos reparten el sobrante de modo que no haya lobo."
   ]
  }
 },
 {
  "id": "circle-of-fifths",
  "cat": "sys",
  "room": "temperaments/",
  "see": [
   "pythagorean-comma",
   "wolf",
   "temperament"
  ],
  "l": {
   "en": [
    "Circle of fifths",
    "The twelve notes arranged by fifths: C–G–D–A–E–B–F♯–C♯–G♯–E♭–B♭–F–C. A temperament is described by how each of these twelve fifths is tuned; in this lab every table is computed from that chain. With pure fifths the circle does not close; the leftover is the Pythagorean comma."
   ],
   "de": [
    "Quintenzirkel",
    "Die zwölf Töne in Quinten angeordnet: C–G–D–A–E–H–F♯–C♯–G♯–E♭–B–F–C. Eine Temperatur wird dadurch beschrieben, wie jede dieser zwölf Quinten gestimmt ist; in diesem Labor ist jede Tabelle aus dieser Kette berechnet. Mit reinen Quinten schließt sich der Zirkel nicht; der Rest ist das pythagoreische Komma."
   ],
   "fr": [
    "Cycle des quintes",
    "Les douze notes rangées par quintes : do–sol–ré–la–mi–si–fa♯–do♯–sol♯–mi♭–si♭–fa–do. Un tempérament se décrit par l’accord de chacune de ces douze quintes ; dans ce laboratoire, chaque tableau est calculé à partir de cette chaîne. Avec des quintes pures, le cycle ne se referme pas ; le reste est le comma pythagoricien."
   ],
   "cs": [
    "Kvintový kruh",
    "Dvanáct tónů seřazených po kvintách: C–G–D–A–E–H–F♯–C♯–G♯–E♭–B–F–C. Temperatura se popisuje tím, jak je naladěna každá z těchto dvanácti kvint; v této laboratoři je každá tabulka vypočtena z tohoto řetězce. S čistými kvintami se kruh neuzavře; zbytek je pythagorejské koma."
   ],
   "es": [
    "Círculo de quintas",
    "Las doce notas ordenadas por quintas: C–G–D–A–E–B–F♯–C♯–G♯–E♭–B♭–F–C. Un temperamento se describe por cómo se afina cada una de estas doce quintas; en este laboratorio todas las tablas se calculan a partir de esa cadena. Con quintas justas el círculo no se cierra; el sobrante es la coma pitagórica."
   ]
  }
 },
 {
  "id": "temperament",
  "cat": "sys",
  "room": "temperaments/",
  "see": [
   "pure-interval",
   "equal-temperament",
   "well-temperament",
   "meantone"
  ],
  "l": {
   "en": [
    "Temperament",
    "A tuning in which some intervals are deliberately made impure so that the notes fit on a fixed keyboard (the word comes from Latin temperare, to mix in the right proportion). Every keyboard with twelve notes to the octave needs one, because pure fifths and pure thirds cannot both close the circle. Hence the question that runs through the history of tuning: which intervals to spare, and which to sacrifice."
   ],
   "de": [
    "Temperatur, Stimmung",
    "Eine Stimmung, in der manche Intervalle absichtlich unrein gemacht werden, damit die Töne auf ein festes Tasteninstrument passen (das Wort kommt von lateinisch temperare, im rechten Maß mischen). Jedes Tasteninstrument mit zwölf Tönen pro Oktave braucht eine, weil reine Quinten und reine Terzen nicht zugleich den Zirkel schließen können. So zieht sich durch die Geschichte der Stimmung die Frage: welche Intervalle schont man, welche opfert man?"
   ],
   "fr": [
    "Tempérament",
    "Un accord dans lequel certains intervalles sont volontairement rendus impurs pour que les notes tiennent sur un clavier fixe (le mot vient du latin temperare, mélanger dans la juste mesure). Tout clavier à douze notes par octave en exige un, car quintes pures et tierces pures ne peuvent pas refermer le cycle ensemble. D’où la question qui traverse l’histoire de l’accord : quels intervalles épargner, lesquels sacrifier ?"
   ],
   "cs": [
    "Temperatura",
    "Ladění, v němž jsou některé intervaly záměrně nečisté, aby se tóny vešly na pevnou klaviaturu (slovo pochází z latinského temperare, smísit ve správné míře). Potřebuje ji každá klaviatura s dvanácti tóny v oktávě, protože čisté kvinty a čisté tercie nemohou uzavřít kruh současně. Odtud otázka, která prochází dějinami ladění: které intervaly ušetřit a které obětovat?"
   ],
   "es": [
    "Temperamento",
    "Una afinación en la que algunos intervalos se hacen impuros a propósito para que las notas quepan en un teclado fijo (la palabra viene del latín temperare, mezclar en la proporción debida). Todo teclado de doce notas por octava necesita uno, porque quintas justas y terceras justas no pueden cerrar a la vez el círculo. De ahí la pregunta que recorre la historia de la afinación: qué intervalos respetar y cuáles sacrificar."
   ]
  }
 },
 {
  "id": "pure-interval",
  "cat": "sys",
  "room": "commas/",
  "see": [
   "just-intonation",
   "ratio",
   "beat"
  ],
  "l": {
   "en": [
    "Pure interval",
    "An interval whose frequencies stand in a simple whole-number ratio, so that partials coincide and there is no beating: the octave 2:1, the fifth 3:2, the fourth 4:3, the major third 5:4. A pure fifth is 701.96 cents, 2 cents wider than the equal-tempered one; a pure major third is 386.3 cents, 13.7 cents narrower than the equal-tempered one."
   ],
   "de": [
    "Reines Intervall",
    "Ein Intervall, dessen Frequenzen in einem einfachen ganzzahligen Verhältnis stehen, sodass Teiltöne zusammenfallen und nichts schwebt: Oktave 2:1, Quinte 3:2, Quarte 4:3, große Terz 5:4. Eine reine Quinte misst 701,96 Cent, 2 Cent mehr als die gleichstufige; eine reine große Terz 386,3 Cent, 13,7 Cent weniger als die gleichstufige."
   ],
   "fr": [
    "Intervalle pur",
    "Un intervalle dont les fréquences sont dans un rapport entier simple, de sorte que les partiels coïncident et qu’il n’y a aucun battement : l’octave 2:1, la quinte 3:2, la quarte 4:3, la tierce majeure 5:4. Une quinte pure vaut 701,96 cents, 2 de plus que la quinte égale ; une tierce majeure pure 386,3 cents, 13,7 de moins que la tierce égale."
   ],
   "cs": [
    "Čistý interval",
    "Interval, jehož frekvence jsou v jednoduchém poměru celých čísel, takže složky splývají a nic nezázní: oktáva 2:1, kvinta 3:2, kvarta 4:3, velká tercie 5:4. Čistá kvinta má 701,96 centu, o 2 víc než rovnoměrná; čistá velká tercie 386,3 centu, o 13,7 méně než rovnoměrná."
   ],
   "es": [
    "Intervalo justo",
    "Un intervalo cuyas frecuencias están en una razón simple de números enteros, de modo que los parciales coinciden y no hay batimiento: la octava 2:1, la quinta 3:2, la cuarta 4:3, la tercera mayor 5:4. Una quinta justa mide 701,96 cents, 2 cents más que la del temperamento igual; una tercera mayor justa 386,3 cents, 13,7 cents menos que la del temperamento igual."
   ]
  }
 },
 {
  "id": "pythagorean-tuning",
  "cat": "sys",
  "room": "temperaments/",
  "see": [
   "pythagorean-comma",
   "wolf",
   "limma"
  ],
  "l": {
   "en": [
    "Pythagorean tuning",
    "A tuning built only from pure fifths (3:2) and octaves. The fifths and fourths are perfect and the melodic whole tones large (9:8, 203.9 cents), but the major third is 407.8 cents, 21.5 cents wider than pure. It was the tuning of medieval theory, in which thirds were unstable dissonances or imperfect consonances that had to move on."
   ],
   "de": [
    "Pythagoreische Stimmung",
    "Eine Stimmung, die nur aus reinen Quinten (3:2) und Oktaven aufgebaut ist. Quinten und Quarten sind vollkommen, die melodischen Ganztöne groß (9:8, 203,9 Cent), aber die große Terz misst 407,8 Cent, 21,5 Cent mehr als rein. Sie war die Stimmung der mittelalterlichen Theorie, in der Terzen unruhige Dissonanzen oder unvollkommene Konsonanzen waren, die weiterführen mussten."
   ],
   "fr": [
    "Accord pythagoricien",
    "Un accord construit uniquement avec des quintes pures (3:2) et des octaves. Quintes et quartes sont parfaites et les tons mélodiques grands (9:8, 203,9 cents), mais la tierce majeure vaut 407,8 cents, 21,5 de plus que la tierce pure. C’était l’accord de la théorie médiévale, où les tierces étaient des dissonances instables ou des consonances imparfaites qui devaient se résoudre."
   ],
   "cs": [
    "Pythagorejské ladění",
    "Ladění postavené jen na čistých kvintách (3:2) a oktávách. Kvinty a kvarty jsou dokonalé a melodické celé tóny velké (9:8, 203,9 centu), ale velká tercie má 407,8 centu, o 21,5 víc než čistá. Bylo to ladění středověké teorie, v níž byly tercie neklidné disonance nebo nedokonalé konsonance, které musely pokračovat dál."
   ],
   "es": [
    "Afinación pitagórica",
    "Una afinación construida solo con quintas justas (3:2) y octavas. Las quintas y cuartas son perfectas y los tonos melódicos grandes (9:8, 203,9 cents), pero la tercera mayor mide 407,8 cents, 21,5 cents más ancha que la justa. Era la afinación de la teoría medieval, en la que las terceras eran disonancias inestables o consonancias imperfectas que debían resolver."
   ]
  }
 },
 {
  "id": "just-intonation",
  "cat": "sys",
  "room": "temperaments/",
  "see": [
   "pure-interval",
   "syntonic-comma",
   "limit",
   "euler-lattice"
  ],
  "l": {
   "en": [
    "Just intonation",
    "Tuning in which the main intervals are pure: fifths 3:2 and major thirds 5:4, with the triads 4:5:6 (major) and 10:12:15 (minor). Zarlino made it the basis of theory in 1558. It cannot be fixed on a keyboard for all keys: with its pure triads on C, F and G the fifth D–A is a syntonic comma narrow. Singers and string players come close to it by ear when they hold a chord."
   ],
   "de": [
    "Reine Stimmung",
    "Stimmung, in der die wichtigsten Intervalle rein sind: Quinten 3:2 und große Terzen 5:4, mit den Dreiklängen 4:5:6 (Dur) und 10:12:15 (Moll). Zarlino machte sie 1558 zur Grundlage der Theorie. Auf einer Klaviatur lässt sie sich nicht für alle Tonarten festlegen: bei reinen Dreiklängen auf C, F und G ist die Quinte D–A ein syntonisches Komma zu eng. Sänger und Streicher nähern sich ihr nach Gehör, wenn sie einen Akkord halten."
   ],
   "fr": [
    "Intonation juste",
    "Accord dans lequel les intervalles principaux sont purs : quintes 3:2 et tierces majeures 5:4, avec les accords 4:5:6 (majeur) et 10:12:15 (mineur). Zarlino en fit en 1558 la base de la théorie. On ne peut la fixer sur un clavier pour toutes les tonalités : avec ses accords purs sur do, fa et sol, la quinte ré–la est trop étroite d’un comma syntonique. Chanteurs et cordistes s’en approchent à l’oreille quand ils tiennent un accord."
   ],
   "cs": [
    "Čistá intonace",
    "Ladění, v němž jsou hlavní intervaly čisté: kvinty 3:2 a velké tercie 5:4, s kvintakordy 4:5:6 (dur) a 10:12:15 (moll). Zarlino z ní roku 1558 udělal základ teorie. Na klaviatuře ji nelze pevně nastavit pro všechny tóniny: při čistých kvintakordech na C, F a G je kvinta D–A o syntonické koma užší. Zpěváci a smyčcoví hráči se k ní sluchem přibližují, když drží akord."
   ],
   "es": [
    "Entonación justa",
    "Afinación en la que los intervalos principales son justos: quintas 3:2 y terceras mayores 5:4, con las tríadas 4:5:6 (mayor) y 10:12:15 (menor). Zarlino la convirtió en la base de la teoría en 1558. No puede fijarse en un teclado para todas las tonalidades: con sus tríadas justas sobre C, F y G, la quinta D–A queda una coma sintónica estrecha. Cantores e instrumentistas de cuerda se acercan a ella de oído cuando sostienen un acorde."
   ]
  }
 },
 {
  "id": "meantone",
  "cat": "sys",
  "room": "commas/",
  "see": [
   "syntonic-comma",
   "wolf",
   "quarter-comma"
  ],
  "l": {
   "en": [
    "Meantone",
    "A family of temperaments, the keyboard tuning of the Renaissance and much of the Baroque, in which the fifths are narrowed by a fraction of the syntonic comma so that major thirds sound pure or nearly so. The whole tone is the “mean” of the two sizes of whole tone in just intonation. The price is a wolf fifth and a few unusable keys, so the character of the music depends on the key."
   ],
   "de": [
    "Mitteltönigkeit",
    "Eine Familie von Temperaturen, die Tastenstimmung der Renaissance und weiter Teile des Barock, in der die Quinten um einen Bruchteil des syntonischen Kommas verengt sind, damit große Terzen rein oder fast rein klingen. Der Ganzton ist das „Mittel“ der beiden Ganztongrößen der reinen Stimmung. Der Preis sind eine Wolfsquinte und einige unbrauchbare Tonarten, sodass der Charakter der Musik von der Tonart abhängt."
   ],
   "fr": [
    "Mésotonique",
    "Famille de tempéraments, accord des claviers de la Renaissance et d’une grande partie de l’époque baroque, dans lesquels les quintes sont rétrécies d’une fraction du comma syntonique pour que les tierces majeures sonnent pures ou presque. Le ton est la « moyenne » des deux tons de l’intonation juste. Le prix à payer : une quinte du loup et quelques tonalités inutilisables, si bien que le caractère de la musique dépend de la tonalité."
   ],
   "cs": [
    "Středotónové ladění",
    "Rodina temperatur, ladění kláves renesance a velké části baroka, v nichž jsou kvinty zúženy o zlomek syntonického komatu, aby velké tercie zněly čistě nebo téměř čistě. Celý tón je „střední“ hodnotou dvou velikostí celého tónu v čisté intonaci. Cenou je vlčí kvinta a několik nepoužitelných tónin, takže povaha hudby závisí na tónině."
   ],
   "es": [
    "Mesotónico",
    "Una familia de temperamentos, la afinación de teclado del Renacimiento y de buena parte del Barroco, en la que las quintas se estrechan en una fracción de la coma sintónica para que las terceras mayores suenen justas o casi. El tono entero es la «media» de los dos tamaños de tono entero de la entonación justa. El precio es una quinta del lobo y algunas teclas inutilizables, de modo que el carácter de la música depende de la tonalidad."
   ]
  }
 },
 {
  "id": "quarter-comma",
  "cat": "sys",
  "room": "temperaments/",
  "see": [
   "meantone",
   "syntonic-comma"
  ],
  "l": {
   "en": [
    "Quarter-comma meantone",
    "The classic meantone, described by Pietro Aron (1523) and exactly defined by Salinas (1577): every fifth is narrowed by a quarter of the syntonic comma (to 696.6 cents), so that four fifths give a pure major third. Eight of the twelve major thirds are pure, the others are very wide. It was the usual temperament of organs and harpsichords for two centuries."
   ],
   "de": [
    "Viertelkomma-Mitteltönigkeit",
    "Die klassische Mitteltönigkeit, von Pietro Aron (1523) beschrieben und von Salinas (1577) genau festgelegt: Jede Quinte ist um ein Viertel des syntonischen Kommas verengt (auf 696,6 Cent), sodass vier Quinten eine reine große Terz ergeben. Acht der zwölf großen Terzen sind rein, die übrigen sehr weit. Sie war zwei Jahrhunderte lang die übliche Temperatur für Orgeln und Cembali."
   ],
   "fr": [
    "Mésotonique au quart de comma",
    "Le mésotonique classique, décrit par Pietro Aron (1523) et défini exactement par Salinas (1577) : chaque quinte est rétrécie d’un quart de comma syntonique (à 696,6 cents), si bien que quatre quintes donnent une tierce majeure pure. Huit des douze tierces majeures sont pures, les autres très larges. Ce fut pendant deux siècles le tempérament habituel des orgues et des clavecins."
   ],
   "cs": [
    "Středotónové ladění ¼ komatu",
    "Klasické středotónové ladění, popsané Pietrem Aronem (1523) a přesně definované Salinasem (1577): každá kvinta je zúžena o čtvrtinu syntonického komatu (na 696,6 centu), takže čtyři kvinty dají čistou velkou tercii. Osm z dvanácti velkých tercií je čistých, ostatní velmi široké. Po dvě století to byla obvyklá temperatura varhan a cembal."
   ],
   "es": [
    "Mesotónico de cuarto de coma",
    "El mesotónico clásico, descrito por Pietro Aron (1523) y definido con exactitud por Salinas (1577): cada quinta se estrecha en un cuarto de la coma sintónica (hasta 696,6 cents), de modo que cuatro quintas dan una tercera mayor justa. Ocho de las doce terceras mayores son justas, las otras muy anchas. Fue el temperamento habitual de órganos y clavicémbalos durante dos siglos."
   ]
  }
 },
 {
  "id": "well-temperament",
  "cat": "sys",
  "room": "temperaments/",
  "see": [
   "temperament",
   "wolf",
   "key-colour",
   "equal-temperament"
  ],
  "l": {
   "en": [
    "Well temperament",
    "A temperament in which the circle of fifths closes without a wolf and every key can be played, yet the keys are not identical: the common keys have purer thirds, the remote ones brighter, more tense thirds. Werckmeister, Kirnberger, Vallotti and Neidhardt are examples. “Well-tempered”, as in Bach’s Well-Tempered Clavier, means playable in all keys; it does not mean equal temperament."
   ],
   "de": [
    "Wohltemperierte Stimmung",
    "Eine Temperatur, in der sich der Quintenzirkel ohne Wolf schließt und alle Tonarten spielbar sind, die Tonarten aber nicht gleich klingen: Die gebräuchlichen haben reinere, die entlegenen hellere, gespanntere Terzen. Beispiele sind Werckmeister, Kirnberger, Vallotti und Neidhardt. „Wohltemperiert“, wie in Bachs Wohltemperiertem Klavier, heißt in allen Tonarten spielbar; es heißt nicht gleichstufig."
   ],
   "fr": [
    "Tempérament inégal, bien tempéré",
    "Un tempérament dans lequel le cycle des quintes se ferme sans loup et où toutes les tonalités sont jouables, sans pourtant être identiques : les tonalités courantes ont des tierces plus pures, les lointaines des tierces plus vives et tendues. Werckmeister, Kirnberger, Vallotti et Neidhardt en sont des exemples. « Bien tempéré », comme dans le Clavier bien tempéré de Bach, signifie jouable dans toutes les tonalités ; cela ne veut pas dire égal."
   ],
   "cs": [
    "Dobře temperované ladění",
    "Temperatura, v níž se kvintový kruh uzavře bez vlka a lze hrát ve všech tóninách, přesto však tóniny nejsou stejné: běžné mají čistší tercie, vzdálené jasnější a napjatější. Příklady jsou Werckmeister, Kirnberger, Vallotti a Neidhardt. „Dobře temperovaný“, jako v Bachově Dobře temperovaném klavíru, znamená hratelný ve všech tóninách; neznamená rovnoměrný."
   ],
   "es": [
    "Temperamento bueno",
    "Un temperamento en el que el círculo de quintas se cierra sin lobo y se puede tocar en todas las tonalidades, aunque estas no son idénticas: las comunes tienen terceras más puras, las lejanas terceras más brillantes y tensas. Werckmeister, Kirnberger, Vallotti y Neidhardt son ejemplos. «Bien temperado», como en el Clave bien temperado de Bach, significa practicable en todas las tonalidades; no significa temperamento igual."
   ]
  }
 },
 {
  "id": "equal-temperament",
  "cat": "sys",
  "room": "edo/",
  "see": [
   "temperament",
   "cent",
   "edo"
  ],
  "l": {
   "en": [
    "Equal temperament",
    "The octave divided into twelve identical semitones of 100 cents. Every fifth is 2 cents narrow and every major third 13.7 cents too wide, but all keys sound alike and the player may modulate anywhere. Calculated by Zhu Zaiyu (1584) and Simon Stevin (c. 1605); lutes and viols had used nearly equal semitones since the 16th century. It became the norm for keyboards in the 19th century."
   ],
   "de": [
    "Gleichstufige Stimmung",
    "Die Oktave in zwölf gleiche Halbtöne zu 100 Cent geteilt. Jede Quinte ist 2 Cent zu eng, jede große Terz 13,7 Cent zu weit, aber alle Tonarten klingen gleich und man kann überallhin modulieren. Berechnet von Zhu Zaiyu (1584) und Simon Stevin (um 1605); Lauten und Gamben benutzten seit dem 16. Jahrhundert nahezu gleiche Halbtöne. Für Tasteninstrumente wurde sie im 19. Jahrhundert zur Norm."
   ],
   "fr": [
    "Tempérament égal",
    "L’octave divisée en douze demi-tons identiques de 100 cents. Chaque quinte est trop étroite de 2 cents et chaque tierce majeure trop large de 13,7 cents, mais toutes les tonalités sonnent de même et l’on peut moduler partout. Calculé par Zhu Zaiyu (1584) et Simon Stevin (vers 1605) ; luths et violes employaient des demi-tons presque égaux depuis le XVIe siècle. Il devint la norme des claviers au XIXe siècle."
   ],
   "cs": [
    "Rovnoměrné ladění",
    "Oktáva rozdělená na dvanáct stejných půltónů po 100 centech. Každá kvinta je o 2 centy užší a každá velká tercie o 13,7 centu širší, ale všechny tóniny znějí stejně a lze modulovat kamkoli. Vypočítali je Zhu Zaiyu (1584) a Simon Stevin (kolem 1605); loutny a gamby užívaly téměř stejné půltóny už od 16. století. Normou klávesových nástrojů se stalo v 19. století."
   ],
   "es": [
    "Temperamento igual",
    "La octava dividida en doce semitonos idénticos de 100 cents. Cada quinta es 2 cents estrecha y cada tercera mayor 13,7 cents demasiado ancha, pero todas las tonalidades suenan igual y el intérprete puede modular a cualquier parte. Lo calcularon Zhu Zaiyu (1584) y Simon Stevin (h. 1605); los laúdes y las violas usaban semitonos casi iguales desde el siglo XVI. Se convirtió en la norma para los teclados en el siglo XIX."
   ]
  }
 },
 {
  "id": "edo",
  "cat": "sys",
  "room": "edo/",
  "see": [
   "equal-temperament",
   "cent"
  ],
  "l": {
   "en": [
    "Equal division of the octave (EDO)",
    "The octave cut into n equal steps, written n-EDO. 12-EDO is ordinary equal temperament. 19, 31 and 53 are celebrated because they approximate pure thirds and fifths very well: 31-EDO is close to quarter-comma meantone and is the system of Vicentino’s keyboards, 53-EDO nearly closes the Pythagorean circle."
   ],
   "de": [
    "Gleiche Teilung der Oktave (EDO)",
    "Die Oktave in n gleiche Stufen geteilt, geschrieben n-EDO. 12-EDO ist die gewöhnliche gleichstufige Stimmung. 19, 31 und 53 sind berühmt, weil sie reine Terzen und Quinten sehr gut annähern: 31-EDO liegt nahe an der Viertelkomma-Mitteltönigkeit und ist das System von Vicentinos Tasteninstrumenten, 53-EDO schließt den pythagoreischen Zirkel fast."
   ],
   "fr": [
    "Division égale de l’octave (EDO)",
    "L’octave coupée en n pas égaux, notée n-EDO. 12-EDO est le tempérament égal ordinaire. 19, 31 et 53 sont célèbres parce qu’ils approchent très bien les tierces et quintes pures : 31-EDO est proche du mésotonique au quart de comma et c’est le système des claviers de Vicentino, 53-EDO referme presque le cycle pythagoricien."
   ],
   "cs": [
    "Rovné dělení oktávy (EDO)",
    "Oktáva rozdělená na n stejných kroků, píše se n-EDO. 12-EDO je běžné rovnoměrné ladění. Čísla 19, 31 a 53 jsou proslulá, protože velmi dobře napodobují čisté tercie a kvinty: 31-EDO je blízké čtvrtkomatovému středotónovému ladění a je soustavou Vicentinových klávesových nástrojů, 53-EDO téměř uzavírá pythagorejský kruh."
   ],
   "es": [
    "División igual de la octava (EDO)",
    "La octava cortada en n pasos iguales, escrita n-EDO. 12-EDO es el temperamento igual corriente. 19, 31 y 53 son célebres porque aproximan muy bien las terceras y quintas justas: 31-EDO está cerca del mesotónico de cuarto de coma y es el sistema de los teclados de Vicentino; 53-EDO casi cierra el círculo pitagórico."
   ]
  }
 },
 {
  "id": "enharmonic",
  "cat": "sys",
  "room": "clavemusicum/",
  "see": [
   "diesis",
   "wolf",
   "meantone"
  ],
  "l": {
   "en": [
    "Enharmonic",
    "Two notes that are named differently but sound the same on an equal-tempered keyboard, such as G♯ and A♭. In tunings with pure thirds they are different notes, a diesis apart (41 c in quarter-comma meantone), and a keyboard has only one key for both, which is why G♯ is tuned as a sharp and E♭ as a flat. Split keys and Vicentino’s extra keys solve the problem. In Greek theory “enharmonic” names a genus (see genus)."
   ],
   "de": [
    "Enharmonik",
    "Zwei Töne mit verschiedenem Namen, die auf einer gleichstufigen Klaviatur gleich klingen, etwa G♯ und A♭. In Stimmungen mit reinen Terzen sind es verschiedene Töne, eine Diesis auseinander (41 c in der Viertelkomma-Mitteltönigkeit), und eine Klaviatur hat nur eine Taste für beide; deshalb stimmt man G♯ als Kreuz und E♭ als B. Geteilte Tasten und Vicentinos zusätzliche Tasten lösen das Problem. In der griechischen Theorie bezeichnet „enharmonisch“ ein Tongeschlecht (siehe Tongeschlecht)."
   ],
   "fr": [
    "Enharmonie",
    "Deux notes de noms différents qui sonnent pareil sur un clavier égal, comme sol♯ et la♭. Dans les accords à tierces pures, ce sont des notes différentes, séparées d’une diésis (41 c dans le mésotonique au quart de comma), et un clavier n’a qu’une touche pour les deux ; c’est pourquoi on accorde sol♯ comme un dièse et mi♭ comme un bémol. Touches brisées et touches supplémentaires de Vicentino résolvent le problème. Dans la théorie grecque, « enharmonique » désigne un genre (voir genre)."
   ],
   "cs": [
    "Enharmonie",
    "Dva tóny s různým názvem, které na rovnoměrně laděné klaviatuře znějí stejně, například G♯ a A♭. V laděních s čistými tercemi jde o různé tóny vzdálené o diesis (41 c ve čtvrtkomatovém středotónovém ladění) a klaviatura má pro oba jen jednu klávesu; proto se G♯ ladí jako křížek a E♭ jako béčko. Problém řeší dělené klávesy a Vicentinovy přidané klávesy. V řecké teorii označuje „enharmonický“ rod (viz rod)."
   ],
   "es": [
    "Enarmónico",
    "Dos notas que se nombran distinto pero suenan igual en un teclado de temperamento igual, como G♯ y A♭. En las afinaciones con terceras justas son notas distintas, separadas por una diesis (41 c en el mesotónico de cuarto de coma), y un teclado solo tiene una tecla para ambas, por eso el G♯ se afina como sostenido y el E♭ como bemol. Las teclas partidas y las teclas adicionales de Vicentino resuelven el problema. En la teoría griega «enarmónico» nombra un género (véase género)."
   ]
  }
 },
 {
  "id": "key-colour",
  "cat": "sys",
  "room": "temperaments/",
  "see": [
   "well-temperament",
   "meantone"
  ],
  "l": {
   "en": [
    "Key colour",
    "The differing character of the keys in an unequal temperament: in a well temperament the keys near C have purer thirds and sound calm and sweet, the remote ones tenser and brighter. Composers and theorists of the 17th and 18th centuries wrote about the affects of keys; much of it comes from the temperament and not from pitch alone."
   ],
   "de": [
    "Tonartencharakteristik",
    "Der unterschiedliche Charakter der Tonarten in einer ungleichstufigen Temperatur: In einer wohltemperierten Stimmung haben die Tonarten in der Nähe von C reinere Terzen und klingen ruhig und süß, die entlegenen gespannter und heller. Komponisten und Theoretiker des 17. und 18. Jahrhunderts schrieben über die Affekte der Tonarten; vieles davon stammt aus der Temperatur und nicht allein aus der Tonhöhe."
   ],
   "fr": [
    "Couleur des tonalités",
    "Le caractère différent des tonalités dans un tempérament inégal : dans un tempérament bien tempéré, les tonalités proches d’ut ont des tierces plus pures et sonnent calmes et douces, les lointaines plus tendues et brillantes. Compositeurs et théoriciens des XVIIe et XVIIIe siècles ont écrit sur les affects des tonalités ; beaucoup vient du tempérament et non de la seule hauteur."
   ],
   "cs": [
    "Charakter tónin",
    "Různá povaha tónin v nerovnoměrné temperatuře: v dobře temperovaném ladění mají tóniny blízké C čistší tercie a znějí klidně a sladce, vzdálené napjatěji a jasněji. Skladatelé a teoretici 17. a 18. století psali o afektech tónin; mnohé pochází z temperatury, a ne jen z výšky tónu."
   ],
   "es": [
    "Color de las tonalidades",
    "El carácter distinto de las tonalidades en un temperamento desigual: en un temperamento bueno, las tonalidades cercanas a C tienen terceras más puras y suenan calmas y dulces, las lejanas más tensas y brillantes. Compositores y teóricos de los siglos XVII y XVIII escribieron sobre los afectos de las tonalidades; buena parte procede del temperamento y no solo de la altura."
   ]
  }
 },
 {
  "id": "adaptive",
  "cat": "sys",
  "room": "super-librum/",
  "see": [
   "just-intonation",
   "pure-interval"
  ],
  "l": {
   "en": [
    "Adaptive just intonation",
    "Pure tuning that adjusts itself while music is playing: each chord is tuned pure, and the pitch of the notes is allowed to drift from one chord to the next, as when a good choir sings without instruments. The drift can be audible: a piece may end a comma lower or higher than it began. In room IV the effect can be heard in whole pieces."
   ],
   "de": [
    "Adaptive reine Stimmung",
    "Reine Stimmung, die sich während des Spielens anpasst: Jeder Akkord wird rein gestimmt, und die Tonhöhe der Töne darf von Akkord zu Akkord wandern, wie wenn ein guter Chor ohne Instrumente singt. Die Wanderung kann hörbar werden: Ein Stück kann ein Komma tiefer oder höher enden, als es begann. Im Raum IV lässt sich das in ganzen Stücken hören."
   ],
   "fr": [
    "Intonation juste adaptative",
    "Accord pur qui s’ajuste pendant que la musique joue : chaque accord est accordé pur, et la hauteur des notes peut dériver d’un accord à l’autre, comme lorsqu’un bon chœur chante sans instruments. La dérive peut s’entendre : un morceau peut finir un comma plus bas ou plus haut qu’il n’a commencé. Dans la salle IV, on l’entend dans des pièces entières."
   ],
   "cs": [
    "Adaptivní čistá intonace",
    "Čisté ladění, které se za hry samo přizpůsobuje: každý akord se laduje čistě a výška tónů smí od akordu k akordu putovat, jako když dobrý sbor zpívá bez nástrojů. Putování může být slyšet: skladba může skončit o koma níž nebo výš, než začala. V místnosti IV to lze slyšet v celých skladbách."
   ],
   "es": [
    "Entonación justa adaptativa",
    "Afinación justa que se ajusta a sí misma mientras suena la música: cada acorde se afina justo, y la altura de las notas puede derivar de un acorde al siguiente, como cuando un buen coro canta sin instrumentos. La deriva puede ser audible: una pieza puede acabar una coma más baja o más alta de lo que empezó. En la sala IV se oye el efecto en piezas enteras."
   ]
  }
 },
 {
  "id": "stretch",
  "cat": "sys",
  "room": "tuner/",
  "see": [
   "partial",
   "cent"
  ],
  "l": {
   "en": [
    "Octave stretch",
    "Pianos and some other instruments are tuned with octaves slightly wider than 2:1, because stiff strings have partials that lie a little sharp. The effect is small, a few cents at the edges of the keyboard. Harpsichords, organs and lutes are normally tuned without stretch. In the Tuner the stretch is set in cents per octave and defaults to zero."
   ],
   "de": [
    "Oktavspreizung",
    "Klaviere und manche anderen Instrumente werden mit Oktaven gestimmt, die etwas weiter sind als 2:1, weil steife Saiten etwas zu hohe Teiltöne haben. Der Effekt ist klein, wenige Cent an den Rändern der Klaviatur. Cembali, Orgeln und Lauten stimmt man normalerweise ohne Spreizung. Im Stimmgerät wird die Spreizung in Cent pro Oktave eingestellt und steht anfangs auf null."
   ],
   "fr": [
    "Étirement des octaves",
    "Les pianos et certains autres instruments sont accordés avec des octaves un peu plus larges que 2:1, parce que les cordes raides ont des partiels légèrement trop hauts. L’effet est faible, quelques cents aux extrémités du clavier. Clavecins, orgues et luths s’accordent normalement sans étirement. Dans l’accordeur, l’étirement se règle en cents par octave et vaut zéro au départ."
   ],
   "cs": [
    "Roztažení oktáv",
    "Klavíry a některé další nástroje se ladí s oktávami o něco širšími než 2:1, protože tuhé struny mají složky mírně vyšší. Účinek je malý, několik centů na okrajích klaviatury. Cembala, varhany a loutny se obvykle ladí bez roztažení. V ladičce se roztažení nastavuje v centech na oktávu a na začátku je nulové."
   ],
   "es": [
    "Estiramiento de octava",
    "Los pianos y algunos otros instrumentos se afinan con octavas algo más anchas que 2:1, porque las cuerdas rígidas tienen parciales algo agudos. El efecto es pequeño, unos pocos cents en los extremos del teclado. Clavicémbalos, órganos y laúdes se afinan normalmente sin estiramiento. En el Afinador el estiramiento se fija en cents por octava y por defecto es cero."
   ]
  }
 },
 {
  "id": "pitch-standard",
  "cat": "sys",
  "room": "tuner/",
  "see": [
   "cent"
  ],
  "l": {
   "en": [
    "Pitch standard",
    "The agreed frequency of the note a′, from which all others are calculated. Today 440 Hz is usual (442 or 443 in many orchestras), but before about 1850 there was no standard: baroque ensembles often use 415 Hz, a semitone lower, French baroque music 392 Hz, and North German organs and the pitch of cornetts were often higher than 460 Hz. The same temperament sounds different at a different pitch."
   ],
   "de": [
    "Stimmton, Kammerton",
    "Die vereinbarte Frequenz des Tons a′, aus der alle anderen berechnet werden. Heute ist 440 Hz üblich (442 oder 443 in vielen Orchestern), aber vor etwa 1850 gab es keinen Standard: Barockensembles spielen oft mit 415 Hz, einen Halbton tiefer, französische Barockmusik mit 392 Hz, und norddeutsche Orgeln sowie Zinken standen oft höher als 460 Hz. Dieselbe Temperatur klingt bei anderer Tonhöhe anders."
   ],
   "fr": [
    "Diapason",
    "La fréquence convenue du la′, à partir de laquelle toutes les autres sont calculées. Aujourd’hui 440 Hz est usuel (442 ou 443 dans beaucoup d’orchestres), mais avant 1850 environ il n’y avait pas de norme : les ensembles baroques jouent souvent à 415 Hz, un demi-ton plus bas, la musique baroque française à 392 Hz, et les orgues d’Allemagne du Nord et les cornets étaient souvent plus hauts que 460 Hz. Le même tempérament sonne autrement à une autre hauteur."
   ],
   "cs": [
    "Ladicí tón",
    "Dohodnutá frekvence tónu a′, z níž se počítají všechny ostatní. Dnes je obvyklých 440 Hz (v mnoha orchestrech 442 nebo 443), ale před rokem asi 1850 žádný standard neexistoval: barokní soubory často hrají na 415 Hz, o půltón níž, francouzská barokní hudba na 392 Hz a severoněmecké varhany a cinky byly často výš než 460 Hz. Stejná temperatura zní při jiné výšce jinak."
   ],
   "es": [
    "Diapasón",
    "La frecuencia acordada de la nota la′, de la que se calculan todas las demás. Hoy es habitual 440 Hz (442 o 443 en muchas orquestas), pero antes de 1850 no había norma: los conjuntos barrocos suelen usar 415 Hz, un semitono más bajo, la música barroca francesa 392 Hz, y los órganos del norte de Alemania y la altura de las cornetas eran a menudo más altos que 460 Hz. El mismo temperamento suena distinto a otra altura."
   ]
  }
 },
 {
  "id": "monochord",
  "cat": "theory",
  "room": "commas/",
  "see": [
   "ratio",
   "tetrachord"
  ],
  "l": {
   "en": [
    "Monochord",
    "A single string stretched over a resonating box with a movable bridge, used since antiquity to measure intervals: dividing the string in the ratio 2:1 gives the octave, 3:2 the fifth, 4:3 the fourth. Pythagoreans, medieval theorists, Ramos de Pareja and Kepler all described tunings by the divisions of a monochord."
   ],
   "de": [
    "Monochord",
    "Eine einzelne Saite über einem Resonanzkasten mit beweglichem Steg, seit der Antike zum Messen von Intervallen benutzt: Teilt man die Saite im Verhältnis 2:1, erklingt die Oktave, bei 3:2 die Quinte, bei 4:3 die Quarte. Pythagoreer, mittelalterliche Theoretiker, Ramos de Pareja und Kepler beschrieben Stimmungen durch die Teilungen eines Monochords."
   ],
   "fr": [
    "Monocorde",
    "Une corde unique tendue sur une caisse de résonance, avec un chevalet mobile, employée depuis l’Antiquité pour mesurer les intervalles : diviser la corde dans le rapport 2:1 donne l’octave, 3:2 la quinte, 4:3 la quarte. Pythagoriciens, théoriciens médiévaux, Ramos de Pareja et Kepler décrivaient les accords par les divisions d’un monocorde."
   ],
   "cs": [
    "Monochord",
    "Jedna struna napnutá nad rezonanční skříní s pohyblivým můstkem, od antiky používaná k měření intervalů: rozdělení struny v poměru 2:1 dá oktávu, 3:2 kvintu, 4:3 kvartu. Pythagorejci, středověcí teoretici, Ramos de Pareja i Kepler popisovali ladění dělením monochordu."
   ],
   "es": [
    "Monocordio",
    "Una sola cuerda tendida sobre una caja de resonancia con un puente móvil, usada desde la Antigüedad para medir intervalos: dividir la cuerda en la razón 2:1 da la octava, 3:2 la quinta, 4:3 la cuarta. Los pitagóricos, los teóricos medievales, Ramos de Pareja y Kepler describieron afinaciones mediante las divisiones de un monocordio."
   ]
  }
 },
 {
  "id": "tetrachord",
  "cat": "theory",
  "room": "genera/",
  "see": [
   "genus",
   "monochord"
  ],
  "l": {
   "en": [
    "Tetrachord",
    "A group of four notes spanning a fourth (4:3), the building block of Greek music theory. The two outer notes are fixed; the two inner ones can be placed in different ways, and each way gives a different genus. Two tetrachords joined make an octave scale, and the Greater Perfect System chains four of them over two octaves."
   ],
   "de": [
    "Tetrachord",
    "Eine Gruppe aus vier Tönen im Umfang einer Quarte (4:3), der Baustein der griechischen Musiktheorie. Die beiden äußeren Töne stehen fest; die beiden inneren lassen sich unterschiedlich setzen, und jede Setzung ergibt ein anderes Tongeschlecht. Zwei Tetrachorde bilden zusammen eine Oktavskala; das Große vollständige System reiht vier davon über zwei Oktaven."
   ],
   "fr": [
    "Tétracorde",
    "Un groupe de quatre notes couvrant une quarte (4:3), élément de base de la théorie musicale grecque. Les deux notes extrêmes sont fixes ; les deux intérieures peuvent se placer de diverses façons, et chacune donne un genre différent. Deux tétracordes forment une échelle d’octave, et le Grand Système parfait en enchaîne quatre sur deux octaves."
   ],
   "cs": [
    "Tetrachord",
    "Skupina čtyř tónů v rozsahu kvarty (4:3), stavební kámen řecké hudební teorie. Dva krajní tóny jsou pevné; dva vnitřní lze umístit různě a každé umístění dává jiný rod. Dva tetrachordy tvoří oktávovou stupnici a Velká dokonalá soustava jich řetězí čtyři přes dvě oktávy."
   ],
   "es": [
    "Tetracordo",
    "Un grupo de cuatro notas que abarca una cuarta (4:3), el elemento básico de la teoría musical griega. Las dos notas extremas son fijas; las dos interiores pueden colocarse de maneras distintas, y cada una da un género distinto. Dos tetracordos unidos forman una escala de octava, y el Sistema Perfecto Mayor encadena cuatro de ellos en dos octavas."
   ]
  }
 },
 {
  "id": "genus",
  "cat": "theory",
  "room": "genera/",
  "see": [
   "tetrachord",
   "enharmonic"
  ],
  "l": {
   "en": [
    "Genus (diatonic, chromatic, enharmonic)",
    "The three kinds of tetrachord in Greek theory. In the diatonic genus the inner notes make a semitone and two whole tones; in the chromatic genus, a minor third and two semitones; in the enharmonic genus, a major third and two quarter tones. Archytas, Aristoxenus, Eratosthenes, Didymus and Ptolemy gave different ratios for each. Renaissance theorists such as Vicentino tried to revive the three genera."
   ],
   "de": [
    "Tongeschlecht (Genus)",
    "Die drei Arten des Tetrachords in der griechischen Theorie. Im diatonischen Geschlecht bilden die Binnentöne einen Halbton und zwei Ganztöne, im chromatischen eine kleine Terz und zwei Halbtöne, im enharmonischen eine große Terz und zwei Vierteltöne. Archytas, Aristoxenos, Eratosthenes, Didymos und Ptolemaios gaben jeweils andere Verhältnisse an. Theoretiker der Renaissance wie Vicentino versuchten, die drei Geschlechter wiederzubeleben."
   ],
   "fr": [
    "Genre (diatonique, chromatique, enharmonique)",
    "Les trois sortes de tétracorde dans la théorie grecque. Dans le genre diatonique, les notes intérieures forment un demi-ton et deux tons ; dans le chromatique, une tierce mineure et deux demi-tons ; dans l’enharmonique, une tierce majeure et deux quarts de ton. Archytas, Aristoxène, Ératosthène, Didyme et Ptolémée donnèrent chacun des rapports différents. Des théoriciens de la Renaissance, comme Vicentino, tentèrent de faire revivre les trois genres."
   ],
   "cs": [
    "Rod (diatonický, chromatický, enharmonický)",
    "Tři druhy tetrachordu v řecké teorii. V diatonickém rodu tvoří vnitřní tóny půltón a dva celé tóny, v chromatickém malou tercii a dva půltóny, v enharmonickém velkou tercii a dvě čtvrttóny. Archytas, Aristoxenos, Eratosthenes, Didymos a Ptolemaios uvedli pokaždé jiné poměry. Renesanční teoretici jako Vicentino se pokusili tři rody oživit."
   ],
   "es": [
    "Género (diatónico, cromático, enarmónico)",
    "Las tres clases de tetracordo de la teoría griega. En el género diatónico las notas interiores forman un semitono y dos tonos enteros; en el cromático, una tercera menor y dos semitonos; en el enarmónico, una tercera mayor y dos cuartos de tono. Arquitas, Aristóxeno, Eratóstenes, Dídimo y Ptolomeo dieron razones distintas para cada uno. Teóricos del Renacimiento como Vicentino intentaron resucitar los tres géneros."
   ]
  }
 },
 {
  "id": "euler-lattice",
  "cat": "theory",
  "room": "temperaments/#euler",
  "see": [
   "just-intonation",
   "limit"
  ],
  "l": {
   "en": [
    "Euler lattice (Tonnetz)",
    "A diagram of pure intonation in which every note is a point and the two axes are the pure fifth (3:2) and the pure major third (5:4); a third axis can be added for the harmonic seventh (7:4). Euler drew it in 1739. Upward triangles are pure major triads, downward triangles pure minor triads. A walk through the lattice shows why a pure tuning drifts: returning to the starting note by a different path lands a comma away."
   ],
   "de": [
    "Euler-Gitter (Tonnetz)",
    "Ein Diagramm der reinen Stimmung, in dem jeder Ton ein Punkt ist und die beiden Achsen die reine Quinte (3:2) und die reine große Terz (5:4) sind; eine dritte Achse kann für die Naturseptime (7:4) hinzukommen. Euler zeichnete es 1739. Aufwärtsdreiecke sind reine Durdreiklänge, Abwärtsdreiecke reine Molldreiklänge. Ein Weg durch das Gitter zeigt, warum eine reine Stimmung wandert: Kehrt man auf anderem Weg zum Ausgangston zurück, landet man ein Komma daneben."
   ],
   "fr": [
    "Réseau d’Euler (Tonnetz)",
    "Un diagramme de l’intonation juste dans lequel chaque note est un point et les deux axes sont la quinte pure (3:2) et la tierce majeure pure (5:4) ; on peut ajouter un troisième axe pour la septième harmonique (7:4). Euler l’a dessiné en 1739. Les triangles montants sont des accords majeurs purs, les triangles descendants des accords mineurs purs. Un parcours dans le réseau montre pourquoi un accord pur dérive : revenir à la note de départ par un autre chemin tombe à un comma de distance."
   ],
   "cs": [
    "Eulerova mříž (Tonnetz)",
    "Diagram čisté intonace, v němž je každý tón bodem a dvěma osami jsou čistá kvinta (3:2) a čistá velká tercie (5:4); třetí osu lze přidat pro přirozenou septimu (7:4). Euler ji nakreslil roku 1739. Trojúhelníky směřující nahoru jsou čisté durové kvintakordy, trojúhelníky směřující dolů čisté mollové. Procházka mříží ukazuje, proč čisté ladění putuje: návrat k výchozímu tónu jinou cestou skončí o koma vedle."
   ],
   "es": [
    "Red de Euler (Tonnetz)",
    "Un diagrama de la entonación justa en el que cada nota es un punto y los dos ejes son la quinta justa (3:2) y la tercera mayor justa (5:4); puede añadirse un tercer eje para la séptima armónica (7:4). Euler lo dibujó en 1739. Los triángulos hacia arriba son tríadas mayores justas, los triángulos hacia abajo tríadas menores justas. Un paseo por la red muestra por qué una afinación justa deriva: volver a la nota de partida por otro camino cae a una coma de distancia."
   ]
  }
 },
 {
  "id": "marchetto",
  "cat": "theory",
  "room": "super-librum/",
  "see": [
   "pure-interval"
  ],
  "l": {
   "en": [
    "Marchetto’s sharp",
    "Marchetto of Padua (c. 1318) divided the whole tone into five parts and set the chromatic semitone, the sharp, high, close to the following note: leading tones that pull strongly upward. Room IV lets you hear polyphonic cadences with such high sharps against Pythagorean ones. His five parts are called dieses."
   ],
   "de": [
    "Marchettos Kreuz",
    "Marchetto von Padua (um 1318) teilte den Ganzton in fünf Teile und setzte den chromatischen Halbton, das Kreuz, hoch, nahe an den folgenden Ton: Leittöne, die stark nach oben ziehen. Im Raum IV hört man polyphone Kadenzen mit solchen hohen Kreuzen im Vergleich zu pythagoreischen. Seine fünf Teile heißen Dieses."
   ],
   "fr": [
    "Le dièse de Marchetto",
    "Marchetto de Padoue (vers 1318) divisa le ton en cinq parties et plaça le demi-ton chromatique, le dièse, haut, tout près de la note suivante : des sensibles qui tirent fortement vers le haut. La salle IV permet d’entendre des cadences polyphoniques avec de tels dièses hauts, comparées aux cadences pythagoriciennes. Ses cinq parties s’appellent diésis."
   ],
   "cs": [
    "Marchettův křížek",
    "Marchetto z Padovy (kolem 1318) rozdělil celý tón na pět částí a chromatický půltón, křížek, umístil vysoko, těsně pod následující tón: citlivé tóny, které silně táhnou vzhůru. V místnosti IV lze slyšet polyfonní kadence s takovými vysokými křížky ve srovnání s pythagorejskými. Jeho pět částí se nazývá diesy."
   ],
   "es": [
    "El sostenido de Marchetto",
    "Marchetto de Padua (h. 1318) dividió el tono entero en cinco partes y colocó el semitono cromático, el sostenido, alto, cerca de la nota siguiente: sensibles que tiran con fuerza hacia arriba. La sala IV permite oír cadencias polifónicas con tales sostenidos altos frente a las pitagóricas. Sus cinco partes se llaman diesis."
   ]
  }
 },
 {
  "id": "clavemusicum",
  "cat": "instr",
  "room": "clavemusicum/",
  "see": [
   "diesis",
   "genus",
   "edo"
  ],
  "l": {
   "en": [
    "Clavemusicum omnitonum",
    "A harpsichord with 31 keys to the octave in one manual, built by Vito Trasuntino in Venice in 1606, following Vicentino’s ideas. Its keys play the diatonic, chromatic and enharmonic genera, and its tuning is an extended meantone, practically 31-EDO."
   ],
   "de": [
    "Clavemusicum omnitonum",
    "Ein Cembalo mit 31 Tasten pro Oktave auf einem Manual, 1606 von Vito Trasuntino in Venedig nach Vicentinos Ideen gebaut. Seine Tasten spielen das diatonische, chromatische und enharmonische Geschlecht, und seine Stimmung ist eine erweiterte Mitteltönigkeit, praktisch 31-EDO."
   ],
   "fr": [
    "Clavemusicum omnitonum",
    "Un clavecin à 31 touches par octave sur un seul clavier, construit à Venise en 1606 par Vito Trasuntino d’après les idées de Vicentino. Ses touches jouent les genres diatonique, chromatique et enharmonique ; son accord est un mésotonique étendu, pratiquement 31-EDO."
   ],
   "cs": [
    "Clavemusicum omnitonum",
    "Cembalo s 31 klávesami v oktávě na jedné klaviatuře, které roku 1606 v Benátkách postavil Vito Trasuntino podle Vicentinových myšlenek. Jeho klávesy hrají diatonický, chromatický i enharmonický rod a jeho ladění je rozšířené středotónové, prakticky 31-EDO."
   ],
   "es": [
    "Clavemusicum omnitonum",
    "Un clavicémbalo con 31 teclas por octava en un solo teclado, construido por Vito Trasuntino en Venecia en 1606 siguiendo las ideas de Vicentino. Sus teclas tocan los géneros diatónico, cromático y enarmónico, y su afinación es un mesotónico ampliado, prácticamente 31-EDO."
   ]
  }
 },
 {
  "id": "arciorgano",
  "cat": "instr",
  "room": "arciorgano/",
  "see": [
   "clavemusicum",
   "diesis"
  ],
  "l": {
   "en": [
    "Arciorgano",
    "Nicola Vicentino’s organ with two manuals described in L’antica musica (1555): the lower has 19 keys to the octave and the upper 17, arranged in six orders. In his first manner of tuning the two manuals together give 31 meantone notes; in his second, the upper manual is a quarter comma higher so that fifths across the manuals are pure."
   ],
   "de": [
    "Arciorgano",
    "Nicola Vicentinos zweimanualige Orgel aus L’antica musica (1555): Das untere Manual hat 19 Tasten pro Oktave, das obere 17, angeordnet in sechs Reihen. In seiner ersten Stimmart ergeben beide Manuale zusammen 31 mitteltönige Töne; in der zweiten liegt das obere Manual ein Viertelkomma höher, sodass Quinten zwischen den Manualen rein sind."
   ],
   "fr": [
    "Arciorgano",
    "L’orgue à deux claviers de Nicola Vicentino décrit dans L’antica musica (1555) : le clavier inférieur a 19 touches par octave, le supérieur 17, disposées en six rangées. Dans sa première manière d’accorder, les deux claviers donnent ensemble 31 notes mésotoniques ; dans la seconde, le clavier supérieur est un quart de comma plus haut, de sorte que les quintes entre les claviers sont pures."
   ],
   "cs": [
    "Arciorgano",
    "Dvoumanuálové varhany Nicoly Vicentina popsané v L’antica musica (1555): dolní manuál má 19 kláves v oktávě, horní 17, uspořádaných do šesti řad. V jeho prvním způsobu ladění dávají oba manuály společně 31 středotónových tónů; ve druhém je horní manuál o čtvrt komatu výš, takže kvinty mezi manuály jsou čisté."
   ],
   "es": [
    "Arciorgano",
    "El órgano de dos teclados de Nicola Vicentino descrito en L’antica musica (1555): el inferior tiene 19 teclas por octava y el superior 17, dispuestas en seis órdenes. En su primera manera de afinar, los dos teclados juntos dan 31 notas mesotónicas; en la segunda, el teclado superior está una coma de cuarto más alto, de modo que las quintas entre los teclados son justas."
   ]
  }
 },
 {
  "id": "fret",
  "cat": "instr",
  "room": "tuner/",
  "see": [
   "equal-temperament",
   "course"
  ],
  "l": {
   "en": [
    "Fret",
    "The bars across the neck of a lute, viol or guitar that fix the semitones. Tied gut frets can be moved, and so the player can adjust the temperament; they could be set for nearly pure thirds or for equal semitones. Vincenzo Galilei (1581) recommended the ratio 18:17 for each fret, which gives a good approximation of equal temperament. Because all strings share the same frets, a fretted instrument cannot be tuned in a different temperament on each string."
   ],
   "de": [
    "Bund",
    "Die Querstege auf dem Hals von Laute, Gambe oder Gitarre, die die Halbtöne festlegen. Umwickelte Darmbünde lassen sich verschieben, sodass der Spieler die Temperatur anpassen kann; man konnte sie für fast reine Terzen oder für gleiche Halbtöne einstellen. Vincenzo Galilei (1581) empfahl für jeden Bund das Verhältnis 18:17, das die gleichstufige Stimmung gut annähert. Weil alle Saiten dieselben Bünde teilen, lässt sich ein Bundinstrument nicht auf jeder Saite in einer anderen Temperatur stimmen."
   ],
   "fr": [
    "Frette",
    "Les barrettes sur le manche d’un luth, d’une viole ou d’une guitare, qui fixent les demi-tons. Les frettes de boyau nouées se déplacent, et l’instrumentiste peut donc ajuster le tempérament ; on pouvait les placer pour des tierces presque pures ou pour des demi-tons égaux. Vincenzo Galilei (1581) recommandait le rapport 18:17 pour chaque frette, ce qui approche bien le tempérament égal. Comme toutes les cordes partagent les mêmes frettes, un instrument à frettes ne peut pas être accordé dans un tempérament différent sur chaque corde."
   ],
   "cs": [
    "Pražec",
    "Příčky na krku loutny, violy da gamba nebo kytary, které určují půltóny. Přivázané střevové pražce lze posouvat, takže hráč může upravit temperaturu; mohly se nastavit pro téměř čisté tercie nebo pro stejné půltóny. Vincenzo Galilei (1581) doporučoval pro každý pražec poměr 18:17, který dobře napodobuje rovnoměrné ladění. Protože všechny struny sdílejí tytéž pražce, nelze nástroj s pražci ladit na každé struně v jiné temperatuře."
   ],
   "es": [
    "Traste",
    "Las barras a lo largo del mástil de un laúd, una viola o una guitarra que fijan los semitonos. Los trastes de tripa atados pueden moverse, de modo que el intérprete puede ajustar el temperamento; podían fijarse para terceras casi justas o para semitonos iguales. Vincenzo Galilei (1581) recomendó la razón 18:17 para cada traste, que da una buena aproximación del temperamento igual. Como todas las cuerdas comparten los mismos trastes, un instrumento con trastes no puede afinarse en un temperamento distinto en cada cuerda."
   ]
  }
 },
 {
  "id": "course",
  "cat": "instr",
  "room": "tuner/",
  "see": [
   "fret"
  ],
  "l": {
   "en": [
    "Course",
    "A pair of strings tuned in unison or in octaves and played as one, as on the lute and the baroque guitar. Renaissance lutes usually have a single string for the highest course and double courses for the rest. A lute with “eight courses” has eight pitches, not sixteen strings that differ."
   ],
   "de": [
    "Chor",
    "Ein Saitenpaar, im Einklang oder in Oktaven gestimmt und wie eine Saite gespielt, wie bei der Laute und der Barockgitarre. Renaissancelauten haben meist eine einzelne Saite für den höchsten Chor und Doppelchöre für die übrigen. Eine Laute mit „acht Chören“ hat acht verschiedene Tonhöhen, nicht sechzehn unterschiedliche Saiten."
   ],
   "fr": [
    "Chœur",
    "Une paire de cordes accordées à l’unisson ou à l’octave et jouées ensemble, comme au luth et à la guitare baroque. Les luths de la Renaissance ont en général une corde simple pour le chœur le plus aigu et des chœurs doubles pour les autres. Un luth « à huit chœurs » a huit hauteurs, et non seize cordes différentes."
   ],
   "cs": [
    "Sbor",
    "Dvojice strun naladěných v unisonu nebo v oktávě a hraných jako jedna, jako u loutny a barokní kytary. Renesanční loutny mají většinou jednu strunu pro nejvyšší sbor a dvojité sbory pro ostatní. Loutna s „osmi sbory“ má osm různých výšek, ne šestnáct různých strun."
   ],
   "es": [
    "Orden (de cuerdas)",
    "Un par de cuerdas afinadas al unísono o a la octava y tocadas como una sola, como en el laúd y la guitarra barroca. Los laúdes renacentistas suelen tener una cuerda simple para el orden más agudo y órdenes dobles para los demás. Un laúd «de ocho órdenes» tiene ocho alturas, no dieciséis cuerdas distintas."
   ]
  }
 },
 {
  "id": "greek-notes",
  "cat": "greek",
  "room": "genera/",
  "see": [
   "tetrachord",
   "perfect-system",
   "octave-species"
  ],
  "l": {
   "en": [
    "Greek note names",
    "The Greek names of the notes are the names of lyre strings: proslambanomenos (“the added one”, lowest), hypate (“highest”, i.e. the string farthest up the instrument, lowest in sound), parhypate (“next to hypate”), lichanos (“index finger”), mese (“middle”), paramese (“next to mese”), trite (“third”), paranete (“next to nete”) and nete (“lowest”, highest in sound). A second word names the tetrachord: hypaton, meson, diezeugmenon, hyperbolaion. Medieval writers kept the names alongside the letters."
   ],
   "de": [
    "Griechische Tonnamen",
    "Die griechischen Tonnamen sind Namen von Leierseiten: Proslambanomenos („der Hinzugefügte“, tiefster Ton), Hypate („die höchste“, also die am Instrument am weitesten oben liegende Saite, klingend die tiefste), Parhypate („neben der Hypate“), Lichanos („Zeigefinger“), Mese („die mittlere“), Paramese („neben der Mese“), Trite („die dritte“), Paranete („neben der Nete“) und Nete („die unterste“, klingend die höchste). Ein zweites Wort nennt das Tetrachord: hypaton, meson, diezeugmenon, hyperbolaion. Das Mittelalter behielt die Namen neben den Buchstaben bei."
   ],
   "fr": [
    "Noms grecs des notes",
    "Les noms grecs des notes sont des noms de cordes de lyre : proslambanomène (« l’ajoutée », la plus grave), hypate (« la plus haute », c’est-à-dire la corde la plus haute sur l’instrument, la plus grave au son), parhypate (« voisine de l’hypate »), lichanos (« index »), mèse (« la médiane »), paramèse (« voisine de la mèse »), trite (« la troisième »), paranète (« voisine de la nète ») et nète (« la dernière », la plus aiguë au son). Un second mot désigne le tétracorde : hypaton, méson, diézeugménon, hyperbolaion. Le Moyen Âge a gardé ces noms à côté des lettres."
   ],
   "cs": [
    "Řecká jména tónů",
    "Řecká jména tónů jsou jména strun lyry: proslambanomenos („přidaný“, nejnižší), hypate („nejvyšší“, tedy struna nejvýš na nástroji, znějící nejníže), parhypate („vedle hypate“), lichanos („ukazovák“), mese („střední“), paramese („vedle mese“), trite („třetí“), paranete („vedle nete“) a nete („nejspodnější“, znějící nejvýš). Druhé slovo označuje tetrachord: hypaton, meson, diezeugmenon, hyperbolaion. Středověk jména podržel vedle písmen."
   ],
   "es": [
    "Nombres griegos de las notas",
    "Los nombres griegos de las notas son nombres de cuerdas de la lira: proslambanómenos («la añadida», la más grave), hípate («la más alta», es decir, la cuerda más alta del instrumento, la más grave al sonar), parhípate («junto a la hípate»), licano («índice»), mese («la media»), paramese («junto a la mese»), trite («la tercera»), paranete («junto a la nete») y nete («la última», la más aguda al sonar). Una segunda palabra nombra el tetracordo: hypaton, meson, diezeugmenon, hyperbolaion. La Edad Media conservó los nombres junto a las letras."
   ]
  }
 },
 {
  "id": "perfect-system",
  "cat": "greek",
  "room": "genera/",
  "see": [
   "greek-notes",
   "tetrachord",
   "pyknon"
  ],
  "l": {
   "en": [
    "Perfect systems",
    "The Greater Perfect System (systema teleion) is the full Greek scale of two octaves, from proslambanomenos (A) up to nete hyperbolaion (a′), built from four tetrachords: hypaton, meson, diezeugmenon and hyperbolaion. The tetrachord synemmenon, joined to the meson instead of separated by a whole tone, gives the Lesser Perfect System and allows a B♭. The difference between “disjunct” and “conjunct” tetrachords is the root of later talk about mutation."
   ],
   "de": [
    "Vollkommene Systeme",
    "Das große vollkommene System (systema teleion) ist die vollständige griechische Skala über zwei Oktaven, von der Proslambanomenos (A) bis zur Nete hyperbolaion (a′), aus vier Tetrachorden gebaut: hypaton, meson, diezeugmenon und hyperbolaion. Das Tetrachord synemmenon, an das meson angeschlossen statt durch einen Ganzton getrennt, ergibt das kleine vollkommene System und ermöglicht ein B. Der Unterschied zwischen getrennten und verbundenen Tetrachorden ist die Wurzel der späteren Rede von der Mutation."
   ],
   "fr": [
    "Systèmes parfaits",
    "Le grand système parfait (systema teleion) est l’échelle grecque complète sur deux octaves, de la proslambanomène (la) à la nète hyperbolaion (la′), bâtie sur quatre tétracordes : hypaton, méson, diézeugménon et hyperbolaion. Le tétracorde synemménon, joint au méson au lieu d’en être séparé par un ton, donne le petit système parfait et permet un si♭. La distinction entre tétracordes disjoints et conjoints est à l’origine de ce qu’on dira plus tard de la mutation."
   ],
   "cs": [
    "Dokonalé soustavy",
    "Velká dokonalá soustava (systema teleion) je úplná řecká stupnice o dvou oktávách, od proslambanomena (A) po netu hyperbolaion (a′), složená ze čtyř tetrachordů: hypaton, meson, diezeugmenon a hyperbolaion. Tetrachord synemmenon, připojený k mesonu místo oddělení celým tónem, dává malou dokonalou soustavu a umožňuje b. Rozdíl mezi oddělenými a spojenými tetrachordy je kořenem pozdější nauky o mutaci."
   ],
   "es": [
    "Sistemas perfectos",
    "El Sistema Perfecto Mayor (systema teleion) es la escala griega completa de dos octavas, de la proslambanómenos (A) a la nete hyperbolaion (a′), construida con cuatro tetracordos: hypaton, meson, diezeugmenon e hyperbolaion. El tetracordo synemmenon, unido al meson en lugar de separado de él por un tono entero, da el Sistema Perfecto Menor y permite un B♭. La diferencia entre tetracordos disjuntos y conjuntos está en la raíz de lo que se diría después sobre la mutación."
   ]
  }
 },
 {
  "id": "octave-species",
  "cat": "greek",
  "room": "genera/",
  "see": [
   "perfect-system",
   "greek-notes"
  ],
  "l": {
   "en": [
    "Octave species and tonoi",
    "An octave species is the pattern of tones and semitones of an octave taken from the Greek system; the seven species were named Mixolydian, Lydian, Phrygian, Dorian, Hypolydian, Hypophrygian and Hypodorian. A tonos (plural tonoi) is something else: the same system moved to a higher or lower pitch, a key. Aristoxenus counted thirteen tonoi and Ptolemy reduced them to seven. The medieval church modes borrowed the Greek names, but not their meaning."
   ],
   "de": [
    "Oktavgattungen und Tonoi",
    "Eine Oktavgattung ist das Muster von Ganz- und Halbtönen einer Oktave aus dem griechischen System; die sieben Gattungen hießen mixolydisch, lydisch, phrygisch, dorisch, hypolydisch, hypophrygisch und hypodorisch. Ein Tonos (Mehrzahl Tonoi) ist etwas anderes: dasselbe System höher oder tiefer gelegt, eine Tonart. Aristoxenos zählte dreizehn Tonoi, Ptolemaios beschränkte sie auf sieben. Die mittelalterlichen Kirchentöne übernahmen die griechischen Namen, aber nicht deren Bedeutung."
   ],
   "fr": [
    "Espèces d’octave et tonoi",
    "Une espèce d’octave est le schéma de tons et de demi-tons d’une octave prise dans le système grec ; les sept espèces s’appelaient mixolydien, lydien, phrygien, dorien, hypolydien, hypophrygien et hypodorien. Un tonos (pluriel tonoi) est autre chose : le même système transposé plus haut ou plus bas, un ton. Aristoxène comptait treize tonoi, Ptolémée les a réduits à sept. Les modes ecclésiastiques médiévaux ont emprunté les noms grecs, mais non leur sens."
   ],
   "cs": [
    "Oktávové druhy a tonoi",
    "Oktávový druh je vzorec tónů a půltónů oktávy vzatý z řecké soustavy; sedm druhů se jmenovalo mixolydský, lydský, frygický, dórský, hypolydský, hypofrygický a hypodórský. Tonos (množ. tonoi) je něco jiného: tatáž soustava posunutá výš nebo níž, tedy tónina. Aristoxenos napočítal třináct tonoi, Ptolemaios je omezil na sedm. Středověké církevní mody převzaly řecká jména, ale ne jejich význam."
   ],
   "es": [
    "Especies de octava y tonoi",
    "Una especie de octava es el patrón de tonos y semitonos de una octava tomada del sistema griego; las siete especies se llamaban mixolidia, lidia, frigia, dórica, hipolidia, hipofrigia e hipodoria. Un tonos (plural tonoi) es otra cosa: el mismo sistema trasladado más alto o más bajo, una tonalidad. Aristóxeno contaba trece tonoi y Ptolomeo los redujo a siete. Los modos eclesiásticos medievales tomaron los nombres griegos, pero no su significado."
   ]
  }
 },
 {
  "id": "pyknon",
  "cat": "greek",
  "room": "genera/",
  "see": [
   "genus",
   "enharmonic",
   "tetrachord"
  ],
  "l": {
   "en": [
    "Pyknon",
    "The Greek word means “dense”: in the chromatic and enharmonic tetrachords the two lowest intervals together are smaller than the remaining one, and this crowded pair is the pyknon. In the enharmonic genus the tetrachord runs quarter tone, quarter tone, major third; the pyknon is the first two together, a semitone. It is why those genera sound so unlike the diatonic one, and why Vicentino needed extra keys."
   ],
   "de": [
    "Pyknon",
    "Das griechische Wort bedeutet „dicht“: im chromatischen und enharmonischen Tetrachord sind die beiden untersten Intervalle zusammen kleiner als das übrige, und dieses gedrängte Paar heißt Pyknon. Im enharmonischen Geschlecht verläuft das Tetrachord Viertelton, Viertelton, große Terz; das Pyknon sind die ersten beiden zusammen, ein Halbton. Es unterscheidet diese Geschlechter vom diatonischen und erklärt, warum Vicentino zusätzliche Tasten brauchte."
   ],
   "fr": [
    "Pycnon",
    "Le mot grec signifie « dense » : dans les tétracordes chromatique et enharmonique, les deux intervalles les plus graves réunis sont plus petits que le troisième, et ce couple serré est le pycnon. Dans le genre enharmonique, le tétracorde va quart de ton, quart de ton, tierce majeure ; le pycnon réunit les deux premiers, soit un demi-ton. C’est ce qui distingue ces genres du diatonique, et pourquoi Vicentino eut besoin de touches supplémentaires."
   ],
   "cs": [
    "Pyknon",
    "Řecké slovo znamená „hustý“: v chromatickém a enharmonickém tetrachordu jsou dva nejnižší intervaly dohromady menší než zbývající a tato stísněná dvojice je pyknon. V enharmonickém rodu jde tetrachord čtvrttón, čtvrttón, velká tercie; pyknon tvoří první dva dohromady, půltón. Proto tyto rody znějí tak jinak než diatonický a proto Vicentino potřeboval další klávesy."
   ],
   "es": [
    "Pícnon",
    "La palabra griega significa «denso»: en los tetracordos cromático y enarmónico los dos intervalos más graves juntos son menores que el restante, y este par apretado es el pícnon. En el género enarmónico el tetracordo va cuarto de tono, cuarto de tono, tercera mayor; el pícnon son los dos primeros juntos, un semitono. Es lo que distingue estos géneros del diatónico y la razón de que Vicentino necesitara teclas adicionales."
   ]
  }
 },
 {
  "id": "greek-intervals",
  "cat": "greek",
  "room": "commas/",
  "see": [
   "ratio",
   "superparticular",
   "monochord"
  ],
  "l": {
   "en": [
    "Diatessaron, diapente, diapason",
    "The Greek names of the consonances mean “through four”, “through five” and “through all”: the fourth (4:3), the fifth (3:2) and the octave (2:1). The tonos, the whole tone, is the difference between fifth and fourth (9:8). The hemitonion, the half tone, was in Pythagorean theory the limma (256:243); the ditonos is two tones (81:64) and the hemiditonos the minor third. Medieval Latin kept diatessaron and diapente for centuries."
   ],
   "de": [
    "Diatessaron, Diapente, Diapason",
    "Die griechischen Namen der Konsonanzen bedeuten „durch vier“, „durch fünf“ und „durch alle“: Quarte (4:3), Quinte (3:2) und Oktave (2:1). Der Tonos, der Ganzton, ist der Unterschied von Quinte und Quarte (9:8). Das Hemitonion, der Halbton, war in der pythagoreischen Lehre das Limma (256:243); der Ditonos sind zwei Töne (81:64), der Hemiditonos die kleine Terz. Das mittelalterliche Latein behielt Diatessaron und Diapente jahrhundertelang bei."
   ],
   "fr": [
    "Diatessaron, diapente, diapason",
    "Les noms grecs des consonances signifient « par quatre », « par cinq » et « par tous » : la quarte (4:3), la quinte (3:2) et l’octave (2:1). Le tonos, le ton entier, est la différence entre quinte et quarte (9:8). L’hémitonion, le demi-ton, était dans la théorie pythagoricienne le limma (256:243) ; le ditonos vaut deux tons (81:64) et l’hémiditonos est la tierce mineure. Le latin médiéval a gardé diatessaron et diapente pendant des siècles."
   ],
   "cs": [
    "Diatessaron, diapente, diapason",
    "Řecká jména konsonancí znamenají „skrze čtyři“, „skrze pět“ a „skrze všechny“: kvarta (4:3), kvinta (3:2) a oktáva (2:1). Tonos, celý tón, je rozdíl kvinty a kvarty (9:8). Hemitonion, půltón, byl v pýthagorejské nauce limma (256:243); ditonos jsou dva tóny (81:64) a hemiditonos malá tercie. Středověká latina podržela diatessaron a diapente po celá staletí."
   ],
   "es": [
    "Diatesarón, diapente, diapasón",
    "Los nombres griegos de las consonancias significan «por cuatro», «por cinco» y «por todas»: la cuarta (4:3), la quinta (3:2) y la octava (2:1). El tonos, el tono entero, es la diferencia entre quinta y cuarta (9:8). El hemitonion, el semitono, era en la teoría pitagórica el limma (256:243); el ditonos son dos tonos (81:64) y el hemiditonos la tercera menor. El latín medieval conservó diatesarón y diapente durante siglos."
   ]
  }
 },
 {
  "id": "superparticular",
  "cat": "greek",
  "room": "commas/",
  "see": [
   "ratio",
   "greek-intervals",
   "monochord"
  ],
  "l": {
   "en": [
    "Superparticular ratio",
    "A ratio of the form (n+1):n: the larger number exceeds the smaller by exactly one part of it. The Greeks and Boethius gave them names: duple (2:1), hemiolia or sesquialtera (3:2), epitrite or sesquitertia (4:3), epogdoon or sesquioctava (9:8). Every simple consonance is superparticular, and Greek and medieval theory held that only these ratios make a pleasing interval. Ptolemy’s and Zarlino’s pure thirds and semitones (5:4, 6:5, 10:9, 16:15) belong here too."
   ],
   "de": [
    "Superpartikulares Verhältnis",
    "Ein Verhältnis der Form (n+1):n: die größere Zahl übertrifft die kleinere um genau einen Teil von ihr. Die Griechen und Boethius gaben ihnen Namen: duplum (2:1), hemiolia oder sesquialtera (3:2), epitritos oder sesquitertia (4:3), epogdoon oder sesquioctava (9:8). Jede einfache Konsonanz ist superpartikular, und die antike wie mittelalterliche Lehre hielt nur diese Verhältnisse für wohlklingend. Auch die reinen Terzen und Halbtöne bei Ptolemaios und Zarlino (5:4, 6:5, 10:9, 16:15) gehören dazu."
   ],
   "fr": [
    "Rapport superparticulier",
    "Un rapport de la forme (n+1):n : le plus grand nombre dépasse le plus petit d’exactement une de ses parties. Les Grecs et Boèce leur ont donné des noms : double (2:1), hémiole ou sesquialtère (3:2), épitrite ou sesquitierce (4:3), épogdoon ou sesquioctave (9:8). Toute consonance simple est superparticulière, et les théories antique et médiévale tenaient que seuls ces rapports font un intervalle agréable. Les tierces et demi-tons purs de Ptolémée et de Zarlino (5:4, 6:5, 10:9, 16:15) en font partie."
   ],
   "cs": [
    "Superpartikulární poměr",
    "Poměr tvaru (n+1):n: větší číslo převyšuje menší přesně o jeden jeho díl. Řekové a Boethius jim dali jména: duplum (2:1), hemiolia čili sesquialtera (3:2), epitritos čili sesquitertia (4:3), epogdoon čili sesquioctava (9:8). Každá jednoduchá konsonance je superpartikulární a antická i středověká nauka soudila, že libozvučný interval dávají jen tyto poměry. Patří sem i čisté tercie a půltóny u Ptolemaia a Zarlina (5:4, 6:5, 10:9, 16:15)."
   ],
   "es": [
    "Razón superparticular",
    "Una razón de la forma (n+1):n: el número mayor excede al menor exactamente en una parte de este. Los griegos y Boecio les dieron nombres: dupla (2:1), hemiolia o sesquiáltera (3:2), epítrito o sesquitercia (4:3), epogdoo o sesquioctava (9:8). Toda consonancia simple es superparticular, y la teoría antigua y medieval sostenía que solo estas razones dan un intervalo agradable. Las terceras y semitonos justos de Ptolomeo y de Zarlino (5:4, 6:5, 10:9, 16:15) también pertenecen aquí."
   ]
  }
 },
 {
  "id": "aristoxenus",
  "cat": "greek",
  "room": "genera/",
  "see": [
   "genus",
   "tetrachord",
   "monochord"
  ],
  "l": {
   "en": [
    "Aristoxenus and the ear",
    "Aristoxenus (4th century BC), a pupil of Aristotle, set the judgement of the ear against the Pythagorean ratios. He measured intervals as parts of a continuous space: the tone is 12 parts, the fourth 30 parts (two and a half tones), and a genus is a way of dividing those 30 parts. His Elementa harmonica became the main ancient source for the notes, genera and tonoi. The quarrel between “canonics” (numbers) and “harmonics” (the ear) runs through the history of tuning."
   ],
   "de": [
    "Aristoxenos und das Gehör",
    "Aristoxenos (4. Jh. v. Chr.), ein Schüler des Aristoteles, stellte das Urteil des Ohrs den pythagoreischen Zahlenverhältnissen entgegen. Er maß Intervalle als Teile eines stetigen Raums: der Ganzton hat 12 Teile, die Quarte 30 Teile (zweieinhalb Töne), und ein Geschlecht ist eine Art, diese 30 Teile zu teilen. Seine Elementa harmonica wurden zur wichtigsten antiken Quelle für Töne, Geschlechter und Tonoi. Der Streit zwischen „Kanonikern“ (Zahlen) und „Harmonikern“ (Gehör) zieht sich durch die ganze Geschichte der Stimmung."
   ],
   "fr": [
    "Aristoxène et l’oreille",
    "Aristoxène (IVe siècle av. J.-C.), élève d’Aristote, opposa le jugement de l’oreille aux rapports pythagoriciens. Il mesurait les intervalles comme des parties d’un espace continu : le ton vaut 12 parties, la quarte 30 (deux tons et demi), et un genre est une manière de diviser ces 30 parties. Ses Éléments harmoniques sont devenus la principale source antique sur les notes, les genres et les tonoi. La querelle entre « canoniciens » (les nombres) et « harmoniciens » (l’oreille) traverse toute l’histoire de l’accord."
   ],
   "cs": [
    "Aristoxenos a ucho",
    "Aristoxenos (4. st. př. n. l.), žák Aristotelův, postavil soud ucha proti pýthagorejským poměrům. Intervaly měřil jako části souvislého prostoru: tón má 12 dílů, kvarta 30 dílů (dva a půl tónu) a rod je způsob, jak těch 30 dílů rozdělit. Jeho Základy harmoniky se staly hlavním antickým pramenem o tónech, rodech a tonoi. Spor „kanoniků“ (čísla) s „harmoniky“ (ucho) prochází celými dějinami ladění."
   ],
   "es": [
    "Aristóxeno y el oído",
    "Aristóxeno (siglo IV a. C.), discípulo de Aristóteles, opuso el juicio del oído a las razones pitagóricas. Medía los intervalos como partes de un espacio continuo: el tono tiene 12 partes, la cuarta 30 (dos tonos y medio), y un género es una manera de dividir esas 30 partes. Sus Elementos de armonía se convirtieron en la principal fuente antigua sobre las notas, los géneros y los tonoi. La disputa entre «canónicos» (los números) y «armónicos» (el oído) atraviesa toda la historia de la afinación."
   ]
  }
 },
 {
  "id": "ptolemy",
  "cat": "greek",
  "room": "temperaments/",
  "see": [
   "just-intonation",
   "tetrachord",
   "genus"
  ],
  "l": {
   "en": [
    "Ptolemy’s divisions",
    "In his Harmonics (2nd century AD) Ptolemy tested the tetrachord divisions of earlier writers against both ratios and ear, and kept those built from superparticular ratios. His syntonic diatonic, 10:9, 9:8, 16:15, is the one he judged most natural; it contains the pure major third 5:4 and, set on the monochord, is the scale of just intonation that Zarlino and others defended in the 16th century. It differs from the Pythagorean diatonic (9:8, 9:8, 256:243) by the syntonic comma."
   ],
   "de": [
    "Die Teilungen des Ptolemaios",
    "In seiner Harmonielehre (2. Jh. n. Chr.) prüfte Ptolemaios die Tetrachordteilungen früherer Autoren an Zahlen und Gehör und behielt jene aus superpartikularen Verhältnissen. Sein syntonisches Diatonon, 10:9, 9:8, 16:15, hielt er für das natürlichste; es enthält die reine große Terz 5:4 und ist, auf dem Monochord aufgetragen, die Skala der reinen Stimmung, die Zarlino und andere im 16. Jahrhundert verteidigten. Vom pythagoreischen Diatonon (9:8, 9:8, 256:243) unterscheidet es sich um das syntonische Komma."
   ],
   "fr": [
    "Les divisions de Ptolémée",
    "Dans ses Harmoniques (IIe siècle apr. J.-C.), Ptolémée a éprouvé les divisions du tétracorde de ses prédécesseurs à la fois par les rapports et par l’oreille, et retenu celles faites de rapports superparticuliers. Son diatonique syntonique, 10:9, 9:8, 16:15, est celui qu’il jugeait le plus naturel ; il contient la tierce majeure pure 5:4 et, porté sur le monocorde, c’est l’échelle de l’intonation juste que Zarlino et d’autres défendirent au XVIe siècle. Il diffère du diatonique pythagoricien (9:8, 9:8, 256:243) du comma syntonique."
   ],
   "cs": [
    "Ptolemaiovy dělení",
    "Ve svých Harmonikách (2. st. n. l.) Ptolemaios zkoušel dělení tetrachordu u dřívějších autorů čísly i uchem a ponechal ta, která se skládají ze superpartikulárních poměrů. Jeho syntonický diatonický rod, 10:9, 9:8, 16:15, pokládal za nejpřirozenější; obsahuje čistou velkou tercii 5:4 a naneseno na monochord je to stupnice čistého ladění, kterou v 16. století hájili Zarlino a jiní. Od pýthagorejského diatonického rodu (9:8, 9:8, 256:243) se liší o syntonické koma."
   ],
   "es": [
    "Las divisiones de Ptolomeo",
    "En sus Harmónicas (siglo II d. C.) Ptolomeo contrastó las divisiones del tetracordo de autores anteriores con las razones y con el oído, y se quedó con las formadas por razones superparticulares. Su diatónico sintónico, 10:9, 9:8, 16:15, es el que juzgaba más natural; contiene la tercera mayor justa 5:4 y, trazado sobre el monocordio, es la escala de la entonación justa que defendieron Zarlino y otros en el siglo XVI. Difiere del diatónico pitagórico (9:8, 9:8, 256:243) en la coma sintónica."
   ]
  }
 },
 {
  "id": "roughness",
  "cat": "measure",
  "room": "tuner/",
  "see": [
   "beat",
   "partial",
   "combination-tone"
  ],
  "l": {
   "en": [
    "Roughness (bumping)",
    "When the beats of two partials come faster than about 15–20 per second, they no longer sound as separate swells but fuse into a buzzing, rattling roughness. Helmholtz (1863) made this the base of a theory of consonance: a chord is smooth when few of its partials fall in the rough zone, which depends on the register. It explains why the same interval can sound clear high up and muddy low down, and why a beating third on a low organ pipe “bumps” while a pure one is still."
   ],
   "de": [
    "Rauigkeit (Holpern)",
    "Wenn die Schwebungen zweier Teiltöne schneller als etwa 15–20 pro Sekunde werden, hört man sie nicht mehr als einzelne An- und Abschwellungen, sondern als schnarrende Rauigkeit. Helmholtz (1863) machte dies zur Grundlage einer Konsonanztheorie: Ein Akkord klingt glatt, wenn wenige seiner Teiltöne in den rauen Bereich fallen, der von der Lage abhängt. So klingt dasselbe Intervall hoch klar, tief trüb, und eine schwebende Terz auf einer tiefen Orgelpfeife „holpert“, eine reine steht ruhig."
   ],
   "fr": [
    "Rugosité (bourdonnement)",
    "Quand les battements de deux partiels dépassent environ 15 à 20 par seconde, on ne les entend plus comme des gonflements séparés mais comme une rugosité vrombissante. Helmholtz (1863) en a fait la base d’une théorie de la consonance : un accord est lisse quand peu de ses partiels tombent dans la zone rugueuse, qui dépend du registre. Cela explique qu’un même intervalle soit clair dans l’aigu et sourd dans le grave, et qu’une tierce battante sur un tuyau d’orgue grave « cahote » alors qu’une tierce pure reste calme."
   ],
   "cs": [
    "Drsnost (drnčení)",
    "Když jsou zázněje dvou složek rychlejší než asi 15–20 za sekundu, neslyšíme je už jako jednotlivá zesilování, ale jako drnčivou drsnost. Helmholtz (1863) na tom založil teorii konsonance: souzvuk je hladký, když jen málo jeho složek padá do drsné oblasti, která závisí na poloze. Proto tentýž interval zní vysoko čistě a hluboko kalně a proto zázněje tercie na hluboké varhanní píšťale „drnčí“, kdežto čistá tercie stojí klidně."
   ],
   "es": [
    "Aspereza (retumbo)",
    "Cuando los batimientos de dos parciales son más rápidos que unos 15–20 por segundo, ya no se oyen como hinchazones separadas sino como una aspereza zumbante. Helmholtz (1863) hizo de esto la base de una teoría de la consonancia: un acorde es liso cuando pocos de sus parciales caen en la zona áspera, que depende del registro. Explica por qué el mismo intervalo suena claro en el agudo y turbio en el grave, y por qué una tercera que bate en un tubo grave de órgano «retumba» mientras que una justa permanece quieta."
   ]
  }
 },
 {
  "id": "combination-tone",
  "cat": "measure",
  "room": "tuner/",
  "see": [
   "beat",
   "roughness",
   "partial"
  ],
  "l": {
   "en": [
    "Combination tone",
    "When two loud notes sound together, the ear (and the instrument) adds a third, lower note: the difference tone, whose frequency is the difference of the two. A pure fifth 3:2 gives a difference tone one octave below the lower note; a pure major third 5:4 gives one two octaves below. Tartini and Sorge described it in the 18th century and organists used it to hear whether an interval is pure. Some builders replaced a 32′ pipe with two pipes a fifth apart."
   ],
   "de": [
    "Kombinationston",
    "Wenn zwei laute Töne zusammen erklingen, fügt das Ohr (und das Instrument) einen dritten, tieferen hinzu: den Differenzton, dessen Frequenz die Differenz der beiden ist. Eine reine Quinte 3:2 ergibt einen Differenzton eine Oktave unter dem tieferen Ton, eine reine große Terz 5:4 einen zwei Oktaven darunter. Tartini und Sorge beschrieben ihn im 18. Jahrhundert, und Organisten nutzten ihn, um die Reinheit eines Intervalls zu hören. Manche Orgelbauer ersetzten eine 32′-Pfeife durch zwei Pfeifen im Quintabstand."
   ],
   "fr": [
    "Son résultant",
    "Quand deux sons forts retentissent ensemble, l’oreille (et l’instrument) en ajoute un troisième, plus grave : le son différentiel, dont la fréquence est la différence des deux. Une quinte pure 3:2 donne un son différentiel une octave sous le son grave, une tierce majeure pure 5:4 un son deux octaves plus bas. Tartini et Sorge l’ont décrit au XVIIIe siècle, et les organistes s’en servaient pour entendre si un intervalle est pur. Certains facteurs ont remplacé un tuyau de 32′ par deux tuyaux à la quinte."
   ],
   "cs": [
    "Kombinační tón",
    "Když spolu znějí dva silné tóny, ucho (i nástroj) přidá třetí, hlubší: rozdílový tón, jehož frekvence je rozdílem obou. Čistá kvinta 3:2 dává rozdílový tón o oktávu pod nižším tónem, čistá velká tercie 5:4 o dvě oktávy pod ním. Popsali ho v 18. století Tartini a Sorge a varhaníci ho používali, aby slyšeli, zda je interval čistý. Někteří stavitelé nahradili píšťalu 32′ dvěma píšťalami v kvintě."
   ],
   "es": [
    "Sonido resultante",
    "Cuando dos notas fuertes suenan juntas, el oído (y el instrumento) añade una tercera, más grave: el sonido diferencial, cuya frecuencia es la diferencia de las dos. Una quinta justa 3:2 da un sonido diferencial una octava por debajo de la nota grave, una tercera mayor justa 5:4 uno dos octavas por debajo. Tartini y Sorge lo describieron en el siglo XVIII, y los organistas lo usaban para oír si un intervalo era justo. Algunos constructores sustituyeron un tubo de 32′ por dos tubos a distancia de quinta."
   ]
  }
 },
 {
  "id": "inharmonicity",
  "cat": "measure",
  "room": "tuner/",
  "see": [
   "partial",
   "stretch",
   "beat"
  ],
  "l": {
   "en": [
    "Inharmonicity",
    "The partials of a stiff string, such as a piano string or a thick lute bass, are not exact whole-number multiples: they lie slightly sharp, and more so the higher they are. A piano tuner therefore stretches the octaves so that the partials of neighbouring notes agree. Gut and plain organ pipes are much closer to a true harmonic series, which is one reason a pure temperament sounds better on them."
   ],
   "de": [
    "Inharmonizität",
    "Die Teiltöne einer steifen Saite, etwa einer Klaviersaite oder einer dicken Lautenbasssaite, sind keine exakten ganzzahligen Vielfachen: Sie liegen etwas zu hoch, und umso mehr, je höher sie sind. Der Klavierstimmer dehnt deshalb die Oktaven, damit die Teiltöne benachbarter Töne übereinstimmen. Darmsaiten und einfache Orgelpfeifen kommen einer echten Obertonreihe viel näher, ein Grund, warum eine reine Stimmung auf ihnen besser klingt."
   ],
   "fr": [
    "Inharmonicité",
    "Les partiels d’une corde raide, comme une corde de piano ou un gros bourdon de luth, ne sont pas des multiples entiers exacts : ils sont un peu trop hauts, d’autant plus qu’ils sont élevés. L’accordeur de piano étire donc les octaves pour que les partiels des notes voisines s’accordent. Les cordes de boyau et les tuyaux d’orgue simples sont bien plus proches d’une vraie série harmonique, ce qui explique qu’un tempérament pur y sonne mieux."
   ],
   "cs": [
    "Neharmoničnost",
    "Složky tuhé struny, například klavírní nebo silné loutnové basové, nejsou přesnými celočíselnými násobky: leží trochu výš, a tím více, čím jsou vyšší. Ladič klavíru proto roztahuje oktávy, aby se složky sousedních tónů shodovaly. Střevové struny a jednoduché varhanní píšťaly jsou skutečné řadě alikvotních tónů mnohem blíž, což je jeden z důvodů, proč na nich čisté ladění zní lépe."
   ],
   "es": [
    "Inarmonicidad",
    "Los parciales de una cuerda rígida, como una cuerda de piano o un bordón grueso de laúd, no son múltiplos enteros exactos: quedan algo agudos, y tanto más cuanto más altos. El afinador de pianos estira por eso las octavas para que los parciales de notas vecinas coincidan. Las cuerdas de tripa y los tubos de órgano sencillos se acercan mucho más a una serie armónica verdadera, una de las razones por las que un temperamento justo suena mejor en ellos."
   ]
  }
 },
 {
  "id": "diaschisma",
  "cat": "ivl",
  "room": "commas/",
  "see": [
   "comma",
   "schisma",
   "syntonic-comma"
  ],
  "l": {
   "en": [
    "Diaschisma and septimal comma",
    "The diaschisma is 2048:2025, 19.55 cents: the difference between the Pythagorean limma (256:243) and the just chromatic semitone (25:24). The septimal comma is 64:63, 27.26 cents: the difference between the whole tone 9:8 and the larger septimal tone 8:7, which appears as soon as the number 7 is admitted. Both are tiny intervals that a tuning has to spread or hide."
   ],
   "de": [
    "Diaschisma und Septimenkomma",
    "Das Diaschisma ist 2048:2025, 19,55 Cent: der Unterschied zwischen dem pythagoreischen Limma (256:243) und dem reinen chromatischen Halbton (25:24). Das Septimenkomma ist 64:63, 27,26 Cent: der Unterschied zwischen dem Ganzton 9:8 und dem größeren Septimenganzton 8:7, der auftritt, sobald die Zahl 7 zugelassen wird. Beides sind winzige Intervalle, die eine Stimmung verteilen oder verbergen muss."
   ],
   "fr": [
    "Diaschisma et comma septimal",
    "Le diaschisma vaut 2048:2025, 19,55 cents : la différence entre le limma pythagoricien (256:243) et le demi-ton chromatique juste (25:24). Le comma septimal vaut 64:63, 27,26 cents : la différence entre le ton 9:8 et le grand ton septimal 8:7, qui apparaît dès qu’on admet le nombre 7. Ce sont deux intervalles minuscules qu’un accord doit répartir ou cacher."
   ],
   "cs": [
    "Diaschisma a septimové koma",
    "Diaschisma je 2048:2025, 19,55 centu: rozdíl mezi pýthagorejským limmatem (256:243) a čistým chromatickým půltónem (25:24). Septimové koma je 64:63, 27,26 centu: rozdíl mezi celým tónem 9:8 a větším septimovým tónem 8:7, který se objeví, jakmile se připustí číslo 7. Obojí jsou nepatrné intervaly, které musí ladění rozdělit nebo ukrýt."
   ],
   "es": [
    "Diasquisma y coma septimal",
    "El diasquisma es 2048:2025, 19,55 cents: la diferencia entre el limma pitagórico (256:243) y el semitono cromático justo (25:24). La coma septimal es 64:63, 27,26 cents: la diferencia entre el tono entero 9:8 y el tono septimal mayor 8:7, que aparece en cuanto se admite el número 7. Ambos son intervalos diminutos que una afinación tiene que repartir u ocultar."
   ]
  }
 },
 {
  "id": "mercator-comma",
  "cat": "ivl",
  "room": "edo/",
  "see": [
   "comma",
   "edo",
   "pythagorean-comma"
  ],
  "l": {
   "en": [
    "Mercator’s comma",
    "The very small difference between 53 pure fifths and 31 octaves: 3.62 cents (3⁵³ : 2⁸⁴). Because it is so small, a chain of 53 pure fifths almost closes into a circle, and the octave can be divided into 53 almost equal steps in which the fifth is 701.89 c and the major third 384.91 c. Nicolaus Mercator seems to have found it in the 17th century; William Holder described the division in 1694."
   ],
   "de": [
    "Mercator-Komma",
    "Der winzige Unterschied zwischen 53 reinen Quinten und 31 Oktaven: 3,62 Cent (3⁵³ : 2⁸⁴). Weil er so klein ist, schließt sich eine Kette aus 53 reinen Quinten fast zum Kreis, und die Oktave lässt sich in 53 fast gleiche Stufen teilen, in denen die Quinte 701,89 c und die große Terz 384,91 c misst. Nicolaus Mercator fand es offenbar im 17. Jahrhundert; William Holder beschrieb die Teilung 1694."
   ],
   "fr": [
    "Comma de Mercator",
    "L’écart minuscule entre 53 quintes pures et 31 octaves : 3,62 cents (3⁵³ : 2⁸⁴). Il est si petit qu’une chaîne de 53 quintes pures se referme presque en cercle, et l’octave peut se diviser en 53 degrés presque égaux, où la quinte vaut 701,89 c et la tierce majeure 384,91 c. Nicolaus Mercator semble l’avoir trouvé au XVIIe siècle ; William Holder a décrit cette division en 1694."
   ],
   "cs": [
    "Mercatorovo koma",
    "Nepatrný rozdíl mezi 53 čistými kvintami a 31 oktávami: 3,62 centu (3⁵³ : 2⁸⁴). Protože je tak malý, řetěz 53 čistých kvint se téměř uzavře do kruhu a oktávu lze rozdělit na 53 téměř stejných stupňů, v nichž má kvinta 701,89 c a velká tercie 384,91 c. Nicolaus Mercator je objevil zřejmě v 17. století; William Holder dělení popsal roku 1694."
   ],
   "es": [
    "Coma de Mercator",
    "La diferencia muy pequeña entre 53 quintas justas y 31 octavas: 3,62 cents (3⁵³ : 2⁸⁴). Por ser tan pequeña, una cadena de 53 quintas justas casi se cierra en círculo, y la octava puede dividirse en 53 pasos casi iguales en los que la quinta mide 701,89 c y la tercera mayor 384,91 c. Nicolaus Mercator parece haberla hallado en el siglo XVII; William Holder describió la división en 1694."
   ]
  }
 },
 {
  "id": "senario",
  "cat": "proposal",
  "room": "temperaments/",
  "see": [
   "just-intonation",
   "ptolemy",
   "limit"
  ],
  "l": {
   "en": [
    "Senario (Zarlino)",
    "Gioseffo Zarlino (1558) took the numbers one to six as the source of every consonance: octave 2:1, fifth 3:2, fourth 4:3, major third 5:4 and minor third 6:5 all lie within it. He called this the senario, and it let him defend the pure thirds of Ptolemy’s syntonic diatonic with the authority of number. Zarlino also described a meantone temperament, so he knew that pure thirds on a keyboard cost something."
   ],
   "de": [
    "Senario (Zarlino)",
    "Gioseffo Zarlino (1558) erklärte die Zahlen eins bis sechs zur Quelle aller Konsonanzen: Oktave 2:1, Quinte 3:2, Quarte 4:3, große Terz 5:4 und kleine Terz 6:5 liegen alle darin. Er nannte das den Senario, und mit ihm konnte er die reinen Terzen des ptolemäischen syntonischen Diatonons mit der Autorität der Zahl verteidigen. Zarlino beschrieb auch eine mitteltönige Temperatur, wusste also, dass reine Terzen auf der Tastatur etwas kosten."
   ],
   "fr": [
    "Senario (Zarlino)",
    "Gioseffo Zarlino (1558) fit des nombres un à six la source de toutes les consonances : octave 2:1, quinte 3:2, quarte 4:3, tierce majeure 5:4 et tierce mineure 6:5 y sont toutes contenues. Il l’appela senario et put ainsi défendre les tierces pures du diatonique syntonique de Ptolémée avec l’autorité du nombre. Zarlino décrivit aussi un tempérament mésotonique : il savait donc que les tierces pures coûtent quelque chose au clavier."
   ],
   "cs": [
    "Senario (Zarlino)",
    "Gioseffo Zarlino (1558) prohlásil čísla jedna až šest za zdroj všech konsonancí: oktáva 2:1, kvinta 3:2, kvarta 4:3, velká tercie 5:4 a malá tercie 6:5 v nich všechny leží. Nazval to senario a mohl tak hájit čisté tercie Ptolemaiova syntonického diatonického rodu autoritou čísla. Zarlino také popsal středotónovou temperaturu, věděl tedy, že čisté tercie na klávesách něco stojí."
   ],
   "es": [
    "Senario (Zarlino)",
    "Gioseffo Zarlino (1558) tomó los números del uno al seis como fuente de toda consonancia: la octava 2:1, la quinta 3:2, la cuarta 4:3, la tercera mayor 5:4 y la tercera menor 6:5 están todas dentro de él. Lo llamó senario, y con él pudo defender las terceras justas del diatónico sintónico de Ptolomeo con la autoridad del número. Zarlino describió también un temperamento mesotónico, así que sabía que las terceras justas en un teclado tienen un coste."
   ]
  }
 },
 {
  "id": "means",
  "cat": "proposal",
  "room": "commas/",
  "see": [
   "monochord",
   "ratio",
   "superparticular"
  ],
  "l": {
   "en": [
    "Arithmetic and harmonic division",
    "Between the notes of an octave 1:2 one can place two means. The arithmetic mean 3/2 gives the fifth below and the fourth above (2:3:4); the harmonic mean 4/3 gives the fourth below and the fifth above (3:4:6). Greek and medieval writers used this to derive the fifth and fourth from the octave, to explain the shape of the Greek tetrachords, and to explain why the authentic and plagal church modes divide the octave in different ways."
   ],
   "de": [
    "Arithmetische und harmonische Teilung",
    "Zwischen den Tönen einer Oktave 1:2 lassen sich zwei Mittel einsetzen. Das arithmetische Mittel 3/2 ergibt unten die Quinte und oben die Quarte (2:3:4); das harmonische Mittel 4/3 unten die Quarte und oben die Quinte (3:4:6). Griechische und mittelalterliche Autoren leiteten daraus Quinte und Quarte aus der Oktave ab, erklärten damit die Form der griechischen Tetrachorde und die unterschiedliche Teilung der Oktave in authentischen und plagalen Kirchentönen."
   ],
   "fr": [
    "Division arithmétique et harmonique",
    "Entre les notes d’une octave 1:2 on peut placer deux moyennes. La moyenne arithmétique 3/2 donne la quinte en bas et la quarte en haut (2:3:4) ; la moyenne harmonique 4/3 donne la quarte en bas et la quinte en haut (3:4:6). Les auteurs grecs et médiévaux s’en servaient pour tirer la quinte et la quarte de l’octave, expliquer la forme des tétracordes grecs et la division différente de l’octave dans les modes authentiques et plagaux."
   ],
   "cs": [
    "Aritmetické a harmonické dělení",
    "Mezi tóny oktávy 1:2 lze vložit dva průměry. Aritmetický průměr 3/2 dává dole kvintu a nahoře kvartu (2:3:4); harmonický průměr 4/3 dole kvartu a nahoře kvintu (3:4:6). Řečtí i středověcí autoři z toho odvozovali kvintu a kvartu z oktávy, vysvětlovali tvar řeckých tetrachordů i odlišné dělení oktávy v autentických a plagálních církevních modech."
   ],
   "es": [
    "División aritmética y armónica",
    "Entre las notas de una octava 1:2 pueden colocarse dos medios. El medio aritmético 3/2 da la quinta abajo y la cuarta arriba (2:3:4); el medio armónico 4/3 da la cuarta abajo y la quinta arriba (3:4:6). Autores griegos y medievales lo usaban para derivar la quinta y la cuarta de la octava, para explicar la forma de los tetracordos griegos y la distinta división de la octava en los modos eclesiásticos auténticos y plagales."
   ]
  }
 },
 {
  "id": "descartes-compendium",
  "cat": "proposal",
  "room": "temperaments/",
  "see": [
   "just-intonation",
   "ratio",
   "superparticular"
  ],
  "l": {
   "en": [
    "Descartes’ Compendium musicae",
    "Written in 1618 for Isaac Beeckman and printed after Descartes’ death (Utrecht 1650), the Compendium begins from the claim that sound pleases when it is easy for the mind to perceive its proportions. Descartes ranks consonances by how simply the string is divided: the octave first, then the fifth, and so on, and he works out the division of the octave into a scale with pure thirds. The first English version (1653) is by William Brouncker."
   ],
   "de": [
    "Descartes’ Compendium musicae",
    "Das Compendium, 1618 für Isaac Beeckman geschrieben und nach Descartes’ Tod gedruckt (Utrecht 1650), geht von der Behauptung aus, ein Klang gefalle, wenn der Geist seine Proportionen leicht erfassen kann. Descartes ordnet die Konsonanzen danach, wie einfach die Saite geteilt wird: zuerst die Oktave, dann die Quinte und so fort, und er leitet die Teilung der Oktave in eine Skala mit reinen Terzen ab. Die erste englische Fassung (1653) stammt von William Brouncker."
   ],
   "fr": [
    "Compendium musicae de Descartes",
    "Rédigé en 1618 pour Isaac Beeckman et imprimé après la mort de Descartes (Utrecht, 1650), le Compendium part de l’idée qu’un son plaît quand l’esprit en saisit aisément les proportions. Descartes classe les consonances selon la simplicité de la division de la corde : l’octave d’abord, puis la quinte, etc., et il déduit la division de l’octave en une échelle à tierces pures. La première version anglaise (1653) est de William Brouncker."
   ],
   "cs": [
    "Descartův Compendium musicae",
    "Spis napsaný roku 1618 pro Isaaca Beeckmana a vytištěný po Descartově smrti (Utrecht 1650) vychází z tvrzení, že zvuk se líbí, když mysl snadno postihne jeho poměry. Descartes řadí konsonance podle toho, jak jednoduše se struna dělí: nejdřív oktáva, potom kvinta a tak dále, a odvozuje rozdělení oktávy na stupnici s čistými tercemi. První anglický překlad (1653) pochází od Williama Brounckera."
   ],
   "es": [
    "Compendium musicae de Descartes",
    "Escrito en 1618 para Isaac Beeckman e impreso tras la muerte de Descartes (Utrecht 1650), el Compendium parte de la afirmación de que un sonido agrada cuando al espíritu le resulta fácil percibir sus proporciones. Descartes ordena las consonancias por la sencillez con que se divide la cuerda: primero la octava, luego la quinta, y así sucesivamente, y deduce la división de la octava en una escala con terceras justas. La primera versión inglesa (1653) es de William Brouncker."
   ]
  }
 },
 {
  "id": "gradus-suavitatis",
  "cat": "proposal",
  "room": "temperaments/#euler",
  "see": [
   "euler-lattice",
   "euler-genus",
   "limit"
  ],
  "l": {
   "en": [
    "Degree of agreeableness (Euler)",
    "In the Tentamen novae theoriae musicae (1739) Euler gave every interval a number, the gradus suavitatis. Write the ratio in lowest terms, take the least common multiple of its two numbers, factor it into primes, and add 1 plus the sum of (p − 1) for each prime factor p counted with its multiplicity. The octave 2:1 gets 2, the fifth 3:2 gets 4, the fourth 4:3 gets 5, the major third 5:4 gets 7 and the minor third 6:5 gets 8. The lower the degree, the more agreeable. The rule orders the consonances as musicians hear them."
   ],
   "de": [
    "Grad der Annehmlichkeit (Euler)",
    "Im Tentamen novae theoriae musicae (1739) gab Euler jedem Intervall eine Zahl, den gradus suavitatis. Man schreibt das Verhältnis in kleinsten Zahlen, nimmt das kleinste gemeinsame Vielfache beider Zahlen, zerlegt es in Primfaktoren und addiert 1 plus die Summe aller (p − 1) je Primfaktor p, mit Vielfachheit. Die Oktave 2:1 erhält 2, die Quinte 3:2 erhält 4, die Quarte 4:3 erhält 5, die große Terz 5:4 erhält 7, die kleine Terz 6:5 erhält 8. Je niedriger der Grad, desto angenehmer. Die Regel ordnet die Konsonanzen so, wie Musiker sie hören."
   ],
   "fr": [
    "Degré de suavité (Euler)",
    "Dans le Tentamen novae theoriae musicae (1739), Euler attribua à chaque intervalle un nombre, le gradus suavitatis. On écrit le rapport en termes minimaux, on prend le plus petit commun multiple des deux nombres, on le décompose en facteurs premiers et on additionne 1 plus la somme des (p − 1) pour chaque facteur premier p, avec multiplicité. L’octave 2:1 reçoit 2, la quinte 3:2 reçoit 4, la quarte 4:3 reçoit 5, la tierce majeure 5:4 reçoit 7, la tierce mineure 6:5 reçoit 8. Plus le degré est bas, plus l’intervalle est agréable. La règle range les consonances comme les musiciens les entendent."
   ],
   "cs": [
    "Stupeň libosti (Euler)",
    "V Tentamen novae theoriae musicae (1739) přiřadil Euler každému intervalu číslo, gradus suavitatis. Poměr se napíše v základním tvaru, vezme se nejmenší společný násobek obou čísel, rozloží se na prvočinitele a sečte se 1 plus součet všech (p − 1) pro každý prvočinitel p včetně násobnosti. Oktáva 2:1 dostane 2, kvinta 3:2 dostane 4, kvarta 4:3 dostane 5, velká tercie 5:4 dostane 7 a malá tercie 6:5 dostane 8. Čím nižší stupeň, tím příjemnější interval. Pravidlo řadí konsonance tak, jak je slyší hudebníci."
   ],
   "es": [
    "Grado de suavidad (Euler)",
    "En el Tentamen novae theoriae musicae (1739) Euler asignó a cada intervalo un número, el gradus suavitatis. Se escribe la razón en términos mínimos, se toma el mínimo común múltiplo de sus dos números, se descompone en factores primos y se suma 1 más la suma de (p − 1) por cada factor primo p, con su multiplicidad. La octava 2:1 recibe 2, la quinta 3:2 recibe 4, la cuarta 4:3 recibe 5, la tercera mayor 5:4 recibe 7 y la tercera menor 6:5 recibe 8. Cuanto más bajo el grado, más agradable. La regla ordena las consonancias como las oyen los músicos."
   ]
  }
 },
 {
  "id": "euler-genus",
  "cat": "proposal",
  "room": "temperaments/#euler",
  "see": [
   "gradus-suavitatis",
   "euler-lattice",
   "just-intonation"
  ],
  "l": {
   "en": [
    "Euler’s genus musicum",
    "Euler called a genus musicum the set of all notes whose ratios to one another are divisors of a single number, the exponent of the genus. If the exponent is 2ᵐ·3ⁿ·5ᵖ, the notes are the points of a three-dimensional lattice of octaves, fifths and thirds. The ordinary diatonic-chromatic keyboard is a part of such a genus, and the exponent’s size tells how hard the music is for the ear to grasp. Euler’s lattice picture of this is the “speculum musicum”, the musical mirror."
   ],
   "de": [
    "Eulers genus musicum",
    "Euler nannte genus musicum die Menge aller Töne, deren Verhältnisse zueinander Teiler einer einzigen Zahl sind, des Exponenten des Genus. Ist der Exponent 2ᵐ·3ⁿ·5ᵖ, so sind die Töne die Punkte eines dreidimensionalen Gitters aus Oktaven, Quinten und Terzen. Die gewöhnliche diatonisch-chromatische Klaviatur ist ein Teil eines solchen Genus, und die Größe des Exponenten sagt, wie schwer die Musik für das Ohr zu fassen ist. Eulers Gitterbild davon ist der „speculum musicum“, der musikalische Spiegel."
   ],
   "fr": [
    "Le genus musicum d’Euler",
    "Euler appelait genus musicum l’ensemble des notes dont les rapports mutuels sont des diviseurs d’un même nombre, l’exposant du genre. Si l’exposant est 2ᵐ·3ⁿ·5ᵖ, les notes sont les points d’un réseau à trois dimensions d’octaves, de quintes et de tierces. Le clavier diatonique-chromatique ordinaire est une partie d’un tel genre, et la taille de l’exposant dit combien la musique est difficile à saisir pour l’oreille. L’image en réseau qu’en donne Euler est le « speculum musicum », le miroir musical."
   ],
   "cs": [
    "Eulerův genus musicum",
    "Euler nazval genus musicum množinu všech tónů, jejichž poměry k sobě jsou děliteli jediného čísla, exponentu rodu. Je-li exponent 2ᵐ·3ⁿ·5ᵖ, jsou tóny body trojrozměrné mříže oktáv, kvint a tercií. Běžná diatonicko-chromatická klaviatura je částí takového rodu a velikost exponentu říká, jak těžko ucho hudbu postihuje. Eulerův mřížový obraz toho je „speculum musicum“, hudební zrcadlo."
   ],
   "es": [
    "El genus musicum de Euler",
    "Euler llamó genus musicum al conjunto de todas las notas cuyas razones mutuas son divisores de un solo número, el exponente del género. Si el exponente es 2ᵐ·3ⁿ·5ᵖ, las notas son los puntos de una red tridimensional de octavas, quintas y terceras. El teclado diatónico-cromático corriente es una parte de tal género, y el tamaño del exponente dice lo difícil que le resulta al oído captar la música. La imagen reticular que Euler da de ello es el «speculum musicum», el espejo musical."
   ]
  }
 },
 {
  "id": "euler-seventh",
  "cat": "proposal",
  "room": "temperaments/#euler",
  "see": [
   "harmonic-seventh",
   "gradus-suavitatis",
   "limit"
  ],
  "l": {
   "en": [
    "Euler and the number seven",
    "In the Conjecture sur la raison de quelques dissonances (1764) Euler asked why dissonances such as the seventh sound acceptable in practice, and suggested that the ear hears them as ratios containing 7: the dominant seventh chord as 4:5:6:7. In Du véritable caractère de la musique moderne (1766) he turned to the tuning systems of modern music and the place of the number 7 in them. The paper was almost unknown to musicians until Blaine and Ferré translated it in 2021."
   ],
   "de": [
    "Euler und die Zahl Sieben",
    "In der Conjecture sur la raison de quelques dissonances (1764) fragte Euler, warum Dissonanzen wie die Septime in der Praxis erträglich klingen, und vermutete, das Ohr höre sie als Verhältnisse mit der Zahl 7: den Dominantseptakkord als 4:5:6:7. In Du véritable caractère de la musique moderne (1766) wandte er sich den Stimmungssystemen der modernen Musik und dem Platz der Zahl 7 darin zu. Die Schrift war Musikern kaum bekannt, bis Blaine und Ferré sie 2021 übersetzten."
   ],
   "fr": [
    "Euler et le nombre sept",
    "Dans la Conjecture sur la raison de quelques dissonances (1764), Euler se demande pourquoi des dissonances comme la septième sont acceptables en pratique, et suggère que l’oreille les entend comme des rapports contenant 7 : l’accord de septième de dominante comme 4:5:6:7. Dans Du véritable caractère de la musique moderne (1766), il examine les systèmes d’accord de la musique moderne et la place qu’y tient le nombre 7. Cet écrit était presque inconnu des musiciens jusqu’à sa traduction par Blaine et Ferré en 2021."
   ],
   "cs": [
    "Euler a číslo sedm",
    "V Conjecture sur la raison de quelques dissonances (1764) se Euler ptá, proč v praxi snášíme disonance jako septima, a domnívá se, že je ucho slyší jako poměry obsahující 7: dominantní septakord jako 4:5:6:7. V Du véritable caractère de la musique moderne (1766) se věnuje ladicím soustavám moderní hudby a místu čísla 7 v nich. Spis byl hudebníkům téměř neznámý, dokud jej Blaine a Ferré roku 2021 nepřeložili."
   ],
   "es": [
    "Euler y el número siete",
    "En la Conjecture sur la raison de quelques dissonances (1764) Euler se preguntó por qué disonancias como la séptima resultan aceptables en la práctica, y sugirió que el oído las oye como razones que contienen el 7: el acorde de séptima de dominante como 4:5:6:7. En Du véritable caractère de la musique moderne (1766) se ocupó de los sistemas de afinación de la música moderna y del lugar que el número 7 ocupa en ellos. El escrito fue casi desconocido para los músicos hasta que Blaine y Ferré lo tradujeron en 2021."
   ]
  }
 },
 {
  "id": "cycle-31",
  "cat": "proposal",
  "room": "edo/",
  "see": [
   "edo",
   "quarter-comma",
   "mercator-comma"
  ],
  "l": {
   "en": [
    "Huygens’ cycle of 31",
    "In the Novus cyclus harmonicus (1691) Christiaan Huygens divided the octave into 31 equal steps and showed, with logarithms, that this is almost exactly quarter-comma meantone: the fifth is 696.77 c, the major third 387.10 c. The system gives a different note for G♯ and A♭, so it has the enharmonic distinctions the 12-note keyboard hides. Fokker and others revived it in the 20th century, and organs with 31 keys per octave were built."
   ],
   "de": [
    "Huygens’ 31er-Zyklus",
    "Im Novus cyclus harmonicus (1691) teilte Christiaan Huygens die Oktave in 31 gleiche Stufen und zeigte mit Logarithmen, dass dies fast genau die Viertelkomma-Mitteltönigkeit ist: Die Quinte misst 696,77 c, die große Terz 387,10 c. Das System unterscheidet gis und as, hat also die enharmonischen Unterschiede, die die 12-tönige Klaviatur verbirgt. Fokker und andere belebten es im 20. Jahrhundert wieder, und es wurden Orgeln mit 31 Tasten je Oktave gebaut."
   ],
   "fr": [
    "Le cycle de 31 de Huygens",
    "Dans le Novus cyclus harmonicus (1691), Christiaan Huygens divisa l’octave en 31 degrés égaux et montra, par les logarithmes, qu’on obtient presque exactement le tempérament mésotonique au quart de comma : la quinte vaut 696,77 c, la tierce majeure 387,10 c. Le système distingue sol♯ et la♭, il a donc les distinctions enharmoniques que le clavier à 12 notes cache. Fokker et d’autres l’ont ressuscité au XXe siècle, et des orgues à 31 touches par octave ont été construits."
   ],
   "cs": [
    "Huygensův cyklus 31",
    "V Novus cyclus harmonicus (1691) rozdělil Christiaan Huygens oktávu na 31 stejných stupňů a pomocí logaritmů ukázal, že jde téměř přesně o čtvrtkomovou středotónovou temperaturu: kvinta má 696,77 c, velká tercie 387,10 c. Soustava rozlišuje gis a as, má tedy enharmonické rozdíly, které dvanáctitónová klaviatura skrývá. Fokker a jiní ji ve 20. století oživili a vznikly varhany s 31 klávesami na oktávu."
   ],
   "es": [
    "El ciclo de 31 de Huygens",
    "En el Novus cyclus harmonicus (1691) Christiaan Huygens dividió la octava en 31 pasos iguales y mostró, con logaritmos, que es casi exactamente el mesotónico de cuarto de coma: la quinta mide 696,77 c, la tercera mayor 387,10 c. El sistema distingue G♯ de A♭, de modo que tiene las distinciones enarmónicas que el teclado de 12 notas oculta. Fokker y otros lo resucitaron en el siglo XX, y se construyeron órganos con 31 teclas por octava."
   ]
  }
 },
 {
  "id": "merides",
  "cat": "proposal",
  "room": "edo/",
  "see": [
   "cent",
   "edo",
   "cycle-31"
  ],
  "l": {
   "en": [
    "Sauveur’s mérides",
    "Before the cent, Joseph Sauveur (1701) proposed a unit for comparing intervals: the octave is divided into 43 mérides, each into 7 éptamérides, each into 10 décamérides, so the octave has 3010 decimal units (log₁₀2 = 0.30103). This made it possible to compare any two tunings by simple subtraction of whole numbers. The cent (Ellis, 1885) replaced it with 1200 units, which fit the twelve-tone division better."
   ],
   "de": [
    "Sauveurs Mérides",
    "Vor dem Cent schlug Joseph Sauveur (1701) eine Einheit zum Vergleich der Intervalle vor: Die Oktave wird in 43 Mérides geteilt, jede in 7 Éptamérides, jede in 10 Décamérides, so dass die Oktave 3010 Dezimaleinheiten hat (log₁₀2 = 0,30103). So ließen sich zwei beliebige Stimmungen durch einfaches Subtrahieren ganzer Zahlen vergleichen. Das Cent (Ellis, 1885) ersetzte es mit 1200 Einheiten, die zur Zwölfteilung besser passen."
   ],
   "fr": [
    "Les mérides de Sauveur",
    "Avant le cent, Joseph Sauveur (1701) proposa une unité pour comparer les intervalles : l’octave est divisée en 43 mérides, chacune en 7 éptamérides, chacune en 10 décamérides, soit 3010 unités décimales à l’octave (log₁₀2 = 0,30103). On pouvait ainsi comparer deux accords quelconques par simple soustraction d’entiers. Le cent (Ellis, 1885) l’a remplacé avec 1200 unités, mieux adaptées à la division en douze."
   ],
   "cs": [
    "Sauveurovy mérides",
    "Před centem navrhl Joseph Sauveur (1701) jednotku pro srovnávání intervalů: oktáva se dělí na 43 mérides, každá na 7 éptamérides, každá na 10 décamérides, takže oktáva má 3010 desetinných jednotek (log₁₀2 = 0,30103). Dvě libovolná ladění se tak daly srovnat prostým odčítáním celých čísel. Cent (Ellis, 1885) jej nahradil 1200 jednotkami, které lépe sedí k dělení na dvanáct."
   ],
   "es": [
    "Los mérides de Sauveur",
    "Antes del cent, Joseph Sauveur (1701) propuso una unidad para comparar intervalos: la octava se divide en 43 mérides, cada uno en 7 eptamérides, cada una en 10 decamérides, de modo que la octava tiene 3010 unidades decimales (log₁₀2 = 0,30103). Así podían compararse dos afinaciones cualesquiera restando simplemente números enteros. El cent (Ellis, 1885) lo sustituyó con 1200 unidades, que encajan mejor en la división en doce."
   ]
  }
 }
];
