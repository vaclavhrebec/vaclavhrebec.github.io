# Builds latinum/data/texts2.js: longer Latin prose and verse readings from the Perseus Latin Dependency Treebank 2.1 (CC BY-SA 3.0).
import re, json, sys
T = '/home/claude/perseusdl/treebank_data/v2.1/Latin/texts/'
OUT = '/home/claude/vaclavhrebec.github.io/latinum/data/texts2.js'
SRC = [  # file, id, author, work, track, base gradus, cite prefix, chunk sizes (words)
 ('phi0975.phi001.perseus-lat1.tb.xml', 'phae', 'Phaedrus', 'Fabulae', 'cla', 4, 'Phaedr. ', [70, 160, 320]),
 ('phi0448.phi001.perseus-lat1.tb.xml', 'caes2', 'Caesar', 'De bello Gallico 2', 'cla', 5, 'BG ', [150, 330, 520]),
 ('phi1221.phi007.perseus-lat1.tb.xml', 'rg', 'Augustus', 'Res gestae divi Augusti', 'cla', 5, 'RG ', [90, 220, 420]),
 ('phi0631.phi001.perseus-lat1.tb.xml', 'sall', 'Sallust', 'Bellum Catilinae', 'cla', 6, 'Cat. ', [80, 200, 380, 520]),
 ('phi0474.phi013.perseus-lat1.tb.xml', 'cic', 'Cicero', 'In Catilinam 1–2', 'cla', 6, 'Cic. Cat. ', [90, 240, 420]),
 ('phi1351.phi005.perseus-lat1.tb.xml', 'tac', 'Tacitus', 'Historiae 1', 'cla', 7, 'Tac. Hist. ', [100, 250, 450]),
 ('tlg0031.tlg027.perseus-lat1.tb.xml', 'apoc', 'Vulgate', 'Apocalypsis', 'scr', 5, 'Apoc. ', [80, 200, 400]),
 ('phi0690.phi003.perseus-lat1.tb.xml', 'aen6', 'Virgil', 'Aeneis 6', 'cla', 7, 'Aen. ', [90, 220]),
 ('phi0959.phi006.perseus-lat1.tb.xml', 'met1', 'Ovid', 'Metamorphoses 1', 'cla', 6, 'Met. ', [90, 240, 420]),
 ('phi1348.abo012.perseus-lat1.tb.xml', 'suet', 'Suetonius', 'Divus Augustus', 'cla', 6, 'Suet. Aug. ', [90, 240, 420]),
 ('phi0620.phi001.perseus-lat1.tb.xml', 'prop', 'Propertius', 'Elegiae', 'cla', 7, 'Prop. ', [70, 170, 300]),
]
def sentences(fn):
    t = open(T + fn, encoding='utf-8').read(); out = []
    for m in re.finditer(r'<sentence ([^>]*)>(.*?)</sentence>', t, re.S):
        sub = re.search(r'subdoc="([^"]*)"', m.group(1)); toks = []
        for w in re.finditer(r'<word ([^>]*)/>', m.group(2)):
            a = dict(re.findall(r'(\w+)="([^"]*)"', w.group(1)))
            if 'form' in a: toks.append(a)
        out.append((sub.group(1) if sub else '', toks))
    return out
def join(toks):
    s = ''
    for a in toks:
        f = a['form']
        if not f: continue
        if f.startswith('-'): s += f[1:]
        elif f == 'que' and s: s += f
        elif a.get('postag', '')[:1] == 'u' and f in ',.;:?!)»”': s += f
        elif s.endswith('(') or s == '': s += f
        else: s += ' ' + f
    return s
def nwords(toks): return sum(1 for a in toks if a.get('postag', '')[:1] != 'u')
texts = []; warn = {}
for fn, tid, au, work, track, base, pre, sizes in SRC:
    ss = [s for s in sentences(fn) if nwords(s[1]) > 0 and not any((len(a['form']) == 1 and a['form'].lower() in 'bcdfghjklmnpqrstvwxz') or a['form'] in ('†', '*') for a in s[1])]; i = 0
    for k, sz in enumerate(sizes):
        cur = []; n = 0
        while i < len(ss) and n < sz:
            cur.append(ss[i]); n += nwords(ss[i][1]); i += 1
        if not cur or n < sz * 0.6: break
        lines = []
        for sub, toks in cur:
            tx = join(toks)
            if re.search(r'\bu[aeio]\w*', tx): warn[tid] = warn.get(tid, 0) + 1
            lines.append([tx, '', (pre + sub.split('-')[0]) if sub else ''])
        msl = n / len(cur)
        gr = max(1, min(8, base + (1 if msl > 28 else -1 if msl < 11 else 0)))
        lv = (gr - 1) * 5 + 1 + min(4, int(msl / 8))
        first = lines[0][0].split()
        texts.append({'id': f'{tid}-{k+1}', 'gr': gr, 'lv': lv, 'track': track, 'author': au, 'work': f'{work}, part {k+1} ({n} words)',
                      'title': ' '.join(first[:4]) + ' …', 'ed': 'Perseus Latin Dependency Treebank 2.1 (Perseus Digital Library / Tufts University; CC BY-SA 3.0). No English translation yet.',
                      'lines': lines, 'long': True})
print(len(texts), 'texts', sum(len(t['lines']) for t in texts), 'lines', warn)
hdr = '/* Latinum · longer readings from the Perseus Latin Dependency Treebank 2.1 (CC BY-SA 3.0). Each line is one sentence; there are no English translations yet. Built by tools/latin_texts.py. */\n'
open(OUT, 'w', encoding='utf-8').write(hdr + 'window.FONTES_TEXTS = (window.FONTES_TEXTS || []).concat(' + json.dumps(texts, ensure_ascii=False, indent=0) + ');\n')
for t in texts: print(t['id'], t['gr'], t['lv'], t['title'], len(' '.join(l[0] for l in t['lines'])), 'chars')
