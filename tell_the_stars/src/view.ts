/* Looking about the sky: directions to the page and back (stereographic, so shapes stay true). */
import { D, type V3 } from './sky';
export class View {
  az = 66; alt = 40; fov = 95; w = 1; h = 1; K = 1; R: V3 = [1, 0, 0]; U: V3 = [0, 0, 1]; F: V3 = [0, 1, 0]; cy = 0;
  /** `cy`: how far above the middle of the page the middle of the view lies, in points. */
  set(w: number, h: number) { this.w = w; this.h = h; const A = this.az * D, B = this.alt * D, s = Math.sin(A), c = Math.cos(A), S = Math.sin(B), C = Math.cos(B); this.F = [s * C, c * C, S]; this.R = [c, -s, 0]; this.U = [-s * S, -c * S, C]; this.K = Math.min(Math.max(w, h * 0.8), h * 1.25) / 2 / Math.tan((this.fov * D) / 4); }
  to(v: ArrayLike<number>): [number, number, number] { const f = v[0] * this.F[0] + v[1] * this.F[1] + v[2] * this.F[2], k = this.K / Math.max(0.02, 1 + f); return [this.w / 2 + (v[0] * this.R[0] + v[1] * this.R[1]) * k, this.h / 2 - (v[0] * this.U[0] + v[1] * this.U[1] + v[2] * this.U[2]) * k, f]; }
  from(x: number, y: number): V3 { const X = (x - this.w / 2) / this.K, Y = (this.h / 2 - y) / this.K, r = X * X + Y * Y, d = 1 + r; return [0, 1, 2].map((i) => (2 * X * this.R[i] + 2 * Y * this.U[i] + (1 - r) * this.F[i]) / d) as V3; }
  drag(dx: number, dy: number) { const k = 1 / this.K / D; this.az = (this.az - (dx * k * 2) / Math.max(0.35, Math.abs(Math.cos(this.alt * D))) + 360) % 360; this.alt = Math.max(4, Math.min(140, this.alt + dy * k * 2)); }
  get half(): [number, number] { return [this.w / 2 / this.K, this.h / 2 / this.K]; }
}
