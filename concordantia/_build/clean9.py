# 2026-12-11: the interval topics keep only passages that explain the interval (its ratio, what it is made of,
# a definition or a name it is given, its species, whether it is perfect or imperfect), not those that only name it.
# Applies to data/*.json and data/index.json; an entry with no passage left is removed. Idempotent.
import json,os,re,sys,unicodedata
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'..','data')
TOPICS=['octave','fifth','thirds-sixths','unison','semitones']
sys.path.insert(0,H); from filter7 import EXPLAINS
EXPL=re.compile(EXPLAINS)
def norm(s):
    s=unicodedata.normalize('NFKD',s.lower()); s=''.join(c for c in s if not unicodedata.combining(c))
    return s.replace('v','u').replace('j','i').replace('æ','ae').replace('œ','oe')
idx=json.load(open(os.path.join(D,'index.json'),encoding='utf8'))
removed=0; gone=0
for c in sorted({k.split('/')[0] for k in idx}):
    p=os.path.join(D,c+'.json'); d=json.load(open(p,encoding='utf8')); ch=False
    for i,h in d.items():
        for t in TOPICS:
            if t not in h: continue
            keep=[q for q in h[t] if EXPL.search(norm(q[2]))]
            if len(keep)==len(h[t]): continue
            removed+=len(h[t])-len(keep); ch=True
            if keep: h[t]=keep
            else: del h[t]; idx[c+'/'+i].pop(t,None); gone+=1
    if ch: json.dump(d,open(p,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
json.dump(idx,open(os.path.join(D,'index.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('passages removed',removed,'entries removed',gone)
