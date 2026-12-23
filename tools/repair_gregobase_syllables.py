#!/usr/bin/env python3
"""Puts back the syllables an earlier import lost (2026-12-23): "stum :" had become ":", elided syllables and syllables
beside a rubric were dropped. Only the text (lyr) of the chants already in chant/gb/ is corrected, in place: melodies, titles,
order and links stay as they are. A chant GregoBase has changed since is left alone unless its text has a hole.
usage: repair_gregobase_syllables.py <gregobase.sql> <gym/cantare> [-n]      (dump: gregobase.net/downloads/gregobase.sql.gz)
"""
import sys, os, re, json, glob, collections, difflib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import import_gregobase_all as G

HOLE = lambda t: any(w != '.' and not re.search(r'[^\W_]|&', w) for w in t.split(' '))

def main():
    C = {int(r[0]): r for r in G.load_table(open(sys.argv[1], encoding='utf-8').read(), 'gregobase_chants')}
    st, left, show = collections.Counter(), [], []
    for f in sorted(glob.glob(sys.argv[2] + '/chant/gb/*.json')):
        d = json.load(open(f, encoding='utf-8')); hit = False
        for it in d.get('items', []):
            r = C.get(it['gb'])
            if not r: st['not in dump'] += 1; continue
            g = G.gabc_of(r[11])
            if r[12] not in ('', 'NULL'):
                c = re.search(r'\(([cf]b?[1-4])\)', g); g += ' ' + (f'({c.group(1)}) ' if c else '') + r[12]
            p, _, _, t = G.parse(g); new, old = ' '.join(t), it['lyr']
            if new == old: st['right already'] += 1; continue
            if [x + 28 for x in p] != it['s']:
                st['changed at GregoBase'] += 1
                if HOLE(old):   # the melody was revised since: match the two note by note and take only the lost syllables
                    a = old.split(' ')
                    for i, j, n in difflib.SequenceMatcher(None, it['s'], [x + 28 for x in p], False).get_matching_blocks():
                        for k in range(n):
                            w = a[i + k]
                            if HOLE(w) and t[j + k].rstrip('-').endswith(w.rstrip('-')) and re.search(r'[^\W_]', t[j + k]): a[i + k] = t[j + k]; st['syllables'] += 1
                    # GregoBase now keeps many later verses as plain text: finish the broken word from there
                    text = G.TAG.sub('', re.sub(r'\([^()]*\)', '', g + ' ' + r[12].replace('\\n', ' '))).replace('{', '').replace('}', '').replace('*', '')
                    for i, w in enumerate(a):
                        if not re.fullmatch(r'[:;?!]-?', w): continue
                        said = ''.join(x if x.endswith('-') else x + ' ' for x in a[max(0, i - 14):i] if x != '.')
                        said = re.sub(r'(?:\d+\.)_?', '', said.replace('-', '')).split(' ')   # …words, and the open word last
                        for back in (3, 2, 1):
                            ws = [re.escape(x) for x in said[-back - 1:-1] if x]
                            hits = set(re.findall(r'(?<!\w)' + r'\W+'.join(ws + [re.escape(said[-1]) + r'(\w+)\s*' + re.escape(w[0])]), text))
                            if len(hits) == 1: a[i] = hits.pop() + w[0]; st['syllables'] += 1; break
                            if hits: break
                    if ' '.join(a) != old: it['lyr'] = ' '.join(a); hit = True; st['repaired by matching'] += 1
                    if HOLE(it['lyr']): left.append((it['gb'], it['title'], [w for w in it['lyr'].split(' ') if HOLE(w)]))
                continue
            a, b = old.split(' '), t
            ch = [(x, y) for x, y in zip(a, b) if x != y]
            it['lyr'] = new; hit = True; st['repaired'] += 1; st['syllables'] += len(ch); show += [(it['gb'],) + c for c in ch]
        if hit and '-n' not in sys.argv: json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(dict(st)); print('still with a hole:', left)
    return show

if __name__ == '__main__':
    s = main()
    if '-n' in sys.argv:
        import random; random.seed(1)
        k = [x for x in s if not (HOLE(x[1]))]
        print(len(s), len(k)); print(random.sample(k, 70)); print(random.sample([x for x in s if HOLE(x[1])], 40))
        print([x for x in s if not re.search(r'[^\W_]', x[2])][:20])
