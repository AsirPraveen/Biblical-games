/* The strip is a sheet that only ever bends one way, so all of it is one curve seen from the side.
   Everything here is measured in lines: line i runs from i to i + 1. */
export interface Bend { c: number; b: number; to: number }
export const EDGE = 0.4, STEP = 24;
export interface Curve { s: Float32Array; y: Float32Array; z: Float32Array; ny: Float32Array; nz: Float32Array; ao: Float32Array; parts: [number, number][]; box: [number, number, number, number]; count: number }
const W = 0.2, ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** bends: creases with their angle now; cut: length of the pieces (0 = whole); lay: 0 spread out, 1 laid on one another; gap: how far apart the pieces lie. */
export function curve(n: number, bends: Bend[], tip = 0, cut = 0, gap = 0, lay = 0): Curve {
  const from = -EDGE, to = n + EDGE, s: number[] = [], parts: [number, number][] = [], edges = [from]; if (cut) for (let c = cut; c < n; c += cut) edges.push(c); edges.push(to);
  for (let p = 0; p + 1 < edges.length; p++) { const a = edges[p], b = edges[p + 1], k = Math.max(2, Math.round((b - a) * STEP)), i0 = s.length; for (let i = 0; i <= k; i++) s.push(a + ((b - a) * i) / k); parts.push([i0, s.length]); }
  const N = s.length, y = new Float32Array(N), z = new Float32Array(N), ny = new Float32Array(N), nz = new Float32Array(N), ao = new Float32Array(N), th = new Float32Array(N), soft: { at: number; b: number }[] = [];
  for (const d of bends) if (d.c % 1) soft.push({ at: d.c - 0.5, b: d.b / 2 }, { at: d.c + 0.5, b: d.b / 2 }); else soft.push({ at: d.c, b: d.b });
  let lo = 0, hi = 0; for (let i = 0; i < N; i++) { let t = 0, o = 0; for (const d of soft) { t += d.b * ease((s[i] - d.at) / W + 0.5); o += Math.max(0, d.b) * Math.exp(-Math.abs(s[i] - d.at) * 1.1); } th[i] = t; ao[i] = Math.max(0.45, 1 - o * 0.2); }
  if (soft.length) { lo = Infinity; hi = -Infinity; for (let i = 0; i < N; i++) { lo = Math.min(lo, th[i]); hi = Math.max(hi, th[i]); } }
  const base = -(lo + hi) / 2;
  for (let i = 0; i < N; i++) { const a = th[i] + base; if (i) { const m = (a + th[i - 1] + base) / 2, d = s[i] - s[i - 1]; y[i] = y[i - 1] - Math.cos(m) * d; z[i] = z[i - 1] + Math.sin(m) * d; } ny[i] = Math.sin(a); nz[i] = Math.cos(a); }
  if (cut) parts.forEach(([a, b], p) => { for (let i = a; i < b; i++) { y[i] += -p * gap * (1 - lay) + p * cut * lay; z[i] += p * (0.08 + 0.5 * Math.sin(lay * Math.PI)) * lay; } });
  let y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let i = 0; i < N; i++) { y0 = Math.min(y0, y[i]); y1 = Math.max(y1, y[i]); z0 = Math.min(z0, z[i]); z1 = Math.max(z1, z[i]); }
  const my = (y0 + y1) / 2, mz = (z0 + z1) / 2, C = Math.cos(tip), S = Math.sin(tip); let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (let i = 0; i < N; i++) { const Y = y[i] - my, Z = z[i] - mz, u = ny[i], v = nz[i]; y[i] = Y * C - Z * S; z[i] = Y * S + Z * C; ny[i] = u * C - v * S; nz[i] = u * S + v * C; a0 = Math.min(a0, y[i]); a1 = Math.max(a1, y[i]); b0 = Math.min(b0, z[i]); b1 = Math.max(b1, z[i]); }
  return { s: Float32Array.from(s), y, z, ny, nz, ao, parts, box: [a0, a1, b0, b1], count: N };
}
/** Where on the paper is this point of the strip? (Found by running along it.) */
export function at(c: Curve, s: number): { y: number; z: number } { let lo = 0, hi = c.count - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c.s[m] <= s) lo = m; else hi = m; } const d = c.s[hi] - c.s[lo], t = d > 1e-6 ? Math.min(1, (s - c.s[lo]) / d) : 0; return { y: c.y[lo] + (c.y[hi] - c.y[lo]) * t, z: c.z[lo] + (c.z[hi] - c.z[lo]) * t }; }
