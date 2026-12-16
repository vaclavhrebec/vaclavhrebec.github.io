/* Hellenika · merges the German, French and Spanish lesson texts (window.HLTR) into the lessons in window.HL. Index order: en, de, fr, cs, es. */
(function () {
  var M = window.HLTR || {};
  (window.HL || []).forEach(function (l) {
    var m = M[l.id];
    if (!m || !l.t || !l.b) return;
    [['de', 1], ['fr', 2], ['es', 4]].forEach(function (p) {
      var v = m[p[0]];
      if (v && v[0] && v[1]) { l.t[p[1]] = v[0]; l.b[p[1]] = '<p>' + v[1] + '</p>'; }
    });
  });
})();
