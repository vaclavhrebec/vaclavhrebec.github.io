# 2026-12-11: the new topics of sources11.py get the TML passages, already stored under other topics, that match their vocabulary.
# At most 4 passages per text and topic. Re-running changes nothing.
import json,os,re,sys
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'..','data'); sys.path.insert(0,H)
import sources11 as S
RX={i:re.compile(q,re.I) for _,i,_,_,_,q in S.NODES if q}
EX={i:re.compile(q,re.I) for i,q in S.EXCLUDE.items()}
idx=json.load(open(os.path.join(D,'index.json'),encoding='utf8'))
CENTS=["3rd-5th","6th-8th","9th-11th","12th","13th","14th","15th","16th","17th"]
n=0; per={}
for c in CENTS:
    f=os.path.join(D,c+'.json'); d=json.load(open(f,encoding='utf8'))
    for k,tops in d.items():
        for t,rx in RX.items():
            if t in tops: continue
            got=[]; seen=set()
            for qs in list(tops.values()):
                for q in qs:
                    if q[-1] in seen: continue
                    seen.add(q[-1])
                    if rx.search(q[-1]) and not (t in EX and EX[t].search(q[-1])): got.append(q)
            if got:
                got=got[:4]; tops[t]=got; idx[c+'/'+k][t]=round(10*len(got),1); n+=len(got); per[t]=per.get(t,0)+1
    json.dump(d,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
json.dump(idx,open(os.path.join(D,'index.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(n,'passages'); print(per)
