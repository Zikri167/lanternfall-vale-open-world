// Procedural valley sounds: soft chimes, a scooter putter and beacon bells,
// all synthesised with WebAudio so the game ships no audio files.

let ctx = null;
let engineNodes = null;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  pickup() { tone(660, 0.16, 'sine', 0.1); tone(990, 0.22, 'sine', 0.1, 0.09); },
  beacon() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.7, 'triangle', 0.14, i * 0.13)); },
  parcel() { tone(440, 0.14, 'triangle', 0.12); tone(587, 0.2, 'triangle', 0.12, 0.1); },
  firefly() { tone(1320, 0.18, 'sine', 0.07, 0, 500); },
  photo() { tone(1800, 0.07, 'square', 0.05); tone(900, 0.12, 'square', 0.05, 0.08); },
  mount() { tone(196, 0.25, 'sawtooth', 0.06, 0, 160); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.9, 'triangle', 0.15, i * 0.16)); },
  step() { tone(120 + Math.random() * 40, 0.06, 'sine', 0.025); },
};

export function setEngine(on, speedRatio) {
  if (!ctx) return;
  if (on && !engineNodes) {
    const osc = ctx.createOscillator(), g = ctx.createGain(), filt = ctx.createBiquadFilter();
    osc.type = 'sawtooth'; filt.type = 'lowpass'; filt.frequency.value = 420;
    g.gain.value = 0.0;
    osc.connect(filt).connect(g).connect(ctx.destination);
    osc.start();
    engineNodes = { osc, g };
  }
  if (engineNodes) {
    const target = on ? 0.035 + Math.abs(speedRatio) * 0.05 : 0;
    engineNodes.g.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.12);
    engineNodes.osc.frequency.linearRampToValueAtTime(62 + Math.abs(speedRatio) * 150, ctx.currentTime + 0.12);
    if (!on) {
      const nodes = engineNodes; engineNodes = null;
      setTimeout(() => { try { nodes.osc.stop(); } catch { /* already quiet */ } }, 300);
    }
  }
}
