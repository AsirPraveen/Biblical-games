import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import levels from '../src/levels.json';
import { type Board, cell, patrol, sees, start, step, won } from '../src/rules';
import { read } from '../src/save';
import { solve } from '../src/solve';
import verses from '../src/verses.json';
const L = levels as unknown as (Board & { best: number })[], B = (rows: string[], guards: Board['guards'] = []): Board => ({ w: rows[0].length, h: rows.length, rows, guards });
describe('steps', () => {
  it('both men step together, and a wall holds one', () => { const b = B(['A..', 'B#.', 'GG.']); const t = step(b, start(b), 1); expect([t.s.a, t.s.b]).toEqual([1, 3]); expect(t.moved).toBe(true); });
  it('they never stand on one square, and follow one another in a line', () => { const b = B(['AB#', 'GG.']); let t = step(b, start(b), 1); expect([t.s.a, t.s.b, t.moved]).toEqual([0, 1, false]); const c = B(['AB..', 'GG..']); t = step(c, start(c), 1); expect([t.s.a, t.s.b]).toEqual([1, 2]); });
  it('both must arrive', () => { const b = B(['GG', 'AB']); expect(won(b, start(b))).toBe(false); expect(won(b, step(b, start(b), 0).s)).toBe(true); });
});
describe('guards', () => {
  it('see straight on until a wall, over flax, but not into it', () => { const b = B(['..f.#.', 'AB..GG'], [{ x: 0, y: 0, d: 1, kind: 'stand' }]); expect(sees(b, start(b).g[0])).toEqual([1, 2, 3]); const f = { a: 2, b: 7, g: start(b).g }; expect(step(b, f, 4).caught).toBe(0); expect(step(b, { ...f, a: 3 }, 4).caught).toBe(1); expect(step(b, { a: 7, b: 3, g: f.g }, 4).caught).toBe(2); });
  it('turn to the right, or walk and turn round', () => { const b = B(['...', 'A.B', 'G.G'], [{ x: 0, y: 0, d: 1, kind: 'walk' }, { x: 1, y: 2, d: 0, kind: 'turn' }]); let g = start(b).g; g = patrol(b, g); expect(g).toEqual([1 * 4 + 1, 7 * 4 + 1]); g = patrol(b, g); expect(g[0]).toBe(2 * 4 + 3); g = patrol(b, g); expect(g[0]).toBe(1 * 4 + 3); });
  it('cannot be walked into', () => { const b = B(['A..', 'B.G', '..G'], [{ x: 1, y: 0, d: 0, kind: 'stand' }]); expect(step(b, start(b), 1).s.a).toBe(0); });
});
describe('the 24 streets', () => {
  L.forEach((b, i) => it(`street ${i + 1} is sound and takes ${b.best} steps at the fewest`, () => {
    expect(b.rows.length).toBe(b.h); const all = b.rows.join(''); expect(all.length).toBe(b.w * b.h); expect(all).toMatch(/^[#.fGAB]+$/); expect([all.split('A').length, all.split('B').length, all.split('G').length]).toEqual([2, 2, 3]); for (const g of b.guards) expect(cell(b, g.x, g.y)).toBe('.');
    expect(step(b, start(b), 4).caught).toBe(0); const r = solve(b)!; expect(r.path.length).toBe(b.best); let s = start(b); r.path.forEach((d) => { const t = step(b, s, d); expect(t.caught).toBe(0); expect(d === 4 || t.moved).toBe(true); s = t.s; }); expect(won(b, s)).toBe(true);
  }));
  it('are all different, and grow longer', () => { expect(new Set(L.map((b) => b.rows.join())).size).toBe(24); const mean = (c: number) => L.slice(c * 6, c * 6 + 6).reduce((n, b) => n + b.best, 0); expect(mean(3)).toBeGreaterThan(mean(2)); expect(mean(2)).toBeGreaterThan(mean(1)); expect(mean(1)).toBeGreaterThan(mean(0)); });
  it('the solver knows when there is no way', () => { expect(solve(B(['A#G', 'B#G']))).toBeNull(); });
});
describe('words and saves', () => {
  it('verses are exact', () => { if (!existsSync('../_shared/kjv.json')) return; const k = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')); for (const [r, t] of Object.entries(verses)) expect(t).toBe(k[r]); });
  it('a save comes back, and nonsense is left out', () => { const best = L.map((b, i) => (i < 5 ? b.best + i : 0)); expect(read(JSON.stringify({ best, sound: false }))).toEqual({ best, sound: false }); for (const t of [null, '', '{', '[]', 'null', '7']) expect(read(t).best.every((x) => x === 0)).toBe(true); expect(read(JSON.stringify({ best: [1, -4, 'x', 9.5, null] })).best.slice(0, 5)).toEqual([0, 0, 0, 0, 0]); });
});
