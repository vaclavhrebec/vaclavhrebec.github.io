"""Build gym/liturgy.json: the chants of each day of the liturgical year (Missale Romanum 1962, the books the
GregoBase scores come from), resolved against the chants Cantare actually carries.

Each day lists its proper chants by incipit; only those found in Cantare's library are kept, as
[kind, hash, title, part]. The JS side (gym/today.js) works out which day it is.
Run: python3 tools/build_liturgy.py
"""
import json, re, unicodedata, os, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', 'gym', 'cantare')

def norm(t):
    t = unicodedata.normalize('NFD', t.lower())
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    t = t.replace('æ', 'ae').replace('œ', 'oe').replace('j', 'i').replace('coel', 'cael').replace('y', 'i')
    t = re.sub(r'[^a-z0-9]+', ' ', t)
    return t.strip()

def slug(t):
    t = unicodedata.normalize('NFD', t.lower())
    t = ''.join(c for c in t if not ('̀' <= c <= 'ͯ'))
    return re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', t))

# ---------------------------------------------------------------- the library
POOL = {}  # kind -> [(norm, hash, title)]
lib = json.load(open(os.path.join(ROOT, 'data', 'library.json')))
LIBKIND = {'Introits': 'in', 'Graduals': 'gr', 'Alleluias': 'al', 'Tracts': 'tr', 'Sequences': 'se', 'Offertories': 'of',
           'Communions': 'co', 'Kyriale: Mass Ordinary': 'ky', 'Antiphons': 'an', 'Hymns': 'hy', 'Responsories': 're', 'Canticles': 'ca'}
for g in lib[0]['subs']:
    k = LIBKIND.get(g['group'])
    if not k: continue
    for it in g.get('items', []):
        POOL.setdefault(k, []).append((norm(it['title']), slug(it['title']), it['title']))
for k in LIBKIND.values():
    for it in json.load(open(os.path.join(ROOT, 'chant', k + '.json')))['items']:
        POOL.setdefault(k, []).append((norm(it['title']), 'chant:%s:%s' % (k, slug(it['title'])), it['title']))

MISS = []
def find(kind, inc):
    n = norm(inc)
    cands = POOL.get(kind, [])
    for c in cands:
        if c[0] == n: return c
    for c in cands:  # the library title is longer than the incipit
        if c[0].startswith(n + ' ') : return c
    for c in cands:  # the incipit is longer than a short library title ("Exsurge")
        if len(c[0]) >= 7 and n.startswith(c[0] + ' '): return c
    MISS.append((kind, inc))
    return None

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

def resolve(lst):
    out, seen = [], set()
    for kind, inc in lst:
        c = find(kind, inc)
        if c and c[1] not in seen:
            seen.add(c[1]); out.append([kind, c[1], c[2]])
    return out

data = {'t': {k: resolve(v) for k, v in TEMPORAL.items()},
        'f': {k: [r, resolve(v)] for k, (r, v) in SANCTORAL.items()},
        's': {k: resolve(v) for k, v in SEASON.items()}}
open(os.path.join(ROOT, '..', 'liturgy.json'), 'w').write(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
if '-v' in sys.argv:
    for m in MISS: print('not in the library:', m)
print('found', sum(len(v) for v in data['t'].values()) + sum(len(v[1]) for v in data['f'].values()), 'missing', len(MISS))
for k, v in data['t'].items():
    if not v: print('EMPTY', k)
