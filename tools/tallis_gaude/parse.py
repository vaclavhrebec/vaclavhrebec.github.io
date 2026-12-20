"""Read the Finale-made vector PDF of Tallis, Gaude gloriosa (CPDL, ed. Giffen) into per-staff measure contents."""
import fitz, re, json, sys, collections

PDF = '/home/claude/tal/tallis.pdf'
HEADS = {'›': 4, 'w': 2, '˙': 1, 'œ': 0.5}
RESTS = {'Ó': 1, '∑': 2, '„': None}
ACC = {'b': -1, 'n': 0, 'N': 0, '#': 1, 'A': -1, 'a': 1}
SP = 3.75 / 2           # half a staff space


def staves_of(page):
    hl = []
    for d in page.get_drawings():
        for it in d['items']:
            if it[0] == 'l' and abs(it[1].y - it[2].y) < 0.05 and abs(it[2].x - it[1].x) > 150:
                hl.append((round(it[1].y, 2), min(it[1].x, it[2].x), max(it[1].x, it[2].x)))
    hl.sort()
    st = []
    used = set()
    for i, (y, x0, x1) in enumerate(hl):
        if i in used: continue
        grp = [i]
        for j in range(i + 1, len(hl)):
            if j in used: continue
            if abs(hl[j][1] - x0) < 2 and abs(hl[j][0] - (y + 3.75 * len(grp))) < 0.4:
                grp.append(j)
                if len(grp) == 5: break
        if len(grp) == 5:
            used.update(grp)
            st.append({'top': y, 'bot': hl[grp[-1]][0], 'x0': x0, 'x1': x1})
    return st


def vlines(page):
    out = []
    for d in page.get_drawings():
        for it in d['items']:
            if it[0] == 'l' and abs(it[1].x - it[2].x) < 0.05:
                out.append((it[1].x, min(it[1].y, it[2].y), max(it[1].y, it[2].y), d.get('width') or 0))
    return out


def chars(page):
    out = []
    for b in page.get_text('rawdict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                for c in s['chars']:
                    if c['c'].strip():
                        out.append({'c': c['c'], 'x': c['origin'][0], 'y': c['origin'][1], 'f': s['font'], 'z': round(s['size'], 1),
                                    'w': c['bbox'][2] - c['bbox'][0]})
    return out


def read_page(pno):
    page = fitz.open(PDF)[pno]
    st = staves_of(page)
    V = vlines(page)
    C = chars(page)
    # labels: italic/roman text left of the staff
    for s in st:
        lab = [c for c in C if c['x'] < s['x0'] - 2 and s['top'] - 4 <= c['y'] <= s['bot'] + 4 and c['f'] != 'EngraverFontSet']
        lab.sort(key=lambda c: (round(c['y']), c['x']))
        s['label'] = ''.join(c['c'] for c in lab)
        # barlines: vertical lines covering this staff, right of x0
        xs = sorted(set(round(x, 1) for x, y0, y1, w in V if y0 <= s['top'] + 0.5 and y1 >= s['bot'] - 0.5 and x > s['x0'] + 5))
        m = []
        for x in xs:
            if m and x - m[-1] < 4: m[-1] = x
            else: m.append(x)
        s['bars'] = m
    # glyphs to staves: nearest staff by vertical distance to its middle, only within the staff's x range
    eng = [c for c in C if c['f'] == 'EngraverFontSet']
    for s in st: s['g'] = []
    for c in eng:
        cand = [s for s in st if s['x0'] - 30 <= c['x'] <= s['x1'] + 5]
        if not cand: continue
        s = min(cand, key=lambda s: abs(c['y'] - (s['top'] + s['bot']) / 2))
        if abs(c['y'] - (s['top'] + s['bot']) / 2) > 28: continue
        s['g'].append(c)
    # lyrics: Palatino 8.9 text and hyphens (Times-Roman 8.9) under a staff
    lyr = [c for c in C if c['f'].startswith('Palatino') and c['z'] in (8.9, 8.8) or (c['f'] == 'Times-Roman' and c['z'] == 8.9 and c['c'] == '-')]
    for s in st: s['ly'] = []
    for c in lyr:
        cand = [s for s in st if s['bot'] < c['y'] < s['bot'] + 26 and s['x0'] - 5 <= c['x'] <= s['x1'] + 5]
        if not cand: continue
        s = min(cand, key=lambda s: c['y'] - s['bot'])
        s['ly'].append(c)
    # measure numbers: Times-Italic 12 digits? (keep any small digits above staves)
    nums = [c for c in C if c['f'] != 'EngraverFontSet' and c['c'].isdigit() and c['z'] in (12.0, 11.0, 10.0)]
    return st, nums


if __name__ == '__main__':
    st, nums = read_page(int(sys.argv[1]))
    for s in st:
        print(round(s['top'], 1), s['label'], len(s['g']), len(s['ly']), s['bars'][:12])
    print([(c['c'], round(c['x']), round(c['y'])) for c in nums][:20])
