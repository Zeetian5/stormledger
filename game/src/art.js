// art.js — every fish drawn as its species, the oilskin angler, pier
// props and painterly helpers. No images: all canvas, all original.

import { TAU, clamp } from './random.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function plate(ctx, x, y, w, h, fill, stroke = 'rgba(20,26,38,0.55)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  rr(ctx, x, y, w, h, 9); ctx.fillStyle = fill; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = stroke; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, size, color, weight = 700, align = 'left', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function stars(ctx, n, x, y, size = 11, align = 'left') {
  const s = '★'.repeat(n) + '☆'.repeat(5 - n);
  text(ctx, s, x, y, size, '#e8a13c', 700, align, 'Arial, sans-serif');
}

// A fish of a species, facing left, centred at (x,y), length L.
// bend arcs the body (breaching fish curve); flip mirrors it.
export function drawFish(ctx, sp, x, y, L, opts = {}) {
  const { bend = 0, flip = false, silhouette = false, t = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.rotate(bend);
  const body = silhouette ? 'rgba(10,34,52,0.55)' : sp.body;
  const belly = silhouette ? 'rgba(10,34,52,0.55)' : sp.belly;
  const fin = silhouette ? 'rgba(10,34,52,0.55)' : sp.fin;
  const H = sp.shape === 'round' ? L * 0.46 : sp.shape === 'flat' ? L * 0.16
    : sp.shape === 'eel' ? L * 0.17 : sp.shape === 'shark' ? L * 0.34 : L * 0.3;
  const wig = Math.sin(t * 6) * L * 0.02;

  if (sp.glow && !silhouette) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, L * 0.75);
    g.addColorStop(0, 'rgba(140,220,255,0.5)'); g.addColorStop(1, 'rgba(140,220,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, L * 0.75, 0, TAU); ctx.fill();
  }

  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  const tx = L * 0.5;
  if (sp.shape === 'flat') {
    ctx.moveTo(tx * 0.7, 0); ctx.quadraticCurveTo(tx * 1.5, -H * 0.4 + wig, tx * 1.7, wig);
    ctx.quadraticCurveTo(tx * 1.5, H * 0.4 + wig, tx * 0.7, 0);
  } else {
    ctx.moveTo(tx * 0.78, 0);
    ctx.quadraticCurveTo(tx * 1.18, -H * 0.85 + wig, tx * 1.22, -H * 0.95 + wig);
    ctx.quadraticCurveTo(tx * 1.02, 0, tx * 1.22, H * 0.95 + wig);
    ctx.quadraticCurveTo(tx * 1.18, H * 0.85 + wig, tx * 0.78, 0);
  }
  ctx.fill();

  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.14, -H * 0.95, L * 0.34, -H * 0.4);
  ctx.quadraticCurveTo(L * 0.14, -H * 0.3, -L * 0.05, -H * 0.42);
  ctx.fill();
  if (sp.shape === 'shark') { // tall sail + bill for marlin kin
    ctx.beginPath();
    ctx.moveTo(-L * 0.2, -H * 0.4); ctx.lineTo(L * 0.02, -H * 1.25); ctx.lineTo(L * 0.3, -H * 0.38);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = fin; ctx.lineWidth = Math.max(2, L * 0.02); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-L * 0.5, -H * 0.05); ctx.lineTo(-L * 0.78, -H * 0.16); ctx.stroke();
  }

  // body
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, body); grad.addColorStop(0.55, body); grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (sp.shape === 'eel') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.2, -H * 0.7, L * 0.2, -H * 0.5 + wig, L * 0.52, wig);
    ctx.bezierCurveTo(L * 0.2, H * 0.55 + wig, -L * 0.2, H * 0.7, -L * 0.5, 0);
  } else if (sp.shape === 'flat') {
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.25, -H * 1.5, L * 0.3, -H * 1.3, L * 0.55, 0);
    ctx.bezierCurveTo(L * 0.3, H * 1.3, -L * 0.25, H * 1.5, -L * 0.5, 0);
  } else {
    ctx.moveTo(-L * 0.52, 0);
    ctx.bezierCurveTo(-L * 0.42, -H * 0.62, -L * 0.05, -H * 0.58, L * 0.22, -H * 0.42);
    ctx.bezierCurveTo(L * 0.42, -H * 0.28, L * 0.52, -H * 0.1, L * 0.54, 0);
    ctx.bezierCurveTo(L * 0.52, H * 0.12, L * 0.4, H * 0.3, L * 0.2, H * 0.44);
    ctx.bezierCurveTo(-L * 0.05, H * 0.6, -L * 0.42, H * 0.6, -L * 0.52, 0);
  }
  ctx.fill();

  // pattern, clipped to the body
  if (!silhouette && sp.pattern !== 'plain') {
    ctx.save(); ctx.clip();
    ctx.fillStyle = fin; ctx.globalAlpha = 0.5;
    if (sp.pattern === 'stripes') {
      for (let i = 0; i < 5; i++) {
        const sx = -L * 0.3 + i * L * 0.17;
        ctx.beginPath();
        ctx.moveTo(sx, -H * 0.6); ctx.quadraticCurveTo(sx + L * 0.07, 0, sx, H * 0.6);
        ctx.lineTo(sx + L * 0.06, H * 0.6); ctx.quadraticCurveTo(sx + L * 0.13, 0, sx + L * 0.06, -H * 0.6);
        ctx.fill();
      }
    } else if (sp.pattern === 'bands') {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.ellipse(-L * 0.22 + i * L * 0.26, (i % 2 ? -1 : 1) * H * 0.14, L * 0.11, H * 0.34, 0.4, 0, TAU); ctx.fill();
      }
    } else if (sp.pattern === 'spots') {
      const spots = [[-0.3,-0.2],[-0.12,0.12],[0.02,-0.28],[0.14,0.05],[0.28,-0.15],[0.36,0.18],[-0.2,0.28],[0.05,0.3]];
      for (const [px, py] of spots) {
        ctx.beginPath(); ctx.arc(px * L, py * H, L * 0.035, 0, TAU); ctx.fill();
      }
    } else if (sp.pattern === 'scales') {
      ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1, L * 0.012); ctx.globalAlpha = 0.45;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
        ctx.beginPath();
        ctx.arc(-L * 0.36 + c * L * 0.13 + (r % 2) * L * 0.06, -H * 0.3 + r * H * 0.2, L * 0.07, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // pectoral fin, gill, eye, mouth
  ctx.fillStyle = fin; ctx.globalAlpha = silhouette ? 1 : 0.85;
  ctx.beginPath();
  ctx.moveTo(-L * 0.16, H * 0.12);
  ctx.quadraticCurveTo(-L * 0.02, H * 0.55, L * 0.1, H * 0.5);
  ctx.quadraticCurveTo(0, H * 0.18, -L * 0.16, H * 0.12);
  ctx.fill(); ctx.globalAlpha = 1;
  if (!silhouette) {
    ctx.strokeStyle = 'rgba(20,26,38,0.35)'; ctx.lineWidth = Math.max(1.2, L * 0.014);
    ctx.beginPath(); ctx.arc(-L * 0.3, 0, H * 0.42, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-L * 0.38, -H * 0.14, Math.max(2.2, L * 0.032), 0, TAU); ctx.fill();
    ctx.fillStyle = '#14202e';
    ctx.beginPath(); ctx.arc(-L * 0.395, -H * 0.14, Math.max(1.3, L * 0.019), 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(20,26,38,0.6)'; ctx.lineWidth = Math.max(1.4, L * 0.016); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-L * 0.47, H * 0.08, L * 0.05, 0.3, 2.2); ctx.stroke();
    if (sp.id === 'velvetcat') { // whiskers
      ctx.lineWidth = Math.max(1, L * 0.01);
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(-L * 0.5, H * 0.1);
        ctx.quadraticCurveTo(-L * 0.68, H * 0.1 + s * H * 0.3, -L * 0.8, H * 0.05 + s * H * 0.5); ctx.stroke();
      }
    }
    if (sp.glow) { // lantern lure
      ctx.strokeStyle = fin; ctx.lineWidth = Math.max(1.4, L * 0.014);
      ctx.beginPath(); ctx.moveTo(-L * 0.42, -H * 0.3);
      ctx.quadraticCurveTo(-L * 0.55, -H * 0.75, -L * 0.66, -H * 0.62); ctx.stroke();
      const lg = ctx.createRadialGradient(-L * 0.66, -H * 0.62, 1, -L * 0.66, -H * 0.62, L * 0.16);
      lg.addColorStop(0, 'rgba(190,240,255,0.95)'); lg.addColorStop(1, 'rgba(190,240,255,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(-L * 0.66, -H * 0.62, L * 0.16, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

// The ledger-keeper angler in oilskins, rod bent toward (rodTipX, rodTipY).
export function drawAngler(ctx, x, y, s, rodTip, lean = 0.25, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // boots + legs
  ctx.fillStyle = '#2c3440';
  rr(ctx, -13, -34, 11, 34, 4); ctx.fill();
  rr(ctx, 3, -34, 11, 34, 4); ctx.fill();
  ctx.fillStyle = '#171d26';
  rr(ctx, -16, -6, 16, 7, 3); ctx.fill();
  rr(ctx, 1, -6, 16, 7, 3); ctx.fill();
  // oilskin coat
  const coat = ctx.createLinearGradient(-18, -95, 20, -30);
  coat.addColorStop(0, '#e8a13c'); coat.addColorStop(1, '#b96f16');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-16, -28);
  ctx.quadraticCurveTo(-20, -78, -8 + lean * 14, -92);
  ctx.quadraticCurveTo(4 + lean * 14, -98, 14 + lean * 12, -90);
  ctx.quadraticCurveTo(20, -60, 17, -28);
  ctx.quadraticCurveTo(0, -22, -16, -28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,5,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(2 + lean * 10, -90); ctx.lineTo(2, -30); ctx.stroke();
  ctx.fillStyle = '#7a4a0e';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(2 + lean * (10 - i * 3), -78 + i * 16, 2.2, 0, TAU); ctx.fill(); }
  // scarf
  ctx.fillStyle = '#b23a48';
  ctx.beginPath(); ctx.ellipse(4 + lean * 13, -90, 11, 6, 0.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-4 + lean * 13, -88);
  ctx.quadraticCurveTo(-20, -78 + Math.sin(t * 3) * 3, -24, -62 + Math.sin(t * 3 + 1) * 4);
  ctx.quadraticCurveTo(-12, -70, -2 + lean * 13, -80); ctx.fill();
  // head + sou'wester hat
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(6 + lean * 14, -102, 12, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5d3a1a'; // beard
  ctx.beginPath(); ctx.arc(10 + lean * 14, -96, 8, 0.1, Math.PI - 0.4); ctx.fill();
  ctx.fillStyle = '#14202e';
  ctx.beginPath(); ctx.arc(12 + lean * 14, -104, 1.8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#d98a1f';
  ctx.beginPath(); ctx.ellipse(4 + lean * 14, -110, 19, 6, -0.08, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(5 + lean * 14, -112, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b96f16'; rr(ctx, -6 + lean * 14, -114, 22, 4, 2); ctx.fill();
  // arms to rod grip
  const gripX = 26 + lean * 16, gripY = -72;
  ctx.strokeStyle = '#c47d1a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10 + lean * 12, -84); ctx.quadraticCurveTo(24, -80, gripX, gripY); ctx.stroke();
  ctx.strokeStyle = '#a8680f';
  ctx.beginPath(); ctx.moveTo(6 + lean * 12, -80); ctx.quadraticCurveTo(16, -66, gripX - 6, gripY + 8); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(gripX, gripY, 5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 6, gripY + 8, 4.6, 0, TAU); ctx.fill();
  ctx.restore();
  // rod: butt at grip, bent curve to tip
  const gx = x + (26 + lean * 16) * s, gy = y - 72 * s;
  ctx.save();
  ctx.strokeStyle = '#4a2f18'; ctx.lineWidth = 4.4 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gx - 16 * s, gy + 12 * s); ctx.lineTo(gx, gy); ctx.stroke();
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3.2 * s;
  ctx.beginPath(); ctx.moveTo(gx, gy);
  const midX = (gx + rodTip[0]) / 2, midY = Math.min(gy, rodTip[1]) - 66 * s;
  ctx.quadraticCurveTo(midX, midY, rodTip[0], rodTip[1]);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c9d4dc'; ctx.beginPath(); ctx.arc(gx - 4 * s, gy + 7 * s, 6 * s, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#5d6b76'; ctx.lineWidth = 1.6 * s; ctx.stroke();
  ctx.restore();
  return [gx, gy];
}

export function drawLantern(ctx, x, y, s, lit = true, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 46);
    g.addColorStop(0, 'rgba(255,196,86,0.55)'); g.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = '#2c3440'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, -16, 6, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#2c3440'; rr(ctx, -8, -14, 16, 5, 2); ctx.fill();
  rr(ctx, -8, 10, 16, 5, 2); ctx.fill();
  const flame = lit ? 1 + Math.sin(t * 11 + x) * 0.12 : 0;
  const fg = ctx.createRadialGradient(0, 0, 1, 0, 0, 11);
  fg.addColorStop(0, lit ? '#fff3c4' : '#5d6b76');
  fg.addColorStop(0.6, lit ? '#ffb84d' : '#46525e');
  fg.addColorStop(1, 'rgba(255,140,40,0.15)');
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 10 * Math.max(flame, 0.4), 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(20,26,38,0.7)'; ctx.lineWidth = 1.6;
  rr(ctx, -7, -10, 14, 20, 3); ctx.stroke();
  ctx.restore();
}

export function drawCrate(ctx, x, y, w, h, label) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#a97b4a'); g.addColorStop(1, '#7d5830');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,16,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y + h / 3); ctx.lineTo(x + w, y + h / 3);
  ctx.moveTo(x, y + 2 * h / 3); ctx.lineTo(x + w, y + 2 * h / 3);
  ctx.moveTo(x + 4, y); ctx.lineTo(x + 4, y + h);
  ctx.moveTo(x + w - 4, y); ctx.lineTo(x + w - 4, y + h);
  ctx.stroke();
  if (label) text(ctx, label, x + w / 2, y + h / 2, 11, 'rgba(50,32,12,0.85)', 800, 'center', 'Arial, sans-serif');
}

export function drawBarrel(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#6e4a26'); g.addColorStop(0.5, '#9c6c3a'); g.addColorStop(1, '#5d3d1f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x + 3, y); ctx.quadraticCurveTo(x - 3, y + h / 2, x + 3, y + h);
  ctx.lineTo(x + w - 3, y + h); ctx.quadraticCurveTo(x + w + 3, y + h / 2, x + w - 3, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c3440'; ctx.lineWidth = 3;
  for (const f of [0.16, 0.5, 0.84]) {
    ctx.beginPath(); ctx.moveTo(x - 1, y + h * f); ctx.quadraticCurveTo(x + w / 2, y + h * f + 3, x + w + 1, y + h * f); ctx.stroke();
  }
  ctx.fillStyle = '#b98a52'; ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2 - 3, 5, 0, 0, TAU); ctx.fill();
}

export function drawBasket(ctx, x, y, w, h, fishSp, t = 0) {
  ctx.fillStyle = '#8c6239';
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 7, y + h); ctx.lineTo(x + 7, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,45,18,0.75)'; ctx.lineWidth = 1.6;
  for (let i = 1; i < 4; i++) {
    const yy = y + (h / 4) * i, inset = 7 * (i / 4);
    ctx.beginPath(); ctx.moveTo(x + inset, yy); ctx.lineTo(x + w - inset, yy); ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 6) * i, y); ctx.lineTo(x + 7 + ((w - 14) / 6) * i, y + h); ctx.stroke();
  }
  ctx.fillStyle = '#a97b4a'; rr(ctx, x - 3, y - 5, w + 6, 8, 4); ctx.fill();
  if (fishSp) drawFish(ctx, fishSp, x + w / 2, y - 6, w * 0.82, { bend: -0.12, t });
}

export function drawGull(ctx, x, y, s, t = 0) {
  const flap = Math.sin(t * 5 + x * 0.05) * 7 * s;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(240,246,250,0.92)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, flap); ctx.quadraticCurveTo(-6, -4, 0, 0);
  ctx.quadraticCurveTo(6, -4, 16, flap); ctx.stroke();
  ctx.fillStyle = '#f4f8fa'; ctx.beginPath(); ctx.ellipse(0, 1, 6, 3.4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8a13c'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(11, 1.6); ctx.lineTo(6, 3); ctx.fill();
  ctx.restore();
}

export function splashBurst(ctx, x, y, power, t = 0) {
  if (power <= 0) return;
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI - Math.PI;
    const dist = (26 + ((i * 37) % 60)) * power;
    const px = x + Math.cos(a) * dist * 1.25;
    const py = y + Math.sin(a) * dist * 0.85 + power * 14;
    const r = 1.6 + ((i * 13) % 4);
    ctx.fillStyle = `rgba(235,248,255,${clamp(0.95 - power * 0.35, 0.2, 0.95)})`;
    ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = `rgba(220,242,255,${0.75 * power})`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 4, 62 * power + 18, 13 * power + 4, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgba(220,242,255,${0.45 * power})`;
  ctx.beginPath(); ctx.ellipse(x, y + 6, 104 * power + 30, 20 * power + 6, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}
