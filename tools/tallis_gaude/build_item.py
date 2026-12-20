import json, sys, re
from fractions import Fraction as Fr
sys.path.insert(0, '/home/claude/vaclavhrebec.github.io/tools')
from cantare_emit import emit

E = json.load(open('/home/claude/tal/events.json'))
NAMES = {'SP1': 'Cantus 1', 'SP2': 'Cantus 2', 'Sup1': 'Altus 1', 'Sup2': 'Altus 2', 'Disc': 'Tenor 1', 'CT': 'Tenor 2',
         'Ten': 'Tenor 3', 'B1': 'Bassus 1', 'B2': 'Bassus 2'}
ORDER = ['SP1', 'SP2', 'Sup1', 'Sup2', 'Disc', 'CT', 'Ten', 'B1', 'B2']
vs = []
for v in ORDER:
    ev = []
    for e in E['final'][v]:
        x = dict(e); x['u'] = Fr(e['u'])
        if not x['r']:
            x['txt'] = e.get('txt')
            if not x['txt']: x.pop('txt')
        ev.append(x)
    vs.append({'name': NAMES[v], 'ev': ev})
poly = emit(vs, True, True, cap=8)
SIGN = {6: 'O', 4: 'C|'}
ms_sign = [[t, SIGN[b]] for t, b, p in E['grid']]
for pv in poly: pv['ms'] = ms_sign
PID = 'TA_gaude_gloriosa'
desc = ('Thomas Tallis, Gaude gloriosa Dei Mater, votive antiphon to the Virgin Mary for six voices (Sexta pars, Superius, '
        'Discantus, Contratenor, Tenor, Bassus); in the solo verses the Sexta pars, the Superius and the Bassus divide, so the '
        'piece is laid out on nine staves: Cantus 1 and 2 (Sexta pars I and II), Altus 1 and 2 (Superius I and II), Tenor 1 '
        '(Discantus), Tenor 2 (Contratenor), Tenor 3 (Tenor), Bassus 1 and 2 (Bassus I and II). Tempus perfectum (the edition’s '
        '3/1) up to bar 127, then tempus imperfectum diminutum (the edition’s ¢), with the edition’s two single bars in 3/1 '
        '(bars 228 and 394). Note values as in the edition (whole note = semibreve), at the pitch of the edition; tied notes '
        'are joined into one value; editorial accidentals small above the staff. Text of the Christ Church manuscript '
        '(prece, juvamine).')
item = {'title': 'Gaude gloriosa Dei Mater (Tallis)', 'desc': desc,
        'cr': 'From the edition by Charles H. Giffen for the Choral Public Domain Library (cpdl.org), 2006, revised 2012: '
              'free to copy, distribute, perform and record.',
        't': 'O', 'b': True, 'jrp': PID, 'abs': True, 'ms': E['grid'], 'poly': poly, 'c': poly[0]['c']}
json.dump(item, open(f'/home/claude/tal/{PID}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
for pv in poly:
    n = pv['n'].split(); l = pv.get('lyr', '').split()
    print(pv['nm'], pv['c'], len(n), 'notes', len(l), 'lyr tokens', len([x for x in l if x != '.']), 'syllables')
print(poly[2]['n'][:300]); print(poly[2]['lyr'][:300])
