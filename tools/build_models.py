#!/usr/bin/env python3
"""The polyphonic models of Cantare (gym/cantare/data/library.json, group "Polyphonic models"): gymels, fauxbourdon,
falsobordone, cadences, contrapuntal progressions, the 3-5 model and the dance grounds. Every model is written note
against note and checked here: no parallel fifths, octaves or unisons, and every sonority consonant against the lowest
voice (a fourth only between upper voices), except the dissonances a model is about (suspensions, marked `diss`).
The four-voice grounds are voiced by a small search: complete triads, smooth upper voices, no parallels.
Run it again after changing a model:  python3 tools/build_models.py"""
import json, os, itertools, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', 'gym', 'cantare')
LIB = os.path.join(ROOT, 'data', 'library.json')

DEG = {'c': 0, 'd': 1, 'e': 2, 'f': 3, 'g': 4, 'a': 5, 'b': 6}
SEMI = [0, 2, 4, 5, 7, 9, 11]
VAL = {'Mx': 16, 'L': 8, 'B': 4, 'S': 2, 'M': 1}


def tok(name, val='S', tie=False):
    """'f#4' -> Cantare token, e.g. '31#S'; a trailing '~' ties it to the note before"""
    letter, rest = name[0], name[1:]
    acc = ''
    if rest[0] in '#bn':
        acc, rest = rest[0], rest[1:]
    step = int(rest) * 7 + DEG[letter]
    return f'{step}{acc}{val}' + ('~' if tie else '')


def line(text, last='L'):
    """'c4 d4 e4' -> tokens; a value may follow a colon (d4:M), a tie a tilde (d4:M~); the last note is a longa"""
    out = []
    words = text.split()
    for i, w in enumerate(words):
        tie = w.endswith('~')
        w = w.rstrip('~')
        name, _, val = w.partition(':')
        if not val:
            val = last if i == len(words) - 1 else 'S'
        out.append(tok(name, val, tie))
    return ' '.join(out)


# ---------- checking ----------
def pitch(token, flat):
    import re
    m = re.match(r'^(\d+)([bn#])?(Mx|L|B|S|M)(~)?$', token)
    step, acc, val, tie = int(m.group(1)), m.group(2), m.group(3), m.group(4)
    deg, octv = step % 7, step // 7
    p = 12 * (octv + 1) + SEMI[deg]
    if acc == '#':
        p += 1
    elif acc == 'b' or (flat and deg == 6 and acc != 'n'):
        p -= 1
    return p, VAL[val], bool(tie)


def check(title, voices, flat, diss=False):
    """voices: token strings, top first. Returns a list of problems."""
    tl = []
    for v in voices:
        t, ev = 0, []
        for tk in v.split():
            p, d, tie = pitch(tk, flat)
            ev.append((t, t + d, p, tie))
            t += d
        tl.append(ev)
    ends = {ev[-1][1] for ev in tl}
    probs = []
    if len(ends) != 1:
        probs.append(f'voices of unequal length {sorted(ends)}')
    times = sorted({e[0] for ev in tl for e in ev})
    def at(ev, t):
        for e in ev:
            if e[0] <= t < e[1]:
                return e
    prev = None
    for t in times:
        now = [at(ev, t) for ev in tl]
        ps = [e[2] for e in now]
        low = min(ps)
        for i, p in enumerate(ps):
            iv = (p - low) % 12
            if p != low and iv not in (0, 3, 4, 7, 8, 9) and not diss:
                probs.append(f't={t}: {iv} semitones above the bass')
        for i, j in itertools.combinations(range(len(ps)), 2):
            if ps[i] < ps[j]:
                probs.append(f't={t}: voices {i + 1} and {j + 1} cross')
            iv = (ps[i] - ps[j]) % 12
            if not diss and iv == 6 and ps[j] == low:
                probs.append(f't={t}: tritone over the bass')
        if prev:
            for i, j in itertools.combinations(range(len(ps)), 2):
                a0, b0, a1, b1 = prev[i], prev[j], ps[i], ps[j]
                if a0 == a1 or b0 == b1:
                    continue
                if (a0 - b0) % 12 in (0, 7) and (a1 - b1) % 12 == (a0 - b0) % 12 and (a1 - a0) * (b1 - b0) > 0:
                    probs.append(f't={t}: parallel {"fifths" if (a1 - b1) % 12 == 7 else "octaves"} in voices {i + 1} and {j + 1}')
        prev = ps
    return probs


# ---------- the four-voice grounds: a search for a smooth, correct voicing ----------
NAMES = {0: 'c', 2: 'd', 4: 'e', 5: 'f', 7: 'g', 9: 'a', 11: 'b'}
def spell(p, sharps):
    pc, octv = p % 12, p // 12 - 1
    if pc in NAMES:
        return f'{NAMES[pc]}{octv}'
    if pc in sharps:
        return f'{NAMES[pc - 1]}#{octv}'
    return f'{NAMES[(pc + 1) % 12]}b{octv}'


def voice_ground(bass, chords, top=None):
    """bass: MIDI pitches; chords: (root pc, quality 'M'/'m'); returns S, A, T as MIDI lists."""
    def tones(root, q):
        return {root % 12, (root + (4 if q == 'M' else 3)) % 12, (root + 7) % 12}
    cands = []
    for k, (b, (root, q)) in enumerate(zip(bass, chords)):
        ts, opts = tones(root, q), []
        for s in range(60, 80):
            if s % 12 not in ts or (top and s != top[k]):
                continue
            for a in range(53, s):
                if a % 12 not in ts or s - a > 12:
                    continue
                for t in range(47, a):
                    if t % 12 not in ts or a - t > 12 or t <= b:
                        continue
                    pcs = {s % 12, a % 12, t % 12, b % 12}
                    third = (root + (4 if q == 'M' else 3)) % 12
                    if third not in pcs or root % 12 not in pcs:
                        continue
                    if [s % 12, a % 12, t % 12, b % 12].count(third) > 1:
                        continue
                    cost = (0 if (root + 7) % 12 in pcs else 3)
                    if k == len(bass) - 1 and s % 12 != root % 12:
                        cost += 6
                    opts.append(((s, a, t), cost))
        cands.append(opts)
    INF = float('inf')
    best = [{o: (c, None) for o, c in cands[0]}]
    for k in range(1, len(cands)):
        row = {}
        for o, c in cands[k]:
            bestc, arg = INF, None
            for po, (pc_, _) in best[k - 1].items():
                prevv, nowv = (*po, bass[k - 1]), (*o, bass[k])
                bad = False
                for i, j in itertools.combinations(range(4), 2):
                    a0, b0, a1, b1 = prevv[i], prevv[j], nowv[i], nowv[j]
                    if a0 != a1 and b0 != b1 and (a0 - b0) % 12 in (0, 7) and (a1 - b1) % 12 == (a0 - b0) % 12:
                        bad = True
                    if a0 != a1 and b0 != b1 and (a0 - b0) % 12 in (0, 7) and (a1 - b1) % 12 == (a0 - b0) % 12 and (a1 - a0) * (b1 - b0) < 0:
                        bad = True   # by contrary motion too
                # hidden octaves and fifths in the outer voices, unless the top moves by step
                s0, s1, b0, b1 = prevv[0], nowv[0], prevv[3], nowv[3]
                if (s1 - b1) % 12 in (0, 7) and (s1 - s0) * (b1 - b0) > 0 and abs(s1 - s0) > 2:
                    bad = True
                if bad:
                    continue
                move = sum(abs(x - y) for x, y in zip(po, o))
                leap = max(0, abs(o[0] - po[0]) - 4) * 2 + sum(max(0, abs(o[i] - po[i]) - 5) * 2 for i in (1, 2))
                cc = pc_ + c + move + leap
                if cc < bestc:
                    bestc, arg = cc, po
            if arg is not None:
                row[o] = (bestc, arg)
        best.append(row)
    o = min(best[-1], key=lambda x: best[-1][x][0])
    path = [o]
    for k in range(len(best) - 1, 0, -1):
        o = best[k][o][1]
        path.append(o)
    path.reverse()
    return [[p[i] for p in path] for i in range(3)]


def ground(title, desc, bass_names, chords, flat, sharps, top=None):
    def midi(n):
        return pitch(tok(n, 'S'), flat)[0]
    bass = [midi(n) for n in bass_names]
    S, A, T = voice_ground(bass, chords, [midi(n) for n in top] if top else None)
    to_names = lambda ps: ' '.join((lambda n: 'b' + n[2:] if flat and n.startswith('bb') else n)(spell(p, sharps)) for p in ps)
    return model(title, desc, [to_names(S), to_names(A), to_names(T), ' '.join(bass_names)], ['c1', 'c3', 'c4', 'bass'], flat)


def model(title, desc, voices, clefs, flat=False, diss=False, raw=False, names=None):
    toks = voices if raw else [line(v) for v in voices]
    probs = check(title, toks, flat, diss)
    if probs:
        print('!!', title, *probs[:8], sep='\n   ')
        sys.exit(1)
    poly = [{'c': c, 'n': t} for c, t in zip(clefs, toks)]
    if names:
        for p, n in zip(poly, names):
            p['nm'] = n
    return {'title': title, 'desc': desc, 't': 'C', 'b': flat, 'noficta': True, 'poly': poly}


HOW = ' Sing one voice and hear the others, or hide a voice and improvise it yourself.'
G = []   # (group, note, items)

G.append(('Sixth-gymel', 'Two voices in parallel sixths, opening and closing on the octave: the sixth widens to the octave at the cadence.', [
    model('Sixth-gymel on C', 'A constructed model: the lower voice moves by step from C; the upper opens on the octave, moves in sixths, and closes on the octave again.' + HOW,
          ['c5 b4 c5 d5 c5 b4 c5', 'c4 d4 e4 f4 e4 d4 c4'], ['c1', 'c3']),
    model('Sixth-gymel on D', 'The upper voice keeps a sixth above a line in the first mode, and makes the sixth major (C sharp) before the final octave, as the cadence asks.' + HOW,
          ['d5 c5 d5 e5 d5 c#5 d5', 'd4 e4 f4 g4 f4 e4 d4'], ['c1', 'c3']),
    model('Sixth-gymel below a chant on F', 'The chant in the upper voice, the gymel a sixth beneath it: open on the octave, sixths, and the major sixth E–G widening to the octave F–F.' + HOW,
          ['f4 g4 a4 g4 f4 e4 f4', 'f3 b3 c4 b3 a3 g3 f3'], ['c3', 'c4'], flat=True),
]))
G.append(('Third-gymel', 'Two voices in parallel thirds, opening and closing on the unison: the third closes to the unison at the cadence.', [
    model('Third-gymel on C', 'A constructed model: the lower voice opens on the unison with the upper, moves beneath it in parallel thirds, and closes on the unison again.' + HOW,
          ['c4 d4 e4 f4 g4 a4 g4 f4 e4 d4 c4', 'c4 b3 c4 d4 e4 f4 e4 d4 c4 b3 c4'], ['c2', 'c3']),
    model('Third-gymel on D', 'Thirds beneath a line in the first mode; the minor third C sharp–E closes to the unison D.' + HOW,
          ['d4 e4 f4 g4 f4 e4 d4', 'd4 c4 d4 e4 d4 c#4 d4'], ['c2', 'c3']),
    model('Third-gymel on G', 'Thirds beneath a line in the eighth mode; F sharp, the third under A, leads to the closing unison G.' + HOW,
          ['g4 a4 b4 c5 b4 a4 g4', 'g4 f4 g4 a4 g4 f#4 g4'], ['c1', 'c2']),
]))
G.append(('Tenth-gymel', 'Two voices in parallel tenths, the outer voices of countless later pieces; the cadence turns a sixth into the octave.', [
    model('Tenth-gymel on C', 'The lower voice climbs from C to A and returns; the upper keeps a tenth above it, and at the end a sixth (B over D) opens to the double octave.' + HOW,
          ['e4 f4 g4 a4 b4 c5 b4 a4 g4 b4 c5', 'c3 d3 e3 f3 g3 a3 g3 f3 e3 d3 c3'], ['c1', 'bass']),
]))
G.append(('Fauxbourdon', 'Three voices: the chant on top, a voice a fourth below it and one a sixth below, so that the music moves in chains of sixth chords and opens to the octave and fifth at the ends of phrases.', [
    model('Fauxbourdon on D', 'The upper voice sings a line in the first mode; the lowest keeps a sixth below it and the middle a fourth below, both meeting the octave and fifth at the beginning and end. The cadence has two leading notes, C sharp and G sharp, as in the fifteenth century.' + HOW,
          ['d5 c5 b4 a4 g4 a4 b4 c#5 d5', 'a4 g4 f#4 e4 d4 e4 f#4 g#4 a4', 'd4 e4 d4 c4 b3 c4 d4 e4 d4'], ['c1', 'c2', 'c4']),
    model('Fauxbourdon on F', 'A line on F with B flat: a sixth below and a fourth below it throughout, the octave and fifth at the ends; the cadence leads up from E and from B natural.' + HOW,
          ['f4 g4 a4 b4 a4 g4 f4 e4 f4', 'c4 d4 e4 f4 e4 d4 c4 bn3 c4', 'f3 b3 c4 d4 c4 b3 a3 g3 f3'], ['c2', 'c3', 'c4'], flat=True),
]))
G.append(('Falsobordone', 'Four voices in full chords, as the psalms were sung: a long reciting chord, then a cadence, at the middle and at the end of the verse.', [
    model('Falsobordone on G', 'A reciting chord on C, a half close on C through G, the reciting chord again, and the final cadence D–G. Sing the words of a psalm verse on the long chords.' + HOW,
          ['c5:B b4 c5 c5:B a4 b4', 'g4:B g4 g4 g4:B f#4 g4', 'e4:B d4 e4 e4:B d4 d4', 'c3:B g2 c3 c3:B d3 g2'], ['c1', 'c3', 'c4', 'bass']),
]))
G.append(('Cadences', 'The closes of two, three and four voices: the cantizans rises by step to the final, the tenorizans falls by step to it, the bass leaps by a fourth or fifth.', [
    model('Clausula vera: sixth to octave', 'The two-voice cadence: the major sixth C sharp–E widens by contrary step to the octave D.' + HOW,
          ['a4 b4 c#5 d5', 'd4 g4 e4 d4'], ['c1', 'c3']),
    model('Clausula vera: third to unison', 'The same cadence with the voices closer: the minor third C sharp–E closes to the unison D.' + HOW,
          ['a4 g4 e4 d4', 'f4 e4 c#4 d4'], ['c2', 'c3']),
    model('Cadence in three voices', 'Cantizans, tenorizans and bass: the upper voices make the sixth–octave cadence, the bass leaps from A to D under it.' + HOW,
          ['a4 b4 c#5 d5', 'f4 g4 e4 d4', 'd3 g3 a3 d3'], ['c1', 'c3', 'bass']),
    model('Cadence in four voices', 'Cantizans in the top voice, altizans, tenorizans and the bass leaping a fourth: the final chord with the major third F sharp.' + HOW,
          ['a4 b4 c#5 d5', 'f4 g4 e4 f#4', 'd4 d4 a3 a3', 'd3 g2 a2 d3'], ['c1', 'c3', 'c4', 'bass']),
    model('Phrygian cadence', 'The cadence on E: the bass falls by a half step, F to E, while the top rises by a whole step, D to E; G sharp in the alto makes the last chord major.' + HOW,
          ['c5 d5 e5', 'a4 a4 g#4', 'c4 a3 b3', 'a3 f3 e3'], ['c1', 'c3', 'c4', 'bass']),
]))
G.append(('Progressions', 'Patterns that repeat step by step: chains of sixth chords, the 5–6 sequence, and chains of suspensions, the material of every improvised counterpoint.', [
    model('Chain of sixth chords', 'Three voices over a bass falling by step from C: the top a sixth and the middle a third above it, then the closing octave.' + HOW,
          ['a4 g4 f4 e4 d4 c4 b3 c4', 'e4 d4 c4 b3 a3 g3 f3 e3', 'c4 b3 a3 g3 f3 e3 d3 c3'], ['c2', 'c3', 'c4']),
    model('Ascending 5–6 sequence', 'The bass climbs by step in breves; over each note the tenor moves from the fifth to the sixth, and the top keeps a tenth above the bass. The sixth breaks what would be parallel fifths.' + HOW,
          [line('e4:B f4:B g4:B a4:B b4:B c5'), line('g3 a3 a3 b3 b3 c4 c4 d4 d4:B c4'), line('c3:B d3:B e3:B f3:B g3:B c3')],
          ['c1', 'c4', 'bass'], raw=True, diss=True),
    model('Chain of 7–6 suspensions', 'The lower voice falls by step; the upper is held over each new note (a seventh) and falls to the sixth, until the octave at the end.' + HOW,
          [line('a4 a4:M~ g4:M g4:M~ f4:M f4:M~ e4:M e4:M~ d4:M d4:M~ c4:M c4:M~ b3:M c4'), line('c4 b3 a3 g3 f3 e3 d3 c3')],
          ['c2', 'c4'], raw=True, diss=True),
    model('Chain of 2–3 suspensions', 'The upper voice falls by step; the lower is held under each new note (a second) and falls to the third, until the closing unison.' + HOW,
          [line('c5 b4 a4 g4 f4 e4 d4 c4'), line('a4 a4:M~ g4:M g4:M~ f4:M f4:M~ e4:M e4:M~ d4:M d4:M~ c4:M c4:M~ b3:M c4')],
          ['c1', 'c2'], raw=True, diss=True),
]))
# the 3-5 model keeps its Folia (written by hand, below)
G.append(('Grounds', 'The basses of the dances and arie of the sixteenth and seventeenth centuries, repeated over and over while the upper voices improvise: four voices in full chords, one chord to each note of the bass.', [
    ground('Passamezzo antico', 'The bass i–VII–i–V–III–VII–i–V–i, here on G with B flat: G F G D B♭ F G D G. Repeat it and make a new upper voice each time.' + HOW,
           'g2 f2 g2 d3 b2 f2 g2 d3 g2'.split(), [(7, 'm'), (5, 'M'), (7, 'm'), (2, 'M'), (10, 'M'), (5, 'M'), (7, 'm'), (2, 'M'), (7, 'm')], True, {6}),
    ground('Passamezzo moderno', 'The bass I–IV–I–V–I–IV–I–V–I on G: G C G D G C G D G.' + HOW,
           'g2 c3 g2 d3 g2 c3 g2 d3 g2'.split(), [(7, 'M'), (0, 'M'), (7, 'M'), (2, 'M'), (7, 'M'), (0, 'M'), (7, 'M'), (2, 'M'), (7, 'M')], False, {6},
           top='b4 c5 b4 a4 b4 c5 b4 a4 g4'.split()),
    ground('Romanesca', 'The passamezzo antico beginning on III instead of i: B♭ F G D B♭ F G D G. Its tune falls from the top, as in Guárdame las vacas and Greensleeves.' + HOW,
           'b2 f2 g2 d3 b2 f2 g2 d3 g2'.split(), [(10, 'M'), (5, 'M'), (7, 'm'), (2, 'M'), (10, 'M'), (5, 'M'), (7, 'm'), (2, 'M'), (7, 'm')], True, {6}),
    ground('Bergamasca', 'The shortest ground: I–IV–V–I on G, G C D G, over and over.' + HOW,
           'g2 c3 d3 g2 c3 d3 g2'.split(), [(7, 'M'), (0, 'M'), (2, 'M'), (7, 'M'), (0, 'M'), (2, 'M'), (7, 'M')], False, {6},
           top='b4 c5 a4 b4 c5 a4 g4'.split()),
    ground('Descending tetrachord', 'The bass falls by step from A to E, the lament of the seventeenth century and the ground of many passacaglias, and returns to A: A minor, E minor over G, D minor over F, E major, A minor.' + HOW,
           'a2 g2 f2 e2 a2'.split(), [(9, 'm'), (4, 'm'), (2, 'm'), (4, 'M'), (9, 'm')], False, {8},
           top='c5 b4 a4 g#4 a4'.split()),
]))


def main():
    L = json.load(open(LIB, encoding='utf-8'))
    poly = [g for g in L if g['group'] == 'Polyphonic models'][0]
    old = {s['group']: s for s in poly['subs']}
    keep_ids = {it['title']: it.get('id') for s in poly['subs'] for it in s.get('items', [])}
    subs = []
    for name, note, items in G:
        for it in items:
            if keep_ids.get(it['title']):
                it['id'] = keep_ids[it['title']]
        subs.append({'group': name, 'note': note, 'items': items})
        if name == 'Progressions':
            subs.append(old['3-5 Model'])
    poly['subs'] = subs
    poly['note'] = 'Models to sing and improvise over: gymels, fauxbourdon, falsobordone, cadences, sequences, the 3-5 model and the dance grounds; then the canons and the repertory itself.'
    raw = open(LIB, encoding='utf-8').read()
    open(LIB, 'w', encoding='utf-8').write(json.dumps(L, ensure_ascii=False, separators=(',', ':')) + ('\n' if raw.endswith('\n') else ''))
    print(sum(len(s['items']) for s in subs), 'models in', len(subs), 'groups')


if __name__ == '__main__':
    main()
