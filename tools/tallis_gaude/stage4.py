"""Merge ties, put the syllables under their notes, and write the Cantare item."""
import json, sys, re, os
from fractions import Fraction as Fr
sys.path.insert(0, '/home/claude/tal')
sys.path.insert(0, '/home/claude/vaclavhrebec.github.io/tools')
import stage3
from stage3 import voices, lyr_rows, signs, OUTV, BARLEN
from cantare_emit import emit, pick_clef

FIX = {'iin': 'in', '*cho': 'cho', '*pre': 'pre', '*ju': 'ju'}


def pieces(seq):
    """syllable tokens of one measure (main row) -> list of (text, centre x, continues)"""
    out = []
    toks = [s for s in seq]
    for i, s in enumerate(toks):
        if s['t'] == '-': continue
        t = s['t'].replace('*', '')
        parts = t.split('-')
        n = len(t)
        pos = 0
        for j, p in enumerate(parts):
            if not p: pos += 1; continue
            a = s['x0'] + (s['x1'] - s['x0']) * pos / n
            b = s['x0'] + (s['x1'] - s['x0']) * (pos + len(p)) / n
            pos += len(p) + 1
            cont = j < len(parts) - 1
            out.append({'t': p, 'cx': (a + b) / 2, 'cont': cont, 'end_tok': j == len(parts) - 1, 'tok': i})
        # a hyphen token right after this token: the word goes on
        if i + 1 < len(toks) and toks[i + 1]['t'] == '-' and out:
            out[-1]['cont'] = True
    return out


report = []
final = {}
for v in OUTV:
    evs = []
    pend_cont = False
    for mi, (meas, seq) in enumerate(zip(voices[v], lyr_rows[v])):
        ps = pieces(seq)
        notes = [e for e in meas if not e['r']]
        # a syllable goes to the nearest note (in order)
        last = -1
        for p in ps:
            cands = [(abs(p['cx'] - (e['x'] + e['w'] / 2)), k) for k, e in enumerate(notes) if k > last and 'syl' not in e]
            if not cands:
                report.append((v, mi + 1, 'no note for', p['t'])); continue
            d, k = min(cands)
            if d > 25: report.append((v, mi + 1, 'far', p['t'], round(d)))
            notes[k]['syl'] = p
            last = k
        evs.extend(meas)
    # word continuation across measures: a syllable whose word goes on keeps its hyphen
    out = []
    for e in evs:
        if e['r']:
            if out and out[-1]['r']: out[-1]['u'] += e['u']
            else: out.append({'r': True, 'u': e['u']})
            continue
        if out and not out[-1]['r'] and out[-1].get('open') and out[-1]['s'] == e['s']:
            out[-1]['u'] += e['u']; out[-1]['open'] = e['tie']
            if 'syl' in e and 'txt' not in out[-1]:
                report.append((v, e['m'], 'syllable on tied note', e['syl']['t']))
            continue
        n = {'r': False, 'u': e['u'], 's': e['s'], 'acc': e['acc'], 'edit': e.get('edit', False), 'open': e['tie'], 'm': e['m']}
        if 'syl' in e:
            t = FIX.get(e['syl']['t'], e['syl']['t'])
            n['txt'] = t + ('-' if e['syl']['cont'] else '')
        out.append(n)
    final[v] = out

TEXT = open('/home/claude/tal/text.txt').read()
def nz(t): return re.sub(r'[^a-z]', '', t.lower().replace('j', 'i'))
VOCAB = set(nz(w) for w in TEXT.split()) | {'prole', 'nomine', 'caelos', 'regnum', 'amen', 'miserrimis', 'miserimis', 'innomine', 'serviunt', 'forma'}
CHAIN = set()
for v in OUTV:
    cur = ''
    for e in final[v]:
        if e['r'] or not e.get('txt'): continue
        cur += nz(e['txt'])
        if not e['txt'].endswith('-'):
            CHAIN.add(cur); cur = ''
unk = []
for v in OUTV:
    sy = [e for e in final[v] if not e['r'] and e.get('txt')]
    i = 0
    while i < len(sy):
        best = None
        acc = ''
        for k in range(i, min(i + 8, len(sy))):
            acc += nz(sy[k]['txt'])
            if acc in VOCAB: best = k
        explicit = i
        while explicit < len(sy) - 1 and sy[explicit]['txt'].endswith('-'): explicit += 1
        if best is None:
            best = explicit
            w = ''.join(nz(x['txt']) for x in sy[i:best + 1])
            if w not in VOCAB: unk.append((v, w))
        for k in range(i, best + 1):
            t = sy[k]['txt'].rstrip('-')
            sy[k]['txt'] = t + ('-' if k < best else '')
        w = ''.join(nz(x['txt']) for x in sy[i:best + 1])
        if w == 'damandorum':
            for x in sy[i:best + 1]:
                if nz(x['txt']) == 'man': x['txt'] = x['txt'].replace('man', 'mnan')
        if w == 'turo':
            sy[i]['txt'] = 'tu-'
        i = best + 1
print('unknown words', unk, file=sys.stderr)
for r in report[:60]: print(r, file=sys.stderr)
print(len(report), 'lyric reports', file=sys.stderr)

# the tactus grid and the signs, in minims from the start
grid, t, prev = [], Fr(0), None
for sg in signs:
    if sg != prev:
        grid.append([int(t), 6 if sg == '3/1' else 4, 3 if sg == '3/1' else 2]); prev = sg
    t += BARLEN[sg]
json.dump({'final': {v: [{k: (str(x) if isinstance(x, Fr) else x) for k, x in e.items()} for e in final[v]] for v in OUTV}, 'grid': grid},
          open('/home/claude/tal/events.json', 'w'), ensure_ascii=False)
print(grid, file=sys.stderr)
for v in OUTV:
    print(v, ' '.join((e.get('txt') or '') for e in final[v] if not e['r'] and e.get('txt'))[:400], file=sys.stderr)
