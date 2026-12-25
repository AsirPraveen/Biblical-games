/** The field: what stands, what lies, what was carried. One cell is a handful. */
export const N = 104, SIZE = 26, CELL = SIZE / N, SHEAF = 190, TOTAL = N * N;
const hash = (i: number) => { const s = Math.sin(i * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
export class Field {
  stand = new Float32Array(TOTAL).fill(1); /** what the eye sees, easing down */ seen = new Float32Array(TOTAL).fill(1); fall = new Float32Array(TOTAL); reaped = 0; carried = 0; px = new Uint8Array(TOTAL * 4); dirty = true; sheaves: { x: number; z: number; r: number; /** not yet fetched */ left: boolean }[] = []; /** somebody went back for the last sheaf */ fetched = false; private rows = 0;
  constructor(public seed = 1) { this.paint(0); }
  at(x: number, z: number) { const i = Math.floor(x / CELL + N / 2), j = Math.floor(z / CELL + N / 2); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; }
  private each(x: number, z: number, r: number, f: (k: number, d: number) => void) { const i0 = Math.max(0, Math.floor((x - r) / CELL + N / 2)), i1 = Math.min(N - 1, Math.floor((x + r) / CELL + N / 2)), j0 = Math.max(0, Math.floor((z - r) / CELL + N / 2)), j1 = Math.min(N - 1, Math.floor((z + r) / CELL + N / 2)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = (i + 0.5 - N / 2) * CELL - x, dz = (j + 0.5 - N / 2) * CELL - z, d = dx * dx + dz * dz; if (d <= r * r) f(j * N + i, Math.sqrt(d)); } }
  /** A sickle's reach. What is cut is carried, but for the little that always drops; or, on purpose, it is let fall. */
  reap(x: number, z: number, r: number, letFall = false) { let n = 0, got = 0; this.each(x, z, r, (k) => { if (this.stand[k] < 0.5) return; this.stand[k] = 0; n++; const drops = letFall ? 0.8 : hash(k + this.seed * 977) < 0.015 ? 0.7 : 0; this.fall[k] = Math.min(1, this.fall[k] + drops); got += 1 - drops; }); this.reaped += n; this.carried += got; return n; }
  /** Out of what is already in the arms. */
  drop(x: number, z: number, amount: number) { const a = Math.min(amount, this.carried); if (a <= 0) return 0; let left = a; this.each(x, z, 0.8, (k) => { if (left <= 0 || this.stand[k] > 0.5) return; const g = Math.min(left, 1 - this.fall[k], 0.5); this.fall[k] += g; left -= g; }); this.carried -= a - left; this.dirty = true; return a - left; }
  /** A forgotten sheaf comes apart where it stood; it was never in the barn. */
  drop0(x: number, z: number, amount: number) { let left = Math.min(amount, this.carried); this.carried -= left; for (const r of [1.4, 2.4]) this.each(x, z, r, (k) => { if (left <= 0 || this.stand[k] > 0.5) return; const g = Math.min(left, 1 - this.fall[k]); this.fall[k] += g; left -= g; }); this.dirty = true; }
  /** Picking up. Standing barley only when the reapers have done. */
  glean(x: number, z: number, r: number, most: number, standing = false) { let got = 0; this.each(x, z, r, (k) => { if (got >= most) return; const g = Math.min(this.fall[k], most - got); this.fall[k] -= g; got += g; if (standing && this.stand[k] > 0.5 && got < most) { this.stand[k] = 0; got += 1; } }); if (got) this.dirty = true; return got; }
  /** Every so often, a sheaf is bound and stood up. */
  bind(x: number, z: number, r: number) { if (Math.floor(this.carried / SHEAF) <= this.rows) return false; this.rows++; this.sheaves.push({ x, z, r, left: true }); return true; }
  left() { let s = 0, f = 0; for (let k = 0; k < TOTAL; k++) { if (this.stand[k] > 0.5) s++; f += this.fall[k]; } return { standing: s, fallen: f }; }
  /** Barley still standing within reach of each corner. */
  corners(r = 3.4) { const h = SIZE / 2; return [[-h, -h], [h, -h], [-h, h], [h, h]].map(([x, z]) => { let n = 0; this.each(x, z, r, (k) => { if (this.stand[k] > 0.5) n++; }); return n; }); }
  paint(dt: number) { let ch = this.dirty; for (let k = 0; k < TOTAL; k++) { if (this.seen[k] !== this.stand[k]) { this.seen[k] = this.stand[k] > this.seen[k] ? 1 : Math.max(0, this.seen[k] - dt * 5); ch = true; } } if (!ch) return false; for (let k = 0; k < TOTAL; k++) { this.px[k * 4] = this.seen[k] * 255; this.px[k * 4 + 1] = this.fall[k] * 255; } this.dirty = false; return true; }
}
