// Original WebAudio sound: a warm twin-engine hum that follows the throttle,
// ring chimes that rise with the combo, a soft stall warble and a landing
// thump. Everything is synthesised; no audio files, no network.
let ctx = null;
let engineOsc = null;
let engineGain = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  engineOsc = ctx.createOscillator();
  engineOsc.type = 'sawtooth';
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  engineGain = ctx.createGain();
  engineGain.gain.value = 0;
  engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
  engineOsc.start();
}

export function setEngine(throttle, speedKt, running) {
  if (!ctx || !engineOsc) return;
  const t = ctx.currentTime;
  engineOsc.frequency.setTargetAtTime(52 + throttle * 95 + speedKt * 0.12, t, 0.08);
  engineGain.gain.setTargetAtTime(muted || !running ? 0 : 0.015 + throttle * 0.05, t, 0.1);
}

function tone(freq, dur, type, vol, delay) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol || 0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function ringChime(combo) {
  const base = 660 * Math.pow(1.059, Math.min(8, combo - 1));
  tone(base, 0.5, 'sine', 0.16, 0);
  tone(base * 1.5, 0.65, 'sine', 0.12, 0.07);
  tone(base * 2, 0.8, 'triangle', 0.08, 0.14);
}

export function stallWarble() { tone(196, 0.22, 'square', 0.045, 0); }
export function thump() { tone(64, 0.5, 'sine', 0.3, 0); tone(96, 0.35, 'triangle', 0.16, 0.02); }
export function fanfare() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.7, 'triangle', 0.14, i * 0.13));
}
export function crashNoise() { tone(110, 0.9, 'sawtooth', 0.2, 0); tone(55, 1.1, 'sine', 0.28, 0.05); }
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
