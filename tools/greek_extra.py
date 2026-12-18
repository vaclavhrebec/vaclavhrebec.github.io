# Builds hellenika/data/texts3.js (an addition: texts.js and texts2.js are left untouched, so the numbering of the readings and the progress marks stay valid): many more, and longer, Greek readings from the Perseus Ancient Greek Dependency Treebank 2.1 (CC BY-SA 3.0).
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


# ---- readings of texts2.js (compact form) count as used too
s2 = open(D + 'texts2.js', encoding='utf-8').read()
j0 = s2.index('window.GRC_TEXTS_MORE = ') + len('window.GRC_TEXTS_MORE = '); j1 = s2.index('\n(function () { var X')
more = json.loads(s2[j0:j1].rstrip().rstrip(';'))
def dec2row(z):
    out = []
    for i, tok in enumerate(z.split('\t')):
        p = tok.split('|'); out.append([p[0], p[1], '', '', 0, i])
    return out
m2rows = {}
for t in more:
    for z in t['s']:
        r = dec2row(z); m2rows[sig([k[0] for k in r])] = t['a']
used.update(m2rows)
for t in more: parts[t['a']] = max(parts[t['a']], parts.get(t['a'], 0)); kind.setdefault(t['a'], t['k'])
for t in more:
    m = re.search(r'\(part (\d+)\)$', t['t'])
    if m: parts[t['a']] = max(parts[t['a']], int(m.group(1)))
    prefix.setdefault(t['a'], re.sub(r'[\d\u2013\-.].*$', '', t['c']))
print('texts2 readings', len(more), 'sentences now used', len(used))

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
FORCE = {'tlg0085.tlg001': 'Aeschylus, Suppliant Women', 'tlg0020.tlg003': 'Hesiod, Shield of Heracles', 'tlg0008.tlg001.perseus-grc1.12': 'Athenaeus, Deipnosophistae 12', 'tlg0008.tlg001.perseus-grc1.13': 'Athenaeus, Deipnosophistae 13'}
for _l in ('Athenaeus, Deipnosophistae 12', 'Athenaeus, Deipnosophistae 13'): prefix[_l] = 'Ath. '; kind[_l] = 'symp'; parts[_l] = 0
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
usedpos = {fn: {q for q, (sub, s_) in enumerate(SENT[fn]) if (nw(s_) >= 5 and json.dumps(s_, ensure_ascii=False) in oldrows) or (nw(s_) >= 2 and sig([k[0] for k in s_]) in m2rows)} for fn in files}
print('sentences of texts.js found in the treebank:', sum(len(v) for v in usedpos.values()), 'of', len(oldrows))

# chunks wanted per label (None = not used before)
WANT = {
 'Homer, Iliad': 14, 'Homer, Odyssey': 14, 'Hesiod, Theogony': 3, 'Hesiod, Works and Days': 3, 'Homeric Hymn to Demeter': 1,
 'Thucydides, Histories 1': 10, 'Herodotus, Histories 1': 14, 'Polybius, Histories 1': 10, 'Diodorus Siculus, Library 11': 8,
 'Plutarch, Life of Alcibiades': 4, 'Plutarch, Life of Lycurgus': 4, 'Plato, Euthyphro': 0,
 'Lysias 14, Against Alcibiades': 2, 'Lysias 1, On the Murder of Eratosthenes': 2, 'Lysias 15, Against Alcibiades II': 1, 'Lysias 23, Against Pancleon': 1,
 'Sophocles, Antigone': 2, 'Sophocles, Oedipus Tyrannus': 2, 'Sophocles, Ajax': 2, 'Sophocles, Electra': 2, 'Sophocles, Trachiniae': 2,
 'Aeschylus, Agamemnon': 2, 'Aeschylus, Eumenides': 2, 'Aeschylus, Libation Bearers': 2, 'Aeschylus, Persians': 2, 'Aeschylus, Seven against Thebes': 1,
 'Aeschylus, Prometheus Bound': 2, 'Aeschylus, Suppliant Women': 2, 'Hesiod, Shield of Heracles': 1, 'Aesop, Fabulae (ed. Chambry)': 4, 'Apollodorus, Library': 2,
 'Athenaeus, Deipnosophistae 12': 22, 'Athenaeus, Deipnosophistae 13': 24,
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

# ---- levels 1-40: a new reading gets the level it would have among the existing ones (same difficulty measure as greek_more.py)
exist = old + more
def keyof(t):
    if 'p80' in t and 'cov' in t: return (t['p80'], -t['cov'], t['n'])
    w, cov, p80 = stats(t['s']); return (p80, -cov, w)
ex = sorted((keyof(t), t['lv']) for t in old + more if 'lv' in t)
import bisect
exk = [k for k, _ in ex]
for t in new:
    r = bisect.bisect_left(exk, (t['p80'], -t['cov'], t['n'])); t['lv'] = max(1, min(40, 1 + (r * 40) // max(1, len(exk))))
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
TAGS = sorted({k[2] for t in new for s in t['s'] for k in s}); RELS = sorted({k[3] for t in new for s in t['s'] for k in s})
def b36(n): return '' if n == 0 else b36(n // 36) + '0123456789abcdefghijklmnopqrstuvwxyz'[n % 36]
def enc(s): return '\t'.join('|'.join([k[0], k[1], b36(TAGS.index(k[2])) or '0', b36(RELS.index(k[3])) or '0', b36(k[4] + 1) or '0']) for k in s)
comp = [dict(t, s=[enc(s) for s in t['s']]) for t in new]
hdr = '// Hellenika: still more readings from the Ancient Greek Dependency Treebank 2.1 (Perseus Digital Library, CC BY-SA 3.0), including Athenaeus. Built by tools/greek_extra.py; same compact form as texts2.js.\n'
dec = '\n(function () { var X = window.GRC_TEXTS_X, TG = ' + dump(TAGS) + ', RL = ' + dump(RELS) + '; X.forEach(function (t) { t.s = t.s.map(function (s) { return s.split("\\t").map(function (z, i) { var p = z.split("|"); return [p[0], p[1], TG[parseInt(p[2], 36)], RL[parseInt(p[3], 36)], parseInt(p[4], 36) - 1, i]; }); }); }); window.GRC_TEXTS = window.GRC_TEXTS.concat(X); })();\n'
open(D + 'texts3.js', 'w', encoding='utf-8').write(hdr + 'window.GRC_TEXTS_X = ' + dump(comp) + ';' + dec)
print('written texts3.js; new readings', len(new))
