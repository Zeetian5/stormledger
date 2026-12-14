// shots.js — stages the four screenshot scenes from real game state:
// storm breach fight, hold-or-sell market, night legend, landed trophy.

import { speciesById } from './species.js';
import { rollMarket } from './world.js';

export function stageShot(state, name) {
  state.t = 3.7;
  if (name === 'cover') {
    // Dusk storm edge at the Storm Mouth: a King Tide Marlin breaching
    // mid-surge, needle in the green, full ledger panel.
    state.spot = 5; state.time = 2; state.stormEvent = true;
    state.rod = 1; state.lure = 1; state.bait = 1;
    state.phase = 'fight';
    state.hooked = { sp: speciesById('kingmarlin'), kg: 16.4 };
    state.tension = 74; state.distance = 21; state.stamina = 0.46;
    state.surge = 0.8; state.splash = 0.92; state.reeling = false;
    state.message = '⚡ SURGE — ease off! The Marlin is breaching, needle in the green.';
  } else if (name === 'market') {
    state.spot = 0; state.time = 2; state.screen = 'market'; state.phase = 'ready';
    // a bucket worth arguing about: sell the spike, hold the dip
    state.held.push(
      { id: 'gildedarowana', kg: 3.4, value: 408 },
      { id: 'pearlsturgeon', kg: 6.1, value: 451 },
      { id: 'moonkoi', kg: 2.4, value: 132 },
    );
    state.market['gildedarowana'] = 1.62; state.marketTrend['gildedarowana'] = 1;
    state.market['embertrout'] = 1.44; state.marketTrend['embertrout'] = 1;
    state.market['stormmackerel'] = 0.68; state.marketTrend['stormmackerel'] = -1;
    state.market['pearlsturgeon'] = 1.31; state.marketTrend['pearlsturgeon'] = 1;
    state.message = 'Sell the Arowana into the spike — hold the Mackerel through the dip.';
  } else if (name === 'night') {
    // Glass Trench at night: the Abyss Lanternfish glowing on the line.
    state.spot = 4; state.time = 3; state.stormEvent = false;
    state.rod = 2; state.lure = 2; state.bait = 2;
    state.phase = 'fight';
    state.hooked = { sp: speciesById('lanternfish'), kg: 1.8 };
    state.tension = 63; state.distance = 17; state.stamina = 0.58;
    state.surge = 0.5; state.splash = 0.8; state.reeling = true;
    state.message = 'The lantern lure burns under the trench — reel steady, keep the needle green.';
  } else if (name === 'landed') {
    state.spot = 5; state.time = 2; state.stormEvent = false;
    state.rod = 2; state.lure = 3; state.bait = 2;
    const entry = { id: 'stormleviathan', kg: 24.6, value: 8364 };
    state.log.push(entry); state.held.push(entry); state.caughtToday++;
    state.lastCatch = entry; state.phase = 'landed'; state.splash = 0.65;
    state.market['stormleviathan'] = 1.0;
    state.message = 'LEGEND LANDED — the Storm Leviathan, inked in gold. Hold or sell?';
  }
  return state;
}
