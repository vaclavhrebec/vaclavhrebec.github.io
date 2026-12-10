# Second pass over the scan7 hits, after reading samples of every new vocabulary (2026-12-11).
# DROP_TOPICS: vocabularies that matched mostly the wrong sense; their hits are not added.
# KEEP: a passage is kept only if it matches this stricter pattern (normalised text); an entry with no passage left is dropped.
# CENTURIES: only texts from these century folders are kept for the topic.
DROP_TOPICS = {"loud-soft",    # (regex8) 'submissio' of the hand or of harmony, not soft singing
               "tempo",        # 'celerius', 'tardius' of anything
               "invertible"}   # 'contrapunctus duplex' = simple and florid, not invertible
KEEP = {
 "grocheio-forms": __import__("regex6").REGEX["grocheio-forms"],   # 'cantus versiculi' is a responsory verse
 "clavichord": r"\bclauicord\w*|\bclauichord\w*",                       # 'monacordum' is the monochord
 "inventors": r"\biubal\b|\btubal(cain|chaim|kain)?\b|\borphe(us|i|o|um)\b|\bamphion\w*|\bmercuri(us|i|o|um)\b",  # not 'tubalius'
 "etymology": r"\ba musis\b|\bmoys\b|\bmusa\b[^.]{0,30}\bdict\w*|\bmusica\b[^.]{0,30}\bdicitur a\b|\bnomen musicae\b",  # not Moyses
 "varietas": r"\bredict(a|ae|as|is)\b|\buarietat\w*[^.]{0,40}\b(cant|compos|concent|harmon|contrapunct)\w*|\b(cant|compos|concent|harmon|contrapunct)\w*[^.]{0,40}\buarietat\w*",
 "angels": r"\bangel(i|orum|is|os|ic\w*)\b|\bcherub\w*|\bseraph\w*",      # 'Angelus Domini' is a chant incipit
 "pueri": r"^(?!.*laudate pueri).*(\bpuer(i|is|orum|os|ulis|ulorum)\b|\bscholar(es|ium|ibus)\b|\bdiscipul\w*)",
 "fantasia": r"\bfantasi\w*|\bricercar\w*",                              # 'phantasia' = the imagination
 "enigmatic-canon": r"\b(a)?enigmat\w*[^.]{0,40}\bcanon\w*|\bcanon\w*[^.]{0,40}\b((a)?enigm|obscur|occult)\w*",  # not 'in aenigmate' (1 Cor 13)
}

# second batch of 2026-12-11 (regex8.py and the alternatim vocabulary in tree.py)
KEEP.update({
 "alternatim": r"\bchor\w*|\bpsall\w*|\buox reciproca|\breciproc\w*|\bin uesperis\b|\buicissim\b|\bpneumatic\w*|\bin baptizatione\b|\bper uersus\b",  # not 'alternately' in arithmetic, organum or metre
 "definitions": r"\bmusica (uero |autem |igitur |ergo )?est (scientia|ars|facultas|peritia|disciplina|modulatio|ratio|motus|consonantia|concordia|liberalis|una|quaedam|quedam|duplex|triplex)\b|\bdefinitio\w* music\w*|\bmusic\w* (sic )?definitur\b",
 "ambrosian": r"\bambrosian\w*|\bmediolan\w*[^.]{0,40}\b(eccles|cant|ritu|offic)\w*|\b(eccles|cant|ritu|offic)\w*[^.]{0,40}\bmediolan\w*",
 "faults": r"\bulula\w*|\bboa(re|nt|tus)\b|\buiti\w*[^.]{0,40}\b(cant|uoc|cantor|pronunt)\w*|\b(cant|uoc|cantor)\w*[^.]{0,40}\buiti\w*|\bclamor\w*[^.]{0,30}\b(cant|uoc|chor)\w*|\b(cant|uoc|chor)\w*[^.]{0,30}\bclamor\w*",
})
CENTURIES = {"voices-number": {"15th","16th","17th"}}   # earlier, 'tribus vocibus' means three pitches of a chant

# 2026-12-11: interval topics keep only passages that explain the interval, not those that only name it (see clean9.py).
EXPLAINS = (
 r"\bdupl(a|ae|am|um|o|i)\b|\bsesqui\w*|\bsuperbipartien\w*|\bsuperparticular\w*|\bproportion\w*|\bratio(ne|nem)?\b"
 r"|\b(constat|consistit|continet|continent|componitur|compositus|composita|resultat|nascitur|fit) (ex|de)\b|\bex (duobus|tribus|quinque|quatuor|tonis|tono|semitoni\w*|ditono|semiditono|diatessaron|diapente)\b"
 r"|\b(habet|continet|continent|includit|includens) (duos|tres|quinque|quatuor|sex|septem|octo|tonum|tonos|semiton\w*|ditonum|diatessaron|diapente|nullum)\b"
 r"|\b(hemitonia|semitonia|toni|tonos) (duo|duos|tres|quinque|quatuor|sex)\b|\b(duo|duos|tres|quinque|quatuor|sex) (toni|tonos|semitonia|hemitonia)\b"
 r"|\b(diapason|diapente|ditonus|semiditonus|unisonus|semitonium|tonus|tertia|sexta|octaua|quinta)\w* (est|dicitur|dicuntur|appellatur|uocatur|interpretatur|sonat|consonat)\b"
 r"|\b(ditonus|semiditonus|tonus|semitonium|diatessaron|diapente|diapason) uel (tertia|quarta|quinta|sexta|octaua|secunda)\w*"
 r"|\bdicitur (diapason|diapente|ditonus|semiditonus|unisonus|semitonium)|\bdicuntur\b|\b(uocant|appellant|appellat|nominant|dicimus|uocamus|appellamus|nominatur)\b"
 r"|\binterpretatur\b|\bquasi\b|\bgraece\b|\bspecies\b|\bconsonanti\w* (perfect|imperfect)\w*|\b(perfect|imperfect)\w* consonan\w*"
 r"|\b(maius|minus|maior|minor) (semitonium|est)\b|\bcomma\b|\bapotome\b|\blimma\b|\bdiesis\b")
for _t in ['octave','fifth','thirds-sixths','unison','semitones']: KEEP[_t]=EXPLAINS
