/* A sinew runs from one place to another and can only pull. Where it passes a joint it bends round it, on its own side. */
import { between, JOINTS, type Joint, MASS, type Part, PARTS, type Placed, SITE, type V, world } from './body';
export interface Sinew { from: string; to: string }
export const G = 9.81, MOST = 6000;
const LIMIT = 2; // joints a sinew may pass
export function allowed(s: Sinew): Joint[] | null { const a = SITE[s.from], b = SITE[s.to]; if (!a || !b) return null; const j = between(a.part, b.part); return j && j.length <= LIMIT ? j : null; }
/** Which side of a joint is the front, for the bone beyond it. */
const frontOf = (t: Record<Part, Placed>, j: Joint): V => { const a = (t[j.a].a + t[j.b].a) / 2; return [Math.cos(a), Math.sin(a)]; };
/** Points the sinew passes, and the bone each point presses on. */
export function path(s: Sinew, t: Record<Part, Placed>): { at: V; on: Part; j?: Joint }[] {
  const a = SITE[s.from], b = SITE[s.to], js = allowed(s)!, A = world(t[a.part], a.at), B = world(t[b.part], b.at), out: { at: V; on: Part; j?: Joint }[] = [{ at: A, on: a.part }];
  js.forEach((j, k) => { const c = world(t[j.a], j.at), f = frontOf(t, j), P = out[out.length - 1].at, d: V = [B[0] - P[0], B[1] - P[1]], L = Math.hypot(...d) || 1; const side = a.side === b.side ? a.side : k < js.length / 2 ? a.side : b.side; /* where the straight line passes the joint, measured towards its own side */ const u = Math.max(0, Math.min(1, ((c[0] - P[0]) * d[0] + (c[1] - P[1]) * d[1]) / (L * L))), q: V = [P[0] + d[0] * u - c[0], P[1] + d[1] * u - c[1]], off = (q[0] * f[0] + q[1] * f[1]) * side; const r = Math.min(j.r, 0.5 * Math.hypot(A[0] - c[0], A[1] - c[1]), 0.5 * Math.hypot(B[0] - c[0], B[1] - c[1])); if (u > 0 && u < 1 && off < r) out.push({ at: [c[0] + f[0] * side * r, c[1] + f[1] * side * r], on: js.length === 1 ? j.b : k === 0 ? (js[0].a === a.part ? js[0].b : js[0].a) : (js[1].b === b.part ? js[1].a : js[1].b), j }); });
  out.push({ at: B, on: b.part }); return out; }
export const length = (p: { at: V }[]) => p.slice(1).reduce((n, q, i) => n + Math.hypot(q.at[0] - p[i].at[0], q.at[1] - p[i].at[1]), 0);
/** Force of one unit of pull on each point of the path. */
export function pulls(p: { at: V; on: Part }[]): { at: V; on: Part; f: V }[] { return p.map((q, i) => { const f: V = [0, 0]; for (const o of [p[i - 1], p[i + 1]]) if (o) { const d: V = [o.at[0] - q.at[0], o.at[1] - q.at[1]], L = Math.hypot(...d) || 1; f[0] += d[0] / L; f[1] += d[1] / L; } return { at: q.at, on: q.on, f }; }); }
/** Parts that hang beyond a joint. */
export const beyond = (j: Joint): Part[] => { const o: Part[] = [j.b]; for (const k of JOINTS) if (o.includes(k.a) && !o.includes(k.b)) o.push(k.b); return o; };
export interface Load { part: Part; at: V; m: number }
/** Turning force of weight about each joint, on everything beyond it. */
export function weightAt(t: Record<Part, Placed>, loads: Load[] = []): number[] { return JOINTS.map((j) => { const c = world(t[j.a], j.at), far = beyond(j); let q = 0; for (const p of PARTS) if (far.includes(p)) q -= (world(t[p], MASS[p].c)[0] - c[0]) * MASS[p].m * G; for (const l of loads) if (far.includes(l.part)) q -= (world(t[l.part], l.at)[0] - c[0]) * l.m * G; return q; }); }
export function turnAt(s: Sinew, t: Record<Part, Placed>): number[] { const f = pulls(path(s, t)); return JOINTS.map((j) => { const c = world(t[j.a], j.at), far = beyond(j); return f.reduce((q, x) => far.includes(x.on) ? q + (x.at[0] - c[0]) * x.f[1] - (x.at[1] - c[1]) * x.f[0] : q, 0); }); }
/** Pull of each sinew that best balances the weight (none may push). Joints at the end of their travel carry load by bone alone. */
export function balance(sinews: Sinew[], pose: Record<string, number | undefined>, t: Record<Part, Placed>, loads: Load[] = [], knees = false): { pull: number[]; miss: number[] } {
  const free = (v: number[]) => (knees ? v.map((x, i) => (i ? x : 0)) : v), w = free(weightAt(t, loads)), cols = sinews.map((s) => free(turnAt(s, t))), scale = 0.05, n = sinews.length; JOINTS.forEach((j, i) => { const a = pose[j.id] ?? 0; if (a <= j.lo + 0.02) cols.push(JOINTS.map((_, k) => (k === i ? scale : 0))); if (a >= j.hi - 0.02) cols.push(JOINTS.map((_, k) => (k === i ? -scale : 0))); });
  const x = cols.map(() => 0), res = [...w]; for (let it = 0; it < 4000; it++) { let ch = 0; for (let c = 0; c < cols.length; c++) { const col = cols[c], d = col.reduce((a, v) => a + v * v, 0) + 1e-7; if (d < 1e-6) continue; const g = col.reduce((a, v, i) => a + v * res[i], 0) + 1e-7 * x[c], nx = Math.max(0, Math.min(c < n ? MOST : 1e6, x[c] - g / d)), dx = nx - x[c]; if (dx) { x[c] = nx; col.forEach((v, i) => { res[i] += v * dx; }); ch = Math.max(ch, Math.abs(dx)); } } if (ch < 0.01) break; } return { pull: x.slice(0, n), miss: res }; }
