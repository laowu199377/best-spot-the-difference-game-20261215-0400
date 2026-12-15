// Synthesised gallery sounds: chimes, a wrong-note thud, brush swishes, and
// the soft page-turn of switching wings in the 64-painting campaign. No files.
let ctx = null;
let muted = false;

function ensure() {
  // Browsers refuse audio before a user gesture; stay silent until one happens.
  if (!ctx && typeof navigator !== 'undefined' && navigator.userActivation
    && !navigator.userActivation.hasBeenActive) return null;
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.12, freq = 1800, when = 0) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  unlock() { ensure(); },
  click() { tone(660, 0.07, 'triangle', 0.08); },
  found(combo = 0) {
    const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
    tone(base, 0.22, 'sine', 0.18);
    tone(base * 1.5, 0.3, 'sine', 0.14, 0.07);
    noise(0.08, 0.04, 4200);
  },
  wrong() { tone(140, 0.22, 'square', 0.07, 0, 90); noise(0.1, 0.05, 400); },
  brush() { noise(0.45, 0.16, 1400); noise(0.35, 0.1, 2600, 0.12); },
  hint() { tone(1180, 0.16, 'sine', 0.1); tone(1560, 0.2, 'sine', 0.08, 0.1); },
  blink() { noise(0.05, 0.05, 3200); },
  wing() { noise(0.18, 0.07, 900); tone(523, 0.14, 'triangle', 0.07, 0.05); tone(784, 0.18, 'triangle', 0.06, 0.13); },
  tick() { tone(980, 0.05, 'square', 0.045); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.16, i * 0.13)); },
  fanfare() { // painting 64 exposed: the full 64-scene campaign, cleared
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.16, i * 0.14));
    noise(0.3, 0.05, 5200, 0.9);
  },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, i * 0.16)); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
