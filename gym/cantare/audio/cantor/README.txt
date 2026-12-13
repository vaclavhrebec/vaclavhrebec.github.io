CANTOR, the human voice of Cantare super librum and its sister pages
© 2026 Václav Hřebec

The voice is synthesised while it sings (js/cantor-worklet.js) from data measured in recordings of real people.

Vowels and vibrato
  VocalSet: A Singing Voice Dataset. J. Wilkins, P. Seetharaman, A. Wahl, B. Pardo (2018).
  https://zenodo.org/records/1193957   Licence: CC BY 4.0
  Used (analysed into spectral envelopes): female2 (soprano), female8 (alto), male2 (tenor),
  male8 (bass). Changed: analysed, resampled, levelled.

Breaths are not recordings: they are soft noise made while the voice sings.

Consonants and some vowel colours
  Measured in speech made with Piper voices (https://huggingface.co/rhasspy/piper-voices), trained on:
  Czech "jirka" (CC0), German Thorsten-Voice (CC0), Italian "paola" (CC0),
  French SIWIS (CC BY 4.0, https://datashare.is.ed.ac.uk/handle/10283/2353), English LJ Speech (public domain).
  The female voices use the same consonants carried to a smaller vocal tract.

English pronunciation
  english.txt: from the CMU Pronouncing Dictionary, © Carnegie Mellon University, BSD licence.

Analysis and reference synthesis: the WORLD vocoder (M. Morise), modified BSD licence.

Files
  soprano.bin alto.bin tenor.bin bass.bin   one singer each
  cons-female.bin cons-male.bin             consonants
