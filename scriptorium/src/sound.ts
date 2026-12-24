let ctx: AudioContext | null = null, rubGain: GainNode | null = null, on = true;
export const setSound = (v: boolean) => { on = v; if (rubGain && ctx) rubGain.gain.setTargetAtTime(0, ctx.currentTime, 0.03); };
function wake() { if (!on) return null; try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); return ctx; } catch { return null; } }
/** The whisper of a burnisher on leaf. */
export function rub(speed: number) {
  const c = wake(); if (!c) return; if (!rubGain) { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 3400; f.Q.value = 0.8; rubGain = c.createGain(); rubGain.gain.value = 0; s.connect(f).connect(rubGain).connect(c.destination); s.start(); }
  rubGain.gain.setTargetAtTime(Math.min(0.05, speed * 1.6), c.currentTime, 0.03); rubGain.gain.setTargetAtTime(0, c.currentTime + 0.07, 0.06);
}
export function chime() { const c = wake(); if (!c) return; [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { const t = c.currentTime + i * 0.13; for (const [k, v] of [[1, 0.07], [2.76, 0.018]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2 / k); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 2.4); } }); }
