import { type Game, home, type House, type Move, moves, other, over, play } from './rules';
export const LAND = { each: 1 };
/** How good a position is for a house. Fields held count for less as the Jubilee comes near. */
export function worth(g: Game, me: House): number { const left = Math.max(0, 50 - g.year) / 49; let v = g.barn[me] - g.barn[other(me)]; for (let f = 0; f < 14; f++) { const mine = g.holder[f] === me, own = home(f) === me; v += (own ? 1 : -1) * g.grain[f] * (0.9 - left * 0.62) + (mine ? 1 : -1) * (Math.floor((56 - g.year) / 7) + left * LAND.each); } return v; }
let looked = 0, limit = Infinity;
function search(g: Game, me: House, depth: number, a: number, b: number): number {
  if (depth === 0 || over(g) || ++looked > limit) return worth(g, me); const mine = g.turn === me, next = moves(g).map((m) => play(g, m)); if (depth > 1) { const k = next.map((n) => worth(n, me)); next.sort((x, y) => (mine ? 1 : -1) * (k[next.indexOf(y)] - k[next.indexOf(x)])); }
  if (mine) { let v = -1e9; for (const n of next) { v = Math.max(v, search(n, me, depth - 1, a, b)); a = Math.max(a, v); if (a >= b) break; } return v; } let v = 1e9; for (const n of next) { v = Math.min(v, search(n, me, depth - 1, a, b)); b = Math.min(b, v); if (a >= b) break; } return v;
}
export interface Mind { depth: number; slip: number }
/** Choose a move. `slip` is how loosely the mind judges, in grains. */
export function choose(g: Game, m: Mind, rnd: () => number = Math.random): Move { const me = g.turn, all = moves(g); if (all.length === 1) return all[0]; looked = 0; limit = 60000; let best = all[0], top = -1e9; for (const x of all) { const v = search(play(g, x), me, m.depth - 1, -1e9, 1e9) + (rnd() - 0.5) * 2 * m.slip; if (v > top) { top = v; best = x; } } return best; }
