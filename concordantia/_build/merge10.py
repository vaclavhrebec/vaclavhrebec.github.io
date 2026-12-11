# 2026-12-11: give the two thin diminution topics the TML passages that are already stored under other topics,
# and drop one false hit ("verbulis", little words, in Herbenus). Re-running changes nothing.
import json,os,re
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'..','data')
idx=json.load(open(os.path.join(D,'index.json'),encoding='utf8'))
PICK = {  # (century, text): {new topic: regex that the stored passage must match}
 ('14th','PETCOM'): {'verbula': r'floribus|flores|diminutionem ordinariam'},
 ('14th','MURARSC'): {'verbula': r'dividi|dividere', 'contrapunctus-diminutus': r'dividi|dividere'},
 ('14th','QUAPRIB3'): {'verbula': r'floreri|floratura|frangi'},
 ('14th','QUAPRIB4'): {'verbula': r'floritura|fractionibus'},
 ('14th','QUAPRIA4_MLBL4909'): {'verbula': r'floratura|fractionibus'},
 ('15th','ANOODAO'): {'dim-15': r'tactus|tangendi|tanges|Tactus'},
 ('15th','ANOOPAO'): {'dim-15': r'tactus|ars tangendi'},
}
n=0; cent={}
for (c,k),tops in PICK.items():
    if c not in cent: cent[c]=json.load(open(os.path.join(D,c+'.json'),encoding='utf8'))
    d=cent[c][k]; seen=set(); 
    for t,rx in tops.items():
        got=[]
        for qs in d.values():
            for q in qs:
                if re.search(rx,q[-1]) and q[-1] not in seen: seen.add(q[-1]); got.append(q)
        seen=set()
        if got and t not in d:
            d[t]=got; idx[c+'/'+k][t]=round(10*len(got),1); n+=len(got)
# the false hit
c='15th'; cent.setdefault(c,json.load(open(os.path.join(D,c+'.json'),encoding='utf8')))
if 'verbula' in cent[c].get('HERDEN',{}): del cent[c]['HERDEN']['verbula']; idx['15th/HERDEN'].pop('verbula',None)
json.dump(idx,open(os.path.join(D,'index.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
for c,d in cent.items(): json.dump(d,open(os.path.join(D,c+'.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(n,'passages added')
