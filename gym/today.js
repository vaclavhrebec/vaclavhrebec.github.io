/* Today's exercise: the chants of the day from the liturgical calendar (Missale Romanum 1962, the books the
   GregoBase scores come from), and fourteen levels of singing super librum. No scores, no badges.
   The day's chants come from liturgy.json (built by tools/build_liturgy.py); the levels from exercises.js. */
(function () {
  'use strict';
  var FALLBACK = ['Ave maris stella', 'Conditor alme siderum', 'Veni creator spiritus', 'Ut queant laxis', 'Pange lingua gloriosi',
    'Vexilla regis prodeunt', 'Adoro te devote', 'Ubi caritas', 'Salve Regina, simple tone', 'Regina caeli, simple tone', 'Alma Redemptoris Mater, simple tone'];
  var L = ['en', 'de', 'fr', 'cs', 'es'];
  var T = {
    en: { ch: 'Today’s challenge', h: 'Today’s exercise', open: 'Open the chant', other: 'Another chant', levels: 'Level', rooms: 'More exercises in the rooms:', season: 'The season',
      weekday: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], from: 'chants of the Sunday',
      kinds: { in: 'Introit', gr: 'Gradual', al: 'Alleluia', tr: 'Tract', se: 'Sequence', of: 'Offertory', co: 'Communion', an: 'Antiphon', hy: 'Hymn', ky: 'Kyrie', re: 'Responsory', ca: 'Canticle', rb: 'Short responsory', im: 'Improperia', pa: 'Devotional chant', rh: 'Rhymed office', va: 'Chant' }, allW: 'All chants of the week', allF: 'All chants of the feast', fewer: 'Fewer' },
    de: { ch: 'Die Herausforderung für heute', h: 'Die Übung für heute', open: 'Choral öffnen', other: 'Anderer Choral', levels: 'Stufe', rooms: 'Weitere Übungen in den Räumen:', season: 'Die Zeit im Kirchenjahr',
      weekday: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], from: 'Gesänge des Sonntags',
      kinds: { in: 'Introitus', gr: 'Graduale', al: 'Alleluja', tr: 'Tractus', se: 'Sequenz', of: 'Offertorium', co: 'Communio', an: 'Antiphon', hy: 'Hymnus', ky: 'Kyrie', re: 'Responsorium', ca: 'Canticum', rb: 'Kurzresponsorium', im: 'Improperien', pa: 'Andachtsgesang', rh: 'Reimoffizium', va: 'Gesang' }, allW: 'Alle Gesänge der Woche', allF: 'Alle Gesänge des Festes', fewer: 'Weniger' },
    fr: { ch: 'Le défi du jour', h: 'L’exercice du jour', open: 'Ouvrir le chant', other: 'Un autre chant', levels: 'Niveau', rooms: 'Plus d’exercices dans les salles :', season: 'Le temps liturgique',
      weekday: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'], from: 'chants du dimanche',
      kinds: { in: 'Introït', gr: 'Graduel', al: 'Alléluia', tr: 'Trait', se: 'Séquence', of: 'Offertoire', co: 'Communion', an: 'Antienne', hy: 'Hymne', ky: 'Kyrie', re: 'Répons', ca: 'Cantique', rb: 'Répons bref', im: 'Impropères', pa: 'Chant de dévotion', rh: 'Office rimé', va: 'Chant' }, allW: 'Tous les chants de la semaine', allF: 'Tous les chants de la fête', fewer: 'Moins' },
    cs: { ch: 'Dnešní výzva', h: 'Dnešní cvičení', open: 'Otevřít chorál', other: 'Jiný chorál', levels: 'Stupeň', rooms: 'Další cvičení v místnostech:', season: 'Liturgická doba',
      weekday: ['Neděle', 'Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota'], from: 'zpěvy neděle',
      kinds: { in: 'Introit', gr: 'Graduale', al: 'Alleluja', tr: 'Traktus', se: 'Sekvence', of: 'Offertorium', co: 'Communio', an: 'Antifona', hy: 'Hymnus', ky: 'Kyrie', re: 'Responsorium', ca: 'Kantikum', rb: 'Krátké responsorium', im: 'Improperia', pa: 'Pobožný zpěv', rh: 'Rýmované oficium', va: 'Zpěv' }, allW: 'Všechny zpěvy týdne', allF: 'Všechny zpěvy svátku', fewer: 'Méně' },
    es: { ch: 'El reto de hoy', h: 'El ejercicio de hoy', open: 'Abrir el canto', other: 'Otro canto', levels: 'Nivel', rooms: 'Más ejercicios en las salas:', season: 'El tiempo litúrgico',
      weekday: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], from: 'cantos del domingo',
      kinds: { in: 'Introito', gr: 'Gradual', al: 'Aleluya', tr: 'Tracto', se: 'Secuencia', of: 'Ofertorio', co: 'Comunión', an: 'Antífona', hy: 'Himno', ky: 'Kyrie', re: 'Responsorio', ca: 'Cántico', rb: 'Responsorio breve', im: 'Improperios', pa: 'Canto devocional', rh: 'Oficio rimado', va: 'Canto' }, allW: 'Todos los cantos de la semana', allF: 'Todos los cantos de la fiesta', fewer: 'Menos' }
  };
  var ROOMS = { en: ['Cantare super librum', 'Canons', 'Guidonian hand'], de: ['Cantare super librum', 'Kanons', 'Guidonische Hand'],
    fr: ['Cantare super librum', 'Canons', 'Main guidonienne'], cs: ['Cantare super librum', 'Kánony', 'Guidonská ruka'], es: ['Cantare super librum', 'Cánones', 'Mano guidoniana'] };

  /* ---------------------------------------------------------------- names of the days, [en, de, fr, cs] */
  var ORD = function (n, l) { return l === 'en' ? n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th') : l === 'fr' ? n + (n === 1 ? 'er' : 'e') : l === 'es' ? n + (n === 1 ? '.er' : '.º') : n + '.'; };
  var SERIES = {
    adv: function (n, l) { return { en: ORD(n, l) + ' Sunday of Advent', de: ORD(n, l) + ' Adventssonntag', fr: ORD(n, l) + ' dimanche de l’Avent', cs: ORD(n, l) + ' neděle adventní', es: ORD(n, l) + ' domingo de Adviento' }[l]; },
    epi: function (n, l) { return { en: ORD(n, l) + ' Sunday after Epiphany', de: ORD(n, l) + ' Sonntag nach Epiphanie', fr: ORD(n, l) + ' dimanche après l’Épiphanie', cs: ORD(n, l) + ' neděle po Zjevení Páně', es: ORD(n, l) + ' domingo después de la Epifanía' }[l]; },
    lent: function (n, l) { return { en: ORD(n, l) + ' Sunday of Lent', de: ORD(n, l) + ' Fastensonntag', fr: ORD(n, l) + ' dimanche de Carême', cs: ORD(n, l) + ' neděle postní', es: ORD(n, l) + ' domingo de Cuaresma' }[l]; },
    pas: function (n, l) { return { en: ORD(n, l) + ' Sunday after Easter', de: ORD(n, l) + ' Sonntag nach Ostern', fr: ORD(n, l) + ' dimanche après Pâques', cs: ORD(n, l) + ' neděle po Velikonocích', es: ORD(n, l) + ' domingo de Pascua' }[l]; },
    p: function (n, l) { return { en: ORD(n, l) + ' Sunday after Pentecost', de: ORD(n, l) + ' Sonntag nach Pfingsten', fr: ORD(n, l) + ' dimanche après la Pentecôte', cs: ORD(n, l) + ' neděle po Letnicích', es: ORD(n, l) + ' domingo después de Pentecostés' }[l]; }
  };
  var NAMES = {
    xvig: ['Vigil of Christmas', 'Heiliger Abend', 'Vigile de Noël', 'Štědrý den', 'Nochebuena'],
    xmas: ['Christmas Day', 'Weihnachten', 'Noël', 'Narození Páně', 'Navidad'],
    xoct: ['Sunday within the Octave of Christmas', 'Sonntag in der Weihnachtsoktav', 'Dimanche dans l’octave de Noël', 'Neděle v oktávu Narození Páně', 'Domingo dentro de la octava de Navidad'],
    jan1: ['Octave of Christmas', 'Oktavtag von Weihnachten', 'Octave de Noël', 'Oktáv Narození Páně', 'Octava de Navidad'],
    name: ['Holy Name of Jesus', 'Heiligster Name Jesu', 'Saint Nom de Jésus', 'Nejsvětější Jméno Ježíš', 'Santísimo Nombre de Jesús'],
    epi: ['Epiphany', 'Erscheinung des Herrn', 'Épiphanie', 'Zjevení Páně', 'Epifanía del Señor'],
    hfam: ['Holy Family', 'Heilige Familie', 'Sainte Famille', 'Svatá rodina', 'La Sagrada Familia'],
    sept: ['Septuagesima Sunday', 'Sonntag Septuagesima', 'Dimanche de la Septuagésime', 'Neděle Devítník', 'Domingo de Septuagésima'],
    sexa: ['Sexagesima Sunday', 'Sonntag Sexagesima', 'Dimanche de la Sexagésime', 'Neděle Sexagesima', 'Domingo de Sexagésima'],
    quin: ['Quinquagesima Sunday', 'Sonntag Quinquagesima', 'Dimanche de la Quinquagésime', 'Neděle Quinquagesima', 'Domingo de Quincuagésima'],
    ash: ['Ash Wednesday', 'Aschermittwoch', 'Mercredi des Cendres', 'Popeleční středa', 'Miércoles de Ceniza'],
    pass: ['Passion Sunday', 'Passionssonntag', 'Dimanche de la Passion', 'Smrtná neděle', 'Domingo de Pasión'],
    palm: ['Palm Sunday', 'Palmsonntag', 'Dimanche des Rameaux', 'Květná neděle', 'Domingo de Ramos'],
    hthu: ['Maundy Thursday', 'Gründonnerstag', 'Jeudi saint', 'Zelený čtvrtek', 'Jueves Santo'],
    gfri: ['Good Friday', 'Karfreitag', 'Vendredi saint', 'Velký pátek', 'Viernes Santo'],
    hsat: ['Holy Saturday', 'Karsamstag', 'Samedi saint', 'Bílá sobota', 'Sábado Santo'],
    east: ['Easter Sunday', 'Ostersonntag', 'Dimanche de Pâques', 'Neděle Zmrtvýchvstání', 'Domingo de Pascua'],
    eas: ['Easter Week', 'Osteroktav', 'Octave de Pâques', 'Velikonoční oktáv', 'Octava de Pascua'],
    low: ['Low Sunday', 'Weisser Sonntag', 'Dimanche de Quasimodo', 'Bílá neděle', 'Domingo in albis'],
    asc: ['Ascension', 'Christi Himmelfahrt', 'Ascension', 'Nanebevstoupení Páně', 'Ascensión del Señor'],
    asc1: ['Sunday after the Ascension', 'Sonntag nach Himmelfahrt', 'Dimanche après l’Ascension', 'Neděle po Nanebevstoupení', 'Domingo después de la Ascensión'],
    pent: ['Pentecost', 'Pfingsten', 'Pentecôte', 'Letnice', 'Pentecostés'],
    trin: ['Trinity Sunday', 'Dreifaltigkeitssonntag', 'Sainte Trinité', 'Nejsvětější Trojice', 'Santísima Trinidad'],
    corp: ['Corpus Christi', 'Fronleichnam', 'Fête-Dieu', 'Boží Tělo', 'Corpus Christi'],
    heart: ['Sacred Heart', 'Herz-Jesu-Fest', 'Sacré-Cœur', 'Nejsvětější Srdce Ježíšovo', 'Sagrado Corazón'],
    king: ['Christ the King', 'Christkönigsfest', 'Christ-Roi', 'Ježíš Kristus Král', 'Cristo Rey'],
    '01-25': ['Conversion of St Paul', 'Pauli Bekehrung', 'Conversion de saint Paul', 'Obrácení sv. Pavla', 'Conversión de san Pablo'],
    '02-02': ['Purification of Mary (Candlemas)', 'Mariä Lichtmess', 'Présentation du Seigneur (Chandeleur)', 'Hromnice', 'Presentación del Señor (la Candelaria)'],
    '02-05': ['St Agatha', 'Hl. Agatha', 'Sainte Agathe', 'Sv. Agáta', 'Santa Águeda'],
    '03-19': ['St Joseph', 'Hl. Josef', 'Saint Joseph', 'Sv. Josef', 'San José'],
    '03-25': ['Annunciation', 'Mariä Verkündigung', 'Annonciation', 'Zvěstování Páně', 'Anunciación del Señor'],
    '05-31': ['Queenship of Mary', 'Maria Königin', 'Marie Reine', 'Panna Maria Královna', 'Santa María Reina'],
    '06-24': ['Nativity of St John the Baptist', 'Geburt Johannes des Täufers', 'Nativité de saint Jean-Baptiste', 'Narození sv. Jana Křtitele', 'Natividad de san Juan Bautista'],
    '06-29': ['Sts Peter and Paul', 'Peter und Paul', 'Saints Pierre et Paul', 'Sv. Petr a Pavel', 'Santos Pedro y Pablo'],
    '06-30': ['Commemoration of St Paul', 'Gedächtnis des hl. Paulus', 'Commémoraison de saint Paul', 'Památka sv. Pavla', 'Conmemoración de san Pablo'],
    '07-22': ['St Mary Magdalene', 'Hl. Maria Magdalena', 'Sainte Marie-Madeleine', 'Sv. Marie Magdaléna', 'Santa María Magdalena'],
    '08-06': ['Transfiguration', 'Verklärung des Herrn', 'Transfiguration', 'Proměnění Páně', 'Transfiguración del Señor'],
    '08-10': ['St Lawrence', 'Hl. Laurentius', 'Saint Laurent', 'Sv. Vavřinec', 'San Lorenzo'],
    '08-15': ['Assumption of Mary', 'Mariä Himmelfahrt', 'Assomption', 'Nanebevzetí Panny Marie', 'Asunción de la Virgen María'],
    '09-08': ['Nativity of Mary', 'Mariä Geburt', 'Nativité de la Vierge', 'Narození Panny Marie', 'Natividad de la Virgen María'],
    '09-14': ['Exaltation of the Holy Cross', 'Kreuzerhöhung', 'Exaltation de la Sainte Croix', 'Povýšení sv. Kříže', 'Exaltación de la Santa Cruz'],
    '09-15': ['Seven Sorrows of Mary', 'Sieben Schmerzen Mariens', 'Notre-Dame des Douleurs', 'Panna Maria Bolestná', 'Nuestra Señora de los Dolores'],
    '09-29': ['St Michael', 'Hl. Michael', 'Saint Michel', 'Sv. Michael', 'San Miguel'],
    '10-02': ['Guardian Angels', 'Schutzengel', 'Saints Anges gardiens', 'Svatí andělé strážní', 'Santos Ángeles Custodios'],
    '10-07': ['Our Lady of the Rosary', 'Rosenkranzfest', 'Notre-Dame du Rosaire', 'Panna Maria Růžencová', 'Nuestra Señora del Rosario'],
    '11-01': ['All Saints', 'Allerheiligen', 'Toussaint', 'Všech svatých', 'Todos los Santos'],
    '11-02': ['All Souls', 'Allerseelen', 'Commémoration des fidèles défunts', 'Památka všech věrných zemřelých', 'Todos los Fieles Difuntos'],
    '11-09': ['Dedication of the Lateran Basilica', 'Weihe der Lateranbasilika', 'Dédicace de la basilique du Latran', 'Posvěcení lateránské baziliky', 'Dedicación de la Basílica de Letrán'],
    '11-14': ['St Josaphat', 'Hl. Josaphat', 'Saint Josaphat', 'Sv. Josafat', 'San Josafat'],
    '11-21': ['Presentation of Mary', 'Mariä Opferung', 'Présentation de la Vierge', 'Zasvěcení Panny Marie v chrámu', 'Presentación de la Virgen María'],
    '11-30': ['St Andrew', 'Hl. Andreas', 'Saint André', 'Sv. Ondřej', 'San Andrés'],
    '12-08': ['Immaculate Conception', 'Mariä Empfängnis', 'Immaculée Conception', 'Neposkvrněné početí Panny Marie', 'Inmaculada Concepción'],
    '12-26': ['St Stephen', 'Hl. Stephanus', 'Saint Étienne', 'Sv. Štěpán', 'San Esteban'],
    '12-27': ['St John the Evangelist', 'Hl. Johannes', 'Saint Jean l’Évangéliste', 'Sv. Jan Evangelista', 'San Juan Evangelista'],
    '12-28': ['Holy Innocents', 'Unschuldige Kinder', 'Saints Innocents', 'Svatí Mláďátka', 'Santos Inocentes'],
    '12-29': ['St Thomas Becket', 'Hl. Thomas Becket', 'Saint Thomas Becket', 'Sv. Tomáš Becket', 'Santo Tomás Becket'],
    '12-17': ['O Sapientia', 'O Sapientia', 'O Sapientia', 'O Sapientia', 'O Sapientia'], '12-18': ['O Adonai', 'O Adonai', 'O Adonai', 'O Adonai', 'O Adonai'],
    '12-19': ['O Radix Jesse', 'O Radix Jesse', 'O Radix Jesse', 'O Radix Jesse', 'O Radix Jesse'], '12-20': ['O Clavis David', 'O Clavis David', 'O Clavis David', 'O Clavis David', 'O Clavis David'],
    '12-21': ['O Oriens', 'O Oriens', 'O Oriens', 'O Oriens', 'O Oriens'], '12-22': ['O Rex gentium', 'O Rex gentium', 'O Rex gentium', 'O Rex gentium', 'O Rex gentium'],
    '12-23': ['O Emmanuel', 'O Emmanuel', 'O Emmanuel', 'O Emmanuel', 'O Emmanuel']
  };

  /* ---------------------------------------------------------------- the calendar */
  function dn(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
  function dow(n) { return ((n + 4) % 7 + 7) % 7; } /* day 0 (1 Jan 1970) was a Thursday */
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return dn(y, mo, da);
  }
  /* which day it is: { key (propers), name: {series, n} or names key, season, sunday (for weekdays: the Sunday the chants come from) } */
  function liturgicalDay(now) {
    var y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate(), D = dn(y, m, d), w = dow(D);
    var mmdd = (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d;
    var xm = dn(y, 12, 25), adv4 = xm - (dow(xm) || 7), adv1 = adv4 - 21, E = easter(y), sun = D - w;
    var r = { mmdd: mmdd, w: w };
    function S(key, season, ser, n) { r.key = key; r.season = season; if (ser) { r.ser = ser; r.n = n; } else r.nk = key; return r; }
    function week(key, season, ser, n) { S(key, season, ser, n); r.weekday = w !== 0; return r; }
    /* Advent and Christmas */
    if (D >= adv1 && D < xm - 1) { var an = Math.floor((sun - adv1) / 7) + 1; return week('adv' + an, 'adv', 'adv', an); }
    if (D === xm - 1) return S('xvig', 'adv');
    if (D === xm) return S('xmas', 'xmas');
    if (D > xm) { var sunIn = w === 0 && d >= 29, dec30 = d === 30 && [26, 27, 28].some(function (x) { return dow(dn(y, 12, x)) === 0; }); return (sunIn || dec30) ? S('xoct', 'xmas') : S('xmas', 'xmas'); }
    /* January */
    var ep = dn(y, 1, 6), hf = ep + (7 - dow(ep)), sept = E - 63;
    if (D === dn(y, 1, 1)) return S('jan1', 'xmas');
    if (D < ep) { var hn = dn(y, 1, 2); for (var k = 2; k <= 5; k++) if (dow(dn(y, 1, k)) === 0) hn = dn(y, 1, k); return D === hn ? S('name', 'xmas') : S('jan1', 'xmas'); }
    if (D < hf) return S('epi', 'epi');
    if (D < sept) { var en = Math.floor((sun - hf) / 7) + 1; return en === 1 ? week('hfam', 'epi') : week('epi' + en, 'epi', 'epi', en); }
    /* Septuagesima, Lent, Holy Week */
    var o = D - E;
    if (o < -56) return week('sept', 'pre'); if (o < -49) return week('sexa', 'pre');
    if (o < -46) return week('quin', 'pre'); if (o < -42) return S('ash', 'lent');
    if (o < -14) { var ln = Math.floor((sun - E + 42) / 7) + 1; return week('lent' + ln, 'lent', 'lent', ln); }
    if (o < -7) return week('pass', 'pass');
    if (o < -3) return week('palm', 'pass');
    if (o === -3) return S('hthu', 'pass'); if (o === -2) return S('gfri', 'pass'); if (o === -1) return S('hsat', 'pass');
    /* Easter to Pentecost */
    if (o === 0) return S('east', 'east');
    if (o < 7) { r.key = 'eas' + o; r.season = 'east'; r.nk = 'eas'; return r; }
    if (o < 14) return week('low', 'east');
    if (o < 39) { var pn = Math.floor((sun - E) / 7); return week('pas' + pn, 'east', 'pas', pn); }
    if (o < 42) return week('asc', 'east');
    if (o < 49) return week('asc1', 'east');
    if (o < 56) return week('pent', 'east');
    if (o < 60) return week('trin', 'pent');
    if (o < 63) { if (o === 61 || o === 62) { r.weekday = true; } return S('corp', 'pent'); }
    /* after Pentecost; Christ the King on the last Sunday of October */
    var oct31 = dn(y, 10, 31), king = oct31 - dow(oct31);
    if (D === king) return S('king', 'pent');
    if (o === 68) { S('heart', 'pent'); return r; }
    var nn = Math.floor((sun - E - 49) / 7);
    if (sun === adv1 - 7) nn = 24;
    r.fixOK = 1; return week('p' + Math.min(nn, 28), 'pent', 'p', nn);
  }

  var main = document.querySelector('main.rooms'); if (!main) return;
  var level = 0; try { level = Math.min(13, Math.max(0, +localStorage.getItem('gymLevel') || 0)); } catch (e) {}
  var DATA = null, G = { day: [], all: [] }, chants = [], pick = 0, today = liturgicalDay(new Date());
  var box = document.createElement('section'); box.className = 'today-ex'; box.setAttribute('data-no-lang', '');
  main.parentNode.insertBefore(box, main);
  var st = document.createElement('style');
  st.textContent = '.today-ex{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:1.1rem 1.3rem;margin:0 0 1.6rem}' +
    '.today-ex h2{margin:0 0 .2rem;font-size:1.6rem}.today-ex .day{margin:0 0 .5rem;opacity:.8;font-size:.95rem}' +
    '.today-ex .ch{font:italic 1.25rem "EB Garamond",Georgia,serif;color:var(--accent);margin:0 0 .6rem}' +
    '.today-ex .chs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 .9rem}.today-ex .chs button{border:1px solid var(--line);background:transparent;color:inherit;border-radius:999px;padding:.3rem .75rem;cursor:pointer;font:inherit;font-size:.9rem;text-align:left}' +
    '.today-ex .chs button small{opacity:.65;margin-right:.35rem;font-size:.75rem;text-transform:uppercase;letter-spacing:.04em}' +
    '.today-ex .chs button.all{border-style:dashed;opacity:.8;font-size:.85rem}' +
    '.today-ex .chs button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff}' +
    '.today-ex .tx{margin:.7rem 0 1rem;max-width:62ch;line-height:1.5}.today-ex .tx b{display:block;margin-bottom:.15rem}.today-ex .lv{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' +
    '.today-ex .lv button{min-width:2.4rem;height:2.4rem;padding:0 .35rem;border-radius:999px;border:1px solid var(--line);background:transparent;color:inherit;cursor:pointer;font:600 .95rem "EB Garamond",Georgia,serif}' +
    '.today-ex .lv button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff}.today-ex .lv span{margin-right:.4rem;opacity:.7;font-size:.85rem}' +
    '.today-ex .ex-go{display:flex;gap:1rem;flex-wrap:wrap;align-items:center}.today-ex .ex-go a{background:var(--accent);color:#fff;text-decoration:none;border-radius:999px;padding:.7rem 1.4rem;font-weight:600}' +
    '.today-ex .ex-go button{background:none;border:0;color:inherit;opacity:.75;text-decoration:underline;cursor:pointer;font:inherit;padding:.5rem 0}' +
    '.today-ex .more{margin:1rem 0 0;font-size:.9rem;opacity:.85}.today-ex .more a{color:inherit;margin-left:.4rem}';
  document.head.appendChild(st);
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function slug(t) { return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];

  function dayName(l) {
    var i = L.indexOf(l), t = T[l], nm;
    var nameOf = function (k) { return NAMES[k] ? NAMES[k][i] : ''; };
    if (today.fixKey) return nameOf(today.fixKey);
    nm = today.ser ? SERIES[today.ser](today.n, l) : nameOf(today.nk);
    if (today.weekday) return t.weekday[today.w] + ' · ' + nm;
    if (today.nk === 'eas') return t.weekday[today.w] + ' · ' + nm;
    return nm;
  }
  /* the chants of the day. A Sunday or feast: its Mass propers and some chants of its Office. A weekday: chants of the
     week (the Masses of the weekdays, the Office antiphons, hymns and responsories of the week), a different share
     each day, so no two days of the week repeat. Then one chant of the season, changing every day. */
  var MASS = { in: 1, gr: 1, al: 1, tr: 1, se: 1, of: 1, co: 1 };
  function seedOf(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffled(a, seed) {
    var b = (a || []).slice(), s = seed || 1;
    for (var i = b.length - 1; i > 0; i--) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; var j = (s >>> 8) % (i + 1), x = b[i]; b[i] = b[j]; b[j] = x; }
    return b;
  }
  function share(list, i, n) { if (list.length <= n) return list; var out = [], k = (i * n) % list.length; for (var j = 0; j < n; j++) out.push(list[(k + j) % list.length]); return out; }
  function gather() {
    var day = [], all = [], seen = {}, seenAll = {};
    function add(a) { (a || []).forEach(function (c) { if (!seen[c[1]]) { seen[c[1]] = 1; day.push(c); } }); }
    function addAll(a) { (a || []).forEach(function (c) { if (!seenAll[c[1]]) { seenAll[c[1]] = 1; all.push(c); } }); }
    var now = new Date(), D = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    var f = DATA.f[today.mmdd], feast = null;
    if (f) {
      var rank = f[0], isSun = today.w === 0;
      var wins = rank === 0 || (rank === 1 && (!isSun || today.fixOK || today.season === 'epi' || today.season === 'pent')) || (rank === 2 && !isSun && (today.fixOK || today.season === 'epi' || today.season === 'adv' || today.season === 'pent'));
      if (today.key === 'hthu' || today.key === 'gfri' || today.key === 'hsat' || /^eas/.test(today.key) || today.key === 'east' || today.key === 'palm') wins = false;
      if (rank === 3) add(f[1]); /* the great O antiphon of the day, before the chants of the week */
      else if (wins && f[1].length) { today.fixKey = today.mmdd; feast = f; }
    }
    var t = DATA.t[today.key] || [[], []], props = t[0] || [], more = t[1] || [], season = DATA.s[today.season] || [];
    var seed = seedOf(today.key + now.getFullYear());
    if (feast) {
      add(feast[1]); add(shuffled(feast[2], seed).slice(0, 4));
      addAll(feast[1]); addAll(feast[2]);
    } else if (!today.weekday) {
      add(props); add(shuffled(more.filter(function (c) { return !MASS[c[0]]; }), seed).slice(0, 4));
    } else {
      var w = today.w - 1;
      var mass = shuffled(more.filter(function (c) { return MASS[c[0]]; }), seed), office = shuffled(more.filter(function (c) { return !MASS[c[0]]; }), seed);
      add(share(mass.length ? mass : props, w, 2));
      add(share(office, w, 5));
      if (day.length < 6) add(share(shuffled(props, seed), w, 6 - day.length));
    }
    var sp = season.filter(function (c) { return c[0] !== 'ky'; }), ky = season.filter(function (c) { return c[0] === 'ky'; });
    if (sp.length) add([sp[D % sp.length]]);
    addAll(day); addAll(props); addAll(more); addAll(sp); addAll(ky);
    today.allIsFeast = !!feast;
    return { day: day, all: all };
  }
  var showAll = false;
  function clean(t) { return t.replace(/\s*\((?:\d+|Grad\.?|All\.?|Alleluia|Intr\.?|Off\.?|Offertorium|Com\.?|Communio|Ant\.?|Tractus)\)/g, ''); }
  function draw() {
    var l = (document.documentElement.lang || 'en').slice(0, 2); if (!T[l]) l = 'en';
    var t = T[l], ex = (window.GYM_EX && window.GYM_EX.librum[l]) || null;
    box.textContent = '';
    box.appendChild(el('h2', '', t.h));
    if (DATA && chants.length) {
      box.appendChild(el('p', 'day', dayName(l)));
      var row = el('div', 'chs');
      chants.forEach(function (c, i) {
        var b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(i === pick));
        b.appendChild(el('small', '', t.kinds[c[0]] || t.kinds.va)); b.appendChild(document.createTextNode(clean(c[2])));
        b.addEventListener('click', function () { pick = i; draw(); });
        row.appendChild(b);
      });
      if (G.all.length > G.day.length) {
        var tg = el('button', 'all', showAll ? t.fewer : (today.allIsFeast ? t.allF : t.allW) + ' (' + G.all.length + ')'); tg.type = 'button';
        tg.addEventListener('click', function () {
          var cur = chants[pick]; showAll = !showAll; chants = showAll ? G.all : G.day;
          pick = Math.max(0, cur ? chants.indexOf(cur) : 0); draw();
        });
        row.appendChild(tg);
      }
      box.appendChild(row);
    } else {
      box.appendChild(el('p', 'ch', FALLBACK[pick % FALLBACK.length]));
    }
    var lv = el('div', 'lv'); lv.appendChild(el('span', '', t.levels));
    var n = ex ? ex.length : 14;
    ROMAN.slice(0, n).forEach(function (r, i) {
      var b = el('button', '', r); b.type = 'button'; b.setAttribute('aria-pressed', String(i === level));
      if (ex) b.title = ex[i][0];
      b.addEventListener('click', function () { level = i; try { localStorage.setItem('gymLevel', i); } catch (e) {} draw(); });
      lv.appendChild(b);
    });
    box.appendChild(lv);
    var tx = el('p', 'tx');
    if (ex) { tx.appendChild(el('b', '', ex[level][0])); tx.appendChild(document.createTextNode(ex[level][1])); }
    box.appendChild(tx);
    if (window.GYM_CH) {
      var A = window.GYM_CH.all, day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
      var c0 = window.GYM_CH.text ? window.GYM_CH.text(A[(day * 97) % A.length], l) : A[(day * 97) % A.length], cp = el('p', 'tx ch-day');
      cp.appendChild(el('b', '', t.ch + ': ' + c0.t)); cp.appendChild(document.createTextNode(c0.d));
      box.appendChild(cp);
    }
    var go = el('div', 'ex-go'), a = el('a', '', t.open + ' →');
    var c = DATA && chants.length ? chants[pick] : null;
    a.href = 'cantare/?practice=1#' + (c ? c[1] : slug(FALLBACK[pick % FALLBACK.length]));
    go.appendChild(a);
    var o = el('button', '', t.other); o.type = 'button';
    o.addEventListener('click', function () { pick = (pick + 1) % (chants.length || FALLBACK.length); draw(); });
    go.appendChild(o);
    box.appendChild(go);
    var more = el('p', 'more', t.rooms), R = ROOMS[l];
    [['cantare/', R[0]], ['canon/', R[1]], ['hand/', R[2]]].forEach(function (x) { var aa = el('a', '', x[1]); aa.href = x[0]; more.appendChild(aa); });
    box.appendChild(more);
  }
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  pick = Math.floor(Date.now() / 864e5) % FALLBACK.length;
  draw();
  fetch('liturgy.json').then(function (r) { return r.json(); }).then(function (d) {
    DATA = d; G = gather(); chants = G.day; pick = 0; draw();
  }).catch(function () {});
  window.GYM_TODAY = { liturgicalDay: liturgicalDay };
})();
