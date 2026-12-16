/* Latinum · merges the German, French and Spanish lesson texts (window.FGTR) into the lessons in window.FG. Index order: en, de, fr, cs, es. */
(function () {
  var M = window.FGTR || {};
  (window.FG || []).forEach(function (l) {
    var m = M[l.id];
    if (!m) return;
    [['de', 1], ['fr', 2], ['es', 4]].forEach(function (p) {
      var v = m[p[0]];
      if (v && v[0] && v[1]) { l.t[p[1]] = v[0]; l.b[p[1]] = v[1]; }
    });
  });
})();
