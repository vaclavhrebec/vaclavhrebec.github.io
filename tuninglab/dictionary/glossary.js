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
   ]
  }
 }
];
