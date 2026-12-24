/** The shape of the place: a ring of wall on a hill with valleys on three sides. x is east, z is south. */
export const RING: readonly (readonly [number, number])[] = [
  [5.4, -5.8], [3, -8.8], [-0.6, -9.4], [-4.2, -8.4], [-6.8, -5.2], [-7.4, -1.2], [-6, 2.8], [-3.6, 6.2], [-0.2, 8.4], [3, 6.6], [4.9, 2.8], [5.7, -1.6],
];
const N = RING.length;
const CENTRE = [-0.8, -1] as const;
const inward = RING.map((a, i) => {
  const b = RING[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  let n = [-dz / l, dx / l] as [number, number];
  if (n[0] * (CENTRE[0] - a[0]) + n[1] * (CENTRE[1] - a[1]) < 0) n = [-n[0], -n[1]];
  return n;
});
const corner = RING.map((_, i) => { const p = inward[(i + N - 1) % N], q = inward[i], x = p[0] + q[0], z = p[1] + q[1], l = Math.hypot(x, z); return [x / l, z / l] as const; });
export const wrap = (t: number) => ((t % N) + N) % N;
/** A spot by the wall: t goes round the ring (3.5 is the middle of place 3), r is how far inside. */
export function spot(t: number, r = 0): { x: number; z: number } {
  t = wrap(t);
  const i = Math.floor(t) % N, f = t - Math.floor(t), a = RING[i], b = RING[(i + 1) % N], p = corner[i], q = corner[(i + 1) % N];
  return { x: a[0] + (b[0] - a[0]) * f + (p[0] + (q[0] - p[0]) * f) * r, z: a[1] + (b[1] - a[1]) * f + (p[1] + (q[1] - p[1]) * f) * r };
}
/** Which way the wall runs at a place, as a turn about the upright. */
export const heading = (i: number) => { const a = RING[i % N], b = RING[(i + 1) % N]; return Math.atan2(-(b[1] - a[1]), b[0] - a[0]); };
export const length = (i: number) => { const a = RING[i], b = RING[(i + 1) % N]; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
/** Distance outside the wall; below zero inside. */
export function outside(x: number, z: number): number {
  let d = Infinity, inn = false;
  for (let i = 0; i < N; i++) {
    const a = RING[i], b = RING[(i + 1) % N], ex = b[0] - a[0], ez = b[1] - a[1];
    const f = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)));
    d = Math.min(d, Math.hypot(x - a[0] - ex * f, z - a[1] - ez * f));
    if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inn = !inn;
  }
  return inn ? -d : d;
}
const ease = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function ground(x: number, z: number): number {
  const d = outside(x, z), slope = -0.075 * Math.max(0, z + 1);
  if (d <= 0.7) return slope;
  const north = ease(-3, -11, z), deep = 3 * (1 - north) + 0.5 * north;
  const bumps = Math.sin(x * 0.9 + z * 0.4) * 0.16 + Math.sin(z * 1.3 - x * 0.5) * 0.12;
  return slope - ease(0.7, 5.5, d) * deep + ease(7, 13, d) * (1.8 + north) + bumps * ease(1, 4, d);
}
