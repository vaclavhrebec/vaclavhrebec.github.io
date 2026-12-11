# Tenth batch, 2026-12-11: the two thin diminution topics, "14th-century verbula" and "15th-century keyboard diminution".
# The Latin passages are taken from TML texts already stored in data/ (no download); see merge10.py.
T = 'https://lightseagreen-dog-349934.hostingersite.com/tml/'

WORKS = {
"palma-ociosa": ("Petrus dictus Palma ociosa", "Compendium de discantu mensurabili", 1336, "1336", "France",
  "A discant treatise in three chapters: simple discant, false music (ficta), and the 'flowers' of measured music, in which the discant over each note of the tenor is broken into smaller values, mode by mode.",
  "re:^14th/PETCOM$", "Petrus dictus Palma ociosa Compendium de discantu mensurabili"),
"muris-arscp": ("Johannes de Muris (attributed)", "Ars contrapuncti", 1340, "14th c.", "Paris (circle of Muris)",
  "A short counterpoint treatise; its section 'De diminutione contrapuncti' shows, for each tempus and prolation, how a note of the counterpoint may be divided.",
  "re:^14th/MURARSC$", "Muris Ars contrapuncti"),
"quatuor-principalia": ("Anonymous (formerly attributed to Simon Tunstede)", "Quatuor principalia musicae", 1351, "1351", "England (Oxford)",
  "An English compendium in four books; the fourth divides discant into simple discant, 'copula' or floritura (broken into quick notes) and hocket, and the third tells how a note of the chant is to be 'flowered'.",
  "re:^14th/QUAPRI", "Quatuor principalia musicae"),
"sachs-contrapunctus": ("Klaus-Jürgen Sachs", "Der Contrapunctus im 14. und 15. Jahrhundert", 1974, "1974", "Wiesbaden",
  "The standard study of the counterpoint treatises of the fourteenth and fifteenth centuries, including the rules for diminished counterpoint.",
  "", "Sachs Der Contrapunctus im 14. und 15. Jahrhundert"),
"ars-organica": ("Anonymous", "Opusculum de arte organica", 1430, "c. 1430", "Central Europe (manuscript)",
  "An organist's handbook: the 'tactus', ready-made figures for the hand over each note of a tenor, sorted as ascending, descending and indifferent, then rules for cadences and semitones. Edited by Elżbieta Witkowska-Zaremba (2001).",
  "re:^15th/ANOODAO$", "Opusculum de arte organica"),
"ars-organisandi": ("Anonymous", "Octo principalia de arte organisandi", 1430, "c. 1430", "Central Europe (manuscript)",
  "Eight 'principal points' of the art of playing over a tenor: concords, the tenor, how the discant is formed over it, the general 'tactus' from which it is built, and its forms in the different prolations. Edited by Elżbieta Witkowska-Zaremba (2001).",
  "re:^15th/ANOOPAO$", "Octo principalia de arte organisandi"),
"faenza": ("Anonymous", "Faenza Codex (Faenza, Biblioteca comunale, MS 117)", 1420, "c. 1400–1420", "Northern Italy",
  "The largest early source of keyboard music: songs by Machaut, Landini and others and settings of Kyrie and Magnificat over the chant, with the upper voice running in quick diminution over a slow tenor.",
  "", "Faenza Codex 117"),
"ileborgh": ("Adam Ileborgh", "Ileborgh Tablature", 1448, "1448", "Stendal",
  "Preludes and 'mensurae' for organ, among the earliest dated keyboard pieces, with a florid upper voice over held and moving tenors.",
  "", "Ileborgh Tablature 1448"),
"buxheim": ("Anonymous", "Buxheim Organ Book (Munich, Bayerische Staatsbibliothek, Mus. ms. 3725)", 1470, "c. 1460–70", "Southern Germany",
  "Some 250 organ pieces: songs and chant settings intabulated with a diminished upper voice, and several fundamenta in the tradition of Paumann.",
  "", "Buxheimer Orgelbuch"),
"apel-keyboard": ("Willi Apel", "The History of Keyboard Music to 1700", 1972, "1972 (German 1967)", "Bloomington",
  "The survey of early keyboard music; its first chapters read the Robertsbridge, Faenza, Ileborgh and Buxheim sources and Paumann's fundamenta as an art of diminution.",
  "", "Apel History of Keyboard Music to 1700"),
}

ADD = [
("verbula", "palma-ociosa", "Chapter III: the 'flowers' of measured music, the discant broken into smaller values for each mode.", [
  ("p. 506", "In primo igitur capitulo agetur de discantu simplici et eius speciebus, in secundo de falsa musica, in tertio de floribus musicae mensurabilis.", T+"14th/PETCOM"),
  ("p. 518", "Primus modus discantus mensurabilis floribus adornati constat ex tribus brevibus perfectis ex maiori prolatione.", T+"14th/PETCOM"),
  ("p. 517", "… dictum est, floribus adornatus una cum speciebus musicalibus ante dictis quandoque descendit et ascendit vicissim per dissonantias, videlicet per semitonium, tonum, diatessaron, tritonum …", T+"14th/PETCOM")]),
("verbula", "muris-arscp", "'De diminutione contrapuncti': how a note of the counterpoint is divided in each tempus.", [
  ("pp. 62–63", "Et sic notandum est quod aliud est dividere et aliud est imperficere, quia quelibet nota potest dividi, tam perfecta quam imperfecta, sed non potest imperfici, nisi solum perfecta.", T+"14th/MURARSC"),
  ("p. 63", "Tertia conclusio est quod contrapunctus in tali tempore potest dividi in tribus semibrevibus et una minima, et hoc quoad unam ejus partem.", T+"14th/MURARSC"),
  ("p. 66", "Tertia conclusio est quod contrapunctus in tempore predicto potest dividi ab una minima et duabus semibrevibus, ut hic.", T+"14th/MURARSC")]),
("verbula", "quatuor-principalia", "Discant 'copulatus', that is floritura, beside simple discant and hocket; how a chant note is 'flowered' or broken.", [
  ("IV, p. 278", "Discantus enim sic dividitur discantus alius est simplex prolatus, id est sine fractionibus; alius est copulatus qui dicitur copula, id est floritura; et alius trancatus qui hoketus dicitur.", T+"14th/QUAPRIB4"),
  ("III, p. 251", "… et quartum ejus tempus ex duabus semibrevibus floreri debet; sive frangi quod idem est; ultima autem nota ex duobus sine floratura dici debet …", T+"14th/QUAPRIB3")]),
("verbula", "sachs-contrapunctus", "The study of contrapunctus and its diminution in the treatises of the 14th and 15th centuries.", []),
("contrapunctus-diminutus", "sachs-contrapunctus", "Simple and diminished counterpoint in the 14th- and 15th-century treatises.", []),
("contrapunctus-diminutus", "muris-arscp", "'De diminutione contrapuncti'.", []),
("dim-15", "ars-organica", "Part I, 'de tactibus': ready figures for the hand, ascending, descending or indifferent, chosen by the motion of the tenor.", [
  ("p. 403", "Horum tactus valent ad hoc, quod quandocumque cantus tenoristicus ascendit, recipe tactus ascendentes pro maiori parte.", T+"15th/ANOODAO"),
  ("p. 403", "Similiter quando cantus [sive tactus] tenoristicus descendit vel in eodem manet, sume, si placet, tactus descendentes et indifferentes.", T+"15th/ANOODAO"),
  ("p. 417", "Dant autem quidam modum tangendi in clavicordiis seu in organis per exempla, de quo eciam modicum tetigi superius.", T+"15th/ANOODAO")]),
("dim-15", "ars-organisandi", "The discant formed from general 'tactus' over the tenor, in every prolation.", [
  ("p. 387", "… quarto ponuntur tactus generales, ex quibus formabitur discantus; quinto, quomodo formabitur <discantus> secundum diversas prolaciones …", T+"15th/ANOOPAO"),
  ("p. 392", "Pro quo sciendum est, quod quandocumque ascenditur sine saltu, tactus potest incipi in qualibet concordancia, principaliter tamen in quinta vel in octava.", T+"15th/ANOOPAO"),
  ("p. 396", "Item nota, quod tactus penultimi in 4 notarum debent ita formari, quod pones ante quemcumque tactum vis <quamcumque> ex illis duabus semibrevibus.", T+"15th/ANOOPAO")]),
("dim-15", "faenza", "Songs and chant settings with a running upper voice over the tenor (c. 1400–1420).", []),
("dim-15", "ileborgh", "Preludes and mensurae over a tenor (1448).", []),
("dim-15", "buxheim", "Intabulations with a diminished upper voice, and fundamenta after Paumann (c. 1460–70).", []),
("dim-15", "apel-keyboard", "The early keyboard sources read as an art of diminution.", []),
("fundamenta", "ars-organisandi", "Tactus over a tenor, two decades before Paumann.", []),
("fundamenta", "ars-organica", "Tactus over a tenor, sorted by the motion of the chant.", []),
("fundamenta", "buxheim", "Several fundamenta in the tradition of Paumann.", []),
]

# topics that should list TML passages (they have them now, via merge10.py)
QFLAG = {"dim-15": r"\btactus\b", "verbula": r"\bverbul|\bflor(e|i)"}
