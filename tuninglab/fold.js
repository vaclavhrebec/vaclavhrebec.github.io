/* Tuning Lab — long paragraphs fold to three lines; a click opens them. Works on every page of the lab. */
(function () {
  'use strict';
  const T = {de: ['Weiterlesen', 'Weniger anzeigen'], fr: ['Lire la suite', 'Réduire'], cs: ['Číst dál', 'Zobrazit méně'], en: ['Read more', 'Show less'], es: ['Leer más', 'Mostrar menos']};
  const LONG = 230;
  const lang = () => { const l = (document.documentElement.lang || 'en').slice(0, 2); return T[l] ? l : 'en'; };
  const st = document.createElement('style');
  st.textContent = 'p.clamp{max-height:4.9em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 55%,transparent);mask-image:linear-gradient(#000 55%,transparent);margin-bottom:0}' +
    'p.clamp.open{max-height:none;-webkit-mask-image:none;mask-image:none}' +
    'p.clamp+.more{display:inline-block;margin:.15rem 0 .9rem;font:500 .84rem system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--accent,#e5394f);background:none;border:0;padding:.2rem 0;cursor:pointer}' +
    'p.clamp+.more::after{content:" ▾"}p.clamp.open+.more::after{content:" ▴"}p.clamp+.more:hover{text-decoration:underline}p.clamp+.more[hidden]{display:none}';
  document.head.appendChild(st);
  function label(b, open) { const k = (open ? 1 : 0) + lang(); if (b.dataset.k !== k) { b.dataset.k = k; b.textContent = T[lang()][open ? 1 : 0]; } }
  function fold() {
    document.querySelectorAll('.wrap p').forEach(p => {
      if (p.dataset.fold) return;
      if (p.closest('header.site, header, .room, footer, .top, .fb-box, table, label, .nofold') || p.hasAttribute('aria-live') || p.querySelector('button, input, select, textarea')) { p.dataset.fold = 'no'; return; }
      if (p.textContent.length < LONG) return;
      p.dataset.fold = 'yes'; p.classList.add('clamp');
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'more'; b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', () => { const o = p.classList.toggle('open'); b.setAttribute('aria-expanded', o); label(b, o); });
      p.after(b);
    });
    document.querySelectorAll('p.clamp').forEach(p => {
      const b = p.nextElementSibling;
      if (!b || !b.classList.contains('more')) return;
      const open = p.classList.contains('open');
      b.hidden = !(open || p.scrollHeight > p.clientHeight + 2); label(b, open);
    });
  }
  let timer = null;
  const later = () => { clearTimeout(timer); timer = setTimeout(fold, 120); };
  function start() {
    setTimeout(fold, 60);
    const w = document.querySelector('.wrap');
    if (w) new MutationObserver(later).observe(w, {childList: true, subtree: true, characterData: true});
    document.addEventListener('langchange', later); window.addEventListener('resize', later); document.addEventListener('click', later);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
