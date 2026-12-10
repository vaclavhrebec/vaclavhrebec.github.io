# Adds the eleven topics of the 2026-12-10 batch (regex6.py) to ../data/index.json and ../data/<century>.json.
# Input: the JSON written by scan6.js, which runs quotes2.py's parsing, thresholds and passage choice in a browser
# on the TML host (the TML host is not reachable from the build machine). Usage: python3 merge6.py scan.json
# Only the eleven topic keys are written; every existing topic and passage is left as it is. Re-running is idempotent.
import json,os,sys
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'..','data')
sys.path.insert(0,H); from regex6 import REGEX

# Hits read by hand and rejected (the word matches, the topic does not).
DROP = {
 "chiavette": {"9th-11th/ODORE","9th-11th/ODOREG",            # Odo's abacus: 'transpone' in arithmetic
               "15th/ANOBRI","15th/ANOBRIG","15th/WFANON4"},  # mensural 'transpositio' of notes, not of modes
 "legislation": {"13th/PEPESUM","14th/MURSUM","14th/ANOOXO",  # no passage / citations of decretals on other matters
               "9th-11th/JOHDEM","9th-11th/JOHMU","9th-11th/JOHMUS","15th/ANOMCOMP_MSAVI44","15th/CONNOV",  # Pope Gregory composing chant
               "9th-11th/ODOTO","9th-11th/ODOTON","15th/GALRC2","15th/GALRITS2","16th/ANOCMU",
               "15th/BURMUS1","16th/ORNMUS1","15th/FULMUS1"},  # popes praising or approving music, no legislation
 "parody": {"14th/MURMUS","16th/BEUERO1","17th/DONIDE_MBMID-32","16th/VANREM"},  # 'parodiare', ancient or literary parody
 "polychoral": {"15th/ANO11TDM","15th/ANO11TRA","15th/ANOAPC","15th/ANODCP","15th/ANODVC","15th/WFANON4","15th/PAUTRA",  # 'chorus' = voice part
               "15th/ANOPRO","15th/SZAMUS","15th/UGODEC1A","16th/COCTET3","16th/LIBDEM"},  # antiphonal psalmody, not divided choirs
 "grocheio-forms": {"16th/AARIH2"},                            # 'b rotundi cantilena'
}

scan=json.load(open(sys.argv[1],encoding='utf8'))
idx=json.load(open(os.path.join(D,'index.json'),encoding='utf8'))
cent={}
def C(c):
    if c not in cent: cent[c]=json.load(open(os.path.join(D,c+'.json'),encoding='utf8'))
    return cent[c]
before=sum(len(v) for c in idx and {k.split('/')[0] for k in idx} for t in C(c).values() for k2,v in t.items() if k2 in REGEX)
# clear earlier runs of this batch so the merge is idempotent
for key,h in idx.items():
    for t in REGEX: h.pop(t,None)
for c in cent.values():
    for t in c.values():
        for k in REGEX: t.pop(k,None)
added={};n=0
for key,tops in sorted(scan.items()):
    c,i=key.split('/')
    assert key in idx,key
    for t,(score,qs) in tops.items():
        assert t in REGEX,t
        if not qs or key in DROP.get(t,()): continue
        idx[key][t]=score
        C(c).setdefault(i,{})[t]=[list(q) for q in qs]
        added[t]=added.get(t,0)+1; n+=len(qs)
json.dump(idx,open(os.path.join(D,'index.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
for c,d in cent.items(): json.dump(d,open(os.path.join(D,c+'.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('texts per topic',dict(sorted(added.items())),'passages',n,'(before',before,')')
