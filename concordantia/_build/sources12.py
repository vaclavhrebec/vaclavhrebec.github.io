# Twelfth batch, 2026-12-11: mathematical theories of consonance and tuning (Descartes, Euler) with direct links.
# Only works and links found on the Euler Archive, Columbia, the Wellcome Collection and 17centurymaths.com.

WORKS = {
"euler-conjecture": ("Leonhard Euler", "Conjecture sur la raison de quelques dissonances généralement reçues dans la musique", 1764, "1764", "Berlin",
  "A short paper in the Berlin Academy's Mémoires (E314) that asks why certain dissonances are accepted in music, and looks for the reason in the numbers of their ratios.", "",
  "Euler Conjecture sur la raison de quelques dissonances"),
"euler-caractere": ("Leonhard Euler", "Du véritable caractère de la musique moderne", 1766, "1766", "Berlin",
  "A paper in the Berlin Academy's Mémoires (E315), long almost unknown to musicians, on the tuning systems of modern music; an English translation by Blaine and Ferré appeared in Euleriana (2021).", "",
  "Euler Du véritable caractère de la musique moderne"),
"euler-speculum": ("Leonhard Euler", "De harmoniae veris principiis per speculum musicum repraesentatis", 1774, "1774 (written 1773)", "St. Petersburg",
  "Euler's late paper (E457) in the St Petersburg Novi Commentarii: the true principles of harmony shown through a 'musical mirror', a diagram of the notes of the tuning.", "",
  "Euler De harmoniae veris principiis per speculum musicum"),
"descartes-brouncker": ("René Descartes (transl. William Brouncker)", "Renatus Des-Cartes excellent compendium of musick", 1653, "1653", "London",
  "The first English version of Descartes' Compendium musicae, with Brouncker's own additions on the division of the octave.", "",
  "Descartes Excellent compendium of musick Brouncker"),
}

URLS = {
 'descartes': 'https://dlc.library.columbia.edu/catalog/ldpd:112723',
 'descartes-brouncker': 'https://wellcomecollection.org/works/sznwb5tk',
 'euler': 'https://scholarlycommons.pacific.edu/euler-works/33',
 'euler-conjecture': 'https://scholarlycommons.pacific.edu/euler-works/314',
 'euler-caractere': 'https://scholarlycommons.pacific.edu/euleriana/vol1/iss1/8',
 'euler-speculum': 'https://scholarlycommons.pacific.edu/euler-works/457',
}

NODES = [
("tuning","consonance-math","Mathematical theories of consonance and tuning","Mathematik der Konsonanz, théorie mathématique, gradus suavitatis, genus musicum, Euler, Descartes",
 "Treatises that measure consonance and tuning by numbers: ratios, degrees of agreeableness, logarithms, and the cycles that divide the octave into many equal parts.", None),
]

ADD = [
("consonance-math","descartes","Written in 1618: consonance and the division of the octave treated as a matter of ratios."),
("consonance-math","descartes-brouncker","The English version of 1653, with additions on the division of the octave."),
("consonance-math","mersenne","A mathematical account of intervals and of the sounds of strings."),
("consonance-math","kepler","Harmonices mundi: the musical ratios derived from regular polygons."),
("consonance-math","huygens","The 31-note cycle and the logarithmic measurement of intervals."),
("consonance-math","sauveur","Sound measured by the number of vibrations, and the division of the octave into many small units."),
("consonance-math","euler","The theory of degrees of agreeableness, and a tuning built from small prime numbers."),
("consonance-math","euler-conjecture","1764: a reason for the dissonances in common use."),
("consonance-math","euler-caractere","1766: tuning systems and the character of modern music."),
("consonance-math","euler-speculum","1774: the principles of harmony set out in a musical 'mirror'."),
("consonance-math","helmholtz","The physiological theory of consonance and the beating of partials."),
("just","euler-caractere","Euler's account of just and tempered tuning in modern music."),
("just","euler-speculum","The just tuning of Euler's late system, drawn as a lattice of notes."),
]
