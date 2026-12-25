/** The clay as plain numbers: the outer radius at 41 heights, how tall it stands, and how much clay there is. Nothing here draws. */
export const N = 41; export interface Pot { r: number[]; h: number; clay: number; sway: number; fallen: number }
export interface Order { id: string; name: string; ref: string; h: number; at: [number, number][]; thick: number }
/** The vessels asked for, as (part of the height, radius). Thickness is what the wall comes to when the shape is right. */
export const ORDERS: Order[] = [
  { id: 'bowl', name: 'A bowl for the dew', ref: 'Judges 6:38', h: 0.72, thick: 0.1, at: [[0, 0.4], [0.18, 0.55], [0.5, 0.8], [1, 0.96]] },
  { id: 'cup', name: 'A cup to run over', ref: 'Psalms 23:5', h: 0.95, thick: 0.095, at: [[0, 0.44], [0.12, 0.38], [0.45, 0.47], [1, 0.58]] },
  { id: 'bason', name: 'A bason for washing feet', ref: 'John 13:5', h: 0.56, thick: 0.09, at: [[0, 0.72], [0.4, 0.98], [0.85, 1.12], [1, 1.2]] },
  { id: 'pot', name: 'A pot for the broth', ref: 'Judges 6:19', h: 1.05, thick: 0.09, at: [[0, 0.46], [0.3, 0.86], [0.55, 0.92], [0.85, 0.62], [1, 0.7]] },
  { id: 'cruse', name: 'A new cruse for salt', ref: '2 Kings 2:20', h: 1.15, thick: 0.09, at: [[0, 0.38], [0.3, 0.66], [0.55, 0.62], [0.8, 0.3], [1, 0.38]] },
  { id: 'torch', name: 'A pitcher to hide a lamp', ref: 'Judges 7:19', h: 1.5, thick: 0.085, at: [[0, 0.42], [0.3, 0.7], [0.55, 0.72], [0.8, 0.46], [1, 0.56]] },
  { id: 'reapers', name: 'A vessel for the reapers', ref: 'Ruth 2:9', h: 1.55, thick: 0.08, at: [[0, 0.4], [0.35, 0.74], [0.62, 0.88], [0.86, 0.6], [1, 0.72]] },
  { id: 'barrel', name: 'A barrel for the meal', ref: '1 Kings 17:14', h: 1.7, thick: 0.08, at: [[0, 0.62], [0.3, 0.88], [0.6, 0.9], [0.88, 0.7], [1, 0.76]] },
  { id: 'rebekah', name: 'A pitcher for the well', ref: 'Genesis 24:15', h: 1.85, thick: 0.075, at: [[0, 0.38], [0.25, 0.7], [0.5, 0.76], [0.74, 0.36], [0.88, 0.32], [1, 0.48]] },
  { id: 'oil', name: 'One vessel more, for the oil', ref: '2 Kings 4:6', h: 1.95, thick: 0.072, at: [[0, 0.26], [0.3, 0.6], [0.62, 0.8], [0.84, 0.36], [1, 0.42]] },
  { id: 'deed', name: 'An earthen vessel to last many days', ref: 'Jeremiah 32:14', h: 2.15, thick: 0.07, at: [[0, 0.5], [0.08, 0.56], [0.5, 0.58], [0.84, 0.56], [0.92, 0.44], [1, 0.5]] },
  { id: 'bottle', name: "A potter's earthen bottle", ref: 'Jeremiah 19:1', h: 2, thick: 0.068, at: [[0, 0.44], [0.25, 0.78], [0.45, 0.72], [0.62, 0.3], [0.86, 0.2], [1, 0.32]] },
];
const mix = (a: number, b: number, t: number) => a + (b - a) * t; export const LOW = 0.34, HIGH = 2.45, SLIM = 0.15, WIDE = 1.26;
/** A smooth curve through the given points. */
export function curve(at: [number, number][]): number[] { const n = at.length, d = at.map((_, i) => { const a = at[Math.max(0, i - 1)], b = at[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }); return Array.from({ length: N }, (_, k) => { const y = k / (N - 1); let i = 0; while (i < n - 2 && y > at[i + 1][0]) i++; const [x0, a] = at[i], [x1, b] = at[i + 1], w = x1 - x0, t = (y - x0) / w, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * w * d[i] + (3 * t2 - 2 * t3) * b + (t3 - t2) * w * d[i + 1]; }); }
/** The wall's area over 2 pi, floor and all. */
const area = (r: number[], h: number) => { let a = (r[0] * r[0]) / 2; const dy = h / (N - 1); for (let i = 1; i < N; i++) a += ((r[i] + r[i - 1]) / 2) * Math.hypot(dy, r[i] - r[i - 1]); return a; };
export const wall = (p: Pot) => Math.min(0.26, p.clay / area(p.r, p.h)); export const shapeOf = (o: Order) => ({ r: curve(o.at), h: o.h }); export const clayFor = (o: Order) => o.thick * area(curve(o.at), o.h);
export const THIN = 0.046, TEAR = 0.03;
/** Fresh clay, centred and opened by the thumbs: low and thick. */
export function lump(clay: number): Pot { const w = Math.min(0.74, 0.5 + clay * 0.55); return { r: Array.from({ length: N }, (_, i) => w * (1 + 0.1 * Math.sin((i / (N - 1)) * Math.PI))), h: Math.min(0.72, 0.42 + clay * 0.5), clay, sway: 0, fallen: 0 }; }
export const radiusAt = (p: { r: number[]; h: number }, y: number) => { const k = Math.max(0, Math.min(N - 1.001, (y / p.h) * (N - 1))), i = Math.floor(k); return mix(p.r[i], p.r[i + 1], k - i); };
/** A hand on the clay at height y: `out` moves the wall there, `up` lifts it. */
export function press(p: Pot, y: number, out: number, up: number) {
  if (p.fallen) return; const top = Math.max(0, Math.min(1, y / p.h)), t = wall(p), soft = 0.11 + 0.05 * p.h; out = Math.max(-0.07, Math.min(0.07, out)); up = Math.max(-0.07, Math.min(0.07, up)) * (0.25 + 0.75 * top); const h0 = p.h; p.h = Math.max(LOW, Math.min(HIGH, p.h + up)); up = p.h - h0;
  for (let i = 0; i < N; i++) { const d = ((i / (N - 1)) * p.h - top * p.h) / soft, foot = i < 4 ? 0.55 + i * 0.1125 : 1; p.r[i] = Math.max(SLIM, Math.min(WIDE, p.r[i] + out * Math.exp(-d * d) * foot)); }
  if (out || up) { const q = [...p.r]; for (let i = 1; i < N - 1; i++) { const d = ((i / (N - 1)) * p.h - top * p.h) / (soft * 1.4), k = 0.1 * Math.exp(-d * d); p.r[i] = mix(q[i], (q[i - 1] + q[i + 1]) / 2, k); } } p.sway += (Math.abs(out) + Math.abs(up) * 0.7) * (0.17 + (0.05 / t) ** 3 * 0.55);
}
/** A wet sponge: takes out ridges where it rests. */
export function smooth(p: Pot, y: number) { if (p.fallen) return; const top = y / p.h, q = [...p.r]; for (let i = 1; i < N - 1; i++) { const d = (i / (N - 1) - top) / 0.16; p.r[i] = mix(q[i], (q[i - 1] + q[i + 1]) / 2, 0.5 * Math.exp(-d * d)); } p.sway *= 0.97; }
/** Time passes. Says true in the moment the vessel is marred. */
export function turn(p: Pot, dt: number): boolean {
  if (p.fallen) { p.fallen = Math.min(1, p.fallen + dt / 1.1); const k = 1 - Math.exp(-dt * 4.5); p.h = mix(p.h, 0.4, k); for (let i = 0; i < N; i++) { const y = i / (N - 1); p.r[i] = mix(p.r[i], 0.86 - 0.3 * y + 0.05 * Math.sin(i * 1.3), k); } p.sway *= Math.exp(-dt * 2); return false; }
  const t = wall(p); p.sway *= Math.exp(-dt * 1.5); if (t < THIN) p.sway += dt * 1.5 * ((THIN - t) / (THIN - TEAR)) ** 1.5 * 1.35; if (p.sway >= 1) { p.sway = 1; p.fallen = 0.001; return true; } return false;
}
/** How near two outlines are, 0 to 1, by the space between them. */
export function likeness(p: { r: number[]; h: number }, o: { r: number[]; h: number }): number { const top = Math.max(p.h, o.h), n = 80; let off = 0, all = 0; for (let i = 0; i < n; i++) { const y = ((i + 0.5) / n) * top, a = y <= p.h ? radiusAt(p, y) : 0, b = y <= o.h ? radiusAt(o, y) : 0; off += Math.abs(a - b); all += b; } return Math.max(0, 1 - (off / all) * 1.25); }
export const PASS = 0.8; export const marks = (l: number) => (l >= 0.94 ? 3 : l >= 0.88 ? 2 : l >= PASS ? 1 : 0);
