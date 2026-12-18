# Builds latinum/data/texts6.js: further readings (comedy and tragedy, more Cicero, Livy, Tertullian, late antique poets, the Historia Augusta ...) straight from the Perseus canonical-latinLit TEI files (CC BY-SA 3.0).
# Source repository: https://github.com/PerseusDL/canonical-latinLit (path data/...). The Latin is copied as in the edition, only whitespace is normalised;
# passages already present in texts.js ... texts4.js are skipped, so nothing appears twice. Each reading is 250-500 words (up to about one page).
import re, json, sys, glob, unicodedata, html
import xml.etree.ElementTree as ET
B = '/home/claude/perseusdl/canonical-latinlit/data/'
SITE = '/home/claude/vaclavhrebec.github.io/latinum/data/'
OUT = SITE + 'texts6.js'
NS = '{http://www.tei-c.org/ns/1.0}'
DRY = '--dry' in sys.argv
KEEP = {'hist': 1, 'orat': 1, 'poet': 1, 'dram': 1, 'fath': 1, 'med': 1}

# id, file, author, work, topic, base gradus, cite prefix, sizes (words per reading), optional regex on the citation (only these parts), optional regex to skip
S = [250, 330, 400, 460, 380, 440, 300, 480]
SRC = [
 # ---- history and biography
 ('cat', 'phi0631/phi001/phi0631.phi001.perseus-lat3.xml', 'Sallust', 'Bellum Catilinae', 'hist', 5, 'Cat. ', [300, 380, 440, 360, 420], None, None),
 ('liv3', 'phi0914/phi001/phi0914.phi001.perseus-lat2.xml', 'Livy', 'Ab urbe condita 3 (the decemvirs)', 'hist', 7, 'Liv. ', [400, 450, 380], r'^3\.', None),
 ('liv5', 'phi0914/phi001/phi0914.phi001.perseus-lat4.xml', 'Livy', 'Ab urbe condita 5 (Veii, the Gauls, Camillus)', 'hist', 7, 'Liv. ', [420, 460, 400, 440, 380], r'^5\.', None),
 ('liv9', 'phi0914/phi001/phi0914.phi001.perseus-lat4.xml', 'Livy', 'Ab urbe condita 9 (the Caudine Forks)', 'hist', 7, 'Liv. ', [420, 460, 400], r'^9\.', None),
 ('liv26', 'phi0914/phi001/phi0914.phi001.perseus-lat4.xml', 'Livy', 'Ab urbe condita 26 (Capua, Scipio)', 'hist', 7, 'Liv. ', [420, 460, 400], r'^26\.', None),
 ('liv30', 'phi0914/phi001/phi0914.phi001.perseus-lat4.xml', 'Livy', 'Ab urbe condita 30 (Zama)', 'hist', 7, 'Liv. ', [420, 460, 400, 440], r'^30\.', None),
 ('liv39', 'phi0914/phi001/phi0914.phi001.perseus-lat5.xml', 'Livy', 'Ab urbe condita 39 (the Bacchanalia)', 'hist', 7, 'Liv. ', [420, 460], r'^39\.', None),
 ('aurel', 'phi2331/phi026/phi2331.phi026.perseus-lat2.xml', 'Historia Augusta', 'Divus Aurelianus', 'hist', 7, 'HA Aur. ', [320, 400, 440, 380], None, None),
 ('hamarc', 'phi2331/phi004/phi2331.phi004.perseus-lat2.xml', 'Historia Augusta', 'Marcus Antoninus Philosophus', 'hist', 7, 'HA M. Ant. ', [320, 400, 440], None, None),
 ('helio', 'phi2331/phi017/phi2331.phi017.perseus-lat2.xml', 'Historia Augusta', 'Antoninus Heliogabalus', 'hist', 7, 'HA Heliog. ', [320, 400], None, None),
 ('gord', 'phi2331/phi020/phi2331.phi020.perseus-lat2.xml', 'Historia Augusta', 'Gordiani tres', 'hist', 7, 'HA Gord. ', [320, 400], None, None),
 ('tyr', 'phi2331/phi024/phi2331.phi024.perseus-lat2.xml', 'Historia Augusta', 'Tyranni triginta', 'hist', 7, 'HA Tyr. ', [320, 400], None, None),
 ('tacdial', 'phi1351/phi003/phi1351.phi003.perseus-lat2.xml', 'Tacitus', 'Dialogus de oratoribus', 'hist', 8, 'Tac. Dial. ', [380, 450, 420, 400], None, None),
 # ---- oratory, philosophy, letters, prose
 ('cat1', 'phi0474/phi013/phi0474.phi013.perseus-lat2.xml', 'Cicero', 'In Catilinam', 'orat', 6, 'Cic. Cat. ', [360, 420, 380, 440, 400], None, None),
 ('clu', 'phi0474/phi010/phi0474.phi010.perseus-lat2.xml', 'Cicero', 'Pro Cluentio', 'orat', 7, 'Cic. Clu. ', [380, 450, 420, 400], None, None),
 ('sest', 'phi0474/phi022/phi0474.phi022.perseus-lat2.xml', 'Cicero', 'Pro Sestio', 'orat', 7, 'Cic. Sest. ', [380, 450, 420, 400], None, None),
 ('planc', 'phi0474/phi028/phi0474.phi028.perseus-lat2.xml', 'Cicero', 'Pro Plancio', 'orat', 7, 'Cic. Planc. ', [380, 450, 420], None, None),
 ('flac', 'phi0474/phi017/phi0474.phi017.perseus-lat2.xml', 'Cicero', 'Pro Flacco', 'orat', 7, 'Cic. Flac. ', [380, 450], None, None),
 ('pis', 'phi0474/phi027/phi0474.phi027.perseus-lat2.xml', 'Cicero', 'In Pisonem', 'orat', 7, 'Cic. Pis. ', [380, 450, 420], None, None),
 ('agr', 'phi0474/phi011/phi0474.phi011.perseus-lat2.xml', 'Cicero', 'De lege agraria', 'orat', 7, 'Cic. Agr. ', [380, 450, 420], None, None),
 ('sull', 'phi0474/phi015/phi0474.phi015.perseus-lat2.xml', 'Cicero', 'Pro Sulla', 'orat', 7, 'Cic. Sull. ', [380, 450], None, None),
 ('fin', 'phi0474/phi048/phi0474.phi048.perseus-lat2.xml', 'Cicero', 'De finibus bonorum et malorum', 'orat', 8, 'Cic. Fin. ', [400, 460, 420, 480, 440, 400], None, None),
 ('div', 'phi0474/phi053/phi0474.phi053.perseus-lat3.xml', 'Cicero', 'De divinatione', 'orat', 8, 'Cic. Div. ', [400, 460, 420, 440], None, None),
 ('orator', 'phi0474/phi040/phi0474.phi040.perseus-lat2.xml', 'Cicero', 'Orator', 'orat', 8, 'Cic. Or. ', [400, 460, 420], None, None),
 ('luc2', 'phi0474/phi046/phi0474.phi046.perseus-lat2.xml', 'Cicero', 'Lucullus (Academica)', 'orat', 8, 'Cic. Luc. ', [400, 460, 420], None, None),
 ('top', 'phi0474/phi042/phi0474.phi042.perseus-lat2.xml', 'Cicero', 'Topica', 'orat', 8, 'Cic. Top. ', [380, 440], None, None),
 ('brutep', 'phi0474/phi059/phi0474.phi059.perseus-lat2.xml', 'Cicero', 'Epistulae ad Brutum', 'orat', 6, 'Cic. Brut. ', [320, 400, 380], None, None),
 ('marc2', 'stoa0255/stoa007/stoa0255.stoa007.perseus-lat2.xml', 'Seneca', 'De consolatione ad Marciam', 'orat', 7, 'Sen. Marc. ', [380, 450, 420], None, None),
 ('helv', 'stoa0255/stoa006/stoa0255.stoa006.perseus-lat2.xml', 'Seneca', 'De consolatione ad Helviam', 'orat', 7, 'Sen. Helv. ', [380, 450], None, None),
 ('metam', 'phi1212/phi002/phi1212.phi002.perseus-lat1.xml', 'Apuleius', 'Metamorphoses (the Golden Ass)', 'orat', 8, 'Apul. Met. ', [330, 400, 460, 380, 440, 420, 360, 450], None, None),
 ('contr', 'phi1014/phi001/phi1014.phi001.perseus-lat1.xml', 'Seneca the Elder', 'Controversiae', 'orat', 8, 'Sen. Contr. ', [380, 450, 420], None, None),
 # ---- comedy and tragedy
 ('pl-mg', 'phi0119/phi012/phi0119.phi012.perseus-lat2.xml', 'Plautus', 'Miles gloriosus', 'dram', 7, 'Pl. Mil. ', [300, 380, 330, 400], None, None),
 ('pl-rud', 'phi0119/phi017/phi0119.phi017.perseus-lat2.xml', 'Plautus', 'Rudens', 'dram', 7, 'Pl. Rud. ', [300, 380, 330], None, None),
 ('pl-poen', 'phi0119/phi015/phi0119.phi015.perseus-lat2.xml', 'Plautus', 'Poenulus', 'dram', 7, 'Pl. Poen. ', [300, 380], None, None),
 ('pl-ps', 'phi0119/phi016/phi0119.phi016.perseus-lat2.xml', 'Plautus', 'Pseudolus', 'dram', 7, 'Pl. Ps. ', [300, 380, 330], None, None),
 ('pl-amph', 'phi0119/phi001/phi0119.phi001.perseus-lat2.xml', 'Plautus', 'Amphitruo', 'dram', 7, 'Pl. Am. ', [300, 380, 330], None, None),
 ('pl-trin', 'phi0119/phi019/phi0119.phi019.perseus-lat2.xml', 'Plautus', 'Trinummus', 'dram', 7, 'Pl. Trin. ', [300, 380], None, None),
 ('pl-bac', 'phi0119/phi004/phi0119.phi004.perseus-lat2.xml', 'Plautus', 'Bacchides', 'dram', 7, 'Pl. Bacch. ', [300, 380], None, None),
 ('pl-most', 'phi0119/phi013/phi0119.phi013.perseus-lat2.xml', 'Plautus', 'Mostellaria', 'dram', 7, 'Pl. Most. ', [300, 380], None, None),
 ('pl-cas', 'phi0119/phi006/phi0119.phi006.perseus-lat2.xml', 'Plautus', 'Casina', 'dram', 7, 'Pl. Cas. ', [300, 380], None, None),
 ('ter-heaut', 'phi0134/phi002/phi0134.phi002.perseus-lat2.xml', 'Terence', 'Heautontimorumenos', 'dram', 6, 'Ter. Haut. ', [300, 380, 330], None, None),
 ('ter-eun', 'phi0134/phi003/phi0134.phi003.perseus-lat2.xml', 'Terence', 'Eunuchus', 'dram', 6, 'Ter. Eun. ', [300, 380, 330], None, None),
 ('ter-hec', 'phi0134/phi005/phi0134.phi005.perseus-lat2.xml', 'Terence', 'Hecyra', 'dram', 6, 'Ter. Hec. ', [300, 380], None, None),
 ('sen-herc', 'phi1017/phi001/phi1017.phi001.perseus-lat2.xml', 'Seneca', 'Hercules furens', 'dram', 8, 'Sen. HF ', [280, 340, 300], None, None),
 ('sen-phae', 'phi1017/phi005/phi1017.phi005.perseus-lat2.xml', 'Seneca', 'Phaedra', 'dram', 8, 'Sen. Phaed. ', [280, 340, 300], None, None),
 ('sen-troad', 'phi1017/phi002/phi1017.phi002.perseus-lat2.xml', 'Seneca', 'Troades', 'dram', 8, 'Sen. Tro. ', [280, 340, 300], None, None),
 # ---- poetry
 ('expo', 'phi0959/phi009/phi0959.phi009.perseus-lat2.xml', 'Ovid', 'Epistulae ex Ponto', 'poet', 7, 'Ov. Pont. ', [260, 330, 300, 360], None, None),
 ('achil', 'phi1020/phi003/phi1020.phi003.perseus-lat2.xml', 'Statius', 'Achilleis', 'poet', 8, 'Stat. Achil. ', [260, 330, 300, 360], None, None),
 ('clmin', 'stoa0089/stoa001/stoa0089.stoa001.perseus-lat2.xml', 'Claudian', 'Carmina minora', 'poet', 8, 'Claud. Carm. min. ', [260, 330, 300, 360], None, None),
 ('clstil', 'stoa0089/stoa004/stoa0089.stoa004.perseus-lat2.xml', 'Claudian', 'De consulatu Stilichonis', 'poet', 8, 'Claud. Stil. ', [260, 330, 300], None, None),
 ('cleut', 'stoa0089/stoa008/stoa0089.stoa008.perseus-lat2.xml', 'Claudian', 'In Eutropium', 'poet', 8, 'Claud. Eutr. ', [260, 330], None, None),
 # ---- Church Fathers and late antiquity
 ('prax', 'stoa0275/stoa007/stoa0275.stoa007.opp-lat1.xml', 'Tertullian', 'Adversus Praxean', 'fath', 8, 'Tert. Prax. ', [380, 450, 420], None, None),
 ('pud', 'stoa0275/stoa025/stoa0275.stoa025.opp-lat1.xml', 'Tertullian', 'De pudicitia', 'fath', 8, 'Tert. Pud. ', [380, 450, 420], None, None),
 ('iud', 'stoa0275/stoa005/stoa0275.stoa005.opp-lat1.xml', 'Tertullian', 'Adversus Iudaeos', 'fath', 8, 'Tert. Iud. ', [380, 450], None, None),
 ('idol', 'stoa0275/stoa017/stoa0275.stoa017.opp-lat1.xml', 'Tertullian', 'De idololatria', 'fath', 8, 'Tert. Idol. ', [380, 450], None, None),
 ('carn', 'stoa0275/stoa012/stoa0275.stoa012.opp-lat1.xml', 'Tertullian', 'De carne Christi', 'fath', 8, 'Tert. Carn. ', [380, 450], None, None),
 ('praesc', 'stoa0275/stoa024/stoa0275.stoa024.opp-lat1.xml', 'Tertullian', 'De praescriptione haereticorum', 'fath', 8, 'Tert. Praescr. ', [380, 450], None, None),
 ('scorp', 'stoa0275/stoa030/stoa0275.stoa030.opp-lat1.xml', 'Tertullian', 'Scorpiace', 'fath', 8, 'Tert. Scorp. ', [380, 450], None, None),
 ('contrsym', 'stoa0238/stoa007/stoa0238.stoa007.perseus-lat2.xml', 'Prudentius', 'Contra Symmachum', 'fath', 8, 'Prud. Symm. ', [260, 330, 300], None, None),
 ('apoth', 'stoa0238/stoa005/stoa0238.stoa005.perseus-lat2.xml', 'Prudentius', 'Apotheosis', 'fath', 8, 'Prud. Apoth. ', [260, 330], None, None),
 ('hamart', 'stoa0238/stoa006/stoa0238.stoa006.perseus-lat2.xml', 'Prudentius', 'Hamartigenia', 'fath', 8, 'Prud. Ham. ', [260, 330], None, None),
]

def words(s): return len(s.split())
def norm(s): return re.sub(r'[^a-z]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode().replace('j', 'i').replace('v', 'u'))

def local(t): return t.split('}')[-1] if isinstance(t, str) else ''
def clean(el):
    out = []
    def rec(e):
        tag = local(e.tag)
        if not tag: return
        if tag in ('note', 'bibl', 'pb', 'del', 'sic', 'head', 'title', 'label', 'speaker', 'stage'): return
        if e.text: out.append(e.text)
        for c in e:
            rec(c)
            if c.tail: out.append(c.tail)
    rec(el)
    return re.sub(r'\s+', ' ', ''.join(out)).strip()

def units(fn):
    raw = open(B + fn, encoding='utf-8').read()
    raw = re.sub(r'<!DOCTYPE[^\[>]*(\[.*?\])?\s*>', '', raw, count=1, flags=re.S)   # TEI P4 files: drop the DTD
    raw = re.sub(r'&([A-Za-z][A-Za-z0-9]*);', lambda m: m.group(0) if m.group(1) in ('amp', 'lt', 'gt', 'quot', 'apos') else (html.unescape(m.group(0)) if html.unescape(m.group(0)) != m.group(0) else ' '), raw)
    raw = re.sub(r'<\?xml[^>]*\?>', '', raw, count=1)
    root = ET.fromstring(raw)
    body = root
    res = []
    def walk(e, cite):
        tag = local(e.tag)
        if not tag or tag == 'teiHeader': return
        n = e.get('n')
        if n and ((tag == 'div' and e.get('type') == 'textpart') or re.fullmatch(r'div[1-6]', tag)): cite = cite + [n]
        if tag in ('p', 'l'):
            tx = clean(e)
            if tx: res.append(('.'.join(c for c in cite if c != 'lyrics') + ('.' + n if tag == 'l' and n else ''), tx, tag))
            return
        for c in e: walk(c, cite)
    walk(body, [])
    return res

ABBR = re.compile(r'(?:^|\s)(?:[A-Z][a-z]{0,2}|[IVXLCDM]+|p|pl|tr|cos|coss|imp|sc|ser|id|kal|non|a|d|c|l|m|n|q|t|k|s)\.$')
def pieces(tx, tag):
    """verse lines stay whole; prose paragraphs are cut at sentence ends into lines of up to about 45 words"""
    if tag == 'l' or words(tx) <= 55: return [tx]
    sents = re.split(r'(?<=[.?!])\s+', tx); merged = []
    for s in sents:
        if merged and (ABBR.search(merged[-1]) or len(s) < 2): merged[-1] += ' ' + s
        else: merged.append(s)
    out = []; cur = ''
    for s in merged:
        if cur and words(cur) + words(s) > 55: out.append(cur); cur = s
        else: cur = (cur + ' ' + s).strip()
    if cur: out.append(cur)
    # a single huge sentence is kept as it is
    return out

# everything already in the app, to avoid repeating a passage
existing = ''
for fn in sorted(glob.glob(SITE + 'texts*.js')):
    if fn.endswith('texts6.js'): continue
    s = open(fn, encoding='utf-8').read()
    existing += ' ' + norm(' '.join(re.findall(r'"([^"]{20,})"', s) + re.findall(r"'([^']{20,})'", s)))
print('existing normalised chars', len(existing))

texts = []; report = []
for tid, fn, au, work, topic, base, pre, sizes, sel, skip in SRC:
    try: us = units(fn)
    except Exception as ex:
        print('FAIL', fn, ex); continue
    total = len(us)
    if sel: us = [u for u in us if re.search(sel, u[0])]
    if skip: us = [u for u in us if not re.search(skip, u[0])]
    ok = []
    for c, tx, tg in us:
        if re.search(r'[Ͱ-Ͽἀ-῿†]|\*|<|>|\[\s*\]|_{2,}|=', tx): continue
        if re.search(r'front|argument|subject|intro|praef\.?note', c, re.I): continue          # English introductions and cast lists
        if len(re.findall(r'\b(?:the|and|was|his|her|were|which|had|with|that|this|from|they)\b', tx.lower())) >= 3: continue
        tx = re.sub(r'\s*\d+\s*', ' ', tx).replace(' ,', ',').replace(' .', '.').strip()      # stray note numbers
        if not tx: continue
        if tg == 'p' and words(tx) < 4: continue
        n = norm(tx)
        if len(n) > 40 and n[:40] in existing and n[len(n) // 2:len(n) // 2 + 30] in existing: continue
        for p in pieces(tx, tg): ok.append((c, p, tg))
    i = 0; made = 0
    sizes = sizes[:max(1, round(len(sizes) * KEEP[topic]))]   # keep the library a reasonable size: fewer parts per work
    for k, sz in enumerate(sizes):
        cur = []; n = 0
        while i < len(ok) and n < sz:
            cur.append(ok[i]); n += words(ok[i][1]); i += 1
        if not cur or n < sz * 0.62: break
        lines = [[tx, '', (pre + c) if c else ''] for c, tx, tg in cur]
        sc = max(1, sum(len(re.findall(r'[.;:?!]', x[1])) or 1 for x in cur)); msl = n / sc
        gr = max(1, min(8, base + (1 if msl > 30 else -1 if msl < 8 else 0)))
        lv = (gr - 1) * 5 + 1 + min(4, int(msl / 8))
        first = ' '.join(lines[0][0].split()[:4])
        texts.append({'id': f'x-{tid}-{k+1}', 'gr': gr, 'lv': lv, 'track': {'dram': 'poet'}.get(topic, topic), 'topic': topic,
                      'author': au, 'work': f'{work}, part {k+1} ({n} words)', 'title': first + ' …',
                      'ed': 'Perseus Digital Library, canonical-latinLit (CC BY-SA). Text as in the edition named there; no English translation yet.',
                      'lines': lines, 'long': True})
        made += 1
    report.append((tid, total, len(ok), made))
tot = sum(r[3] for r in report)
from collections import Counter
print(Counter(t['topic'] for t in texts))
print('new readings', tot, 'words', sum(sum(words(l[0]) for l in t['lines']) for t in texts))
for r in report:
    want = max(1, round(len(next(s for s in SRC if s[0] == r[0])[7]) * KEEP[next(s for s in SRC if s[0] == r[0])[4]]))
    if r[3] < want: print('  short', r, 'wanted', want)
if DRY: sys.exit()
hdr = '/* Latinum · many more, and longer, readings from the Perseus canonical-latinLit TEI files (github.com/PerseusL/canonical-latinLit; CC BY-SA). No English translations yet. Built by tools/latin_more.py. */\n'.replace('PerseusL', 'PerseusDL')
open(OUT, 'w', encoding='utf-8').write(hdr + 'window.FONTES_TEXTS = (window.FONTES_TEXTS || []).concat(' + json.dumps(texts, ensure_ascii=False, separators=(',', ':')) + ');\n')
print('written', OUT)
