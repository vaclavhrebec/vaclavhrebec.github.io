# Adds the text-topic pairs found by scan7.js to ../data/index.json and ../data/<century>.json.
# Only pairs not already present are added; existing entries are never changed, so re-running adds nothing.
# Usage: python3 merge7.py scan7.json
import json,os,sys
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'..','data'); sys.path.insert(0,H)

# Hits read by hand and rejected (the word matches, the topic does not): {topic: {text key, ...}}
import re,unicodedata
import filter7 as F
def norm(s):
    s=unicodedata.normalize('NFKD',s.lower()); s=''.join(c for c in s if not unicodedata.combining(c))
    return s.replace('v','u').replace('j','i').replace('æ','ae').replace('œ','oe')
KEEP={t:re.compile(r) for t,r in F.KEEP.items()}
import ast   # hits rejected by hand in the 2026-12-10 batch stay rejected
DROP6=next(ast.literal_eval(n.value) for n in ast.parse(open(os.path.join(H,'merge6.py')).read()).body if isinstance(n,ast.Assign) and n.targets[0].id=='DROP')

scan=json.load(open(sys.argv[1],encoding='utf8'))
idx=json.load(open(os.path.join(D,'index.json'),encoding='utf8'))
cent={}
def C(c):
    if c not in cent: cent[c]=json.load(open(os.path.join(D,c+'.json'),encoding='utf8'))
    return cent[c]
added={};n=0
for key,tops in sorted(scan.items()):
    c,i=key.split('/'); assert key in idx,key
    for t,(score,qs) in tops.items():
        if t in F.DROP_TOPICS or (t in F.CENTURIES and c not in F.CENTURIES[t]): continue
        if t in KEEP: qs=[q for q in qs if KEEP[t].search(norm(q[2]))]
        if not qs or t in idx[key] or key in DROP6.get(t,()): continue
        idx[key][t]=score
        C(c).setdefault(i,{})[t]=[list(q) for q in qs]
        added[t]=added.get(t,0)+1; n+=len(qs)
json.dump(idx,open(os.path.join(D,'index.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
for c,d in cent.items(): json.dump(d,open(os.path.join(D,c+'.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(len(added),'topics', sum(added.values()),'text-topic entries', n,'passages')
print(dict(sorted(added.items(),key=lambda x:-x[1])))
