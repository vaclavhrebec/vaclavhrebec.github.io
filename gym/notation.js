/* Notation of the Gym's pages: the title sung on its own vowels, the red initials with their incipits, the chant of
   the day, and a plain organ tone to hear them. Shapes: Bravura (Steinberg, SIL Open Font License).
   Pitches are diatonic steps (C4 = 28), y is measured in staff spaces. */
(function () {
  'use strict';
  const G = {"C": "M223 557C216 557 210 557 210 540V313C208 295 205 276 180 276H59C49 276 37 283 34 309V783C34 800 28 800 21 800H13C6 800 0 800 0 783V-783C0 -800 6 -800 13 -800H21C28 -800 34 -800 34 -783V-307C36 -289 40 -269 64 -269H180C205 -269 208 -289 210 -307V-544C210 -561 216 -561 223 -561H232C238 -561 244 -561 244 -544V540C244 557 238 557 232 557ZM210 113C210 98 202 78 185 78H64C40 78 36 97 34 115V151C40 174 51 174 58 174H183C193 174 204 171 210 151ZM210 -136C207 -162 195 -169 185 -169H64C40 -169 36 -150 34 -132V-110C35 -94 39 -77 56 -73H183C204 -73 209 -92 210 -110Z", "F": "M485 121C487 125 488 128 488 132C488 151 428 249 417 265L411 273V581C411 586 406 591 401 591H388C382 591 378 586 378 581V284C370 280 362 271 354 255L274 115C273 109 268 105 268 99C268 89 320 0 327 -11C330 -15 331 -18 331 -20C331 -22 330 -24 327 -28C327 -28 327 -29 272 -126C270 -131 268 -136 268 -142C268 -147 269 -152 272 -156C280 -166 334 -260 342 -272L347 -280V-1059C347 -1065 351 -1069 357 -1069H370C375 -1069 380 -1065 380 -1059V-285C387 -280 395 -272 404 -258C417 -238 486 -127 486 -105C486 -99 485 -90 479 -81C466 -60 430 5 430 5C428 9 426 12 426 16C426 19 427 22 429 26ZM328 135 367 201 429 97 389 29ZM216 180C210 180 205 179 204 166C202 147 198 127 174 127H57C48 127 36 134 33 160V170C33 176 27 180 21 180H12C5 180 0 176 0 170V-176C0 -181 5 -186 12 -186H21C27 -186 33 -181 33 -176V-158C38 -135 49 -135 56 -135H177C187 -135 197 -138 204 -158V-944C204 -962 209 -962 216 -962H224C231 -962 236 -962 236 -944V161C236 178 231 180 224 180ZM57 -53C48 -53 36 -46 33 -20V22C38 45 49 45 56 45H177C187 45 197 42 204 22V-16C202 -34 198 -53 174 -53ZM389 -206 328 -100 367 -34 429 -138Z", "B": "M315 172H306C300 172 295 167 295 161V136H30V161C30 167 26 172 20 172H11C5 172 0 167 0 161V-160C0 -166 5 -171 11 -171H20C26 -171 30 -166 30 -160V-135H295V-160C295 -166 300 -171 306 -171H315C320 -171 325 -166 325 -160V161C325 167 320 172 315 172ZM295 74V-74H30V74Z", "S": "M170 181C168 184 165 185 162 185C158 184 156 183 154 181L2 7C1 4 0 2 0 0C0 -4 1 -5 2 -7L154 -181C156 -183 159 -184 162 -184C165 -184 168 -183 170 -181L318 -7C319 -5 320 -3 320 0C320 2 319 5 318 7ZM185 -117 60 27 140 118 260 -27Z", "M": "M318 7 178 178V876C178 881 173 886 167 886H158C152 886 148 881 148 876V178L2 7C0 5 0 2 0 0C0 -3 0 -5 2 -7L154 -181C156 -183 159 -184 162 -184C165 -184 168 -183 170 -181L318 -7C319 -5 320 -3 320 0C320 2 319 5 318 7ZM185 -117 60 27 140 118 260 -27Z", "N": "M316 -141C325 -141 332 -134 332 -125V125C332 133 325 141 316 141H16C8 141 0 133 0 125V-125C0 -134 8 -141 16 -141Z", "U": "M10 75C6 69 1 59 1 52C1 46 4 42 15 42C26 42 37 56 45 66C54 78 63 90 73 101C80 109 85 114 89 114C93 114 96 110 100 102L164 8C167 3 172 1 178 1C183 1 189 3 192 6C197 13 259 96 266 104C270 108 273 110 275 110C278 110 280 107 283 102C288 96 339 16 349 6C354 1 359 0 365 0C372 0 378 2 381 6C388 14 601 367 611 382C613 385 614 389 614 392C614 401 603 411 594 411C593 411 581 405 576 400C568 390 425 148 413 133C410 130 409 130 409 129C404 122 401 119 399 119C398 119 397 121 396 123L390 132C384 141 342 230 332 241C327 246 323 248 318 248C313 248 308 246 304 241C296 232 246 145 237 134C232 127 227 124 223 124C218 124 214 129 211 134C205 142 154 225 149 234C149 244 135 247 128 248C123 248 120 246 115 239C108 232 103 222 98 214C77 182 57 150 37 118Z", "f": "M0 -54C7 -77 18 -85 18 -85C81 -146 175 -151 191 -151C203 -151 205 -146 205 -145V55C205 88 188 104 156 126C123 146 87 151 73 152C60 152 59 146 59 143V101C59 75 68 74 68 74L110 50C142 33 186 1 186 -36C186 -69 164 -71 158 -71C112 -71 66 -39 38 -6C29 3 27 9 27 12C27 12 30 354 30 374C30 395 30 412 18 413C2 413 0 390 0 377Z", "E": "M302 221C515 221 558 63 568 25C569 22 569 19 570 18C577 4 581 -3 591 -3C600 -3 605 1 605 11C605 14 605 17 604 21C542 327 333 329 304 329C272 329 65 327 4 21C3 17 3 13 3 10C3 0 8 -3 16 -3C25 -3 30 4 36 18C37 19 38 23 39 27C51 68 96 221 302 221ZM358 52C358 81 333 106 303 106C274 106 249 81 249 52C249 22 274 -3 303 -3C333 -3 358 22 358 52Z", "G": "M116 0C134 0 142 9 153 21C176 45 214 99 214 166V171C212 240 153 265 122 283C110 283 92 299 92 312C92 332 110 370 133 370C146 370 162 363 181 358C186 357 190 356 195 356C229 356 258 390 258 423C258 448 240 471 195 471C143 471 103 431 83 417C64 404 6 337 0 267V260C0 198 62 195 109 156C130 139 136 126 136 116C136 102 124 92 116 79C108 65 99 40 99 22C99 9 104 0 116 0ZM42 83C19 83 0 64 0 41C0 19 19 0 42 0C64 0 83 19 83 41C83 64 64 83 42 83ZM244 83C221 83 203 64 203 41C203 19 221 0 244 0C267 0 285 19 285 41C285 64 267 83 244 83Z", "r": "M48 109C48 118 41 125 32 125H16C7 125 0 118 0 109V16C0 7 7 0 16 0H32C41 0 48 7 48 16Z"};
  const K = 250, cv = document.createElement('canvas').getContext('2d');
  const tw = (s, px) => { cv.font = px + 'px Cardo'; return cv.measureText(s).width; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const gl = (n, x, y, sp, c = 'nt', e = '') => `<path class="${c}" ${e} transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${sp / K} ${-sp / K})" d="${G[n]}"/>`;
  const lines = (x1, x2, y, sp, n) => { let d = ''; for (let i = 0; i < n; i++) d += `M${x1.toFixed(1)} ${(y + i * sp).toFixed(1)}H${x2.toFixed(1)}`; return `<path class="st" stroke-width="${Math.max(1, sp * .1).toFixed(2)}" d="${d}"/>`; };
  const bar = (x, y1, y2, w) => `<path class="nt" d="M${x} ${y1}h${w}V${y2}h${-w}z"/>`;
  const svg = (w, h, o) => `<svg class="nota" aria-hidden="true" width="${w}" height="${h.toFixed(1)}">${o}</svg>`;

  /* ---- the title: ut re mi fa sol la = C D E F G A, one note over each vowel; the custos shows the chant's first note */
  const VOW = { a: 26, e: 22, i: 23, y: 23, o: 25, u: 21 };
  let titleNotes = [];
  function title(box, text, next) {
    const w = box.clientWidth; if (!w) return;
    const cl = .62, k0 = text.lastIndexOf(' '), rows = w > 700 ? [text] : [text.slice(0, k0), text.slice(k0 + 1)];
    const fs = w / (tw(rows[0], 100) / 100 + cl + .32), sp = fs * .135, top = sp * 1.6, H = top + sp * 4 + fs; let o = '', k = 0; titleNotes = [];
    while (next > 27) next -= 7; while (next < 17) next += 7;
    rows.forEach((r, ri) => {
      const y = ri * H + top, Y = p => y + (26 - p) * sp / 2, x0 = cl * fs, end = ri ? x0 + tw(r, fs) + sp * 4.2 : w;
      o += lines(0, end, y, sp, 5) + gl('F', sp * .6, Y(24), sp);
      [...r].forEach((c, i) => {
        const p = VOW[c.toLowerCase()]; if (p === undefined) return;
        const a = tw(r.slice(0, i), fs), b = tw(r.slice(0, i + 1), fs);
        o += gl('B', x0 + (a + b) / 2 - sp * .65, Y(p), sp, 'nt', `data-h="${k++}"`); titleNotes.push(p);
      });
      o += gl('U', end - sp * 2.5, Y(ri < rows.length - 1 ? 23 : next), sp, 'ru');
      o += `<text x="${x0}" y="${y + sp * 4 + fs * .86}" font-size="${fs}" class="nt">${esc(r)}</text>`;
    });
    box.querySelector('.nota')?.remove(); box.insertAdjacentHTML('beforeend', svg(w, H * rows.length, o));
  }

  /* ---- the rooms: a red initial, an incipit, and the rest of the name as the text under the staff */
  const ROOM = {
    cantare: { ln: 4, top: 28, cl: 'C', cp: 28, lig: 1, cu: 25, m: [['N', 22], ['N', 26, 1.8], ['N', 27, 1.33], ['N', 25, 1.8], ['N', 26, 2.2], ['N', 27, 1.33], ['N', 29, 1.8], ['N', 28, 2.2], ['N', 27, 1.33], ['N', 26, 1.33], ['N', 25, 1.33], ['N', 26, 1.33]] },
    canon: { ln: 5, top: 32, cl: 'C', cp: 28, m: [['r', 29], ['M', 32, 2.2], ['M', 32], ['M', 31, 2.6, 'G'], ['M', 32], ['M', 30], ['S', 29], ['r', 29, 3.4], ['M', 29, 2], ['M', 30, 2.6, 'f'], ['M', 29], ['M', 27], ['M', 28], ['M', 29]] },
    hand: { ln: 5, top: 26, cl: 'F', cp: 24, cu: 25, m: [['S', 21], ['S', 22], ['S', 23], ['S', 24], ['S', 25], ['S', 26]] },
    ear: { ln: 5, top: 32, cl: 'C', cp: 28, m: [['B', 26], ['B', 30, 4.4], ['B', 25, 6.4], ['B', 31, 4.4, 'E']] }
  };
  function incipit(box) {
    let t = box.querySelector('.vh');
    if (!t) { t = document.createElement('span'); t.className = 'vh'; while (box.firstChild) t.appendChild(box.firstChild); box.appendChild(t); }
    if (!t.dataset.w) { t.dataset.w = 1; new MutationObserver(() => incipit(box)).observe(t, { childList: true, characterData: true, subtree: true }); }
    const r = ROOM[box.dataset.room], name = t.textContent.trim().replace(/\s+/g, ' '), compact = box.dataset.compact !== undefined;
    let sp, w;
    if (compact) { sp = innerWidth < 640 ? 3.9 : 4.7; w = 0; }
    else { w = Math.min(box.clientWidth, 760); if (!w) return; sp = Math.min(11, w / 36); }
    const is = sp * 9.6, iw = tw(name[0], is * 1.12) + sp * .5, rest = name.slice(1); let fs = sp * (compact ? 4.3 : 3.3);
    if (compact) w = Math.ceil(iw + sp * .5 + tw(rest, fs)); else fs = Math.min(fs, (w - iw - sp * .5) / (tw(rest, 100) / 100));
    const y = sp * (compact ? 2.5 : 2.6), Y = p => y + (r.top - p) * sp / 2, h = sp * (r.ln - 1), by = y + sp * 7.7;
    let o = lines(iw, w, y, sp, r.ln) + gl(r.cl, iw + sp * .6, Y(r.cp), sp), x = iw + sp * 3.6;
    const tot = r.m.reduce((a, n, k) => a + (k ? (n[2] || 2.6) : 0), 0) * sp, f = r.lig ? 1 : Math.min(1.25, (w - x - sp * 4) / tot);
    r.m.forEach((n, k) => {
      if (k) x += (n[2] || 2.6) * sp * f;
      if (r.lig && n[2] === 1.33) { const a = Y(n[1]), d = Y(r.m[k - 1][1]); o += bar(x - sp * .06, Math.min(a, d) - sp * .25, Math.max(a, d) + sp * .25, sp * .12); }
      o += n[0] === 'M' && Y(n[1]) < y + h / 2 ? `<g transform="rotate(180 ${x + sp * .62} ${Y(n[1])})">${gl('M', x, Y(n[1]), sp)}</g>` : gl(n[0], x, Y(n[1]), sp);
      if (n[3]) o += gl(n[3], x - (n[3] === 'E' ? sp * .75 : -sp * .1), y - sp * .9, sp, 'ru');
    });
    o += r.cu ? gl('U', w - sp * 2.5, Y(r.cu), sp, 'ru') : bar(w - sp * .8, y, y + h, sp * .13) + bar(w - sp * .4, y, y + h, sp * .4);
    o += `<text class="ru" x="0" y="${by}" font-size="${is * 1.12}">${esc(name[0])}</text><text class="nt" x="${iw + sp * .5}" y="${by}" font-size="${fs}">${esc(rest)}</text>`;
    box.querySelector('.nota')?.remove(); box.insertAdjacentHTML('beforeend', svg(w, by + sp * (compact ? 1.3 : 1.2), o));
  }

  /* ---- a chant on four lines, black square notes. No ledger lines: where the melody goes beyond the staff the clef changes
     with the next line. Long chants show their beginning; the custos points on. */
  function parse(c) {
    let end = c.s.length; const dv = {};
    for (const [i, k] of c.d || []) { if (k === '::' && i >= 24) { end = Math.min(end, i + 1); break; } dv[i] = k === '::' ? ':' : k; } /* a double bar right after the intonation does not end the chant */
    const g = [];
    c.lyr.split(' ').slice(0, end).forEach((w, i) => {
      if (w === '.' && g.length) g[g.length - 1].n.push(i);
      else { w = w.replace(/_/g, ''); if (w === '.') w = ''; const h = /-$/.test(w); g.push({ t: w.replace(/-$/, ''), h, n: [i] }); }
      if (dv[i]) g[g.length - 1].d = dv[i];
    });
    for (let i = Math.min(end, c.lyr.split(' ').length); i < end; i++) g[g.length - 1].n.push(i);
    const out = [];
    g.forEach(q => { /* a long melisma may break over the line, and wherever it would leave the staff */
      let part = []; const push = last => { out.push({ t: out.cut === q ? '' : q.t, h: last && q.h, n: part, d: last ? q.d : null, hold: !last }); out.cut = q; part = []; };
      q.n.forEach((i, k) => { const s = part.concat(i).map(j => c.s[j]); if (part.length && (part.length >= 9 || !fit(Math.min(...s), Math.max(...s)))) push(false); part.push(i); });
      push(true);
    });
    return { g: out, end };
  }
  /* the bottom line b of a staff that holds lo…hi without ledger lines: an F clef on line 24 or a C clef on line 28 */
  function fit(lo, hi, prev) {
    const ok = [20, 22, 24, 26, 18, 28].filter(b => b - 1 <= lo && hi <= b + 7);
    return ok.includes(prev) ? prev : ok.length ? ok.reduce((a, b) => Math.abs(b + 3 - (lo + hi) / 2) < Math.abs(a + 3 - (lo + hi) / 2) ? b : a) : 0;
  }
  function chant(box, c, maxRows) {
    const w = box.clientWidth; if (!w) return 0;
    const { g, end } = parse(c), sp = w < 500 ? 8.6 : Math.min(12.6, w / 50), fs = sp * (w < 500 ? 1.95 : 1.8), st = 1.328 * sp, cw = sp * 3;
    const first = g.find(q => q.t) || g[0], ini = (first.t.match(/\p{L}/u) || ['']) [0], all = c.s.slice(0, end), whole = fit(Math.min(...all), Math.max(...all));
    first.t = first.t.slice(first.t.indexOf(ini) + 1);
    for (let i = g.indexOf(first); i < g.length; i++) { g[i].t = g[i].t.toLowerCase(); if (g[i].t && !g[i].h && !g[i].hold) break; } /* books print the first word in capitals */
    g.forEach(q => { if (/\p{Lu}{2}/u.test(q.t)) q.t = q.t.toLowerCase(); });
    const is = sp * 7.4, iw = ini ? tw(ini.toUpperCase(), is) + sp * .9 : 0; let rows = [], cur = null, x = 0;
    const open = () => { cur = { q: [], lo: 99, hi: 0 }; x = cw + (rows.length ? 0 : iw); rows.push(cur); };
    open();
    g.forEach(q => {
      q.w = Math.max(q.n.length * st + (q.hold ? 0 : sp * .75), q.t ? tw(q.t, fs) + (q.h ? sp * .95 : sp * .8) : 0) + (q.d ? sp * 1.1 : 0);
      const p = q.n.map(i => c.s[i]), lo = Math.min(cur.lo, ...p), hi = Math.max(cur.hi, ...p);
      if (cur.q.length && (x + q.w > w - sp * 3 || !fit(lo, hi))) { open(); cur.lo = Math.min(...p); cur.hi = Math.max(...p); } else { cur.lo = lo; cur.hi = hi; }
      cur.q.push(q); x += q.w;
    });
    const more = rows.length > maxRows ? rows[maxRows].q[0].n[0] : null; if (more !== null) rows = rows.slice(0, maxRows);
    const RH = sp * 10, Y0 = sp * 2; let o = '', prev = whole || 0, played = 0;
    rows.forEach((r, ri) => {
      const b = whole || fit(r.lo, r.hi, prev) || 22; prev = b;
      const y = Y0 + ri * RH, Y = p => y + (b + 6 - p) * sp / 2, last = ri === rows.length - 1 && more === null, x0 = ri ? 0 : iw;
      let x = x0 + cw; const nat = r.q.reduce((a, q) => a + q.w, 0), slack = last ? 0 : Math.min(sp * 2.4, (w - sp * 3 - x - nat) / r.q.length), X2 = last ? x + nat + sp * 1.1 : Math.min(w, x + nat + slack * r.q.length + sp * 3);
      o += lines(x0, X2, y, sp, 4);
      if (!ri && ini) o += `<text class="ru" x="0" y="${y + sp * 3.75}" font-size="${is}">${esc(ini.toUpperCase())}</text>`;
      o += b <= 20 ? gl('F', x0 + sp * .35, Y(24), sp) : gl('C', x0 + sp * .45, Y(28), sp);
      r.q.forEach(q => {
        q.n.forEach((i, k) => {
          const p = c.s[i], nx = x + k * st; played = i + 1;
          if (k && c.s[q.n[k - 1]] !== p) { const a = Y(p), d = Y(c.s[q.n[k - 1]]); o += bar(nx - sp * .06, Math.min(a, d) - sp * .25, Math.max(a, d) + sp * .25, sp * .12); }
          if (c.a && c.a[i] === 'b') o += gl('f', nx + sp * .2, Y(p) - sp * 1.2, sp * .72, 'ru');
          o += gl('N', nx, Y(p), sp, 'nt', `data-c="${i}"`);
        });
        if (q.t) o += `<text class="nt" x="${x}" y="${y + sp * 6.5}" font-size="${fs}">${esc(q.t)}</text>`;
        if (q.h) { const a = x + tw(q.t, fs), z = x + q.w + slack; o += `<text class="nt" x="${(a + z) / 2 - tw('-', fs) / 2}" y="${y + sp * 6.5}" font-size="${fs}">-</text>`; }
        x += q.w + slack;
        if (q.d) { const bx = x - sp * .95 - slack / 2, m = { ',': [-.5, .5], ';': [.5, 2.5], ':': [0, 3] }[q.d] || [0, 3]; o += bar(bx, y + m[0] * sp, y + m[1] * sp, sp * .13); }
      });
      if (last) o += bar(X2 - sp * .75, y, y + 3 * sp, sp * .13) + bar(X2 - sp * .35, y, y + 3 * sp, sp * .35);
      else { const nx = rows[ri + 1]; let p = c.s[nx ? nx.q[0].n[0] : more]; while (p > b + 8) p -= 7; while (p < b - 2) p += 7; o += gl('U', X2 - sp * 2.45, Y(p), sp * .95, 'ru'); }
    });
    box.innerHTML = svg(w, Y0 + rows.length * RH - sp * 2, o);
    return played;
  }

  /* ---- sound */
  let ac, timers = [], playing = null, done = null;
  const HZ = p => 146.83 * 2 ** (([0, 2, 4, 5, 7, 9, 11][p % 7] + 12 * Math.floor(p / 7) - 38) / 12);
  const off = () => document.querySelectorAll('.nota .on').forEach(e => e.classList.remove('on'));
  function stop() {
    timers.forEach(clearTimeout); timers = []; if (playing) playing.gain.setTargetAtTime(0, ac.currentTime, .03);
    playing = null; off(); const d = done; done = null; if (d) d();
  }
  function play(ns, attr, end) { /* ns: [step, seconds, flat, index] */
    stop(); ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); done = end || null;
    const out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); playing = out; let at = ac.currentTime + .06, ms = 60;
    ns.forEach(([p, d, fl, i]) => {
      const f = HZ(p) * (fl ? 2 ** (-1 / 12) : 1);
      [[1, .3], [2, .16], [3, .05], [4, .04]].forEach(([h, a]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * h; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(a, at + .03); g.gain.setValueAtTime(a, at + d - .04); g.gain.linearRampToValueAtTime(0, at + d + .02); o.connect(g).connect(out); o.start(at); o.stop(at + d + .05); });
      timers.push(setTimeout(() => { off(); document.querySelectorAll(`[${attr}="${i}"]`).forEach(e => e.classList.add('on')); }, ms)); at += d; ms += d * 1000;
    });
    timers.push(setTimeout(stop, ms + 60));
  }
  function playChant(c, n, end) {
    const e = Math.min(n, parse(c).end), dv = Object.fromEntries(c.d || []);
    /* modes 3, 4, 7 and 8: a fa super la is written above the note but B mi is sung */
    const mi = /mode [3478]/.test(c.desc || '');
    play(c.s.slice(0, e).map((p, i) => [p, dv[i] || i === e - 1 ? .95 : .42, c.a && c.a[i] === 'b' && !mi, i]), 'data-c', end);
  }
  const playTitle = () => play(titleNotes.map((p, i) => [p, i === titleNotes.length - 1 ? 1.3 : .62, false, i]), 'data-h');

  const redraws = [], ready = document.fonts ? Promise.all([document.fonts.load('40px Cardo'), document.fonts.load('40px Cardo', 'ř')]).catch(() => {}) : Promise.resolve();
  const incipits = () => document.querySelectorAll('.incipit[data-room]').forEach(incipit);
  let lw = 0; const all = () => { incipits(); redraws.forEach(f => f()); };
  ready.then(() => { lw = innerWidth; all(); addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; all(); } }); });
  window.GYM_NOTA = { title, chant, playChant, playTitle, stop, playing: () => !!playing, onDraw: f => { redraws.push(f); ready.then(f); }, svg, lines, bar };
})();
