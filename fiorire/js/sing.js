/* The words under Fiorire's notes, for the voice: the same pronunciation as Cantare (French, Latin, German, Flemish).
   A syllable belongs to the model's note; when that note is diminuted, the figure's first note carries the syllable
   and the rest of the figure is sung on its vowel, as a melisma. */
import { syllablesOf } from '../../gym/cantare/js/latin.js';

/* for every note of an expanded voice: its own text (if a syllable starts there), and the syllable being sung on it */
export function underlay(voice, ex) {
  const notes = ex.map(e => { const o = (!e.dim || e.j === 0) && voice.base[e.k].o; return { rest: e.rest, text: (!e.rest && o && o.text) || undefined, hyphen: !!(o && o.hyphen) }; });
  const syls = syllablesOf(notes);
  let sy = null, text = '';
  return new Map(ex.map((e, i) => {
    const n = notes[i];
    if (n.text) { sy = syls.get(n) || null; text = n.text; }
    return [e, { own: n.text, hyphen: n.hyphen, text, sy }];
  }));
}
