import re,glob,json,os,collections,unicodedata,statistics
nfc=lambda s: unicodedata.normalize('NFC',s)
T='/home/claude/perseusdl/treebank_data/v2.1/Greek/texts/'
OUT='/home/claude/vaclavhrebec.github.io/hellenika/data/'
os.makedirs(OUT,exist_ok=True)
sel=json.load(open('/home/claude/gw/sel.json'))
chk=json.load(open('/home/claude/gw/check.json'))
unver=set(chk['bad'])|set(chk['nolsj'])
ALIAS={'παιδιά':'παιδιή','ὑπήκοος':'ὑπήκους','πανταχῇ':'πανταχῆ'}
gl={}
for i in range(10):
    for l in open(f'/home/claude/gw/gl/{i}.txt',encoding='utf-8').read().split('\n'):
        if '|' in l:
            a,b=l.split('|',1); a=nfc(ALIAS.get(a,a)); gl[a]=b.strip()
ART={'m':'ὁ','f':'ἡ','n':'τό'}
TN={'p':'pres.','i':'impf.','f':'fut.','a':'aor.','r':'pf.','l':'plpf.','t':'fut. pf.'}
VN={'a':'act.','m':'mid.','p':'pass.','e':'m/p'}
ORDER='pifartl'
lines=[];rank={}
for x in sel:
    l=nfc(x['l'])
    if l not in gl: continue
    pos=x['pos'][0][0]
    if pos in 'ux-': continue
    forms=x['forms']
    info=''
    if pos=='n':
        g=x['g'][0][0] if x['g'] else ''
        c=collections.Counter()
        for f,p,n in forms:
            if p[0]=='n' and p[2]=='s' and p[7]=='g' and p[6]==g: c[f]+=n
        gen=c.most_common(1)[0][0] if c else ''
        info=(ART.get(g,'')+' '+gen).strip() if g in ART else gen
    elif pos=='a':
        got=[]
        for g in 'mfn':
            c=collections.Counter()
            for f,p,n in forms:
                if p[0]=='a' and p[2]=='s' and p[7]=='n' and p[6]==g and p[8]=='-': c[f]+=n
            got.append(c.most_common(1)[0][0] if c else '')
        m,f,n=got
        if m: 
            parts=[m]+([f] if f and f!=m else [])+([n] if n and n!=m else [])
            info=', '.join(parts)
    elif pos=='v':
        best={}
        for f,p,n in forms:
            if p[0]!='v': continue
            t,mo,v=p[3],p[4],p[5]
            if t=='-' or v=='-': continue
            if mo not in 'inps': continue
            key=(t,v)
            score=(mo=='i')*1000+n
            if key not in best or score>best[key][0]: best[key]=(score,f,mo)
        items=sorted(best.items(),key=lambda kv:(ORDER.find(kv[0][0]) if kv[0][0] in ORDER else 9, 'amep'.find(kv[0][1])))
        out=[]
        for (t,v),(s,f,mo) in items[:7]:
            out.append(f'{TN.get(t,t)} {VN.get(v,v)} {f}')
        info=' · '.join(out)
    rank[l]=len(lines)+1
    lines.append('|'.join([l,pos,gl[l],info,'' if l not in unver else '?']))
js='// Hellenika: 4,877 high-frequency Ancient Greek lemmas.\n// Lemma, part of speech and the attested forms come from the Ancient Greek Dependency Treebank 2.1 (Perseus; CC BY-SA 3.0).\n// English glosses were written for this app and automatically cross-checked against LSJ; "?" marks entries that could not be cross-checked.\n// Format: lemma|pos|gloss|forms|flag   (ordered by corpus frequency; line number = rank)\nwindow.GRC_VOCAB = `'+'\n'.join(lines)+'`;\n'
open(OUT+'vocab.js','w',encoding='utf-8').write(js)
print('vocab',len(lines),len(js)//1024,'KB')
json.dump(rank,open('/home/claude/gw/rank.json','w'),ensure_ascii=False)

# ---- readings
def sentences(fn):
    t=open(T+fn,encoding='utf-8').read()
    out=[]
    for m in re.finditer(r'<sentence ([^>]*)>(.*?)</sentence>',t,re.S):
        attr=m.group(1); sub=re.search(r'subdoc="([^"]*)"',attr)
        toks=[]
        for w in re.finditer(r'<word ([^>]*)/>',m.group(2)):
            a=dict(re.findall(r'(\w+)="([^"]*)"',w.group(1)))
            if 'form' not in a: continue
            toks.append(a)
        out.append((sub.group(1) if sub else '',toks))
    return out
def enc(toks):
    r=[]
    for a in toks:
        l=nfc(re.sub(r'\d+$','',a.get('lemma','')))
        r.append([nfc(a['form']),l,a.get('postag',''),a.get('relation',''),int(a['head'])-1 if a.get('head','0').isdigit() and a.get('head')!='0' else -1,int(a['id'])-1 if a.get('id','').isdigit() else 0])
    return r
SRC=[
 ('tlg0096.tlg002.opp-grc2.1-53.tb.xml','Aesop, Fabulae (ed. Chambry)',None,'fables'),
 ('tlg0012.tlg001.perseus-grc1.tb.xml','Homer, Iliad',(('1',0,8),('1',8,16),('6',0,0)),'Il.'),
]
def chunks(sents,maxw=95,minw=40,limit=None,start=0):
    res=[];cur=[];n=0
    for s in sents[start:]:
        w=len(s[1])
        if cur and n+w>maxw and n>=minw:
            res.append(cur);cur=[];n=0
            if limit and len(res)>=limit: break
        cur.append(s);n+=w
    if cur and (not limit or len(res)<limit): res.append(cur)
    return res
texts=[]
TOPIC={'Homer':'epic','Hesiod':'epic','Homeric':'epic','Herodotus':'hist','Thucydides':'hist','Polybius':'hist','Diodorus':'hist','Plutarch':'bio','Lysias':'orat','Plato':'phil','Apollodorus':'myth','Aesop':'fable','Sophocles':'drama','Aeschylus':'drama'}
def topic_of(src):
    for k,v in TOPIC.items():
        if src.startswith(k): return v
    return 'other'
def add(title,src,cite,ss):
    toks=[w for s in ss for w in s[1]]
    texts.append({'t':title,'a':src,'c':cite,'k':topic_of(src),'s':[enc(s[1]) for s in ss]})
# Aesop: one fable per reading, first 40
s=sentences('tlg0096.tlg002.opp-grc2.1-53.tb.xml')
by=collections.OrderedDict()
for sub,toks in s: by.setdefault(sub,[]).append((sub,toks))
for k,ss in list(by.items())[:45]:
    n=sum(len(x[1]) for x in ss)
    if n<12 or n>130: continue
    add(f'Fable {k}','Aesop, Fabulae (ed. Chambry)','Fab. '+k,ss)
PLAN=[
 ('tlg0012.tlg001.perseus-grc1.tb.xml','Homer, Iliad','Il. ',[70,160,320,440,120,260,400]),
 ('tlg0012.tlg002.perseus-grc1.tb.xml','Homer, Odyssey','Od. ',[70,200,340,420,110,250,380]),
 ('tlg0020.tlg001.perseus-grc1.tb.xml','Hesiod, Theogony','Th. ',[70,190,330,450]),
 ('tlg0020.tlg002.perseus-grc1.tb.xml','Hesiod, Works and Days','Op. ',[60,180,300,150,380]),
 ('tlg0013.tlg002.perseus-grc1.tb.xml','Homeric Hymn to Demeter','h.Cer. ',[80,220,150,300]),
 ('tlg0016.tlg001.perseus-grc1.1.tb.xml','Herodotus, Histories 1','Hdt. ',[80,150,300,430,120,260,400]),
 ('tlg0003.tlg001.perseus-grc1.1.tb.xml','Thucydides, Histories 1','Th. ',[80,160,300,430,140,280,420]),
 ('tlg0540.tlg001.perseus-grc1.tb.xml','Lysias 1, On the Murder of Eratosthenes','Lys. 1.',[70,160,300,420]),
 ('tlg0540.tlg014.perseus-grc1.tb.xml','Lysias 14, Against Alcibiades','Lys. 14.',[90,200,330]),
 ('tlg0540.tlg015.perseus-grc1.tb.xml','Lysias 15, Against Alcibiades II','Lys. 15.',[100,250]),
 ('tlg0540.tlg023.perseus-grc1.tb.xml','Lysias 23, Against Pancleon','Lys. 23.',[90,240]),
 ('tlg0059.tlg001.perseus-grc1.tb.xml','Plato, Euthyphro','Pl. Euthphr. ',[70,160,300,420,130,260]),
 ('tlg0007.tlg004.perseus-grc1.tb.xml','Plutarch, Life of Lycurgus','Plu. Lyc. ',[70,160,300,420,130,280]),
 ('tlg0007.tlg015.perseus-grc1.tb.xml','Plutarch, Life of Alcibiades','Plu. Alc. ',[90,200,340,430,140,270]),
 ('tlg0060.tlg001.perseus-grc3.11.tb.xml','Diodorus Siculus, Library 11','D.S. ',[80,170,320,440,120,260]),
 ('tlg0548.tlg001.perseus-grc1.1.1.1-1.4.1.tb.xml','Apollodorus, Library','Apollod. ',[70,160,300,150,350]),
 ('tlg0543.tlg001.perseus-grc1.tb.xml','Polybius, Histories 1','Plb. ',[80,160,300,420,130,270]),
 ('tlg0011.tlg002.perseus-grc2.tb.xml','Sophocles, Antigone','S. Ant. ',[70,160,300,130,260]),
 ('tlg0011.tlg004.perseus-grc1.tb.xml','Sophocles, Oedipus Tyrannus','S. OT ',[80,200,380]),
 ('tlg0011.tlg003.perseus-grc1.tb.xml','Sophocles, Ajax','S. Aj. ',[80,220,340]),
 ('tlg0011.tlg005.perseus-grc2.tb.xml','Sophocles, Electra','S. El. ',[80,220]),
 ('tlg0011.tlg001.perseus-grc2.tb.xml','Sophocles, Trachiniae','S. Tr. ',[80,200]),
 ('tlg0085.tlg005.perseus-grc1.tb.xml','Aeschylus, Agamemnon','A. Ag. ',[70,160,300,130,260]),
 ('tlg0085.tlg002.perseus-grc2.tb.xml','Aeschylus, Persians','A. Pers. ',[80,220,360]),
 ('tlg0085.tlg003.perseus-grc2.tb.xml','Aeschylus, Prometheus Bound','A. PV ',[80,250]),
 ('tlg0085.tlg004.perseus-grc2.tb.xml','Aeschylus, Seven against Thebes','A. Th. ',[80,200]),
 ('tlg0085.tlg006.perseus-grc2.tb.xml','Aeschylus, Libation Bearers','A. Ch. ',[80,220]),
 ('tlg0085.tlg007.perseus-grc1.tb.xml','Aeschylus, Eumenides','A. Eu. ',[80,240]),
 ('tlg0085.tlg001.perseus-grc2.tb.xml','Aeschylus, Suppliant Women','A. Supp. ',[80,200]),
]
def chunk_to(ss,target,start):
    cur=[];n=0;i=start
    while i<len(ss) and n<target:
        cur.append(ss[i]);n+=len(ss[i][1]);i+=1
    return cur,i
import subprocess
for fn,title,pre,sizes in PLAN:
    ss=sentences(fn);i=0
    for k,sz in enumerate(sizes):
        ch,i=chunk_to(ss,sz,i)
        if len(ch)==0 or sum(len(x[1]) for x in ch)<sz*0.6: break
        sub=ch[0][0]
        add(f'{title} (part {k+1})',title,pre+sub if sub else title,ch)
# level by median rank
def lemrank(l): return rank.get(l)
for t in texts:
    rs=[];tot=0;known=0;names=0
    for sent in t['s']:
        for w in sent:
            if w[2][:1]=='u': continue
            tot+=1
            r=lemrank(w[1])
            if r: known+=1; rs.append(r)
            elif w[1][:1].isupper(): names+=1; known+=1
            else: rs.append(6000)
    rs.sort()
    p80=rs[int(len(rs)*0.8)] if rs else 6000
    t['p80']=p80;t['cov']=round(known/max(1,tot),3);t['n']=tot
texts.sort(key=lambda t:t['p80'])
for i,t in enumerate(texts):
    t['lv']=max(1,min(40,1+int(i/len(texts)*39.99)))
    t['id']='r%d'%(i+1)
print('texts',len(texts),'words',sum(t['n'] for t in texts))
print('coverage min/avg',min(t['cov'] for t in texts),sum(t['cov'] for t in texts)/len(texts))
js='// Hellenika readings: sentences from the Ancient Greek Dependency Treebank 2.1 (Perseus Digital Library, CC BY-SA 3.0).\n// Every token: [form, lemma, 9-letter morphological tag, syntactic relation, head index (-1 = root), index]\nwindow.GRC_TEXTS = '+json.dumps(texts,ensure_ascii=False,separators=(',',':'))+';\n'
open(OUT+'texts.js','w',encoding='utf-8').write(js)
print(len(js)//1024,'KB')
for t in texts[:5]+texts[-5:]: print(t['id'],t['lv'],t['t'],t['n'],t['cov'],t['p80'])
