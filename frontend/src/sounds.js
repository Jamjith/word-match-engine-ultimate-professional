// Sound effects using Web Audio API — no files needed
const ctx = typeof AudioContext !== 'undefined' ? new AudioContext() : null;

function beep(freq, dur, type = 'sine', vol = 0.15) {
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = vol;
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + dur);
}

export const SFX = {
  click:   () => beep(600, 0.08, 'sine', 0.1),
  match:   () => { beep(523, 0.1); setTimeout(() => beep(659, 0.1), 80); setTimeout(() => beep(784, 0.15), 160); },
  wrong:   () => { beep(200, 0.15, 'square', 0.08); setTimeout(() => beep(160, 0.2, 'square', 0.06), 100); },
  combo:   (n) => { for (let i = 0; i < Math.min(n, 5); i++) setTimeout(() => beep(400 + i * 100, 0.08, 'sine', 0.1), i * 60); },
  win:     () => { [523,659,784,1047].forEach((f,i) => setTimeout(() => beep(f, 0.2, 'sine', 0.12), i * 120)); },
  lose:    () => { [400,350,300,200].forEach((f,i) => setTimeout(() => beep(f, 0.25, 'sawtooth', 0.06), i * 150)); },
  levelUp: () => { [523,659,784,880,1047].forEach((f,i) => setTimeout(() => beep(f, 0.12, 'sine', 0.1), i * 80)); },
  tick:    () => beep(1000, 0.03, 'sine', 0.04),
  hint:    () => { beep(880, 0.08); setTimeout(() => beep(660, 0.1), 100); },
};
