/* Practice view: only the music, play, tempo and the voices. */
(function () {
  'use strict';
  var T = { en: ['Practice view', 'All tools'], de: ['Übungsansicht', 'Alle Werkzeuge'], fr: ['Vue d’étude', 'Tous les outils'], cs: ['Cvičný režim', 'Všechny nástroje'], es: ['Vista de estudio', 'Todas las herramientas'] };
  var root = document.documentElement, bar = document.querySelector('header.bar');
  if (!bar || root.classList.contains('embed') || /[?&]embed/.test(location.search)) return;
  var b = document.createElement('button'); b.type = 'button'; b.className = 'practice-b';
  var before = document.getElementById('lang'); before = before && before.closest('label');
  bar.insertBefore(b, before || null);
  var on = /[?&]practice=1/.test(location.search);
  if (!on) { try { on = localStorage.getItem('practice') === '1'; } catch (e) {} }
  function show() {
    root.classList.toggle('practice', on);
    var sel = document.getElementById('lang'), t = T[((sel && sel.value) || root.lang || 'en').slice(0, 2)] || T.en;
    b.textContent = t[on ? 1 : 0]; b.setAttribute('aria-pressed', String(on));
  }
  b.addEventListener('click', function () { on = !on; try { localStorage.setItem('practice', on ? '1' : '0'); } catch (e) {} show(); window.dispatchEvent(new Event('resize')); });
  document.addEventListener('change', function () { setTimeout(show, 50); });
  show(); setTimeout(show, 600);
})();
