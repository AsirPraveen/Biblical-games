/** The hill in cells, and what moves in it. Seeded, so the same digging always gives the same water. Nothing is drawn here. */
export const W = 120, H = 150, AIR = 0, EARTH = 1, STONE = 2, WATER = 3, SAND = 4, GATE = 8; // a gate's cells are GATE + its number
export interface Box { x: number; y: number; w: number; h: number } export interface Spring { x: number; y: number; w: number; left: number } export interface Cistern extends Box { need: number } export interface Trough extends Box { most: number }
export interface Level { name: string; cells: Uint8Array; springs: Spring[]; cisterns: Cistern[]; lamps: Box[]; troughs: Trough[]; gates: Box[]; baskets: number; tip?: string; /** A worked answer, and tempting ways that must not work: [tick, what, ...] each. */ solve: any[][]; bad: any[][][] }
/** A stroke is a line of points in blocks (5 cells); a number opens that gate. Each inner list begins with the tick it happens at. */
export type Stroke = [number, number][]; export type End = '' | 'won' | 'doused' | 'fed' | 'spent';
export class Hill {
  c: Uint8Array; dir = new Int8Array(W * H); springs: Spring[]; dug = 0; tick = 0; end: End = ''; lost = 0; private r = 12345; private calm = 0; private was = -1; full: number[]; fed: number[];
  constructor(public l: Level) { this.c = l.cells.slice(); this.springs = l.springs.map((s) => ({ ...s })); this.full = l.cisterns.map(() => 0); this.fed = l.troughs.map(() => 0); }
  private rnd() { this.r ^= this.r << 13; this.r ^= this.r >>> 17; this.r ^= this.r << 5; return this.r & 0xffff; }
  get baskets() { return Math.max(0, this.l.baskets - this.dug); }
  /** Dig a round hole; true when earth or sand was taken. */
  dig(x: number, y: number, rad = 2.7) { let n = 0; for (let j = Math.floor(y - rad); j <= y + rad; j++) for (let i = Math.floor(x - rad); i <= x + rad; i++) if (i > 0 && j > 0 && i < W - 1 && j < H - 1 && (i - x) ** 2 + (j - y) ** 2 <= rad * rad && this.c[j * W + i] === EARTH && this.dug < this.l.baskets) { this.c[j * W + i] = AIR; this.dug++; n++; } return n > 0; }
  drag(x0: number, y0: number, x1: number, y1: number) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); let any = false; for (let i = 0; i <= n; i++) any = this.dig(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n) || any; return any; }
  open(g: number) { let any = false; for (let i = 0; i < this.c.length; i++) if (this.c[i] === GATE + g) { this.c[i] = AIR; any = true; } return any; }
  count(b: Box, k = WATER) { let n = 0; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (this.c[y * W + x] === k) n++; return n; }
  step() {
    const c = this.c, t = this.tick++; for (const s of this.springs) if (s.left > 0 && t % 2 === 0) for (let i = 0; i < s.w && s.left > 0; i++) { const p = s.y * W + s.x + i; if (c[p] === AIR) { c[p] = WATER; s.left--; } }
    for (let y = H - 1; y >= 0; y--) { const right = (this.rnd() & 1) === 1; for (let k = 0; k < W; k++) { const x = right ? k : W - 1 - k, p = y * W + x, m = c[p]; if (m !== WATER && m !== SAND) continue; if (y === H - 1) { c[p] = AIR; if (m === WATER) this.lost++; continue; } const b = p + W, free = (q: number) => c[q] === AIR || (m === SAND && c[q] === WATER), go = (q: number) => { const o = c[q]; c[q] = m; c[p] = o; this.dir[q] = this.dir[p]; };
        if (free(b)) { if (m === WATER && y < H - 3 && c[b + W] === AIR) go(b + W); else go(b); continue; } const d = this.rnd() & 1 ? 1 : -1; let moved = false; for (const e of [d, -d]) if (x + e >= 0 && x + e < W && free(b + e) && free(p + e)) { go(b + e); moved = true; break; } if (moved || m === SAND) continue;
        let e = this.dir[p] || d, far = 0; for (let turn = 0; turn < 2 && !far; turn++) { for (let n = 1; n <= 7; n++) { const X = x + e * n; if (X < 0 || X >= W) { c[p] = AIR; this.lost++; far = -1; break; } if (c[p + e * n] !== AIR) break; far = n; if (c[b + e * n] === AIR) break; } if (!far) e = -e; } if (far > 0) { this.dir[p] = e; go(p + e * far); this.dir[p + e * far] = e; } } }
    if (this.end) return; if (t % 6 === 0) this.judge();
  }
  private judge() {
    const l = this.l, c = this.c; this.full = l.cisterns.map((b) => Math.min(1, this.count(b) / b.need)); this.fed = l.troughs.map((b) => this.count(b) / b.most); for (const b of l.lamps) if (this.count(b) > 5) { this.end = 'doused'; return; } if (this.fed.some((f) => f >= 1)) { this.end = 'fed'; return; } if (this.full.every((f) => f >= 1)) { this.end = 'won'; return; }
    // Is there still water enough, counting what is on the way?
    let wet = 0; for (let i = 0; i < c.length; i++) if (c[i] === WATER) wet++; const left = this.springs.reduce((n, s) => n + s.left, 0), need = l.cisterns.reduce((n, b, i) => n + (1 - this.full[i]) * b.need, 0), have = l.cisterns.reduce((n, b) => n + Math.min(b.need, this.count(b)), 0); if (left + wet - have < need - 1) { this.end = 'spent'; return; }
    // Nothing moves and nothing more can be dug.
    const sum = this.full.reduce((a, b) => a + b, 0) + this.lost + left; this.calm = sum === this.was && !this.baskets ? this.calm + 1 : 0; this.was = sum; if (this.calm > 60 && !l.gates.some((_, g) => c.includes(GATE + g))) this.end = 'spent';
  }
}
/** Play a level by its worked answer; used by the tests and the tools. */
export function play(l: Level, strokes = l.solve as any[][], most = 4000, each?: (h: Hill) => void) { const h = new Hill(l), todo = strokes.map((s) => ({ at: s[0] as number, what: s.slice(1) })); while (!h.end && h.tick < most) { while (todo.length && todo[0].at <= h.tick) for (const w of todo.shift()!.what) { if (typeof w === 'number') h.open(w); else for (let i = 1; i < w.length; i++) h.drag(w[i - 1][0] * 5 + 2.5, w[i - 1][1] * 5 + 2.5, w[i][0] * 5 + 2.5, w[i][1] * 5 + 2.5); } h.step(); each?.(h); } return h; }
