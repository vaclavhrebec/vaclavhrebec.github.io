# Adds to Hellenika the lemmas of the readings that hellenika/data/vocab.js lacks: hellenika/data/vocab-2.js.
# Glosses are the first English translations of the lemma in LSJ (Perseus, CC BY-SA 3.0, via gcelano/LSJ_GreekUnicode; see tools/greek_lsj.py);
# they are marked "?" (not cross-checked against the context) like the unverified entries of vocab.js.
import json, re, sys, unicodedata, collections
nfc = lambda s: unicodedata.normalize('NFC', s)
D = '/home/claude/vaclavhrebec.github.io/hellenika/data/'
lsj = json.load(open('/home/claude/gw/lsj.json'))
def load(f, var):
    s = open(D + f, encoding='utf-8').read(); i = s.index(var) + len(var); return s, i
have = set()
for l in open(D + 'vocab.js', encoding='utf-8').read().split('\n'):
    p = l.replace('window.GRC_VOCAB = `', '').split('|')
    if len(p) >= 5 and p[0]: have.add(nfc(p[0]))
# tokens of all readings
toks = collections.defaultdict(lambda: [0, set(), collections.Counter()])
import subprocess
data = subprocess.run(['node', '-e', """
global.window={};const fs=require('fs');
['texts.js','texts2.js','texts3.js'].forEach(f=>new Function('window',fs.readFileSync('%s'+f,'utf8'))(global.window));
const o={};global.window.GRC_TEXTS.forEach(t=>t.s.forEach(s=>s.forEach(z=>{if(z[2][0]==='u')return;const k=z[1];(o[k]=o[k]||{n:0,f:{},p:{}});o[k].n++;o[k].f[z[0]]=(o[k].f[z[0]]||0)+1;o[k].p[z[2][0]]=(o[k].p[z[2][0]]||0)+1;})));
console.log(JSON.stringify(o));""" % D], capture_output=True, text=True).stdout
T = json.loads(data)
def norm(w):
    w = nfc(w).replace('-', '')
    w = re.sub(r'^[\u0313\u0314\u0301\u0300\u0342]+', '', w)
    return w
def strip(w):
    w = unicodedata.normalize('NFD', norm(w)).lower()
    w = ''.join(ch for ch in w if not unicodedata.combining(ch)).replace('ς', 'σ').replace('ϊ', 'ι').replace('ϋ', 'υ')
    return re.sub(r"[^\u0370-\u03ff\u1f00-\u1fff]", '', w)
FZ = collections.defaultdict(list)
for k, es in lsj.items():
    for e in es:
        if e['tr']: FZ[strip(k)].append(e)
lines = []; miss = []; nm = 0
for lem, o in sorted(T.items(), key=lambda kv: -kv[1]['n']):
    if nfc(lem) in have or not lem: continue
    c = unicodedata.normalize('NFD', lem)[:1]
    if c != c.lower() and not re.match(r'[\u0313\u0314]', lem[:1]): nm += 1; continue  # proper names are labelled as such by the app
    k = norm(lem)
    cand = lsj.get(k) or lsj.get(k.lower()) or []
    cand = [e for e in cand if e['tr']]
    if not cand: cand = FZ.get(strip(lem), [])
    if not cand: miss.append((lem, o['n'])); continue
    e = max(cand, key=lambda e: e['n'])
    gl = '; '.join(e['tr'][:3])
    forms = ', '.join(sorted(o['f'], key=lambda f: -o['f'][f])[:4])
    pos = max(o['p'], key=lambda p: o['p'][p])
    lines.append('%s|%s|%s|%s|?' % (lem.replace('|', ''), pos, gl.replace('|', '/'), forms))
print('added', len(lines), 'names skipped', nm, 'no LSJ gloss', len(miss))
json.dump(miss, open('/tmp/gr_nolsj.json', 'w'), ensure_ascii=False)
if '--write' in sys.argv:
    hdr = '// Hellenika: further lemmas of the readings (glosses = first English translations in LSJ, marked ?; see tools/greek_fill.py). Same format as vocab.js; appended after its last rank.\n'
    open(D + 'vocab-2.js', 'w', encoding='utf-8').write(hdr + 'window.GRC_VOCAB += "\\n" + `' + '\n'.join(lines).replace('`', "'") + '\n`;\n')
