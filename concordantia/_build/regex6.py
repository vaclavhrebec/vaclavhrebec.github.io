# Latin vocabulary for the eleven topics of the 2026-12-10 batch (sources6.py / gen6.py).
# Matched against TML text normalised as in quotes2.py: lower case, accents removed, v->u, j->i.
# RARE topics count from a single hit in a text; the others need 3 hits and at least one per 2,500 words (as in quotes2.py).
REGEX = {
"hocket": r"\bh?o(qu|k|ch|ck)et(us|i|o|um|is|os|orum|ando|antes?|are)\b|\b(discant|cant)\w* truncat\w*|\btruncat\w* (discant|cant)\w*",
"rests": r"\bpaus(a|ae|am|as|is|arum|ationes?|ationum|ationis|ationibus)\b|\bsuspiri(um|a|o|is|orum)\b",
"trecento-notation": r"\b(senari|nouenari|octonari|duodenari|quaternari)\w*\s+(perfect|imperfect|gallic|ytalic|italic|maior|minor)\w*"
                     r"|\bdiuisio\w* (senari|nouenari|octonari|duodenari|quaternari)\w*|\buia (naturae|artis)\b"
                     r"|\b(ad modum|more|modo|secundum) (ytalic|italic)\w*|\bytalic(i|orum|os|is|a|ae)\b",
"clefs": r"\bclau(is|es|ium|ibus|em)\s+signat\w*|\bsignat\w*\s+clau(is|es|ium|ibus|em)\b"
         r"|\bline(a|ae|am|is|as|arum)\b[^.]{0,40}\bspati(um|a|is|o|orum)\b|\bspati(um|a|is|o|orum)\b[^.]{0,40}\bline(a|ae|am|is|as|arum)\b"
         r"|\b(croce|crocus|crocei|rube|rubr|mini)\w*\s+line\w*|\bline\w*\s+(croce|rube|rubr|mini)\w*",
"chiavette": r"\btranspo(s|n)\w*|\btransumpt\w*|\bchiau(e|i|ette)\b|\bclau(es|ibus)\s+(alt|acut|transposit)\w*",
"polychoral": r"\b(duo|duos|duobus|tres|tribus|plures|pluribus|uarios?|diuersis|separat\w*|diuis\w*|duplic\w*|binis?) chor(i|os|is|orum)\b"
              r"|\bchor(i|os|is|orum) (duo|duos|duobus|tres|tribus|separat\w*|diuis\w*|plures|pluribus)\b"
              r"|\bspezzat\w*|\b(due|tre|piu|doppi)\w* cori\b|\bchor(us|o|um) (primus|secundus|tertius|primo|secundo|tertio)\b",
"parody": r"\bmiss(a|am|ae|as|is)\b (ad imitationem|super)\b|\bparodi\w*|\bad imitationem (motet|mutet|cantilen|madrigal|chanson)\w*",
"grocheio-forms": r"\bcantus coronat\w*|\bcantum coronat\w*|\bductia\w*|\bstantip\w*|\bestampi\w*|\bcantilen\w* rotund\w*|\brotund\w* cantilen\w*"
                  r"|\bcant(us|um|u) gestual\w*|\bcant(us|um|u) uersicul\w*|\bmusic(a|am|ae) (ciuil|uulgal)\w*",
"legislation": r"\bdocta sanctorum|\bextrauagant\w*|\bconcili\w* tridentin\w*|\btridentin\w*|\bdecretal\w*"
               r"|\bsynod\w*[^.]{0,80}\b(cant|music|organ)\w*|\b(cant|music|organ)\w*[^.]{0,80}\bsynod\w*"
               r"|\b(summ\w* pontific\w*|papa|papae|papam)\b[^.]{0,80}\b(cantor|cantu|music)\w*",
"falsobordone": r"\bfals\w*\s?bordon\w*|\bfabordon\w*|\bfabordo\b",
"scordatura": r"\bscordat\w*|\baccordat\w*|\b(intend|remitt|lax|accord)\w*[^.]{0,30}\bchord(ae|as|is|arum)\b"
              r"|\bchord(ae|as|is|arum)\b[^.]{0,30}\b(intend|remitt|lax|accord)\w*"
              r"|\b(lut|testudin|uiol|chely|cithar)\w*[^.]{0,60}\b(accord|concord|tempera|intona)\w*",
}
RARE = {"hocket","grocheio-forms","legislation","falsobordone","parody","polychoral"}
