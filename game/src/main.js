// main.js — boots Stormledger: canvas, daily seed, game loop, sfx cues.

import { newGame, update } from './world.js';
import { render, W, H } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');

const today = new Date().toISOString().slice(0, 10);
const state = newGame(`stormledger-${today}`);
attachInput(state, canvas);

let last = performance.now(), lastPhase = state.phase, reelTick = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(state, dt);
  if (state.phase !== lastPhase) {
    if (state.phase === 'bite') sfx.plunge();
    if (state.phase === 'landed') sfx.landed();
    if (state.phase === 'lost') sfx.snap();
    lastPhase = state.phase;
  }
  if (state.phase === 'fight' && state.reeling && now - reelTick > 90) {
    reelTick = now; sfx.reel();
    if (state.surge > 0) sfx.surge();
  }
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
