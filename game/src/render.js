// render.js — the painterly storm harbor and the dense ledger panel.
// Scene left (852px), stacked side panel right, tension gauge below.

import { TAU, clamp, grainField, makeRng } from './random.js';
import { SPOTS, TIMES, SPECIES, RODS, LURES, BAITS, speciesById } from './species.js';
import { heldValue, dayValue, priceMult } from './world.js';
import { rr, plate, text, stars, drawFish, drawAngler, drawLantern, drawCrate, drawBarrel, drawBasket, drawGull, splashBurst } from './art.js';

export const W = 1280, H = 800, SCENE_W = 852, WATER_Y = 468;
const grain = grainField('stormledger-grain', 900);
const foam = grainField('stormledger-foam', 260);

const SKIES = {
  dawn:  { top:'#3d4a7a', mid:'#c96a6a', low:'#f6c177', sun:'#ffd9a0', sea:'#2e6b7a', deep:'#173f52', cloud:'rgba(90,70,110,0.55)' },
  noon:  { top:'#2e7fc4', mid:'#6fc3df', low:'#d9f2f2', sun:'#fff6d8', sea:'#2a8ca8', deep:'#175d7a', cloud:'rgba(255,255,255,0.75)' },
  dusk:  { top:'#2c2a55', mid:'#8c4a6e', low:'#f08a4b', sun:'#ffb84d', sea:'#27556e', deep:'#122f47', cloud:'rgba(60,40,80,0.6)' },
  night: { top:'#0b1430', mid:'#1d2b52', low:'#33507a', sun:'#e8eefc', sea:'#16324e', deep:'#081a2e', cloud:'rgba(20,30,60,0.65)' },
  storm: { top:'#33465e', mid:'#5d7d94', low:'#c8b490', sun:'#cfdce8', sea:'#2c4f63', deep:'#12293c', cloud:'rgba(28,36,52,0.8)' },
};

export function render(ctx, state) {
  const sky = SKIES[TIMES[state.time].id];
  drawScene(ctx, state, sky);
  drawPanel(ctx, state);
  drawBanner(ctx, state);
  drawGauge(ctx, state);
  if (state.screen === 'market') drawMarket(ctx, state);
  if (state.phase === 'landed' && state.screen === 'fish') drawLandedCard(ctx, state);
}

function drawBanner(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#14263c'); g.addColorStop(0.55, '#1d3a56'); g.addColorStop(1, '#14263c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = '#e8a13c'; ctx.fillRect(0, 62, W, 3);
  // bunting
  const cols = ['#e4572e', '#e8a13c', '#3f9e63', '#2e7fc4', '#e26d8d'];
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = cols[i % cols.length];
    const x = 14 + i * 49;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 26, 0); ctx.lineTo(x + 13, 17); ctx.closePath(); ctx.fill();
  }
  text(ctx, 'STORMLEDGER', 426, 34, 40, '#f7dc9a', 900, 'center');
  text(ctx, '18 SPECIES · 6 WATERS · HOLD-OR-SELL MARKET', 426, 54, 12.5, '#bcd6e8', 700, 'center', 'Arial, sans-serif');
  text(ctx, `DAY ${state.day}`, 1058, 24, 21, '#f7dc9a', 900, 'center');
  text(ctx, `${TIMES[state.time].icon} ${TIMES[state.time].name} · ${SPOTS[state.spot].name}`, 1058, 46, 13.5, '#bcd6e8', 700, 'center', 'Arial, sans-serif');
  text(ctx, `◉ ${state.coins}c`, 1218, 34, 22, '#ffd166', 900, 'center', 'Arial, sans-serif');
}

function drawScene(ctx, state, sky) {
  const t = state.t;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 62, SCENE_W, H - 62); ctx.clip();

  // layered sky
  const sg = ctx.createLinearGradient(0, 62, 0, WATER_Y);
  sg.addColorStop(0, sky.top); sg.addColorStop(0.55, sky.mid); sg.addColorStop(1, sky.low);
  ctx.fillStyle = sg; ctx.fillRect(0, 62, SCENE_W, WATER_Y - 62);

  // sun / moon + god rays
  const sunX = state.time === 3 ? 660 : 600, sunY = state.time === 1 ? 150 : 300;
  const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 260);
  glow.addColorStop(0, sky.sun); glow.addColorStop(0.18, sky.sun + 'cc'); glow.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.globalAlpha = state.time === 4 ? 0.35 : 0.85;
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sunX, sunY, 260, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = sky.sun; ctx.beginPath(); ctx.arc(sunX, sunY, state.time === 3 ? 30 : 40, 0, TAU); ctx.fill();
  if (state.time === 3) { // moon craters + stars
    ctx.fillStyle = 'rgba(160,175,205,0.6)';
    for (const [dx, dy, r] of [[-10,-6,7],[9,4,5],[2,13,4]]) { ctx.beginPath(); ctx.arc(sunX + dx, sunY + dy, r, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 90; i++) {
      const [gx, gy, gs] = grain[i];
      ctx.globalAlpha = 0.35 + gs * 0.65;
      ctx.fillRect(gx * SCENE_W, 70 + gy * 300, gs > 0.85 ? 2.4 : 1.4, gs > 0.85 ? 2.4 : 1.4);
    }
    ctx.globalAlpha = 1;
  }
  if (state.time === 2 || state.time === 0) { // god rays
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const a = -0.5 + i * 0.22 + Math.sin(t * 0.2 + i) * 0.02;
      ctx.fillStyle = `rgba(255,190,110,${0.05 + (i % 3) * 0.02})`;
      ctx.beginPath(); ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.cos(a + 1.35) * 620, sunY + Math.sin(a + 1.35) * 620);
      ctx.lineTo(sunX + Math.cos(a + 1.52) * 620, sunY + Math.sin(a + 1.52) * 620);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // clouds, three depths
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = sky.cloud;
    const baseY = 105 + layer * 62, drift = (t * (4 + layer * 3)) % 220;
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 197 + layer * 83 + drift) % (SCENE_W + 220)) - 110;
      const cy = baseY + ((i * 31 + layer * 17) % 26);
      const s = 0.7 + layer * 0.35;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 74 * s, 17 * s, 0, 0, TAU);
      ctx.ellipse(cx - 42 * s, cy + 6 * s, 48 * s, 13 * s, 0, 0, TAU);
      ctx.ellipse(cx + 46 * s, cy + 5 * s, 52 * s, 14 * s, 0, 0, TAU);
      ctx.ellipse(cx + 4 * s, cy - 12 * s, 44 * s, 15 * s, 0, 0, TAU);
      ctx.fill();
    }
  }

  // distant cliffs + lighthouse + ships
  ctx.fillStyle = 'rgba(38,52,78,0.75)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y); ctx.lineTo(0, 372); ctx.lineTo(90, 330); ctx.lineTo(190, 366);
  ctx.lineTo(300, 338); ctx.lineTo(420, 382); ctx.lineTo(560, 356); ctx.lineTo(700, 392);
  ctx.lineTo(SCENE_W, 368); ctx.lineTo(SCENE_W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(24,36,58,0.9)';
  ctx.beginPath();
  ctx.moveTo(560, WATER_Y); ctx.lineTo(640, 398); ctx.lineTo(760, 388); ctx.lineTo(SCENE_W, 412);
  ctx.lineTo(SCENE_W, WATER_Y); ctx.closePath(); ctx.fill();
  drawLighthouse(ctx, 742, 392, state, sky);
  drawShip(ctx, 448, WATER_Y - 6, 0.8, t);
  drawShip(ctx, 238, WATER_Y - 2, 0.55, t + 2);

  // gulls
  for (let i = 0; i < 6; i++) {
    drawGull(ctx, 120 + i * 118 + Math.sin(t * 0.4 + i * 2) * 22, 128 + (i % 3) * 44 + Math.sin(t + i) * 6, 0.85, t + i);
  }

  // sea surface band
  const seaG = ctx.createLinearGradient(0, WATER_Y, 0, 700);
  seaG.addColorStop(0, sky.sea); seaG.addColorStop(0.25, sky.deep); seaG.addColorStop(1, '#06182a');
  ctx.fillStyle = seaG; ctx.fillRect(0, WATER_Y, SCENE_W, 700 - WATER_Y);
  // sun glitter path
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) {
    const [gx, gy, gs] = foam[i];
    const yy = WATER_Y + 4 + gy * 120;
    const spread = 26 + (yy - WATER_Y) * 0.75;
    const xx = sunX + (gx - 0.5) * 2 * spread + Math.sin(t * 2 + i) * 4;
    ctx.fillStyle = `rgba(255,${state.time === 3 ? '235,250' : '196,110'},${0.14 + gs * 0.3})`;
    ctx.fillRect(xx, yy, 8 + gs * 26, 2.2);
  }
  ctx.restore();
  // wave strokes + foam
  ctx.strokeStyle = 'rgba(220,242,255,0.4)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let r = 0; r < 7; r++) {
    const yy = WATER_Y + 10 + r * 26;
    for (let i = 0; i < 9; i++) {
      const xx = ((i * 113 + r * 47 + t * (10 + r * 3)) % (SCENE_W + 80)) - 40;
      ctx.globalAlpha = 0.5 - r * 0.05;
      ctx.beginPath(); ctx.moveTo(xx, yy);
      ctx.quadraticCurveTo(xx + 16, yy - 4, xx + 34, yy); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(235,248,255,0.85)';
  ctx.fillRect(0, WATER_Y - 2, SCENE_W, 3);

  drawUnderwater(ctx, state, sky);
  drawPier(ctx, state);
  drawAction(ctx, state, sky);

  // rain streaks at storm edge
  if (state.time === 4 || state.stormEvent) {
    ctx.strokeStyle = 'rgba(200,225,245,0.45)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 110; i++) {
      const [gx, gy] = grain[i + 200];
      const xx = ((gx * SCENE_W + t * 260) % SCENE_W);
      const yy = 62 + ((gy * 640 + t * 620) % 640);
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 7, yy + 22); ctx.stroke();
    }
  }
  // painterly grain
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 260; i++) {
    const [gx, gy] = grain[i + 400];
    ctx.fillRect(gx * SCENE_W, 62 + gy * 638, 1.6, 1.6);
  }
  ctx.restore();
}

function drawLighthouse(ctx, x, y, state, sky) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#31435e';
  ctx.beginPath(); ctx.moveTo(-34, 76); ctx.lineTo(-14, 0); ctx.lineTo(26, 0); ctx.lineTo(44, 76); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#c94f3d' : '#eef2f4';
    const wTop = 17 - i * 2.4, wBot = 19.4 - i * 2.4, yy = -i * 30;
    ctx.beginPath();
    ctx.moveTo(-wBot, yy); ctx.lineTo(-wTop, yy - 30); ctx.lineTo(wTop, yy - 30); ctx.lineTo(wBot, yy);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#1d2b3d'; rr(ctx, -11, -146, 22, 24, 3); ctx.fill();
  const lit = state.time >= 2;
  ctx.fillStyle = lit ? '#ffe9a8' : '#9fc3d8'; rr(ctx, -7, -142, 14, 16, 2); ctx.fill();
  ctx.fillStyle = '#8c3312';
  ctx.beginPath(); ctx.moveTo(-14, -146); ctx.lineTo(0, -162); ctx.lineTo(14, -146); ctx.closePath(); ctx.fill();
  if (lit) {
    const a = Math.sin(state.t * 0.55) * 0.5 + 2.65;
    const bg = ctx.createRadialGradient(0, -134, 4, 0, -134, 330);
    bg.addColorStop(0, 'rgba(255,233,168,0.5)'); bg.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(0, -134);
    ctx.lineTo(Math.cos(a - 0.09) * 330, -134 + Math.sin(a - 0.09) * 330);
    ctx.lineTo(Math.cos(a + 0.09) * 330, -134 + Math.sin(a + 0.09) * 330);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawShip(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 0.8) * 2); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(22,34,52,0.92)';
  ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(52, 0); ctx.lineTo(38, 15); ctx.lineTo(-38, 15); ctx.closePath(); ctx.fill();
  ctx.fillRect(-3, -62, 5, 62); ctx.fillRect(24, -46, 4, 46);
  ctx.fillStyle = 'rgba(238,230,214,0.92)';
  ctx.beginPath(); ctx.moveTo(2, -60); ctx.quadraticCurveTo(34, -34, 2, -8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-3, -56); ctx.quadraticCurveTo(-30, -32, -3, -10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(28, -44); ctx.quadraticCurveTo(48, -26, 28, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.moveTo(2, -62); ctx.lineTo(20, -57); ctx.lineTo(2, -52); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawUnderwater(ctx, state, sky) {
  const t = state.t;
  // god-ray shafts under surface
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = `rgba(140,210,235,${0.05 + (i % 2) * 0.03})`;
    const x = 300 + i * 120 + Math.sin(t * 0.3 + i) * 8;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 46, WATER_Y);
    ctx.lineTo(x + 110, 700); ctx.lineTo(x + 20, 700); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // weed beds
  for (let i = 0; i < 16; i++) {
    const x = 250 + i * 38 + ((i * 53) % 19);
    const hgt = 52 + ((i * 37) % 66);
    ctx.strokeStyle = i % 3 ? 'rgba(46,140,96,0.75)' : 'rgba(28,110,84,0.85)';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 700);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.3 + i) * 12, 700 - hgt * 0.6, x + Math.sin(t * 1.3 + i + 1) * 18, 700 - hgt);
    ctx.stroke();
    ctx.fillStyle = 'rgba(70,180,120,0.8)';
    ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 1.3 + i + 1) * 18, 700 - hgt, 5, 9, 0.4, 0, TAU); ctx.fill();
  }
  // rocks + coral
  ctx.fillStyle = 'rgba(16,38,56,0.9)';
  for (const [x, w, h] of [[300,120,34],[520,160,44],[700,130,30]]) {
    ctx.beginPath(); ctx.ellipse(x, 702, w / 2, h, 0, Math.PI, 0); ctx.fill();
  }
  for (let i = 0; i < 12; i++) {
    const x = 470 + i * 30, y = 692 - ((i * 29) % 14);
    ctx.strokeStyle = i % 2 ? '#e26d8d' : '#e88a4b'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 16);
    ctx.moveTo(x, y); ctx.lineTo(x + 6, y - 20);
    ctx.moveTo(x, y - 8); ctx.lineTo(x + 11, y - 14); ctx.stroke();
  }
  // silhouette school + a big shadow passing
  const school = ['sunperch', 'stormmackerel', 'coralsnapper', 'reedpike', 'harborcod'];
  for (let i = 0; i < 9; i++) {
    const sp = speciesById(school[i % school.length]);
    const x = 320 + ((i * 67 + t * (14 + i * 2)) % 520);
    const y = 545 + (i % 4) * 34 + Math.sin(t * 2 + i * 2) * 5;
    drawFish(ctx, sp, x, y, 44 + (i % 3) * 12, { silhouette: true, flip: true, t: t + i });
  }
  const bigX = 850 - ((t * 11) % 760);
  drawFish(ctx, speciesById('kingmarlin'), bigX, 636, 190, { silhouette: true, t });
  // bubbles
  ctx.strokeStyle = 'rgba(220,245,255,0.65)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const [gx, gy, gs] = foam[i + 80];
    const x = 260 + gx * 560;
    const y = 700 - ((gy * 220 + t * (16 + gs * 22)) % 220);
    ctx.beginPath(); ctx.arc(x, y, 1.8 + gs * 3.4, 0, TAU); ctx.stroke();
  }
}

function drawPier(ctx, state) {
  const t = state.t, deckY = 452;
  // pilings into the water
  for (const x of [26, 96, 168, 238]) {
    const g = ctx.createLinearGradient(x, deckY, x + 18, deckY);
    g.addColorStop(0, '#4a3420'); g.addColorStop(0.5, '#6e4f30'); g.addColorStop(1, '#3a2817');
    ctx.fillStyle = g; ctx.fillRect(x, deckY, 18, 210);
    ctx.strokeStyle = 'rgba(235,248,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x + 9, WATER_Y + 8, 17, 4.5, 0, 0, TAU); ctx.stroke();
  }
  // deck planks with grain + wet sheen
  const dg = ctx.createLinearGradient(0, deckY - 14, 0, deckY + 16);
  dg.addColorStop(0, '#9c6c3a'); dg.addColorStop(0.5, '#7d5830'); dg.addColorStop(1, '#54391e');
  ctx.fillStyle = dg; ctx.fillRect(0, deckY - 14, 292, 30);
  ctx.strokeStyle = 'rgba(50,32,14,0.65)'; ctx.lineWidth = 1.6;
  for (let x = 18; x < 292; x += 26) { ctx.beginPath(); ctx.moveTo(x, deckY - 14); ctx.lineTo(x - 4, deckY + 16); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, deckY + 1); ctx.lineTo(292, deckY + 1); ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,170,0.18)'; ctx.fillRect(0, deckY - 14, 292, 5);
  // posts + rope rail + lanterns
  for (const x of [18, 108, 198, 278]) {
    ctx.fillStyle = '#5d3d1f'; rr(ctx, x - 5, deckY - 96, 11, 84, 3); ctx.fill();
    ctx.fillStyle = '#7d5830'; rr(ctx, x - 7, deckY - 100, 15, 8, 3); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(201,160,107,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [x1, x2] of [[18, 108], [108, 198], [198, 278]]) {
    ctx.beginPath(); ctx.moveTo(x1, deckY - 88);
    ctx.quadraticCurveTo((x1 + x2) / 2, deckY - 66, x2, deckY - 88); ctx.stroke();
  }
  drawLantern(ctx, 108, deckY - 74, 1.05, true, t);
  drawLantern(ctx, 278, deckY - 74, 1.05, true, t + 2);
  // props: crates, barrels, baskets, rope coil, net, gaff, bucket
  drawCrate(ctx, 8, deckY - 62, 62, 48, 'SALT');
  drawCrate(ctx, 16, deckY - 104, 48, 42, 'ICE');
  drawBarrel(ctx, 76, deckY - 58, 40, 58);
  drawBasket(ctx, 196, deckY - 40, 66, 40, speciesById('embertrout'), t);
  drawBasket(ctx, 126, deckY - 34, 54, 34, speciesById('sunperch'), t);
  ctx.strokeStyle = '#c9a06b'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(262, deckY - 8 - i * 4, 24 - i * 4, 7 - i, 0, 0, TAU); ctx.stroke(); }
  // hanging net
  ctx.strokeStyle = 'rgba(220,230,220,0.55)'; ctx.lineWidth = 1.3;
  for (let i = 0; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(30 + i * 11, deckY + 16);
    ctx.quadraticCurveTo(30 + i * 11 + Math.sin(t + i) * 3, deckY + 66, 36 + i * 10, deckY + 108); ctx.stroke();
  }
  for (let i = 0; i <= 5; i++) {
    ctx.beginPath(); ctx.moveTo(28, deckY + 18 + i * 19);
    ctx.quadraticCurveTo(63, deckY + 30 + i * 19, 98, deckY + 18 + i * 19); ctx.stroke();
  }
  // ledger book on a crate + quill
  ctx.save(); ctx.translate(46, deckY - 112); ctx.rotate(-0.06);
  ctx.fillStyle = '#7a2e2e'; rr(ctx, -24, -8, 48, 15, 2); ctx.fill();
  ctx.fillStyle = '#f7ecd2'; rr(ctx, -21, -6, 42, 11, 1); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.8)'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-17, -2 + i * 3.4); ctx.lineTo(14, -2 + i * 3.4); ctx.stroke(); }
  ctx.restore();
}

function drawAction(ctx, state, sky) {
  const t = state.t;
  const anglerX = 212, deckY = 438;
  let rodTip = [352, 268];
  let fishPos = null, fishSp = null, fishL = 0, bend = 0;

  if (state.phase === 'fight' && state.hooked) {
    fishSp = state.hooked.sp;
    const fx = 420 + state.distance * 6.4;
    const breach = clamp(state.splash, 0, 1);
    const fy = WATER_Y - 26 - breach * 88 + Math.sin(t * 3.2) * 7;
    fishPos = [fx, fy];
    fishL = Math.min(278, 138 + state.hooked.kg * 5.2 + fishSp.stars * 13);
    bend = -0.42 - breach * 0.25;
    rodTip = [368, 252];
    splashBurst(ctx, fx - fishL * 0.18, WATER_Y + 2, 0.55 + breach * 0.6, t);
    splashBurst(ctx, fx + fishL * 0.3, WATER_Y + 4, 0.4 + breach * 0.45, t);
  } else if (state.phase === 'landed' && state.lastCatch) {
    fishSp = speciesById(state.lastCatch.id);
    fishPos = [500, 408]; fishL = 168; bend = -0.18;
    rodTip = [372, 246];
    splashBurst(ctx, 452, WATER_Y + 2, 0.5, t);
  } else if (state.phase === 'bite' || state.phase === 'waiting') {
    rodTip = [404, 292];
  } else if (state.phase === 'casting') {
    rodTip = [330 + state.castPower * 60, 300 - state.castPower * 70];
  }

  const lean = state.phase === 'fight' ? 0.42 : 0.22;
  drawAngler(ctx, anglerX, deckY, 1.32, rodTip, lean, t);

  // line from rod tip to fish mouth / bobber
  ctx.strokeStyle = 'rgba(245,250,255,0.92)'; ctx.lineWidth = 1.7;
  if (fishPos) {
    const mx0 = -fishL * 0.52, my0 = fishL * 0.03;
    const mouthX = fishPos[0] + mx0 * Math.cos(bend) - my0 * Math.sin(bend);
    const mouthY = fishPos[1] + mx0 * Math.sin(bend) + my0 * Math.cos(bend);
    ctx.beginPath(); ctx.moveTo(rodTip[0], rodTip[1]);
    ctx.quadraticCurveTo((rodTip[0] + mouthX) / 2, Math.min(rodTip[1], mouthY) - 26, mouthX, mouthY);
    ctx.stroke();
    ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(mouthX, mouthY, 4, 0, TAU); ctx.fill();
    drawFish(ctx, fishSp, fishPos[0], fishPos[1], fishL, { bend, t });
    // spray droplets off the breaching body
    ctx.fillStyle = 'rgba(235,248,255,0.9)';
    for (let i = 0; i < 22; i++) {
      const [gx, gy] = foam[i + 140];
      ctx.beginPath();
      ctx.arc(fishPos[0] + (gx - 0.5) * fishL * 1.15, fishPos[1] + gy * 66, 1.6 + gx * 2.6, 0, TAU);
      ctx.fill();
    }
  } else if (state.bobber) {
    const bx = state.bobber.x, by = WATER_Y - 2 + state.bobber.dip;
    ctx.beginPath(); ctx.moveTo(rodTip[0], rodTip[1]);
    ctx.quadraticCurveTo((rodTip[0] + bx) / 2, Math.min(rodTip[1], by) + 34, bx, by - 8);
    ctx.stroke();
    if (state.phase === 'bite') {
      ctx.strokeStyle = 'rgba(255,209,102,0.95)'; ctx.lineWidth = 3.4;
      const r = 20 + ((t * 90) % 34);
      ctx.beginPath(); ctx.ellipse(bx, WATER_Y + 3, r, r * 0.32, 0, 0, TAU); ctx.stroke();
      plate(ctx, bx - 86, by - 108, 172, 46, '#e4572e');
      text(ctx, '⚡ STRIKE!', bx, by - 85, 30, '#fff', 900, 'center', 'Arial, sans-serif');
    }
    ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(bx, by - 6, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f4f8fa'; ctx.beginPath(); ctx.arc(bx, by - 6, 8, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(235,248,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(bx, WATER_Y + 3, 26 + Math.sin(t * 3) * 5, 7, 0, 0, TAU); ctx.stroke();
  }

  // cast power meter while charging
  if (state.phase === 'casting') {
    plate(ctx, 300, 150, 330, 58, 'rgba(16,32,50,0.92)');
    text(ctx, 'CAST POWER — release in the gold', 465, 168, 14, '#bcd6e8', 800, 'center', 'Arial, sans-serif');
    ctx.fillStyle = '#23384f'; rr(ctx, 318, 182, 294, 16, 8); ctx.fill();
    ctx.fillStyle = '#e8a13c'; rr(ctx, 318 + 294 * 0.59, 182, 294 * 0.26, 16, 6); ctx.fill();
    ctx.fillStyle = '#7ee2a8'; rr(ctx, 318, 182, 294 * state.castPower, 16, 8); ctx.fill();
  }

  // message ribbon
  plate(ctx, 18, 656, 816, 36, 'rgba(13,28,44,0.9)');
  text(ctx, state.message, 426, 674, 16.5, '#f2e8d5', 700, 'center');
}

// ---- side panel ------------------------------------------------------------

function drawPanel(ctx, state) {
  const x = SCENE_W, w = W - SCENE_W;
  const g = ctx.createLinearGradient(x, 62, W, H);
  g.addColorStop(0, '#1d3a56'); g.addColorStop(1, '#122539');
  ctx.fillStyle = g; ctx.fillRect(x, 62, w, H - 62);
  ctx.fillStyle = '#e8a13c'; ctx.fillRect(x, 62, 3, H - 62);
  const px = x + 14, pw = w - 28;
  let y = 76;

  // day log
  plate(ctx, px, y, pw, 196, '#f7ecd2');
  text(ctx, '📖 DAY LOG — inked catches', px + 12, y + 17, 15.5, '#5d3d1f', 900, 'left', 'Arial, sans-serif');
  text(ctx, `${state.caughtToday} fish · ${state.log.reduce((s, e) => s + e.kg, 0).toFixed(1)} kg · ${dayValue(state)}c`, px + pw - 12, y + 17, 13.5, '#8c6239', 800, 'right', 'Arial, sans-serif');
  const rows = state.log.slice(-6);
  rows.forEach((e, i) => {
    const sp = speciesById(e.id), ry = y + 44 + i * 25;
    if (i % 2) { ctx.fillStyle = 'rgba(180,140,80,0.14)'; ctx.fillRect(px + 6, ry - 11, pw - 12, 23); }
    drawFish(ctx, sp, px + 34, ry, 46, { t: state.t + i });
    text(ctx, sp.name, px + 66, ry, 14.5, '#33241a', 800);
    stars(ctx, sp.stars, px + 196, ry, 10.5);
    text(ctx, `${e.kg.toFixed(1)}kg`, px + pw - 74, ry, 13.5, '#5d4a33', 700, 'right', 'Arial, sans-serif');
    text(ctx, `${e.value}c`, px + pw - 12, ry, 14, '#2e7d4f', 900, 'right', 'Arial, sans-serif');
  });
  y += 206;

  // hold-or-sell market ticker
  plate(ctx, px, y, pw, 118, '#10243a');
  text(ctx, '⚖ HOLD-OR-SELL MARKET', px + 12, y + 16, 15, '#ffd166', 900, 'left', 'Arial, sans-serif');
  text(ctx, `held bucket ${heldValue(state)}c`, px + pw - 12, y + 16, 13.5, '#bcd6e8', 800, 'right', 'Arial, sans-serif');
  const movers = [...SPECIES].sort((a, b) => Math.abs(priceMult(state, b.id) - 1) - Math.abs(priceMult(state, a.id) - 1)).slice(0, 4);
  movers.forEach((sp, i) => {
    const ry = y + 42 + i * 19, m = priceMult(state, sp.id);
    drawFish(ctx, sp, px + 26, ry, 36, { t: state.t + i * 2 });
    text(ctx, sp.name, px + 52, ry, 13, '#e8f0f8', 700);
    const up = state.marketTrend[sp.id] > 0;
    text(ctx, `${up ? '▲' : '▼'} ×${m.toFixed(2)}`, px + pw - 92, ry, 13.5, up ? '#7ee2a8' : '#ff9d8a', 900, 'right', 'Arial, sans-serif');
    text(ctx, m >= 1.25 ? 'SELL!' : m <= 0.8 ? 'hold…' : 'fair', px + pw - 12, ry, 12.5, m >= 1.25 ? '#ffd166' : '#8fa8bf', 800, 'right', 'Arial, sans-serif');
  });
  y += 128;

  // waters + hours chips
  plate(ctx, px, y, pw, 104, '#f7ecd2');
  text(ctx, '🌊 6 WATERS — keys 1-6', px + 12, y + 15, 13.5, '#5d3d1f', 900, 'left', 'Arial, sans-serif');
  SPOTS.forEach((sp, i) => {
    const cx = px + 8 + (i % 3) * ((pw - 16) / 3), cy = y + 28 + Math.floor(i / 3) * 27;
    const active = state.spot === i;
    plate(ctx, cx, cy, (pw - 24) / 3, 23, active ? '#e8a13c' : '#e6d7b8', 'rgba(93,61,31,0.4)');
    text(ctx, sp.name.replace('The ', ''), cx + (pw - 24) / 6, cy + 12, 11, active ? '#fff' : '#5d4a33', 800, 'center', 'Arial, sans-serif');
  });
  TIMES.forEach((tm, i) => {
    const cx = px + 8 + i * ((pw - 16) / 5), cy = y + 82;
    const active = state.time === i;
    plate(ctx, cx, cy, (pw - 24) / 5, 17, active ? '#2e7fc4' : '#e6d7b8', 'rgba(93,61,31,0.35)');
    text(ctx, `${tm.icon} ${tm.name}`, cx + (pw - 24) / 10, cy + 9, 10, active ? '#fff' : '#5d4a33', 800, 'center', 'Arial, sans-serif');
  });
  y += 114;

  // tackle
  plate(ctx, px, y, pw, 86, '#10243a');
  text(ctx, '🎣 TACKLE — gear changes the cast', px + 12, y + 15, 13.5, '#ffd166', 900, 'left', 'Arial, sans-serif');
  const gear = [
    ['Rod', RODS[state.rod].name, RODS[state.rod].note],
    ['Lure', LURES[state.lure].name, LURES[state.lure].note],
    ['Bait', BAITS[state.bait].name, BAITS[state.bait].note],
  ];
  gear.forEach(([kind, name, note], i) => {
    const ry = y + 38 + i * 17;
    text(ctx, kind, px + 12, ry, 12, '#8fa8bf', 800, 'left', 'Arial, sans-serif');
    text(ctx, name, px + 52, ry, 13, '#e8f0f8', 800);
    text(ctx, note, px + pw - 12, ry, 11.5, '#8fa8bf', 600, 'right', 'Arial, sans-serif');
  });
  y += 96;

  // quests + badges
  plate(ctx, px, y, pw, 96, '#f7ecd2');
  text(ctx, '🏆 QUESTS & BADGES', px + 12, y + 15, 13.5, '#5d3d1f', 900, 'left', 'Arial, sans-serif');
  state.quests.forEach((q, i) => {
    const ry = y + 36 + i * 16;
    text(ctx, q.done ? '✓' : '○', px + 16, ry, 13, q.done ? '#2e7d4f' : '#a98c5f', 900, 'center', 'Arial, sans-serif');
    text(ctx, q.text, px + 30, ry, 12.5, q.done ? '#2e7d4f' : '#4a3826', 700);
    text(ctx, `+${q.reward}c`, px + pw - 12, ry, 12, '#8c6239', 800, 'right', 'Arial, sans-serif');
  });
  y += 106;
  text(ctx, 'SPACE cast/strike · hold to reel · M market · B shop · N next day', px + pw / 2, Math.min(y + 8, 788), 11.5, '#8fa8bf', 700, 'center', 'Arial, sans-serif');
}

// ---- bottom gauge ----------------------------------------------------------

function drawGauge(ctx, state) {
  const x = 18, y = 706, w = 816;
  plate(ctx, x, y, w, 80, 'rgba(13,28,44,0.94)');
  const fighting = state.phase === 'fight' && state.hooked;
  text(ctx, fighting ? `⚔ FIGHTING: ${state.hooked.sp.name} · ${state.hooked.kg.toFixed(1)} kg` : '⚔ LINE TENSION', x + 16, y + 18, 15, '#ffd166', 900, 'left', 'Arial, sans-serif');
  if (fighting) stars(ctx, state.hooked.sp.stars, x + 330, y + 18, 12);
  text(ctx, fighting && state.surge > 0 ? '⚡ SURGE — EASE OFF!' : state.reeling ? 'REELING…' : 'hold SPACE / mouse to reel', x + w - 16, y + 18, 14, fighting && state.surge > 0 ? '#ff9d8a' : '#bcd6e8', 900, 'right', 'Arial, sans-serif');
  // tension bar with zones
  const bx = x + 16, bw = 470, by = y + 34;
  ctx.fillStyle = '#23384f'; rr(ctx, bx, by, bw, 20, 9); ctx.fill();
  ctx.fillStyle = 'rgba(126,226,168,0.85)'; rr(ctx, bx + bw * 0.55, by, bw * 0.33, 20, 6); ctx.fill();
  ctx.fillStyle = 'rgba(228,87,46,0.9)'; rr(ctx, bx + bw * 0.92, by, bw * 0.08, 20, 6); ctx.fill();
  const tn = clamp(state.tension, 0, 100) / 100;
  ctx.fillStyle = state.tension > 90 ? '#e4572e' : state.tension > 55 ? '#7ee2a8' : '#6fc3df';
  if (tn > 0.01) { rr(ctx, bx, by, bw * tn, 20, 9); ctx.fill(); }
  ctx.fillStyle = '#fff'; rr(ctx, bx + bw * tn - 3, by - 4, 6, 28, 3); ctx.fill();
  text(ctx, 'slack = shake free', bx + 4, by + 34, 10.5, '#8fa8bf', 700, 'left', 'Arial, sans-serif');
  text(ctx, 'green tires it fast', bx + bw * 0.71, by + 34, 10.5, '#7ee2a8', 700, 'center', 'Arial, sans-serif');
  text(ctx, 'SNAP', bx + bw - 4, by + 34, 10.5, '#ff9d8a', 900, 'right', 'Arial, sans-serif');
  // distance + stamina
  const dx = x + 512, dw = w - 512 - 16;
  text(ctx, `DISTANCE ${fighting ? Math.max(0, state.distance).toFixed(0) + ' m' : '—'}`, dx, y + 40, 12.5, '#bcd6e8', 800, 'left', 'Arial, sans-serif');
  ctx.fillStyle = '#23384f'; rr(ctx, dx, y + 50, dw, 11, 5); ctx.fill();
  ctx.fillStyle = '#6fc3df'; rr(ctx, dx, y + 50, dw * clamp(1 - state.distance / 60, 0, 1), 11, 5); ctx.fill();
  text(ctx, 'FISH STAMINA', dx, y + 70, 12.5, '#bcd6e8', 800, 'left', 'Arial, sans-serif');
  ctx.fillStyle = '#23384f'; rr(ctx, dx + 104, y + 64, dw - 104, 11, 5); ctx.fill();
  ctx.fillStyle = '#e8a13c'; rr(ctx, dx + 104, y + 64, (dw - 104) * clamp(state.stamina, 0, 1), 11, 5); ctx.fill();
}

// ---- overlays --------------------------------------------------------------

function drawLandedCard(ctx, state) {
  const e = state.lastCatch, sp = speciesById(e.id);
  plate(ctx, 226, 128, 400, 210, '#f7ecd2');
  ctx.fillStyle = '#e8a13c'; rr(ctx, 226, 128, 400, 42, 9); ctx.fill();
  text(ctx, '🎉 LANDED & INKED!', 426, 150, 24, '#fff', 900, 'center', 'Arial, sans-serif');
  drawFish(ctx, sp, 426, 226, 196, { bend: -0.08, t: state.t });
  text(ctx, sp.name, 426, 272, 26, '#33241a', 900, 'center');
  stars(ctx, sp.stars, 426, 296, 15, 'center');
  text(ctx, `${e.kg.toFixed(1)} kg · worth ${e.value}c at ×${priceMult(state, sp.id).toFixed(2)} market`, 426, 320, 15, '#5d4a33', 700, 'center', 'Arial, sans-serif');
}

function drawMarket(ctx, state) {
  ctx.fillStyle = 'rgba(8,18,30,0.72)'; ctx.fillRect(0, 62, SCENE_W, H - 62);
  plate(ctx, 56, 96, 740, 560, '#f7ecd2');
  ctx.fillStyle = '#1d3a56'; rr(ctx, 56, 96, 740, 56, 9); ctx.fill();
  text(ctx, '⚖ THE HOLD-OR-SELL MARKET', 426, 120, 27, '#ffd166', 900, 'center');
  text(ctx, 'Prices swing daily — sell into strength, hold the dips. S sell all · B tackle shop · M back to water', 426, 142, 13, '#bcd6e8', 700, 'center', 'Arial, sans-serif');
  // held bucket table
  text(ctx, `YOUR BUCKET — ${state.held.length} fish held`, 84, 176, 16, '#5d3d1f', 900, 'left', 'Arial, sans-serif');
  text(ctx, `sell all now: ${heldValue(state)}c`, 768, 176, 16, '#2e7d4f', 900, 'right', 'Arial, sans-serif');
  const byId = {};
  for (const e of state.held) { (byId[e.id] ??= []).push(e); }
  Object.entries(byId).slice(0, 7).forEach(([id, list], i) => {
    const sp = speciesById(id), ry = 208 + i * 40, m = priceMult(state, id);
    if (i % 2) { ctx.fillStyle = 'rgba(180,140,80,0.15)'; ctx.fillRect(72, ry - 18, 708, 37); }
    drawFish(ctx, sp, 116, ry, 62, { t: state.t + i });
    text(ctx, `${sp.name} ×${list.length}`, 158, ry, 16, '#33241a', 800);
    stars(ctx, sp.stars, 330, ry, 11);
    text(ctx, `${list.reduce((s, e) => s + e.kg, 0).toFixed(1)} kg`, 470, ry, 14, '#5d4a33', 700, 'right', 'Arial, sans-serif');
    const up = state.marketTrend[id] > 0;
    text(ctx, `${up ? '▲' : '▼'} ×${m.toFixed(2)}`, 580, ry, 15, up ? '#2e7d4f' : '#c0392b', 900, 'right', 'Arial, sans-serif');
    text(ctx, `${list.reduce((s, e) => s + Math.round(sp.price * e.kg * m), 0)}c`, 680, ry, 15, '#2e7d4f', 900, 'right', 'Arial, sans-serif');
    plate(ctx, 700, ry - 14, 66, 28, m >= 1.2 ? '#2e7d4f' : '#a98c5f');
    text(ctx, 'SELL', 733, ry + 1, 13, '#fff', 900, 'center', 'Arial, sans-serif');
  });
  // price board strip
  const py = 512;
  plate(ctx, 72, py, 708, 122, '#10243a');
  text(ctx, '📈 PRICE BOARD — tomorrow the ledger turns', 88, py + 18, 14, '#ffd166', 900, 'left', 'Arial, sans-serif');
  [...SPECIES].sort((a, b) => priceMult(state, b.id) - priceMult(state, a.id)).slice(0, 6).forEach((sp, i) => {
    const cx = 92 + i * 116, m = priceMult(state, sp.id);
    drawFish(ctx, sp, cx + 46, py + 52, 74, { t: state.t + i * 3 });
    text(ctx, sp.name.split(' ').slice(-1)[0], cx + 46, py + 82, 12, '#e8f0f8', 800, 'center');
    text(ctx, `×${m.toFixed(2)} ${state.marketTrend[sp.id] > 0 ? '▲' : '▼'}`, cx + 46, py + 102, 13, m >= 1 ? '#7ee2a8' : '#ff9d8a', 900, 'center', 'Arial, sans-serif');
  });
}
