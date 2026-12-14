"""More Orlande de Lassus for the Cantare library (December 2026), added to his entry among the Polyphonic models.
  - Novae aliquot et ante hac non ita usitatae ad duas voces cantiones (Munich: Adam Berg, 1577; here after the 1590
    print): the twelve texted bicinia, edited by Mirko Sattig (Humdrum; github.com/MirkoSattig/lassus-bicinia),
    part of Wolfgang Drescher's Lassus projects at the Musikhochschule Freiburg
Writes p/LB_<nn>.json, puts the set first in c/Las.json, and updates index.json and search.json.
Idempotent: what an earlier run added (prefix LB_, flag 'lassus3') is taken out first.
Usage: python3 build_lassus.py <app>/jrp   (sources under /home/claude/src)"""
import glob, json, os, re, sys, html
sys.path.insert(0, os.path.dirname(__file__))
from kern2cantare import build as kbuild
from cantare_emit import pick_clef

OUT = sys.argv[1]
SRC_BIC = '/home/claude/src/lassus-bicinia/kern'
PREFIX, FLAG, CODE = 'LB_', 'lassus3', 'Las'
BIC_SET = 'Bicinia: Novae aliquot … ad duas voces cantiones (1577)'


def u(x): return html.unescape(x or '').strip()
def hdr(txt): return dict(re.findall(r'^!!!([^:\s]+):[ \t]*(.*)$', txt, re.M))


def reclef(poly):
    for v in poly:
        steps = [int(m.group(1)) for m in re.finditer(r'(?:^|\s)(\d+)', v['n'])]
        if steps: v['c'] = pick_clef(steps)
        if v.get('lyr'): v['lyr'] = re.sub(r'\s+', ' ', html.unescape(v['lyr'])).strip()
        if v.get('nm'): v['nm'] = v['nm'].strip().strip('"').strip()
    return poly


pieces, fails = {}, []
for f in sorted(glob.glob(f'{SRC_BIC}/*.krn')):
    txt = open(f, encoding='utf-8', errors='replace').read()
    h = hdr(txt)
    try:
        meta, item = kbuild(f)
    except Exception as e:
        fails.append((f, repr(e)[:120])); continue
    poly = reclef(item['poly'])
    num = int(u(h.get('ONM')) or re.match(r'\d+', os.path.basename(f)).group(0))
    la = u(h.get('OTL@@LA')) or u(h.get('OTL'))
    pid = f'{PREFIX}{num:02d}'
    names = [v.get('nm') for v in poly]
    title = f'{la} (Lassus, Bicinia 1577)'
    desc = (f'Orlande de Lassus, {la}: no. {num} of the Novae aliquot et ante hac non ita usitatae ad duas voces cantiones '
            '(Munich: Adam Berg, 1577), the twelve texted two-voice motets that open the set; this edition follows the print of 1590. '
            f'2 voices ({", ".join(n for n in names if n)}), each on its own staff. '
            'Note values as in the edition (whole note = semibreve), at the original pitch; editorial accidentals small above the staff.')
    cr = ('Edited by Mirko Sattig (github.com/MirkoSattig/lassus-bicinia; Wolfgang Drescher’s Lassus projects, Freiburg), '
          'after the print in the Bayerische Staatsbibliothek, Munich.')
    piece = {'title': title, 'desc': desc, 'cr': cr, 't': item['t'], 'b': item['b'], 'jrp': pid, 'poly': poly}
    if item.get('cut'): piece['cut'] = True
    if item.get('ms'): piece['ms'] = item['ms']
    piece['c'] = poly[0]['c']
    pieces[pid] = piece

os.makedirs(f'{OUT}/p', exist_ok=True)
for old in glob.glob(f'{OUT}/p/{PREFIX}*.json'):
    if os.path.basename(old)[:-5] not in pieces: os.remove(old)
for pid, p in pieces.items():
    with open(f'{OUT}/p/{pid}.json', 'w', encoding='utf-8') as fh:
        json.dump(p, fh, ensure_ascii=False, separators=(',', ':'))


def stub(pid):
    p = pieces[pid]
    s = {k: p[k] for k in ('title', 'desc', 't', 'b', 'c', 'cut') if k in p}
    s['n'] = ' '.join(p['poly'][0]['n'].split()[:30]); s['jrp'] = pid
    return s


ids = sorted(pieces)
path = f'{OUT}/c/{CODE}.json'
cj = json.load(open(path, encoding='utf-8'))
old_n = sum(1 for s in cj['subs'] if s.get(FLAG) for _ in s.get('items', []))
cj['subs'] = [s for s in cj['subs'] if not s.get(FLAG)]
cj['subs'].insert(0, {'group': BIC_SET, 'note': f'{len(ids)} two-voice motets, in the order of the print.',
                      'items': [stub(i) for i in ids], FLAG: True})
with open(path, 'w', encoding='utf-8') as fh:
    json.dump(cj, fh, ensure_ascii=False, separators=(',', ':'))

index = json.load(open(f'{OUT}/index.json', encoding='utf-8'))
for c in index:
    if c['code'] == CODE:
        c['count'] += len(ids) - old_n
        c['note'] = f"{c['count']} pieces."
with open(f'{OUT}/index.json', 'w', encoding='utf-8') as fh:
    json.dump(index, fh, ensure_ascii=False, separators=(',', ':'))

search = [x for x in json.load(open(f'{OUT}/search.json', encoding='utf-8')) if not x[0].startswith(PREFIX)]
search += [[i, pieces[i]['title'], 'Orlande de Lassus'] for i in ids]
with open(f'{OUT}/search.json', 'w', encoding='utf-8') as fh:
    json.dump(search, fh, ensure_ascii=False, separators=(',', ':'))
print('added', len(pieces), 'fails', fails)
