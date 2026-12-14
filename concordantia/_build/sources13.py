# Thirteenth batch, 2026-12-13: 1,000 writings harvested from IMSLP (Category:Writings) and the Internet Archive.
# Title, author, year and link come from the catalogue records (catalogue13.json). Topics are assigned
# from titles and catalogue subjects; none of these has been read for passages yet.
import json,os
C=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'catalogue13.json'),encoding='utf8'))
WORKS={w['id']:(w['a'],w['t'],w['y'],w.get('d') or str(w['y']),w['p'],w['ctx'],"",f"{w['a']} {w['t'][:60]}") for w in C['works']}
URLS={w['id']:w['u'] for w in C['works']}
NEW=C['new']
NOTE="Sorted here by its catalogue entry; no passages quoted yet."
ADD=[(n,w['id'],NOTE) for w in C['works'] for n in w['n']]
