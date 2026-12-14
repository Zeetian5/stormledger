// world.js — Stormledger rules: cast, bite-reading, tension fight,
// 18-species tables per water/hour, hold-or-sell market, quests, gear.

import { makeRng, clamp } from './random.js';
import { SPECIES, SPOTS, TIMES, RODS, LURES, BAITS, QUESTS, speciesById } from './species.js';

export function newGame(seed = 'stormledger-day1') {
  const rng = makeRng(seed);
  const state = {
    seed, rng, t: 0, day: 1, screen: 'fish',
    spot: 0, time: 2, // Lantern Pier, dusk
    phase: 'ready', // ready|casting|waiting|bite|fight|landed|lost
    castPower: 0, castDir: 1, castQuality: 0,
    bobber: null, nibbleAt: 0, biteAt: 0, strikeWindow: 0, message: 'Hold SPACE / click to charge the cast — release in the gold.',
    hooked: null, tension: 0, distance: 0, stamina: 1, surge: 0, surgeWarn: 0,
    reeling: false, splash: 0, lastCatch: null, lostReason: '',
    coins: 120, held: [], log: [], soldToday: 0, caughtToday: 0,
    rod: 0, lure: 0, bait: 0, owned: { rod:[true], lure:[true], bait:[true] },
    market: {}, marketTrend: {}, quests: QUESTS.map((q) => ({ ...q, done: false })),
    badges: [], accuracy: { casts: 0, strikes: 0, landed: 0 },
    stormEvent: false,
  };
  rollMarket(state, true);
  seedLog(state);
  return state;
}

// The day ledger starts with the morning's ink already in it, so the
// log, day value and market all read as a working harbor from frame one.
function seedLog(state) {
  const morning = [
    ['sunperch', 0.6], ['embertrout', 1.7], ['harborcod', 1.9],
    ['ribbonkoi', 1.1], ['stormmackerel', 2.6], ['coralsnapper', 2.2],
  ];
  for (const [id, kg] of morning) {
    const sp = speciesById(id);
    const entry = { id, kg, value: Math.round(sp.price * kg * priceMult(state, id)) };
    state.log.push(entry);
    state.held.push(entry);
    state.caughtToday++;
  }
}

export function priceMult(state, id) {
  return state.market[id] ?? 1;
}

export function rollMarket(state, first = false) {
  for (const sp of SPECIES) {
    const old = state.market[sp.id] ?? 1;
    const drift = first ? state.rng.range(0.75, 1.65) : clamp(old + state.rng.range(-0.35, 0.4), 0.55, 2.1);
    state.marketTrend[sp.id] = drift >= old ? 1 : -1;
    state.market[sp.id] = Math.round(drift * 100) / 100;
  }
}

export function heldValue(state) {
  return state.held.reduce((sum, e) => sum + Math.round(speciesById(e.id).price * e.kg * priceMult(state, e.id)), 0);
}
export function dayValue(state) {
  return state.log.reduce((sum, e) => sum + e.value, 0);
}

// Which fish can bite here, now — spots and hours genuinely gate tables.
export function biteTable(state) {
  const spot = SPOTS[state.spot].id, time = TIMES[state.time].id;
  const rareBoost = BAITS[state.bait].rare + (state.lure >= 2 ? 0.05 : 0);
  const rows = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spot) || !sp.times.includes(time)) continue;
    let w = Math.pow(0.42, sp.stars - 1) * (1 + rareBoost * sp.stars * 2.2);
    if (sp.legend && state.lure < 3 && state.bait < 3) w *= 0.25;
    rows.push({ sp, w });
  }
  return rows;
}

export function rollFish(state) {
  const rows = biteTable(state);
  if (!rows.length) return speciesById('harborcod');
  let total = rows.reduce((s, r) => s + r.w, 0);
  let roll = state.rng() * total;
  for (const r of rows) { roll -= r.w; if (roll <= 0) return r.sp; }
  return rows[rows.length - 1].sp;
}

// ---- cast / bite / fight -------------------------------------------------

export function startCast(state) {
  if (state.phase !== 'ready') return;
  state.phase = 'casting'; state.castPower = 0; state.castDir = 1;
  state.message = 'Release in the gold sweet spot…';
}

export function releaseCast(state) {
  if (state.phase !== 'casting') return;
  const sweet = 0.72, width = 0.13 + state.rod * 0.02;
  state.castQuality = clamp(1 - Math.abs(state.castPower - sweet) / 0.45, 0, 1);
  state.accuracy.casts++;
  state.phase = 'waiting';
  const biteSpeed = LURES[state.lure].bite * (0.6 + state.castQuality);
  state.nibbleAt = state.t + state.rng.range(0.8, 2.2) / biteSpeed;
  state.biteAt = state.t + state.rng.range(2.6, 5.2) / biteSpeed;
  state.bobber = { x: 300 + state.castPower * 380, dip: 0, ring: 0 };
  state.message = state.castQuality > 0.82 ? 'Perfect cast — right over the deep edge. Watch the bobber…'
    : 'Cast away. Nibbles lie — wait for the plunge.';
}

export function strike(state) {
  if (state.phase === 'bite') {
    const sp = rollFish(state);
    const kg = Math.round(state.rng.range(sp.kg[0], sp.kg[1]) * 10) / 10;
    state.hooked = { sp, kg };
    state.phase = 'fight';
    state.tension = 42; state.distance = 46; state.stamina = 1;
    state.surge = 0; state.surgeWarn = state.t + state.rng.range(1.2, 2.4);
    state.accuracy.strikes++;
    state.message = `Hooked! A ${sp.name} — ease off when it surges.`;
    return 'hooked';
  }
  if (state.phase === 'waiting') {
    state.phase = 'ready'; state.bobber = null;
    state.message = 'Too early — that was only a nibble. Cast again.';
    return 'early';
  }
  return null;
}

export function update(state, dt) {
  state.t += dt;
  if (state.splash > 0) state.splash = Math.max(0, state.splash - dt * 1.4);
  if (state.phase === 'casting') {
    state.castPower += state.castDir * dt * 0.85;
    if (state.castPower > 1) { state.castPower = 1; state.castDir = -1; }
    if (state.castPower < 0) { state.castPower = 0; state.castDir = 1; }
  }
  if (state.phase === 'waiting' && state.bobber) {
    const nibbling = state.t > state.nibbleAt && state.t < state.biteAt;
    state.bobber.dip = nibbling ? Math.max(0, Math.sin(state.t * 9)) * 5 : Math.sin(state.t * 2) * 2;
    if (state.t >= state.biteAt) {
      state.phase = 'bite'; state.strikeWindow = state.t + 0.85;
      state.bobber.dip = 16; state.bobber.ring = 1; state.splash = 0.7;
      state.message = 'PLUNGE! STRIKE NOW!';
    }
  }
  if (state.phase === 'bite' && state.t > state.strikeWindow) {
    state.phase = 'ready'; state.bobber = null;
    state.message = 'It spat the hook. The plunge is the tell — be ready.';
  }
  if (state.phase === 'fight') updateFight(state, dt);
}

function updateFight(state, dt) {
  const sp = state.hooked.sp;
  if (state.t > state.surgeWarn && state.surge <= 0) {
    state.surge = state.rng.range(0.7, 1.3);
    state.surgeWarn = state.t + state.rng.range(1.6, 3.0) / sp.fight;
    state.splash = 1;
  }
  if (state.surge > 0) state.surge -= dt;
  const surging = state.surge > 0;
  const rodPower = RODS[state.rod].power;
  if (state.reeling) {
    state.tension += dt * (surging ? 46 * sp.fight : 17) / (0.8 + state.rod * 0.12);
    state.distance -= dt * 7.5 * rodPower * (surging ? 0.25 : 1);
    state.stamina -= dt * 0.055 * rodPower * (state.tension > 55 && state.tension < 88 ? 1.7 : 1);
  } else {
    state.tension -= dt * 30;
    state.distance += dt * (surging ? 5.5 * sp.fight : 1.1);
    state.stamina += dt * 0.012;
  }
  state.tension = clamp(state.tension, 0, 112);
  state.stamina = clamp(state.stamina, 0, 1);
  if (state.tension >= 100) return loseFish(state, 'The line snapped at full tension. Ease off on the surge.');
  if (state.tension <= 1 && state.distance > 52) return loseFish(state, 'Too slack — it shook the hook free.');
  if (state.distance <= 4 || state.stamina <= 0) return landFish(state);
}

function loseFish(state, reason) {
  state.phase = 'lost'; state.lostReason = reason; state.hooked = null; state.bobber = null;
  state.message = reason;
}

export function landFish(state) {
  const { sp, kg } = state.hooked;
  const value = Math.round(sp.price * kg * priceMult(state, sp.id));
  const entry = { id: sp.id, kg, value };
  state.log.push(entry); state.held.push(entry);
  state.caughtToday++; state.accuracy.landed++;
  state.lastCatch = entry; state.phase = 'landed'; state.splash = 1;
  state.message = `${sp.name} landed — ${kg.toFixed(1)} kg, worth ${value}c at market. Hold or sell?`;
  checkQuests(state);
  return entry;
}

export function checkQuests(state) {
  for (const q of state.quests) {
    if (q.done) continue;
    const hit = q.kind === 'count' ? state.caughtToday >= q.goal
      : q.kind === 'stars' ? state.log.some((e) => speciesById(e.id).stars >= 3)
      : q.kind === 'sold' ? state.soldToday >= q.goal
      : state.log.some((e) => speciesById(e.id).legend);
    if (hit) { q.done = true; state.coins += q.reward; state.badges.push(q.text); }
  }
}

// ---- market / shop / day --------------------------------------------------

export function sellHeld(state, onlyId = null) {
  let total = 0;
  state.held = state.held.filter((e) => {
    if (onlyId && e.id !== onlyId) return true;
    total += Math.round(speciesById(e.id).price * e.kg * priceMult(state, e.id));
    return false;
  });
  state.coins += total; state.soldToday += total;
  checkQuests(state);
  return total;
}

export function buyGear(state, kind, idx) {
  const table = kind === 'rod' ? RODS : kind === 'lure' ? LURES : BAITS;
  const item = table[idx];
  if (!item || state.owned[kind][idx] || state.coins < item.price) return false;
  state.coins -= item.price;
  state.owned[kind][idx] = true;
  state[kind] = idx;
  return true;
}

export function endDay(state) {
  const sold = sellHeld(state);
  state.day++; state.caughtToday = 0; state.soldToday = 0; state.log = [];
  state.quests = QUESTS.map((q) => ({ ...q, done: false }));
  rollMarket(state);
  state.stormEvent = state.rng.chance(0.3);
  if (state.stormEvent) state.time = 4;
  state.phase = 'ready'; state.screen = 'fish';
  state.message = state.stormEvent
    ? `Day ${state.day}: a storm rolls in — legends bite at the Storm Mouth.`
    : `Day ${state.day} dawns. Yesterday's bucket sold for ${sold}c.`;
  return sold;
}

// Headless fight simulation for balance proof: smart reeling reads the
// surge; mashing holds the button down and pays for it.
export function simulateFight(sp, rodIdx, smart, rng) {
  let tension = 42, distance = 46, stamina = 1, surge = 0, nextSurge = rng.range(1.2, 2.4), t = 0;
  const dt = 1 / 30, rodPower = RODS[rodIdx].power;
  while (t < 90) {
    t += dt;
    if (t > nextSurge && surge <= 0) { surge = rng.range(0.7, 1.3); nextSurge = t + rng.range(1.6, 3.0) / sp.fight; }
    if (surge > 0) surge -= dt;
    const surging = surge > 0;
    const reeling = smart ? !(surging && tension > 58) && tension < 92 : true;
    if (reeling) {
      tension += dt * (surging ? 46 * sp.fight : 17) / (0.8 + rodIdx * 0.12);
      distance -= dt * 7.5 * rodPower * (surging ? 0.25 : 1);
      stamina -= dt * 0.055 * rodPower * (tension > 55 && tension < 88 ? 1.7 : 1);
    } else {
      tension -= dt * 30;
      distance += dt * (surging ? 5.5 * sp.fight : 1.1);
      stamina = Math.min(1, stamina + dt * 0.012);
    }
    tension = clamp(tension, 0, 112);
    if (tension >= 100) return 'snapped';
    if (tension <= 1 && distance > 52) return 'shook';
    if (distance <= 4 || stamina <= 0) return 'landed';
  }
  return 'timeout';
}
