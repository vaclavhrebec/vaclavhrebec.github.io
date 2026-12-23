#!/usr/bin/env python3
"""Imports every usable chant of GregoBase (gregobase.selapa.net, CC0) into Cantare, beside the 1,100 chants the library
already carries by hand. Writes gym/cantare/chant/gb/*.json (+ index.json), adds the group to data/library.json,
adds the chants to data/search-all.json and chant/search.json (random piece).

usage: import_gregobase_all.py <gregobase_online.sql> <gym/cantare> [-v]
Skips: chants flagged copyrighted, chants without a melody, chants the library already holds (by GregoBase id),
and exact repeats of a melody + text already imported (GregoBase lists some chants several times).
"""
import re, sys, json, os, glob, hashlib, unicodedata, collections

GENRES = [  # office-part code -> (group name, note, file prefix)
 ('an', 'Antiphons', 'Antiphons of the Office, the processions and the Mass.'),
 ('hy', 'Hymns', 'Hymns of the Office and other hymns.'),
 ('re', 'Responsories', 'Great responsories of the Office.'),
 ('rb', 'Short responsories', 'Short responsories of the Office, with the versicle.'),
 ('in', 'Introits', 'Entrance chants of the Mass.'),
 ('gr', 'Graduals', 'Chants between the readings of the Mass.'),
 ('al', 'Alleluias', 'Alleluia and its verse, sung before the Gospel.'),
 ('tr', 'Tracts', 'The long psalm chants of Lent, sung in place of the Alleluia.'),
 ('of', 'Offertories', 'Chants of the offering.'),
 ('co', 'Communions', 'Chants sung during the communion.'),
 ('ky', 'Kyriale: Mass Ordinary', 'Kyrie, Gloria, Sanctus, Agnus Dei, Credo and the chants for the end of Mass.'),
 ('se', 'Sequences', 'Sequences of the Mass.'),
 ('ca', 'Canticles', 'Canticles and other chants of the Office.'),
 ('ps', 'Psalms', 'Psalms set to music, and psalm tones.'),
 ('va', 'Varia', 'Chants outside the liturgical genres above.'),
 ('or', 'Tones and prayers', 'Liturgical tones, prayers, blessings and dialogues.'),
 ('pr', 'Prefaces', 'Prefaces of the Mass.'),
 ('su', 'Litanies', 'Litanies and suffrages.'),
 ('pa', 'Paraliturgical chants', 'Marian and other devotional chants.'),
 ('tp', 'Tropes', 'Tropes of the Mass Ordinary.'),
 ('im', 'Improperia', 'The Reproaches of Good Friday.'),
 ('rh', 'Rhythmic offices', 'Rhymed offices and rhythmic poetry.'),
 ('', 'Other chants', 'Chants without a genre.'),
]
LABEL = {'an': 'Antiphon', 'hy': 'Hymn', 're': 'Responsory', 'rb': 'Short responsory', 'in': 'Introit', 'gr': 'Gradual', 'al': 'Alleluia',
         'tr': 'Tract', 'of': 'Offertory', 'co': 'Communion', 'ky': 'Mass Ordinary', 'se': 'Sequence', 'ca': 'Canticle', 'ps': 'Psalm',
         'va': 'Chant', 'or': 'Tone or prayer', 'pr': 'Preface', 'su': 'Litany', 'pa': 'Paraliturgical chant', 'tp': 'Trope', 'im': 'Improperia',
         'rh': 'Rhythmic office', '': 'Chant'}
CHUNK = 250
CREDIT = 'Gregorian chant from GregoBase (gregobase.selapa.net), a public-domain (CC0) database of chant scores%s.'

def load_table(sql, table):
    rows = []
    for m in re.finditer(r"INSERT INTO `%s`[^\n]*?VALUES\s*" % table, sql):
        i, row = m.end(), []
        while True:
            c = sql[i]
            if c == '(': row = []; i += 1
            elif c == "'":
                i += 1; buf = []
                while True:
                    c = sql[i]
                    if c == '\\': buf.append({'n': '\n', 'r': '\r', 't': '\t', '0': ''}.get(sql[i+1], sql[i+1])); i += 2; continue
                    if c == "'":
                        if sql[i+1] == "'": buf.append("'"); i += 2; continue
                        i += 1; break
                    buf.append(c); i += 1
                row.append(''.join(buf))
            elif c == ')': rows.append(row); i += 1
            elif c == ';': break
            elif c in ', \n\r\t': i += 1
            else:
                j = i
                while sql[j] not in ',)': j += 1
                row.append(sql[i:j]); i = j
    if table == 'gregobase_chants' and '`version`, `language`,' in sql:   # a column GregoBase added in 2026: keep the old order
        rows = [r[:3] + r[4:] for r in rows]
    return rows

def gabc_of(field):
    try: g = json.loads(field)
    except Exception: return ''
    if isinstance(g, list): g = ' '.join(x[1] for x in g if isinstance(x, list) and len(x) > 1 and x[0] == 'gabc')
    if not isinstance(g, str): return ''
    return g.split('\n%%', 1)[-1]

SIGN = re.compile(r'<sp>\s*([VR])/\s*</sp>|<v>\\([VR])bar[^<]*</v>|([℣℟])')
TAG = re.compile(r'<alt>.*?</alt>|<[^>]*>', re.S)   # <alt> is a rubric above the staff, not sung text
NOTE = re.compile(r'([cf])b?([1-4])|::|[:;,`][0-9]?|z0|[a-mA-M](?:[x#y+]|[^a-mA-M:;,`cf ]*)|.')

def parse(g):
    """-> (pitches, divisions [(after note, kind)], signs {note: V|R}, lyrics tokens (one per note))"""
    pitch, divs, signs, toks = [], [], {}, []
    clef, pending = 7, None
    last_syl, space = None, True   # index of the last syllable token; whether a word break lies after it
    for text, body in re.findall(r'([^()]*)(?:\(([^()]*)\)|$)', g):
        m = SIGN.search(text)
        if m: pending = m.group(1) or m.group(2) or {'℣': 'V', '℟': 'R'}[m.group(3)]
        t = SIGN.sub(' ', text)
        t = re.sub(r'\[[^\]]*\]', '', TAG.sub('', t)).replace('{', '').replace('}', '').replace('~', ' ')
        t = t.replace('\\ae', 'æ').replace('\\AE', 'Æ').replace('\\oe', 'œ').replace('\\OE', 'Œ').replace("\\'", "'")
        t = re.sub(r'\\[A-Za-z]+\S*', '', t).replace('\\', '').replace('*', '')
        lead_space = t[:1].isspace() or not t
        end_space = t[-1:].isspace()
        pieces = t.split()
        pieces = [p for p in pieces if not re.fullmatch(r'[\*\+†‡%\.\-–—/]*|[RV]/\.?', p)]
        syl = ''
        if pieces:
            # punctuation set apart by a space ("stum :", as the older books print it) belongs to the syllable before it
            while len(pieces) > 1 and re.fullmatch(r'[:;,.!?»”"’\]\)]+', pieces[-1]):
                rubric = re.fullmatch(r'(?:T|P|Ps|Ant|V|R|S|C|T\.P)\.|Flexa|Chorus', pieces[-2])
                pieces[-2:] = [''] if rubric else [pieces[-2] + pieces[-1]]
            syl = pieces[-1]
            # two syllables on one neume: an elision ("te es"), or a word without a vowel ("w wie")
            if len(pieces) > 1 and re.fullmatch(r"[^\W\d_]{1,6}", pieces[-2]) and re.match(r"[^\W\d_]", syl) and pieces[-2] not in ('vel', 'bis', 'Omnes', 'Post', 'Pars', 'pars', 'altera', 'Chorus', 'Flexa'):
                syl = pieces[-2] + '_' + syl
            pre = [p for p in pieces[:-1] if re.fullmatch(r'\d+\.?', p)]
            if pre: syl = '_'.join(pre + [syl])
        body = re.sub(r'\[[^\]]*\]', '', body.split('|')[0])
        n_before = len(pitch)
        for tk in NOTE.finditer(body):
            s = tk.group(0)
            if tk.group(1):
                line = {'1': 3, '2': 5, '3': 7, '4': 9}[tk.group(2)]
                clef = line if tk.group(1) == 'c' else line + 4
            elif s[0] in ':;,`':
                kind = '::' if s == '::' else s[0]
                if pitch:
                    if divs and divs[-1][0] == len(pitch) - 1: divs[-1] = (len(pitch) - 1, kind)
                    else: divs.append((len(pitch) - 1, kind))
            elif s != 'z0' and s[0].lower() in 'abcdefghijklm' and not (len(s) > 1 and s[1] in 'x#y+'):
                n = 1
                rep = re.search(r'(ss+|vv+)', s)
                if rep: n = len(rep.group(1))
                if pending: signs[len(pitch)] = pending; pending = None
                pitch += [ord(s[0].lower()) - 97 - clef] * n
        k = len(pitch) - n_before
        if k:
            if syl:
                if last_syl is not None and not (lead_space or space): toks[last_syl] += '-'
                toks.append(syl); last_syl = len(toks) - 1
                space = end_space
            else:
                toks.append('.'); space = space or end_space
            toks += ['.'] * (k - 1)
        else:
            if t != t.strip(): space = True   # whitespace between two groups: a word break
    return pitch, divs, signs, toks

def fold(t):
    t = unicodedata.normalize('NFD', t.lower().replace('æ', 'ae').replace('œ', 'oe').replace('ǽ', 'ae'))
    return re.sub(r'[^a-z0-9 ]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn')).strip()

def main():
    sql_path, root = sys.argv[1], sys.argv[2]
    verbose = '-v' in sys.argv
    sql = open(sql_path, encoding='utf-8', errors='replace').read()
    chants = load_table(sql, 'gregobase_chants')
    srcs = {int(r[0]): r for r in load_table(sql, 'gregobase_sources')}
    csrc = collections.defaultdict(list)
    for r in load_table(sql, 'gregobase_chant_sources'): csrc[int(r[0])].append((int(r[3]), int(r[1]), r[2]))
    print('chants in dump', len(chants))
    have = set()
    for f in glob.glob(root + '/chant/*.json'):
        if os.path.basename(f) in ('index.json', 'search.json'): continue
        for it in json.load(open(f, encoding='utf-8')).get('items', []):
            if 'gb' in it: have.add(it['gb'])
    lib = json.load(open(root + '/data/library.json', encoding='utf-8'))
    for g in lib:
        for s in g.get('subs', []):
            for it in s.get('items', []):
                if 'gb' in it: have.add(it['gb'])
    print('already in the library', len(have))

    stats = collections.Counter()
    by = collections.defaultdict(list)
    seen = set()
    for r in sorted(chants, key=lambda r: int(r[0])):
        cid = int(r[0])
        if cid in have: stats['already in library'] += 1; continue
        if r[15] == '1': stats['copyrighted'] += 1; continue
        g = gabc_of(r[11])
        if r[12] not in ('', 'NULL'):
            clef = re.search(r'\(([cf]b?[1-4])\)', g)
            g += ' ' + (f'({clef.group(1)}) ' if clef else '') + r[12]
        if not g.strip(): stats['no melody'] += 1; continue
        pitch, divs, signs, toks = parse(g)
        if len(pitch) < 2: stats['no notes'] += 1; continue
        assert len(toks) == len(pitch), (cid, len(toks), len(pitch))
        key = hashlib.md5((json.dumps(pitch) + ' '.join(toks)).encode()).hexdigest()
        if key in seen: stats['repeat of an imported chant'] += 1; continue
        seen.add(key)
        part = r[5] if r[5] != 'NULL' else ''
        if part not in LABEL: part = ''
        title = (r[3] or '').strip() or '(untitled)'
        mode = r[6] if r[6] not in ('', 'NULL') else ''
        if mode and r[7] not in ('', 'NULL'): mode += r[7]
        book = ''
        for seq, sid, page in sorted(csrc.get(cid, [])):
            s = srcs.get(sid)
            if s: book = f"{s[4]}, {s[1]}, p. {page}."; break
        bits = LABEL[part] + (f', mode {mode}' if mode else '')
        desc = bits + '.' + (' ' + book if book else '')
        if r[9] not in ('', 'NULL'): desc += ' ' + r[9].strip().rstrip('.') + '.'
        it = {'title': title, 'desc': desc, 's': [p + 28 for p in pitch], 'lyr': ' '.join(toks),
              'cr': CREDIT % ('; transcribed by ' + r[8] if r[8] not in ('', 'NULL') else ''), 'gb': cid}
        d = {i: k for i, k in divs if i < len(pitch) - 1}
        if d: it['d'] = sorted(d.items())
        if signs: it['vm'] = {str(i): k for i, k in signs.items()}
        by[part].append(it)
        stats['imported'] += 1
    print(dict(stats))

    # ------------------------------------------------ write the files
    outdir = root + '/chant/gb'
    os.makedirs(outdir, exist_ok=True)
    for f in glob.glob(outdir + '/*.json'): os.remove(f)
    index, search_rows, rand_rows = [], [], []
    groups = []   # for search-all: trail names
    total = 0
    for code, name, note in GENRES:
        items = by.get(code, [])
        if not items: continue
        items.sort(key=lambda x: (fold(x['title']), x['gb']))
        # make titles in this genre unique: add the source or the mode where a title repeats
        cnt = collections.Counter(x['title'] for x in items)
        run = collections.Counter()
        for x in items:
            if cnt[x['title']] > 1:
                run[x['title']] += 1
                x['title'] = f"{x['title']} ({run[x['title']]})"
        subs = []
        for ci in range(0, len(items), CHUNK):
            part = items[ci:ci + CHUNK]
            lo, hi = fold(part[0]['title']).replace(' ', '').upper()[:3] or '?', fold(part[-1]['title']).replace(' ', '').upper()[:3] or '?'
            label = lo if lo == hi else lo + '–' + hi
            label = label[0] + label[1:].lower() if lo == hi else (lo[0] + lo[1:].lower() + '–' + hi[0] + hi[1:].lower())
            fid = f"{code or 'xx'}-{ci // CHUNK + 1:03d}"
            json.dump({'items': part}, open(f'{outdir}/{fid}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
            subs.append({'group': label, 'lazy': f'chant/gb/{fid}.json', 'count': len(part)})
            gi = len(groups); groups.append(['Cantus planus', 'Complete GregoBase collection', name, label])
            for k, x in enumerate(part):
                search_rows.append([x['title'], 1, gi, f'chant/gb/{fid}.json', k])
                rand_rows.append([f'gb/{fid}', k, x['title']])
        index.append({'group': name, 'note': note, 'count': len(items), 'subs': subs})
        total += len(items)
        print(f'{name:28s} {len(items):6d} in {len(subs)} files')
    json.dump({'subs': index}, open(outdir + '/index.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

    # ------------------------------------------------ library tree
    planus = next(g for g in lib if g['group'] == 'Cantus planus')
    planus['subs'] = [s for s in planus['subs'] if s['group'] != 'Complete GregoBase collection']
    entry = {'group': 'Complete GregoBase collection',
             'note': 'Every chant of GregoBase (gregobase.selapa.net), the open CC0 database of chant, sorted by genre and then alphabetically; the chants above are the Mass propers and the best-known pieces.',
             'lazy': 'chant/gb/index.json', 'count': total}
    at = next((i for i, s in enumerate(planus['subs']) if s['group'] == 'Hexachord drills' or s['group'] == 'Hexachordal drills'), len(planus['subs']))
    planus['subs'].insert(at, entry)
    json.dump(lib, open(root + '/data/library.json', 'w', encoding='utf-8'), ensure_ascii=False)

    # ------------------------------------------------ search index
    path = root + '/data/search-all.json'
    sa = json.load(open(path, encoding='utf-8'))
    drop = {i for i, g in enumerate(sa['groups']) if len(g) > 1 and g[1] == 'Complete GregoBase collection'}
    if drop:   # an earlier run: remove its rows and groups (they were appended last)
        keep = [r for r in sa['items'] if r[2] not in drop]
        first = min(drop)
        assert all(r[2] < first for r in keep)
        sa['items'], sa['groups'] = keep, sa['groups'][:first]
    base = len(sa['groups'])
    sa['groups'] += groups
    sa['items'] += [[t, n, g + base, ref, k] for t, n, g, ref, k in search_rows]
    json.dump(sa, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

    path = root + '/chant/search.json'
    rs = [r for r in json.load(open(path, encoding='utf-8')) if not str(r[0]).startswith('gb/')]
    json.dump(rs + rand_rows, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('imported', total, '; library now holds', total + len(have), 'GregoBase chants (', len(rs), 'in the older files )')

if __name__ == '__main__':
    main()
