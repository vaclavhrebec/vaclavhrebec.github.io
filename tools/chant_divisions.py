#!/usr/bin/env python3
"""Adds the division lines ("d") and the verse/respond signs ("vm") of GregoBase's GABC to the chant library.
usage: chant_divisions.py <gregobase_online.sql> <path to gym/cantare>
"d": [[i, kind]] = a line after note i (kind: ` , ; : ::);  "vm": {i: "V"|"R"} = sign before the syllable on note i."""
import re, sys, json, difflib

def load(path):
    sql = open(path, encoding='utf-8', errors='replace').read()
    rows = {}
    for m in re.finditer(r"INSERT INTO `gregobase_chants`[^\n]*?VALUES\s*", sql):
        i, row = m.end(), []
        while True:
            c = sql[i]
            if c == '(': row = []; i += 1
            elif c == "'":
                i += 1; buf = []
                while True:
                    c = sql[i]
                    if c == '\\': buf.append({'n': '\n', 'r': '\r', 't': '\t'}.get(sql[i+1], sql[i+1])); i += 2; continue
                    if c == "'":
                        if sql[i+1] == "'": buf.append("'"); i += 2; continue
                        i += 1; break
                    buf.append(c); i += 1
                row.append(''.join(buf))
            elif c == ')': rows[int(row[0])] = row; i += 1
            elif c == ';': break
            elif c in ', \n\r\t': i += 1
            else:
                j = i
                while sql[j] not in ',)': j += 1
                row.append(sql[i:j]); i = j
    return rows

def gabc_of(field):
    try: g = json.loads(field)
    except Exception: return ''
    if isinstance(g, list): g = ' '.join(x[1] for x in g if isinstance(x, list) and x[0] == 'gabc')
    if not isinstance(g, str): return ''
    return g.split('\n%%', 1)[-1]

def score_of(row):
    """the melody and, for hymns, the further verses written out under it"""
    g, v = gabc_of(row[11]), row[12]
    if v and v != 'NULL':
        clef = re.search(r'\(([cf]b?[1-4])\)', g)
        g += ' ' + (f'({clef.group(1)}) ' if clef else '') + v
    return g

SIGN = re.compile(r'<sp>\s*([VR])/\s*</sp>|<v>\\([VR])bar[^<]*</v>|([℣℟])')

def parse(g):
    """-> (diatonic pitches, [(after note, kind)], {note: sign})"""
    pitch, divs, signs = [], [], {}
    clef, pending = 7, None  # c3 until told otherwise
    for text, body in re.findall(r'([^()]*)(?:\(([^()]*)\)|$)', g):
        m = SIGN.search(text)
        if m: pending = m.group(1) or m.group(2) or {'℣': 'V', '℟': 'R'}[m.group(3)]
        body = re.sub(r'\[[^\]]*\]', '', body.split('|')[0])
        for t in re.finditer(r'([cf])b?([1-4])|::|[:;,`][0-9]?|z0|[a-mA-M](?:[x#y+]|[^a-mA-M:;,`cf ]*)|.', body):
            s = t.group(0)
            if t.group(1):
                line = {'1': 3, '2': 5, '3': 7, '4': 9}[t.group(2)]
                clef = line if t.group(1) == 'c' else line + 4  # the F of an F clef lies below the C of a C clef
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
    return pitch, divs, signs

def intervals(p): return [b - a for a, b in zip(p, p[1:])]

def align(steps, pitch):
    """index in the GABC -> index in the library's notes, and the share of library notes matched"""
    if not steps or not pitch: return {}, 0
    best = ({}, 0)
    base = steps[0] - pitch[0]
    for k in sorted({base + d for d in range(-14, 15)}, key=lambda k: abs(k - base)):
        sm = difflib.SequenceMatcher(None, [p + k for p in pitch], steps, autojunk=False)
        mp = {a + j: b + j for a, b, n in sm.get_matching_blocks() for j in range(n)}
        share = len(mp) / len(steps)
        if share > best[1]: best = (mp, share)
        if share > .98: break
    return best

def repitch(steps, pitch):
    """An earlier import missed a change of clef inside a score, writing all that follows it at the wrong pitch.
    Where long stretches agree with the GABC only at another height, move them to the height of the opening."""
    blocks = []
    for k in range(0, 60):
        sm = difflib.SequenceMatcher(None, [p + k for p in pitch], steps, autojunk=False)
        blocks += [(b, n, a, k) for a, b, n in sm.get_matching_blocks() if n > 12]
    taken, runs = set(), []
    for b, n, a, k in sorted(blocks, key=lambda x: -x[1]):
        if taken.isdisjoint(range(b, b + n)): taken.update(range(b, b + n)); runs.append((b, n, k))
    runs.sort()
    if len({k for _, _, k in runs}) < 2: return steps
    base, out, cur = runs[0][2], [], runs[0][2]
    starts = {b: k for b, _, k in runs}
    for i, v in enumerate(steps):
        cur = starts.get(i, cur)
        out.append(v + base - cur)
    return out

def apply(item, mp, divs, signs):
    d = {mp[i]: k for i, k in divs if i in mp}
    last = len(item['s']) - 1
    d.pop(last, None)  # the piece already ends with its double bar
    vm = {str(mp[i]): s for i, s in signs.items() if i in mp}
    item.pop('d', None); item.pop('vm', None)
    if d: item['d'] = sorted(d.items())
    if vm: item['vm'] = vm

def fold(t):
    t = t.lower().replace('æ', 'ae').replace('œ', 'oe').replace('j', 'i')
    t = t.translate(str.maketrans('áéíóúýë', 'aeiouye'))
    return re.sub(r'[^a-z ]', '', t).split()

if __name__ == '__main__':
    rows, root = load(sys.argv[1]), sys.argv[2]
    parsed = {}
    def get(i):
        if i not in parsed: parsed[i] = parse(score_of(rows[i]))
        return parsed[i]
    for u in 'in gr al of co tr se hy ky an re ca'.split():
        path = f'{root}/chant/{u}.json'
        raw = open(path, encoding='utf-8').read(); data = json.loads(raw)
        shares = []
        for it in data['items']:
            p, divs, signs = get(it['gb'])
            mp, share = align(it['s'], p)
            if share < .9:
                fixed = repitch(it['s'], p)
                mp2, share2 = align(fixed, p)
                if share2 >= .95: it['s'], mp, share = fixed, mp2, share2; print('  clef change repaired', u, it['title'], round(share2, 3))
            shares.append(share)
            if share >= .9: apply(it, mp, divs, signs)
            else: print('  not matched', u, it['title'], round(share, 2))
        compact = '": "' not in raw[:300]
        open(path, 'w', encoding='utf-8').write(json.dumps(data, ensure_ascii=False, separators=(',', ':') if compact else None))
        print(u, len(shares), 'mean match', round(sum(shares) / len(shares), 4),
              'with lines', sum('d' in x for x in data['items']), 'with sign', sum('vm' in x for x in data['items']))
    # the chants entered by hand: find the same melody in GregoBase
    path = f'{root}/data/library.json'
    lib = json.load(open(path, encoding='utf-8'))
    planus = next(g for g in lib if g['group'] == 'Cantus planus')
    for sub in planus['subs']:
        if sub['group'] in ('Other cantus firmi', 'Hexachordal drills'): continue
        for it in sub.get('items', []):
            if 's' not in it: continue
            want = fold(it['title'].split(',')[0].replace('Alleluia', ''))[:2]
            best = (0, 0, None)
            for i, r in rows.items():
                if fold(r[3])[:1] != want[:1] or r[15] == '1': continue
                p, divs, signs = get(i)
                mp, share = align(it['s'], p)
                if mp and min(mp, key=mp.get) > 2: continue  # must start where the source starts, not in a later verse or a translation
                key = (round(share, 3), -abs(len(p) - len(it['s'])))
                if key > best[:2]: best = (*key, (i, mp, divs, signs))
            if best[0] >= .9:
                i, mp, divs, signs = best[2]; apply(it, mp, divs, signs)
                print('own', it['title'], '<- gb', i, rows[i][3], best[0], len(it.get('d', [])))
            else: print('own NOT matched', it['title'], best[0])
    open(path, 'w', encoding='utf-8').write(json.dumps(lib, ensure_ascii=False) )
