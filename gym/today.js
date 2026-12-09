/* Today's exercise: one chant a day from the library, in five levels of contrapunto alla mente. No scores, no badges. */
(function () {
  'use strict';
  var CHANTS = ['Ave maris stella', 'Conditor alme siderum', 'Veni creator spiritus', 'Ut queant laxis', 'Pange lingua gloriosi',
    'Vexilla regis prodeunt', 'Adoro te devote', 'Ubi caritas', 'Salve Regina, simple tone', 'Regina caeli, simple tone', 'Alma Redemptoris Mater, simple tone'];
  var T = {
    en: { h: 'Today’s exercise', open: 'Open the chant', other: 'Another chant', levels: 'Level', l: [
      'Sing the chant with the solmisation syllables. Then once more, as far as you can from memory.',
      'Gymel: start on the unison, sing in thirds below the chant, and close each phrase on the unison again.',
      'Sixths below: start on the octave, follow the chant in sixths, and close each phrase on the octave.',
      'Note against note above the chant: unison, third, fifth, sixth or octave only. Begin and end on a perfect consonance; no parallel fifths or octaves.',
      'Two notes against each note of the chant: the first consonant, the second may be a passing dissonance by step.'] },
    de: { h: 'Die Übung für heute', open: 'Choral öffnen', other: 'Anderer Choral', levels: 'Stufe', l: [
      'Singe den Choral auf Solmisationssilben. Dann noch einmal, so weit wie möglich auswendig.',
      'Gymel: beginne im Einklang, singe in Terzen unter dem Choral und schliesse jede Phrase wieder im Einklang.',
      'Sexten unten: beginne in der Oktave, folge dem Choral in Sexten und schliesse jede Phrase in der Oktave.',
      'Note gegen Note über dem Choral: nur Einklang, Terz, Quinte, Sexte oder Oktave. Beginne und ende mit einer vollkommenen Konsonanz; keine Quint- oder Oktavparallelen.',
      'Zwei Noten gegen jede Choralnote: die erste konsonant, die zweite darf eine stufenweise Durchgangsdissonanz sein.'] },
    fr: { h: 'L’exercice du jour', open: 'Ouvrir le chant', other: 'Un autre chant', levels: 'Niveau', l: [
      'Chantez le plain-chant avec les syllabes de solmisation. Puis encore une fois, autant que possible de mémoire.',
      'Gymel : commencez à l’unisson, chantez à la tierce sous le plain-chant et terminez chaque phrase à l’unisson.',
      'Sixtes en dessous : commencez à l’octave, suivez le plain-chant à la sixte et terminez chaque phrase à l’octave.',
      'Note contre note au-dessus du plain-chant : unisson, tierce, quinte, sixte ou octave seulement. Commencez et finissez sur une consonance parfaite ; ni quintes ni octaves parallèles.',
      'Deux notes contre chaque note du plain-chant : la première consonante, la seconde peut être une dissonance de passage par degré conjoint.'] },
    cs: { h: 'Dnešní cvičení', open: 'Otevřít chorál', other: 'Jiný chorál', levels: 'Stupeň', l: [
      'Zazpívej chorál na solmizační slabiky. Potom ještě jednou, pokud možno zpaměti.',
      'Gymel: začni v unisonu, zpívej v terciích pod chorálem a každou frázi zakonči opět v unisonu.',
      'Sexty dole: začni v oktávě, sleduj chorál v sextách a každou frázi zakonči v oktávě.',
      'Nota proti notě nad chorálem: pouze unisono, tercie, kvinta, sexta nebo oktáva. Začni a skonči dokonalou konsonancí; žádné paralelní kvinty ani oktávy.',
      'Dvě noty proti každé notě chorálu: první konsonantní, druhá může být průchodná disonance v kroku.'] }
  };
  var main = document.querySelector('main.rooms'); if (!main) return;
  var level = 0; try { level = Math.min(4, Math.max(0, +localStorage.getItem('gymLevel') || 0)); } catch (e) {}
  var day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5), n = day % CHANTS.length;
  var box = document.createElement('section'); box.className = 'today-ex'; box.setAttribute('data-no-lang', '');
  main.parentNode.insertBefore(box, main);
  var st = document.createElement('style');
  st.textContent = '.today-ex{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:1.1rem 1.3rem;margin:0 0 1.6rem}' +
    '.today-ex h2{margin:0 0 .2rem;font-size:1.6rem}.today-ex .ch{font:italic 1.25rem "EB Garamond",Georgia,serif;color:var(--accent);margin:0 0 .6rem}' +
    '.today-ex .tx{margin:.7rem 0 1rem;max-width:60ch;line-height:1.5}.today-ex .lv{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' +
    '.today-ex .lv button{width:2.4rem;height:2.4rem;border-radius:50%;border:1px solid var(--line);background:transparent;color:inherit;cursor:pointer;font:600 .95rem "EB Garamond",Georgia,serif}' +
    '.today-ex .lv button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff}.today-ex .lv span{margin-right:.4rem;opacity:.7;font-size:.85rem}' +
    '.today-ex .ex-go{display:flex;gap:1rem;flex-wrap:wrap;align-items:center}.today-ex .ex-go a{background:var(--accent);color:#fff;text-decoration:none;border-radius:999px;padding:.7rem 1.4rem;font-weight:600}' +
    '.today-ex .ex-go button{background:none;border:0;color:inherit;opacity:.75;text-decoration:underline;cursor:pointer;font:inherit;padding:.5rem 0}';
  document.head.appendChild(st);
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function slug(t) { return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function draw() {
    var t = T[(document.documentElement.lang || 'en').slice(0, 2)] || T.en;
    box.textContent = '';
    box.appendChild(el('h2', '', t.h)); box.appendChild(el('p', 'ch', CHANTS[n]));
    var lv = el('div', 'lv'); lv.appendChild(el('span', '', t.levels));
    ['I', 'II', 'III', 'IV', 'V'].forEach(function (r, i) {
      var b = el('button', '', r); b.type = 'button'; b.setAttribute('aria-pressed', String(i === level));
      b.addEventListener('click', function () { level = i; try { localStorage.setItem('gymLevel', i); } catch (e) {} draw(); });
      lv.appendChild(b);
    });
    box.appendChild(lv); box.appendChild(el('p', 'tx', t.l[level]));
    var go = el('div', 'ex-go'), a = el('a', '', t.open + ' →'); a.href = 'cantare/?practice=1#' + slug(CHANTS[n]); go.appendChild(a);
    var o = el('button', '', t.other); o.type = 'button'; o.addEventListener('click', function () { n = (n + 1) % CHANTS.length; draw(); }); go.appendChild(o);
    box.appendChild(go);
  }
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  draw();
})();
