# Rebuild tree.js from tree.py, works.py and vernacular.py (no TML download needed: the TML keys come from data/index.json).
import json,re,os,sys
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from works import W
from tree import TREE
import vernacular as V
import sources2 as S
import sources3 as S3
import sources4 as S4
import sources4q as S4Q
import sources4r as S4R
import sources5 as S5
import sources6 as S6
import sources9 as S9
keys=list(json.load(open(os.path.join(H,'..','data','index.json'))).keys())
W=dict(W); W.update(V.WORKS)
for _k in S.WORKS: assert _k not in W,('duplicate work id',_k)
W.update(S.WORKS)
for _k in S3.WORKS: assert _k not in W,('duplicate work id',_k)
W.update(S3.WORKS)
for _k in S4.WORKS: assert _k not in W,('duplicate work id',_k)
W.update(S4.WORKS)
for _k in S5.WORKS: assert _k not in W,('duplicate work id',_k)
W.update(S5.WORKS)
for _k in S6.WORKS: assert _k not in W,('duplicate work id',_k)
W.update(S6.WORKS)
import sources10 as S10   # 2026-12-11: the thin diminution topics
for _k in S10.WORKS: assert _k not in W,('duplicate work id',_k)
W.update(S10.WORKS)
import sources12 as S12
for _k in S12.WORKS: assert _k not in W,('duplicate work id',_k)
W.update(S12.WORKS)
import sources13 as S13   # 2026-12-13: 1,000 catalogue entries
for _k in S13.WORKS: assert _k not in W,('duplicate work id',_k)
W.update(S13.WORKS)
import sources14 as S14   # 2026-12-15: passages from the catalogue13 books
import sources11 as S11   # 2026-12-11: four new top-level topics
works={}
for k,v in W.items():
    a,t,y,d,p,ctx,spec=v[:7]; q=v[7] if len(v)>7 else f"{a} {t}"
    files=[]
    if spec.startswith('re:'):
        rx=re.compile(spec[3:]); files=[x for x in keys if rx.search(x)]
        if not files: print('NO TML for',k,spec)
    works[k]={"a":a,"t":t,"y":y,"d":d,"p":p,"ctx":ctx,"tml":files,"q":q}
    if k in S5.URLS: works[k]["u"]=S5.URLS[k]
    if k in S12.URLS: works[k]["u"]=S12.URLS[k]
    if k in S13.URLS: works[k]["u"]=S13.URLS[k]
def find(ns,i):
    for n in ns:
        if n['id']==i: return n
        r=find(n['c'],i)
        if r: return r
def lists(ns):
    for n in ns: n['s']=[list(x) for x in n['s']]; lists(n['c'])
lists(TREE)
import regex6 as R6
IDX=json.load(open(os.path.join(H,'..','data','index.json')))
HASDATA={t for h in IDX.values() for t in h}
for par,i,l,a,d in V.NEW_NODES+S.NEW_NODES+S3.NEW_NODES+S4.NEW_NODES+S6.NEW_NODES:
    P=find(TREE,par); assert P,par; assert not find(TREE,i),i
    q=R6.REGEX.get(i) if i in HASDATA else None   # the 2026-12-10 topics show TML passages once merge6.py has added them
    P['c'].append({"id":i,"l":l,"a":a,"d":d,"s":[],"q":q,"c":[]})
import regex7 as R7   # 2026-12-11: new topics with TML passages only, and vocabulary for topics that had none
for par,i,l,a,d,q in R7.NEW_NODES:
    if i not in HASDATA: continue   # a vocabulary that found nothing makes no topic
    P=find(TREE,par); assert P,par; assert not find(TREE,i),i
    P['c'].append({"id":i,"l":l,"a":a,"d":d,"s":[],"q":q if i in HASDATA else None,"c":[]})
import regex8 as R8   # second batch of 2026-12-11
for par,i,l,a,d,q in R8.NEW_NODES:
    if i not in HASDATA: continue   # a vocabulary that found nothing makes no topic
    P=find(TREE,par); assert P,par; assert not find(TREE,i),i
    P['c'].append({"id":i,"l":l,"a":a,"d":d,"s":[],"q":q if i in HASDATA else None,"c":[]})
for par,i,l,a,d,q in S12.NODES:
    P=find(TREE,par); assert P,par; assert not find(TREE,i),i
    P['c'].append({"id":i,"l":l,"a":a,"d":d,"s":[],"q":None,"c":[]})
for i,l,a,d in S11.TOPS:
    assert not find(TREE,i),i; TREE.append({"id":i,"l":l,"a":a,"d":d,"s":[],"q":None,"c":[]})
for par,i,l,a,d,q in S11.NODES:
    P=find(TREE,par); assert P,par; assert not find(TREE,i),i
    P['c'].append({"id":i,"l":l,"a":a,"d":d,"s":[],"q":q if i in HASDATA else None,"c":[]})
for par,i,l,a,d in S13.NEW:
    P=find(TREE,par); assert P,par
    if not find(TREE,i): P['c'].append({"id":i,"l":l,"a":a,"d":d,"s":[],"q":None,"c":[]})
def _detach(ns,i):
    for k,n in enumerate(ns):
        if n['id']==i: return ns.pop(k)
        r=_detach(n['c'],i)
        if r: return r
for i,par in S11.MOVE:
    n=_detach(TREE,i); assert n,i; P=find(TREE,par); assert P,par
    if par in [x[0] for x in S11.TOPS] or par=='mass': P['c'].insert(0,n) if i in ('genres','parody') else P['c'].append(n)
for i,q in S10.QFLAG.items():
    n=find(TREE,i); assert n,i
    if i in HASDATA and not n['q']: n['q']=q
for i,q in R7.EXISTING.items():
    n=find(TREE,i); assert n,i
    if i in HASDATA and not n['q']: n['q']=q
for nid,wid,note,qs in V.ADD+[(n,w,t,[]) for n,w,t in S.ADD+S3.ADD+S4.ADD+S5.ADD]+[(n,w,t or '',q) for n,w,t,q in S4Q.ADD+S4R.ADD+S6.ADD+S9.ADD+S10.ADD]+[(n,w,t,[]) for n,w,t in S11.ADD+S12.ADD+S13.ADD]:
    n=find(TREE,nid); assert n,nid; assert wid in works,wid
    qs=[list(x) for x in qs]
    for s in n['s']:
        if s[0]==wid:
            if qs: (s.append(qs) if len(s)==2 else s[2].extend(qs))
            break
    else: n['s'].append([wid,note]+([qs] if qs else []))
for nid,wid,note,qs in S14.ADD:
    n=find(TREE,nid); assert n,nid
    e=next(s for s in n['s'] if s[0]==wid)
    e[1]=note
    if len(e)==2: e.append([list(x) for x in qs])
    else: e[2].extend(list(x) for x in qs)
def _other(ns):
    for n in ns:
        for s in n['s']:
            if s[0] in S14.QUOTED and s[1]==S13.NOTE: s[1]=S14.OTHER
        _other(n['c'])
_other(TREE)
ids=set()
def walk(n):
    assert n['id'] not in ids,n['id']; ids.add(n['id'])
    for s in n['s']: assert s[0] in works,(n['id'],s[0])
    out={"id":n['id'],"l":n['l'],"a":n['a'],"d":n['d'],"s":[list(s) for s in n['s']],"c":[walk(c) for c in n['c']]}
    if n['q']: out["hasq"]=1
    return out
tree=[walk(n) for n in TREE]
with open(os.path.join(H,'..','tree.js'),'w') as f:
    f.write("/* Concordantia topic tree and works. Generated from _build/tree.py, works.py and vernacular.py by build2.py. */\n")
    f.write("const TREE="+json.dumps(tree,ensure_ascii=False,separators=(',',':'))+";\n")
    f.write("const WORKS="+json.dumps(works,ensure_ascii=False,separators=(',',':'))+";\n")
print(len(ids),'nodes',len(works),'works', sum(len(s[2]) for n in ids for s in find(TREE,n)['s'] if len(s)>2),'quotes')
