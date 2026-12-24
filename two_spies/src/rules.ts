/** Two spies who always step together, and guards who look where they are going. Nothing is drawn here. */
export type Dir = 0 | 1 | 2 | 3; export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; export type Kind = 'stand' | 'turn' | 'walk';
export interface Guard { x: number; y: number; d: Dir; kind: Kind } export interface Board { w: number; h: number; rows: string[]; guards: Guard[] }
/** Rows are made of: # wall, . floor, f flax, G a square to reach, A and B the spies. */
export interface State { a: number; b: number; g: number[] } export const cell = (b: Board, x: number, y: number) => (x < 0 || y < 0 || x >= b.w || y >= b.h ? '#' : b.rows[y][x]); const wall = (b: Board, i: number, d: number) => { const x = (i % b.w) + DX[d], y = Math.floor(i / b.w) + DY[d]; return cell(b, x, y) === '#'; }; const next = (b: Board, i: number, d: number) => i + DX[d] + DY[d] * b.w;
/** A guard is kept as place times four plus the way it looks. */
export function start(b: Board): State { let a = 0, c = 0; b.rows.forEach((r, y) => [...r].forEach((k, x) => { if (k === 'A') a = y * b.w + x; if (k === 'B') c = y * b.w + x; })); return { a, b: c, g: b.guards.map((g) => (g.y * b.w + g.x) * 4 + g.d) }; }
const flax = (b: Board, i: number) => b.rows[Math.floor(i / b.w)][i % b.w] === 'f'; export const goal = (b: Board, i: number) => b.rows[Math.floor(i / b.w)][i % b.w] === 'G'; export const won = (b: Board, s: State) => goal(b, s.a) && goal(b, s.b);
/** What a guard sees: straight on until a wall. Flax and other guards do not stop the eye, but flax hides who is in it. */
export function sees(b: Board, g: number): number[] { const d = g & 3, out: number[] = []; let i = g >> 2; while (!wall(b, i, d)) { i = next(b, i, d); out.push(i); } return out; }
export function patrol(b: Board, g: number[]): number[] { return g.map((v, k) => { const i = v >> 2, d = v & 3, kind = b.guards[k].kind; if (kind === 'stand') return v; if (kind === 'turn') return i * 4 + ((d + 1) & 3); const no = (j: number, q: number) => wall(b, j, q) || flax(b, next(b, j, q)) || g.some((o, n) => n !== k && b.guards[n].kind !== 'walk' && o >> 2 === next(b, j, q)); if (no(i, d)) return i * 4 + ((d + 2) & 3); const j = next(b, i, d); return j * 4 + (no(j, d) ? (d + 2) & 3 : d); }); }
export interface Turn { s: State; caught: number; by: number; moved: boolean }
/** One step. `d` is 4 to wait. `caught` is 1 for the first spy, 2 for the second, 3 for both. */
export function step(b: Board, s: State, d: number): Turn {
  let { a, b: c } = s; const at = (i: number) => s.g.some((g) => g >> 2 === i); if (d < 4) { const can = (i: number) => !wall(b, i, d) && !at(next(b, i, d)); let ma = can(a), mc = can(c); if (ma && next(b, a, d) === c && !mc) ma = false; if (mc && next(b, c, d) === a && !ma) mc = false; if (ma) a = next(b, a, d); if (mc) c = next(b, c, d); }
  const g = patrol(b, s.g); let caught = 0, by = -1; g.forEach((v, k) => { const spot = sees(b, v), i = v >> 2; const hit = (p: number) => i === p || (!flax(b, p) && spot.includes(p)); const n = (hit(a) ? 1 : 0) | (hit(c) ? 2 : 0); if (n) { caught |= n; by = k; } }); return { s: { a, b: c, g }, caught, by, moved: a !== s.a || c !== s.b };
}
