"""More polyphony up to about 1640 for the Cantare library, from openly licensed digital editions:
  - Polish Music Heritage in Open Access (Fryderyk Chopin Institute, polishscores.org; Humdrum; CC BY 4.0):
    complete pieces only, by composers active before about 1640, and anonymous pieces from sixteenth-century
    sources and the old Kraków cathedral partbooks (Kk.I.1–50)
  - Michael Praetorius, four-voice chorales (Musae Sioniae etc.), from DDMAL's Flexible harmonic chorale annotations (Humdrum; GPL 3)
  - Il Lauro secco (Ferrara 1582), 30 five-voice madrigals, from the SEILS dataset (Humdrum; CC BY-NC-SA 4.0)
  - Nicolas Du Chemin's chanson books (Paris 1549–1568), from the Du Chemin / Lost Voices project (CESR Tours and
    Haverford College; MEI; CC BY-NC-SA 4.0): the chansons whose voices all survive
  (The Monteverdi madrigals of the music21 corpus are left out: optical recognition, the text garbled.)
Adds to OUT (the app's jrp/ folder): p/<id>.json, c/<code>.json; merges index.json and search.json.
Idempotent: run after build_all.py, build_extra.py and build_medieval.py; what an earlier run added is taken out first.
Sources are expected under /home/claude/src (see SRC_* below)."""
import glob, json, os, re, sys, html, zipfile, tempfile
from fractions import Fraction as Fr
sys.path.insert(0, os.path.dirname(__file__))
from kern2cantare import build as kbuild
from xml2cantare import read as xread
from mei2cantare import read as mread
from cantare_emit import emit, pick_clef

OUT = sys.argv[1]
SRC_POL = '/home/claude/src/pol'
SRC_PRAE = '/home/claude/src/Flexible_harmonic_chorale_annotations/kernData'
SRC_SEILS = '/home/claude/src/SEILSdataset/SEILSdataset/SEILS_with_annotations'
SRC_DCH = '/home/claude/src/duchemin/MEI_2024'
SRC_MV = '/home/claude/src/m21/music21/corpus/monteverdi'
PREFIXES = ('PL_', 'PR_', 'SE_', 'MV_', 'DC_')
MORE_GROUP = 'More, from Polish archives and other editions'

# composer code -> (full name, short name for titles)
C = {
    'Mrz': ('Luca Marenzio', 'Marenzio'), 'Gmk': ('Mikołaj Gomółka', 'Gomółka'), 'Zie': ('Mikołaj Zieleński', 'Zieleński'),
    'Stb': ('Annibale Stabile', 'Stabile'), 'Aso': ('Giovanni Matteo Asola', 'Asola'), 'Crt': ('Pierre Certon', 'Certon'),
    'Sca': ('Marco Scacchi', 'Scacchi'), 'Lil': ('Franciszek Lilius', 'Lilius'), 'Brk': ('Krzysztof Borek', 'Borek'),
    'Szd': ('Tomasz Szadek', 'Szadek'), 'Luy': ('Carl Luython', 'Luython'), 'Gou': ('Claude Goudimel', 'Goudimel'),
    'Pac': ('Asprilio Pacelli', 'Pacelli'), 'Ane': ('Giovanni Francesco Anerio', 'G. F. Anerio'), 'Seb': ('Sebastian z Felsztyna', 'Sebastian z Felsztyna'),
    'Mie': ('Marcin Mielczewski', 'Mielczewski'), 'Smn': ('Vulfran Samin', 'Samin'), 'Ruf': ('Vincenzo Ruffo', 'Ruffo'),
    'Ter': ('Bernardino Terzago', 'Terzago'), 'Org': ('Annibale Orgas', 'Orgas'), 'Wsz': ('Wacław z Szamotuł', 'Wacław z Szamotuł'),
    'Vir': ('Paolo Virchi', 'Virchi'), 'Gaw': ('Walentyn Gawara', 'Gawara'), 'Apl': ('Anonymous, from Polish sources', 'anonymous'),
    'Prt': ('Michael Praetorius', 'Praetorius'), 'Dch': ('Du Chemin chansons, Paris 1549–1568', 'Du Chemin'), 'Mvd': ('Claudio Monteverdi', 'Monteverdi'),
    # Il Lauro secco
    'Alb': ('Innocentio Alberti', 'Alberti'), 'Bdi': ('Pietro de’ Bardi', 'Bardi'), 'Bel': ('Giulio Belli', 'Belli'),
    'Bet': ('Lelio Bertani', 'Bertani'), 'Crg': ('Claudio Correggio', 'Correggio'), 'Dlc': ('Ippolito da Locca', 'da Locca'),
    'Ere': ('Giulio Eremita', 'Eremita'), 'Fio': ('Ippolito Fiorino', 'Fiorino'), 'Fro': ('Giulio Fronti', 'Fronti'),
    'Gab': ('Andrea Gabrieli', 'A. Gabrieli'), 'Gio': ('Ruggiero Giovannelli', 'Giovannelli'), 'Ing': ('Marc’Antonio Ingegneri', 'Ingegneri'),
    'Isn': ('Paolo Isnardi', 'Isnardi'), 'Luz': ('Luzzasco Luzzaschi', 'Luzzaschi'), 'Mcq': ('Giovanni de Macque', 'de Macque'),
    'Mnr': ('Francesco Manara', 'Manara'), 'Mas': ('Tiburzio Massaino', 'Massaino'), 'Mil': ('Alessandro Milleville', 'Milleville'),
    'Mos': ('Giovanni Battista Mosto', 'Mosto'), 'Per': ('Paolo Perue', 'Perue'), 'Pig': ('Paolo Pigna', 'Pigna'),
    'Prc': ('Costanzo Porta', 'Porta'), 'Spo': ('Bartolomeo Spontone', 'Spontone'), 'Str': ('Alessandro Striggio', 'Striggio'),
    'Vec': ('Orazio Vecchi', 'Vecchi'), 'Wrt': ('Giaches de Wert', 'Wert'), 'Zoi': ('Annibale Zoilo', 'Zoilo'),
    # already in the library: added to their groups
    'Pal': ('Giovanni Pierluigi da Palestrina', 'Palestrina'), 'Mor': ('Cristóbal de Morales', 'Morales'), 'Mou': ('Jean Mouton', 'Mouton'),
    'Jom': ('Jachet of Mantua', 'Jachet'), 'Jac': ('Jacotin', 'Jacotin'), 'Isa': ('Heinrich Isaac', 'Isaac'), 'Snf': ('Ludwig Senfl', 'Senfl'),
    'Lhe': ('Jean Lhéritier', 'Lhéritier'), 'Cad': ('Pierre Cadéac', 'Cadéac'), 'Her': ('Jean Hérissant', 'Hérissant'), 'Mlu': ('Pierre Moulu', 'Moulu'),
}
POLNAME = {
    'Marenzio, Luca': 'Mrz', 'Gomółka, Mikołaj': 'Gmk', 'Zieleński, Mikołaj': 'Zie', 'Stabile, Annibale': 'Stb', 'Asola, Giovanni Matteo': 'Aso',
    'Certon, Pierre': 'Crt', 'Scacchi, Marco': 'Sca', 'Lilius, Franciszek': 'Lil', 'Borek, Krzysztof': 'Brk', 'Szadek, Tomasz': 'Szd',
    'Luython, Carl': 'Luy', 'Goudimel, Claude': 'Gou', 'Pacelli, Asprilio': 'Pac', 'Anerio, Giovanni Francesco': 'Ane',
    'Sebastian z Felsztyna': 'Seb', 'Mielczewski, Marcin': 'Mie', 'Samin, Vulfran': 'Smn', 'Ruffo, Vincenzo': 'Ruf',
    'Terzago, Bernardino': 'Ter', 'Orgas, Annibale': 'Org', 'Wacław z Szamotuł': 'Wsz', 'Virchi, Paolo': 'Vir', 'Gawara, Walentyn': 'Gaw',
    'Palestrina, Giovanni Pierluigi da': 'Pal', 'Morales, Cristóbal de': 'Mor', 'Mouton, Jean': 'Mou', 'Jachet de Mantua': 'Jom',
    'Jacotin': 'Jac', 'Isaac, Heinrich': 'Isa', 'Senfl, Ludwig': 'Snf', 'Lhéritier, Jean': 'Lhe', 'Cadéac, Pierre': 'Cad',
    'Hérissant, Jehan': 'Her', 'Moulu, Pierre': 'Mlu', 'Anonim': 'Apl',
    'Lasso, Orlando di': 'Las', 'Monte, Philippe de': 'Mon', 'Croce, Giovanni': 'Cro', 'Guami, Gioseffo': 'Gua', 'Gabrieli, Andrea': 'Gab',
    'Massaino, Tiburzio': 'Mas', 'Porta, Costanzo': 'Prc', 'Sabino, Ippolito': 'Sab', 'Bazylik, Cyprian': 'Baz', 'Jarzębski, Adam': 'Jar',
    'Lasso, Rudolph di': 'Rla', 'Lasso, Ferdinand di': 'Fla', 'Gallus, Iacobus': 'Gal', 'Flori, Georg': 'Flo', 'Pottier, Matthias': 'Pot',
    "Ingegneri, Marc'Antonio": 'Ing', 'Mel, Rinaldo del': 'Mel', 'Salèpico, Josquino': 'Sal', 'Sokół, Andrzej': 'Sok', 'Borimius, Jan': 'Bri',
    'Lubelczyk, Jakub': 'Lub', 'Biandrà, Giovanni Pietro': 'Bia',
}
C.update({
    'Las': ('Orlande de Lassus', 'Lassus'), 'Mon': ('Philippe de Monte', 'de Monte'), 'Cro': ('Giovanni Croce', 'Croce'),
    'Gua': ('Gioseffo Guami', 'Guami'), 'Sab': ('Ippolito Sabino', 'Sabino'), 'Baz': ('Cyprian Bazylik', 'Bazylik'),
    'Jar': ('Adam Jarzębski', 'Jarzębski'), 'Rla': ('Rudolph di Lasso', 'R. Lasso'), 'Fla': ('Ferdinand di Lasso', 'F. Lasso'),
    'Gal': ('Jacobus Gallus', 'Gallus'), 'Flo': ('Georg Flori', 'Flori'), 'Pot': ('Matthias Pottier', 'Pottier'),
    'Mel': ('Rinaldo del Mel', 'del Mel'), 'Sal': ('Josquino Salèpico', 'Salèpico'), 'Sok': ('Andrzej Sokół', 'Sokół'),
    'Bri': ('Jan Borimius', 'Borimius'), 'Lub': ('Jakub Lubelczyk', 'Lubelczyk'), 'Bia': ('Giovanni Pietro Biandrà', 'Biandrà'),
})
SEILSNAME = {'Alberti': 'Alb', 'Bardi': 'Bdi', 'Belli': 'Bel', 'Bertani': 'Bet', 'Correggio': 'Crg', 'DaLocca': 'Dlc', 'Eremita': 'Ere',
             'Fiorino': 'Fio', 'Fronti': 'Fro', 'Gabrielli': 'Gab', 'Giovannelli': 'Gio', 'Ingegneri': 'Ing', 'Isnardi': 'Isn',
             'Luzzaschi': 'Luz', 'Macque': 'Mcq', 'Manara': 'Mnr', 'Marenzio': 'Mrz', 'Massaino': 'Mas', 'Mileville': 'Mil',
             'Mosto': 'Mos', 'Perue': 'Per', 'Pigna': 'Pig', 'Porta': 'Prc', 'Spontone': 'Spo', 'Stabile': 'Stb', 'Strigio': 'Str',
             'Vecchi': 'Vec', 'Virchi': 'Vir', 'Wert': 'Wrt', 'Zoilo': 'Zoi'}
SURNAME = {'Du Chemin chansons, Paris 1549–1568': 'Du Chemin', 'Sebastian z Felsztyna': 'Sebastian', 'Wacław z Szamotuł': 'Waclaw', 'Anonymous, from Polish sources': '~~',
           'Giovanni de Macque': 'Macque', 'Ippolito da Locca': 'Locca', 'Pietro de’ Bardi': 'Bardi', 'Rinaldo del Mel': 'Mel',
           'Giaches de Wert': 'Wert', 'Philippe de Monte': 'Monte', 'Rudolph di Lasso': 'Lassus R', 'Ferdinand di Lasso': 'Lassus F'}
MOVE = ['Kyrie', 'Gloria', 'Et in terra', 'Credo', 'Patrem', 'Sanctus', 'Benedictus', 'Agnus']
LIC = {'pol': 'CC BY 4.0', 'prae': 'GNU GPL 3', 'seils': 'CC BY-NC-SA 4.0'}


def u(x): return html.unescape(x or '').strip()


def death(cdt):
    ys = [int(y) for y in re.findall(r'(\d{4})', cdt or '')]
    return ys[-1] if len(ys) >= 2 else None


def reclef(poly):
    for v in poly:
        steps = [int(m.group(1)) for m in re.finditer(r'(?:^|\s)(\d+)', v['n'])]
        if steps: v['c'] = pick_clef(steps)
        if v.get('lyr'): v['lyr'] = clean_lyr(v['lyr'])
        if v.get('nm'):
            v['nm'] = vname(v['nm'])
            if not v['nm']: v.pop('nm')
    return poly


VAL = {'Mx': 16, 'L': 8, 'B': 4, 'S': 2, 'M': 1, 'Sm': Fr(1, 2), 'F': Fr(1, 4)}


def length(n):
    t = Fr(0)
    for m in re.finditer(r'(?:^|\s)r?\d*[#bn^]*(Mx|L|B|Sm|S|M|F)(k?)(\.?)', n):
        v = Fr(VAL[m.group(1)]) * (Fr(2, 3) if m.group(2) else 1) * (Fr(3, 2) if m.group(3) else 1)
        t += v
    return t


def sound(poly):
    """every voice has notes, and the voices last about as long as each other"""
    if not poly or not all(re.search(r'(?:^|\s)\d', v['n']) for v in poly): return False
    ls = [length(v['n']) for v in poly]
    return max(ls) - min(ls) <= max(ls) / 10


pieces = {}   # id -> piece
works = {}    # code -> list of (kind, group, pid)
seen = set()
fails = []


def add(code, pid, kind, group, piece):
    key = (code, re.sub(r'\W', '', piece['title'].lower()))
    if key in seen:
        return
    seen.add(key)
    pieces[pid] = piece
    works.setdefault(code, []).append((kind, group, pid))


def voices_bit(poly):
    names = [v.get('nm') for v in poly]
    return f'{len(poly)} voices' + (f" ({', '.join(names)})" if all(names) else '') + ', each on its own staff.'


# ---------------- Polish Music Heritage in Open Access ----------------
VOCAL = {'tenor', 'alto', 'bass', 'soprn', 'vox', 'canto', 'coro', 'sesto', 'quinto', 'mezzo', 'male', 'feme', 'ctenor', 'calto'}


def vname(n):
    """CANTVS. -> Cantus; Baſsus 1mi Chori stays readable"""
    n = (n or '').replace('ſ', 's').strip().strip('"[]').rstrip('.:').strip()
    if n.isupper() or re.fullmatch(r'[A-Z\s\d.]+', n):
        n = n.title()
        n = re.sub(r'vs\b', 'us', n); n = n.replace('Qv', 'Qu').replace('Cantvs', 'Cantus')
    return n


def clean_lyr(l):
    l = html.unescape(l).replace('ſ', 's').replace('`', "'").replace('/', '')
    # a decorated initial set in two capitals: PAr- -> Par-
    l = re.sub(r'(?:(?<=^)|(?<=\s))([A-Z])([A-Z])(?=[a-zà-ÿ])', lambda m: m.group(1) + m.group(2).lower(), l)
    l = re.sub(r'^([A-Z])([A-Z])(?=-)', lambda m: m.group(1) + m.group(2).lower(), l.strip())
    return re.sub(r'\s+', ' ', l).strip()


def pol_ok(meta, fname):
    com = u(meta.get('COM'))
    code = POLNAME.get(com)
    if not code: return None
    cen = (meta.get('cenid') or '')[:4]
    if code == 'Apl':
        if cen == '15xx': return code
        m = re.match(r'Kk\.I\.(\d+)$', u(meta.get('SMS-shelfmark')))
        return code if cen == '16xx' and m and int(m.group(1)) <= 50 else None
    d = death(meta.get('CDT'))
    if d and d > 1665: return None
    return code


for f in sorted(glob.glob(f'{SRC_POL}/*/kern/*.krn')):
    txt = open(f, encoding='utf-8', errors='replace').read()
    hdr = dict(re.findall(r'^!!!([^:\s]+):[ \t]*(.*)$', txt, re.M))
    code = pol_ok(hdr, f)
    if not code: continue
    if 'empty' in hdr.get('AIN', '') or re.search(r'tylko|brak|niekompl', hdr.get('ONB-nifc', ''), re.I):
        continue
    # voices only: pieces with organ, continuo or instruments (concertato style, or an organ partbook) stay out
    if set(re.findall(r'[a-zA-Z]+', hdr.get('AIN', ''))) - VOCAL:
        continue
    try:
        meta, item = kbuild(f)
    except Exception as e:
        fails.append((f, repr(e)[:120])); continue
    if len(item['poly']) < 2 or not sound(item['poly']):
        fails.append((f, 'incomplete')); continue
    if any(re.search(r'contin|b\.\s*c\.', v.get('nm') or '', re.I) for v in item['poly']):
        fails.append((f, 'with continuo: left out')); continue
    item['poly'] = reclef(item['poly'])
    base = os.path.basename(f).split('_')[0]
    pid = 'PL_' + re.sub(r'\W+', '_', base).strip('_')
    otl = u(hdr.get('OTL')) or 'Untitled'
    opr = u(hdr.get('OPR'))
    short = C[code][1]
    if code == 'Apl':
        title = f'{otl} (anonymous, {opr})' if opr else f'{otl} (anonymous, {u(hdr.get("SMS-shelfmark"))})'
    else:
        title = f'{otl} ({short}, {opr})' if opr else f'{otl} ({short})'
    shelf = ' '.join(x for x in (u(hdr.get('SMS-siglum')), u(hdr.get('SMS-shelfmark'))) if x)
    bits = [f"{'Anonymous' if code == 'Apl' else C[code][0]}, {opr + ', ' if opr else ''}{otl}."]
    bits.append(voices_bit(item['poly']))
    if shelf: bits.append(f'Source: {shelf}.')
    if not any(v.get('lyr') for v in item['poly']): bits.append('No text in this edition.')
    bits.append('Note values as in the edition (whole note = semibreve), at the pitch of the edition; editorial accidentals small above the staff.')
    encs = [u(x) for x in re.findall(r'^!!!(?:ENC|EED):[ \t]*(.+)$', txt, re.M)]
    encs = list(dict.fromkeys(e for e in encs if e))
    cr = (f'From Polish Music Heritage in Open Access (Fryderyk Chopin Institute, polishscores.org; {base})'
          + (f'; encoded by {", ".join(encs)}' if encs else '') + f'. Licence: {LIC["pol"]}.')
    piece = {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': pid, 'poly': reclef(item['poly'])}
    piece['c'] = piece['poly'][0]['c']
    if item['cut']: piece['cut'] = True
    if item.get('ms'): piece['ms'] = item['ms']
    agn = u(hdr.get('AGN')).lower()
    if opr and re.match(r'missa|msza', opr, re.I): kind, grp = 'mass', opr
    elif opr: kind, grp = 'cycle', opr
    else: kind, grp = ('songs' if 'secular' in agn or 'madrigal' in agn else 'motets' if 'sacred' in agn else 'other'), ''
    add(code, pid, kind, grp, piece)

# ---------------- Praetorius chorales ----------------
prae_seen = {}
for f in sorted(glob.glob(f'{SRC_PRAE}/Chorales_Praetorius_*.krn')):
    try:
        meta, item = kbuild(f)
    except Exception as e:
        fails.append((f, repr(e)[:120])); continue
    if not sound(item['poly']): fails.append((f, 'empty')); continue
    num = os.path.basename(f)[len('Chorales_Praetorius_'):-4]
    pid = 'PR_' + num
    otl = u(meta.get('OTL')) or f'Chorale {num}'
    k = prae_seen[otl] = prae_seen.get(otl, 0) + 1
    title = f'{otl} (Praetorius)' if k == 1 else f'{otl} (Praetorius, setting {k})'
    bits = [f'Michael Praetorius, {otl}, four-voice chorale setting.', voices_bit(item['poly']),
            'No text in this edition.', 'Note values as in the edition (a quarter note = minim).']
    cr = f'From DDMAL, Flexible harmonic chorale annotations (github.com/DDMAL/Flexible_harmonic_chorale_annotations, Praetorius {num}). Licence: {LIC["prae"]}.'
    piece = {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': pid, 'poly': reclef(item['poly'])}
    piece['c'] = piece['poly'][0]['c']
    if item['cut']: piece['cut'] = True
    add('Prt', pid, 'chorales', '', piece)

# ---------------- Il Lauro secco (SEILS) ----------------
def incipit(lyr, n=6):
    out, word = [], ''
    for s in (lyr or '').split():
        if s == '.': continue
        s = s.replace('_', ' ')
        if s.startswith('-'): s = s[1:]
        if s.endswith('-'): word += s[:-1]
        else:
            out.append(word + s); word = ''
        if len(out) >= n: break
    t = ' '.join(out).strip(' ,;:.')
    return t[:1].upper() + t[1:]


for d in sorted(os.listdir(SRC_SEILS)):
    code = SEILSNAME.get(d)
    for f in sorted(glob.glob(f'{SRC_SEILS}/{d}/*_mn.krn')):
        try:
            meta, item = kbuild(f)
        except Exception as e:
            fails.append((f, repr(e)[:120])); continue
        if not sound(item['poly']): fails.append((f, 'empty')); continue
        poly = reclef(item['poly'])
        for v, nm in zip(poly, ['Canto', 'Alto', 'Quinto', 'Tenore', 'Basso']):
            v.setdefault('nm', nm)
        first = next((v['lyr'] for v in sorted(poly, key=lambda v: len(re.findall(r'^(?:r\S+\s+)*', v['n'])[0])) if v.get('lyr')), '')
        inc = incipit(first, 5) or os.path.basename(f)[:-7]
        mei = f[:-4] + '.mei'
        if os.path.exists(mei):
            m = re.search(r'<title>([^<]+)</title>', open(mei, encoding='utf-8').read())
            if m: inc = u(m.group(1))
        pid = 'SE_' + os.path.basename(f)[:-7]
        title = f'{inc} ({C[code][1]}, Il Lauro secco)'
        bits = [f'{C[code][0]}, {inc}, from Il Lauro secco (Ferrara: Vittorio Baldini, 1582).', voices_bit(poly),
                'Note values as in the edition (a quarter note = minim).']
        cr = f'From the SEILS dataset (Parada-Cabaleiro et al., github.com/SEILSdataset). Licence: {LIC["seils"]}.'
        piece = {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': pid, 'poly': poly, 'c': poly[0]['c']}
        if item['cut']: piece['cut'] = True
        add(code, pid, 'lauro', '', piece)


# ---------------- Du Chemin chansons (Lost Voices project) ----------------
DCNAME = {'Ianequin': 'Janequin', 'Du tertre': 'Du Tertre', 'M. Guilliaud': 'Guilliaud', 'M. Guillaud': 'Guilliaud',
          'Clemens non Papa': 'Clemens non Papa', 'Clemens': 'Clemens non Papa', 'Le gendre': 'Le Gendre', "L'huillier": "L'Huillier",
          'Ph. Besnoist': 'Ph. Benoist', 'Harcadelt': 'Arcadelt', 'Archadelt': 'Arcadelt', 'Maillard': 'Maillart',
          'Villiers': 'De Villiers', 'Anonyme': 'Anonymous', '[Anon.]': 'Anonymous', 'N. Marcadé': 'Marcadé',
          'Nicolas Du Chemin': 'Nicolas Du Chemin', 'De la Rue': 'De la Rue', 'G. Costeley': 'Costeley', 'C. Martin': 'Cl. Martin'}
dch = {}
for f in sorted(glob.glob(f'{SRC_DCH}/DC*.mei')):
    txt = open(f, encoding='utf-8').read()
    m = re.search(r'<composer[^>]*>\s*([^<]*?)\s*</composer>', txt)
    comp = re.sub(r'\s+', ' ', m.group(1)) if m else 'Anonymous'
    comp = DCNAME.get(comp, comp)
    try:
        meta, met, st = mread(f)
    except Exception as e:
        fails.append((f, repr(e)[:120])); continue
    voices = list(st.values())
    if len(voices) < 2 or not all(any(not e['r'] for e in v['ev']) for v in voices):
        fails.append((f, 'a voice is lost')); continue
    gb = sum(1 for v in voices if v['key'].get('b') == -1) * 2 > len(voices)
    for v in voices:
        v['sigflat'] = {L for L, a in v['key'].items() if a == -1}
        v['name'] = (v.get('name') or '').strip()
    cnt, unit = met
    perfect = cnt == '3' and unit == '1'
    poly = reclef(emit(voices, gb, perfect))
    if not sound(poly): fails.append((f, 'uneven')); continue
    ttl = re.sub(r'\s+', ' ', u(meta.get('title'))) or 'Untitled'
    num = os.path.basename(f)[2:-4]
    book, no = int(num[:2]), int(num[2:])
    pid = 'DC_' + num
    title = f'{ttl} ({comp}, Du Chemin)'
    bits = [f'{comp}, {ttl}, a chanson from the {book}{"st" if book == 1 else "nd" if book == 2 else "rd" if book == 3 else "th"} book of chansons printed by Nicolas Du Chemin in Paris (1549–1568), no. {no}.',
            voices_bit(poly), 'Note values as in the edition (whole note = semibreve).']
    cr = 'From the Du Chemin / Lost Voices project (Centre d’Études Supérieures de la Renaissance, Tours, and Haverford College; github.com/DuChemin). Licence: CC BY-NC-SA 4.0.'
    piece = {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': 'O' if perfect else 'C', 'b': gb, 'jrp': pid, 'poly': poly, 'c': poly[0]['c']}
    if not perfect: piece['cut'] = True
    add('Dch', pid, 'dch:' + comp, '', piece)

# ---------------- Monteverdi madrigals (music21 corpus) ----------------
for f in [] and sorted(glob.glob(f'{SRC_MV}/madrigal.*.mxl'), key=lambda p: [int(x) for x in re.findall(r'\d+', os.path.basename(p))]):
    book, num = re.findall(r'\d+', os.path.basename(f))[:2]
    with zipfile.ZipFile(f) as z, tempfile.TemporaryDirectory() as td:
        xml = next(n for n in z.namelist() if n.endswith('.xml') and not n.startswith('META'))
        z.extract(xml, td)
        try:
            meta, met, parts = xread(os.path.join(td, xml))
        except Exception as e:
            fails.append((f, repr(e)[:120])); continue
    parts = [p for p in parts if any(not e['r'] for e in p['ev'])]
    if len(parts) < 2: fails.append((f, 'empty')); continue
    for p in parts:
        for e in p['ev']: e['u'] = Fr(e['u']).limit_denominator(48)
        p['sigflat'] = {L for L, a in p['key'].items() if a == -1}
        p['name'] = (p['name'] or '').strip().title()
    gb = sum(1 for p in parts if p['key'].get('b') == -1) * 2 > len(parts)
    beats = int(met[0]) if met and met[0] and met[0].isdigit() else 4
    perfect = beats % 3 == 0
    poly = reclef(emit(parts, gb, perfect))
    raw = re.sub(r'^\d+\.\s*', '', meta.get('composer') or meta.get('title') or '').strip()
    first = next((v['lyr'] for v in poly if v.get('lyr')), '')
    name = raw.capitalize() if raw else incipit(first, 5)
    if not name: name = f'Madrigal {num}'
    roman = {'3': 'III', '4': 'IV', '5': 'V'}.get(book, book)
    pid = f'MV_{book}_{num}'
    title = f'{name} (Monteverdi, Book {roman})'
    bits = [f'Claudio Monteverdi, {name}, madrigal no. {num} of the {["Third", "Fourth", "Fifth"][int(book) - 3] if book in "345" else book} Book of Madrigals.',
            voices_bit(poly), 'Note values as in the edition (a quarter note = minim).']
    if int(book) == 5 and int(num) > 13: bits.append('In the print this madrigal has a basso continuo, which is left out here.')
    cr = 'From the music21 corpus (web.mit.edu/music21; encoded by the music21 project). Distributed with permission of the encoders.'
    piece = {'title': title, 'desc': ' '.join(bits), 'cr': cr, 't': 'O' if perfect else 'C', 'b': gb, 'jrp': pid, 'poly': poly, 'c': poly[0]['c']}
    add('Mvd', pid, 'book' + book, f'Book {roman} of madrigals', piece)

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
    top = p['poly'][0]['n'].split()
    s = {k: p[k] for k in ('title', 'desc', 't', 'b', 'c', 'cut') if k in p}
    s['n'] = ' '.join(top[:30]); s['jrp'] = pid
    return s


def mov_rank(t):
    return next((i for i, w in enumerate(MOVE) if t.startswith(w)), 9)


index = json.load(open(f'{OUT}/index.json', encoding='utf-8'))
index = [c for c in index if not c.get('more')]
for c in index:
    if 'count0' in c: c['count'] = c.pop('count0'); c['note'] = c.pop('note0')
search = json.load(open(f'{OUT}/search.json', encoding='utf-8'))
search = [x for x in search if not x[0].startswith(PREFIXES)]
codes = {c['code'] for c in index}

KINDS = (('motets', 'Motets and other sacred pieces', 'Sacred pieces, in all their voices.'),
         ('songs', 'Songs and madrigals', 'Secular pieces, in all their voices.'),
         ('other', 'Other pieces', 'Everything else.'),
         ('chorales', 'Chorales', 'Four-voice chorale settings, mostly from Musae Sioniae (1605–1610).'),
         ('lauro', 'Il Lauro secco (1582)', 'Five-voice madrigals from the Ferrarese anthology Il Lauro secco, in praise of Laura Peverara.'))

for code, lst in works.items():
    subs = []
    masses = {}
    cycles = {}
    for kind, grp, pid in lst:
        if kind == 'mass': masses.setdefault(grp, []).append(pid)
        elif kind == 'cycle' or kind.startswith('book'): cycles.setdefault(grp, []).append(pid)
    # a "cycle" of one piece is just a piece
    for g in [g for g, ids in cycles.items() if len(ids) == 1]:
        pid = cycles.pop(g)[0]
        lst = [(('motets' if k == 'cycle' else k), gg, p) if p == pid else (k, gg, p) for k, gg, p in lst]
    if masses:
        ms = []
        for m in sorted(masses, key=lambda x: x.lower()):
            ids = sorted(masses[m], key=lambda i: (mov_rank(pieces[i]['title']), i))
            ms.append({'group': m, 'note': f'{C[code][0]}. The movements of the mass, each on its own.', 'items': [stub(i) for i in ids]})
        subs.append({'group': 'Masses', 'note': f'{len(ms)} {"mass" if len(ms) == 1 else "masses"}, movement by movement.', 'subs': ms})
    if cycles:
        cs = []
        for g in sorted(cycles, key=lambda x: x.lower()):
            ids = sorted(cycles[g], key=lambda i: i)
            cs.append({'group': g, 'note': f'{len(ids)} pieces, in the order of the source.', 'items': [stub(i) for i in ids]})
        if code == 'Mvd': subs.extend(cs)
        else: subs.append({'group': 'Sets and cycles', 'note': 'Pieces that belong together: offices, psalters, collections.', 'subs': cs})
    dk = sorted({k for k, g, p in lst if k.startswith('dch:')}, key=lambda k: (k == 'dch:Anonymous', k[4:].lower()))
    for k in dk:
        ids = sorted([p for kk, g, p in lst if kk == k], key=lambda i: i)
        subs.append({'group': k[4:], 'note': f'{len(ids)} {"chanson" if len(ids) == 1 else "chansons"}, in the order of the prints.', 'items': [stub(i) for i in ids]})
    for kind, gt, gn in KINDS:
        ids = [pid for k, g, pid in lst if k == kind]
        if ids:
            ids.sort(key=lambda i: pieces[i]['title'].lower())
            subs.append({'group': gt, 'note': gn, 'items': [stub(i) for i in ids]})
    count = len(lst)
    path = f'{OUT}/c/{code}.json'
    if code in codes:
        cj = json.load(open(path, encoding='utf-8'))
        cj['subs'] = [s for s in cj['subs'] if not s.get('more')]
        cj['subs'].append({'group': MORE_GROUP, 'note': 'Further pieces, from other digital editions.', 'subs': subs, 'more': True})
        with open(path, 'w', encoding='utf-8') as fh:
            json.dump(cj, fh, ensure_ascii=False, separators=(',', ':'))
        for c in index:
            if c['code'] == code:
                c['count0'], c['note0'] = c['count'], c['note']
                c['count'] += count
                c['note'] = f"{c['count']} pieces."
    else:
        with open(path, 'w', encoding='utf-8') as fh:
            json.dump({'code': code, 'subs': subs}, fh, ensure_ascii=False, separators=(',', ':'))
        first = stub(lst[0][2])
        nm = len(masses)
        index.append({'code': code, 'group': C[code][0], 'count': count, 'extra': True, 'more': True,
                      'note': f'{count} {"piece" if count == 1 else "pieces"}' + (f', {nm} {"mass" if nm == 1 else "masses"}' if nm else '') + '.',
                      'first': {k: first[k] for k in ('title', 't', 'b', 'c', 'n', 'cut') if k in first}})
    for kind, grp, pid in lst:
        search.append([pid, pieces[pid]['title'], C[code][0]])

SUR0 = {'Jachet of Mantua': 'Jachet', 'Maistre Jan': 'Jan', 'Carpentras (Elzéar Genet)': 'Carpentras', 'Jacotin': 'Jacotin',
        'Renaldo': 'Renaldo', 'Bisgueria': 'Bisgueria', 'Boyleau': 'Boyleau', 'Le Santier': 'Santier', 'Orlande de Lassus': 'Lassus',
        'Giovanni Pierluigi da Palestrina': 'Palestrina', 'Jacobus Clemens non Papa': 'Clemens', 'Nicolle des Celliers de Hesdin': 'Hesdin',
        'Didier Lupi Second': 'Lupi', 'Tomás Luis de Victoria': 'Victoria', 'Cristóbal de Morales': 'Morales', 'Cipriano de Rore': 'Rore'}
SUR0.update(SURNAME)


def sortkey(c):
    if c['code'] == 'Ano': return (1, '')
    if c['code'] == 'Apl': return (1, '~')
    n = c['group']
    s = SUR0.get(n) or re.sub(r'^(de |la |le |da |des |van |von )+', '', n.split()[-1].lower())
    return (0, s.lower().replace('é', 'e').replace('è', 'e').replace('ó', 'o').replace('ł', 'l').replace('ę', 'e').replace('ń', 'n').replace('ą', 'a'))


index.sort(key=sortkey)
with open(f'{OUT}/index.json', 'w', encoding='utf-8') as fh:
    json.dump(index, fh, ensure_ascii=False, separators=(',', ':'))
with open(f'{OUT}/search.json', 'w', encoding='utf-8') as fh:
    json.dump(search, fh, ensure_ascii=False, separators=(',', ':'))
print('added pieces', len(pieces), 'composers', len(works), 'search total', len(search))
for code, lst in sorted(works.items(), key=lambda x: -len(x[1])):
    print(f'  {code} {C[code][0]}: {len(lst)}')
print('fails', len(fails))
for f in fails[:60]: print(' ', f)
