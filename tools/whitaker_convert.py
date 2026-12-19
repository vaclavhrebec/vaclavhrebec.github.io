#!/usr/bin/env python3
"""Convert William Whitaker's DICTLINE.GEN (WORDS, free for any use with credit) into Fontes vocabulary lines.

For every entry the lemma and principal parts are generated from Whitaker's own stems and INFLECTS.LAT,
the class is derived from them, and the forms Whitaker would generate (all rows of INFLECTS, any age/frequency)
are written to a JSON file so that tools/check_whitaker.js can compare them with the Fontes engine.
"""
import json, os, re, sys, collections

W = '/home/claude/mk270/whitakers-words/'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/wh'

# ---------------- inflections ----------------
INF = {'N': [], 'ADJ': [], 'V': []}
for ln in open(W + 'INFLECTS.LAT', encoding='latin-1'):
    ln = ln.split('--')[0].rstrip()
    if not ln.strip():
        continue
    t = ln.split()
    pos = t[0]
    try:
        if pos == 'N' and len(t) >= 10:
            d, v, case, num, g = t[1], t[2], t[3], t[4], t[5]
            key, ln_ = int(t[6]), int(t[7])
            end = t[8] if ln_ > 0 else ''
            age, fr = t[-2], t[-1]
            INF['N'].append(dict(d=d, v=v, case=case, num=num, g=g, key=key, end=end, age=age, fr=fr))
        elif pos == 'ADJ' and len(t) >= 11:
            d, v, case, num, g, deg = t[1], t[2], t[3], t[4], t[5], t[6]
            key, ln_ = int(t[7]), int(t[8])
            end = t[9] if ln_ > 0 else ''
            age, fr = t[-2], t[-1]
            INF['ADJ'].append(dict(d=d, v=v, case=case, num=num, g=g, deg=deg, key=key, end=end, age=age, fr=fr))
        elif pos == 'V' and len(t) >= 13:
            d, v, tense, voice, mood, p, num = t[1], t[2], t[3], t[4], t[5], t[6], t[7]
            key, ln_ = int(t[8]), int(t[9])
            end = t[10] if ln_ > 0 else ''
            age, fr = t[-2], t[-1]
            INF['V'].append(dict(d=d, v=v, tense=tense, voice=voice, mood=mood, p=p, num=num, key=key, end=end, age=age, fr=fr))
    except (ValueError, IndexError):
        pass

def rows_n(d, v):
    return [r for r in INF['N'] if r['d'] == d and r['v'] in (v, '0')]

def rows_adj(d, v):
    return [r for r in INF['ADJ'] if r['d'] == d and r['v'] in (v, '0')]

def rows_v(d, v):
    return [r for r in INF['V'] if r['d'] in (d, '0') and r['v'] in (v, '0')]

# ---------------- dictionary ----------------
AGES = 'XABCDEFGH'
FRQ = 'ABCDEFINM'

entries = []
for ln in open(W + 'DICTLINE.GEN', encoding='latin-1'):
    ln = ln.rstrip('\n')
    stems = [ln[i * 19:(i + 1) * 19].strip().replace('j', 'i') for i in range(4)]
    rest = ln[76:]
    pos = rest[:7].strip()
    codes = rest[7:24].split()
    fl = rest[24:33].split()
    if len(fl) != 5:
        continue
    gloss = rest[34:].strip()
    entries.append(dict(stems=stems, pos=pos, codes=codes, age=fl[0], area=fl[1], geo=fl[2], freq=fl[3], src=fl[4], gloss=gloss))

# ---------------- glosses ----------------
BAD = re.compile(r'\b(variant|alternat|abb\.|abbr|misspell|erroneous|archaic form|late form|early form|medieval form|spelling|=>|see )', re.I)

def clean_gloss(s):
    s = re.sub(r'\[[^\]]*\]', '', s)
    s = re.sub(r'\([^)]*\)', '', s)
    s = s.replace('|', ' ').replace('?', '')
    segs = [x.strip(' ,') for x in s.split(';')]
    segs = [x for x in segs if x and not re.search(r'L\+S|W\+A|\bAndrews\b|\bNew Lat\b|\bCal\b', x)]
    out = []
    n = 0
    for sg in segs:
        sg = re.sub(r'\s+', ' ', sg).replace('/', ', ').replace(' ,', ',')
        if n + len(sg) > 52 and out:
            break
        out.append(sg)
        n += len(sg) + 2
        if len(out) == 3:
            break
    r = '; '.join(out)
    r = r.replace('|', '').replace('(', '').replace(')', '')
    return r.strip()

def good_gloss(raw):
    if not raw or BAD.search(raw):
        return None
    if raw[0].isupper() and not raw.startswith('I ') and not raw[:2] in ('A ',):
        return None
    g = clean_gloss(raw)
    if len(g) < 2:
        return None
    return g

# ---------------- generators ----------------
def pick(rows, **kw):
    for r in rows:
        if all(r.get(k) == v for k, v in kw.items()):
            return r
    return None

def stem_of(e, key):
    s = e['stems'][key - 1]
    if s in ('', 'zzz'):
        return None
    return s

def gender_ok(rg, g):
    return rg == 'X' or rg == g or (rg == 'C' and g in ('M', 'F'))

def noun_form(e, d, v, g, case, num, rows=None, any_age=False):
    rows = rows or rows_n(d, v)
    for exact in (True, False):
        for r in rows:
            if r['case'] == case and r['num'] == num and (r['g'] == g if exact else gender_ok(r['g'], g)):
                st = stem_of(e, r['key'])
                if st is not None:
                    return st + r['end']
    return None

def all_noun_forms(e, d, v, g):
    out = []
    for r in rows_n(d, v):
        if gender_ok(r['g'], g):
            st = stem_of(e, r['key'])
            if st is not None:
                out.append((st + r['end'], r['age'], r['fr']))
    return out

def adj_form(e, d, v, g, case, num):
    for exact in (True, False):
        for r in rows_adj(d, v):
            if r['case'] == case and r['num'] == num and r['deg'] == 'POS' and (r['g'] == g if exact else gender_ok(r['g'], g)):
                st = stem_of(e, r['key'])
                if st is not None:
                    return st + r['end']
    return None

def all_adj_forms(e, d, v):
    out = []
    for r in rows_adj(d, v):
        if r['deg'] == 'POS':
            st = stem_of(e, r['key'])
            if st is not None:
                out.append((st + r['end'], r['age'], r['fr']))
    return out

def verb_rows(d, v):
    return rows_v(d, v)

def vform(e, d, v, tense, voice, mood, p, num):
    for r in verb_rows(d, v):
        if r['tense'] == tense and r['voice'] == voice and r['mood'] == mood and r['p'] == p and r['num'] == num:
            st = stem_of(e, r['key'])
            if st is not None:
                return st + r['end']
    return None

def all_verb_forms(e, d, v, dep):
    out = []
    for r in verb_rows(d, v):
        if r['mood'] not in ('IND', 'SUB', 'IMP', 'INF'):
            continue
        if r['tense'] in ('PERF', 'PLUP', 'FUTP') and r['voice'] == 'PASSIVE':
            continue
        if dep and r['voice'] == 'ACTIVE':
            continue
        if not dep and False:
            continue
        st = stem_of(e, r['key'])
        if st is not None:
            out.append((st + r['end'], r['age'], r['fr'], r['voice'][0], r['mood'], r['tense']))
    return out

def syl(w):
    return len(re.findall(r'[aeiouy]+', re.sub(r'qu', 'q', w)))

# i-stem exceptions: parisyllabic -is/-es nouns that are NOT i-stems (gen. pl. -um)
NOT_I = {'canis', 'iuvenis', 'panis', 'vates', 'apis', 'sedes', 'senex', 'pater', 'mater', 'frater', 'volucris'}
I_MONO = {'mus', 'lis', 'nix', 'glis', 'vis', 'arx', 'faux', 'fraus'}

def is_istem(nom, gen_, d, v, g):
    if d != '3':
        return False
    if v in ('3', '4'):
        return True
    if v not in ('1', '2'):
        return False
    if nom in NOT_I or not gen_.endswith('is'):
        return False
    stem = gen_[:-2]
    if g == 'N':
        return nom.endswith(('e', 'al', 'ar'))
    if syl(nom) == 1:
        return nom in I_MONO or bool(re.search(r'[^aeiou]{2}$', stem))
    return nom.endswith(('is', 'es')) and syl(nom) == syl(gen_)

CONS_ADJ = {'vetus', 'pauper', 'dives', 'memor', 'inops', 'princeps', 'particeps', 'caelebs', 'superstes', 'compos', 'sospes', 'deses', 'hebes', 'teres', 'locuples', 'uber', 'degener', 'impos', 'immemor', 'iners_'}
GENDER = {'M': 'm', 'F': 'f', 'N': 'n'}
if os.environ.get('WH_ALL'):
    GENDER['C'] = 'm'

def lines_for(e, idx):
    """-> (line, expectation dict) or (None, reason)"""
    pos, c = e['pos'], e['codes']
    gl = good_gloss(e['gloss'])
    if gl is None and os.environ.get('WH_ALL'):
        gl = clean_gloss(e['gloss']) or e['gloss'][:50].strip()
        gl = gl.replace('=>', '→').strip(' ,;') or None
    if gl is None:
        return None, 'gloss'
    gloss5 = gl + '|||| '
    tags = ''
    if pos == 'N':
        if len(c) < 3:
            return None, 'codes'
        d, v, g = c[0], c[1], c[2]
        if g not in GENDER:
            return None, 'gender'
        if d == '9':
            lem = e['stems'][0]
            if not lem:
                return None, 'nolem'
            line = 'n0.%s|%s|%s' % (GENDER[g], lem, gl)
            return (line, dict(forms=[[lem, 'X', 'A']], lemma=lem)), None
        if d not in '12345' or (v in ('6', '7', '8', '9') and not (os.environ.get('WH_ALL') and d == '3' and v == '6')):
            return None, 'greekdecl'
        nom = noun_form(e, d, v, g, 'NOM', 'S')
        gen_ = noun_form(e, d, v, g, 'GEN', 'S')
        if not nom or not gen_:
            return None, 'nonom'
        if nom == gen_ and d != '3' and d != '4':
            return None, 'nomgen'
        if not re.fullmatch(r'[a-z]+', nom) or not re.fullmatch(r'[a-z]+', gen_):
            return None, 'chars'
        cls = 'n%s%s' % (d, GENDER[g])
        if is_istem(nom, gen_, d, v, g):
            cls += 'i'
        line = '%s|%s,%s|%s' % (cls, nom, gen_, gl)
        return (line, dict(forms=all_noun_forms(e, d, v, g), lemma=nom, gen=gen_)), None
    if pos == 'ADJ':
        if len(c) < 3:
            return None, 'codes'
        d, v, deg = c[0], c[1], c[2]
        irreg_comp = False
        if (d, v) == ('1', '1') or (d, v) == ('1', '2'):
            m = adj_form(e, d, v, 'M', 'NOM', 'S'); f = adj_form(e, d, v, 'F', 'NOM', 'S'); n = adj_form(e, d, v, 'N', 'NOM', 'S')
            if not (m and f and n):
                return None, 'adjforms'
            parts = [m, f, n]; cls = 'a12'
        elif d == '3' and v == '1':
            m = adj_form(e, d, v, 'M', 'NOM', 'S'); g_ = adj_form(e, d, v, 'M', 'GEN', 'S')
            if not (m and g_):
                return None, 'adjforms'
            parts = [m, g_]; cls = 'a3c' if m in CONS_ADJ else 'a3'
        elif d == '3' and v == '2':
            m = adj_form(e, d, v, 'M', 'NOM', 'S'); n = adj_form(e, d, v, 'N', 'NOM', 'S')
            if not (m and n):
                return None, 'adjforms'
            parts = [m, n]; cls = 'a3'
        elif d == '3' and v == '3':
            m = adj_form(e, d, v, 'M', 'NOM', 'S'); f = adj_form(e, d, v, 'F', 'NOM', 'S'); n = adj_form(e, d, v, 'N', 'NOM', 'S')
            if not (m and f and n):
                return None, 'adjforms'
            parts = [m, f, n]; cls = 'a3'
        else:
            return None, 'adjvar'
        if not all(re.fullmatch(r'[a-z]+', p) for p in parts):
            return None, 'chars'
        # regular comparison?  (engine derives comp/sup regularly)
        if deg == 'POS':
            cls += '.nc'
        else:
            s3, s4 = e['stems'][2], e['stems'][3]
            if not s3 or not s4 or s3 == 'zzz' or s4 == 'zzz':
                cls += '.nc'
            else:
                if cls == 'a12':
                    base = parts[1][:-1]
                elif (d, v) == ('3', '2'):
                    base = parts[0][:-2]
                else:
                    base = parts[1][:-2]
                reg3 = base + 'i'
                lem = parts[0]
                if lem.endswith('er'):
                    reg4 = lem + 'ri'
                elif lem in ('facilis', 'difficilis', 'similis', 'dissimilis', 'humilis', 'gracilis'):
                    reg4 = lem[:-2] + 'li'
                else:
                    reg4 = base + 'issi'
                if s3 != reg3 or s4 != reg4:
                    cls += '.nc'
        line = '%s|%s|%s' % (cls, ','.join(parts), gl)
        return (line, dict(forms=all_adj_forms(e, d, v), lemma=parts[0])), None
    if pos == 'ADV':
        lem = e['stems'][0]
        if not lem or not re.fullmatch(r'[a-z]+', lem):
            return None, 'chars'
        return ('adv|%s|%s' % (lem, gl), dict(forms=[[lem, 'X', 'A']], lemma=lem)), None
    if pos == 'CONJ' or pos == 'INTERJ':
        lem = e['stems'][0]
        if not lem or not re.fullmatch(r'[a-z]+', lem):
            return None, 'chars'
        return ('%s|%s|%s' % ('conj' if pos == 'CONJ' else 'int', lem, gl), dict(forms=[[lem, 'X', 'A']], lemma=lem)), None
    if pos == 'PREP':
        lem = e['stems'][0]
        if not lem or not re.fullmatch(r'[a-z]+', lem):
            return None, 'chars'
        cs = c[0] if c else 'ACC'
        cls = 'prep.abl' if cs == 'ABL' else 'prep.acc'
        return ('%s|%s|%s' % (cls, lem, gl), dict(forms=[[lem, 'X', 'A']], lemma=lem)), None
    if pos == 'V':
        if len(c) < 3:
            return None, 'codes'
        d, v, typ = c[0], c[1], c[2]
        if typ in ('IMPERS', 'PERFDEF', 'DEFECT', 'GEN', 'ABL', 'TRANSDAT', 'DAT', 'IMPERS') and not os.environ.get('WH_ALL'):
            if typ not in ('DAT',):
                return None, 'vtype'
        if (d, v) not in (('1', '1'), ('2', '1'), ('3', '1'), ('3', '4'), ('3', '3'), ('3', '2'), ('0', '0')) or d in ('5', '6', '7', '8', '9', '0'):
            return None, 'vconj'
        if (d, v) == ('3', '2'):
            return None, 'vconj'
        dep = typ in ('DEP', 'SEMIDEP')
        s1, s2, s3, s4 = [stem_of(e, k) for k in (1, 2, 3, 4)]
        if not s1 or not s2:
            return None, 'stems'
        if dep:
            first = vform(e, d, v, 'PRES', 'PASSIVE', 'IND', '1', 'S')
            inf = vform(e, d, v, 'PRES', 'PASSIVE', 'INF', '0', 'X')
            if not first or not inf:
                return None, 'depforms'
            ps = s4
            if not ps:
                return None, 'depptc'
            ptc = ps + 'us'
            if not re.fullmatch(r'[a-z]+', first) or not re.fullmatch(r'[a-z]+', inf) or not re.fullmatch(r'[a-z]+', ptc):
                return None, 'chars'
            if inf.endswith('ari') and first.endswith('or'):
                conj = '1'
            elif inf.endswith('eri'):
                conj = '2'
            elif inf.endswith('iri'):
                conj = '4'
            elif inf.endswith('i') and first.endswith('ior'):
                conj = '3i'
            elif inf.endswith('i'):
                conj = '3'
            else:
                return None, 'depconj'
            cls = ('d' if typ == 'DEP' else 's') + conj.replace('3i', '3')
            if conj == '3i':
                cls = ('d' if typ == 'DEP' else 's') + '3i'
            line = '%s|%s,%s,%s|%s' % (cls, first, inf, ptc, gl)
            return (line, dict(forms=all_verb_forms(e, d, v, True), lemma=first)), None
        first = vform(e, d, v, 'PRES', 'ACTIVE', 'IND', '1', 'S')
        inf = vform(e, d, v, 'PRES', 'ACTIVE', 'INF', '0', 'X')
        if not first or not inf:
            return None, 'vforms'
        perf = (s3 + 'i') if s3 else '-'
        sup = (s4 + 'um') if s4 else '-'
        for x in (first, inf, perf, sup):
            if x != '-' and not re.fullmatch(r'[a-z]+', x):
                return None, 'chars'
        if inf.endswith('are') and first.endswith('o'):
            cls = 'v1'
        elif inf.endswith('ere') and first.endswith('eo'):
            cls = 'v2'
        elif inf.endswith('ire') and first.endswith('io'):
            cls = 'v4'
        elif inf.endswith('ere') and first.endswith('io'):
            cls = 'v3i'
        elif inf.endswith('ere') and first.endswith('o'):
            cls = 'v3'
        else:
            return None, 'vclass'
        if typ in ('INTRANS', 'DAT'):
            cls += '.i'
        line = '%s|%s,%s,%s,%s|%s' % (cls, first, inf, perf, sup, gl)
        return (line, dict(forms=all_verb_forms(e, d, v, False), lemma=first)), None
    return None, 'pos'

def main():
    sel = []
    reasons = collections.Counter()
    for i, e in enumerate(entries):
        if (e['freq'] not in 'ABCD' and not os.environ.get('WH_ALL')) or e['pos'] not in ('N', 'ADJ', 'V', 'ADV', 'CONJ', 'INTERJ', 'PREP'):
            continue
        # skip rare areas / sources
        if e['src'] in ('Q', 'Z', 'V') and e['freq'] not in 'AB' and not os.environ.get('WH_ALL'):
            continue
        r, why = lines_for(e, i)
        if r is None:
            reasons[why] += 1
            continue
        line, exp = r
        exp['age'] = e['age']; exp['src'] = e['src']; exp['area'] = e['area']; exp['gl'] = e['gloss'][:60]
        sel.append((e['freq'], i, line, exp, e))
    print('candidates', len(sel), dict(reasons), file=sys.stderr)
    json.dump([dict(freq=f, line=l, exp=x) for f, i, l, x, e in sel], open(OUT + '.json', 'w'))

main()
