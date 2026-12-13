#!/usr/bin/env python3
"""The index behind the library search of Cantare: every piece that is fetched only on demand, with its number of
voices. Run it again after adding pieces under gym/cantare/jrp or gym/cantare/chant."""
import json, os, glob

ROOT = os.path.join(os.path.dirname(__file__), '..', 'gym', 'cantare')
load = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
voices = lambda it: len(it['poly']) if it.get('poly') else 1 + (len(it['st']) if it.get('st') and it.get('v') else 0)

groups, items, seen = [], [], set()
def group(trail):
    if trail not in groups:
        groups.append(trail)
    return groups.index(trail)

def walk(node, file, trail, count):
    for it in node.get('items', []):
        k = count[0]; count[0] += 1
        jrp = it.get('jrp')
        if not jrp and 'josquin.stanford.edu, ' in it.get('desc', ''):
            jrp = it['desc'].split('josquin.stanford.edu, ')[1].split(')')[0]
        if jrp and it.get('poly'):
            # a piece given here in full (checked against the edition) stands in for the plain conversion
            seen.add(jrp)
            items.append([it['title'], voices(it), group(trail), file, k])
        elif jrp and os.path.exists(os.path.join(ROOT, 'jrp', 'p', jrp + '.json')):
            if jrp in seen:
                continue
            seen.add(jrp)
            items.append([it['title'], voices(load(f'jrp/p/{jrp}.json')), group(trail), jrp])
        else:
            items.append([it['title'], voices(it), group(trail), file, k])
    for s in node.get('subs', []):
        walk(s, file, trail + [s['group']], count)

PM = 'Polyphonic models'
for g in load('chant/index.json')['subs']:
    walk(load(g['lazy']), g['lazy'], ['Cantus planus', g['group']], [0])
for c in load('jrp/index.json'):
    walk(load(f"jrp/c/{c['code']}.json"), f"c/{c['code']}.json", [PM, c['group']], [0])
walk(load('jrp/c/Med.json'), 'c/Med.json', [PM, 'Ars antiqua and Ars nova'], [0])
walk(load('jrp/canons.json'), 'canons.json', [PM, 'Canons'], [0])
# pieces of the collection that no composer's list names
listed = {i[3] for i in items if len(i) == 4} | seen
for pid, title, comp in load('jrp/search.json'):
    if pid not in listed:
        items.append([title, voices(load(f'jrp/p/{pid}.json')), group([PM, comp]), pid])

with open(os.path.join(ROOT, 'data', 'search-all.json'), 'w', encoding='utf-8') as f:
    json.dump({'groups': groups, 'items': items}, f, ensure_ascii=False, separators=(',', ':'))
print(len(items), 'pieces,', len(groups), 'groups')
