import json, re, collections, sys
cand = json.load(open('/tmp/wh.ok.json'))
ex = json.load(open('/tmp/existing.json'))
TARGET_NEW = int(sys.argv[1]) if len(sys.argv) > 1 else 4200

def norm(w):
    w = w.replace('j', 'i')
    for a, b in (('adf', 'aff'), ('adg', 'agg'), ('adl', 'all'), ('adp', 'app'), ('adr', 'arr'), ('ads', 'ass'), ('adt', 'att'), ('adc', 'acc'), ('adn', 'ann'), ('inl', 'ill'), ('inr', 'irr'), ('inm', 'imm'), ('inp', 'imp'), ('inb', 'imb'), ('conl', 'coll'), ('conm', 'comm'), ('conp', 'comp'), ('conb', 'comb'), ('conr', 'corr'), ('obp', 'opp'), ('obc', 'occ'), ('obf', 'off'), ('subp', 'supp'), ('subc', 'succ'), ('subf', 'suff'), ('subg', 'sugg'), ('subm', 'summ'), ('exs', 'ex'), ('sc', 'sc')):
        if w.startswith(a):
            w = b + w[len(a):]
            break
    w = w.replace('ae', 'e').replace('oe', 'e').replace('ph', 'f').replace('ti', 'ci').replace('ct', 't').replace('mn', 'n').replace('rr', 'r').replace('ss', 's').replace('ll', 'l').replace('nn', 'n').replace('tt', 't').replace('pp', 'p').replace('cc', 'c').replace('mm', 'm').replace('bb', 'b').replace('dd', 'd').replace('gg', 'g')
    return w

POS = lambda cls: ('n' if re.match(r'n\d?[0-5]?[mfn]?i?$|n0', cls.split('.')[0]) else 'adj' if re.match(r'a\d', cls) else 'v' if re.match(r'(v|d|s)', cls) else cls.split('.')[0])
seen = set(); seen_g = set()
for x in ex:
    seen.add((x['pos'], norm(x['lemma'])))
    seen_g.add((x['pos'], x['gloss'][:30]))
FR = {'A': 0, 'B': 1, 'C': 2, 'D': 3}
AG = {'X': 0, 'C': 0, 'B': 1, 'A': 2, 'D': 1, 'E': 2, 'F': 3, 'G': 3, 'H': 3}
def rank(c):
    e = c['exp']
    return (FR[c['freq']], 0 if e['src'] == 'O' else 1, AG.get(e['age'], 3))
cand.sort(key=rank)
out = []
for c in cand:
    line = c['line']
    cls = line.split('|')[0]
    lem = line.split('|')[1].split(',')[0]
    pos = POS(cls)
    k = (pos, norm(lem))
    gl = line.split('|')[-1][:30]
    if k in seen or (pos, gl) in seen_g and pos in ('n', 'adj', 'v', 'adv'):
        continue
    seen.add(k); seen_g.add((pos, gl))
    out.append(c)
    if len(out) >= TARGET_NEW:
        break
print(len(out), collections.Counter(c['freq'] for c in out), collections.Counter(POS(c['line'].split('|')[0]) for c in out), file=sys.stderr)
import hashlib
byt = {5: [], 6: [], 7: []}
for c in sorted(out, key=lambda c: (FR[c['freq']], hashlib.md5(c['line'].encode()).hexdigest())):
    t = 5 if c['freq'] in 'AB' else 6 if c['freq'] == 'C' else 7
    byt[t].append(c['line'])
D = '/home/claude/vaclavhrebec.github.io/fontes/data/'
HDR = '''/* Fontes · vocabulary, tier %d: %s
   Lemmas, principal parts and classes are generated from the stems and endings of William Whitaker's WORDS (DICTLINE.GEN / INFLECTS.LAT; 
   free for any use with credit) and cross-checked against the Fontes morphology engine (tools/check_whitaker.js). Frequency ratings are Whitaker's
   (A–B = very frequent). English glosses are shortened from the same source; the other four languages fall back to English until translated. */
(window.FV = window.FV || []).push({ tier: %d, text: `
'''
for t, lab in ((5, 'frequent words (Whitaker frequency A–B)'), (6, 'less frequent words (frequency C)'), (7, 'frequency D')):
    if not byt[t]:
        continue
    lines = byt[t]
    open(D + 'vocab-%d.js' % t, 'w', encoding='utf-8').write(HDR % (t, lab, t) + '\n'.join(l.replace('`', '') + '||||' for l in lines) + '\n`});\n')
    print('vocab-%d.js' % t, len(lines), file=sys.stderr)
