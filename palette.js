/* Page colours shared by all the sites.
   Ready-made colours, or any background and accent the visitor likes. Text, card and line colours are
   computed from the background so the page stays readable. Light and dark each remember their own choice
   (localStorage "palette" and "palette-dark"; "palette-accent" for the accent). */
(function () {
  var root = document.documentElement;
  var LIGHT = ['#ece4d3', '#f3d9cc', '#f0d3d8', '#cfe2ef', '#b4c6d3', '#ffffff', '#f7edbf', '#d7ead3', '#cdebe6', '#e2d8f2', '#f6dcb8', '#dfe0e3', '#d9e4c4'];
  var DARK = ['#000000', '#101a30', '#10231b', '#26142a', '#2a1a12', '#222326'];
  var NAMED = { vellum: '#ece4d3', peach: '#f3d9cc', rose: '#f0d3d8', powder: '#cfe2ef' };   /* choices saved earlier */
  var VARS = ['--bg', '--bg2', '--bg3', '--surface', '--raised', '--card', '--paper', '--panel', '--panel2', '--soft',
              '--line', '--line-strong', '--ink', '--fg', '--muted', '--faint', '--note', '--staff', '--accent', '--acc',
              '--red', '--accent-ink', '--accent-soft'];
  var WORDS = {
    en: { title: 'Colours', bg: 'Any background', acc: 'Any accent', reset: 'Original colours' },
    de: { title: 'Farben', bg: 'Freier Hintergrund', acc: 'Freie Akzentfarbe', reset: 'Ursprüngliche Farben' },
    fr: { title: 'Couleurs', bg: 'Fond au choix', acc: 'Accent au choix', reset: 'Couleurs d’origine' },
    es: { title: 'Colores', bg: 'Cualquier fondo', acc: 'Cualquier acento', reset: 'Colores originales' },
    cs: { title: 'Barvy', bg: 'Libovolné pozadí', acc: 'Libovolný akcent', reset: 'Původní barvy' }
  };
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function dark() { return root.dataset.theme ? root.dataset.theme === 'dark' : !!(mq && mq.matches); }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }

  /* colour arithmetic */
  function rgb(h) {
    h = String(h).trim();
    var m = h.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (m) { h = m[1]; if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    m = h.match(/^rgba?\(\s*(\d+)[, ]+(\d+)[, ]+(\d+)/);
    return m ? [+m[1], +m[2], +m[3]] : null;
  }
  function hex(c) { return '#' + c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, t) { return hex(rgb(a).map(function (v, i) { return v + (rgb(b)[i] - v) * t; })); }
  function lum(h) {
    var c = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function isDark(h) { return contrast(h, '#ffffff') > contrast(h, '#000000'); }
  /* move colour towards "to" only as far as needed to reach the wanted contrast on every background */
  function readable(colour, bgs, to, want) {
    for (var t = 0; t <= 1.001; t += .05) {
      var c = mix(colour, to, Math.min(t, 1));
      if (bgs.every(function (b) { return contrast(c, b) >= want; })) return c;
    }
    return to;
  }

  function scheme(bg) {
    var d = isDark(bg), text = d ? '#ffffff' : '#000000';
    /* cards step away from the text colour; on near-black they have to step towards it to be seen */
    var away = d ? (lum(bg) < .03 ? '#ffffff' : '#000000') : '#ffffff';
    var p = { bg: bg, card: mix(bg, away, d ? .08 : .7), raised: mix(bg, away, d ? .06 : .4), deep: mix(bg, text, .05), line: mix(bg, text, .18) };
    var bgs = [p.bg, p.card, p.raised];
    p.ink = readable(mix(bg, text, .86), bgs, text, 7);
    p.muted = readable(mix(bg, text, .6), bgs, text, 4.5);
    p.faint = readable(mix(bg, text, .45), bgs, text, 3);
    return p;
  }

  function chosen(d) { var v = read(d ? 'palette-dark' : 'palette'); v = NAMED[v] || v; return v && rgb(v) && isDark(v) === d ? v : null; }
  function accent() { var v = read('palette-accent'); return v && rgb(v) ? v : null; }

  var busy = false;
  function apply() {
    if (busy) return; busy = true;
    VARS.forEach(function (v) { root.style.removeProperty(v); });
    var d = dark(), bg = chosen(d), a = accent();
    if (!bg && !d) bg = root.dataset.lightBg || LIGHT[0]; /* the Gym's own light page is blue paper */
    var cs = getComputedStyle(root), old = {}, set = {};
    VARS.forEach(function (v) { old[v] = cs.getPropertyValue(v).trim(); });
    var p = scheme(bg || (rgb(old['--bg']) ? hex(rgb(old['--bg'])) : d ? '#000000' : LIGHT[0]));
    function put(v, value) { if (old[v]) set[v] = value; }
    if (bg) {
      var role = { '--bg': 'bg', '--surface': 'card', '--card': 'card', '--panel': 'card', '--paper': 'card', '--raised': 'raised',
                   '--panel2': 'raised', '--bg2': 'raised', '--bg3': 'deep', '--line': 'line', '--ink': 'ink', '--fg': 'ink',
                   '--note': 'ink', '--muted': 'muted', '--faint': 'faint' };
      for (var v in role) put(v, p[role[v]]);
      put('--line-strong', mix(p.bg, p.ink, .35));
      /* --soft is a tinted surface on some pages and a text colour on others */
      if (rgb(old['--soft']) && rgb(old['--bg'])) put('--soft', contrast(old['--soft'], old['--bg']) < 2 ? p.raised : p.muted);
    }
    var main = a || old['--accent'] || old['--acc'] || old['--red'];
    if ((bg || a) && main && rgb(main)) {
      main = readable(hex(rgb(main)), [p.bg, p.card], isDark(p.bg) ? '#ffffff' : '#000000', 3);
      put('--accent', main); put('--acc', main); put('--red', main);
      put('--accent-ink', isDark(main) ? '#ffffff' : '#000000');
      put('--accent-soft', mix(p.bg, main, .18));
      var s = rgb(old['--staff']);
      if (s && s[0] > s[1] + 60) put('--staff', main);
    }
    for (var k in set) root.style.setProperty(k, set[k]);
    var m = document.querySelector('meta[name=theme-color]'); if (m && bg) m.content = bg;
    busy = false; button();
  }

  function themeButton() { return document.querySelector('[data-theme-toggle], #toggleTheme, #themeBtn, #theme, .theme'); }
  function setMode(d) {
    if (dark() === d) return;
    var t = themeButton(); if (t) t.click();
    if (dark() !== d) { root.dataset.theme = d ? 'dark' : 'light'; write('theme', root.dataset.theme); }
  }
  function redraw() { apply(); window.dispatchEvent(new Event('resize')); }
  function pickBg(c) { var d = isDark(c); write(d ? 'palette-dark' : 'palette', c); setMode(d); redraw(); }

  var wrap, btn, menu, bgIn, accIn;
  function words() { return WORDS[(root.lang || 'en').slice(0, 2)] || WORDS.en; }
  function place() {
    var r = btn.getBoundingClientRect(), w = menu.offsetWidth;
    menu.style.left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8)) + 'px';
    menu.style.top = Math.max(8, Math.min(r.bottom + 6, window.innerHeight - menu.offsetHeight - 8)) + 'px';
  }
  function swatch(c) {
    var o = document.createElement('button'); o.type = 'button'; o.className = 'pal-s'; o.style.background = c; o.dataset.c = c;
    o.setAttribute('aria-label', c);
    o.addEventListener('click', function () { pickBg(c); });
    return o;
  }
  function picker(name, onpick) {
    var l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
    i.type = 'color'; s.dataset.w = name; l.appendChild(i); l.appendChild(s);
    i.addEventListener('input', function () { onpick(i.value); });
    i.addEventListener('change', function () { onpick(i.value); });
    menu.appendChild(l);
    return i;
  }
  function build() {
    var st = document.createElement('style');
    st.textContent = '.pal{display:inline-block;align-self:center}.pal.corner{position:fixed;top:12px;right:52px;z-index:50}' +
      '.pal-b{display:inline-grid;place-items:center;width:32px;height:32px;border:1px solid var(--line,#888);border-radius:50%;background:var(--card,transparent);color:inherit;cursor:pointer;padding:0}' +
      '.pal-m{position:fixed;display:none;box-sizing:border-box;width:236px;max-height:calc(100vh - 16px);overflow:auto;grid-template-columns:repeat(6,1fr);gap:8px;padding:12px;background:var(--card,#fff);color:var(--ink,var(--fg,#222));border:1px solid var(--line,#888);border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.3);z-index:1000;font:14px/1.3 system-ui,sans-serif;text-align:left}' +
      '.pal-m.open{display:grid}' +
      '.pal-m .pal-s{width:28px;height:28px;border-radius:50%;border:1px solid rgba(128,128,128,.6);padding:0;cursor:pointer}' +
      '.pal-m .pal-s[aria-pressed=true]{outline:2px solid var(--accent,var(--acc,#ff5160));outline-offset:2px}' +
      '.pal-m label{grid-column:1/-1;display:flex;align-items:center;gap:10px;cursor:pointer;margin:0}' +
      '.pal-m input[type=color]{width:44px;height:32px;padding:0;border:1px solid var(--line,#888);border-radius:6px;background:none;cursor:pointer;flex:none}' +
      '.pal-m .pal-r{grid-column:1/-1;background:none;border:1px solid var(--line,#888);border-radius:8px;color:inherit;font:inherit;padding:6px;cursor:pointer}';
    document.head.appendChild(st);
    wrap = document.createElement('span'); wrap.className = 'pal';
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pal-b';
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.4.2-2.6 1.7-2.6H18a3 3 0 0 0 3-3C21 7.600 17 3 12 3z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10" cy="7.500" r="1"/><circle cx="15" cy="7.500" r="1"/></svg>';
    menu = document.createElement('div'); menu.className = 'pal-m';
    LIGHT.concat(DARK).forEach(function (c) { menu.appendChild(swatch(c)); });
    bgIn = picker('bg', pickBg);
    accIn = picker('acc', function (c) { write('palette-accent', c); redraw(); });
    var reset = document.createElement('button'); reset.type = 'button'; reset.className = 'pal-r'; reset.dataset.w = 'reset';
    reset.addEventListener('click', function () { write('palette'); write('palette-dark'); write('palette-accent'); redraw(); });
    menu.appendChild(reset);
    menu.addEventListener('click', function (e) { e.stopPropagation(); });
    btn.addEventListener('click', function (e) { e.stopPropagation(); menu.classList.toggle('open'); if (menu.classList.contains('open')) place(); });
    document.addEventListener('click', function () { menu.classList.remove('open'); });
    wrap.appendChild(btn); document.body.appendChild(menu);   /* on the body, so no header can cover it */
    var t = themeButton();
    if (t && t.parentNode && getComputedStyle(t).position !== 'fixed') t.parentNode.insertBefore(wrap, t.nextSibling);
    else {
      wrap.classList.add('corner'); document.body.appendChild(wrap);
      if (t) { var r = t.getBoundingClientRect(); wrap.style.top = r.top + 'px'; wrap.style.right = 'auto'; wrap.style.left = Math.max(4, r.left - 40) + 'px'; }
    }
  }
  function button() {
    if (root.dataset.embed || !document.body) return;
    if (!btn) build();
    var t = words(), d = dark(), cur = chosen(d) || (d ? DARK[0] : LIGHT[0]);
    btn.title = t.title; btn.setAttribute('aria-label', t.title);
    [].forEach.call(menu.querySelectorAll('[data-w]'), function (e) { e.textContent = t[e.dataset.w]; });
    [].forEach.call(menu.querySelectorAll('.pal-s'), function (o) { o.setAttribute('aria-pressed', o.dataset.c === cur ? 'true' : 'false'); });
    bgIn.value = cur;
    var a = accent() || getComputedStyle(root).getPropertyValue('--accent').trim();
    accIn.value = rgb(a) ? hex(rgb(a)) : '#ff5160';
  }

  new MutationObserver(function () { if (!busy) apply(); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'lang'] });
  if (mq && mq.addEventListener) mq.addEventListener('change', apply);
  function init() { apply(); setTimeout(apply, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('load', init);
  try { apply(); } catch (e) {}
})();
