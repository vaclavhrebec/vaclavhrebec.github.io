/* One header for every project page: "← Václav Hřebec" and a Projects menu. */
(function () {
  'use strict';
  var L = {
    en: ['Projects', 'Renaissance Music Course Rheinfelden', 'The Counterpoint Gym', 'The Ear Trainer', 'Atlas of Musical Style'],
    de: ['Projekte', 'Kurs für Renaissancemusik Rheinfelden', 'The Counterpoint Gym', 'The Ear Trainer', 'Atlas of Musical Style'],
    fr: ['Projets', 'Cours de musique de la Renaissance à Rheinfelden', 'The Counterpoint Gym', 'The Ear Trainer', 'Atlas of Musical Style'],
    cs: ['Projekty', 'Kurz renesanční hudby v Rheinfeldenu', 'The Counterpoint Gym', 'The Ear Trainer', 'Atlas of Musical Style'],
    es: ['Proyectos', 'Curso de música del Renacimiento en Rheinfelden', 'The Counterpoint Gym', 'The Ear Trainer', 'Atlas of Musical Style']
  };
  var LINKS = [['/rheinfelden2027/', 1], ['/gym/', 2], ['/ear/', 3], ['/atlas/', 4], ['/fiorire/', 'Fiorire'], ['/concordantia/', 'Concordantia'], ['/saecula/', 'Saecula'], ['/latinum/', 'Latinum'], ['/hellenika/', 'Hellenika'], ['/tuninglab/', 'Tuning Lab']];
  function go() {
    var nav = document.querySelector('nav.sitenav, nav.crumbs, .titlebar nav');
    if (!nav || nav.querySelector('.pm')) return;
    [].slice.call(nav.childNodes).forEach(function (n, i) {
      if (n.nodeType === 3 || (n.tagName === 'A' && !/←/.test(n.textContent) && !n.hasAttribute('data-keep')) || (n.tagName === 'SPAN' && n.getAttribute('aria-hidden') === 'true')) nav.removeChild(n);
    });
    var pm = document.createElement('span'); pm.className = 'pm'; pm.setAttribute('data-no-lang', '');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-b'; b.setAttribute('aria-expanded', 'false');
    var m = document.createElement('span'); m.className = 'pm-m'; m.hidden = true;
    LINKS.forEach(function (x) { var a = document.createElement('a'); a.href = x[0]; a.dataset.i = x[1]; m.appendChild(a); });
    pm.appendChild(b); pm.appendChild(m);
    var home = [].filter.call(nav.children, function (c) { return c.tagName === 'A' && /←/.test(c.textContent); })[0];
    nav.insertBefore(pm, home ? home.nextSibling : nav.firstChild);
    function words() {
      var t = L[(document.documentElement.lang || 'en').slice(0, 2)] || L.en;
      b.textContent = t[0] + ' ▾';
      [].forEach.call(m.children, function (a) { var i = a.dataset.i; a.textContent = isNaN(i) ? i : t[+i]; });
    }
    function show(open) {
      m.hidden = !open; b.setAttribute('aria-expanded', String(open));
      if (open) { var r = b.getBoundingClientRect(); m.style.top = (r.bottom + 6) + 'px'; m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px'; }
    }
    b.addEventListener('click', function (e) { e.stopPropagation(); show(m.hidden); });
    document.addEventListener('click', function () { show(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') show(false); });
    window.addEventListener('scroll', function () { show(false); }, { passive: true });
    new MutationObserver(words).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    words();
  }
  window.SITEMENU = go; /* the Help page redraws its header and asks for the menu again */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
