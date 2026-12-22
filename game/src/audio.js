// Tiny synthesized sound: clicks, thunks, a keypad beep, the unlock chime.
// No audio files — everything is WebAudio oscillators and filtered noise.

let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (!enabled) return;
  const a = ac(), t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur, gain = 0.08, freq = 900, when = 0) {
  if (!enabled) return;
  const a = ac(), t = a.currentTime + when;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.9;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}

export const sfx = {
  click: () => tone(620, 0.07, 'triangle', 0.06),
  pick: () => { tone(880, 0.12, 'sine', 0.09); tone(1318, 0.16, 'sine', 0.07, 0.07); },
  locked: () => { tone(140, 0.16, 'square', 0.05); noise(0.08, 0.05, 500); },
  unlock: () => { noise(0.07, 0.09, 2400); tone(523, 0.18, 'triangle', 0.1, 0.05); tone(784, 0.26, 'triangle', 0.1, 0.14); },
  slide: () => noise(0.45, 0.06, 420),
  drawer: () => { noise(0.35, 0.07, 300); tone(98, 0.2, 'sine', 0.08, 0.28); },
  beep: (n = 0) => tone(740 + n * 60, 0.09, 'sine', 0.07),
  denied: () => { tone(220, 0.18, 'square', 0.055); tone(185, 0.24, 'square', 0.055, 0.16); },
  dialTick: () => noise(0.03, 0.045, 3200),
  dialSet: () => { tone(392, 0.14, 'triangle', 0.09); noise(0.05, 0.06, 1800, 0.02); },
  screw: () => { noise(0.22, 0.05, 1500); noise(0.22, 0.05, 1300, 0.26); tone(660, 0.12, 'triangle', 0.07, 0.55); },
  cat: () => tone(520, 0.35, 'sine', 0.06, 0, 380),
  page: () => { noise(0.28, 0.05, 2600); noise(0.2, 0.035, 1800, 0.12); },
  wind: () => { for (let i = 0; i < 6; i++) noise(0.04, 0.07, 2200, i * 0.11); tone(196, 0.7, 'triangle', 0.09, 0.7); tone(147, 0.9, 'sine', 0.08, 1.05); },
  secret: () => [659, 784, 988, 1318].forEach((f, i) => tone(f, 0.42, 'sine', 0.09, i * 0.11)),
  door: () => { noise(0.9, 0.08, 240); tone(65, 0.9, 'sine', 0.12, 0.1); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, i * 0.14)),
};
