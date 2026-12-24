/** A lyre, a shepherd's pipe, a frame drum and the sling itself. */
let ctx: AudioContext | null = null, out: GainNode, room: GainNode, noise: AudioBuffer, on = true, spin: { g: GainNode; f: BiquadFilterNode; s: AudioBufferSourceNode } | null = null;
export function wake() {
  if (!on || typeof AudioContext === 'undefined') return;
  if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.55; out.connect(ctx.destination); room = ctx.createGain(); room.gain.value = 0.3; const d = ctx.createDelay(1), b = ctx.createGain(), lp = ctx.createBiquadFilter(); d.delayTime.value = 0.19; b.gain.value = 0.45; lp.frequency.value = 2200; room.connect(d); d.connect(lp); lp.connect(b); b.connect(d); lp.connect(out); noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  if (ctx.state === 'suspended') void ctx.resume();
}
export function mute(off: boolean) { on = !off; if (ctx) void (off ? ctx.suspend() : ctx.resume()); }
function tone(f: number, at: number, len: number, vol: number, type: OscillatorType = 'triangle', to = f, soft = 0.006) { if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + soft); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g); g.connect(out); g.connect(room); o.start(at); o.stop(at + len + 0.05); }
function hiss(at: number, len: number, vol: number, f: number, q = 1, to = f) { if (!ctx) return; const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, at); b.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(b); b.connect(g); g.connect(out); s.start(at, Math.random() * 0.5); s.stop(at + len); }
/** The air in the sling: turn is where it is in its circle, 0 to 1. */
export function whirl(turn: number | null) {
  if (!ctx || !on) return; if (turn === null) { if (spin) { spin.g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); spin.s.stop(ctx.currentTime + 0.2); spin = null; } return; }
  if (!spin) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 3; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); spin = { g, f, s }; }
  const k = (Math.sin(turn * 6.283) + 1) / 2; spin.g.gain.setTargetAtTime(0.03 + k * 0.16, ctx.currentTime, 0.02); spin.f.frequency.setTargetAtTime(380 + k * 620, ctx.currentTime, 0.02);
}
export type Noise = 'throw' | 'hit' | 'land' | 'clang' | 'baa' | 'roar' | 'growl' | 'splash' | 'fall' | 'win' | 'lose' | 'tap' | 'sew';
export function play(n: Noise) {
  if (!ctx || !on) return; const t = ctx.currentTime + 0.005;
  if (n === 'throw') { hiss(t, 0.28, 0.32, 1500, 1.5, 500); hiss(t, 0.03, 0.4, 3500); }
  if (n === 'hit') { hiss(t, 0.08, 0.6, 900); tone(190, t, 0.16, 0.4, 'sine', 90); tone(880, t + 0.02, 0.3, 0.08); }
  if (n === 'land') { hiss(t, 0.1, 0.25, 500); tone(110, t, 0.1, 0.2, 'sine', 60); }
  if (n === 'clang') for (const f of [523, 1310, 2093, 3170]) tone(f, t, 0.5, 0.055, 'square', f * 0.99);
  if (n === 'baa') for (let i = 0; i < 7; i++) tone(410 - i * 6, t + i * 0.062, 0.07, 0.07, 'sawtooth', 380);
  if (n === 'roar') { hiss(t, 1, 0.45, 260, 1.2, 120); tone(105, t, 0.9, 0.24, 'sawtooth', 58, 0.12); }
  if (n === 'growl') for (let i = 0; i < 9; i++) tone(74 - i, t + i * 0.055, 0.07, 0.24, 'sawtooth', 60);
  if (n === 'splash') { hiss(t, 0.3, 0.3, 1200, 0.8, 500); tone(500, t + 0.05, 0.16, 0.12, 'sine', 900); }
  if (n === 'fall') { hiss(t + 0.75, 0.7, 0.8, 140, 0.6); tone(70, t + 0.75, 0.9, 0.6, 'sine', 34); }
  if (n === 'win') [294, 370, 440, 587, 740, 880].forEach((f, i) => tone(f, t + i * 0.1, 1.3, 0.13));
  if (n === 'lose') [330, 294, 262, 220].forEach((f, i) => tone(f, t + i * 0.2, 0.8, 0.11));
  if (n === 'tap') tone(587, t, 0.12, 0.09); if (n === 'sew') hiss(t, 0.05, 0.06, 4200, 2);
}
const D = [293.7, 329.6, 349.2, 392, 440, 466.2, 523.3, 587.3];
let bar = 0, next = 0;
export function music(mood: 'field' | 'danger' | 'valley') {
  if (!ctx || !on || ctx.state !== 'running') return; const now = ctx.currentTime; if (next < now) next = now + 0.1; if (next > now + 0.4) return;
  const b = bar++, q = mood === 'field' ? 0.34 : mood === 'danger' ? 0.2 : 0.42, t = next; next = t + q * 8;
  if (mood === 'field') { const tune = [[0, 2, 4, 3, 2, 3, 1, 0], [4, 5, 4, 3, 2, 1, 2, -1], [0, 2, 4, 7, 5, 4, 3, 4], [2, 3, 1, 2, 0, -1, 0, -1]][b % 4]; tune.forEach((d, i) => { if (d >= 0 && (b % 8 < 4 || i % 2 === 0)) tone(D[d], t + i * q, 0.9, 0.06); }); tone([146.8, 116.5, 130.8, 146.8][b % 4], t, q * 7.5, 0.075); if (b % 8 > 3) tune.forEach((d, i) => { if (i % 2 === 0 && d >= 0) tone(D[d] * 2, t + i * q, q * 1.9, 0.02, 'sine', D[d] * 2, 0.06); }); }
  if (mood === 'danger') for (let i = 0; i < 8; i++) { if ([0, 3, 6].includes(i)) tone(98, t + i * q, 0.22, 0.2, 'sine', 55); else hiss(t + i * q, 0.03, 0.04, 4800); if (i % 2 === 0) tone([146.8, 155.6, 146.8, 130.8][b % 4] * (i === 6 ? 1.5 : 1), t + i * q, 0.3, 0.05); }
  if (mood === 'valley') { for (const i of [0, 4, 5]) tone(65, t + i * q, 0.5, i ? 0.18 : 0.32, 'sine', 40); tone([73.4, 77.8, 73.4, 65.4][b % 4], t, q * 7.6, 0.06, 'sawtooth', undefined, 0.5); if (b % 2) tone(D[(b * 3) % 5], t + q * 4, 1.6, 0.05); }
}
