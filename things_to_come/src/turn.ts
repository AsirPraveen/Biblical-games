/** Turning, with quaternions [x, y, z, w]. */
export type Q = [number, number, number, number]; export const norm = (q: Q): Q => { const l = Math.hypot(...q) || 1; return q.map((v) => v / l) as Q; };
export const mul = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const about = (x: number, y: number, z: number, a: number): Q => { const l = Math.hypot(x, y, z) || 1, s = Math.sin(a / 2) / l; return [x * s, y * s, z * s, Math.cos(a / 2)]; }; export const yaw = (a: number) => about(0, 1, 0, a);
export const apart = (a: Q, b: Q) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])));
export function slerp(a: Q, b: Q, t: number): Q { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } if (d > 0.9995) return norm(a.map((v, i) => v + (b[i] * s - v) * t) as Q); const w = Math.acos(d), p = Math.sin((1 - t) * w) / Math.sin(w), q = (Math.sin(t * w) / Math.sin(w)) * s; return a.map((v, i) => v * p + b[i] * q) as Q; }
export const mat = ([x, y, z, w]: Q): number[] => [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]; /* columns */
/** The four quarter turns all give two true shadows (some of them mirrored, or on each other's wall). Which is nearest, and how far? */
export function nearest(parts: Q[]): { k: number; far: number } { let best = { k: 0, far: 9 }; for (let k = 0; k < 4; k++) { const t = yaw((k * Math.PI) / 2), far = Math.max(...parts.map((q) => apart(q, t))); if (far < best.far) best = { k, far }; } return best; }
export const NEAR = 0.13; /* about seven and a half degrees */
