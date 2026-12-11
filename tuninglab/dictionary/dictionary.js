/* Tuning Lab — the dictionary page: search, categories, click a term to open its explanation. */
(function () {
  'use strict';
  const {t, h, $} = window.LAB;
  const G = window.GLOSSARY, CATS = [['measure', 'Measuring and sound'], ['ivl', 'Commas and small intervals'], ['sys', 'Tuning systems'], ['theory', 'Theory and history'], ['greek', 'Greek theory'], ['proposal', 'Proposals and treatises'], ['instr', 'Instruments']];
  let cat = 'all', q = '';
  const open = new Set();
  const L = () => (window.LAB.lang in G[0].l ? window.LAB.lang : 'en');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const byId = id => G.find(x => x.id === id);
  const term = x => x.l[L()][0], def = x => x.l[L()][1];
  const href = room => { const u = new URL('../' + room, location.href); if (window.LAB.lang !== 'en') u.searchParams.set('lang', window.LAB.lang); return u.pathname + u.search + u.hash; };

  function render() {
    const list = $('#list'), lang = L();
    list.textContent = '';
    const hits = G.filter(x => (cat === 'all' || x.cat === cat) && (!q || norm(term(x) + ' ' + def(x) + ' ' + x.l.en[0]).includes(norm(q))));
    $('#count').textContent = hits.length + ' / ' + G.length;
    if (!hits.length) { list.append(h('p', {class: 'note nofold', text: t('No term found.')})); return; }
    CATS.forEach(([k, label]) => {
      const items = hits.filter(x => x.cat === k).sort((a, b) => term(a).localeCompare(term(b), lang));
      if (!items.length) return;
      list.append(h('div', {class: 'dgroup', text: t(label)}));
      items.forEach(x => {
        const isOpen = open.has(x.id);
        const body = h('div', {class: 'dbody', hidden: !isOpen},
          h('p', {class: 'nofold', text: def(x)}),
          h('div', {class: 'dlinks'},
            x.room ? h('a', {class: 'hear', href: href(x.room), text: t('Hear it') + ' →'}) : null,
            x.see.length ? h('span', {text: t('Related terms') + ':'}) : null,
            x.see.map(id => byId(id)).filter(Boolean).map(r => h('button', {type: 'button', class: 'chipb', text: term(r), onclick: () => show(r.id)}))));
        const btn = h('button', {type: 'button', 'aria-expanded': isOpen, id: 'b-' + x.id, onclick: () => { toggle(x.id); }}, term(x));
        list.append(h('div', {class: 'dterm', id: x.id}, btn, body));
      });
    });
  }
  function toggle(id, force) {
    const on = force != null ? force : !open.has(id);
    on ? open.add(id) : open.delete(id);
    const root = document.getElementById(id);
    if (!root) return;
    root.querySelector('button').setAttribute('aria-expanded', on);
    root.querySelector('.dbody').hidden = !on;
    if (on && history.replaceState) history.replaceState(null, '', '#' + id);
  }
  function show(id) {
    if (!document.getElementById(id)) { cat = 'all'; q = ''; $('#q').value = ''; drawCats(); render(); }
    toggle(id, true);
    const el = document.getElementById(id); if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  function drawCats() {
    const box = $('#cats'); box.textContent = '';
    [['all', 'All'], ...CATS].forEach(([k, label]) => box.append(h('button', {type: 'button', 'aria-pressed': cat === k, text: t(label), onclick: () => { cat = k; drawCats(); render(); }})));
  }
  $('#q').addEventListener('input', e => { q = e.target.value.trim(); render(); });
  $('#openAll').addEventListener('click', () => { const all = document.querySelectorAll('.dterm').length && open.size < document.querySelectorAll('.dterm').length; document.querySelectorAll('.dterm').forEach(n => toggle(n.id, all)); $('#openAll').textContent = t(all ? 'Close all' : 'Open all'); });
  window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (byId(id)) show(id); });
  drawCats(); render();
  if (byId(location.hash.slice(1))) show(location.hash.slice(1));
  window.LAB.onLang(() => { drawCats(); render(); $('#q').placeholder = t('Search a term'); $('#openAll').textContent = t('Open all'); });
  $('#q').placeholder = t('Search a term');
})();
