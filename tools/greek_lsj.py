import re,glob,json,unicodedata,html
D='/home/claude/gcelano/lsj_greekunicode/'
nfc=lambda s: unicodedata.normalize('NFC',s)
out={}
for f in sorted(glob.glob(D+'grc.lsj.perseus-eng*.xml')):
    t=open(f,encoding='utf-8').read()
    for m in re.finditer(r'<entryFree id="([^"]*)" key="([^"]*)"[^>]*>(.*?)</entryFree>',t,re.S):
        eid,key,body=m.groups()
        key=nfc(html.unescape(key))
        # only from the first sense on
        i=body.find('<sense')
        sense=body[i:] if i>=0 else ''
        trs=[]
        for x in re.finditer(r'<tr[ >][^>]*>?(.*?)</tr>',sense,re.S):
            s=re.sub(r'<[^>]+>','',x.group(1)); s=re.sub(r'\s+',' ',html.unescape(s)).strip(' ,;:.()')
            if not s or re.search(r'[^\x00-\x7f]',s) or len(s)>40: continue
            if s not in trs: trs.append(s)
            if len(trs)>=3: break
        g=re.search(r'<gen [^>]*>([^<]*)</gen>',body)
        k2=re.sub(r'\d+$','',key)
        out.setdefault(k2,[]).append({'tr':trs,'gen':g.group(1) if g else '','n':len(body),'id':eid})
json.dump(out,open('/home/claude/gw/lsj.json','w'),ensure_ascii=False)
print(len(out))
