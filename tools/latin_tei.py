# Builds latinum/data/texts3.js: further Latin readings straight from the Perseus canonical-latinLit TEI files (CC BY-SA).
# Source repository: https://github.com/PerseusDL/canonical-latinLit (path data/...). Text is copied as in the edition; only whitespace is normalised.
import re, json, xml.etree.ElementTree as ET
B = '/home/claude/cll/data/'
OUT = '/home/claude/vaclavhrebec.github.io/latinum/data/texts3.js'
NS = '{http://www.tei-c.org/ns/1.0}'
# file, id, author, work, topic, base gradus, cite prefix, chunk sizes (words), edition label
SRC = [
 ('phi0588/abo007/phi0588.abo007.perseus-lat2.xml', 'nepalc', 'Cornelius Nepos', 'De viris illustribus: Alcibiades', 'hist', 3, 'Nep. Alc. ', [90, 220, 420]),
 ('phi0588/abo002/phi0588.abo002.perseus-lat2.xml', 'nepthem', 'Cornelius Nepos', 'De viris illustribus: Themistocles', 'hist', 3, 'Nep. Them. ', [80, 240, 450]),
 ('phi0588/abo001/phi0588.abo001.perseus-lat2.xml', 'nepmilt', 'Cornelius Nepos', 'De viris illustribus: Miltiades', 'hist', 3, 'Nep. Milt. ', [100, 300]),
 ('phi0588/abo010/phi0588.abo010.perseus-lat2.xml', 'nepdion', 'Cornelius Nepos', 'De viris illustribus: Dion', 'hist', 4, 'Nep. Dion ', [120, 330]),
 ('phi1038/phi001/phi1038.phi001.perseus-lat1.xml', 'valmax', 'Valerius Maximus', 'Facta et dicta memorabilia', 'hist', 5, 'Val. Max. ', [90, 240, 420]),
 ('phi0914/phi001/phi0914.phi001.perseus-lat3.xml', 'liv1', 'Livy', 'Ab urbe condita 1', 'hist', 7, 'Liv. ', [100, 260, 450, 520]),
 ('phi1254/phi001/phi1254.phi001.perseus-lat2.xml', 'gell', 'Aulus Gellius', 'Noctes Atticae', 'orat', 6, 'Gell. ', [90, 250, 440]),
 ('phi1318/phi001/phi1318.phi001.perseus-lat1.xml', 'plin', 'Pliny the Younger', 'Epistulae', 'orat', 6, 'Plin. Ep. ', [100, 260, 430]),
 ('phi0472/phi001/phi0472.phi001.perseus-lat2.xml', 'cat', 'Catullus', 'Carmina', 'poet', 5, 'Catull. ', [60, 150, 260]),
 ('phi0893/phi001/phi0893.phi001.perseus-lat2.xml', 'hor', 'Horace', 'Carmina', 'poet', 7, 'Hor. C. ', [70, 160, 280]),
 ('phi0893/phi004/phi0893.phi004.perseus-lat2.xml', 'sat', 'Horace', 'Sermones (Satires)', 'poet', 7, 'Hor. S. ', [80, 220, 380]),
 ('phi0550/phi001/phi0550.phi001.perseus-lat1.xml', 'luc', 'Lucretius', 'De rerum natura', 'poet', 8, 'Lucr. ', [80, 200, 350]),
 ('stoa0203/stoa001/stoa0203.stoa001.perseus-lat2.xml', 'min', 'Minucius Felix', 'Octavius', 'fath', 6, 'Min. Fel. ', [100, 260, 450]),
 ('stoa0275/stoa001/stoa0275.stoa001.opp-lat1.xml', 'tert', 'Tertullian', 'Ad martyras', 'fath', 7, 'Tert. Mart. ', [90, 230, 380]),
 ('stoa0162/stoa004/stoa0162.stoa004.perseus-lat2.xml', 'hier', 'Jerome', 'Epistulae', 'fath', 6, 'Hier. Ep. ', [100, 260, 440]),
 ('stoa0058/stoa001/stoa0058.stoa001.perseus-lat2.xml', 'boe', 'Boethius', 'De consolatione philosophiae', 'fath', 7, 'Boeth. Cons. ', [90, 230, 400]),
 ('stoa0238/stoa001/stoa0238.stoa001.perseus-lat2.xml', 'prud', 'Prudentius', 'Liber Peristephanon', 'fath', 8, 'Prud. Perist. ', [70, 170, 300]),
]
def words(s): return len(s.split())
def clean(el):
    out = []
    def rec(e):
        if not isinstance(e.tag, str): return
        tag = e.tag.replace(NS, '')
        if tag in ('note', 'bibl', 'pb', 'del', 'sic', 'head', 'title', 'label'):
            return
        if e.text: out.append(e.text)
        for c in e:
            rec(c)
            if c.tail: out.append(c.tail)
    rec(el)
    return re.sub(r'\s+', ' ', ''.join(out)).strip()
def units(fn):
    raw = open(B + fn, encoding='utf-8').read()
    raw = raw.replace('&mdash;', '—').replace('&ndash;', '–').replace('&nbsp;', ' ').replace('&lsquo;', '‘').replace('&rsquo;', '’').replace('&ldquo;', '“').replace('&rdquo;', '”')
    raw = re.sub(r'<\?xml[^>]*\?>', '', raw, count=1)
    root = ET.fromstring(raw)
    body = None
    for e in root.iter(NS + 'body'): body = e
    res = []
    def walk(e, cite):
        if not isinstance(e.tag, str): return
        tag = e.tag.replace(NS, '')
        n = e.get('n')
        if tag == 'div' and e.get('type') == 'textpart' and n: cite = cite + [n]
        if tag in ('p', 'l'):
            tx = clean(e)
            if tx: res.append(('.'.join(c for c in cite if c != 'lyrics') + ('.' + n if tag == 'l' and n else ''), tx, tag))
            return
        for c in e: walk(c, cite)
    walk(body, [])
    return res
texts = []
for fn, tid, au, work, topic, base, pre, sizes in SRC:
    try: us = units(fn)
    except Exception as ex:
        print('FAIL', fn, ex); continue
    # drop bad units: Greek letters, brackets with lacunae, editorial marks
    us = [u for u in us if not re.search(r'[Ͱ-Ͽἀ-῿†]|\*\*\*|<|>', u[1]) and 4 <= words(u[1]) <= 160]
    i = 0
    for k, sz in enumerate(sizes):
        cur = []; n = 0
        while i < len(us) and n < sz:
            cur.append(us[i]); n += words(us[i][1]); i += 1
        if not cur or n < sz * 0.6: break
        lines = [[tx, '', (pre + c) if c else ''] for c, tx, tg in cur]
        sc = max(1, sum(len(re.findall(r'[.;:?!]', x[1])) or 1 for x in cur)); msl = n / sc
        gr = max(1, min(8, base + (1 if msl > 30 else -1 if msl < 8 else 0)))
        lv = (gr - 1) * 5 + 1 + min(4, int(msl / 8))
        texts.append({'id': f'{tid}-{k+1}', 'gr': gr, 'lv': lv, 'track': topic if topic in ('hist', 'orat', 'poet', 'fath') else 'cla', 'topic': topic,
                      'author': au, 'work': f'{work}, part {k+1} ({n} words)', 'title': ' '.join(lines[0][0].split()[:4]) + ' …',
                      'ed': 'Perseus Digital Library, canonical-latinLit (CC BY-SA). Text as in the edition named there; no English translation yet.',
                      'lines': lines, 'long': True})
print(len(texts), 'texts', sum(len(t['lines']) for t in texts), 'lines')
hdr = '/* Latinum · more readings from the Perseus canonical-latinLit TEI files (github.com/PerseusDL/canonical-latinLit; CC BY-SA). No English translations yet. Built by tools/latin_tei.py. */\n'
open(OUT, 'w', encoding='utf-8').write(hdr + 'window.FONTES_TEXTS = (window.FONTES_TEXTS || []).concat(' + json.dumps(texts, ensure_ascii=False, indent=0) + ');\n')
for t in texts: print(t['id'], t['gr'], t['lv'], t['title'], '|', t['lines'][0][2], '|', len(t['lines']))
