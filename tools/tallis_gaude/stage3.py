"""From raw measures to per-voice event lists (sounding pitch, durations in minims, ties merged, syllables)."""
import json, sys, re, collections
from fractions import Fraction as Fr

M = json.load(open('/home/claude/tal/raw.json'))
OUTV = ['SP1', 'SP2', 'Sup1', 'Sup2', 'Disc', 'CT', 'Ten', 'B1', 'B2']
ALIAS = {'SP': 'SP1', 'Sup': 'Sup1', 'B': 'B1'}
BARLEN = {'3/1': Fr(6), 'C': Fr(4)}
problems = []


def measure_events(st, barlen, mno, v):
    clefx = [c['x'] for c in st['ev'] if c['k'] == 'clef']
    ev = [a for a in st['ev'] if not (a['k'] == 'acc' and a['g'] == 'b' and not a['small'] and any(0 < a['x'] - cx < 22 for cx in clefx))]
    notes = [e for e in ev if e['k'] in ('n', 'r')]
    firstx = min([e['x'] for e in notes], default=1e9)
    out = []
    for e in sorted(notes, key=lambda e: e['x']):
        if e['k'] == 'r':
            u = (barlen if len(notes) == 1 else Fr(4)) if e['u'] is None else Fr(e['u'])
            if any(d['k'] == 'dot' and e['x'] + 3 < d['x'] < e['x'] + 16 for d in ev): u = u * Fr(3, 2)
            out.append({'r': True, 'u': u, 'x': e['x']})
            continue
        u = Fr(e['u']).limit_denominator(8)
        dots = [d for d in ev if d['k'] == 'dot' and e['x'] + 3 < d['x'] < e['x'] + e['w'] + 9 and abs(d['y'] - e['y']) < 3.2]
        if dots: u = u * Fr(3, 2)
        if any(f['k'] == 'flag' and abs(f['x'] - e['x']) < 8 for f in ev): u = u / 2
        out.append({'r': False, 'u': u, 's': e['s'], 'x': e['x'], 'y': e['y'], 'tie': e.get('tie', False), 'w': e['w']})
    # accidentals
    cur = {}
    for e in out:
        if e['r']: continue
        big = [a for a in ev if a['k'] == 'acc' and not a['small'] and e['x'] - 24 < a['x'] < e['x'] - 1 and abs(a['y'] - e['y']) < 1.3 and a['x'] > firstx - 24
               and not any(o is not e and not o['r'] and a['x'] < o['x'] < e['x'] for o in out)]
        small = [a for a in ev if a['k'] == 'acc' and a['small'] and abs(a['x'] - e['x']) < 7 and a['y'] < e['y']]
        L = e['s'] % 7
        base = -1 if L == 6 else 0      # B-flat in the signature
        if big:
            a = min(big, key=lambda a: e['x'] - a['x'])['a']
            cur[e['s']] = a
            e['acc'] = a; e['shown'] = True
        elif small:
            a = small[0]['a']
            e['acc'] = a; e['edit'] = True; e['shown'] = True
        else:
            e['acc'] = cur.get(e['s'], base)
    tot = sum(e['u'] for e in out)
    if tot != barlen and out:
        problems.append((mno, v, str(tot), str(barlen), [(('r' if e['r'] else e['s']), str(e['u'])) for e in out]))
    # syllables to notes
    sy = st['syl']
    rows = collections.Counter(s['y'] for s in sy if s['t'] != '-')
    main = min(rows) if rows else None
    words = []
    seq = sorted([s for s in sy if s['y'] == main or s['t'] == '-'], key=lambda s: s['x0'])
    pn = [e for e in out if not e['r']]
    for i, s in enumerate(seq):
        if s['t'] == '-' or s['y'] != main: continue
        for part_i, part in enumerate(re.split(r'-', s['t'])):
            pass
    return out, seq, main


voices = {v: [] for v in OUTV}
lyr_rows = {v: [] for v in OUTV}
signs = []
for mi, m in enumerate(M):
    barlen = BARLEN[m['sign']]
    signs.append(m['sign'])
    have = {}
    for v, st in m['staves'].items():
        vv = ALIAS.get(v, v)
        out, seq, main = measure_events(st, barlen, mi + 1, vv)
        have[vv] = (out, seq, main)
    for v in OUTV:
        if v in have:
            out, seq, main = have[v]
            for e in out: e['m'] = mi + 1
            voices[v].append(out)
            lyr_rows[v].append(seq)
        else:
            voices[v].append([{'r': True, 'u': barlen, 'm': mi + 1}])
            lyr_rows[v].append([])

print(len(problems), 'measures with wrong sums', file=sys.stderr)
for p in problems[:80]: print(p, file=sys.stderr)
