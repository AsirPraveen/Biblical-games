/** Air, water, birds or crickets, and a slow harp. All made on the device. */
let ctx: AudioContext | null = null, out: GainNode, room: ConvolverNode;
let timers: number[] = [], on = false, hour = 12;

function build() {
  ctx = new AudioContext();
  out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
  const n = ctx.sampleRate * 3, tail = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = tail.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  room = ctx.createConvolver(); room.buffer = tail;
  const wet = ctx.createGain(); wet.gain.value = 0.35; room.connect(wet).connect(out);
  // Wind and water: the same noise through two slow filters.
  const hiss = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), h = hiss.getChannelData(0);
  let last = 0;
  for (let i = 0; i < h.length; i++) { last = (last + (Math.random() * 2 - 1) * 0.02) / 1.02; h[i] = last * 3.5; }
  for (const [freq, gain, rate, depth] of [[260, 0.32, 0.05, 0.16], [900, 0.10, 0.13, 0.05]]) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), amt = ctx.createGain();
    s.buffer = hiss; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.6; g.gain.value = gain;
    lfo.frequency.value = rate; amt.gain.value = depth; lfo.connect(amt).connect(g.gain); lfo.start();
    s.connect(f).connect(g).connect(out); s.start();
  }
}
function tone(freq: number, when: number, gain: number, length: number, type: OscillatorType = 'triangle', to = freq) {
  const o = ctx!.createOscillator(), g = ctx!.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, when); o.frequency.exponentialRampToValueAtTime(to, when + length);
  g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(gain, when + Math.min(0.012, length / 3)); g.gain.exponentialRampToValueAtTime(0.0001, when + length);
  o.connect(g); g.connect(out); g.connect(room); o.start(when); o.stop(when + length + 0.05);
}
// A harp that never hurries: open fifths over D, no tune to follow.
const HARP = [146.8, 174.6, 220, 261.6, 293.7, 349.2, 440, 523.3];
let step = 0;
function harp() {
  const t = ctx!.currentTime + 0.05, root = [0, 2, 1, 3][Math.floor(step / 4) % 4];
  [root, root + 2, root + 4].slice(0, 1 + (step % 3)).forEach((n, i) => tone(HARP[Math.min(7, n)], t + i * 0.42 + Math.random() * 0.05, 0.075, 4.5));
  if (step % 4 === 0) tone(HARP[root] / 2, t, 0.09, 6, 'sine');
  step++;
}
function creature() {
  const t = ctx!.currentTime + 0.05;
  if (hour >= 5 && hour < 10) { const f = 2100 + Math.random() * 1500; for (let i = 0; i < 2 + Math.random() * 4; i++) tone(f * (1 + Math.random() * 0.2), t + i * 0.16, 0.012, 0.11, 'sine', f * (0.8 + Math.random() * 0.5)); }
  else if (hour >= 19 || hour < 5) { const f = 4300 + Math.random() * 250; for (let i = 0; i < 3; i++) tone(f, t + i * 0.07, 0.007, 0.05, 'sine'); }
}
export function setHour(h: number) { hour = h; }
export function play(want: boolean) {
  on = want;
  if (want && !ctx) { try { build(); } catch { return; } }
  if (!ctx) return;
  if (want) {
    void ctx.resume();
    out.gain.setTargetAtTime(0.8, ctx.currentTime, 1.2);
    if (!timers.length) { harp(); timers = [window.setInterval(harp, 5200), window.setInterval(creature, 2300)]; }
  } else {
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
    timers.forEach(clearInterval); timers = [];
    const c = ctx; setTimeout(() => { if (!on) void c.suspend(); }, 1500);
  }
}
/** One low bell for Selah. */
export function bell() { if (on && ctx) { const t = ctx.currentTime + 0.05; for (const [m, g] of [[1, 0.13], [2.76, 0.03], [5.4, 0.012]]) tone(196 * m, t, g, 7 / m ** 0.4, 'sine'); } }
document.addEventListener('visibilitychange', () => { if (ctx && on) void (document.hidden ? ctx.suspend() : ctx.resume()); });
