// audio.js — tiny WebAudio harbor: cast whoosh, plunge plip, reel clicks,
// surge strain, landed chime. All synthesized, no files.

let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start(); o.stop(c.currentTime + dur);
}

function noise(dur, gain = 0.08, freq = 900) {
  const c = ac(); if (!c) return;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export const sfx = {
  cast() { noise(0.35, 0.07, 1400); },
  plip() { tone(620, 0.14, 'sine', 0.1, -380); },
  plunge() { tone(880, 0.2, 'triangle', 0.16, -520); noise(0.22, 0.1, 700); },
  hook() { tone(440, 0.16, 'square', 0.07, 330); },
  reel() { tone(1500, 0.03, 'square', 0.025); },
  surge() { tone(160, 0.4, 'sawtooth', 0.06, 90); },
  snap() { noise(0.18, 0.14, 2400); tone(220, 0.3, 'sawtooth', 0.08, -140); },
  landed() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.12), i * 95)); },
  coin() { tone(1320, 0.12, 'square', 0.05); setTimeout(() => tone(1760, 0.2, 'square', 0.05), 70); },
  thunder() { noise(0.9, 0.12, 120); },
};
