"""Two thousand more polyphonic settings for the Cantare library (December 2026), from digital editions on GitHub:
  - Palestrina, 101 masses section by section (music21 corpus; Humdrum edition by John Miller, 2000), the six masses
    already in the library (from CRIM and the Polish archives) left out
  - Tasso in Music Project (Emiliano Ricciardi, Craig Stuart Sapp; Humdrum): the complete settings for voices only
    (those whose voices all survive; settings with basso continuo are left out)
  - Orlande and Rudolph de Lassus, Geistliche Psalmen mit dreyen Stimmen (1588), edited by Wolfgang Drescher (Humdrum)
  - Trecento: Italian and related polyphony of the fourteenth century from the music21 corpus (MusicXML, after PMFC)
  - The 1520s Project: the anonymous pieces (left out by build_extra.py)
  - Josquin Research Project: pieces added to the JRP since build_all.py ran (Binchois and others)
  - Polish Music Heritage in Open Access: sixteenth-century sources whatever the composer, all anonymous pieces from
    seventeenth-century sources, and composers who died by 1680 (Pękiel, Förster, Leszczyński ...), voices only
Adds to OUT (the app's jrp/ folder): p/<id>.json, c/<code>.json; merges index.json and search.json.
Idempotent: run after build_more.py (and again after any rerun of it); what an earlier run added is taken out first.
Sources are expected under /home/claude/src (see SRC_* below). SOURCES picks which of them go in."""
import glob, json, os, re, sys, html, hashlib
from fractions import Fraction as Fr
sys.path.insert(0, os.path.dirname(__file__))
from kern2cantare import build as kbuild
from xml2cantare import read as xread
from cantare_emit import emit, pick_clef

OUT = sys.argv[1]
SOURCES = set((sys.argv[2] if len(sys.argv) > 2 else 'pal,tasso,lassus,trecento,1520s,jrp,pol').split(','))
S = '/home/claude/src'
SRC_PAL = f'{S}/m21/music21/corpus/palestrina'
SRC_TRE = f'{S}/m21/music21/corpus/trecento'
SRC_TAS = f'{S}/tasso'
SRC_LAS = f'{S}/lassus-geistliche-psalmen/kern'
SRC_1520 = f'{S}/1520s-project-scores/humdrum/Any'
SRC_JRP = f'{S}/jrp'
SRC_POL = f'{S}/pol'
PREFIXES = ('PA_', 'TM_', 'LG_', 'TR_', 'AN_', 'JR_', 'PX_')
FLAG = 'more2'
MORE_GROUP = 'More, from further digital editions (2026)'

# the composer tables of build_more.py (its head, before any work is done)
_src = open(os.path.join(os.path.dirname(__file__), 'build_more.py'), encoding='utf-8').read()
_ns = {'__file__': os.path.join(os.path.dirname(__file__), 'build_more.py'), 'sys': sys, 're': re}
exec(_src[_src.index('# composer code ->'):_src.index('\ndef u(')], _ns)
C, POLNAME = _ns['C'], _ns['POLNAME']
C.update({
    'Tas': ('Tasso in Music: settings of Tasso’s poetry, 1570–1650', 'Tasso settings'),
    'Tre': ('Trecento: polyphony of the fourteenth century', 'Trecento'),
    'Any': ('Anonymous, from the 1520s Project', 'anonymous'),
    'Pek': ('Bartłomiej Pękiel', 'Pękiel'), 'Fst': ('Kaspar Förster', 'Förster'), 'Lsz': ('Władysław Leszczyński', 'Leszczyński'),
    'Rat': ('Lorenzo Ratti', 'Ratti'), 'Luk': ('Maciej Łukaszewicz', 'Łukaszewicz'), 'Bin': ('Gilles Binchois', 'Binchois'),
    'Agr': ('Alexander Agricola', 'Agricola'), 'Jos': ('Josquin des Prez', 'Josquin'),
})
POLNAME.update({'Pękiel, Bartłomiej': 'Pek', 'Förster, Kaspar': 'Fst', 'Leszczyński, Władysław': 'Lsz', 'Ratti, Lorenzo': 'Rat',
                'Łukaszewicz, Maciej': 'Luk'})
MOVE = ['Kyrie', 'Christe', 'Gloria', 'Et in terra', 'Credo', 'Patrem', 'Sanctus', 'Benedictus', 'Agnus']
NOTE_SB = 'Note values as in the edition (whole note = semibreve)'


def u(x): return html.unescape(x or '').strip()


def norm(t): return re.sub(r'[^a-z0-9]', '', (t or '').lower().replace('æ', 'ae').replace('j', 'i').replace('v', 'u').replace('y', 'i'))


def hdr(txt): return dict(re.findall(r'^!!!([^:\s]+):[ \t]*(.*)$', txt, re.M))


VAL = {'Mx': 16, 'L': 8, 'B': 4, 'S': 2, 'M': 1, 'Sm': Fr(1, 2), 'F': Fr(1, 4)}


def length(n):
    t = Fr(0)
    for m in re.finditer(r'(?:^|\s)r?\d*[#bn^]*(Mx|L|B|Sm|S|M|F)(k?)(\.?)', n):
        t += Fr(VAL[m.group(1)]) * (Fr(2, 3) if m.group(2) else 1) * (Fr(3, 2) if m.group(3) else 1)
    return t


def sound(poly):
    """at least two voices, every voice has notes, and the voices last about as long as each other"""
    if not poly or len(poly) < 2 or not all(re.search(r'(?:^|\s)\d', v['n']) for v in poly): return False
    ls = [length(v['n']) for v in poly]
    return max(ls) - min(ls) <= max(ls) / 10


def vname(n):
    n = (n or '').replace('ſ', 's').strip().strip('"').strip()
    n = re.sub(r'^\[(.*)\]$', r'\1', n).rstrip('.:').strip()
    if n.isupper(): n = n.title()
    n = n.replace('Qvinto', 'Quinto')
    return re.sub(r'([A-Za-z])(\d+)$', r'\1 \2', n)


def clean_lyr(l):
    l = html.unescape(l).replace('ſ', 's').replace('`', "'")
    return re.sub(r'\s+', ' ', l).strip()


def reclef(poly):
    for v in poly:
        steps = [int(m.group(1)) for m in re.finditer(r'(?:^|\s)(\d+)', v['n'])]
        if steps: v['c'] = pick_clef(steps)
        if v.get('lyr'): v['lyr'] = clean_lyr(v['lyr'])
        if v.get('nm'):
            v['nm'] = vname(v['nm'])
            if not v['nm']: v.pop('nm')
    return poly


def voices_bit(poly):
    names = [v.get('nm') for v in poly]
    return f'{len(poly)} voices' + (f" ({', '.join(names)})" if all(names) else '') + ', each on its own staff.'


CONT = re.compile(r'contin|b\.\s*c\.|organo|organ\b', re.I)


def has_continuo(poly, *texts):
    """a voice named as a continuo, or a print 'con il basso continuo': pieces with continuo stay out of the library"""
    return any(CONT.search(v.get('nm') or '') for v in poly) or any(re.search(r'continuo', t or '', re.I) for t in texts)


def music_key(poly):
    return hashlib.md5('|'.join(v['n'] for v in poly).encode()).hexdigest()


pieces, works, fails = {}, {}, []
seen_title, seen_music = set(), set()

# what the library already has, so that nothing comes in twice
search0 = [x for x in json.load(open(f'{OUT}/search.json', encoding='utf-8')) if not x[0].startswith(PREFIXES)]
have_titles = {norm(re.sub(r'\s*\([^()]*\)$', '', t)) + '|' + norm(c) for _, t, c in search0}
have_full = {norm(t) for _, t, c in search0}
have_ids = {x[0] for x in search0}


def add(code, pid, kind, group, piece):
    key = (code, norm(piece['title']))
    mk = music_key(piece['poly'])
    if key in seen_title or mk in seen_music or norm(piece['title']) in have_full:
        fails.append((pid, 'twice')); return False
    seen_title.add(key); seen_music.add(mk)
    piece.setdefault('c', piece['poly'][0]['c'])
    pieces[pid] = piece
    works.setdefault(code, []).append((kind, group, pid))
    return True


def finish(item, piece):
    if item.get('cut'): piece['cut'] = True
    if item.get('ms'): piece['ms'] = item['ms']
    return piece


# ---------------- Palestrina masses (music21 corpus) ----------------
PAL_HAVE = {norm(x) for x in ('Missa Benedicta es', 'Missa Nigra sum', 'Missa Quem dicunt homines', 'Missa Spem in alium',
                               'Missa Inviolata', 'Missa Sicut lilium inter spinas')}
FIRST = {'Kyrie': 'Kyrie I', 'Gloria': 'Gloria: Et in terra pax', 'Credo': 'Credo: Patrem omnipotentem', 'Sanctus': 'Sanctus',
         'Benedictus': 'Benedictus', 'Agnus II': 'Agnus Dei II'}
SECT = {'Agnus': 'Agnus Dei', 'Agnus I': 'Agnus Dei I', 'Agnus II': 'Agnus Dei II', 'B.Hosanna': 'Hosanna', 'H.coda': 'Hosanna, coda',
        'coda': 'coda', 'Pleni': 'Pleni sunt caeli', 'Crucifixus': 'Crucifixus', 'Et in Spiritum': 'Et in Spiritum Sanctum',
        'dona nobis': 'Dona nobis pacem'}


def pal_names(txt):
    """the voice names of the local comment under the exclusive interpretations (!Bassus  !Tenor 2 ...), top voice first"""
    lines = txt.split('\n')
    for i, ln in enumerate(lines):
        if ln.startswith('**'):
            for l2 in lines[i + 1:i + 8]:
                if l2.startswith('!') and not l2.startswith('!!'):
                    return [x.lstrip('!').strip() for x in l2.split('\t')][::-1]
            break
    return []


if 'pal' in SOURCES:
    def palsort(f):
        b = os.path.basename(f)[:-4]
        m = re.match(r'([A-Za-z]+)(?:_(\d+))?(?:_([a-z]))?$', b)
        return (m.group(1), int(m.group(2) or -1), m.group(3) or '') if m else (b, 0, '')
    for f in sorted(glob.glob(f'{SRC_PAL}/*.krn'), key=palsort):
        txt = open(f, encoding='utf-8', errors='replace').read()
        h = hdr(txt)
        opr, omd, otl = u(h.get('OPR')), u(h.get('OMD')), u(h.get('OTL'))
        if norm(opr) in PAL_HAVE or 'rpt' in omd: continue
        try:
            meta, item = kbuild(f)
        except Exception as e:
            fails.append((f, repr(e)[:100])); continue
        poly = item['poly']
        names = pal_names(txt)
        if len(names) == len(poly):
            for v, nm in zip(poly, names):
                if nm: v['nm'] = nm
        poly = reclef(poly)
        if not sound(poly): fails.append((f, 'uneven')); continue
        if sum(length(poly[0]['n']) for _ in [0]) < 24 and otl in ('coda', 'H.coda', 'Amen'):
            fails.append((f, 'a short coda')); continue
        if omd:
            part = FIRST.get(omd, omd) if otl == 'First Section' else f"{omd}: {SECT.get(otl, otl)}"
        else:
            part = SECT.get(otl, otl)
        b = os.path.basename(f)[:-4]
        pid = 'PA_' + b
        title = f'{part} (Palestrina, {opr})'
        bits = [f'Giovanni Pierluigi da Palestrina, {opr}, {part}.', voices_bit(poly)]
        if h.get('PWK') or h.get('YOR'):
            bits.append('Source: ' + '; '.join(x for x in (u(h.get('PWK')), u(h.get('YOR'))) if x) + '.')
        bits += ['No text in this edition.', NOTE_SB + '; editorial accidentals small above the staff.']
        cr = (f'From the music21 corpus (web.mit.edu/music21; palestrina/{b}); Humdrum edition by John Miller (2000). '
              'Distributed with the music21 corpus by permission of the encoder; non-commercial use.')
        piece = finish(item, {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': pid, 'poly': poly})
        add('Pal', pid, 'mass', opr, piece)

# ---------------- Tasso in Music Project ----------------
TAS_COLL = {'Trm': 'Rime', 'Tam': 'Aminta', 'Tsg': 'Gerusalemme liberata', 'Tbv': 'other works', 'Tco': 'other works',
            'Tec': 'other works', 'Tri': 'other works', 'Trt': 'Il re Torrismondo'}


def person(com):
    com = re.sub(r'\s+', ' ', u(com)).strip()
    if ',' in com:
        last, first = [x.strip() for x in com.split(',', 1)]
        return (f'{first} {last}'.strip(), last)
    return (com, com.split()[-1] if com else 'Anonymous')


if 'tasso' in SOURCES:
    for f in sorted(glob.glob(f'{SRC_TAS}/*/kern/*.krn')):
        txt = open(f, encoding='utf-8', errors='replace').read()
        h = hdr(txt)
        if u(h.get('complete')) == 'N':
            continue
        insts = re.findall(r'\*I"([^\t\n]*)', txt)
        if any(re.search(r'organ|liuto|tiorba|chitarr|violin|viol', x, re.I) for x in insts):
            fails.append((f, 'with instruments')); continue
        try:
            meta, item = kbuild(f)
        except Exception as e:
            fails.append((f, repr(e)[:100])); continue
        if any(re.search(r'contin|b\.\s*c\.', x, re.I) for x in insts) or any(re.search(r'contin|b\.\s*c\.', v.get('nm') or '', re.I) for v in item['poly']):
            fails.append((f, 'with continuo: left out')); continue
        if has_continuo(item['poly'], h.get('PTL'), h.get('OPR')):
            fails.append((f, 'with continuo: left out')); continue
        bc = False
        poly = reclef(item['poly'])
        if not sound(poly): fails.append((f, 'a voice is lost or uneven')); continue
        cat = os.path.basename(f).split('-')[0]
        full, last = person(h.get('COM'))
        otl = u(h.get('OTL')) or os.path.basename(f).split('-', 1)[1].split('--')[0].replace('_', ' ')
        yr = (re.findall(r'\d{4}', h.get('PDT', '')) or [''])[0]
        ptl, ppp, ppr = u(h.get('PTL')), u(h.get('PPP')), u(h.get('PPR'))
        pid = 'TM_' + re.sub(r'\W+', '_', cat)
        title = f'{otl} ({last}{", " + yr if yr else ""})'
        src = ', '.join(x for x in (ppp, ppr, yr) if x)
        where = TAS_COLL.get(cat[:3], '')
        bits = [f'{full}, {otl}' + (f', from {ptl}' if ptl else '') + (f' ({src})' if src else '') + '.',
                'A setting of Torquato Tasso' + (f'’s {where}' if where and where != 'other works' else '’s poetry') + '.',
                voices_bit(poly)]
        if bc: bits.append('In the print this setting has a basso continuo, which is left out here.')
        if u(h.get('RISM')): bits.append(f'RISM {u(h["RISM"])}.')
        bits.append(NOTE_SB + '; editorial accidentals small above the staff.')
        encs = list(dict.fromkeys(u(x) for x in re.findall(r'^!!!(?:ENC|EED):[ \t]*(.+)$', txt, re.M) if u(x)))
        cr = (f'From the Tasso in Music Project (tassomusic.org, {cat}; Emiliano Ricciardi, general editor)'
              + (f'; edited by {", ".join(encs)}' if encs else '') + '. © Emiliano Ricciardi, used for study.')
        piece = finish(item, {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': pid, 'poly': poly})
        add('Tas', pid, 'tas:' + last, full, piece)

# ---------------- Lassus, Geistliche Psalmen (1588) ----------------
if 'lassus' in SOURCES:
    for f in sorted(glob.glob(f'{SRC_LAS}/*.krn')):
        txt = open(f, encoding='utf-8', errors='replace').read()
        h = hdr(txt)
        try:
            meta, item = kbuild(f)
        except Exception as e:
            fails.append((f, repr(e)[:100])); continue
        poly = reclef(item['poly'])
        if not sound(poly): fails.append((f, 'uneven')); continue
        code = 'Rla' if 'Rudolph' in h.get('COM', '') else 'Las'
        num = int(u(h.get('ONM')) or re.match(r'\d+', os.path.basename(f)).group(0))
        la = u(h.get('OTL@@LA')) or u(h.get('OTL'))
        de = u(h.get('OTL-incipit@@DE'))
        pid = f'LG_{num:02d}'
        title = f'{de} (Psalm {la}; {C[code][1]}, Geistliche Psalmen)'
        bits = [f'{C[code][0]}, {de}: Psalm {la} in Caspar Ulenberg’s German rhymed version, no. {num} of the Geistliche Psalmen mit dreyen Stimmen (Munich, 1588), by Orlande de Lassus and his son Rudolph.',
                voices_bit(poly), NOTE_SB + '; editorial accidentals small above the staff.']
        cr = 'From the edition of Wolfgang Drescher (lassus.mh-freiburg.de; github.com/WolfgangDrescher/lassus-geistliche-psalmen).'
        piece = finish(item, {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': pid, 'poly': poly})
        add(code, pid, 'cycle', 'Geistliche Psalmen mit dreyen Stimmen (1588)', piece)

# ---------------- Trecento (music21 corpus) ----------------
TRE_WHO = [(r'landini', 'Francesco Landini'), (r'jacopo', 'Jacopo da Bologna'), (r'giovanni', 'Giovanni da Cascia'),
           (r'piero', 'Maestro Piero'), (r'bartholus|bartolino', 'Bartholus de Florentia'), (r'lorenzo', 'Lorenzo da Firenze'),
           (r'gra[tc]i?osus|grattosus', 'Gratiosus de Padua'), (r'philippoctus|caserta', 'Philippoctus de Caserta'),
           (r'gherardello', 'Gherardello da Firenze'), (r'egardus', 'Egardus'), (r'barbitonsoris', 'Barbitonsoris'),
           (r'mediolano', 'Mediolano'), (r'ciconia', 'Johannes Ciconia'), (r'chipre', 'Chipre'), (r'perrinet', 'Perrinet'),
           (r'guymont', 'Guymont'), (r'graneti', 'Johannes Graneti'), (r'vitry', None)]
if 'trecento' in SOURCES:
    for f in sorted(glob.glob(f'{SRC_TRE}/*.xml')):
        b = os.path.basename(f)[:-4]
        if b.endswith('_bak'): continue
        try:
            meta, met, parts = xread(f)
        except Exception as e:
            fails.append((f, repr(e)[:100])); continue
        if any(e['u'].denominator not in (1, 2, 4, 8, 3, 6, 12) for p in parts for e in p['ev']):
            fails.append((f, 'values the converter cannot show')); continue
        parts = [p for p in parts if any(not e['r'] for e in p['ev'])]
        if len(parts) < 2: fails.append((f, 'empty')); continue
        raw = (meta.get('composer') or '').split('\n')[0]
        hay = (raw + ' ' + b).lower()
        who = next((w for k, w in TRE_WHO if re.search(k, hay)), 'Anonymous')
        if who is None: continue           # Vitry's motets: in the library from Measuring Polyphony
        if who == 'Anonymous' and re.search(r'(?<=Anonymous )\S.*', raw) is None and raw and not raw.lower().startswith('anon'):
            who = 'Anonymous'
        siglum = re.sub(r'^(Anonymous|Anonyous|anonymous)\s*', '', raw).strip() if who == 'Anonymous' else ''
        for p in parts:
            p['sigflat'] = {L for L, a in p['key'].items() if a == -1}
            p['name'] = (p['name'] or '').strip()
        gb = sum(1 for p in parts if p['key'].get('b') == -1) * 2 > len(parts)
        beats = int(met[0]) if met and met[0] and met[0].isdigit() else 2
        perfect = beats % 3 == 0
        try:
            poly = reclef(emit(parts, gb, perfect))
        except Exception as e:
            fails.append((f, repr(e)[:100])); continue
        if not sound(poly): fails.append((f, 'uneven')); continue
        ttl = re.sub(r'\s+', ' ', meta.get('title') or '').strip()
        ttl = re.sub(r'^\d+[a-z]?\s*(\(\d+\))?\.?\s*', '', ttl)
        if not ttl:
            ttl = re.sub(r'^PMFC_\d+[-_](\d+[-_])?', '', b)
            ttl = re.sub(r'^[A-Z][a-z]+[-_]\d+[a-z]?[-_]', '', ttl).replace('_', ' ').replace('-', ' ')
        ttl = ttl.strip(' .')
        ttl = ttl[:1].upper() + ttl[1:]
        vol = re.match(r'PMFC_(\d+)', b)
        pid = 'TR_' + re.sub(r'\W+', '_', b).strip('_')
        short = who.split()[-1] if who not in ('Anonymous', 'Egardus', 'Chipre', 'Perrinet', 'Guymont', 'Mediolano', 'Barbitonsoris') else who.lower() if who == 'Anonymous' else who
        if who.startswith(('Jacopo', 'Giovanni', 'Lorenzo', 'Gherardello', 'Bartholus', 'Gratiosus', 'Philippoctus')): short = who.split()[0]
        if who == 'Maestro Piero': short = 'Piero'
        tag = ''
        if vol:
            no = re.match(r'PMFC_\d+[-_](\d+[a-z]?)', b)
            tag = f'PMFC {int(vol.group(1))}' + (f'/{no.group(1)}' if no else '')
        generic = re.fullmatch(r'(Kyrie|Gloria|Credo|Sanctus|Agnus|Agnus Dei|Benedicamus|Benedicamus Domino|Ite missa est)\b.*', ttl) and len(ttl.split()) <= 3
        title = f'{ttl} ({short}, {tag})' if tag and (who == 'Anonymous' or generic) else f'{ttl} ({short})'
        bits = [f'{who}{" (" + siglum + ")" if siglum else ""}, {ttl}.', voices_bit(poly)]
        if vol: bits.append(f'After Polyphonic Music of the Fourteenth Century, vol. {int(vol.group(1))}.')
        if not any(v.get('lyr') for v in poly): bits.append('No text in this edition.')
        bits.append('Note values as in the edition, which reduces them (a quarter note = minim).')
        cr = f'From the music21 corpus (web.mit.edu/music21; trecento/{b}); encoded by Michael Scott Cuthbert and the music21 project. Distributed with permission of the encoders.'
        piece = {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': 'O' if perfect else 'C', 'b': gb, 'jrp': pid, 'poly': poly}
        add('Tre', pid, 'tre:' + who, '', piece)

# ---------------- The 1520s Project: anonymous pieces ----------------
if '1520s' in SOURCES:
    for f in sorted(glob.glob(f'{SRC_1520}/*.krn')):
        txt = open(f, encoding='utf-8', errors='replace').read()
        yec = re.findall(r'^!!!YEC:\s*(.*)$', txt, re.M)
        yem = re.findall(r'^!!!YEM:\s*(.*)$', txt, re.M)
        if not ((all('Benjamin Ory' in y for y in yec) if yec else True) or any('CC' in y or 'Creative Commons' in y for y in yem)):
            fails.append((f, 'other rights holder: left out')); continue
        try:
            meta, item = kbuild(f)
        except Exception as e:
            fails.append((f, repr(e)[:100])); continue
        poly = reclef(item['poly'])
        if not sound(poly): fails.append((f, 'uneven')); continue
        base = os.path.basename(f).split('-')[0]
        otl = u(meta.get('OTL') or os.path.basename(f).split('-', 2)[-1][:-4].replace('_', ' '))
        opr = u(meta.get('OPR', ''))
        agn = u(meta.get('AGN', ''))
        mass = agn.startswith('Mass') and opr.lower().startswith('missa')
        pid = 'AN_' + base
        title = f'{otl} (anonymous, {opr})' if mass else f'{otl} (anonymous)'
        bits = [f"Anonymous, {opr + ', ' if opr else ''}{otl}.", voices_bit(poly)]
        if meta.get('SMS'): bits.append(f"Source: {u(meta['SMS'])}.")
        if not any(v.get('lyr') for v in poly): bits.append('No text in this edition.')
        bits.append(NOTE_SB + ', at the original pitch; coloured notes stand for the triplet groups; editorial accidentals small above the staff.')
        enc = u(meta.get('EED') or meta.get('ENC') or 'Benjamin Ory')
        cr = f'From The 1520s Project (1520s-project.org, {base}); encoded by {enc}. Licence: CC BY-NC 4.0.'
        piece = finish(item, {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': pid, 'poly': poly})
        kind = 'mass' if mass else 'motets' if 'Motet' in agn else 'songs' if any(k in agn for k in ('Chanson', 'Madrigal', 'Secular', 'Frottola')) else 'other'
        add('Any', pid, kind, opr if mass else '', piece)

# ---------------- Josquin Research Project: newer pieces ----------------
if 'jrp' in SOURCES:
    for f in sorted(glob.glob(f'{SRC_JRP}/*/*.krn')):
        base = os.path.basename(f).split('-')[0]
        code = base[:3]
        if base in have_ids or code not in C: continue
        try:
            meta, item = kbuild(f)
        except Exception as e:
            fails.append((f, repr(e)[:100])); continue
        poly = reclef(item['poly'])
        if not sound(poly): fails.append((f, 'uneven')); continue
        otl = u(meta.get('OTL') or os.path.basename(f).split('-', 1)[1][:-4].replace('_', ' '))
        opr = u(meta.get('OPR', ''))
        com = u(meta.get('COM', ''))
        short = C[code][1] + ('?' if '?' in com else '')
        title = f'{otl} ({short}, {opr})' if opr else f'{otl} ({short})'
        bits = [f"{C[code][0]}{' (doubtful attribution)' if '?' in com else ''}, {opr + ', ' if opr else ''}{otl}.", voices_bit(poly)]
        encs = u(meta.get('ENC') or meta.get('EED') or '')
        bits.append(f'From the Josquin Research Project (josquin.stanford.edu, {base})' + (f'; encoded by {encs}' if encs else '') + '.')
        if not any(v.get('lyr') for v in poly): bits.append('No text in this edition.')
        bits.append(NOTE_SB + '; coloured notes stand for the triplet groups; editorial accidentals small above the staff.')
        cr = f'From the Josquin Research Project (josquin.stanford.edu, {base}). Licence: CC BY-NC 4.0.'
        piece = finish(item, {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': 'JR_' + base, 'poly': poly})
        agn = u(meta.get('AGN', ''))
        kind = 'mass' if opr.lower().startswith('missa') else 'songs' if any(k in agn for k in ('Song', 'Chanson', 'Secular')) else 'motets'
        add(code, 'JR_' + base, kind, opr if kind == 'mass' else '', piece)

# ---------------- Polish archives: the wider net ----------------
VOCAL = {'tenor', 'alto', 'bass', 'soprn', 'vox', 'canto', 'coro', 'sesto', 'quinto', 'mezzo', 'male', 'feme', 'ctenor', 'calto'}


def death(cdt):
    ys = [int(y) for y in re.findall(r'(\d{4})', cdt or '')]
    return ys[-1] if len(ys) >= 2 else None


if 'pol' in SOURCES:
    for f in sorted(glob.glob(f'{SRC_POL}/*/kern/*.krn')):
        base = os.path.basename(f).split('_')[0]
        pid0 = 'PL_' + re.sub(r'\W+', '_', base).strip('_')
        if pid0 in have_ids: continue
        txt = open(f, encoding='utf-8', errors='replace').read()
        h = hdr(txt)
        if txt.count('**kern') < 2: continue
        if 'empty' in h.get('AIN', '') or re.search(r'tylko|brak|niekompl', h.get('ONB-nifc', ''), re.I): continue
        if set(re.findall(r'[a-zA-Z]+', h.get('AIN', ''))) - VOCAL: continue
        cen = (h.get('cenid') or '')[:4]
        com = u(h.get('COM'))
        anon = com.startswith('Anonim') or not com
        d = death(h.get('CDT'))
        if not (cen == '15xx' or (cen == '16xx' and (anon or (d and d <= 1680)))): continue
        code = 'Apl' if anon else POLNAME.get(com)
        if not code: fails.append((f, 'composer without a code: ' + com)); continue
        try:
            meta, item = kbuild(f)
        except Exception as e:
            fails.append((f, repr(e)[:100])); continue
        poly = reclef(item['poly'])
        if not sound(poly): fails.append((f, 'incomplete')); continue
        if has_continuo(poly, h.get('OPR'), h.get('PTL')): fails.append((f, 'with continuo: left out')); continue
        otl = u(h.get('OTL')) or 'Untitled'
        opr = u(h.get('OPR'))
        short = C[code][1]
        shelf = ' '.join(x for x in (u(h.get('SMS-siglum')), u(h.get('SMS-shelfmark'))) if x)
        if code == 'Apl':
            title = f'{otl} (anonymous, {opr})' if opr else f'{otl} (anonymous, {u(h.get("SMS-shelfmark"))})'
        else:
            title = f'{otl} ({short}, {opr})' if opr else f'{otl} ({short})'
        bits = [f"{'Anonymous' if code == 'Apl' else C[code][0]}, {opr + ', ' if opr else ''}{otl}.", voices_bit(poly)]
        if shelf: bits.append(f'Source: {shelf}.')
        if not any(v.get('lyr') for v in poly): bits.append('No text in this edition.')
        bits.append('Note values as in the edition (whole note = semibreve), at the pitch of the edition; editorial accidentals small above the staff.')
        encs = list(dict.fromkeys(u(x) for x in re.findall(r'^!!!(?:ENC|EED):[ \t]*(.+)$', txt, re.M) if u(x)))
        cr = (f'From Polish Music Heritage in Open Access (Fryderyk Chopin Institute, polishscores.org; {base})'
              + (f'; encoded by {", ".join(encs)}' if encs else '') + '. Licence: CC BY 4.0.')
        pid = 'PX_' + re.sub(r'\W+', '_', base).strip('_')
        piece = finish(item, {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': pid, 'poly': poly})
        agn = u(h.get('AGN')).lower()
        if opr and re.match(r'missa|msza', opr, re.I): kind, grp = 'mass', opr
        elif opr: kind, grp = 'cycle', opr
        else: kind, grp = ('songs' if 'secular' in agn or 'madrigal' in agn else 'motets'), ''
        add(code, pid, kind, grp, piece)

# ---------------- write ----------------
os.makedirs(f'{OUT}/p', exist_ok=True)
for old in glob.glob(f'{OUT}/p/*.json'):
    if os.path.basename(old).startswith(PREFIXES) and os.path.basename(old)[:-5] not in pieces:
        os.remove(old)
for pid, p in pieces.items():
    with open(f'{OUT}/p/{pid}.json', 'w', encoding='utf-8') as fh:
        json.dump(p, fh, ensure_ascii=False, separators=(',', ':'))


def stub(pid):
    p = pieces[pid]
    s = {k: p[k] for k in ('title', 'desc', 't', 'b', 'c', 'cut') if k in p}
    s['n'] = ' '.join(p['poly'][0]['n'].split()[:30]); s['jrp'] = pid
    return s


def mov_rank(t):
    return next((i for i, w in enumerate(MOVE) if t.startswith(w)), 9)


index = json.load(open(f'{OUT}/index.json', encoding='utf-8'))
index = [c for c in index if not c.get(FLAG)]
for c in index:
    if 'count1' in c: c['count'] = c.pop('count1'); c['note'] = c.pop('note1')
search = search0
codes = {c['code'] for c in index}
KINDS = (('motets', 'Motets and other sacred pieces', 'Sacred pieces, in all their voices.'),
         ('songs', 'Songs and madrigals', 'Secular pieces, in all their voices.'),
         ('other', 'Other pieces', 'Everything else.'))

for code, lst in works.items():
    subs, masses, cycles = [], {}, {}
    for kind, grp, pid in lst:
        if kind == 'mass': masses.setdefault(grp, []).append(pid)
        elif kind == 'cycle': cycles.setdefault(grp, []).append(pid)
    for g in [g for g, ids in cycles.items() if len(ids) == 1]:
        pid = cycles.pop(g)[0]
        lst = [('motets' if p == pid else k, gg, p) for k, gg, p in lst]
    if masses:
        ms = []
        for m in sorted(masses, key=lambda x: x.lower()):
            ids = sorted(masses[m], key=lambda i: (mov_rank(re.sub(r'^\W+', '', pieces[i]['title'])), i))
            ms.append({'group': m, 'note': f'{C[code][0] if code not in ("Any", "Apl") else "Anonymous"}. The movements of the mass, each on its own'
                       + (', section by section.' if code == 'Pal' else '.'), 'items': [stub(i) for i in ids]})
        subs.append({'group': 'Masses', 'note': f'{len(ms)} {"mass" if len(ms) == 1 else "masses"}, movement by movement.', 'subs': ms})
    if cycles:
        cs = [{'group': g, 'note': f'{len(ids)} pieces, in the order of the source.', 'items': [stub(i) for i in sorted(ids)]}
              for g, ids in sorted(cycles.items(), key=lambda x: x[0].lower())]
        subs.append({'group': 'Sets and cycles', 'note': 'Pieces that belong together: offices, psalters, collections.', 'subs': cs})
    # the collections, composer by composer, under a heading the library search knows as songs
    for pre, noun, head in (('tas:', 'setting', ('Madrigals and songs, by composer', 'Settings of Tasso’s poems, mostly madrigals for four to six voices, by some 110 composers.')),
                            ('tre:', 'piece', ('Songs and sacred pieces, by composer', 'Madrigals, ballate, cacce and mass movements of the fourteenth and early fifteenth centuries.'))):
        ks = sorted({k for k, g, p in lst if k.startswith(pre)}, key=lambda k: (k[4:] == 'Anonymous', k[4:].lower()))
        inner = []
        for k in ks:
            ids = sorted([p for kk, g, p in lst if kk == k], key=lambda i: pieces[i]['title'].lower())
            nm = next(g for kk, g, p in lst if kk == k) if pre == 'tas:' else k[4:]
            inner.append({'group': nm or k[4:], 'note': f'{len(ids)} {noun if len(ids) == 1 else noun + "s"}.', 'items': [stub(i) for i in ids]})
        if inner: subs.append({'group': head[0], 'note': head[1], 'subs': inner})
    for kind, gt, gn in KINDS:
        ids = sorted([pid for k, g, pid in lst if k == kind], key=lambda i: pieces[i]['title'].lower())
        if ids: subs.append({'group': gt, 'note': gn, 'items': [stub(i) for i in ids]})
    count = len(lst)
    path = f'{OUT}/c/{code}.json'
    if code in codes:
        cj = json.load(open(path, encoding='utf-8'))
        cj['subs'] = [s for s in cj['subs'] if not s.get(FLAG)]
        cj['subs'].append({'group': MORE_GROUP, 'note': 'Further pieces, from other digital editions.', 'subs': subs, FLAG: True})
        with open(path, 'w', encoding='utf-8') as fh:
            json.dump(cj, fh, ensure_ascii=False, separators=(',', ':'))
        for c in index:
            if c['code'] == code:
                c['count1'], c['note1'] = c['count'], c['note']
                c['count'] += count
                c['note'] = f"{c['count']} pieces."
    else:
        with open(path, 'w', encoding='utf-8') as fh:
            json.dump({'code': code, 'subs': subs}, fh, ensure_ascii=False, separators=(',', ':'))
        first = stub(lst[0][2])
        nm = len(masses)
        index.append({'code': code, 'group': C[code][0], 'count': count, 'extra': True, FLAG: True,
                      'note': f'{count} {"piece" if count == 1 else "pieces"}' + (f', {nm} {"mass" if nm == 1 else "masses"}' if nm else '') + '.',
                      'first': {k: first[k] for k in ('title', 't', 'b', 'c', 'n', 'cut') if k in first}})
    for kind, grp, pid in lst:
        search.append([pid, pieces[pid]['title'], C[code][0]])

# composers' order: build_more.py's sort key (surnames), with the new collections by their key word
_sk = _src[_src.index('SUR0 = {'):_src.index('\n\nindex.sort(key=sortkey)')]
exec(_sk, _ns)
_ns['SUR0'].update({C['Tas'][0]: 'Tasso', C['Tre'][0]: 'Trecento', 'Bartłomiej Pękiel': 'Pekiel', 'Kaspar Förster': 'Forster',
                    'Władysław Leszczyński': 'Leszczynski', 'Maciej Łukaszewicz': 'Lukaszewicz'})


def skey(c):
    if c['code'] == 'Any': return (1, 'a')
    return _ns['sortkey'](c)


index.sort(key=skey)
with open(f'{OUT}/index.json', 'w', encoding='utf-8') as fh:
    json.dump(index, fh, ensure_ascii=False, separators=(',', ':'))
with open(f'{OUT}/search.json', 'w', encoding='utf-8') as fh:
    json.dump(search, fh, ensure_ascii=False, separators=(',', ':'))
print('added pieces', len(pieces), 'composers', len(works), 'search total', len(search))
for code, lst in sorted(works.items(), key=lambda x: -len(x[1])):
    print(f'  {code} {C[code][0]}: {len(lst)}')
from collections import Counter
print('fails', len(fails), Counter(r if not r.startswith('composer') else 'composer' for _, r in fails).most_common(12))
for f in fails[:40]: print(' ', f)
