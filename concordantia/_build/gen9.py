# 2026-12-11: attaches to the topics of the 2026-12-10/11 batches every work of the Concordantia whose TML text has
# passages on the topic (data/index.json), so that the topic page shows the treatise as a card with its passages and the
# work page lists the topic. Writes sources9.py (ADD: node, work, note, []). Run after merge*/clean9, before build2.py.
import json,os,re,sys,pprint
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'..','data'); sys.path.insert(0,H)
import regex6,regex7,regex8
TOPICS=set(regex6.REGEX)|set(regex7.EXISTING)|{n[1] for n in regex7.NEW_NODES}|{n[1] for n in regex8.NEW_NODES}|{"alternatim"}
s=open(os.path.join(H,'..','tree.js'),encoding='utf8').read()
TREE=json.loads(s.split('const TREE=')[1].split(';\nconst WORKS=')[0]); WORKS=json.loads(s.split('const WORKS=')[1].rstrip().rstrip(';'))
have={}
def walk(ns):
    for n in ns: have[n['id']]={x[0] for x in n['s']}; walk(n['c'])
walk(TREE)
try:   # links made by an earlier run of this script do not count as already there
    import sources9
    for t,w,_,_ in sources9.ADD: have.get(t,set()).discard(w)
except ImportError: pass
idx=json.load(open(os.path.join(D,'index.json'),encoding='utf8')); cent={}
def C(c):
    if c not in cent: cent[c]=json.load(open(os.path.join(D,c+'.json'),encoding='utf8'))
    return cent[c]
def plural(n,w): return f"{n} {w}{'' if n==1 else 's'}"
ADD=[]
for t in sorted(TOPICS):
    if t not in have: continue
    for wid,w in sorted(WORKS.items(),key=lambda x:(x[1]['y'],x[0])):
        keys=[k for k in w.get('tml',[]) if t in idx.get(k,{})]
        if not keys or wid in have[t]: continue
        locs=[]; n=0
        for k in keys:
            c,i=k.split('/'); qs=C(c).get(i,{}).get(t,[])
            n+=len(qs); locs+=[q[0] for q in qs if q[0] and q[0] not in locs]
        if not n: continue
        where=', '.join(locs[:4])+(' …' if len(locs)>4 else '')
        ADD.append((t,wid,f"{plural(n,'passage')} in the TML text{' ('+where+')' if where else ''}.",[]))

# Works without a TML text, attached by hand (2026-12-11): (topic, work, note)
CURATED = [
("alternatim","cabezon","Versos on the psalm tones, Magnificat and Kyrie, for the organ to play between the sung verses."),
("alternatim","raison-livre","Organ masses and Magnificat versets for alternation with the choir."),
("alternatim","banchieri-concl","On the organ in the liturgy, including the verses it takes in turn with the choir."),
("alternatim","bona-divina","The history of psalmody, including the singing of the psalms by two alternating choirs."),
("office-hours","guidetti","The chants of the Office for the choir, after the Council of Trent."),
("office-hours","bona-divina","The psalmody of the Office: its history and practice."),
("chant-genres","medicea","The reformed gradual: the chants of the Mass in the Medicean edition."),
("gregory","pothier","Restores the chant from the manuscripts as the Gregorian tradition."),
("gregory","nivers-dissertation","The history of the Gregorian chant and its corruption."),
("greek-theorists","aristoxenus-elementa","The founding work of the Aristoxenian school: intervals judged by the ear."),
("greek-theorists","nicomachus","The Pythagorean manual of harmonics, a source of Boethius."),
("greek-theorists","ptolemy","Harmonics: reason and hearing together, and the tetrachord divisions."),
("greek-theorists","theon","The mathematics, including harmonics, needed for reading Plato."),
("greek-theorists","aristides","A comprehensive Greek treatise on music, education and the soul."),
("greek-theorists","bryennius","The last Byzantine summary of Greek harmonics."),
("ear","aristoxenus-elementa","The ear, not number, as the judge of intervals."),
("ear","ptolemy","Book I: reason and hearing as the two criteria of harmony."),
("liberal-arts","boethius","Book I: music as one of the four mathematical arts."),
("liberal-arts","cassiodorus","Music among the liberal arts of the Institutiones."),
("liberal-arts","martianus","Harmony as the last of the seven liberal arts at Philology's wedding."),
("fathers","augustine","Augustine's own treatise on rhythm and metre, and on number leading the soul to God."),
("fathers","cassiodorus","Cassiodorus's chapter on music, handed on to the Middle Ages."),
("fathers","isidore","Isidore's chapter on music in the Etymologies."),
("philosophers","theon","A Platonist's handbook of the mathematics behind Plato's dialogues."),
("octave","boethius","Books II–IV: the octave as the duple ratio 2:1."),
("fifth","boethius","Books II–IV: the fifth as the sesquialter ratio 3:2."),
("acoustics","mersenne","Sound, vibrating strings and the speed of sound."),
("acoustics","mersenne-harm","The Latin version: sound and its laws."),
("acoustics","kircher","The nature of sound, echo and acoustic devices."),
("acoustics","rameau-gen","Harmony derived from the resonance of the sounding body."),
("acoustics","tartini-trat","The third sound (terzo suono) and the physics of harmony."),
("harpsichord","couperin","The method of the French harpsichord: touch, fingering and ornaments."),
("harpsichord","danglebert","The table of ornaments for the harpsichord."),
("harpsichord","gasparini","Thoroughbass on the harpsichord."),
("theatre","arteaga-rivoluzioni","A history of Italian musical theatre."),
("war","fantini-imparare","Calls for the trumpet in war and the first trumpet sonatas."),
("pueri","guido-ep","Teaching boys to sing unknown chants with the syllables ut re mi."),
("pueri","coclico","A course in singing and composing for pupils."),
("pueri","morley","A dialogue between a master and his pupils."),
]
for t,w,note in CURATED:
    assert w in WORKS,w
    if t in have and w not in have[t] and not any(a==t and b==w for a,b,_,_ in ADD): ADD.append((t,w,note,[]))
with open(os.path.join(H,'sources9.py'),'w',encoding='utf8') as f:
    f.write('# Generated by gen9.py (2026-12-11): works attached to topics by their TML passages.\nADD = '+pprint.pformat(ADD,width=200)+'\n')
by={}
for t,w,_,_ in ADD: by[t]=by.get(t,0)+1
print(len(ADD),'work-topic links over',len(by),'topics'); print(sorted(by.items(),key=lambda x:-x[1])[:15])
