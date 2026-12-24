/** Wooden taps, paper and a small thumb piano, all made on the spot. */
import { save } from './store';

let ctx: AudioContext | null = null;
let master: GainNode, tune: GainNode;
let timer = 0, beat = 0, storm: { stop(): void } | null = null;

function ready(): AudioContext | null {
  if (!ctx) {
    try { ctx = new AudioContext(); } catch { return null; }
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    tune = ctx.createGain(); tune.gain.value = 0.32; tune.connect(master);
  }
  if (ctx.state === 'suspended' && !document.hidden) void ctx.resume();
  return ctx;
}
function pluck(freq: number, when: number, gain: number, to: AudioNode, length = 1.1) {
  const c = ctx!;
  for (const [mult, g, d] of [[1, 1, 1], [2.01, 0.25, 0.5], [5.4, 0.1, 0.12]]) {
    const o = c.createOscillator(), a = c.createGain();
    o.type = 'sine'; o.frequency.value = freq * mult;
    a.gain.setValueAtTime(0, when);
    a.gain.linearRampToValueAtTime(gain * g, when + 0.006);
    a.gain.exponentialRampToValueAtTime(0.0001, when + length * d);
    o.connect(a).connect(to); o.start(when); o.stop(when + length * d + 0.05);
  }
}
let hiss: AudioBuffer | null = null;
function noise(when: number, length: number, freq: number, gain: number, q = 0.8) {
  const c = ctx!;
  if (!hiss) {
    hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain();
  s.buffer = hiss; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  a.gain.setValueAtTime(gain, when); a.gain.exponentialRampToValueAtTime(0.0001, when + length);
  s.connect(f).connect(a).connect(master); s.start(when, Math.random()); s.stop(when + length);
}
const note = (n: number) => 220 * 2 ** (n / 12);
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

export type Noise = 'lift' | 'place' | 'no' | 'page' | 'done' | 'tap';
export function play(kind: Noise) {
  if (!save.sound || !ready()) return;
  const t = ctx!.currentTime + 0.01;
  if (kind === 'lift') noise(t, 0.09, 3200, 0.22);
  if (kind === 'tap') { noise(t, 0.04, 1800, 0.2, 2); }
  if (kind === 'page') { noise(t, 0.22, 2400, 0.2); noise(t + 0.1, 0.16, 4200, 0.12); }
  if (kind === 'place') { pluck(150, t, 0.5, master, 0.16); noise(t, 0.05, 900, 0.3, 1.5); }
  if (kind === 'no') { pluck(131, t, 0.35, master, 0.2); pluck(123, t + 0.11, 0.35, master, 0.24); }
  if (kind === 'done') [0, 4, 7, 12, 16].forEach((n, i) => pluck(note(n + 12), t + i * 0.1, 0.32, master, 1.4));
}

// Four slow bars that wander a little each time round.
const BASS = [0, 9, 5, 7];
function step() {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + 0.06, bar = Math.floor(beat / 8) % 4, at = beat % 8;
  if (at === 0) pluck(note(BASS[bar] - 12), t, 0.5, tune, 2);
  if (at === 4) pluck(note(BASS[bar] - 5), t, 0.28, tune, 1.6);
  const wave = Math.sin(beat * 0.7) + Math.sin(beat * 0.31 + 1);
  if (at % 2 === 0 ? Math.random() < 0.8 : Math.random() < 0.28) {
    pluck(note(SCALE[Math.max(0, Math.min(9, Math.round(4.5 + wave * 2.2)))] + 12), t, 0.3, tune, 1.3);
  }
  beat++;
}
export function music() {
  clearInterval(timer);
  timer = 0;
  if (save.music && ready()) timer = window.setInterval(step, 300);
}
export function rain(on: boolean) {
  if (!on) { storm?.stop(); storm = null; return; }
  if (storm || !save.sound || !ready()) return;
  noise(ctx!.currentTime, 0.01, 1000, 0.0002);
  const c = ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain();
  s.buffer = hiss; s.loop = true; f.type = 'lowpass'; f.frequency.value = 1400;
  a.gain.setValueAtTime(0, c.currentTime); a.gain.linearRampToValueAtTime(0.12, c.currentTime + 1.5);
  s.connect(f).connect(a).connect(master); s.start();
  storm = { stop() { a.gain.cancelScheduledValues(c.currentTime); a.gain.setTargetAtTime(0, c.currentTime, 0.5); s.stop(c.currentTime + 3); } };
}
document.addEventListener('visibilitychange', () => {
  if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume());
});
/** Browsers allow sound only after a touch. */
export function wake() {
  const first = () => { if (save.sound || save.music) { ready(); if (!timer) music(); } };
  addEventListener('pointerup', first, { once: true });
  addEventListener('keydown', first, { once: true });
}
