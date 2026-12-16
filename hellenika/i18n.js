/* Hellenika · interface text in five languages: [en, de, fr, cs, es]. */
(function (root) {
  'use strict';
  var IDX = { en: 0, de: 1, fr: 2, cs: 3, es: 4 };
  var S = {
    app: ['Hellenika — learn Ancient Greek from the sources', 'Hellenika — Altgriechisch aus den Quellen lernen', 'Hellenika — apprendre le grec ancien aux sources', 'Hellenika — starořečtina ze zdrojů', 'Hellenika — aprender griego antiguo desde las fuentes'],
    tagline: ['The alphabet, about 4,900 words, grammar, and real Greek texts in which every word can be clicked and analysed.', 'Das Alphabet, rund 4900 Wörter, Grammatik und echte griechische Texte, in denen jedes Wort angeklickt und analysiert werden kann.', 'L’alphabet, environ 4900 mots, la grammaire et de vrais textes grecs dont chaque mot peut être cliqué et analysé.', 'Abeceda, asi 4900 slov, mluvnice a skutečné řecké texty, v nichž lze každé slovo kliknout a rozebrat.', 'El alfabeto, unas 4900 palabras, la gramática y textos griegos reales en los que cada palabra se puede pulsar y analizar.'],
    tab_today: ['Today', 'Heute', 'Aujourd’hui', 'Dnes', 'Hoy'],
    tab_course: ['Course', 'Kurs', 'Cours', 'Kurz', 'Curso'],
    tab_words: ['Words', 'Wörter', 'Mots', 'Slovíčka', 'Palabras'],
    tab_read: ['Reading', 'Lesen', 'Lecture', 'Čtení', 'Lectura'],
    tab_progress: ['Progress', 'Fortschritt', 'Progrès', 'Pokrok', 'Progreso'],
    school: ['Pronunciation', 'Aussprache', 'Prononciation', 'Výslovnost', 'Pronunciación'],
    sch_att: ['Classical Attic (reconstructed)', 'Klassisch-attisch (rekonstruiert)', 'Attique classique (reconstitué)', 'Klasická attická (rekonstruovaná)', 'Ático clásico (reconstruido)'],
    sch_ery: ['Erasmian (school)', 'Erasmisch (Schule)', 'Érasmienne (scolaire)', 'Erasmovská (školní)', 'Erasmiana (escolar)'],
    sch_mod: ['Modern Greek sounds', 'Neugriechische Laute', 'Sons du grec moderne', 'Novořecké hlásky', 'Sonidos del griego moderno'],
    audio_note: ['Audio comes from a Modern Greek voice on your device and therefore always sounds Modern Greek. The classical and Erasmian pronunciations are shown only as IPA. Accents are shown as in the text; in ancient Greek they were pitch accents.', 'Der Ton stammt von einer neugriechischen Stimme Ihres Geräts und klingt daher immer neugriechisch. Die klassische und die erasmische Aussprache werden nur in IPA gezeigt. Akzente stehen wie im Text; im Altgriechischen waren es Tonakzente.', 'Le son provient d’une voix de grec moderne de votre appareil et sonne donc toujours comme du grec moderne. Les prononciations classique et érasmienne ne sont données qu’en API. Les accents sont ceux du texte ; en grec ancien c’étaient des accents de hauteur.', 'Zvuk pochází z novořeckého hlasu vašeho zařízení, a proto vždy zní novořecky. Klasická a erasmovská výslovnost jsou uvedeny jen v IPA. Akcenty jsou jako v textu; ve staré řečtině šlo o melodický akcent.', 'El audio procede de una voz de griego moderno de su dispositivo y por tanto suena siempre a griego moderno. Las pronunciaciones clásica y erasmiana solo se muestran en AFI. Los acentos son los del texto; en griego antiguo eran acentos melódicos.'],
    voice: ['Voice', 'Stimme', 'Voix', 'Hlas', 'Voz'],
    voice_auto: ['Automatic', 'Automatisch', 'Automatique', 'Automaticky', 'Automática'],
    novoice: ['No Greek voice was found on this device; the IPA is still shown.', 'Auf diesem Gerät wurde keine griechische Stimme gefunden; die IPA wird trotzdem angezeigt.', 'Aucune voix grecque n’a été trouvée sur cet appareil ; l’API reste affichée.', 'V tomto zařízení nebyl nalezen řecký hlas; IPA se zobrazuje i tak.', 'No se encontró ninguna voz griega en este dispositivo; la AFI se muestra igualmente.'],
    listen: ['Listen', 'Hören', 'Écouter', 'Poslech', 'Escuchar'],
    level: ['Level', 'Stufe', 'Niveau', 'Úroveň', 'Nivel'],
    level_note: ['Calculated from what you have done: lessons completed, words known, texts read. The stages A1–C2 are only an approximate guide, not an official rating.', 'Berechnet aus dem, was Sie getan haben: abgeschlossene Lektionen, bekannte Wörter, gelesene Texte. Die Stufen A1–C2 sind nur eine ungefähre Orientierung, keine offizielle Einstufung.', 'Calculé d’après ce que vous avez fait : leçons terminées, mots connus, textes lus. Les paliers A1–C2 ne sont qu’une indication approximative, pas une évaluation officielle.', 'Vypočteno z toho, co jste udělali: dokončené lekce, známá slova, přečtené texty. Stupně A1–C2 jsou jen přibližné vodítko, ne oficiální hodnocení.', 'Calculado a partir de lo que ha hecho: lecciones completadas, palabras conocidas, textos leídos. Los niveles A1–C2 son solo una guía aproximada, no una calificación oficial.'],
    activity: ['Answers per day', 'Antworten pro Tag', 'Réponses par jour', 'Odpovědi za den', 'Respuestas por día'],
    lessons_done: ['Lessons completed', 'Abgeschlossene Lektionen', 'Leçons terminées', 'Dokončené lekce', 'Lecciones completadas'],
    words_known: ['Words known', 'Bekannte Wörter', 'Mots connus', 'Známá slova', 'Palabras conocidas'],
    texts_read: ['Texts read', 'Gelesene Texte', 'Textes lus', 'Přečtené texty', 'Textos leídos'],
    due_reviews: ['Words to review', 'Zu wiederholende Wörter', 'Mots à réviser', 'Slovíčka k opakování', 'Palabras por repasar'],
    new_words: ['New words today', 'Neue Wörter heute', 'Nouveaux mots du jour', 'Nová slovíčka dnes', 'Palabras nuevas hoy'],
    start: ['Start', 'Start', 'Commencer', 'Začít', 'Empezar'],
    today_reading: ['Reading for your level', 'Lesung für Ihre Stufe', 'Lecture pour votre niveau', 'Čtení pro vaši úroveň', 'Lectura para su nivel'],
    next_lesson: ['Next lesson', 'Nächste Lektion', 'Prochaine leçon', 'Další lekce', 'Próxima lección'],
    all_lessons_done: ['All lessons are completed.', 'Alle Lektionen sind abgeschlossen.', 'Toutes les leçons sont terminées.', 'Všechny lekce jsou dokončeny.', 'Todas las lecciones están completadas.'],
    nothing_due: ['Nothing is due. Learn some new words or read a text.', 'Nichts fällig. Lernen Sie neue Wörter oder lesen Sie einen Text.', 'Rien à réviser. Apprenez de nouveaux mots ou lisez un texte.', 'Nic k opakování. Naučte se nová slovíčka nebo si přečtěte text.', 'Nada pendiente. Aprenda palabras nuevas o lea un texto.'],
    part_alpha: ['The alphabet and pronunciation', 'Alphabet und Aussprache', 'L’alphabet et la prononciation', 'Abeceda a výslovnost', 'El alfabeto y la pronunciación'],
    part_gram: ['First grammar', 'Erste Grammatik', 'Premiers éléments de grammaire', 'První mluvnice', 'Primera gramática'],
    course_note: ['The alphabet course comes first. Grammar lessons are short; more will follow.', 'Der Alphabetkurs kommt zuerst. Die Grammatiklektionen sind kurz; weitere folgen.', 'Le cours d’alphabet vient en premier. Les leçons de grammaire sont courtes ; d’autres suivront.', 'Nejdřív je kurz abecedy. Mluvnické lekce jsou krátké; další budou následovat.', 'Primero va el curso del alfabeto. Las lecciones de gramática son breves; seguirán más.'],
    lesson: ['Lesson', 'Lektion', 'Leçon', 'Lekce', 'Lección'],
    mark_done: ['Mark lesson as completed', 'Lektion als abgeschlossen markieren', 'Marquer la leçon comme terminée', 'Označit lekci jako dokončenou', 'Marcar la lección como completada'],
    done: ['completed', 'abgeschlossen', 'terminée', 'dokončeno', 'completada'],
    practice: ['Practice', 'Übung', 'Exercices', 'Cvičení', 'Práctica'],
    q_name: ['Which letter name is this?', 'Wie heißt dieser Buchstabe?', 'Quel est le nom de cette lettre ?', 'Jak se toto písmeno jmenuje?', '¿Cómo se llama esta letra?'],
    q_letter: ['Which letter is called:', 'Welcher Buchstabe heißt:', 'Quelle lettre s’appelle :', 'Které písmeno se jmenuje:', '¿Qué letra se llama:'],
    q_translit: ['Choose the transliteration:', 'Wählen Sie die Transliteration:', 'Choisissez la translittération :', 'Vyberte transliteraci:', 'Elija la transliteración:'],
    q_analyse: ['Which form is this?', 'Welche Form ist das?', 'Quelle est cette forme ?', 'Jaký je to tvar?', '¿Qué forma es esta?'],
    correct: ['Correct.', 'Richtig.', 'Correct.', 'Správně.', 'Correcto.'],
    wrong: ['Not quite. The answer is:', 'Nicht ganz. Die Antwort lautet:', 'Pas tout à fait. La réponse est :', 'Ne tak docela. Odpověď je:', 'No exactamente. La respuesta es:'],
    next: ['Next', 'Weiter', 'Suivant', 'Další', 'Siguiente'],
    again_btn: ['Another round', 'Noch eine Runde', 'Encore une série', 'Další kolo', 'Otra ronda'],
    score: ['Score', 'Ergebnis', 'Score', 'Skóre', 'Puntuación'],
    col_letter: ['Letter', 'Buchstabe', 'Lettre', 'Písmeno', 'Letra'],
    col_name: ['Name', 'Name', 'Nom', 'Jméno', 'Nombre'],
    col_translit: ['Latin', 'Latein', 'Latin', 'Latinka', 'Latín'],
    col_word: ['Word', 'Wort', 'Mot', 'Slovo', 'Palabra'],
    col_gloss: ['Meaning', 'Bedeutung', 'Sens', 'Význam', 'Significado'],
    play: ['Play', 'Abspielen', 'Lire', 'Přehrát', 'Reproducir'],
    // words
    deck_core: ['Core (first 1,000)', 'Kern (die ersten 1000)', 'Noyau (les 1000 premiers)', 'Jádro (prvních 1000)', 'Núcleo (las primeras 1000)'],
    deck_mid: ['Frequent (first 2,500)', 'Häufig (die ersten 2500)', 'Fréquents (les 2500 premiers)', 'Časté (prvních 2500)', 'Frecuentes (las primeras 2500)'],
    deck_all: ['All (about 4,900)', 'Alle (ca. 4900)', 'Tous (env. 4900)', 'Všechna (asi 4900)', 'Todas (unas 4900)'],
    deck: ['Word list', 'Wortliste', 'Liste de mots', 'Seznam slov', 'Lista de palabras'],
    per_day: ['New words per day', 'Neue Wörter pro Tag', 'Nouveaux mots par jour', 'Nová slovíčka denně', 'Palabras nuevas al día'],
    reveal: ['Show meaning', 'Bedeutung zeigen', 'Montrer le sens', 'Ukázat význam', 'Mostrar significado'],
    grade_again: ['Again', 'Nochmal', 'Encore', 'Znovu', 'Otra vez'],
    grade_good: ['Good', 'Gut', 'Bien', 'Dobře', 'Bien'],
    grade_easy: ['Easy', 'Leicht', 'Facile', 'Snadné', 'Fácil'],
    session_done: ['Session finished.', 'Durchgang beendet.', 'Série terminée.', 'Kolo dokončeno.', 'Sesión terminada.'],
    study_new: ['Learn new words', 'Neue Wörter lernen', 'Apprendre de nouveaux mots', 'Učit se nová slovíčka', 'Aprender palabras nuevas'],
    study_due: ['Review', 'Wiederholen', 'Réviser', 'Opakovat', 'Repasar'],
    browse: ['Word list', 'Wortliste', 'Liste des mots', 'Seznam slov', 'Lista de palabras'],
    search: ['Search (Greek or English)', 'Suchen (Griechisch oder Englisch)', 'Chercher (grec ou anglais)', 'Hledat (řecky nebo anglicky)', 'Buscar (griego o inglés)'],
    all_pos: ['All parts of speech', 'Alle Wortarten', 'Toutes les classes', 'Všechny slovní druhy', 'Todas las clases'],
    shown: ['shown', 'angezeigt', 'affichés', 'zobrazeno', 'mostrados'],
    more: ['Show more', 'Mehr anzeigen', 'Afficher plus', 'Zobrazit více', 'Mostrar más'],
    forms_attested: ['Attested forms', 'Belegte Formen', 'Formes attestées', 'Doložené tvary', 'Formas atestiguadas'],
    unverified: ['gloss not cross-checked against LSJ', 'Bedeutung nicht mit dem LSJ abgeglichen', 'sens non recoupé avec le LSJ', 'význam nebyl ověřen podle LSJ', 'significado no cotejado con el LSJ'],
    words_note: ['English glosses only. Lemma, part of speech and attested forms come from the Perseus treebank; the glosses were written for this app and checked automatically against LSJ (a few are marked as not cross-checked). Rank = frequency in the treebank (about 550,000 words, Homer counted at half weight).', 'Nur englische Bedeutungen. Lemma, Wortart und belegte Formen stammen aus der Perseus-Baumbank; die Bedeutungen wurden für diese App geschrieben und automatisch mit dem LSJ abgeglichen (einige sind als nicht abgeglichen gekennzeichnet). Rang = Häufigkeit in der Baumbank (rund 550 000 Wörter, Homer mit halbem Gewicht).', 'Gloses en anglais uniquement. Lemme, classe et formes attestées viennent du treebank de Perseus ; les gloses ont été rédigées pour cette appli et recoupées automatiquement avec le LSJ (quelques-unes sont marquées comme non recoupées). Rang = fréquence dans le treebank (environ 550 000 mots, Homère compté à demi-poids).', 'Pouze anglické významy. Lemma, slovní druh a doložené tvary pocházejí z treebanku Perseus; významy byly napsány pro tuto aplikaci a automaticky porovnány s LSJ (některé jsou označeny jako neověřené). Pořadí = četnost v treebanku (asi 550 000 slov, Homér s poloviční vahou).', 'Solo glosas en inglés. Lema, clase y formas atestiguadas proceden del treebank de Perseus; las glosas se escribieron para esta aplicación y se cotejaron automáticamente con el LSJ (algunas se marcan como no cotejadas). Rango = frecuencia en el treebank (unas 550 000 palabras, Homero con medio peso).'],
    // reader
    reading_intro: ['Choose a text. Every word can be clicked: you get the lemma, meaning, a full grammatical analysis and its place in the sentence. The texts are from the Perseus Ancient Greek Dependency Treebank, whose annotation was made by hand.', 'Wählen Sie einen Text. Jedes Wort ist anklickbar: Sie erhalten Lemma, Bedeutung, vollständige grammatische Analyse und die Stellung im Satz. Die Texte stammen aus der Perseus-Baumbank des Altgriechischen; ihre Annotation wurde von Hand erstellt.', 'Choisissez un texte. Chaque mot est cliquable : vous obtenez le lemme, le sens, une analyse grammaticale complète et sa place dans la phrase. Les textes viennent du treebank du grec ancien de Perseus, annoté à la main.', 'Vyberte text. Každé slovo lze kliknout: dostanete heslo, význam, úplný mluvnický rozbor a místo ve větě. Texty pocházejí z treebanku starořečtiny Perseus, jehož anotace vznikla ručně.', 'Elija un texto. Cada palabra se puede pulsar: obtendrá el lema, el significado, un análisis gramatical completo y su lugar en la oración. Los textos proceden del treebank del griego antiguo de Perseus, anotado a mano.'],
    back: ['Back', 'Zurück', 'Retour', 'Zpět', 'Atrás'],
    click_word: ['Click a word to analyse it.', 'Klicken Sie auf ein Wort, um es zu analysieren.', 'Cliquez sur un mot pour l’analyser.', 'Kliknutím na slovo ho rozeberete.', 'Pulse una palabra para analizarla.'],
    lemma: ['Dictionary form', 'Lexikonform', 'Forme du dictionnaire', 'Slovníkový tvar', 'Forma de diccionario'],
    meaning: ['Meaning', 'Bedeutung', 'Sens', 'Význam', 'Significado'],
    analysis: ['Grammatical analysis', 'Grammatische Analyse', 'Analyse grammaticale', 'Mluvnický rozbor', 'Análisis gramatical'],
    syntax: ['In the sentence', 'Im Satz', 'Dans la phrase', 'Ve větě', 'En la oración'],
    depends_on: ['depends on', 'hängt ab von', 'dépend de', 'závisí na', 'depende de'],
    root: ['(root of the sentence)', '(Wurzel des Satzes)', '(racine de la phrase)', '(kořen věty)', '(raíz de la oración)'],
    pron: ['Pronunciation', 'Aussprache', 'Prononciation', 'Výslovnost', 'Pronunciación'],
    no_gloss: ['Not in the 4,900-word list. Look it up in LSJ:', 'Nicht in der 4900-Wörter-Liste. Im LSJ nachschlagen:', 'Absent de la liste de 4900 mots. À chercher dans le LSJ :', 'Není v seznamu 4900 slov. Vyhledejte v LSJ:', 'No está en la lista de 4900 palabras. Búsquelo en el LSJ:'],
    proper_name: ['proper name', 'Eigenname', 'nom propre', 'vlastní jméno', 'nombre propio'],
    mark_read: ['Mark text as read', 'Text als gelesen markieren', 'Marquer le texte comme lu', 'Označit text jako přečtený', 'Marcar el texto como leído'],
    read_done: ['read', 'gelesen', 'lu', 'přečteno', 'leído'],
    words_n: ['words', 'Wörter', 'mots', 'slov', 'palabras'],
    covered: ['known to the app', 'der App bekannt', 'connus de l’appli', 'známo aplikaci', 'conocidas por la app'],
    show_ipa: ['Show pronunciation under the text', 'Aussprache unter dem Text zeigen', 'Afficher la prononciation sous le texte', 'Zobrazit výslovnost pod textem', 'Mostrar la pronunciación bajo el texto'],
    source: ['Source', 'Quelle', 'Source', 'Zdroj', 'Fuente'],
    // progress
    settings: ['Settings', 'Einstellungen', 'Réglages', 'Nastavení', 'Ajustes'],
    reset: ['Delete all progress', 'Gesamten Fortschritt löschen', 'Effacer toute la progression', 'Smazat veškerý pokrok', 'Borrar todo el progreso'],
    reset_confirm: ['Delete all progress on this device?', 'Gesamten Fortschritt auf diesem Gerät löschen?', 'Effacer toute la progression sur cet appareil ?', 'Smazat veškerý pokrok v tomto zařízení?', '¿Borrar todo el progreso en este dispositivo?'],
    storage_note: ['Your progress is stored only in this browser on this device.', 'Ihr Fortschritt wird nur in diesem Browser auf diesem Gerät gespeichert.', 'Votre progression est enregistrée uniquement dans ce navigateur, sur cet appareil.', 'Váš pokrok se ukládá pouze v tomto prohlížeči v tomto zařízení.', 'Su progreso se guarda solo en este navegador de este dispositivo.'],
    credits: ['Sources and credits', 'Quellen und Nachweise', 'Sources et crédits', 'Zdroje a poděkování', 'Fuentes y créditos'],
    credits_body: ['Texts, lemmas, morphology and syntax: Ancient Greek Dependency Treebank 2.1, Perseus Digital Library / Tufts University and Leipzig (CC BY-SA 3.0). Glosses checked against: Liddell–Scott–Jones, <i>A Greek–English Lexicon</i> (Perseus edition, Unicode conversion by G. Celano, CC BY-NC-SA). Reconstructed pronunciation: W. S. Allen, <i>Vox Graeca</i>. Grammar lessons follow Smyth, Goodwin and Mastronarde.', 'Texte, Lemmata, Morphologie und Syntax: Ancient Greek Dependency Treebank 2.1, Perseus Digital Library / Tufts University und Leipzig (CC BY-SA 3.0). Bedeutungen abgeglichen mit: Liddell–Scott–Jones, <i>A Greek–English Lexicon</i> (Perseus-Ausgabe, Unicode-Konvertierung von G. Celano, CC BY-NC-SA). Rekonstruierte Aussprache: W. S. Allen, <i>Vox Graeca</i>. Die Grammatiklektionen folgen Smyth, Goodwin und Mastronarde.', 'Textes, lemmes, morphologie et syntaxe : Ancient Greek Dependency Treebank 2.1, Perseus Digital Library / Tufts University et Leipzig (CC BY-SA 3.0). Gloses recoupées avec : Liddell–Scott–Jones, <i>A Greek–English Lexicon</i> (édition Perseus, conversion Unicode de G. Celano, CC BY-NC-SA). Prononciation reconstituée : W. S. Allen, <i>Vox Graeca</i>. Les leçons de grammaire suivent Smyth, Goodwin et Mastronarde.', 'Texty, hesla, morfologie a syntax: Ancient Greek Dependency Treebank 2.1, Perseus Digital Library / Tufts University a Lipsko (CC BY-SA 3.0). Významy porovnány s: Liddell–Scott–Jones, <i>A Greek–English Lexicon</i> (vydání Perseus, převod do Unicode G. Celano, CC BY-NC-SA). Rekonstruovaná výslovnost: W. S. Allen, <i>Vox Graeca</i>. Mluvnické lekce vycházejí ze Smythe, Goodwina a Mastronardea.', 'Textos, lemas, morfología y sintaxis: Ancient Greek Dependency Treebank 2.1, Perseus Digital Library / Tufts University y Leipzig (CC BY-SA 3.0). Glosas cotejadas con: Liddell–Scott–Jones, <i>A Greek–English Lexicon</i> (edición Perseus, conversión a Unicode de G. Celano, CC BY-NC-SA). Pronunciación reconstruida: W. S. Allen, <i>Vox Graeca</i>. Las lecciones de gramática siguen a Smyth, Goodwin y Mastronarde.'],
    pos_n: ['noun', 'Substantiv', 'nom', 'podstatné jméno', 'sustantivo'],
    pos_v: ['verb', 'Verb', 'verbe', 'sloveso', 'verbo'],
    pos_a: ['adjective', 'Adjektiv', 'adjectif', 'přídavné jméno', 'adjetivo'],
    pos_d: ['adverb', 'Adverb', 'adverbe', 'příslovce', 'adverbio'],
    pos_l: ['article', 'Artikel', 'article', 'člen', 'artículo'],
    pos_p: ['pronoun', 'Pronomen', 'pronom', 'zájmeno', 'pronombre'],
    pos_c: ['conjunction', 'Konjunktion', 'conjonction', 'spojka', 'conjunción'],
    pos_r: ['preposition', 'Präposition', 'préposition', 'předložka', 'preposición'],
    pos_g: ['particle', 'Partikel', 'particule', 'částice', 'partícula'],
    pos_m: ['numeral', 'Numerale', 'numéral', 'číslovka', 'numeral'],
    pos_i: ['interjection', 'Interjektion', 'interjection', 'citoslovce', 'interjección'],
    pos_x: ['other', 'sonstiges', 'autre', 'jiné', 'otro'],
    pos_e: ['exclamation', 'Ausruf', 'exclamation', 'zvolání', 'exclamación'],
    pos_u: ['punctuation', 'Satzzeichen', 'ponctuation', 'interpunkce', 'puntuación'],
    pos_t: ['participle', 'Partizip', 'participe', 'příčestí', 'participio']
  };
  // morphology terms keyed by the 9-position tag of the treebank
  var M = {
    person: { '1': ['1st person', '1. Person', '1re personne', '1. osoba', '1.ª persona'], '2': ['2nd person', '2. Person', '2e personne', '2. osoba', '2.ª persona'], '3': ['3rd person', '3. Person', '3e personne', '3. osoba', '3.ª persona'] },
    number: { s: ['singular', 'Singular', 'singulier', 'jednotné číslo', 'singular'], p: ['plural', 'Plural', 'pluriel', 'množné číslo', 'plural'], d: ['dual', 'Dual', 'duel', 'dvojné číslo', 'dual'] },
    tense: { p: ['present', 'Präsens', 'présent', 'přítomný čas', 'presente'], i: ['imperfect', 'Imperfekt', 'imparfait', 'imperfektum', 'imperfecto'], r: ['perfect', 'Perfekt', 'parfait', 'perfektum', 'perfecto'], l: ['pluperfect', 'Plusquamperfekt', 'plus-que-parfait', 'plusquamperfektum', 'pluscuamperfecto'], t: ['future perfect', 'Futur II', 'futur antérieur', 'předbudoucí čas', 'futuro perfecto'], f: ['future', 'Futur', 'futur', 'futurum', 'futuro'], a: ['aorist', 'Aorist', 'aoriste', 'aorist', 'aoristo'] },
    mood: { i: ['indicative', 'Indikativ', 'indicatif', 'oznamovací způsob', 'indicativo'], s: ['subjunctive', 'Konjunktiv', 'subjonctif', 'konjunktiv', 'subjuntivo'], o: ['optative', 'Optativ', 'optatif', 'optativ', 'optativo'], n: ['infinitive', 'Infinitiv', 'infinitif', 'infinitiv', 'infinitivo'], m: ['imperative', 'Imperativ', 'impératif', 'rozkazovací způsob', 'imperativo'], p: ['participle', 'Partizip', 'participe', 'příčestí', 'participio'], d: ['gerund', 'Gerundium', 'gérondif', 'gerundium', 'gerundio'], g: ['gerundive', 'Gerundivum', 'gérondif (adj.)', 'gerundivum', 'gerundivo'] },
    voice: { a: ['active', 'Aktiv', 'actif', 'činný rod', 'activa'], p: ['passive', 'Passiv', 'passif', 'trpný rod', 'pasiva'], m: ['middle', 'Medium', 'moyen', 'médium', 'media'], e: ['middle/passive', 'Medium/Passiv', 'moyen/passif', 'médium/pasivum', 'media/pasiva'] },
    gender: { m: ['masculine', 'Maskulinum', 'masculin', 'mužský rod', 'masculino'], f: ['feminine', 'Femininum', 'féminin', 'ženský rod', 'femenino'], n: ['neuter', 'Neutrum', 'neutre', 'střední rod', 'neutro'] },
    cas: { n: ['nominative', 'Nominativ', 'nominatif', 'nominativ', 'nominativo'], g: ['genitive', 'Genitiv', 'génitif', 'genitiv', 'genitivo'], d: ['dative', 'Dativ', 'datif', 'dativ', 'dativo'], a: ['accusative', 'Akkusativ', 'accusatif', 'akuzativ', 'acusativo'], v: ['vocative', 'Vokativ', 'vocatif', 'vokativ', 'vocativo'], l: ['locative', 'Lokativ', 'locatif', 'lokativ', 'locativo'] },
    degree: { c: ['comparative', 'Komparativ', 'comparatif', 'komparativ', 'comparativo'], s: ['superlative', 'Superlativ', 'superlatif', 'superlativ', 'superlativo'] }
  };
  var REL = {
    PRED: ['predicate', 'Prädikat', 'prédicat', 'přísudek', 'predicado'], SBJ: ['subject', 'Subjekt', 'sujet', 'podmět', 'sujeto'], OBJ: ['object', 'Objekt', 'objet', 'předmět', 'objeto'],
    ATR: ['attribute', 'Attribut', 'épithète / complément du nom', 'přívlastek', 'atributo'], ADV: ['adverbial', 'Adverbiale', 'complément circonstanciel', 'příslovečné určení', 'complemento circunstancial'],
    ATV: ['complement (circumstantial participle)', 'Prädikativ (Partizip)', 'attribut (participe circonstanciel)', 'doplněk (příčestí)', 'complemento predicativo (participio)'], AtvV: ['complement (circumstantial participle)', 'Prädikativ (Partizip)', 'attribut (participe circonstanciel)', 'doplněk (příčestí)', 'complemento predicativo (participio)'],
    PNOM: ['predicate noun/adjective', 'Prädikatsnomen', 'attribut du sujet', 'jmenná část přísudku', 'atributo / predicado nominal'], OCOMP: ['object complement', 'Objektsprädikativ', 'complément d’objet attribut', 'doplněk předmětu', 'complemento del objeto'],
    COORD: ['coordination (and, but, or)', 'Koordination (und, aber, oder)', 'coordination (et, mais, ou)', 'souřadění (a, ale, nebo)', 'coordinación (y, pero, o)'], APOS: ['apposition', 'Apposition', 'apposition', 'apozice', 'aposición'],
    AuxP: ['preposition', 'Präposition', 'préposition', 'předložka', 'preposición'], AuxC: ['subordinating conjunction', 'unterordnende Konjunktion', 'conjonction de subordination', 'podřadicí spojka', 'conjunción subordinante'],
    AuxR: ['reflexive/passive marker', 'Reflexiv-/Passivpartikel', 'marqueur réfléchi/passif', 'zvratná/pasivní částice', 'marca reflexiva/pasiva'], AuxV: ['auxiliary verb', 'Hilfsverb', 'verbe auxiliaire', 'pomocné sloveso', 'verbo auxiliar'],
    AuxX: ['comma', 'Komma', 'virgule', 'čárka', 'coma'], AuxG: ['bracketing punctuation', 'Klammer', 'ponctuation parenthétique', 'závorka', 'signo envolvente'], AuxY: ['adverbial particle', 'adverbiale Partikel', 'particule adverbiale', 'příslovečná částice', 'partícula adverbial'],
    AuxZ: ['emphasising particle', 'Hervorhebungspartikel', 'particule d’insistance', 'zdůrazňující částice', 'partícula enfática'], AuxK: ['sentence-final punctuation', 'Satzschlusszeichen', 'ponctuation finale', 'koncová interpunkce', 'puntuación final'], ExD: ['elliptical (the head is missing)', 'Ellipse (Bezugswort fehlt)', 'ellipse (le terme recteur manque)', 'elipsa (chybí řídící slovo)', 'elipsis (falta el término regente)']
  };
  var lang = 'en';
  function getLang() { return lang; }
  function setLang(l) { lang = IDX[l] !== undefined ? l : 'en'; }
  function t(k) { var a = S[k]; return a ? (a[IDX[lang]] || a[0]) : k; }
  function tm(group, code) { var a = M[group] && M[group][code]; return a ? (a[IDX[lang]] || a[0]) : code; }
  function tr(rel) {
    var base = rel.replace(/(_CO|_AP)+$/, ''), a = REL[base]; if (!a) return rel;
    var s = a[IDX[lang]] || a[0], suf = [];
    if (/_CO/.test(rel)) suf.push(['in coordination', 'in Koordination', 'en coordination', 've větném souřadění', 'en coordinación'][IDX[lang]]);
    if (/_AP/.test(rel)) suf.push(['in apposition', 'in Apposition', 'en apposition', 'v apozici', 'en aposición'][IDX[lang]]);
    return s + (suf.length ? ' (' + suf.join(', ') + ')' : '');
  }
  root.HI = { S: S, t: t, tm: tm, tr: tr, setLang: setLang, getLang: getLang, IDX: IDX };
})(window);
