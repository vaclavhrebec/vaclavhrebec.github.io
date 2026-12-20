import sys, json, re, collections
sys.path.insert(0, '/home/claude/tal')
from parse import read_page, HEADS, RESTS, ACC, SP

CLEFBOT = {'&': 30, 'V': 23, '?': 18}     # step of the bottom line: treble E4, tenor-G8 E3, bass G2
NORM = {'SextaPars[Soprano]': 'SP', 'Superius[Alto]': 'Sup', 'Discantus[TenorI]': 'Disc', 'Contratenor[TenorII]': 'CT',
        'Tenor[Baritone]': 'Ten', 'Bassus': 'B', 'S.P.': 'SP', 'Sup.': 'Sup', 'Disc.': 'Disc', 'C.-T.': 'CT', 'Ten.': 'Ten', 'B.': 'B',
        'S.P.I': 'SP1', 'S.P.II': 'SP2', 'Sup.I': 'Sup1', 'Sup.II': 'Sup2', 'B.I': 'B1', 'B.II': 'B2'}


def syllables(ly):
    """group lyric chars into syllables and hyphens, by baseline and gaps"""
    rows = collections.defaultdict(list)
    for c in ly: rows[round(c['y'])].append(c)
    out = []
    for y, cs in rows.items():
        cs.sort(key=lambda c: c['x'])
        cur = None
        for c in cs:
            if c['c'] == '-' and c['f'] == 'Times-Roman':
                if cur: out.append(cur); cur = None
                out.append({'t': '-', 'x0': c['x'], 'x1': c['x'] + c['w'], 'y': y}); continue
            if cur and c['x'] - cur['x1'] < 1.2:
                cur['t'] += c['c']; cur['x1'] = c['x'] + c['w']
            else:
                if cur: out.append(cur)
                cur = {'t': c['c'], 'x0': c['x'], 'x1': c['x'] + c['w'], 'y': y}
        if cur: out.append(cur)
    # a token holding a hyphen ("glo-ri") is split into its syllables, each with its own place
    res = []
    for t in out:
        if t['t'] == '-' or '-' not in t['t'].strip('-'):
            res.append(t); continue
        n = len(t['t']); pos = 0
        parts = t['t'].split('-')
        for j, p in enumerate(parts):
            if p:
                a = t['x0'] + (t['x1'] - t['x0']) * pos / n; b = t['x0'] + (t['x1'] - t['x0']) * (pos + len(p)) / n
                res.append({'t': p, 'x0': a, 'x1': b, 'y': t['y']})
            if j < len(parts) - 1:
                q = t['x0'] + (t['x1'] - t['x0']) * (pos + len(p)) / n
                res.append({'t': '-', 'x0': q, 'x1': q + 1, 'y': t['y']})
            pos += len(p) + 1
    return res


def staff_events(s, clef):
    """events of one staff in x order: notes, rests, mensuration signs, barlines"""
    g = sorted(s['g'], key=lambda c: c['x'])
    bot = s['bot']
    ev = []
    cl = clef
    for c in g:
        ch = c['c']
        if ch in CLEFBOT:
            cl = ch; ev.append({'k': 'clef', 'x': c['x'], 'g': ch}); continue
        if ch in HEADS:
            step = CLEFBOT[cl] + round((bot - c['y']) / SP)
            ev.append({'k': 'n', 'x': c['x'], 'y': c['y'], 'u': HEADS[ch], 's': step, 'g': ch, 'w': c['w']})
        elif ch in RESTS:
            ev.append({'k': 'r', 'x': c['x'], 'u': RESTS[ch], 'g': ch})
        elif ch == '.':
            ev.append({'k': 'dot', 'x': c['x'], 'y': c['y']})
        elif ch in ACC:
            ev.append({'k': 'acc', 'x': c['x'], 'y': c['y'], 'a': ACC[ch], 'small': c['z'] < 14, 'g': ch})
        elif ch in ('C', '1', '3'):
            ev.append({'k': 'ts', 'x': c['x'], 'g': ch, 'y': c['y']})
        elif ch == 'J':
            ev.append({'k': 'flag', 'x': c['x'], 'y': c['y']})
    return ev, cl


if __name__ == '__main__':
    for pno in [int(a) for a in sys.argv[1:]]:
        st, _ = read_page(pno)
        for s in st:
            ev, cl = staff_events(s, '&')
            print(s['label'], [(e['k'], e.get('g'), e.get('s'), round(e['x'])) for e in ev][:30])
            print('  ', [(x['t'], round(x['x0'])) for x in syllables(s['ly'])][:20])
