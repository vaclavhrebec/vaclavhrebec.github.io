"""Whole score: per voice, a list of measures, each a list of events (notes with step/acc/dur/tie/syllable, rests)."""
import sys, json, re, collections
import fitz
sys.path.insert(0, '/home/claude/tal')
from parse import read_page, staves_of, PDF
from stage2 import staff_events, syllables, NORM, CLEFBOT
from fractions import Fraction as Fr

doc = fitz.open(PDF)


def curves(pno):
    out = []
    for d in doc[pno].get_drawings():
        if any(it[0] == 'c' for it in d['items']):
            r = d['rect']; out.append((r.x0, r.y0, r.x1, r.y1))
    return out


def systems(st):
    """staves sharing the same barlines form one system"""
    out = []
    for s in st:
        if out and len(out[-1][0]['bars']) == len(s['bars']) and all(abs(a - b) < 0.6 for a, b in zip(out[-1][0]['bars'], s['bars'])) and abs(s['top'] - out[-1][-1]['bot']) < 60:
            out[-1].append(s)
        else:
            out.append([s])
    return out


clef_of = {}       # voice -> current clef glyph
measures = []      # list of dict: num, ts (sign active), staves: voice -> events
warn = []
cur_ts = '3/1'
pending_ts = None
for pno in range(2, 32):
    st, _ = read_page(pno)
    cv = curves(pno)
    for sysi, sy in enumerate(systems(st)):
        bars = sy[0]['bars']
        # measure boundaries
        first = None
        per = {}
        for s in sy:
            v = NORM.get(s['label'].replace(' ', ''), s['label'])
            ev, cl = staff_events(s, clef_of.get(v, '&'))
            clef_of[v] = cl
            sylls = syllables(s['ly'])
            per[v] = (s, ev, sylls)
        # boundaries from the barline list
        bnd = [0] + bars
        nm = len(bars)
        sysm = [{'staves': {}, 'ts': None} for _ in range(nm)]
        for v, (s, ev, sylls) in per.items():
            for i in range(nm):
                a, b = bnd[i], bnd[i + 1]
                sysm[i]['staves'][v] = {'ev': [e for e in ev if a < e['x'] < b], 'syl': [x for x in sylls if a - 4 < (x['x0'] + x['x1']) / 2 < b - 2], 'staff': s}
        # time signatures in each measure (from the first staff)
        for i, m in enumerate(sysm):
            anyv = next(iter(m['staves'].values()))
            ts = [e for e in anyv['ev'] if e['k'] == 'ts']
            if ts:
                gl = ''.join(sorted(e['g'] for e in ts))
                sign = 'C' if 'C' in gl else '3/1'
                notes_after = [e for e in anyv['ev'] if e['k'] in ('n', 'r') and e['x'] > ts[0]['x']]
                notes_any = [e for vv in m['staves'].values() for e in vv['ev'] if e['k'] in ('n', 'r')]
                if not notes_any:
                    pending_ts = sign; m['empty'] = True
                else:
                    m['ts'] = sign
        # ties
        for (x0, y0, x1, y1) in cv:
            for v, (s, ev, sylls) in per.items():
                if not (s['top'] - 14 <= (y0 + y1) / 2 <= s['bot'] + 14): continue
                notes = [e for e in ev if e['k'] == 'n']
                a = [e for e in notes if abs(e['x'] - x0) < 7 and abs(e['y'] - (y0 + y1) / 2) < 9]
                if a:
                    a = min(a, key=lambda e: abs(e['x'] - x0))
                    after = [e for e in notes if e['x'] > a['x'] + 2]
                    if after and abs(after[0]['x'] - x1) < 9 and after[0]['s'] == a['s']:
                        a['tie'] = True
                    elif not after and x1 > s['x1'] - 15:
                        a['tie'] = True      # across the system break
        for m in sysm:
            if m.get('empty'): continue
            if m['ts']: cur_ts = m['ts']
            elif pending_ts: cur_ts = pending_ts
            pending_ts = None
            m['sign'] = cur_ts
            m['page'] = pno + 1
            measures.append(m)

print(len(measures), 'measures', file=sys.stderr)
json.dump([{'sign': m['sign'], 'page': m['page'], 'staves': {v: {'ev': d['ev'], 'syl': d['syl']} for v, d in m['staves'].items()}} for m in measures],
          open('/home/claude/tal/raw.json', 'w'))
