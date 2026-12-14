"""Build gym/liturgy.json: the chants of each day and week of the liturgical year (Missale Romanum 1962, the books the
GregoBase scores come from), resolved against every chant Cantare carries (the ~20,000 GregoBase chants included).

1. The proper chants of the Mass of each Sunday and feast (listed below by incipit) are found among the GregoBase chants,
   preferring the versions of the Graduale Romanum and the Liber Usualis.
2. Those chants mark where each Sunday or feast stands in the chant books (Liber Usualis, Graduale, Antiphonale Romanum,
   Liber antiphonarius, Antiphonale monasticum, Nocturnale ...). Every other chant printed in that stretch of pages
   (the antiphons, hymns and responsories of the Office, the Masses of the weekdays) belongs to that day and its week.
   Office chants found that way mark the place of the day in the next book, and so on.
3. GregoBase tags such as "Tempus Adventus" add chants to the season.

Output: {"t": {week key: [propers, more]}, "f": {MM-DD: [rank, propers, more]}, "s": {season: [chants]}};
each chant [kind, hash, title]. The hash opens it in Cantare (#chant:<kind>:<slug> or #gb:<file>:<GregoBase id>).
The JS side (gym/today.js) works out which day it is and picks the chants of the day.
usage: python3 tools/build_liturgy.py <gregobase.sql or .pkl>  (the public dump: gregobase.selapa.net/downloads/gregobase.sql.gz)
"""
import json, re, unicodedata, os, sys, glob, collections, pickle

ROOT = os.path.join(os.path.dirname(__file__), '..', 'gym', 'cantare')

def norm(t):
    t = unicodedata.normalize('NFD', t.lower())
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    t = t.replace('æ', 'ae').replace('œ', 'oe').replace('j', 'i').replace('coel', 'cael').replace('y', 'i')
    t = re.sub(r'\([^)]*\)', ' ', t)
    t = re.sub(r'[^a-z0-9]+', ' ', t)
    return t.strip()

def slug(t):
    t = unicodedata.normalize('NFD', t.lower())
    t = ''.join(c for c in t if not ('\u0300' <= c <= '\u036f'))
    return re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', t))
# ---------------------------------------------------------------- the propers
# in introit, gr gradual, al alleluia, tr tract, se sequence, of offertory, co communion; an/hy/re/ca for the Office
def M(i, g, a, o, c, *more):
    out = [('in', i), ('gr', g)]
    for x in (a if isinstance(a, list) else [a]):
        out.append(('tr', x[3:]) if x.startswith('tr:') else ('al', x))
    out += [('of', o), ('co', c)] + list(more)
    return [x for x in out if x[1]]

TEMPORAL = {
 'adv1': M('Ad te levavi', 'Universi qui te exspectant', 'Ostende nobis', 'Ad te Domine levavi', 'Dominus dabit'),
 'adv2': M('Populus Sion', 'Ex Sion species', 'Laetatus sum', 'Deus tu convertens', 'Jerusalem surge'),
 'adv3': M('Gaudete in Domino semper', 'Qui sedes Domine', 'Excita Domine', 'Benedixisti Domine', 'Dicite pusillanimes'),
 'adv4': M('Rorate caeli desuper', 'Prope est Dominus', 'Veni Domine', 'Ave Maria', 'Ecce virgo concipiet'),
 'xvig': M('Hodie scietis', 'Hodie scietis', '', 'Tollite portas', 'Revelabitur'),
 'xmas': M('Dominus dixit ad me', 'Tecum principium', 'Dominus dixit', 'Laetentur caeli', 'In splendoribus') +
         M('Lux fulgebit', 'Benedictus qui venit', 'Dominus regnavit decorem', 'Deus enim firmavit', 'Exsulta filia') +
         M('Puer natus est nobis', 'Viderunt omnes', 'Alleluia, Dies sanctificatus', 'Tui sunt caeli', 'Viderunt omnes'),
 'xoct': M('Dum medium silentium', 'Speciosus forma', 'Dominus regnavit decorem', 'Parata sedes', 'Tolle puerum'),
 'jan1': M('Puer natus est nobis', 'Viderunt omnes', 'Multifarie', 'Tui sunt caeli', 'Viderunt omnes'),
 'name': M('In nomine Jesu', 'Salvum fac nos', 'Os meum', 'Confitebor tibi', 'Omnes gentes'),
 'epi': M('Ecce advenit', 'Omnes de Saba', 'Vidimus stellam', 'Reges Tharsis', 'Vidimus stellam'),
 'hfam': M('Exsultat gaudio', 'Unam petii', 'Vere tu es Rex', 'Tulerunt Jesum', 'Descendit Jesus'),
 'epi2': M('Omnis terra', 'Misit Dominus', 'Laudate Dominum omnes Angeli', 'Jubilate Deo universa', 'Dicit Dominus'),
 'epi3': M('Adorate Deum', 'Timebunt gentes', 'Dominus regnavit exsultet', 'Dextera Domini', 'Mirabantur omnes'),
 'sept': M('Circumdederunt me', 'Adjutor in opportunitatibus', 'tr:De profundis', 'Bonum est confiteri', 'Illumina faciem'),
 'sexa': M('Exsurge quare obdormis', 'Sciant gentes', 'tr:Commovisti', 'Perfice gressus', 'Introibo ad altare'),
 'quin': M('Esto mihi', 'Tu es Deus qui facis', 'tr:Jubilate Domino', 'Benedictus es Domine doce me', 'Manducaverunt'),
 'ash': M('Misereris omnium', 'Miserere mei Deus', 'tr:Domine non secundum', 'Exaltabo te', 'Qui meditabitur'),
 'lent1': M('Invocabit me', 'Angelis suis', 'tr:Qui habitat', 'Scapulis suis', 'Scapulis suis'),
 'lent2': M('Reminiscere', 'Tribulationes cordis', 'tr:Confitemini', '', 'Intellige clamorem'),
 'lent3': M('Oculi mei', 'Exsurge non praevaleat', 'tr:Ad te levavi', 'Justitiae Domini', 'Passer invenit'),
 'lent4': M('Laetare Jerusalem', 'Laetatus sum', 'tr:Qui confidunt', 'Laudate Dominum', 'Jerusalem quae aedificatur'),
 'pass': M('Judica me', 'Eripe me', 'tr:Saepe expugnaverunt', 'Confitebor tibi Domine', 'Hoc corpus'),
 'palm': [('an', 'Pueri Hebraeorum'), ('hy', 'Gloria Laus')] + M('Domine ne longe', 'Tenuisti manum', 'tr:Deus Deus meus', 'Improperium', 'Pater si non potest'),
 'hthu': M('Nos autem gloriari', 'Christus factus est', '', 'Dextera Domini', 'Dominus Jesus') + [('an', 'Ubi caritas'), ('hy', 'Pange lingua gloriosi')],
 'gfri': [('an', 'Crucem tuam adoramus'), ('hy', 'Pange lingua... Praelium'), ('hy', 'Vexilla regis prodeunt'), ('re', 'Tradiderunt')],
 'hsat': [('ca', 'Cantemus Domino'), ('ca', 'Attende caelum'), ('ca', 'Sicut cervus'), ('al', 'Confitemini quoniam')],
 'east': M('Resurrexi', 'Haec dies... Confitemini', 'Pascha nostrum', 'Terra tremuit', 'Pascha nostrum', ('se', 'Victimae paschali laudes')),
 'eas1': M('Introduxit vos', 'Haec dies... Dicat nunc', 'Angelus Domini descendit', 'Angelus Domini descendit', 'Surrexit Dominus', ('se', 'Victimae paschali laudes')),
 'eas2': M('Aqua sapientiae', 'Haec dies... Dicant nunc', 'Surrexit Dominus de sepulcro', 'Intonuit de caelo', 'Si consurrexistis', ('se', 'Victimae paschali laudes')),
 'eas3': M('Venite benedicti', 'Haec dies... Dextera', 'Surrexit Dominus vere', 'Portas caeli', 'Christus resurgens', ('se', 'Victimae paschali laudes')),
 'eas4': M('Victricem manum', 'Haec dies... Lapidem', 'Surrexit Christus', 'In die solemnitatis', 'Populus acquisitionis', ('se', 'Victimae paschali laudes')),
 'eas5': M('Eduxit eos', 'Haec dies... Benedictus', 'Dicite in gentibus', 'Erit vobis', 'Data est mihi', ('se', 'Victimae paschali laudes')),
 'eas6': M('Eduxit Dominus', '', ['Haec dies', 'Laudate pueri'], 'Benedictus qui venit', 'Omnes qui in Christo', ('se', 'Victimae paschali laudes')),
 'low': M('Quasi modo', '', ['Post dies octo', 'Angelus Domini descendit'], 'Angelus Domini descendit', 'Mitte manum'),
 'pas2': M('Misericordia Domini', '', ['Cognoverunt', 'Ego sum pastor'], 'Deus Deus meus', 'Ego sum pastor'),
 'pas3': M('Jubilate Deo omnis terra', '', ['Redemptionem', 'Oportebat'], 'Lauda anima mea', 'Modicum'),
 'pas4': M('Cantate Domino', '', ['Dextera Dei', 'Christus resurgens'], 'Jubilate Deo universa', 'Dum venerit Paraclitus'),
 'pas5': M('Vocem jucunditatis', '', ['Surrexit Christus', 'Exivi a Patre'], 'Benedicite gentes', 'Cantate Domino'),
 'asc': M('Viri Galilaei', '', ['Ascendit Deus', 'Dominus in Sina'], 'Ascendit Deus', 'Psallite Domino'),
 'asc1': M('Exaudi Domine... tibi', '', ['Regnavit Dominus', 'Non vos relinquam'], 'Ascendit Deus', 'Pater cum essem'),
 'pent': M('Spiritus Domini', '', ['Emitte Spiritum', 'Veni Sancte Spiritus'], 'Confirma hoc', 'Factus est repente', ('se', 'Veni Sancte Spiritus et emitte'), ('hy', 'Veni creator spiritus')),
 'trin': M('Benedicta sit', 'Benedictus es', 'Benedictus es', 'Benedictus sit', 'Benedicimus Deum', ('hy', 'Adesto sancta Trinitas')),
 'corp': M('Cibavit eos', 'Oculi omnium', 'Caro mea', 'Sacerdotes Domini', 'Quotiescumque', ('se', 'Lauda Sion'), ('hy', 'Pange lingua gloriosi'), ('hy', 'Adoro te devote'), ('an', 'O sacrum convivium')),
 'heart': M('Cogitationes', 'Dulcis et rectus', 'Tollite jugum', 'Improperium', 'Unus militum', ('hy', 'Cor arca legem continens')),
 'p2': M('Factus est Dominus', 'Ad Dominum cum tribularer', 'Domine Deus meus in te', 'Domine convertere', 'Cantabo Domino'),
 'p3': M('Respice in me', 'Jacta cogitatum', 'Deus judex justus', 'Sperent in te', 'Dico vobis gaudium'),
 'p4': M('Dominus illuminatio', 'Propitius esto', 'Deus qui sedes', 'Illumina', 'Dominus firmamentum'),
 'p5': M('Exaudi Domine... adjutor', 'Protector noster', 'Domine in virtute', 'Benedicam Dominum', 'Unam petii'),
 'p6': M('Dominus fortitudo', 'Convertere Domine', 'In te Domine', 'Perfice gressus', 'Circuibo'),
 'p7': M('Omnes gentes', 'Venite filii', 'Omnes gentes', 'Sicut in holocausto', 'Inclina aurem'),
 'p8': M('Suscepimus', 'Esto mihi', 'Magnus Dominus', 'Populum humilem', 'Gustate et videte'),
 'p9': M('Ecce Deus', 'Domine Dominus noster', 'Eripe me', 'Justitiae Domini', 'Qui manducat'),
 'p10': M('Dum clamarem', 'Custodi me', 'Te decet hymnus', 'Ad te Domine', 'Acceptabis sacrificium'),
 'p11': M('Deus in loco sancto', 'In Deo speravit', 'Exsultate Deo', 'Exaltabo te', 'Honora Dominum'),
 'p12': M('Deus in adjutorium', 'Benedicam Dominum', 'Domine Deus salutis', 'Precatus est', 'De fructu'),
 'p13': M('Respice Domine', 'Respice Domine', 'Domine refugium', 'In te speravi', 'Panem de caelo'),
 'p14': M('Protector noster', 'Bonum est confidere', 'Venite exsultemus', 'Immittet Angelus', 'Primum quaerite'),
 'p15': M('Inclina Domine', 'Bonum est confiteri', 'Quoniam Deus magnus', 'Exspectans', 'Panis quem ego'),
 'p16': M('Miserere mihi... ad te', 'Timebunt gentes', 'Cantate Domino', 'Domine in auxilium', 'Domine memorabor'),
 'p17': M('Justus es Domine', 'Beata gens', 'Domine exaudi', 'Oravi Deum', 'Vovete'),
 'p18': M('Da pacem', 'Laetatus sum', 'Timebunt gentes', 'Sanctificavit Moyses', 'Tollite hostias'),
 'p19': M('Salus populi', 'Dirigatur', '', 'Si ambulavero', 'Tu mandasti'),
 'p20': M('Omnia quae fecisti', 'Oculi omnium', 'Paratum cor meum', 'Super flumina', 'Memento verbi tui'),
 'p21': M('In voluntate tua', 'Domine refugium', 'In exitu Israel', 'Vir erat', 'In salutari tuo'),
 'p22': M('Si iniquitates', 'Ecce quam bonum', 'Qui timent Dominum', 'Recordare mei', 'Ego clamavi'),
 'p23': M('Dicit Dominus : Ego cogito', 'Liberasti nos', 'De profundis', 'De profundis', 'Amen dico vobis quidquid'),
 'king': M('Dignus est Agnus', 'Dominabitur', 'Potestas ejus', 'Postula a me', 'Sedebit Dominus'),
}
TEMPORAL['epi4'] = TEMPORAL['epi5'] = TEMPORAL['epi6'] = TEMPORAL['epi3']
for n in range(24, 29): TEMPORAL['p%d' % n] = TEMPORAL['p23']

# fixed feasts: MM-DD -> (rank, propers). rank 1: wins over a green Sunday (after Epiphany or Pentecost); 2: weekdays only
SANCTORAL = {
 '01-25': (2, M('Scio cui credidi', 'Qui operatus est', 'Magnus sanctus Paulus', 'Mihi autem nimis', 'Amen dico vobis quod vos')),
 '02-02': (1, M('Suscepimus Deus', 'Suscepimus Deus', 'Senex puerum', 'Diffusa est', 'Responsum accepit')),
 '02-05': (2, M('Gaudeamus... Agathae', 'Adjuvabit eam', 'Loquebar', 'Offerentur', 'Quis dabit')),
 '03-19': (1, M('Justus ut palma', 'Domine praevenisti', 'tr:Beatus vir qui timet', 'Veritas mea', 'Joseph fili David', ('hy', 'Te Joseph celebrent'))),
 '03-25': (1, M('Vultum tuum', 'Diffusa est', 'tr:Audi filia', 'Ave Maria', 'Ecce virgo', ('an', 'Archangelus Gabriel'))),
 '05-31': (2, M('Gaudeamus... Mariae... Reginae', 'Propter veritatem', 'Salve Regina misericordiae', 'Recordare Virgo', 'Regina mundi')),
 '06-24': (1, M('De ventre matris', 'Priusquam te formarem', 'Tu puer', 'Justus ut palma', 'Tu puer', ('hy', 'Ut queant laxis'))),
 '06-29': (1, M('Nunc scio vere', 'Constitues eos', 'Tu es Petrus', 'Constitues eos', '', ('hy', 'Decora lux'))),
 '06-30': (2, M('Scio cui credidi', 'Qui operatus est', 'Magnus sanctus Paulus', 'Mihi autem nimis', 'Amen dico vobis quod vos')),
 '07-22': (2, M('Me exspectaverunt', 'Dilexisti justitiam', 'Optimam partem', 'Filiae regum', 'Dilexisti justitiam', ('hy', 'Magdalae sidus'))),
 '08-06': (1, M('Illuxerunt', 'Speciosus forma', 'Candor est lucis', 'Gloria et divitiae', 'Visionem')),
 '08-10': (2, M('Confessio', 'Probasti Domine', 'Levita Laurentius', 'Confessio', 'Qui mihi ministrat', ('hy', 'En martyris Laurentii'))),
 '08-15': (1, M('Signum magnum', 'Audi filia', 'Assumpta est', 'Assumpta est', 'Beatam me dicent', ('an', 'Assumpta est Maria'))),
 '09-08': (2, M('Salve sancta Parens', 'Benedicta et venerabilis', 'Felix es', 'Beata es', 'Beata viscera', ('an', 'Nativitas tua'))),
 '09-14': (1, M('Nos autem gloriari', 'Christus factus est', 'Dulce lignum', 'Protege Domine', 'Per signum crucis', ('hy', 'Vexilla regis prodeunt'))),
 '09-15': (2, M('Stabant juxta', 'Dolorosa', 'Stabat sancta Maria', 'Recordare Virgo', 'Felices sensus', ('se', 'Stabat Mater'))),
 '09-29': (2, M('Benedicite Dominum', 'Benedicite Dominum', 'Sancte Michael', 'Stetit Angelus', 'Benedicite omnes Angeli')),
 '10-02': (2, M('Benedicite Dominum', 'Angelis suis', 'Benedicite Domino', 'Benedicite Dominum omnes Angeli', 'Benedicite omnes Angeli', ('hy', 'Custodes hominum'))),
 '10-07': (2, M('Gaudeamus... Mariae... solemnitate', 'Propter veritatem', 'Solemnitas gloriosae', 'In me gratia', 'Florete flores')),
 '11-01': (1, M('Gaudeamus... Sanctorum omnium', 'Timete Dominum', 'Venite ad me', 'Justorum animae', 'Beati mundo corde')),
 '11-02': (1, M('Requiem aeternam', 'Requiem aeternam', 'tr:Absolve Domine', 'Domine Jesu Christe', 'Lux aeterna', ('se', 'Dies irae'), ('re', 'Libera me Domine de morte'), ('an', 'In paradisum'))),
 '11-09': (1, M('Terribilis est locus iste', 'Locus iste', 'Adorabo', 'Domine Deus in simplicitate', 'Domus mea', ('hy', 'Urbs Jerusalem beata'))),
 '11-14': (2, M('Gaudeamus... Josaphat', 'Ecce sacerdos magnus', 'Hic est sacerdos', 'Inveni David', 'Semel juravi')),
 '11-21': (2, M('Salve sancta Parens', 'Diffusa est', 'Post partum', 'Ave Maria', 'Beata viscera')),
 '11-30': (2, M('Mihi autem nimis', 'Constitues eos', 'Dilexit Andream', 'Mihi autem nimis', 'Venite post me', ('an', 'Andreas Christi famulus'))),
 '12-08': (1, M('Gaudens gaudebo', 'Benedicta es tu', 'Tota pulchra', 'Ave Maria', 'Gloriosa dicta', ('an', 'Tota pulchra'))),
 '12-26': (0, M('Etenim sederunt', 'Sederunt principes', 'Video caelos', 'Elegerunt', 'Video caelos')),
 '12-27': (0, M('In medio Ecclesiae', 'Exiit sermo', 'Hic est discipulus', 'Justus ut palma', 'Exiit sermo')),
 '12-28': (0, M('Ex ore infantium', 'Anima nostra', 'Laudate pueri', 'Anima nostra', 'Vox in Rama', ('an', 'A bimatu et infra'), ('hy', 'Salvete flores'))),
 '12-29': (2, M('Gaudeamus... Thomae', 'Ecce sacerdos magnus', 'Ego sum pastor', 'Posui adjutorium', 'Ego sum pastor')),
 # the great O antiphons before Christmas (those in the library)
 '12-17': (3, [('an', 'O Sapientia')]), '12-18': (3, [('an', 'O Adonai')]), '12-19': (3, [('an', 'O Radix Iesse')]),
 '12-20': (3, [('an', 'O Clavis David')]), '12-21': (3, [('an', 'O Oriens')]), '12-22': (3, [('an', 'O Rex gentium')]),
 '12-23': (3, [('an', 'O Emmanuel')]),
}

# the season's Marian antiphon, hymn and Kyrie (always added after the Mass chants)
SEASON = {
 'adv':  [('hy', 'Conditor alme siderum'), ('hy', 'Veni Redemptor gentium'), ('an', 'Alma Redemptoris Mater'), ('ky', 'Kyrie XVII')],
 'xmas': [('hy', 'Jesu Redemptor'), ('hy', 'A solis ortus cardine'), ('an', 'Alma Redemptoris Mater'), ('ky', 'Kyrie IX'), ('ca', 'Resonet in laudibus')],
 'epi':  [('hy', 'Crudelis Herodes'), ('hy', 'Hostis Herodes impie'), ('an', 'Alma Redemptoris Mater'), ('ky', 'Kyrie XI')],
 'pre':  [('hy', 'Lucis Creator optime'), ('an', 'Ave Regina caelorum'), ('ky', 'Kyrie XVII')],
 'lent': [('hy', 'Audi benigne Conditor'), ('hy', 'Ex more docti mystico'), ('an', 'Ave Regina caelorum'), ('ky', 'Kyrie XVII')],
 'pass': [('hy', 'Vexilla regis prodeunt'), ('hy', 'Pange lingua... Praelium'), ('an', 'Ave Regina caelorum'), ('ky', 'Kyrie XVIII')],
 'east': [('hy', 'Ad cenam Agni'), ('hy', 'Aurora caelum'), ('an', 'Regina caeli'), ('ky', 'Kyrie I'), ('ca', 'Alleluia Lapis revolutus')],
 'pent': [('hy', 'Lucis Creator optime'), ('hy', 'Jam lucis orto sidere'), ('an', 'Salve Regina'), ('ky', 'Kyrie XI'), ('hy', 'Ave maris stella')],
}


# ---------------------------------------------------------------- GregoBase: chants, books, pages, tags
arg = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else None
if not arg: sys.exit(__doc__)
if arg.endswith('.pkl'): DB = pickle.load(open(arg, 'rb'))
else:
    sys.path.insert(0, os.path.dirname(__file__))
    from import_gregobase_all import load_table
    sql = open(arg, encoding='utf-8', errors='replace').read()
    DB = {t: load_table(sql, t) for t in ('gregobase_chants', 'gregobase_sources', 'gregobase_chant_sources', 'gregobase_tags', 'gregobase_chant_tags')}

KIND, INC = {}, {}
for r in DB['gregobase_chants']:
    cid = int(r[0]); KIND[cid] = r[5] if r[5] != 'NULL' else ''; INC[cid] = norm(r[3] or '')
PAGES = {}
for s in DB['gregobase_sources']:
    try: PAGES[int(s[0])] = {str(p).strip(): i for i, p in enumerate(json.loads(s[7]))}
    except Exception: PAGES[int(s[0])] = {}
def pidx(src, page):
    P = PAGES.get(src, {}); page = page.strip()
    if page in P: return P[page]
    m = re.match(r'\[?(\d+)', page)
    if m:
        for v in (m.group(1), m.group(1) + '*', m.group(1) + '.'):
            if v in P: return P[v]
        if not P: return int(m.group(1))
    return None
WHERE = collections.defaultdict(list)          # chant -> [(book, page index)]
INBOOK = collections.defaultdict(list)         # book -> [(page index, chant)]
for r in DB['gregobase_chant_sources']:
    cid, src = int(r[0]), int(r[1]); p = pidx(src, r[2])
    if p is None: continue
    WHERE[cid].append((src, p)); INBOOK[src].append((p, cid))
TAGS = {int(r[0]): r[1] for r in DB['gregobase_tags']}
CTAGS = collections.defaultdict(set)
for r in DB['gregobase_chant_tags']: CTAGS[TAGS.get(int(r[1]), '')].add(int(r[0]))

# ---------------------------------------------------------------- what Cantare carries
HASH, TITLE, TEXT = {}, {}, {}
def text_of(lyr):
    t = re.sub(r'-\s+(?:\.\s+)*', '', lyr or ''); t = re.sub(r'(?:^|\s)\.(?=\s|$)', ' ', t)
    return norm(t)
for f in glob.glob(os.path.join(ROOT, 'chant', '*.json')):
    b = os.path.basename(f)[:-5]
    if b in ('index', 'search'): continue
    for it in json.load(open(f, encoding='utf-8'))['items']:
        if 'gb' in it: HASH[it['gb']] = 'chant:%s:%s' % (b, slug(it['title'])); TITLE[it['gb']] = it['title']; TEXT[it['gb']] = text_of(it.get('lyr'))
for f in sorted(glob.glob(os.path.join(ROOT, 'chant', 'gb', '*-*.json'))):
    b = os.path.basename(f)[:-5]
    for it in json.load(open(f, encoding='utf-8'))['items']:
        HASH[it['gb']] = 'gb:%s:%d' % (b, it['gb']); TITLE[it['gb']] = it['title']; TEXT[it['gb']] = text_of(it.get('lyr'))
# a chant GregoBase lists twice, of which Cantare keeps one: reach it by genre + incipit
ALIAS = {}
byinc = collections.defaultdict(list)
for cid in HASH: byinc[(KIND.get(cid, ''), INC.get(cid, ''))].append(cid)
def present(cid):
    if cid in HASH: return cid
    c = byinc.get((KIND.get(cid, ''), INC.get(cid, '')))
    return c[0] if c else None

# the books, best first, for the Mass and for the Office
PREF = {2: 0, 3: 1, 1: 2, 42: 3, 4: 4, 16: 5, 9: 6, 48: 7, 23: 8, 7: 9, 38: 10, 15: 11}
def rank(cid): return min([PREF.get(s, 50) for s, _ in WHERE.get(cid, [])] or [99])

# ---------------------------------------------------------------- finding the propers
MISS = []
BYKIND = collections.defaultdict(list)
for cid in HASH: BYKIND[KIND.get(cid, '')].append(cid)
ALTKIND = {'gr': ['gr', 'al'], 'al': ['al', 'gr'], 'tr': ['tr'], 'ca': ['ca', 'an', 'va', 'hy'], 'an': ['an', 'pa', 'va'], 'hy': ['hy', 'pa', 'se'],
           're': ['re', 'rb'], 'se': ['se', 'hy'], 'ky': ['ky']}
def find(kind, inc, allofthem=False):
    parts = [norm(p) for p in inc.split('...')]
    head, rest = parts[0], [p for p in parts[1:] if p]
    hits = []
    for k in ALTKIND.get(kind, [kind]):
        for cid in BYKIND.get(k, []):
            t = TEXT.get(cid) or INC.get(cid, ''); ti = norm(TITLE.get(cid, ''))
            ok = t.startswith(head + ' ') or t == head or ti == head or ti.startswith(head + ' ') or (len(t) >= 7 and head.startswith(t + ' '))
            if not ok and kind == 'ky': ok = ti.startswith(head) or head in ti
            if ok and all(r in t[:400] for r in rest): hits.append((k != kind, rank(cid), cid))
        if hits: break
    if not hits: MISS.append((kind, inc)); return [] if allofthem else None
    hits.sort()
    return [h[2] for h in hits] if allofthem else hits[0][2]

ALIASKEYS = {'epi4': 'epi3', 'epi5': 'epi3', 'epi6': 'epi3', **{'p%d' % n: 'p23' for n in range(24, 29)}}
DAYS = {k: v for k, v in TEMPORAL.items() if k not in ALIASKEYS}
for k, (r, v) in SANCTORAL.items(): DAYS['f' + k] = v
PROPER, SEEDS = {}, collections.defaultdict(set)   # day -> chosen chants; chant -> days whose propers name it
for day, lst in DAYS.items():
    out = []
    for kind, inc in lst:
        allc = find(kind, inc, True)
        if not allc: continue
        if allc[0] not in out: out.append(allc[0])
        same = INC.get(allc[0])
        for c in allc[:8]:
            if INC.get(c) == same: SEEDS[c].add(day)
    PROPER[day] = out

# ---------------------------------------------------------------- the books: which pages belong to which day
TEMPORAL_ORDER = [k for k in DAYS if not k.startswith('f')]
def is_sanct(d): return d.startswith('f')
BOOKS = [3, 2, 1, 9, 48, 7, 38, 23, 56, 57, 11, 14, 35, 36, 25, 59, 60, 26, 39, 5, 10]  # books of the 1962 rite and older
VOTES = collections.defaultdict(collections.Counter)  # chant -> day -> votes (2 inside the day's own pages, 1 just after)
def place(book, seeds):
    pts = collections.defaultdict(list)
    for p, cid in INBOOK.get(book, []):
        ds = seeds.get(cid)
        if ds and len(ds) == 1: pts[next(iter(ds))].append(p)
    span = {}
    for d, ps in pts.items():
        ps.sort(); m = ps[len(ps) // 2]; ps = [p for p in ps if abs(p - m) <= 14]
        if ps: span[d] = (ps[0], ps[-1], len(ps))
    order = sorted(span.items(), key=lambda x: x[1][0])
    # a day standing out of the order of the year (the same chant printed again elsewhere) is dropped
    starts = [(s[0], d) for d, s in order]
    got = 0
    for i, (d, (a, b, n)) in enumerate(order):
        nxt = order[i + 1][1][0] if i + 1 < len(order) else 10 ** 6
        post = 6 if is_sanct(d) else (24 if n > 1 else 10)
        lo, hi = a - 1, min(nxt - 1, b + post)
        for p, cid in INBOOK[book]:
            if lo <= p <= hi:
                inside = p <= b
                if is_sanct(d) and not inside: continue
                VOTES[cid][d] += 2 if inside else 1; got += 1
    return len(span), got
seeds = {c: set(ds) for c, ds in SEEDS.items()}
def tally():
    # every version of a chant (same genre and incipit) votes together; a day keeps it only with at least half the votes
    grp = collections.defaultdict(collections.Counter)
    for cid, v in VOTES.items(): grp[(KIND.get(cid), INC.get(cid))].update(v)
    out = {}
    for cid, v in VOTES.items():
        g = grp[(KIND.get(cid), INC.get(cid))]; top = max(g.values())
        ds = {d for d in g if g[d] * 2 >= top and (g[d] >= 2)}
        if len(ds) <= 2: out[cid] = ds
    return out
for rnd in range(2):
    VOTES.clear()
    for book in BOOKS:
        nd, got = place(book, seeds)
        if '-v' in sys.argv and rnd == 1: print('book %d: %d days placed, %d chants' % (book, nd, got))
    # chants of one day found in a book now mark the day in the others: by genre + incipit
    ASSIGN = tally()
    key = collections.defaultdict(set)
    for cid, ds in ASSIGN.items():
        if len(ds) == 1 and KIND.get(cid) in ('an', 'hy', 're', 'rb', 'in', 'gr', 'al', 'tr', 'of', 'co', 'se') and len(INC.get(cid, '')) > 8:
            key[(KIND[cid], INC[cid])] |= ds
    seeds = {c: set(ds) for c, ds in SEEDS.items()}
    for cid, k in KIND.items():
        ds = key.get((k, INC.get(cid, '')))
        if ds and len(ds) == 1 and cid not in seeds: seeds[cid] = set(ds)

# ---------------------------------------------------------------- the seasons from GregoBase's tags
TAGSEASON = {'Tempus Adventus': 'adv', 'PRÆPARATIO ad Festum Nativitatis D. N. J. C.': 'adv', 'Tempus nativitatis': 'xmas', 'Die 25 decembris': 'xmas',
             'in octava nativitatis domini': 'xmas', 'Quadragesima': 'lent', 'Tempus per annum': 'pent'}

SKIP = {'ps', 'or', 'pr', 'su', 'ky', 'tp', ''}
ORDERK = ['in', 'gr', 'al', 'tr', 'se', 'of', 'co', 'an', 'hy', 're', 'rb', 'ca', 'im', 'pa', 'rh', 'va']
def item(cid):
    c = present(cid)
    if c is None: return None
    k = KIND.get(c, '') or KIND.get(cid, '')
    return [k if k else 'va', HASH[c], TITLE[c]]
def items(cids, cap=None, skipset=()):
    # one version of each chant: the first (best) one of a genre and incipit
    out, seen = [], set(skipset)
    for cid in cids:
        it = item(cid)
        if not it or it[0] in SKIP: continue
        k = (it[0], norm(re.sub(r'\s*\(\d+\)$', '', it[2])))
        if it[1] in seen or k in seen: continue
        # "Ecce Rex" and "Ecce Rex veniet" are one antiphon, printed with a longer or shorter title
        if any(isinstance(x, tuple) and x[0] == k[0] and len(min(x[1], k[1], key=len)) >= 7 and (x[1].startswith(k[1] + ' ') or k[1].startswith(x[1] + ' ')) for x in seen): continue
        seen.add(it[1]); seen.add(k); out.append(it)
    return out[:cap] if cap else out
def more_of(day, have):
    cs = [c for c, ds in ASSIGN.items() if day in ds]
    cs.sort(key=lambda c: (ORDERK.index(KIND.get(c)) if KIND.get(c) in ORDERK else 99, INC.get(c, ''), rank(c)))
    return items(cs, 60, have)
def keys_of(lst): return [x[1] for x in lst] + [(x[0], norm(re.sub(r'\s*\(\d+\)$', '', x[2]))) for x in lst]

data = {'t': {}, 'f': {}, 's': {}}
for k in TEMPORAL:
    d = ALIASKEYS.get(k, k)
    pr = items(PROPER.get(d, []))
    data['t'][k] = [pr, more_of(d, keys_of(pr))]
for k, (r, v) in SANCTORAL.items():
    pr = items(PROPER.get('f' + k, []))
    data['f'][k] = [r, pr, more_of('f' + k, keys_of(pr)) if r != 3 else []]
for s, lst in SEASON.items():
    base = []
    for kind, inc in lst:
        c = find(kind, inc)
        if c: base.append(c)
    tagged = sorted({c for t, ss in TAGSEASON.items() if ss == s for c in CTAGS.get(t, ())}, key=lambda c: (rank(c), INC.get(c, '')))
    kyrie = [x for x in (item(c) for c in base) if x and x[0] == 'ky']
    data['s'][s] = kyrie + items(base + tagged, 60)
open(os.path.join(ROOT, '..', 'liturgy.json'), 'w').write(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
if '-v' in sys.argv:
    for m in MISS: print('not found:', m)
n1 = sum(len(v[0]) for v in data['t'].values()) + sum(len(v[1]) for v in data['f'].values())
n2 = sum(len(v[1]) for v in data['t'].values()) + sum(len(v[2]) for v in data['f'].values())
print('propers found', n1, '; chants of the day and week', n2, '; not found', len(MISS))
