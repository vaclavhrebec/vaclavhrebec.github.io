/* Light-mode palettes shared by all the sites (localStorage "palette": vellum, peach, rose, powder).
   The pages keep their own colour variables; this script finds each variable that still holds the old
   page / card / line / ink colour and swaps it for the chosen palette's. Dark mode is never touched. */
(function () {
  var root = document.documentElement;
  var P = {
    vellum: { name: 'Vellum',       bg: '#ece4d3', card: '#fbf8f1', raised: '#f4eee0', deep: '#e4dbc7', line: '#cfc4ac', ink: '#221b12', muted: '#6b5f4b', faint: '#8a7f6a' },
    peach:  { name: 'Peach coral',  bg: '#f3d9cc', card: '#fff8f3', raised: '#fbeee6', deep: '#ecd0c1', line: '#dfbfae', ink: '#2a1c17', muted: '#6e5147', faint: '#947a70' },
    rose:   { name: 'Rose',         bg: '#f0d3d8', card: '#fff7f8', raised: '#fbeaed', deep: '#e8c6cc', line: '#dcb4bc', ink: '#2a1a1e', muted: '#6d4f57', faint: '#937a81' },
    powder: { name: 'Powder blue',  bg: '#cfe2ef', card: '#f7fbfe', raised: '#e8f2f9', deep: '#c2d7e6', line: '#a8c3d6', ink: '#16222c', muted: '#46606f', faint: '#688190' }
  };
  var ORDER = ['vellum', 'peach', 'rose', 'powder'];
  /* old caramel value -> role in the new palette */
  var OLD = { '#c2a07a': 'bg', '#f1e6d1': 'card', '#e9dcc4': 'raised', '#e2d3b7': 'deep', '#a88760': 'line',
              '#1f170f': 'ink', '#4a3a28': 'muted', '#3a2d1e': 'muted', '#6a5439': 'faint', '#7a6a54': 'faint' };
  var VARS = ['--bg', '--bg2', '--bg3', '--surface', '--raised', '--card', '--paper', '--panel', '--panel2', '--soft',
              '--line', '--ink', '--fg', '--muted', '--faint'];
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function dark() { return root.dataset.theme ? root.dataset.theme === 'dark' : !!(mq && mq.matches); }
  function get() { var k = null; try { k = localStorage.getItem('palette'); } catch (e) {} return P[k] ? k : 'vellum'; }
  var busy = false;

  function apply() {
    if (busy) return; busy = true;
    VARS.forEach(function (v) { root.style.removeProperty(v); });
    if (!dark()) {
      var p = P[get()], cs = getComputedStyle(root), set = {};
      VARS.forEach(function (v) {
        var old = cs.getPropertyValue(v).trim().toLowerCase();
        if (OLD[old]) set[v] = p[OLD[old]];
      });
      for (var v in set) root.style.setProperty(v, set[v]);
      var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = p.bg;
    }
    busy = false; button();
  }

  var btn, menu;
  function button() {
    if (root.dataset.embed || !document.body) return;
    if (!btn) {
      var st = document.createElement('style');
      st.textContent = '.pal{position:relative;display:inline-block;align-self:center}.pal.corner{position:fixed;top:12px;right:52px;z-index:50}' +
        '.pal-b{display:inline-grid;place-items:center;width:32px;height:32px;border:1px solid var(--line,#888);border-radius:50%;background:var(--card,transparent);cursor:pointer;padding:0}' +
        '.pal-b{color:inherit}' +
        '.pal-m{position:absolute;right:0;top:38px;display:none;gap:8px;padding:8px;background:var(--card,#fff);border:1px solid var(--line,#888);border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.18);z-index:60}' +
        '.pal.open .pal-m{display:flex}.pal-m button{width:28px;height:28px;border-radius:50%;border:2px solid rgba(0,0,0,.2);padding:0;cursor:pointer}' +
        '.pal-m button[aria-pressed=true]{border-color:#ff5160;box-shadow:0 0 0 2px var(--card,#fff) inset}';
      document.head.appendChild(st);
      var w = document.createElement('span'); w.className = 'pal';
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pal-b'; btn.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.4.2-2.6 1.7-2.6H18a3 3 0 0 0 3-3C21 7.600 17 3 12 3z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10" cy="7.500" r="1"/><circle cx="15" cy="7.500" r="1"/></svg>';
      btn.setAttribute('aria-label', 'Colour palette'); btn.title = 'Colour palette';
      menu = document.createElement('span'); menu.className = 'pal-m';
      ORDER.forEach(function (k) {
        var o = document.createElement('button'); o.type = 'button'; o.style.background = P[k].bg; o.dataset.k = k; o.title = P[k].name; o.setAttribute('aria-label', P[k].name);
        o.addEventListener('click', function () { try { localStorage.setItem('palette', k); } catch (e) {} w.classList.remove('open'); apply(); });
        menu.appendChild(o);
      });
      btn.addEventListener('click', function (e) { e.stopPropagation(); w.classList.toggle('open'); });
      document.addEventListener('click', function () { w.classList.remove('open'); });
      w.appendChild(btn); w.appendChild(menu);
      var t = document.querySelector('[data-theme-toggle], #toggleTheme, #themeBtn, #theme, .theme');
      if (t && t.parentNode && getComputedStyle(t).position !== 'fixed') t.parentNode.insertBefore(w, t.nextSibling);
      else {
        w.classList.add('corner'); document.body.appendChild(w);
        if (t) { var r = t.getBoundingClientRect(); w.style.top = r.top + 'px'; w.style.right = 'auto'; w.style.left = Math.max(4, r.left - 40) + 'px'; w.querySelector('.pal-m').style.right = 'auto'; w.querySelector('.pal-m').style.left = '0'; }
      }
    }
    var k = get(); btn.style.setProperty('--pal-dot', P[k].bg);
    btn.parentNode.style.display = dark() ? 'none' : '';
    [].forEach.call(menu.children, function (o) { o.setAttribute('aria-pressed', o.dataset.k === k ? 'true' : 'false'); });
  }

  new MutationObserver(function (m) { if (!busy) apply(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (mq && mq.addEventListener) mq.addEventListener('change', apply);
  function init() { apply(); setTimeout(apply, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('load', init);
  try { apply(); } catch (e) {}
})();
