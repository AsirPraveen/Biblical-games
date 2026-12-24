/** Chisels, a frame drum, a plucked lyre and a ram's horn, all made here. */
let ctx: AudioContext | null = null, out: GainNode, tail: GainNode, on = true, noise: AudioBuffer;
export function wake() {
  if (!on || typeof AudioContext === 'undefined') return;
  if (!ctx) {
    ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
    tail = ctx.createGain(); tail.gain.value = 0.35; const d = ctx.createDelay(1), f = ctx.createGain(), lp = ctx.createBiquadFilter();
    d.delayTime.value = 0.23; f.gain.value = 0.42; lp.type = 'lowpass'; lp.frequency.value = 1900; tail.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(out);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
}
export function mute(off: boolean) { on = !off; if (ctx) void (off ? ctx.suspend() : ctx.resume()); }
function tone(f: number, at: number, len: number, vol: number, type: OscillatorType = 'triangle', to = f, wet = true) {
  if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g); g.connect(out); if (wet) g.connect(tail); o.start(at); o.stop(at + len + 0.05);
}
function hiss(at: number, len: number, vol: number, f: number, q = 1) {
  if (!ctx) return; const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(b); b.connect(g); g.connect(out); s.start(at, Math.random() * 0.5); s.stop(at + len);
}
function horn(f: number, at: number, len: number, vol = 0.16) {
  if (!ctx) return; for (const [m, v] of [[1, 1], [2, 0.5], [3, 0.3]]) { const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * m * 0.94, at); o.frequency.linearRampToValueAtTime(f * m, at + 0.09); lp.type = 'lowpass'; lp.frequency.value = 1300; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol * v, at + 0.08); g.gain.setValueAtTime(vol * v, at + len - 0.1); g.gain.linearRampToValueAtTime(0.0001, at + len); o.connect(lp); lp.connect(g); g.connect(out); g.connect(tail); o.start(at); o.stop(at + len + 0.05); }
}
export type Noise = 'tap' | 'send' | 'gate' | 'warn' | 'horn' | 'harm' | 'turned' | 'page' | 'joy';
export function play(n: Noise) {
  if (!on || !ctx) return; const t = ctx.currentTime + 0.01;
  if (n === 'tap') tone(620, t, 0.07, 0.07, 'triangle', 520, false);
  if (n === 'send') { tone(392, t, 0.16, 0.1); tone(587, t + 0.07, 0.2, 0.09); }
  if (n === 'page') { tone(294, t, 0.5, 0.09); tone(440, t + 0.12, 0.7, 0.07); }
  if (n === 'gate') { hiss(t, 0.12, 0.3, 240, 0.8); tone(88, t, 0.35, 0.35, 'sine', 52); [392, 494, 587, 784].forEach((f, i) => tone(f, t + 0.15 + i * 0.09, 0.9, 0.1)); }
  if (n === 'warn') { horn(294, t, 0.35, 0.09); horn(294, t + 0.45, 0.5, 0.09); }
  if (n === 'horn') { horn(294, t, 0.3); horn(440, t + 0.32, 1.1); }
  if (n === 'turned') [440, 587, 740].forEach((f, i) => tone(f, t + i * 0.1, 0.7, 0.1));
  if (n === 'harm') { hiss(t, 0.9, 0.5, 180, 0.6); for (let i = 0; i < 6; i++) tone(120 - i * 9, t + i * 0.09, 0.2, 0.2, 'sine', 50, false); }
  if (n === 'joy') { horn(294, t, 0.4); horn(440, t + 0.4, 0.4); horn(587, t + 0.8, 1.4); [294, 370, 440, 587, 740].forEach((f, i) => tone(f, t + 0.9 + i * 0.12, 1.8, 0.09)); }
}
/** Two or three hammers at work: more hands, more sound. */
export function work(hands: number) { if (!on || !ctx || !hands) return; const t = ctx.currentTime; for (let i = 0; i < Math.min(5, hands); i++) { const at = t + Math.random() * 0.9, f = 1900 + Math.random() * 1500; tone(f, at, 0.05, 0.022, 'square', f * 0.8); hiss(at, 0.04, 0.05, 3200, 2); } }
const SCALE = [146.8, 164.8, 174.6, 220, 246.9, 293.7, 329.6, 349.2, 440, 493.9]; // D dorian, five notes at a time
let bar = 0, nextBar = 0;
/** Called often; writes the next bar when it is due. */
export function music(mood: 'work' | 'watch' | 'quiet' | 'feast') {
  if (!on || !ctx || ctx.state !== 'running') return; const now = ctx.currentTime; if (nextBar < now) nextBar = now + 0.1; if (nextBar > now + 0.4) return;
  const beat = mood === 'feast' ? 0.27 : mood === 'quiet' ? 0.52 : 0.36, t = nextBar, b = bar++; nextBar = t + beat * 6;
  if (mood !== 'quiet') { for (const k of mood === 'watch' ? [0, 3] : [0, 3, 4]) tone(82, t + k * beat, 0.28, k ? 0.09 : 0.16, 'sine', 55, false); if (mood !== 'watch') for (const k of [2, 5]) hiss(t + k * beat, 0.05, 0.035, 5200, 1.5); }
  tone(b % 4 === 2 ? 98 : b % 4 === 3 ? 110 : 73.4, t, beat * 5.5, 0.07, 'triangle');
  const base = [0, 3, 1, 4][b % 4], shape = [[0, 2, 4, 5, 4, 2], [5, 4, 2, 3, 1, 0], [2, 2, 4, 5, 3, 4]][Math.floor(b / 2) % 3];
  shape.forEach((d, k) => { if (mood === 'watch' && k % 3) return; if ((b * 5 + k * 3) % 7 === 0) return; tone(SCALE[(base + d) % SCALE.length] * (mood === 'feast' ? 2 : 1), t + k * beat, 0.8, 0.045); });
}
