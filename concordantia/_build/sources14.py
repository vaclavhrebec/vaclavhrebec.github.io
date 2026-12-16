# Fourteenth batch, 2026-12-15: passages from the books of catalogue13, chosen by reading OCR candidates.
# The text is the Internet Archive's OCR (long s written as s), proofread, but not checked against every page.
import json,os
Q=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'quotes14.json'),encoding='utf8'))
QUOTED={w for n,w,q in Q}
NOTE="Passages below were machine-read from the scan and proofread; check the page before citing."
OTHER="Sorted here by its catalogue entry; its passages are listed under another topic."
ADD=[(n,w,NOTE,q) for n,w,q in Q]
