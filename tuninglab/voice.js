/* Tuning Lab — the singing voice (Cantor, the singer of Cantare) for every room. It sings each note on an open "a" without
   vibrato, so that commas and beats stay audible. While the singers are being fetched the notes wait and then sound
   together; only where a browser cannot run the voice does the synthesised tone of the room stand in. */
(function () {
  'use strict';
  const SRC = new URL('../gym/cantare/js/cantor.js', document.currentScript.src).href;
  let mod = null, state = 'idle', loading = null, count = 0, epoch = 0;
  const whoFor = midi => (midi >= 67 ? 'soprano' : midi >= 60 ? 'alto' : midi >= 50 ? 'tenor' : 'bass');
  const midiOf = f => 69 + 12 * Math.log2(f / 440);
  /* fetch the singers; resolves to true when they can sing */
  function load(ctx) {
    if (!loading) {
      state = 'loading';
      const all = import(SRC).then(async m => {
        if (!(await m.attach(ctx, [ctx.destination]))) return false;
        await m.load(m.SINGERS); mod = m;
        return m.SINGERS.every(s => m.ready(s));
      }).catch(() => false);
      loading = Promise.race([all, new Promise(r => setTimeout(() => r(false), 45000))]).then(ok => {
        state = ok ? 'ready' : 'failed';
        if (!ok) loading = null; /* the next note may try again */
        return ok;
      });
    }
    return loading;
  }
  function sing(ctx, freq, o) {
    const key = 'lab' + (++count), at = Math.max(ctx.currentTime, o.at || 0), midi = midiOf(freq), held = o.dur == null || !isFinite(o.dur);
    mod.note({ key, voice: whoFor(midi), pan: o.pan || 0, at, end: held ? at + 3600 : at + Math.max(.12, o.dur), live: held, midi, a4: 440,
      level: (o.vol == null ? .14 : o.vol) * 1.2, dyn: 1, steady: true, syl: { on: [], v: 'a', co: [] }, tied: false, last: true });
    return { off() { mod.release(key); }, set(f) { mod.retune(key, at, midiOf(f)); } };
  }
  /* one sung note; other(opts) makes the room's own tone, for browsers without the voice. Returns {off(), set(freq)} */
  function tone(ctx, freq, o, other) {
    if (state === 'ready') return sing(ctx, freq, o);
    if (state === 'failed') return other(freq, o);
    const asked = ctx.currentTime, mine = epoch;
    let real = null, gone = false, f = freq;
    load(ctx).then(ok => {
      if (gone || mine !== epoch) return;
      const p = Object.assign({}, o, { at: Math.max(asked, o.at || 0) + (ctx.currentTime - asked) + .03 });
      real = ok ? sing(ctx, f, p) : other(f, p);
    });
    return { off(w) { gone = true; if (real) real.off(w); }, set(x, g) { f = x; if (real) real.set(x, g); } };
  }
  function silence() { epoch++; if (mod) mod.silence(); }
  window.LABVOICE = { load, tone, silence, get ready() { return state === 'ready'; } };
})();
