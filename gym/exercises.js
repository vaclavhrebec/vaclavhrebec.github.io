/* The Gym's exercises: the levels of Today's exercise (super librum), the canon exercises and the
   exercises for the Guidonian hand, in English, German, French and Czech.
   Used by today.js (the Gym page) and shown as a list in each room (<script src="../exercises.js" data-room="…">). */
(function () {
  'use strict';
  var EX = {
    /* ---------------------------------------------------------------- super librum: the levels of Today's exercise */
    librum: {
      en: [
        ['Solmisation', 'Sing the chant with the solmisation syllables (ut re mi fa sol la), mutating where the melody leaves the hexachord. Then once more, as far as you can from memory.'],
        ['Thirds above or below', 'Follow the chant in parallel thirds, above or below. Begin each phrase on the unison and close it on the unison again.'],
        ['Sixths above or below', 'Follow the chant in parallel sixths, above or below. Begin each phrase on the octave and close it on the octave.'],
        ['Simple counterpoint above', 'Note against note (contrapunctus simplex) above the chant: unison, third, fifth, sixth, octave, tenth. Begin and end on a perfect consonance, prefer contrary motion, no parallel fifths or octaves, and never reach a fifth or octave in similar motion (hidden fifths and octaves); close with the sixth opening to the octave.'],
        ['Simple counterpoint below', 'Note against note below the chant. The fourth is a dissonance in two voices; close with the third closing to the unison, or the tenth to the octave.'],
        ['Two notes against one', 'Two notes to each note of the chant, above or below. The first is consonant; the second may be a dissonance only if it passes by step between two consonances.'],
        ['Three or four against one', 'Three or four notes to each note of the chant (3:1 or 4:1). The notes on the beat are consonant; between them, passing and neighbour notes move by step.'],
        ['Proportions and dissonances', 'Change the proportion as you sing (1:1, 2:1, 3:1, 4:1) and bring in dissonances. The 2:1 can be wholly consonant, or syncopated in ligatures: the dissonance is prepared by a consonance and resolves down by step (7–6 above, 2–3 below, 4–3).'],
        ['A Dezimensatz on the hand', 'While the chant plays, show on your hands a frame in tenths around it: an upper and a lower voice moving in parallel tenths, the chant between them, closing on the octave and fifth.'],
        ['Sing one voice, show another', 'Sing a counterpoint to the chant and show a second counterpoint on your hand at the same time: three voices at once.'],
        ['Canon above the chant', 'A simple canon at the unison above the chant: the dux begins, the comes follows a breve later, and both must agree with the chant. Sing one voice, let the room or a partner take the other.'],
        ['Canon below the chant', 'The same canon at the unison, below the chant.'],
        ['Canon at the fifth around the chant', 'A canon around the chant: the dux above, the comes a fifth below; or the dux below and the comes a fifth above.'],
        ['Four voices', 'While the chant plays in the player, show one voice on each hand and sing a fourth voice to them.']
      ],
      de: [
        ['Solmisation', 'Singe den Choral auf die Solmisationssilben (ut re mi fa sol la) und mutiere, wo die Melodie das Hexachord verlässt. Dann noch einmal, so weit wie möglich auswendig.'],
        ['Terzen oben oder unten', 'Folge dem Choral in parallelen Terzen, darüber oder darunter. Beginne jede Phrase im Einklang und schliesse sie wieder im Einklang.'],
        ['Sexten oben oder unten', 'Folge dem Choral in parallelen Sexten, darüber oder darunter. Beginne jede Phrase in der Oktave und schliesse sie in der Oktave.'],
        ['Einfacher Kontrapunkt oben', 'Note gegen Note (contrapunctus simplex) über dem Choral: Einklang, Terz, Quinte, Sexte, Oktave, Dezime. Beginne und ende mit einer vollkommenen Konsonanz, bevorzuge Gegenbewegung, keine Quint- oder Oktavparallelen und keine verdeckten Quinten oder Oktaven (in gerader Bewegung erreicht); schliesse mit der Sexte, die sich zur Oktave öffnet.'],
        ['Einfacher Kontrapunkt unten', 'Note gegen Note unter dem Choral. Die Quarte ist im zweistimmigen Satz eine Dissonanz; schliesse mit der Terz, die sich zum Einklang zusammenzieht, oder mit der Dezime zur Oktave.'],
        ['Zwei Noten gegen eine', 'Zwei Noten zu jeder Choralnote, darüber oder darunter. Die erste ist konsonant; die zweite darf nur dissonant sein, wenn sie stufenweise zwischen zwei Konsonanzen durchgeht.'],
        ['Drei oder vier gegen eine', 'Drei oder vier Noten zu jeder Choralnote (3:1 oder 4:1). Die Noten auf dem Schlag sind konsonant; dazwischen bewegen sich Durchgangs- und Wechselnoten stufenweise.'],
        ['Proportionen und Dissonanzen', 'Wechsle beim Singen die Proportion (1:1, 2:1, 3:1, 4:1) und bringe Dissonanzen ein. Der 2:1-Satz kann ganz konsonant sein oder synkopiert mit Ligaturen: die Dissonanz wird durch eine Konsonanz vorbereitet und löst sich stufenweise abwärts auf (7–6 oben, 2–3 unten, 4–3).'],
        ['Ein Dezimensatz auf der Hand', 'Während der Choral spielt, zeige auf den Händen einen Rahmen in Dezimen um ihn herum: eine Ober- und eine Unterstimme in parallelen Dezimen, der Choral dazwischen, mit Schluss in Oktave und Quinte.'],
        ['Eine Stimme singen, eine zeigen', 'Singe einen Kontrapunkt zum Choral und zeige gleichzeitig einen zweiten auf der Hand: drei Stimmen auf einmal.'],
        ['Kanon über dem Choral', 'Ein einfacher Kanon im Einklang über dem Choral: der Dux beginnt, der Comes folgt eine Brevis später, und beide müssen zum Choral passen. Singe eine Stimme und überlasse die andere dem Raum oder einem Partner.'],
        ['Kanon unter dem Choral', 'Derselbe Kanon im Einklang, unter dem Choral.'],
        ['Kanon in der Quinte um den Choral', 'Ein Kanon um den Choral herum: der Dux oben, der Comes eine Quinte tiefer; oder der Dux unten und der Comes eine Quinte höher.'],
        ['Vier Stimmen', 'Während der Choral im Player spielt, zeige auf jeder Hand eine Stimme und singe eine vierte dazu.']
      ],
      fr: [
        ['Solmisation', 'Chantez le plain-chant avec les syllabes de solmisation (ut ré mi fa sol la), en faisant la muance là où la mélodie quitte l’hexacorde. Puis encore une fois, autant que possible de mémoire.'],
        ['Tierces dessus ou dessous', 'Suivez le plain-chant en tierces parallèles, au-dessus ou au-dessous. Commencez chaque phrase à l’unisson et terminez-la à l’unisson.'],
        ['Sixtes dessus ou dessous', 'Suivez le plain-chant en sixtes parallèles, au-dessus ou au-dessous. Commencez chaque phrase à l’octave et terminez-la à l’octave.'],
        ['Contrepoint simple au-dessus', 'Note contre note (contrapunctus simplex) au-dessus du plain-chant : unisson, tierce, quinte, sixte, octave, dixième. Commencez et finissez sur une consonance parfaite, préférez le mouvement contraire, ni quintes ni octaves parallèles, ni quintes ni octaves cachées (atteintes par mouvement direct) ; cadencez par la sixte qui s’ouvre sur l’octave.'],
        ['Contrepoint simple au-dessous', 'Note contre note au-dessous du plain-chant. La quarte est une dissonance à deux voix ; cadencez par la tierce qui se resserre sur l’unisson, ou la dixième sur l’octave.'],
        ['Deux notes contre une', 'Deux notes pour chaque note du plain-chant, au-dessus ou au-dessous. La première est consonante ; la seconde ne peut être dissonante que si elle passe par degré conjoint entre deux consonances.'],
        ['Trois ou quatre contre une', 'Trois ou quatre notes pour chaque note du plain-chant (3:1 ou 4:1). Les notes sur le temps sont consonantes ; entre elles, notes de passage et broderies se meuvent par degrés conjoints.'],
        ['Proportions et dissonances', 'Changez de proportion en chantant (1:1, 2:1, 3:1, 4:1) et introduisez des dissonances. Le 2:1 peut être entièrement consonant, ou syncopé en ligatures : la dissonance est préparée par une consonance et se résout en descendant par degré (7–6 au-dessus, 2–3 au-dessous, 4–3).'],
        ['Un Dezimensatz sur la main', 'Pendant que le plain-chant joue, montrez sur vos mains un cadre en dixièmes autour de lui : une voix supérieure et une voix inférieure en dixièmes parallèles, le plain-chant entre elles, avec une cadence à l’octave et à la quinte.'],
        ['Chanter une voix, en montrer une autre', 'Chantez un contrepoint sur le plain-chant et montrez en même temps un second contrepoint sur la main : trois voix à la fois.'],
        ['Canon au-dessus du plain-chant', 'Un canon simple à l’unisson au-dessus du plain-chant : le dux commence, le comes suit une brève plus tard, et tous deux doivent s’accorder avec le plain-chant. Chantez une voix, laissez l’autre à la salle ou à un partenaire.'],
        ['Canon au-dessous du plain-chant', 'Le même canon à l’unisson, au-dessous du plain-chant.'],
        ['Canon à la quinte autour du plain-chant', 'Un canon autour du plain-chant : le dux au-dessus, le comes une quinte plus bas ; ou le dux au-dessous et le comes une quinte plus haut.'],
        ['Quatre voix', 'Pendant que le plain-chant joue dans le lecteur, montrez une voix sur chaque main et chantez-leur une quatrième voix.']
      ],
      cs: [
        ['Solmizace', 'Zazpívej chorál na solmizační slabiky (ut re mi fa sol la) a mutuj tam, kde melodie opouští hexachord. Potom ještě jednou, pokud možno zpaměti.'],
        ['Tercie nahoře nebo dole', 'Sleduj chorál v paralelních terciích, nad ním nebo pod ním. Každou frázi začni v unisonu a v unisonu ji zakonči.'],
        ['Sexty nahoře nebo dole', 'Sleduj chorál v paralelních sextách, nad ním nebo pod ním. Každou frázi začni v oktávě a v oktávě ji zakonči.'],
        ['Jednoduchý kontrapunkt nahoře', 'Nota proti notě (contrapunctus simplex) nad chorálem: unisono, tercie, kvinta, sexta, oktáva, decima. Začni a skonči dokonalou konsonancí, dávej přednost protipohybu, žádné paralelní ani skryté kvinty a oktávy (dosažené přímým pohybem); kadencuj sextou, která se otevře do oktávy.'],
        ['Jednoduchý kontrapunkt dole', 'Nota proti notě pod chorálem. Kvarta je ve dvojhlase disonance; kadencuj tercií, která se sevře do unisona, nebo decimou do oktávy.'],
        ['Dvě noty proti jedné', 'Dvě noty na každou notu chorálu, nahoře nebo dole. První je konsonantní; druhá smí být disonantní jen tehdy, když krokem prochází mezi dvěma konsonancemi.'],
        ['Tři nebo čtyři proti jedné', 'Tři nebo čtyři noty na každou notu chorálu (3:1 nebo 4:1). Noty na dobu jsou konsonantní; mezi nimi se průchodné a střídavé tóny pohybují krokem.'],
        ['Proporce a disonance', 'Během zpěvu střídej proporce (1:1, 2:1, 3:1, 4:1) a přidávej disonance. Poměr 2:1 může být zcela konsonantní, nebo synkopovaný v ligaturách: disonance je připravena konsonancí a rozvádí se krokem dolů (7–6 nahoře, 2–3 dole, 4–3).'],
        ['Decimový rámec na ruce', 'Zatímco chorál hraje, ukazuj na rukou rámec v decimách kolem něj: horní a spodní hlas v paralelních decimách, chorál mezi nimi, se závěrem v oktávě a kvintě.'],
        ['Jeden hlas zpívat, druhý ukazovat', 'Zpívej kontrapunkt k chorálu a zároveň ukazuj na ruce druhý kontrapunkt: tři hlasy najednou.'],
        ['Kánon nad chorálem', 'Jednoduchý kánon v unisonu nad chorálem: dux začíná, comes ho následuje o brevis později a oba musí souznít s chorálem. Zpívej jeden hlas, druhý přenech místnosti nebo partnerovi.'],
        ['Kánon pod chorálem', 'Tentýž kánon v unisonu, pod chorálem.'],
        ['Kánon v kvintě kolem chorálu', 'Kánon kolem chorálu: dux nahoře, comes o kvintu níž; nebo dux dole a comes o kvintu výš.'],
        ['Čtyři hlasy', 'Zatímco chorál hraje v přehrávači, ukazuj na každé ruce jeden hlas a zpívej k nim čtvrtý.']
      ],
      es: [
        ["Solmisación", "Cante el canto llano con las sílabas de solmisación (ut re mi fa sol la), mutando donde la melodía sale del hexacordo. Después, una vez más, de memoria en la medida de lo posible."],
        ["Terceras arriba o abajo", "Siga el canto llano en terceras paralelas, por encima o por debajo. Empiece cada frase al unísono y ciérrela de nuevo al unísono."],
        ["Sextas arriba o abajo", "Siga el canto llano en sextas paralelas, por encima o por debajo. Empiece cada frase en la octava y ciérrela en la octava."],
        ["Contrapunto simple arriba", "Nota contra nota (contrapunctus simplex) sobre el canto llano: unísono, tercera, quinta, sexta, octava, décima. Empiece y termine en una consonancia perfecta, prefiera el movimiento contrario, sin quintas ni octavas paralelas ni ocultas (alcanzadas por movimiento directo); cierre con la sexta que se abre a la octava."],
        ["Contrapunto simple abajo", "Nota contra nota bajo el canto llano. La cuarta es una disonancia a dos voces; cierre con la tercera que se cierra al unísono, o con la décima a la octava."],
        ["Dos notas contra una", "Dos notas por cada nota del canto llano, arriba o abajo. La primera es consonante; la segunda solo puede ser disonante si pasa por grados conjuntos entre dos consonancias."],
        ["Tres o cuatro contra una", "Tres o cuatro notas por cada nota del canto llano (3:1 o 4:1). Las notas en el tiempo son consonantes; entre ellas, las notas de paso y las bordaduras se mueven por grados."],
        ["Proporciones y disonancias", "Cambie de proporción al cantar (1:1, 2:1, 3:1, 4:1) e introduzca disonancias. El 2:1 puede ser enteramente consonante, o sincopado en ligaduras: la disonancia se prepara con una consonancia y se resuelve descendiendo por grados (7–6 arriba, 2–3 abajo, 4–3)."],
        ["Un Dezimensatz en la mano", "Mientras suena el canto llano, muestre en sus manos un marco de décimas a su alrededor: una voz superior y otra inferior en décimas paralelas, el canto llano entre ellas, cerrando en la octava y la quinta."],
        ["Cantar una voz, mostrar otra", "Cante un contrapunto sobre el canto llano y muestre a la vez un segundo contrapunto en la mano: tres voces a un tiempo."],
        ["Canon sobre el canto llano", "Un canon sencillo al unísono sobre el canto llano: el dux empieza, el comes sigue una breve después, y ambos deben concordar con el canto llano. Cante una voz y deje la otra a la sala o a un compañero."],
        ["Canon bajo el canto llano", "El mismo canon al unísono, bajo el canto llano."],
        ["Canon a la quinta alrededor del canto llano", "Un canon alrededor del canto llano: el dux arriba y el comes una quinta más abajo; o el dux abajo y el comes una quinta más arriba."],
        ["Cuatro voces", "Mientras el canto llano suena en el reproductor, muestre una voz con cada mano y cante una cuarta voz sobre ellas."]
      ]
    },
    /* ---------------------------------------------------------------- canons */
    canon: {
      en: [
        ['Unison, note against note', 'Begin with a simple canon (1:1) at the unison: the comes repeats the dux one breve later. Choose melodies that stay consonant with themselves.'],
        ['Upper fifth', 'The comes answers a fifth above, note against note.'],
        ['Lower fifth', 'The comes answers a fifth below, note against note.'],
        ['Upper fourth', 'The comes answers a fourth above. Watch the fourth between the voices: it needs a third voice or must pass quickly.'],
        ['Lower fourth', 'The comes answers a fourth below.'],
        ['Upper octave', 'The comes answers an octave above.'],
        ['Lower octave', 'The comes answers an octave below.'],
        ['Three voices: fifth down, octave up', 'A canon in three voices: the second voice answers a fifth below, the third an octave above the dux.'],
        ['Three voices: fifth up, octave down', 'The second voice answers a fifth above, the third an octave below the dux.'],
        ['Diminished canon at the fifth, 2:1', 'Sing the dux in two notes against each beat; the comes answers at the fifth above, then at the fifth below.'],
        ['Diminished canon at the fifth, 4:1', 'The same with four notes to each beat, at the fifth above and below.']
      ],
      de: [
        ['Einklang, Note gegen Note', 'Beginne mit einem einfachen Kanon (1:1) im Einklang: der Comes wiederholt den Dux eine Brevis später. Wähle Melodien, die mit sich selbst konsonant bleiben.'],
        ['Obere Quinte', 'Der Comes antwortet eine Quinte höher, Note gegen Note.'],
        ['Untere Quinte', 'Der Comes antwortet eine Quinte tiefer, Note gegen Note.'],
        ['Obere Quarte', 'Der Comes antwortet eine Quarte höher. Achte auf die Quarte zwischen den Stimmen: sie braucht eine dritte Stimme oder muss rasch vorübergehen.'],
        ['Untere Quarte', 'Der Comes antwortet eine Quarte tiefer.'],
        ['Obere Oktave', 'Der Comes antwortet eine Oktave höher.'],
        ['Untere Oktave', 'Der Comes antwortet eine Oktave tiefer.'],
        ['Drei Stimmen: Quinte tiefer, Oktave höher', 'Ein dreistimmiger Kanon: die zweite Stimme antwortet eine Quinte tiefer, die dritte eine Oktave höher als der Dux.'],
        ['Drei Stimmen: Quinte höher, Oktave tiefer', 'Die zweite Stimme antwortet eine Quinte höher, die dritte eine Oktave tiefer als der Dux.'],
        ['Diminuierter Kanon in der Quinte, 2:1', 'Singe den Dux in zwei Noten auf jeden Schlag; der Comes antwortet in der oberen, dann in der unteren Quinte.'],
        ['Diminuierter Kanon in der Quinte, 4:1', 'Dasselbe mit vier Noten auf jeden Schlag, in der oberen und der unteren Quinte.']
      ],
      fr: [
        ['Unisson, note contre note', 'Commencez par un canon simple (1:1) à l’unisson : le comes répète le dux une brève plus tard. Choisissez des mélodies qui restent consonantes avec elles-mêmes.'],
        ['Quinte supérieure', 'Le comes répond une quinte plus haut, note contre note.'],
        ['Quinte inférieure', 'Le comes répond une quinte plus bas, note contre note.'],
        ['Quarte supérieure', 'Le comes répond une quarte plus haut. Attention à la quarte entre les voix : elle demande une troisième voix ou doit passer vite.'],
        ['Quarte inférieure', 'Le comes répond une quarte plus bas.'],
        ['Octave supérieure', 'Le comes répond une octave plus haut.'],
        ['Octave inférieure', 'Le comes répond une octave plus bas.'],
        ['Trois voix : quinte en bas, octave en haut', 'Un canon à trois voix : la deuxième voix répond une quinte plus bas, la troisième une octave au-dessus du dux.'],
        ['Trois voix : quinte en haut, octave en bas', 'La deuxième voix répond une quinte plus haut, la troisième une octave au-dessous du dux.'],
        ['Canon diminué à la quinte, 2:1', 'Chantez le dux à deux notes par temps ; le comes répond à la quinte supérieure, puis à la quinte inférieure.'],
        ['Canon diminué à la quinte, 4:1', 'La même chose à quatre notes par temps, à la quinte supérieure et inférieure.']
      ],
      cs: [
        ['Unisono, nota proti notě', 'Začni jednoduchým kánonem (1:1) v unisonu: comes opakuje dux o brevis později. Vybírej melodie, které zůstávají konsonantní samy se sebou.'],
        ['Horní kvinta', 'Comes odpovídá o kvintu výš, nota proti notě.'],
        ['Dolní kvinta', 'Comes odpovídá o kvintu níž, nota proti notě.'],
        ['Horní kvarta', 'Comes odpovídá o kvartu výš. Pozor na kvartu mezi hlasy: potřebuje třetí hlas, nebo musí rychle projít.'],
        ['Dolní kvarta', 'Comes odpovídá o kvartu níž.'],
        ['Horní oktáva', 'Comes odpovídá o oktávu výš.'],
        ['Dolní oktáva', 'Comes odpovídá o oktávu níž.'],
        ['Tři hlasy: kvinta dolů, oktáva nahoru', 'Tříhlasý kánon: druhý hlas odpovídá o kvintu níž, třetí o oktávu výš než dux.'],
        ['Tři hlasy: kvinta nahoru, oktáva dolů', 'Druhý hlas odpovídá o kvintu výš, třetí o oktávu níž než dux.'],
        ['Diminuovaný kánon v kvintě, 2:1', 'Zpívej dux po dvou notách na dobu; comes odpovídá v horní, potom v dolní kvintě.'],
        ['Diminuovaný kánon v kvintě, 4:1', 'Totéž po čtyřech notách na dobu, v horní i dolní kvintě.']
      ],
      es: [
        ["Unísono, nota contra nota", "Empiece con un canon sencillo (1:1) al unísono: el comes repite el dux una breve después. Elija melodías que sigan siendo consonantes consigo mismas."],
        ["Quinta superior", "El comes responde una quinta más arriba, nota contra nota."],
        ["Quinta inferior", "El comes responde una quinta más abajo, nota contra nota."],
        ["Cuarta superior", "El comes responde una cuarta más arriba. Atención a la cuarta entre las voces: necesita una tercera voz o debe pasar deprisa."],
        ["Cuarta inferior", "El comes responde una cuarta más abajo."],
        ["Octava superior", "El comes responde una octava más arriba."],
        ["Octava inferior", "El comes responde una octava más abajo."],
        ["Tres voces: quinta abajo, octava arriba", "Un canon a tres voces: la segunda voz responde una quinta más abajo y la tercera una octava más arriba del dux."],
        ["Tres voces: quinta arriba, octava abajo", "La segunda voz responde una quinta más arriba y la tercera una octava más abajo del dux."],
        ["Canon disminuido a la quinta, 2:1", "Cante el dux con dos notas por pulso; el comes responde a la quinta superior y luego a la quinta inferior."],
        ["Canon disminuido a la quinta, 4:1", "Lo mismo con cuatro notas por pulso, a la quinta superior e inferior."]
      ]
    },
    /* ---------------------------------------------------------------- the Guidonian hand */
    hand: {
      en: [
        ['Steps, left hand', 'Go through all the places of the left hand by step, from Γ ut to ee la, and back down. Whatever goes up must also come down: this holds for every exercise here.'],
        ['Steps, right hand', 'The same on the right hand.'],
        ['Thirds', 'Go up the hand in thirds: Γ B, A C, B D, C E, D F … to the top, and back down. First the left hand, then the right.'],
        ['Fourths', 'Go up in fourths: Γ C, A D, B E, C F … to the top, and back down. Left hand, then right.'],
        ['Fifths', 'Go up in fifths: Γ D, A E, B F (b mi against F fa: the diminished fifth), C G … Coming down, start from the very top and fall by fifths: ee, aa, d, G, C, F … Left hand, then right.'],
        ['Two hands in thirds', 'The left hand climbs by step from Γ; when it reaches B, the right hand starts on Γ and follows, so the two hands move in thirds to the top and back. Then let the right hand lead.'],
        ['Two hands in sixths', 'The same, with the hands in parallel sixths: the second hand starts when the first reaches E.'],
        ['Sing a canon, show the comes', 'Sing the dux of a canon and show the comes on your left or right hand.'],
        ['Improvise a canon on the hands', 'Improvise a canon silently: show the dux on one hand and the comes on the other.']
      ],
      de: [
        ['Stufen, linke Hand', 'Gehe alle Stellen der linken Hand stufenweise durch, von Γ ut bis ee la, und wieder hinunter. Was hinaufgeht, muss auch wieder hinunter: das gilt für alle Übungen hier.'],
        ['Stufen, rechte Hand', 'Dasselbe auf der rechten Hand.'],
        ['Terzen', 'Steige auf der Hand in Terzen: Γ B, A C, B D, C E, D F … bis oben, und wieder hinunter. Zuerst die linke Hand, dann die rechte.'],
        ['Quarten', 'Steige in Quarten: Γ C, A D, B E, C F … bis oben, und wieder hinunter. Linke Hand, dann rechte.'],
        ['Quinten', 'Steige in Quinten: Γ D, A E, B F (b mi gegen F fa: die verminderte Quinte), C G … Abwärts beginne ganz oben und falle in Quinten: ee, aa, d, G, C, F … Linke Hand, dann rechte.'],
        ['Zwei Hände in Terzen', 'Die linke Hand steigt stufenweise von Γ; wenn sie B erreicht, beginnt die rechte Hand auf Γ und folgt, sodass beide Hände in Terzen bis oben und zurück gehen. Dann führt die rechte Hand.'],
        ['Zwei Hände in Sexten', 'Dasselbe mit den Händen in parallelen Sexten: die zweite Hand beginnt, wenn die erste E erreicht.'],
        ['Einen Kanon singen, den Comes zeigen', 'Singe den Dux eines Kanons und zeige den Comes auf der linken oder rechten Hand.'],
        ['Einen Kanon auf den Händen improvisieren', 'Improvisiere einen Kanon ohne zu singen: zeige den Dux auf der einen Hand und den Comes auf der anderen.']
      ],
      fr: [
        ['Degrés, main gauche', 'Parcourez par degrés tous les lieux de la main gauche, de Γ ut à ee la, et redescendez. Ce qui monte doit aussi descendre : cela vaut pour tous les exercices ici.'],
        ['Degrés, main droite', 'La même chose sur la main droite.'],
        ['Tierces', 'Montez sur la main par tierces : Γ B, A C, B D, C E, D F … jusqu’en haut, puis redescendez. D’abord la main gauche, puis la droite.'],
        ['Quartes', 'Montez par quartes : Γ C, A D, B E, C F … jusqu’en haut, puis redescendez. Main gauche, puis droite.'],
        ['Quintes', 'Montez par quintes : Γ D, A E, B F (b mi contre F fa : la quinte diminuée), C G … En descendant, partez tout en haut et tombez de quinte en quinte : ee, aa, d, G, C, F … Main gauche, puis droite.'],
        ['Deux mains en tierces', 'La main gauche monte par degrés depuis Γ ; quand elle atteint B, la main droite commence sur Γ et la suit, si bien que les deux mains montent en tierces jusqu’en haut et redescendent. Puis la main droite mène.'],
        ['Deux mains en sixtes', 'La même chose, les mains en sixtes parallèles : la seconde main commence quand la première atteint E.'],
        ['Chanter un canon, montrer le comes', 'Chantez le dux d’un canon et montrez le comes sur la main gauche ou droite.'],
        ['Improviser un canon sur les mains', 'Improvisez un canon sans chanter : montrez le dux sur une main et le comes sur l’autre.']
      ],
      cs: [
        ['Kroky, levá ruka', 'Projdi krokem všechna místa levé ruky, od Γ ut po ee la, a zase dolů. Co jde nahoru, musí jít i dolů: to platí pro všechna cvičení zde.'],
        ['Kroky, pravá ruka', 'Totéž na pravé ruce.'],
        ['Tercie', 'Stoupej po ruce v terciích: Γ B, A C, B D, C E, D F … až nahoru a zase dolů. Nejprve levá ruka, potom pravá.'],
        ['Kvarty', 'Stoupej v kvartách: Γ C, A D, B E, C F … až nahoru a zase dolů. Levá ruka, potom pravá.'],
        ['Kvinty', 'Stoupej v kvintách: Γ D, A E, B F (b mi proti F fa: zmenšená kvinta), C G … Dolů začni úplně nahoře a padej po kvintách: ee, aa, d, G, C, F … Levá ruka, potom pravá.'],
        ['Dvě ruce v terciích', 'Levá ruka stoupá krokem od Γ; když dosáhne B, začne pravá ruka na Γ a následuje ji, takže obě ruce jdou v terciích nahoru a zpět. Potom vede pravá ruka.'],
        ['Dvě ruce v sextách', 'Totéž s rukama v paralelních sextách: druhá ruka začne, když první dosáhne E.'],
        ['Zpívat kánon, ukazovat comes', 'Zpívej dux kánonu a ukazuj comes na levé nebo pravé ruce.'],
        ['Improvizovat kánon na rukou', 'Improvizuj kánon beze zpěvu: na jedné ruce ukazuj dux, na druhé comes.']
      ],
      es: [
        ["Grados, mano izquierda", "Recorra todos los lugares de la mano izquierda por grados, de Γ ut a ee la, y vuelva a bajar. Lo que sube también debe bajar: esto vale para todos los ejercicios de aquí."],
        ["Grados, mano derecha", "Lo mismo con la mano derecha."],
        ["Terceras", "Suba por la mano en terceras: Γ B, A C, B D, C E, D F … hasta arriba, y vuelva a bajar. Primero la mano izquierda, luego la derecha."],
        ["Cuartas", "Suba en cuartas: Γ C, A D, B E, C F … hasta arriba, y vuelva a bajar. Mano izquierda, luego derecha."],
        ["Quintas", "Suba en quintas: Γ D, A E, B F (b mi contra F fa: la quinta disminuida), C G … Al bajar, empiece desde lo más alto y descienda por quintas: ee, aa, d, G, C, F … Mano izquierda, luego derecha."],
        ["Dos manos en terceras", "La mano izquierda sube por grados desde Γ; cuando llega a B, la mano derecha empieza en Γ y la sigue, de modo que las dos manos avanzan en terceras hasta arriba y vuelven. Después, que dirija la derecha."],
        ["Dos manos en sextas", "Lo mismo, con las manos en sextas paralelas: la segunda mano empieza cuando la primera llega a E."],
        ["Cantar un canon, mostrar el comes", "Cante el dux de un canon y muestre el comes en su mano izquierda o derecha."],
        ["Improvisar un canon con las manos", "Improvise un canon en silencio: muestre el dux con una mano y el comes con la otra."]
      ]
    }
  };
  var HEAD = { en: 'Exercises', de: 'Übungen', fr: 'Exercices', cs: 'Cvičení', es: 'Ejercicios' };
  window.GYM_EX = EX;
  window.GYM_EX_HEAD = HEAD;

  /* in a room: the room's list, after the header (or as a button in Cantare's bar) */
  var me = document.currentScript, room = me && me.getAttribute('data-room');
  if (!room || !EX[room]) return;
  function lang() { var l = (document.documentElement.lang || 'en').slice(0, 2); return EX[room][l] ? l : 'en'; }
  var st = document.createElement('style');
  st.textContent = '.gym-ex{border:1px solid var(--line,#ccc);border-radius:12px;background:var(--card,transparent);margin:0 0 1.2rem;padding:.2rem 1rem}' +
    '.gym-ex summary{cursor:pointer;font-weight:600;padding:.6rem 0}.gym-ex ol{margin:.2rem 0 .9rem;padding-left:1.6rem;line-height:1.45}' +
    '.gym-ex li{margin:.45rem 0}.gym-ex li b{display:block}.gym-ex li span{opacity:.85}' +
    '.gym-ex.gym-pop{position:fixed;z-index:60;top:56px;right:12px;width:min(30rem,calc(100vw - 24px));max-height:calc(100vh - 80px);overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.25);background:var(--surface,var(--card,#fff))}';
  document.head.appendChild(st);
  var box = document.createElement('details'); box.className = 'gym-ex'; box.setAttribute('data-no-lang', '');
  var bar = document.querySelector('header.bar');
  if (bar) {
    /* Cantare: a button in the bar opens the list over the page */
    box.className += ' gym-pop'; box.open = true; box.hidden = true;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'practice-b'; b.setAttribute('aria-expanded', 'false');
    var before = bar.querySelector('.practice-b') || (document.getElementById('lang') && document.getElementById('lang').closest('label'));
    bar.insertBefore(b, before || null);
    b.addEventListener('click', function () { box.hidden = !box.hidden; b.setAttribute('aria-expanded', String(!box.hidden)); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { box.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
    document.body.appendChild(box);
    box.btn = b;
  } else {
    var h = document.querySelector('header'); if (!h) return;
    h.parentNode.insertBefore(box, h.nextSibling);
  }
  function draw() {
    var l = lang(), open = box.open;
    box.textContent = '';
    var s = document.createElement('summary'); s.textContent = HEAD[l]; box.appendChild(s);
    var ol = document.createElement('ol');
    EX[room][l].forEach(function (x) {
      var li = document.createElement('li'), t = document.createElement('b'), d = document.createElement('span');
      t.textContent = x[0]; d.textContent = x[1]; li.appendChild(t); li.appendChild(d); ol.appendChild(li);
    });
    box.appendChild(ol);
    if (room === 'librum' && window.GYM_CH_DRAW) window.GYM_CH_DRAW(box, l);
    box.open = open;
    if (box.btn) box.btn.textContent = HEAD[l];
  }
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  draw();
})();
