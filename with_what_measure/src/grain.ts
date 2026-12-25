/** Grain in a stone measure: columns that slump to their own slope, a stream that is still falling after you let go, and a rim it runs over. Slab units, y down. */
export const COLS = 80, X0 = 262, X1 = 738, FLOOR = 760, RIM = 590, LINE = 514; const DX = (X1 - X0) / COLS, STEEP = 0.52;
export type Seed = { x: number; y: number; vx: number; vy: number; vol: number; r: number };
export class Grain {
  h = new Float32Array(COLS); fly: Seed[] = []; spilled = 0; rate = 1 / 3.8; private due = 0; private still = 9; private n = 0; landed = 0;
  /** How full: 1 is the just line. */
  get level() { let s = 0; for (const v of this.h) s += v; return s / COLS / LINE; }
  get quiet() { return !this.fly.length && this.still > 0.9; }
  private rnd() { this.n = (this.n * 16807 + 11) % 2147483647; return (this.n % 10007) / 10007; }
  empty() { this.h.fill(0); this.fly = []; this.still = 9; }
  /** Fills at once, for coming back to a kept day. */
  fill(level: number) { this.empty(); this.h.fill(Math.min(level * LINE, RIM)); }
  step(dt: number, pouring: boolean, x = 500, drain = 0) {
    if (pouring) { this.due += dt * 130; this.still = 0; const per = this.rate / 130; while (this.due >= 1) { this.due--; this.fly.push({ x: x + (this.rnd() - 0.5) * 26, y: -30 - this.rnd() * 14, vx: (this.rnd() - 0.5) * 40, vy: 420, vol: per, r: 5 + this.rnd() * 2.4 }); } } else this.due = 0;
    this.landed = 0; for (const s of this.fly) { s.vy += 2200 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (!s.vol) continue; const c = Math.floor((s.x - X0) / DX); if (c < 0 || c >= COLS) { if (s.y > 160) { s.vol = 0; this.spilled++; } continue; } if (s.y >= FLOOR - this.h[c]) { const v = (s.vol * COLS * LINE) / 5; for (let k = -2; k <= 2; k++) this.h[Math.max(0, Math.min(COLS - 1, c + k))] += v; s.y = 9999; s.vol = 0; this.landed++; } }
    this.fly = this.fly.filter((s) => s.y < 1200); if (!this.fly.some((s) => s.vol)) this.still += dt; if (drain) for (let i = 0; i < COLS; i++) this.h[i] = Math.max(0, this.h[i] - drain * dt * LINE);
    // Once the stream has stopped the measure is knocked, and what is in it lies level.
    const lim = STEEP * Math.max(0.05, 1 - Math.max(0, this.still - 0.25) * 3) * DX, steep = STEEP * DX, h = this.h;
    for (let p = 0; p < 26; p++) { for (let i = p & 1; i < COLS - 1; i += 2) { const d = h[i] - h[i + 1], l = Math.min(h[i], h[i + 1]) > RIM - 8 ? steep : lim, a = Math.abs(d) - l; if (a > 0) { const m = a * 0.48 * Math.sign(d); h[i] -= m; h[i + 1] += m; } } for (const [e, side] of [[0, -1], [COLS - 1, 1]] as const) if (h[e] > RIM) { const over = (h[e] - RIM) * 0.4; h[e] -= over; if (p === 0 && over > 0.15 && this.fly.length < 400) { this.spilled++; this.fly.push({ x: 500 + side * (238 + this.rnd() * 20), y: 160, vx: side * (330 + this.rnd() * 260), vy: -120 - this.rnd() * 90, vol: 0, r: 5 + this.rnd() * 2.4 }); } } }
  }
}
