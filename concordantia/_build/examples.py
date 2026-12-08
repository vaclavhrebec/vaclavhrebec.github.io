# Music examples for Concordantia, engraved with Bravura glyph outlines -> ../examples.js
# usage: python3 examples.py path/to/Bravura.otf   (needs fontTools)
import sys, json, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

font = TTFont(sys.argv[1]); cmap = font.getBestCmap(); gs = font.getGlyphSet()
SP = 10.0; K = SP / 250.0          # staff space in SVG units; 1000 font units = 4 spaces
used = {}
def glyph(cp):
    if cp not in used:
        pen = SVGPathPen(gs); g = gs[cmap[cp]]; g.draw(pen)
        used[cp] = (pen.getCommands(), g.width)
    return used[cp]
def put(out, cp, x, y):
    d, w = glyph(cp)
    out.append(f'<path transform="translate({x:.2f} {y:.2f}) scale({K} {-K})" d="{d}"/>')
    return w * K
def line(out, x1, y1, x2, y2, w):
    out.append(f'<path d="M{x1:.2f} {y1:.2f}L{x2:.2f} {y2:.2f}" stroke="currentColor" stroke-width="{w}" fill="none"/>')

TOP = 40.0; BOT = TOP + 4 * SP
def Y(step): return BOT - step * SP / 2
def dia(p): return int(p[-1]) * 7 + "CDEFGAB".index(p[0])

def staff(groups, kind):
    """groups: list of dicts n=[pitches], final=(pitch,'breve'|'semibreve'), rest=bool, syl=[...]"""
    mens = kind in ("c1", "c2")
    base = dia({"c1": "C4", "c2": "A3", "g": "E4"}[kind])
    o = []; x = 6.0
    if mens:
        cy = Y({"c1": 0, "c2": 2}[kind]); x += put(o, 0xE905, x, cy) + 12
    else:
        x += put(o, 0xE050, x, Y(2)) + 10
    for gi, g in enumerate(groups):
        if g.get("rest"):
            x += put(o, 0xE9F6 if mens else 0xE4E6, x, Y(4)) + 9
        steps = [dia(p.replace("#", "")) - base for p in g["n"]]
        xs = []
        for p, s in zip(g["n"], steps):
            if "#" in p: x += put(o, 0xE262, x, Y(s)) + 2
            xs.append((x, s))
            for l in range(-2, s - 1, -2): line(o, x - 3, Y(l), x + 13, Y(l), 1.1)
            x += 21 if mens else 20
        if mens:
            for nx, s in xs:
                w = put(o, 0xE938, nx, Y(s)); cx = nx + w / 2
                up = s <= 4
                sx, sy = cx, Y(s) + (-4 if up else 4)
                ey = sy + (-26 if up else 26)
                line(o, sx, sy, sx, ey, 1.1)
                # fusa: one looped flag at the end of the stem, as in the print
                d = 1 if up else -1
                o.append(f'<path d="M{sx:.2f} {ey:.2f}c{7*d} {1*d} {9*d} {8*d} {d} {13*d}" stroke="currentColor" stroke-width="1.5" fill="none"/>')
        else:
            # beam in fours (or all together when there are three)
            size = 4 if len(xs) > 3 else len(xs)
            for i in range(0, len(xs), size):
                part = xs[i:i + size]
                up = sum(s for _, s in part) / len(part) < 4
                hw = glyph(0xE0A4)[1] * K
                stx = [nx + (hw - 0.6 if up else 0.6) for nx, _ in part]
                if up: by = min(Y(s) for _, s in part) - 31
                else:  by = max(Y(s) for _, s in part) + 31
                for (nx, s), sx in zip(part, stx):
                    put(o, 0xE0A4, nx, Y(s)); line(o, sx, Y(s), sx, by, 1.2)
                h = 5 if up else -5
                o.append(f'<path d="M{stx[0]-.6:.2f} {by:.2f}H{stx[-1]+.6:.2f}v{h}H{stx[0]-.6:.2f}z"/>')
        for (nx, s), syl in zip(xs, g.get("syl", [])):
            o.append(f'<text x="{nx+5:.1f}" y="{BOT+32}" text-anchor="middle" font-size="12" font-style="italic">{syl}</text>')
        p, val = g["final"]; s = dia(p) - base
        cp = {("breve", True): 0xE95E, ("breve", False): 0xE0A0, ("semibreve", True): 0xE939, ("semibreve", False): 0xE0A2}[(val, mens)]
        x += 3; w = glyph(cp)[1] * K; put(o, cp, x, Y(s))
        if val == "breve":
            fw = glyph(0xE4C0)[1] * K
            put(o, 0xE4C0, x + w / 2 - fw / 2, min(TOP - 5, Y(s) - 10))
        if "syl" in g:
            o.append(f'<text x="{x+w/2:.1f}" y="{BOT+32}" text-anchor="middle" font-size="12" font-style="italic">{g["syl"][-1]}</text>')
        x += w + 12
        line(o, x, TOP, x, BOT, 1.1); x += 12
    width = x - 11
    st = []
    for i in range(5): line(st, 4, TOP + i * SP, width, TOP + i * SP, 0.9)
    H = BOT + 40 if any("syl" in g for g in groups) else BOT + 26
    # fixed scale: every example has the same staff size, long ones shrink to fit
    return (f'<svg viewBox="0 0 {width+4:.0f} {H}" style="width:{(width+4)*1.15:.0f}px;max-width:100%;height:auto;display:block" '
            f'fill="currentColor" role="img">{"".join(st + o)}</svg>')

def rows(groups, clef):
    per = 2 if len(groups) > 2 and groups[0].get("rest") else len(groups)
    return "".join(staff(groups[i:i + per], clef) for i in range(0, len(groups), per))

def G(n, final, val="breve", **kw): return dict(n=n.split(), final=(final, val), **kw)

# (caption, original clef, groups)
SM = [
 ("Redoble. The syllables are Santa María’s own: mi re mi fa mi fa mi fa mi.", "c1",
   [G("E4 D4 E4 F4 E4 F4 E4 F4", "E4", syl="mi re mi fa mi fa mi fa mi".split())]),
 ("Quiebro, repeated (reyterado).", "c1", [G("E4 F4 E4 F4 E4 F4 E4 F4", "E4")]),
 ("Quiebros, single (senzillos): with the note above, and with the note below.", "c1",
   [G("E4 F4", "E4", "semibreve"), G("F4 E4", "F4", "semibreve")]),
 ("Quiebros on semiminims.", "c1", [G("F4 E4", "F4", "semibreve"), G("F4 G4", "F4", "semibreve")]),
 ("Quiebro on minims (sol fa mi fa), in five places: tone above, semitone below.", "c2",
   [G("D4 C4 B3", "C4", rest=True), G("E4 D4 C#4", "D4", rest=True), G("G4 F4 E4", "F4", rest=True),
    G("A4 G4 F#4", "G4", rest=True), G("B4 A4 G#4", "A4", rest=True)]),
 ("Redobles with a tone and a semitone: allowed.", "c1", [G("F4 E4 F4 G4", "F4"), G("E4 D4 E4 F4", "E4")]),
 ("Redoble with two whole tones: prohibited.", "c1", [G("G4 F4 G4 A4", "G4")]),
]

figs = []
for cap, clef, groups in SM:
    figs.append(f'<figure class="ex"><figcaption>{cap}</figcaption>'
                f'<div class="exl">Original notation (C clef on line {clef[1]})</div>{rows(groups, clef)}'
                f'<div class="exl">Modern clef and noteheads</div>{rows(groups, "g")}</figure>')
note = ('<p class="meta">Pitches and note values transcribed from details of the 1565 print, as reproduced by '
        '<a href="https://andrewlawrenceking.com/2019/08/02/the-art-of-time/" target="_blank" rel="noopener">Andrew Lawrence-King</a>. '
        'They give the order of the notes, not a measured rhythm. Engraved with the Bravura font (Steinberg, SIL OFL).</p>')
data = {"redobles": {"santamaria": "".join(figs) + note}}
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "examples.js"), "w") as f:
    f.write("/* Generated by _build/examples.py. Glyph outlines: Bravura, SIL Open Font License 1.1. */\n")
    f.write("const EXAMPLES=" + json.dumps(data, ensure_ascii=False) + ";\n")
