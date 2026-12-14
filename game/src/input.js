// input.js — keyboard + mouse: charge/release cast, strike the plunge,
// hold to reel, waters 1-6, T hour, M market, S sell, B shop, N day.

import { startCast, releaseCast, strike, sellHeld, buyGear, endDay } from './world.js';
import { RODS, LURES, BAITS } from './species.js';
import { sfx } from './audio.js';

export function attachInput(state, canvas) {
  let pressAt = 0;
  const press = () => {
    pressAt = performance.now();
    if (state.screen !== 'fish') return;
    if (state.phase === 'ready' || state.phase === 'landed' || state.phase === 'lost') {
      state.phase = 'ready'; startCast(state);
    } else if (state.phase === 'bite' || state.phase === 'waiting') {
      const r = strike(state);
      if (r === 'hooked') sfx.hook();
    } else if (state.phase === 'fight') {
      state.reeling = true;
    }
  };
  const release = () => {
    if (state.phase === 'casting') { releaseCast(state); sfx.cast(); }
    state.reeling = false;
  };
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); press(); }
    else if (k >= '1' && k <= '6') { state.spot = Number(k) - 1; state.message = 'New water. Different fish wake here.'; }
    else if (k === 't') { state.time = (state.time + 1) % 5; state.message = 'The hour turns — the table changes with it.'; }
    else if (k === 'm') state.screen = state.screen === 'market' ? 'fish' : 'market';
    else if (k === 's' && state.screen === 'market') { const got = sellHeld(state); state.message = `Bucket sold for ${got}c.`; sfx.coin(); }
    else if (k === 'b') cycleShop(state);
    else if (k === 'n') { endDay(state); if (state.stormEvent) sfx.thunder(); }
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') release(); });
  canvas.addEventListener('mousedown', press);
  window.addEventListener('mouseup', release);
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); press(); }, { passive: false });
  canvas.addEventListener('touchend', (e) => { e.preventDefault(); release(); }, { passive: false });
}

// B buys the next affordable upgrade across rod/lure/bait, cheapest first.
function cycleShop(state) {
  const options = [];
  [['rod', RODS], ['lure', LURES], ['bait', BAITS]].forEach(([kind, table]) => {
    table.forEach((item, idx) => {
      if (!state.owned[kind][idx]) options.push({ kind, idx, item });
    });
  });
  options.sort((a, b) => a.item.price - b.item.price);
  const next = options.find((o) => o.item.price <= state.coins);
  if (next && buyGear(state, next.kind, next.idx)) {
    state.message = `Bought the ${next.item.name} — ${next.item.note}.`;
    sfx.coin();
  } else if (options.length) {
    state.message = `Next upgrade: ${options[0].item.name} for ${options[0].item.price}c. Sell fish to afford it.`;
  } else {
    state.message = 'Tackle box complete — legend-ready.';
  }
}
