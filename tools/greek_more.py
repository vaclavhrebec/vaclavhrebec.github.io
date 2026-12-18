# Builds hellenika/data/texts2.js: many more, and longer, Greek readings from the Perseus Ancient Greek Dependency Treebank 2.1 (CC BY-SA 3.0).
# Sentences already used in hellenika/data/texts.js are skipped, so no passage appears twice. Each reading is 250-450 words, i.e. up to about one page.
# The lines of a reading are the treebank sentences, every token carrying the treebank's lemma, morphology, syntactic relation and head, exactly as in texts.js.
# texts2.js stores them in a compact string form that a few lines at its end expand to the same arrays; the same script then renumbers the levels (1-40) of all texts by difficulty.
import re, json, sys, glob, html, unicodedata, collections, os
T = '/home/claude/perseusdl/treebank_data/v2.1/Greek/texts/'
D = '/home/claude/vaclavhrebec.github.io/hellenika/data/'
nfc = lambda s: unicodedata.normalize('NFC', s)
DRY = '--dry' in sys.argv

# ---- existing readings
src = open(D + 'texts.js', encoding='utf-8').read()
i0 = src.index('window.GRC_TEXTS = ') + len('window.GRC_TEXTS = ')
head = src[:i0]
old = json.loads(src[i0:].rstrip().rstrip(';'))
sig = lambda forms: '\u0001'.join(nfc(f) for f in forms)
used = {}; oldtok = {}
for ti, t in enumerate(old):
    for s in t['s']: used[sig([k[0] for k in s])] = t['a']; oldtok[sig([k[0] for k in s])] = s
print('old texts', len(old), 'used sentences', len(used))
prefix = {}; parts = collections.Counter(); kind = {}
for t in old:
    prefix[t['a']] = re.sub(r'[\d].*$', '', t['c']); kind[t['a']] = t['k']
    m = re.search(r'\(part (\d+)\)$', t['t'])
    if m: parts[t['a']] = max(parts[t['a']], int(m.group(1)))

# ---- vocabulary ranks (line number = rank), to measure difficulty
vl = open(D + 'vocab.js', encoding='utf-8').read().split('\n'); RANK = {}; n = 0
for l in vl:
    l = l.replace('window.GRC_VOCAB = `', '')
    if not l or l.startswith('//') or l.count('|') < 3: continue
    n += 1; RANK[nfc(l.split('|')[0])] = n
def stats(sents):
    rs = []; tot = 0
    for s in sents:
        for k in s:
            if not k[2] or k[2][0] == 'u': continue
            lem = nfc(k[1])
            if lem[:1] != lem[:1].lower(): continue          # proper names are not counted
            tot += 1; rs.append(RANK.get(lem, 10 ** 9))
    rs.sort()
    if not tot: return 0, 0, 0
    return tot, round(sum(1 for r in rs if r < 10 ** 9) / tot, 3), rs[max(0, int(0.8 * tot + 0.999) - 1)]

# ---- reading the treebank files
def sentences(fn):
    t = open(T + fn, encoding='utf-8').read(); out = []
    for m in re.finditer(r'<sentence ([^>]*)>(.*?)</sentence>', t, re.S):
        a = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1))); toks = []; ok = True
        for w in re.finditer(r'<word ([^>]*?)/?>', m.group(2)):
            x = {k: html.unescape(v) for k, v in re.findall(r'([\w]+)="([^"]*)"', w.group(1))}
            if x.get('artificial') or x.get('insertion_id') or not x.get('form') or not x.get('lemma') or len(x.get('postag', '')) != 9: ok = False; break
            toks.append(x)
        if not ok or not toks: continue
        ids = {x['id']: i for i, x in enumerate(toks)}
        if len(ids) != len(toks): continue
        row = []
        for i, x in enumerate(toks):
            h = x.get('head', '0'); hh = -1 if h in ('0', '') else ids.get(h)
            if hh is None: ok = False; break
            row.append([nfc(x['form']), nfc(re.sub(r'\d+$', '', x['lemma'])), x['postag'], x.get('relation', ''), hh, i])
        if not ok: continue
        if any(re.search(r'[A-Za-z0-9\[\]]', k[0]) for k in row): continue
        out.append((a.get('subdoc', ''), row))
    # the Homer files list the books as 1, 10, 11 ... 19, 2, 20 ...: put every file into the order of the text
    keys = []; last = ()
    for i, (sub, row) in enumerate(out):
        nums = tuple(int(x) for x in re.findall(r'\d+', sub.split('-')[0])) or last; last = nums; keys.append((nums, i))
    return [out[i] for k, i in sorted(keys)]
def nw(s): return sum(1 for k in s if k[2] and k[2][0] != 'u')

# files whose label cannot be read off the readings already present (too few of their sentences are used) or that are new to the app
FORCE = {'tlg0085.tlg001': 'Aeschylus, Suppliant Women', 'tlg0020.tlg003': 'Hesiod, Shield of Heracles', 'tlg0008': None}
prefix['Hesiod, Shield of Heracles'] = 'Sc. '; kind['Hesiod, Shield of Heracles'] = 'epic'
files = sorted(os.listdir(T)); fileLabel = {}; SENT = {}
for fn in files:
    SENT[fn] = sentences(fn); cnt = collections.Counter()
    for sub, s in SENT[fn]:
        a = used.get(sig([k[0] for k in s]))
        if a: cnt[a] += 1
    fileLabel[fn] = cnt.most_common(1)[0][0] if cnt and cnt.most_common(1)[0][1] >= 8 else None
    for pre, lab in FORCE.items():
        if fn.startswith(pre): fileLabel[fn] = lab
    print(fn[:40], fileLabel[fn])
# which sentences of each file are already in texts.js: found by position (a repeated formula line elsewhere is not "used")
oldrows = {}
for t in old:
    for sent in t['s']: oldrows[json.dumps(sent, ensure_ascii=False)] = 1
usedpos = {fn: {q for q, (sub, s_) in enumerate(SENT[fn]) if nw(s_) >= 5 and json.dumps(s_, ensure_ascii=False) in oldrows} for fn in files}
print('sentences of texts.js found in the treebank:', sum(len(v) for v in usedpos.values()), 'of', len(oldrows))

# chunks wanted per label (None = not used before)
WANT = {
 'Homer, Iliad': 30, 'Homer, Odyssey': 26, 'Hesiod, Theogony': 4, 'Hesiod, Works and Days': 4, 'Homeric Hymn to Demeter': 2,
 'Thucydides, Histories 1': 10, 'Herodotus, Histories 1': 12, 'Polybius, Histories 1': 10, 'Diodorus Siculus, Library 11': 8,
 'Plutarch, Life of Alcibiades': 6, 'Plutarch, Life of Lycurgus': 6, 'Plato, Euthyphro': 3,
 'Lysias 14, Against Alcibiades': 3, 'Lysias 1, On the Murder of Eratosthenes': 1, 'Lysias 15, Against Alcibiades II': 0, 'Lysias 23, Against Pancleon': 0,
 'Sophocles, Antigone': 4, 'Sophocles, Oedipus Tyrannus': 4, 'Sophocles, Ajax': 4, 'Sophocles, Electra': 4, 'Sophocles, Trachiniae': 3,
 'Aeschylus, Agamemnon': 4, 'Aeschylus, Eumenides': 3, 'Aeschylus, Libation Bearers': 3, 'Aeschylus, Persians': 3, 'Aeschylus, Seven against Thebes': 3,
 'Aeschylus, Prometheus Bound': 3, 'Aeschylus, Suppliant Women': 3, 'Hesiod, Shield of Heracles': 2, 'Aesop, Fabulae (ed. Chambry)': 3,
}
SIZES = [300, 380, 330, 420, 360, 280, 400, 340, 440, 310]
new = []; plan = []
for fn in files:
    lab = fileLabel[fn]
    if not lab: continue
    want = WANT.get(lab, 0)
    ss = [(sub, s) for q, (sub, s) in enumerate(SENT[fn]) if q not in usedpos[fn] and 2 <= nw(s) <= 140]
    W = sum(nw(s) for sub, s in ss)
    plan.append((lab, fn[:24], len(ss), W, want))
    if not want or not ss: continue
    stride = W / want; cum = 0; starts = []; ci = 0; nxt = 0
    for idx, (sub, s) in enumerate(ss):
        while ci < want and cum >= nxt: starts.append(idx); ci += 1; nxt = ci * stride
        cum += nw(s)
    pos = 0; made = 0
    for k, st in enumerate(starts):
        st = max(st, pos); sz = SIZES[(len(new) + k) % len(SIZES)]; cur = []; n = 0; j = st
        while j < len(ss) and n < sz:
            cur.append(ss[j]); n += nw(ss[j][1]); j += 1
        if n < sz * 0.6: break
        pos = j; made += 1
        subs = [c[0] for c in cur if c[0]]
        if subs:
            a0 = subs[0].split('-')[0]; a1 = subs[-1].split('-')[-1]
            cite = prefix[lab] + (a0 if a0 == a1 else a0 + '\u2013' + a1)
        else: cite = prefix[lab].strip()
        parts[lab] += 1
        sents = [c[1] for c in cur]
        words, cov, p80 = stats(sents)
        new.append({'t': f'{lab} (part {parts[lab]})', 'a': lab, 'c': cite, 'k': kind[lab], 's': sents, 'p80': p80, 'cov': cov, 'n': n})
    print('  ', lab, 'remaining', W, 'words;', made, 'readings')
print('NEW READINGS', len(new), 'WORDS', sum(t['n'] for t in new), 'avg', sum(t['n'] for t in new) // max(1, len(new)))
if DRY: sys.exit()

# ---- levels 1-40 for every reading, by difficulty (80% rank of the vocabulary list, then coverage)
alltexts = old + new
for t in alltexts:
    w, cov, p80 = stats(t['s']); t['_k'] = (p80, -cov, w)
order = sorted(range(len(alltexts)), key=lambda i: alltexts[i]['_k'])
for r, i in enumerate(order): alltexts[i]['lv'] = 1 + (r * 40) // len(alltexts)
for t in alltexts: del t['_k']
for t in new: t['id'] = 'm%d' % (alltexts.index(t))
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
# texts.js: same content, new levels only
for t in old: t['p80'] = t['p80']
open(D + 'texts.js', 'w', encoding='utf-8').write(head + dump(old) + ';\n')
# texts2.js: compact string form  (form|lemma|tag|relation|head per token, tokens joined by \t, sentences are array items)
TAGS = sorted({k[2] for t in new for s in t['s'] for k in s}); RELS = sorted({k[3] for t in new for s in t['s'] for k in s})
def b36(n): return '' if n == 0 else b36(n // 36) + '0123456789abcdefghijklmnopqrstuvwxyz'[n % 36]
def enc(s): return '\t'.join('|'.join([k[0], k[1], b36(TAGS.index(k[2])) or '0', b36(RELS.index(k[3])) or '0', b36(k[4] + 1) or '0']) for k in s)
comp = [dict(t, s=[enc(s) for s in t['s']]) for t in new]
hdr = '// Hellenika: more and longer readings from the Ancient Greek Dependency Treebank 2.1 (Perseus Digital Library, CC BY-SA 3.0). Built by tools/greek_more.py.\n// Stored compactly (form|lemma|tag no.|relation no.|head+1 in base 36, tab-separated); the lines at the end expand them to the same [form, lemma, tag, relation, head, index] arrays as texts.js.\n'
dec = '\n(function () { var X = window.GRC_TEXTS_MORE, TG = ' + dump(TAGS) + ', RL = ' + dump(RELS) + '; X.forEach(function (t) { t.s = t.s.map(function (s) { return s.split("\\t").map(function (z, i) { var p = z.split("|"); return [p[0], p[1], TG[parseInt(p[2], 36)], RL[parseInt(p[3], 36)], parseInt(p[4], 36) - 1, i]; }); }); }); window.GRC_TEXTS = window.GRC_TEXTS.concat(X); })();\n'
open(D + 'texts2.js', 'w', encoding='utf-8').write(hdr + 'window.GRC_TEXTS_MORE = ' + dump(comp) + ';' + dec)
print('written; total texts', len(alltexts))
