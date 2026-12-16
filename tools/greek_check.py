import re,glob,json,unicodedata,html
nfc=lambda s: unicodedata.normalize('NFC',s)
sel=json.load(open('/home/claude/gw/sel.json'))
ALIAS={'παιδιά':'παιδιή','ὑπήκοος':'ὑπήκους','πανταχῇ':'πανταχῆ'}
gl={}
for i in range(10):
    for l in open(f'/home/claude/gw/gl/{i}.txt',encoding='utf-8').read().split('\n'):
        if '|' in l:
            a,b=l.split('|',1); a=ALIAS.get(a,a); gl[nfc(a)]=b.strip()
need={nfc(x['l']) for x in sel if nfc(x['l']) in gl}
text={}
for f in sorted(glob.glob('/home/claude/gcelano/lsj_greekunicode/grc.lsj.perseus-eng*.xml')):
    t=open(f,encoding='utf-8').read()
    for m in re.finditer(r'<entryFree id="[^"]*" key="([^"]*)"[^>]*>(.*?)</entryFree>',t,re.S):
        k=nfc(re.sub(r'\d+$','',html.unescape(m.group(1))))
        if k in need:
            s=re.sub(r'<[^>]+>',' ',m.group(2)); s=html.unescape(s).lower()
            text[k]=text.get(k,'')+' '+s
STOP=set('the and with that this from into upon some one his her their who what which for not very also often more most than have been being'.split())
bad=[];nolsj=[]
for l in need:
    toks=[w for w in re.findall(r'[a-z]{4,}',gl[l].lower()) if w not in STOP]
    if not toks: continue
    if l not in text: nolsj.append(l); continue
    stems=[w[:max(4,len(w)-2)] for w in toks]
    if not any(s in text[l] for s in stems): bad.append(l)
json.dump({'bad':bad,'nolsj':nolsj},open('/home/claude/gw/check.json','w'),ensure_ascii=False)
print(len(need),len(bad),len(nolsj))
print('; '.join(f'{l}={gl[l]}' for l in bad))
print('NOLSJ',' '.join(nolsj))
