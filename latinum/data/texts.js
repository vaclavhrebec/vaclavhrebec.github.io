/* Fontes · the readings. Every Latin line was compared word for word with the edition named in `ed` (Latin Library, TML) on 15 Dec 2026;
   spelling follows that edition (u/v and i/j normalised). English translations are by the editor of this site.
   Format: lines = [Latin, English, optional reference]. gr = gradus 1-8, track = cla (classical) | scr (Vulgate and liturgy) | med (medieval) | hum (humanist and neo-Latin) | mus (music treatises). */
window.FONTES_TEXTS = [
{ id: 'sent1', gr: 1, track: 'cla', author: 'Various', work: 'Sententiae I', title: 'Sententiae I',
  ed: 'Latin Library (lines as cited); attributions as given in standard reference works',
  lines: [
    ['Dimidium facti, qui coepit, habet: sapere aude, incipe.', 'He who has begun has half the deed done: dare to be wise, begin!', 'Horace, Epistles 1.2.40'],
    ['Omnia vincit Amor.', 'Love conquers all.', 'Virgil, Eclogues 10.69'],
    ['Audentes fortuna iuvat.', 'Fortune helps the bold.', 'Virgil, Aeneid 10.284 (some editions: audentis)'],
    ['Amicus certus in re incerta cernitur.', 'A sure friend is recognised in an unsure matter.', 'Ennius, quoted by Cicero, De amicitia 64'],
    ['Dulce et decorum est pro patria mori.', 'It is sweet and fitting to die for one’s country.', 'Horace, Odes 3.2.13'],
    ['Panem et circenses.', 'Bread and circuses.', 'Juvenal, Satire 10.81'],
    ['Orandum est ut sit mens sana in corpore sano.', 'One should pray for a sound mind in a sound body.', 'Juvenal, Satire 10.356'],
    ['Ecce homo!', 'Behold the man!', 'Vulgate, John 19:5'],
    ['Initium sapientiae timor Domini.', 'The fear of the Lord is the beginning of wisdom.', 'Vulgate, Psalm 110:10'],
    ['Vanitas vanitatum, dixit Ecclesiastes, vanitas vanitatum, omnia vanitas.', 'Vanity of vanities, said the Preacher, vanity of vanities, all is vanity.', 'Vulgate, Ecclesiastes 1:2'],
    ['Ego cogito, ergo sum.', 'I think, therefore I am.', 'Descartes, Principia philosophiae 1.7']
  ] },
{ id: 'sent2', gr: 2, track: 'cla', author: 'Various', work: 'Sententiae II', title: 'Sententiae II',
  ed: 'Latin Library (Plautus, Aeneid)',
  lines: [
    ['Lupus est homo homini, non homo, quom qualis sit non novit.', 'Man is a wolf to man, not a man, when he does not know what sort of man the other is.', 'Plautus, Asinaria 495'],
    ['Quidquid id est, timeo Danaos et dona ferentis.', 'Whatever it is, I fear the Greeks, even bearing gifts.', 'Virgil, Aeneid 2.49'],
    ['Homo sum: humani nihil a me alienum puto.', 'I am a man: I consider nothing human foreign to me.', 'Terence, Heauton timorumenos 77']
  ] },
{ id: 'cat85', gr: 2, track: 'cla', author: 'Catullus', work: 'Carmina 85', title: 'Odi et amo',
  url: 'https://www.thelatinlibrary.com/catullus.shtml', ed: 'The Latin Library',
  lines: [
    ['Odi et amo.', 'I hate and I love.'],
    ['Quare id faciam, fortasse requiris.', 'Why I do it, perhaps you ask.'],
    ['Nescio, sed fieri sentio et excrucior.', 'I do not know, but I feel it happening and I am tortured.']
  ] },
{ id: 'mart132', gr: 2, track: 'cla', author: 'Martial', work: 'Epigrammata 1.32', title: 'Non amo te, Sabidi',
  url: 'https://www.thelatinlibrary.com/martial/mart1.shtml', ed: 'The Latin Library',
  lines: [
    ['Non amo te, Sabidi, nec possum dicere quare:', 'I do not love you, Sabidius, nor can I say why:'],
    ['hoc tantum possum dicere, non amo te.', 'this much I can say, I do not love you.']
  ] },
{ id: 'caes11', gr: 3, track: 'cla', author: 'Caesar', work: 'De bello Gallico 1.1.1', title: 'Gallia est omnis divisa',
  url: 'https://www.thelatinlibrary.com/caesar/gall1.shtml', ed: 'The Latin Library; checked against Dickinson College Commentaries',
  lines: [
    ['Gallia est omnis divisa in partes tres, quarum unam incolunt Belgae, aliam Aquitani, tertiam qui ipsorum lingua Celtae, nostra Galli appellantur.', 'Gaul as a whole is divided into three parts, of which the Belgae inhabit one, the Aquitani another, and the third those who in their own language are called Celts, in ours Gauls.'],
    ['Hi omnes lingua, institutis, legibus inter se differunt.', 'All these differ from one another in language, customs and laws.']
  ] },
{ id: 'gen1', gr: 3, track: 'scr', author: 'Vulgate', work: 'Genesis 1:1–5', title: 'In principio creavit Deus',
  url: 'https://www.thelatinlibrary.com/bible/genesis.shtml', ed: 'The Latin Library (Biblia Sacra Vulgata)',
  lines: [
    ['In principio creavit Deus caelum et terram.', 'In the beginning God created heaven and earth.'],
    ['Terra autem erat inanis et vacua, et tenebrae erant super faciem abyssi: et spiritus Dei ferebatur super aquas.', 'The earth was empty and void, and darkness was upon the face of the deep, and the spirit of God was borne over the waters.'],
    ['Dixitque Deus: Fiat lux.', 'And God said: Let there be light.'],
    ['Et facta est lux.', 'And light was made.'],
    ['Et vidit Deus lucem quod esset bona: et divisit lucem a tenebris.', 'And God saw that the light was good, and he divided the light from the darkness.'],
    ['Appellavitque lucem Diem, et tenebras Noctem: factumque est vespere et mane, dies unus.', 'And he called the light Day, and the darkness Night; and there was evening and morning, one day.']
  ] },
{ id: 'john1', gr: 3, track: 'scr', author: 'Vulgate', work: 'John 1:1–5', title: 'In principio erat Verbum',
  url: 'https://www.thelatinlibrary.com/bible/john.shtml', ed: 'The Latin Library (Biblia Sacra Vulgata; the edition prints conprehenderunt)',
  lines: [
    ['In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum.', 'In the beginning was the Word, and the Word was with God, and the Word was God.'],
    ['Hoc erat in principio apud Deum.', 'This was in the beginning with God.'],
    ['Omnia per ipsum facta sunt: et sine ipso factum est nihil, quod factum est:', 'All things were made through him, and without him nothing was made that was made:'],
    ['in ipso vita erat, et vita erat lux hominum:', 'in him was life, and the life was the light of men:'],
    ['et lux in tenebris lucet, et tenebrae eam non conprehenderunt.', 'and the light shines in the darkness, and the darkness did not comprehend it.']
  ] },
{ id: 'pater', gr: 3, track: 'scr', author: 'Liturgy', work: 'Pater noster (Matthew 6:9–13; Luke 11:3)', title: 'Pater noster',
  url: 'https://www.thelatinlibrary.com/bible/matthew.shtml', ed: 'Liturgical form: the Vulgate of Matthew 6:9–13 has supersubstantialem for quotidianum (Luke 11:3) and inducas nos for nos inducas',
  lines: [
    ['Pater noster, qui es in caelis, sanctificetur nomen tuum.', 'Our Father, who art in heaven, hallowed be thy name.'],
    ['Adveniat regnum tuum.', 'Thy kingdom come.'],
    ['Fiat voluntas tua, sicut in caelo, et in terra.', 'Thy will be done, as in heaven, so on earth.'],
    ['Panem nostrum quotidianum da nobis hodie, et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris.', 'Give us this day our daily bread, and forgive us our debts, as we also forgive our debtors.'],
    ['Et ne nos inducas in tentationem, sed libera nos a malo.', 'And lead us not into temptation, but deliver us from evil.']
  ] },
{ id: 'phaed11', gr: 4, track: 'cla', author: 'Phaedrus', work: 'Fabulae 1.1', title: 'Lupus et agnus',
  url: 'https://sententiaeantiquae.com/2017/03/06/surprise-wolf-slaughters-lamb-on-slight-pretext/', ed: 'Text as in the Guaglianone and school editions (checked against four editions; they differ in male dixisti / maledixisti)',
  lines: [
    ['Ad rivum eundem lupus et agnus venerant, siti compulsi.', 'A wolf and a lamb had come to the same stream, driven by thirst.'],
    ['Superior stabat lupus, longeque inferior agnus.', 'The wolf stood higher up, and the lamb far lower down.'],
    ['Tunc fauce improba latro incitatus iurgii causam intulit.', 'Then the brigand, spurred on by his wicked gullet, brought up a pretext for a quarrel.'],
    ['“Cur,” inquit, “turbulentam fecisti mihi aquam bibenti?”', '“Why,” he said, “have you muddied the water for me as I drink?”'],
    ['Laniger contra timens: “Qui possum, quaeso, facere quod quereris, lupe? A te decurrit ad meos haustus liquor.”', 'The woolly one answered in fear: “How can I do what you complain of, wolf, I beg you? The water runs down from you to my drinking-place.”'],
    ['Repulsus ille veritatis viribus: “Ante hos sex menses male” ait “dixisti mihi.”', 'Beaten back by the force of truth, he said: “Six months ago you spoke ill of me.”'],
    ['Respondit agnus: “Equidem natus non eram.”', 'The lamb replied: “I was not even born then.”'],
    ['“Pater hercle tuus” ille inquit “male dixit mihi”; atque ita correptum lacerat iniusta nece.', '“By Hercules, your father spoke ill of me,” said the other; and so he seizes him and tears him apart in an unjust killing.'],
    ['Haec propter illos scripta est homines fabula, qui fictis causis innocentes opprimunt.', 'This fable was written on account of those men who crush the innocent with invented charges.']
  ] },
{ id: 'cat5', gr: 4, track: 'cla', author: 'Catullus', work: 'Carmina 5', title: 'Vivamus, mea Lesbia',
  url: 'https://www.thelatinlibrary.com/catullus.shtml', ed: 'The Latin Library',
  lines: [
    ['Vivamus, mea Lesbia, atque amemus,', 'Let us live, my Lesbia, and let us love,'],
    ['rumoresque senum severiorum', 'and the gossip of stricter old men'],
    ['omnes unius aestimemus assis!', 'let us value all of it at a single penny!'],
    ['soles occidere et redire possunt:', 'Suns can set and return:'],
    ['nobis cum semel occidit brevis lux,', 'for us, when once our brief light has set,'],
    ['nox est perpetua una dormienda.', 'there is one everlasting night to be slept.'],
    ['da mi basia mille, deinde centum,', 'Give me a thousand kisses, then a hundred,'],
    ['dein mille altera, dein secunda centum,', 'then another thousand, then a second hundred,'],
    ['deinde usque altera mille, deinde centum.', 'then yet another thousand, then a hundred.'],
    ['dein, cum milia multa fecerimus,', 'Then, when we have made many thousands,'],
    ['conturbabimus illa, ne sciamus,', 'we shall muddle them up, so that we do not know,'],
    ['aut ne quis malus invidere possit,', 'or so that no evil person can envy us,'],
    ['cum tantum sciat esse basiorum.', 'when he knows that there are so many kisses.']
  ] },
{ id: 'ps22', gr: 4, track: 'scr', author: 'Vulgate', work: 'Psalm 22 (23), 1–4', title: 'Dominus reget me',
  url: 'https://www.thelatinlibrary.com/bible/psalms.shtml', ed: 'The Latin Library (Biblia Sacra Vulgata: reget, conlocavit); the Clementine and liturgical text has regit, collocavit',
  lines: [
    ['Dominus reget me, et nihil mihi deerit: in loco pascuae ibi me conlocavit.', 'The Lord will rule me, and nothing will be lacking to me: in a place of pasture he has set me.'],
    ['Super aquam refectionis educavit me: animam meam convertit.', 'He has led me up beside the water of refreshment; he has turned my soul.'],
    ['Deduxit me super semitas iustitiae, propter nomen suum.', 'He has led me along the paths of justice, for his name’s sake.'],
    ['Nam et si ambulavero in medio umbrae mortis, non timebo mala: quoniam tu mecum es.', 'For even if I walk in the midst of the shadow of death, I shall fear no evils, for you are with me.'],
    ['Virga tua, et baculus tuus: ipsa me consolata sunt.', 'Your rod and your staff: they have comforted me.']
  ] },
{ id: 'sen1', gr: 5, track: 'cla', author: 'Seneca', work: 'Epistulae morales 1.1', title: 'Vindica te tibi',
  url: 'https://www.thelatinlibrary.com/sen/seneca.ep1.shtml', ed: 'The Latin Library (attendere)',
  lines: [
    ['Ita fac, mi Lucili: vindica te tibi, et tempus quod adhuc aut auferebatur aut subripiebatur aut excidebat collige et serva.', 'Do so, my Lucilius: claim yourself for yourself, and gather and keep the time which until now was taken from you, or stolen, or slipped away.'],
    ['Persuade tibi hoc sic esse ut scribo: quaedam tempora eripiuntur nobis, quaedam subducuntur, quaedam effluunt.', 'Convince yourself that it is as I write: some moments are snatched from us, some are withdrawn, some flow away.'],
    ['Turpissima tamen est iactura quae per neglegentiam fit.', 'Yet the most shameful loss is the one that happens through carelessness.'],
    ['Et si volueris attendere, magna pars vitae elabitur male agentibus, maxima nihil agentibus, tota vita aliud agentibus.', 'And if you care to notice, a great part of life slips away from those who do wrong, the greatest from those who do nothing, the whole of it from those who do something else.']
  ] },
{ id: 'ut-queant', gr: 5, track: 'med', author: 'Paulus Diaconus (traditionally)', work: 'Hymn for St John the Baptist, stanza 1', title: 'Ut queant laxis',
  url: 'https://en.wikipedia.org/wiki/Ut_queant_laxis', ed: 'Text as on Wikipedia (Ut queant laxis); the syllables ut, re, mi, fa, sol, la begin its half-lines',
  lines: [
    ['Ut queant laxis resonare fibris', 'So that your servants may be able to sound with loosened strings'],
    ['mira gestorum famuli tuorum,', 'the wonders of your deeds,'],
    ['solve polluti labii reatum,', 'wipe away the guilt from our stained lip,'],
    ['Sancte Iohannes.', 'Holy John.']
  ] },
{ id: 'guido-reg', gr: 5, track: 'mus', author: 'Guido d’Arezzo', work: 'Regulae rhythmicae (TML, GUIREG [95])', title: 'Musicorum et cantorum',
  url: 'https://lightseagreen-dog-349934.hostingersite.com/tml/9th-11th/GUIREG', ed: 'Thesaurus Musicarum Latinarum',
  lines: [
    ['Musicorum et cantorum magna est distantia:', 'Between musicians and singers there is a great distance:'],
    ['isti dicunt, illi sciunt quae componit musica.', 'the latter say, the former know what music composes.'],
    ['Nam qui facit quod non sapit diffinitur bestia.', 'For he who does what he does not understand is defined as a beast.']
  ] },
{ id: 'tin-dif', gr: 5, track: 'mus', author: 'Johannes Tinctoris', work: 'Diffinitorium musicae (TML, TINDIF)', title: 'Musica est modulandi peritia',
  url: 'https://lightseagreen-dog-349934.hostingersite.com/tml/15th/TINDIF', ed: 'Thesaurus Musicarum Latinarum',
  lines: [
    ['Musica est modulandi peritia, cantu sonoque consistens.', 'Music is skill in making melody, consisting in song and sound.', 'Musica'],
    ['Et est triplex, scilicet armonica, organica et rithmica.', 'And it is threefold, namely harmonic, organic and rhythmic.', 'Musica'],
    ['Contrapunctus est cantus per positionem unius vocis contra aliam punctuatim effectus; et hic est duplex: scilicet simplex et diminutus.', 'Counterpoint is a song made, note against note, by placing one voice against another; and it is twofold: namely simple and diminished.', 'Contrapunctus'],
    ['Concordantia est sonorum diversorum mixtura dulciter auribus conveniens, et haec aut perfecta aut imperfecta est.', 'A concord is a mixture of different sounds agreeing sweetly with the ears, and it is either perfect or imperfect.', 'Concordantia'],
    ['Discordantia est diversorum sonorum mixtura naturaliter aures offendens.', 'A discord is a mixture of different sounds naturally offending the ears.', 'Discordantia'],
    ['Cantus est multitudo ex unisonis constituta qui aut simplex aut compositus est.', 'A song is a multitude made up of unisons, which is either simple or compound.', 'Cantus']
  ] },
{ id: 'cic-amic', gr: 6, track: 'cla', author: 'Cicero', work: 'De amicitia 20', title: 'Est enim amicitia',
  url: 'https://www.thelatinlibrary.com/cicero/amic.shtml', ed: 'The Latin Library',
  lines: [
    ['Est enim amicitia nihil aliud nisi omnium divinarum humanarumque rerum cum benevolentia et caritate consensio, qua quidem haud scio an excepta sapientia nihil melius homini sit a dis immortalibus datum.', 'For friendship is nothing other than agreement on all things divine and human, with goodwill and affection; and I do not know whether, wisdom excepted, anything better has been given to man by the immortal gods.']
  ] },
{ id: 'tac-ann1', gr: 6, track: 'cla', author: 'Tacitus', work: 'Annales 1.1', title: 'Urbem Romam a principio reges habuere',
  url: 'https://www.thelatinlibrary.com/tacitus/tac.ann1.shtml', ed: 'The Latin Library',
  lines: [
    ['Urbem Romam a principio reges habuere; libertatem et consulatum L. Brutus instituit.', 'The city of Rome was held by kings from the beginning; liberty and the consulship were established by L. Brutus.'],
    ['Dictaturae ad tempus sumebantur; neque decemviralis potestas ultra biennium, neque tribunorum militum consulare ius diu valuit.', 'Dictatorships were assumed for a time; neither the power of the decemvirs lasted beyond two years, nor the consular right of the military tribunes for long.']
  ] },
{ id: 'tin-com', gr: 6, track: 'mus', author: 'Johannes Tinctoris', work: 'Complexus effectuum musices, capp. 1–2 (TML, TINCOM)', title: 'Musica Deum delectat',
  url: 'https://lightseagreen-dog-349934.hostingersite.com/tml/15th/TINCOM', ed: 'Thesaurus Musicarum Latinarum',
  lines: [
    ['Effectus primus est iste: Musica Deum delectat.', 'The first effect is this: Music delights God.'],
    ['Proprium etenim est cuiuslibet artificis suo delectari artificio maxime cum id perfectum fuerit.', 'For it is proper to any craftsman to delight in his own craft, above all when it has been made perfect.'],
    ['Hinc a dilectissima sua sponsa quam fideles ecclesiam credunt, optat dulcedinem vocis audire quam sola musica efficere potest.', 'Hence he desires to hear from his dearest bride, whom the faithful believe to be the church, the sweetness of the voice, which music alone can produce.'],
    ['Quippe per Salomonem, Canticorum secundo capitulo, sic illam alloquitur: “Sonet vox tua dulcis in auribus meis.”', 'Indeed through Solomon, in the second chapter of the Song of Songs, he addresses her thus: “Let your sweet voice sound in my ears.”'],
    ['Neque vocis dulcedinem audire Deus optaret, si eum quovis modo non delectaret.', 'Nor would God wish to hear the sweetness of the voice, if it did not in some way delight him.'],
    ['Sequitur secundus effectus: Musica laudes Dei decorat.', 'The second effect follows: Music adorns the praises of God.']
  ] },
{ id: 'querela', gr: 6, track: 'hum', author: 'Erasmus', work: 'Querela pacis (1517)', title: 'Nam utcumque amantem',
  url: 'https://www.thelatinlibrary.com/erasmus/querela.shtml', ed: 'The Latin Library; Peace herself is speaking',
  lines: [
    ['Nam utcumque amantem ab se propellere, inhumanum est:', 'For to drive away from oneself one who loves one is, in any case, inhuman:'],
    ['bene merentem aversari, ingratum:', 'to turn away from one who deserves well, ungrateful:'],
    ['parentem ac servatricem omnium affligere, impium.', 'to afflict the parent and saviour of all, impious.']
  ] },
{ id: 'isid-mus', gr: 6, track: 'mus', author: 'Isidore of Seville', work: 'Etymologiae 3.17, De musica (TML, ISIDEMU)', title: 'Sine musica nulla disciplina',
  url: 'https://lightseagreen-dog-349934.hostingersite.com/tml/6th-8th/ISIDEMU', ed: 'Thesaurus Musicarum Latinarum (after Lindsay, 1911; the edition prints conpositus, ipsud)',
  lines: [
    ['Itaque sine Musica nulla disciplina potest esse perfecta, nihil enim sine illa.', 'And so without music no discipline can be perfect, for nothing is without it.'],
    ['Nam et ipse mundus quadam harmonia sonorum fertur esse conpositus, et caelum ipsud sub harmoniae modulatione revolvi.', 'For the world itself is said to be composed by a certain harmony of sounds, and the heaven itself to revolve under the modulation of harmony.']
  ] },
{ id: 'aug-conf', gr: 6, track: 'scr', author: 'Augustine', work: 'Confessiones 1.1.1', title: 'Magnus es, domine',
  url: 'https://www.thelatinlibrary.com/augustine/conf1.shtml', ed: 'The Latin Library',
  lines: [
    ['Magnus es, domine, et laudabilis valde: magna virtus tua, et sapientiae tuae non est numerus.', 'Great art thou, Lord, and greatly to be praised: great is thy power, and of thy wisdom there is no number.'],
    ['Et laudare te vult homo, aliqua portio creaturae tuae, et homo circumferens mortalitatem suam, circumferens testimonium peccati sui et testimonium quia superbis resistis:', 'And man wishes to praise thee, a part of thy creation, man carrying his mortality about, carrying the witness of his sin and the witness that thou resistest the proud:'],
    ['et tamen laudare te vult homo, aliqua portio creaturae tuae.', 'and yet man wishes to praise thee, a part of thy creation.'],
    ['Tu excitas ut laudare te delectet, quia fecisti nos ad te et inquietum est cor nostrum donec requiescat in te.', 'Thou arousest him so that to praise thee delights him, because thou hast made us for thyself and our heart is restless until it rests in thee.']
  ] },
{ id: 'cat1', gr: 7, track: 'cla', author: 'Cicero', work: 'In Catilinam 1.1', title: 'Quo usque tandem',
  url: 'https://www.thelatinlibrary.com/cicero/cat1.shtml', ed: 'The Latin Library (section 1; O tempora, o mores opens section 2 there)',
  lines: [
    ['Quo usque tandem abutere, Catilina, patientia nostra?', 'How long, Catiline, will you abuse our patience?'],
    ['quam diu etiam furor iste tuus nos eludet?', 'How long will that madness of yours mock us?'],
    ['quem ad finem sese effrenata iactabit audacia?', 'To what end will your unbridled audacity vaunt itself?'],
    ['Nihilne te nocturnum praesidium Palati, nihil urbis vigiliae, nihil timor populi, nihil concursus bonorum omnium, nihil hic munitissimus habendi senatus locus, nihil horum ora voltusque moverunt?', 'Has the nightly guard on the Palatine, the watches of the city, the fear of the people, the gathering of all good men, this most fortified place for holding the senate, the faces and looks of these men, moved you not at all?'],
    ['Patere tua consilia non sentis, constrictam iam horum omnium scientia teneri coniurationem tuam non vides?', 'Do you not feel that your plans lie open, do you not see that your conspiracy is already held fast by the knowledge of all these men?'],
    ['Quid proxima, quid superiore nocte egeris, ubi fueris, quos convocaveris, quid consilii ceperis, quem nostrum ignorare arbitraris?', 'What you did last night and the night before, where you were, whom you summoned, what plan you made: which of us do you think does not know?']
  ] },
{ id: 'pico', gr: 7, track: 'hum', author: 'Giovanni Pico della Mirandola', work: 'Oratio de hominis dignitate (1486)', title: 'Legi, Patres colendissimi',
  url: 'https://www.thelatinlibrary.com/mirandola/oratio.shtml', ed: 'The Latin Library',
  lines: [
    ['Legi, Patres colendissimi, in Arabum monumentis, interrogatum Abdalam Sarracenum, quid in hac quasi mundana scena admirandum maxime spectaretur, nihil spectari homine admirabilius respondisse.', 'I have read, most venerable Fathers, in the records of the Arabs, that Abdala the Saracen, when asked what on this world-stage, so to speak, seemed most worthy of wonder, replied that nothing is to be seen more wonderful than man.']
  ] },
{ id: 'more', gr: 7, track: 'hum', author: 'Thomas More', work: 'Utopia, book 2 (1516)', title: 'Utopiensium insula',
  url: 'https://www.thelatinlibrary.com/more.html', ed: 'The Latin Library',
  lines: [
    ['Utopiensium insula in media sui parte (nam hac latissima est) milia passuum ducenta porrigitur, magnumque per insulae spatium non multo angustior, fines versus paulatim utrimque tenuatur.', 'The island of the Utopians extends two hundred miles in its middle part, where it is widest, and is not much narrower through a great stretch of the island, but towards both ends it gradually tapers.']
  ] },
{ id: 'newton', gr: 7, track: 'hum', author: 'Isaac Newton', work: 'Principia, Axiomata sive leges motus, Lex I (1687)', title: 'Lex I',
  url: 'https://www.thelatinlibrary.com/newton.leges.html', ed: 'The Latin Library',
  lines: [
    ['Corpus omne perseverare in statu suo quiescendi vel movendi uniformiter in directum, nisi quatenus illud a viribus impressis cogitur statum suum mutare.', 'Every body perseveres in its state of rest or of moving uniformly in a straight line, except insofar as it is compelled by impressed forces to change its state.']
  ] },
{ id: 'franco', gr: 7, track: 'mus', author: 'Franco (Ars cantus mensurabilis)', work: 'Prologue (TML, FRAARS)', title: 'Proponimus igitur',
  url: 'https://lightseagreen-dog-349934.hostingersite.com/tml/13th/FRAARS', ed: 'Thesaurus Musicarum Latinarum',
  lines: [
    ['Proponimus igitur ipsam mensurabilem musicam sub compendio declarare;', 'We therefore propose to set out measured music itself in a compendium;'],
    ['bene dictaque aliorum non recusabimus interponere, erroresque destruere et fugare;', 'we shall not refuse to insert the things well said by others, and to destroy and drive out errors;'],
    ['et si quid novi a nobis inventum fuerit, bonis rationibus sustinere et probare.', 'and if anything new has been found by us, to support and prove it with good arguments.']
  ] },
{ id: 'hor111', gr: 8, track: 'cla', author: 'Horace', work: 'Carmina 1.11', title: 'Tu ne quaesieris',
  url: 'https://www.thelatinlibrary.com/horace/carm1.shtml', ed: 'The Latin Library (quicquid)',
  lines: [
    ['Tu ne quaesieris, scire nefas, quem mihi, quem tibi', 'Do not ask (it is forbidden to know) what end the gods have given to me, what to you,'],
    ['finem di dederint, Leuconoe, nec Babylonios', 'Leuconoe, nor try the Babylonian'],
    ['temptaris numeros. ut melius, quicquid erit, pati,', 'numbers. How much better to bear whatever will be,'],
    ['seu pluris hiemes seu tribuit Iuppiter ultimam,', 'whether Jupiter grants more winters or a last one,'],
    ['quae nunc oppositis debilitat pumicibus mare', 'which now wears out the Tyrrhenian sea'],
    ['Tyrrhenum: sapias, vina liques et spatio brevi', 'on the rocks set against it: be wise, strain your wine and cut back'],
    ['spem longam reseces. dum loquimur, fugerit invida', 'long hope to a short span. While we speak, envious'],
    ['aetas: carpe diem, quam minimum credula postero.', 'time will have fled: seize the day, trusting as little as possible in tomorrow.']
  ] },
{ id: 'aen1', gr: 8, track: 'cla', author: 'Virgil', work: 'Aeneis 1.1–11', title: 'Arma virumque cano',
  url: 'https://www.thelatinlibrary.com/vergil/aen1.shtml', ed: 'The Latin Library',
  lines: [
    ['Arma virumque cano, Troiae qui primus ab oris', 'I sing of arms and the man, who first from the shores of Troy'],
    ['Italiam fato profugus Laviniaque venit', 'came, exiled by fate, to Italy and the Lavinian'],
    ['litora, multum ille et terris iactatus et alto', 'shores, much buffeted on lands and on the deep'],
    ['vi superum saevae memorem Iunonis ob iram;', 'by the violence of the gods above, because of the mindful wrath of cruel Juno;'],
    ['multa quoque et bello passus, dum conderet urbem,', 'much also he suffered in war, until he could found a city'],
    ['inferretque deos Latio, genus unde Latinum,', 'and bring his gods into Latium, whence the Latin race,'],
    ['Albanique patres, atque altae moenia Romae.', 'the Alban fathers, and the walls of lofty Rome.'],
    ['Musa, mihi causas memora, quo numine laeso,', 'Muse, recall to me the causes: what divinity was wounded,'],
    ['quidve dolens, regina deum tot volvere casus', 'or in what grief the queen of the gods drove a man'],
    ['insignem pietate virum, tot adire labores', 'so distinguished in piety to undergo so many misfortunes,'],
    ['impulerit. Tantaene animis caelestibus irae?', 'to face so many labours. Can there be such anger in heavenly minds?']
  ] },
{ id: 'boe-mus', gr: 8, track: 'mus', author: 'Boethius', work: 'De institutione musica 1.1 (TML, BOEMUS1)', title: 'Omnium quidem perceptio sensuum',
  url: 'https://lightseagreen-dog-349934.hostingersite.com/tml/6th-8th/BOEMUS1', ed: 'Thesaurus Musicarum Latinarum (Friedlein)',
  lines: [
    ['Omnium quidem perceptio sensuum ita sponte ac naturaliter quibusdam viventibus adest, ut sine his animal non possit intellegi.', 'The perception of all the senses is present so spontaneously and naturally in certain living things that without them an animal cannot be conceived.'],
    ['Sed non aeque eorundem cognitio ac firma perceptio animi investigatione colligitur.', 'But the knowledge of them, and a firm perception, is not equally gathered by the mind’s inquiry.']
  ] }
];
