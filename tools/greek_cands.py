import re,glob,json,collections,unicodedata,os
T='/home/claude/perseusdl/treebank_data/v2.1/Greek/texts/'
nfc=lambda s: unicodedata.normalize('NFC',s)
HOMERIC=('tlg0012','tlg0020','tlg0013')
st=collections.defaultdict(lambda:{'w':0.0,'n':0,'pos':collections.Counter(),'g':collections.Counter(),'forms':collections.Counter(),'wk':set()})
for f in sorted(glob.glob(T+'*.xml')):
    wk=os.path.basename(f)[:7]
    wt=0.5 if wk in HOMERIC else 1.0
    t=open(f,encoding='utf-8').read()
    for m in re.finditer(r'<word [^>]*?form="([^"]*)" lemma="([^"]*)" postag="([^"]*)"',t):
        form,l,p=m.groups()
        if not l or len(p)<9: continue
        l=nfc(re.sub(r'\d+$','',l)); form=nfc(form)
        if p[0]=='u' or not re.search(r'[α-ωά-ῼ]',l.lower()): continue
        s=st[l]; s['w']+=wt; s['n']+=1; s['pos'][p[0]]+=1; s['wk'].add(wk)
        s['forms'][(form,p)]+=1
        if p[0] in 'na': s['g'][p[6]]+=1
rows=[]
for l,s in st.items():
    rows.append((l,s))
rows.sort(key=lambda r:-r[1]['w'])
out=[]
for i,(l,s) in enumerate(rows):
    out.append({'l':l,'w':round(s['w'],1),'n':s['n'],'pos':s['pos'].most_common(3),'g':s['g'].most_common(3),'nw':len(s['wk']),
      'forms':[[f,p,c] for (f,p),c in s['forms'].most_common(400)]})
json.dump(out,open('/home/claude/gw/lem.json','w'),ensure_ascii=False)
print(len(out))
