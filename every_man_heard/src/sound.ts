/* A small speaking machine: every sound of a word is made with two resonances and a little noise, so the drift can be heard as well as read. */
import { VOW, type W } from './laws';
export const audio = { on: true };
let c: AudioContext | null = null, out: GainNode, hiss: AudioBuffer;
export function wake() {
  if (!audio.on) return;
  if (!c) { c = new AudioContext(); out = c.createGain(); out.gain.value = 0.5; out.connect(c.destination); hiss = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (c.state === 'suspended') void c.resume();
}
export const hush = () => { void c?.suspend(); };
const F: Record<string, [number, number]> = { a: [750, 1700], e: [580, 1850], i: [420, 2050], o: [700, 1100], u: [640, 1200], uh: [520, 1300], ee: [290, 2350], ay: [450, 2100], eye: [650, 1500], oh: [450, 850], oo: [310, 850], ur: [430, 1050], ow: [650, 950], aw: [560, 850], oy: [480, 1100], er: [470, 1350], ar: [700, 1150], or: [500, 850], air: [560, 1800], m: [260, 1000], n: [260, 1500], ng: [260, 2100], l: [360, 1100], r: [380, 1250], w: [300, 700], y: [280, 2200] };
const N: Record<string, [number, number]> = { s: [6500, 0.1], z: [6000, 0.08], sh: [3000, 0.1], zh: [2800, 0.08], ch: [3200, 0.07], j: [2800, 0.06], f: [4500, 0.07], v: [3600, 0.05], th: [5200, 0.06], dh: [4200, 0.04], h: [1500, 0.05], kh: [1700, 0.1], ts: [6200, 0.08], t: [4200, 0.03], d: [3400, 0.025], k: [2000, 0.03], g: [1700, 0.025], p: [900, 0.03], b: [700, 0.025] };
/** Say a line of words at this pitch. Returns how long it takes, in seconds. */
export function utter(words: W[], pitch: number): number {
  if (!c || !audio.on) return 0;
  let t = c.currentTime + 0.03; const t0 = t;
  for (const w of words) {
    w.forEach((s, i) => {
      const f = F[s];
      if (f) {
        const d = VOW.has(s) ? 0.12 : 0.055, o = c!.createOscillator(), env = c!.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(pitch * (1.06 - i * 0.02), t); o.frequency.linearRampToValueAtTime(pitch * (1.02 - i * 0.02), t + d);
        env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(VOW.has(s) ? 0.32 : 0.16, t + 0.02); env.gain.setValueAtTime(VOW.has(s) ? 0.3 : 0.15, t + d - 0.02); env.gain.linearRampToValueAtTime(0, t + d + 0.02);
        f.forEach((hz, k) => { const b = c!.createBiquadFilter(), g = c!.createGain(); b.type = 'bandpass'; b.frequency.value = hz; b.Q.value = 7; g.gain.value = k ? 0.5 : 1; o.connect(b).connect(g).connect(env); });
        env.connect(out); o.start(t); o.stop(t + d + 0.04); t += d;
      } else if (N[s]) {
        const [hz, d] = N[s], n = c!.createBufferSource(), b = c!.createBiquadFilter(), g = c!.createGain(); n.buffer = hiss; b.type = 'bandpass'; b.frequency.value = hz; b.Q.value = 1.4;
        g.gain.setValueAtTime(0.11, t); g.gain.exponentialRampToValueAtTime(0.002, t + d + 0.02); n.connect(b).connect(g).connect(out); n.start(t); n.stop(t + d + 0.03); t += d + (d < 0.04 ? 0.03 : 0);
      }
    });
    t += 0.05;
  }
  return t - t0;
}
function note(f: number, v: number, d: number, at = 0, type: OscillatorType = 'triangle') { if (!c || !audio.on) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0003, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.05); }
export const play = {
  tap: () => note(520, 0.08, 0.12), lay: () => { note(196, 0.3, 0.14); note(294, 0.14, 0.2, 0.05); }, crack: () => { note(110, 0.3, 0.25, 0, 'square'); note(104, 0.2, 0.3, 0.03, 'square'); },
  open: (k: number) => [0, 4, 7].forEach((n, i) => note(262 * 2 ** ((n + [0, 2, 4, 5, 7, 9, 11][k % 7]) / 12), 0.13, 1.4, i * 0.07)), no: () => note(150, 0.14, 0.25), all: () => [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => note(196 * 2 ** (n / 12), 0.12, 3, i * 0.12)),
};
