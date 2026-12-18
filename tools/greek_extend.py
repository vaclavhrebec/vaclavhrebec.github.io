# (First pass; since then glosses are being rewritten by hand via an ad-hoc review step.) Extends hellenika/data/vocab.js to about 10,000 lemmas.
# New entries come from the same source as the first 4,877: lemmas of the Perseus Ancient Greek Dependency Treebank 2.1
# (CC BY-SA 3.0), ordered by corpus frequency, with attested forms from the treebank. Glosses of the new entries are extracted
# automatically from LSJ (Perseus / gcelano LSJ_GreekUnicode) and are therefore marked "?" (not reviewed by hand).
# Needs /home/claude/gw/lem.json (greek_cands.py) and /home/claude/gw/lsj.json (greek_lsj.py).
import json, re, collections, unicodedata, sys
nfc = lambda s: unicodedata.normalize('NFC', s)
D = '/home/claude/vaclavhrebec.github.io/hellenika/data/vocab.js'
TARGET = int(sys.argv[1]) if len(sys.argv) > 1 else 10000
lem = json.load(open('/home/claude/gw/lem.json')); lsj = json.load(open('/home/claude/gw/lsj.json'))
src = open(D, encoding='utf-8').read().split('\n')
head = [l for l in src if l.startswith('//')]
body = [l for l in src if '|' in l and not l.startswith('//')]
body[0] = body[0].replace('window.GRC_VOCAB = `', '')
if body[-1].endswith('`;'): body[-1] = body[-1][:-2]
have = {nfc(l.split('|')[0]) for l in body}
ART = {'m': 'ὁ', 'f': 'ἡ', 'n': 'τό'}
TN = {'p': 'pres.', 'i': 'impf.', 'f': 'fut.', 'a': 'aor.', 'r': 'pf.', 'l': 'plpf.', 't': 'fut. pf.'}
VN = {'a': 'act.', 'm': 'mid.', 'p': 'pass.', 'e': 'm/p'}
ORDER = 'pifartl'
BADTR = re.compile(r'\b(prop|dub|v\.l|cf|sc|opp|etc|perh)\b|[\[\]{}<>=*]|^\W|\d')
def gloss(l, pos):
    es = lsj.get(l)
    if not es: return ''
    es = sorted(es, key=lambda x: -x['n'])
    for e in es:
        trs = [t for t in e['tr'] if not BADTR.search(t) and len(t) <= 34 and not t[0].isupper()]
        trs = [t for t in trs if not re.search(r'\b(with|of|to|the|a|an|in|at|by|for|from|on|upon|before|about|or|and|as|one|that|which|be|being|is)$', t)]
        if pos == 'v': trs = [t for t in trs if not re.search(r'(ed|ing)$', t.split()[0]) or t.split()[0] in ('need', 'bleed', 'feed', 'breed', 'speed', 'heed', 'shed', 'bring', 'sing', 'cling', 'swing', 'fling', 'sting', 'wring', 'string', 'spring', 'ring')]
        if trs:
            g = '; '.join(trs[:3])
            if pos == 'v' and not g.startswith('to '): g = 'to ' + trs[0] + ('; ' + '; '.join(trs[1:3]) if len(trs) > 1 else '')
            return g
    return ''
out = []
for x in lem:
    l = x['l']
    if l in have or not re.search(r'[α-ωά-ῼ]', l[:1]) or l[:1] != l[:1].lower(): continue
    if len(l) < 2 or re.search(r'[^α-ωά-ῼἀ-ῼ᾿’᾽]', l) or ' ' in l or '-' in l: continue
    pos = x['pos'][0][0]
    if pos in 'ux-e': continue
    if pos == 't': pos = 'v'
    if pos not in 'nvadcrgpmi': continue
    g = gloss(l, pos)
    if not g: continue
    forms = x['forms']; info = ''
    if pos == 'n':
        gg = x['g'][0][0] if x['g'] else ''
        c = collections.Counter()
        for f, p, n in forms:
            if p[0] == 'n' and p[2] == 's' and p[7] == 'g' and p[6] == gg: c[f] += n
        gen = c.most_common(1)[0][0] if c else ''
        info = (ART.get(gg, '') + ' ' + gen).strip() if gg in ART else gen
    elif pos == 'a':
        got = []
        for gg in 'mfn':
            c = collections.Counter()
            for f, p, n in forms:
                if p[0] == 'a' and p[2] == 's' and p[7] == 'n' and p[6] == gg and p[8] == '-': c[f] += n
            got.append(c.most_common(1)[0][0] if c else '')
        m, f, n = got
        if m: info = ', '.join([m] + ([f] if f and f != m else []) + ([n] if n and n != m else []))
    elif pos == 'v':
        best = {}
        for f, p, n in forms:
            if p[0] not in 'vt': continue
            t, mo, v = p[3], p[4], p[5]
            if t == '-' or v == '-' or mo not in 'inps': continue
            key = (t, v); score = (mo == 'i') * 1000 + n
            if f and re.fullmatch(r'[^\]\[\s]+', f) and (key not in best or score > best[key][0]): best[key] = (score, f, mo)
        items = sorted(best.items(), key=lambda kv: (ORDER.find(kv[0][0]) if kv[0][0] in ORDER else 9, 'amep'.find(kv[0][1])))
        info = ' · '.join('%s %s %s' % (TN.get(t, t), VN.get(v, v), f) for (t, v), (s, f, mo) in items[:7])
    out.append('|'.join([l, pos, g, info, '?']))
    have.add(l)
    if len(body) + len(out) >= TARGET: break
print('new', len(out), 'total', len(body) + len(out))
n = len(body) + len(out)
hdr = ['// Hellenika: %s Ancient Greek lemmas.' % format(n, ',')] + [h for h in head[1:] if not h.startswith('// Hellenika:')]
hdr = [h for h in hdr if 'English glosses were written' not in h] + ['// English glosses of the first 4,877 lemmas were written for this app and cross-checked against LSJ; the glosses of all later lemmas (rank 4,878 on) were extracted automatically from LSJ and are marked "?" (not reviewed by hand).']
txt = '\n'.join(hdr) + '\nwindow.GRC_VOCAB = `' + '\n'.join(body + out) + '`;\n'
open(D, 'w', encoding='utf-8').write(txt)
