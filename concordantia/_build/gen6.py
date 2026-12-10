# Generates sources6.py (batch of 2026-12-10): eleven new topics, their treatises, and Latin passages
# copied verbatim from the TML transcriptions already in ../data (no retyping).
import json,re,pprint

# New works. Those with a TML spec link to the TML text; the others have no TML text.
WORKS = {
"guido-prol":("Guido of Arezzo","Prologus in antiphonarium",1026,"c. 1025–28","Arezzo","The prologue to Guido's antiphoner: neumes set on lines and spaces a third apart, with lettered and coloured lines.","re:^9th-11th/GUIPRO$",'Guido Prologus in antiphonarium'),
"dispos":("Anonymous","Discantus positio vulgaris",1230,"c. 1230","Paris","One of the earliest rules of measured discant, preserved by Jerome of Moravia; it names the hocket among the kinds of discant.","re:^13th/DISPOS$",'Discantus positio vulgaris'),
"marchetto-pom":("Marchetto da Padova","Pomerium in arte musicae mensuratae",1319,"c. 1318–19","Italy","The foundation of Italian trecento notation: the breve divided into two, three, six, nine or twelve parts, 'via naturae' against the French 'via artis'.","re:^14th/MARPOM$",'Marchetto Pomerium in arte musicae mensuratae'),
"ano7-man":("Anonymous","De diversis maneriebus in musica mensurabili",1340,"14th c.","France","A short treatise on mensural 'manners', with letters S, N, O and D marking senaria, novenaria, octonaria and duodenaria.","re:^14th/ANO7DED$",'De diversis maneriebus in musica mensurabili'),
"prosdocimo-ytal":("Prosdocimo de' Beldomandi","Tractatus practice cantus mensurabilis ad modum Ytalicorum",1412,"1412","Padua","The last account of the Italian system of notation, written when Italians were already giving it up for the French.","re:^15th/PROTRAY$",'Prosdocimo Tractatus practice cantus mensurabilis ad modum Ytalicorum'),
"prosdocimo-plana":("Prosdocimo de' Beldomandi","Tractatus plane musice",1412,"1412","Padua","Prosdocimo's manual of plainchant: the gamut, the clefs and solmisation.","re:^15th/PROPLA$",'Prosdocimo Tractatus plane musice'),
"monetarius":("Stephanus Monetarius","Epitoma utriusque musicae practicae",1515,"1515","Kraków","A Kraków primer of plainchant and mensural music, with a chapter on transposing the clefs.","re:^16th/MONEPI$",'Monetarius Epitoma utriusque musicae practicae'),
"hofmann-ton":("Eucharius Hofmann","Doctrina de tonis seu modis musicis",1582,"1582","Greifswald","A treatise on the modes for Lutheran schools, with their transposition.","re:^16th/HOFDOC$",'Hofmann Doctrina de tonis seu modis musicis'),
"calvisius-ex":("Seth Calvisius","Exercitationes musicae duae",1600,"1600","Leipzig","Two essays: on the modes and on the beginning and progress of music.","re:^17th/CALVEX$",'Calvisius Exercitationes musicae duae'),
"docta":("Pope John XXII","Docta sanctorum patrum (decretal)",1324,"1324–25","Avignon","The papal decretal against the new mensural style in the liturgy: hockets, motets on vernacular texts and notes broken into semibreves and minims; simple consonances over the chant are allowed.","",'John XXII Docta sanctorum patrum'),
"quevedo":("Bartolomé de Quevedo","Commentary on the decretal Docta sanctorum of John XXII",1570,"after 1563","Spain","A Spanish canonist reads the 14th-century decretal against the music of his own day, joining it to the decree of Trent.","re:^16th/QUECOM$",'Quevedo commentary Docta sanctorum John XXII'),
"trent":("Council of Trent","Decretum de observandis et evitandis in celebratione missarum (Session XXII)",1562,"1562","Trent","The council's short decree: nothing lascivious or impure, whether by organ or by singing, is to be mixed into the music of the Mass.","",'Council of Trent Session XXII decree music'),
}

NEW_NODES = [
("organum","hocket","Hocket (hoquetus)","hoquetus, hoketus, ochetus, oketus, truncatio, Hoquetus, hoquet, hocket",
  "Discant 'truncated' into alternating notes and rests between voices: one of Franco's kinds of discant, described by Jacobus and Grocheio and condemned by John XXII."),
("rhythm","rests","Rests (pausae)","pausa, pausatio, suspirium, Pause, silence, Pausen",
  "How rests are written and measured, from the rests that mark the rhythmic modes to those of the Ars nova."),
("rhythm","trecento-notation","Trecento notation: Marchetto's divisiones","divisio, senaria, novenaria, octonaria, duodenaria, via naturae, via artis, ars ytalica, italienische Notation",
  "The Italian system of the 14th century: the breve divided into parts, with letters for each division, set against the French way."),
("pitch","clefs","Clefs and the staff","clavis signata, claves signatae, linea, spatium, Schlüssel, Notenlinien, clé, portée, coloured lines",
  "Guido's lines and spaces, the red F line and the yellow C line, and the lettered clefs that grew out of them."),
("modes","chiavette","Chiavette and transposing the modes","chiavette, high clefs, transpositio, transposition, Transposition, Hochschlüssel, tonus transpositus",
  "Modes transposed by a fourth or fifth, and the high clefs that told singers and organists to sing or play a piece lower."),
("counterpoint","polychoral","Polychoral music (cori spezzati)","cori spezzati, coro battente, Mehrchörigkeit, double choir, salmi spezzati, polychoralité",
  "Music for two or more separated choirs, from Willaert's psalms to the Venetian and German practice."),
("counterpoint","parody","Parody (missa ad imitationem)","missa ad imitationem, missa super, parody mass, Parodiemesse, messe parodie",
  "Masses built on the whole texture of a motet, madrigal or chanson, and how theorists taught it."),
("counterpoint","grocheio-forms","Grocheio's secular forms","cantus coronatus, ductia, stantipes, estampie, cantilena rotunda, cantus gestualis, musica vulgaris",
  "Johannes de Grocheio's account of the music of Paris around 1300: the songs and instrumental forms of the city."),
("chant","legislation","Church legislation on music","Docta sanctorum, Council of Trent, Konzil von Trient, Kirchenrecht, decretal, Extravagante",
  "Decrees of popes and councils on polyphony and its use in the liturgy, from John XXII to Trent."),
("super-librum","falsobordone","Falsobordone","falsobordone, fabordón, faux-bourdon, falso bordone, psalm-tone harmonisation",
  "Psalms recited in plain chords over the psalm tone, in Italy and Spain from the late 15th century."),
("instruments","scordatura","Scordatura and tuning instruments","scordatura, accordatura, Stimmung, Umstimmung, accord des instruments, tuning",
  "How strings and keyboards are tuned, and the altered tunings of lutes, viols and violins."),
]

# (topic, work, note, [(TML key, topic in data, index)])
SEL = [
("hocket","franco","Discant is divided into simple, truncated (the hocket) and copulated.",[("13th/FRAACM","notre-dame",0)]),
("hocket","dispos","The hocket among the kinds of discant.",[("13th/DISPOS","notre-dame",0)]),
("hocket","jacobus","Book VII: the truncated discant, called hocket.",[("14th/JACSM7","notre-dame",2)]),
("hocket","grocheo","The parts of a hocket.",[("14th/GRODEM","notre-dame",2)]),
("hocket","handlo","Franco's rule holds in hockets and many motets.",[("14th/HANREG","notre-dame",0)]),
("hocket","docta","Condemns singers who break the melodies with hockets.",[]),
("rests","franco","The proper rests of each mode.",[("13th/FRAACM","franconian",2),("13th/FRAACM","rhythmic-modes",0)]),
("rests","odington","Book VI: the proper rest of each mode.",[("14th/ODIDES","franconian",2)]),
("rests","marchetto-pom","Which rests answer to the divisions of the breve.",[("14th/MARPOM","metre",0)]),
("rests","tinctoris-not","The treatise on notes and rests: the value of a rest under major and minor prolation.",[("15th/TINTDN","ars-nova",1)]),
("rests","gaffurius","Mensural music is written in notes, in rests, in signs or in canons.",[("15th/GAFPM2","imitation",1)]),
("rests","vitry","The rests of the Ars nova among the new note values.",[]),
("trecento-notation","marchetto-pom","The six-part division of the breve 'via naturae', and the French way.",[("14th/MARPOM","metre",1),("14th/MARPOM","ars-nova",0)]),
("trecento-notation","prosdocimo-ytal","The Italian art against the French, and the letters for each division.",[("15th/PROTRAY","national-styles",0),("15th/PROTRAY","just",2)]),
("trecento-notation","ano7-man","Letters mark the senaria, novenaria, octonaria and duodenaria.",[("14th/ANO7DED","just",2)]),
("trecento-notation","marchetto","Marchetto's other treatise, on plainchant; the Pomerium applies its division of the tone to time.",[]),
("clefs","guido-prol","Letters set on the lines, and two colours, yellow and red.",[("9th-11th/GUIPRO","monochord",0),("9th-11th/GUIPRO","monochord",1),("9th-11th/GUIPRO","neumes",2)]),
("clefs","prosdocimo-plana","The clefs as keys that open the way into any chant.",[("15th/PROPLA","gamut",1)]),
("clefs","monetarius","Two kinds of transposition: of the clefs and of the melody.",[("16th/MONEPI","gamut",1)]),
("clefs","guido-micr","Guido's teaching of lines and letters, the background of the staff.",[]),
("chiavette","wollick","Book III: how rarely the modes are transposed to b natural.",[("16th/WOLENC3","modes",1)]),
("chiavette","hofmann-ton","Transposing a mode by a fifth, and what goes wrong if it is done badly.",[("16th/HOFDOC","eight",2),("16th/HOFDOC","mi-contra-fa",2)]),
("chiavette","calvisius-ex","The hypoionian in its regular and its transposed system.",[("17th/CALVEX","twelve",1)]),
("chiavette","zarlino","Book IV: the modes in their regular and transposed positions.",[]),
("chiavette","praetorius","Syntagma III: pieces in high clefs to be transposed down by organists and players.",[]),
("chiavette","banchieri","Transpositions for the organist accompanying the choir.",[]),
("polychoral","zarlino","Book III: how to write the divided psalms (salmi spezzati) for two choirs.",[]),
("polychoral","praetorius","Syntagma III: the placing and performing of several choirs with instruments.",[]),
("polychoral","banchieri-1595","Double-choir music with an organ part for both choirs.",[]),
("parody","cerone","Book XII: composing a mass on the music of a motet, madrigal or chanson.",[]),
("parody","vicentino","Book IV: making masses on motets, madrigals and chansons.",[]),
("grocheio-forms","grocheo","The cantus coronatus, also called simple conductus; ductia and stantipes, and the instrumental estampie.",[("14th/GRODEM","notre-dame",1)]),
("legislation","docta","The decretal against the new art of measured music in the liturgy.",[]),
("legislation","quevedo","A commentary on Docta sanctorum, joined to the decree of Trent.",[("16th/QUECOM","medicine",0),("16th/QUECOM","notre-dame",0),("16th/QUECOM","consonance",1),("16th/QUECOM","imitation",1)]),
("legislation","trent","Session XXII: nothing lascivious or impure in the music of the Mass.",[]),
("falsobordone","quevedo","Psalms and hymns sung in fabordones.",[("16th/QUECOM","faburden",0)]),
("scordatura","praetorius","Syntagma II: the tunings of the instruments of his day.",[]),
("scordatura","mersenne","The tunings of lutes, viols and violins, and their altered tunings.",[]),
("scordatura","rousseau-viole","How to tune the viol.",[]),
("scordatura","jambe","The violin family tuned in fifths.",[]),
("scordatura","denis","Tuning the harpsichord in quarter-comma meantone.",[]),
("scordatura","mace","The tunings of the lute, old and new.",[]),
("scordatura","bottrigari","Why instruments of different kinds are hard to bring into tune together.",[]),
]

# Passages already published under other topics that also belong here: (topic, work, note, [(where, text, url)])
import vernacular as V
EXTRA = [("falsobordone","cerone","Book XII, ch. 14: in Spain psalms are sung only in fabordones.",
          [q for n,w,t,qs in V.ADD if n=="faburden" and w=="cerone" for q in qs if "Fabordones" in q[1]])]

TB="https://lightseagreen-dog-349934.hostingersite.com/tml/"
cache={}
def D(c):
    if c not in cache: cache[c]=json.load(open(f'../data/{c}.json',encoding='utf8'))
    return cache[c]
out=[];skipped=[]
for node,wid,note,qs in SEL:
    Q=[]
    for key,top,n in qs:
        c,i=key.split('/')
        try: p=D(c)[i][top][n]
        except Exception: skipped.append((wid,key,top,n,'missing')); continue
        txt=re.sub(r'\s*\[[^\]]*staff\d\]\s*$','',p[2].strip())
        if len(txt)>620: skipped.append((wid,key,top,n,f'long {len(txt)}')); continue
        where=p[0]+(', '+p[1].strip().rstrip('.') if p[1].strip() else '')
        Q.append((where,txt,TB+key))
    out.append((node,wid,note,Q))
out+=EXTRA
with open('sources6.py','w',encoding='utf8') as f:
    f.write('# Batch of 2026-12-10: eleven new topics (generated by gen6.py). Passages copied verbatim from the TML transcriptions in ../data.\n')
    f.write('WORKS = '+pprint.pformat(WORKS,width=200,sort_dicts=False)+'\n')
    f.write('NEW_NODES = '+pprint.pformat(NEW_NODES,width=200)+'\n')
    f.write('ADD = '+pprint.pformat(out,width=200)+'\n')
print(len(out),'entries',sum(len(o[3]) for o in out),'passages; skipped',skipped)
