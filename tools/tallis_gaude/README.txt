Tallis, Gaude gloriosa Dei Mater, read from the vector PDF of Charles H. Giffen's CPDL edition (Finale, EngraverFontSet):
parse.py (staves, barlines, glyphs, lyrics per page) -> stage2.py (notes, rests, syllables per staff) -> extract.py (measures,
mensuration signs, ties; writes raw.json) -> stage3.py (durations, accidentals, editorial accidentals, divisi staves) ->
stage4.py (ties joined, syllables to notes, words checked against the text of the edition; writes events.json) ->
build_item.py (cantare_emit -> jrp/p/TA_gaude_gloriosa.json). Paths inside point to /home/claude/tal.
