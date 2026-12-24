import { describe, expect, it } from 'vitest';
import verses from './verses.json';
import { apply, attempt, check, count, depth, dice, key, lit, open, reach, solve, tonight, type Puzzle } from '../src/puzzle';
import { read } from '../src/store';
import { CHAPTERS, HOME, NIGHT } from '../src/story';
const plain = (t: string) => t.replace(/[\u2018\u2019]/g, "'");
const tiny: Puzzle = { w: 5, h: 5, walls: [[2, 0]], lamps: [{ x: 2, y: 2, open: 15 }], marks: [[4, 2]], sleepers: [], posts: [[2, 4, 1]], oil: 4, answer: [2] };
describe('light', () => {
  it('goes as far as the oil, on four sides, and stops at walls', () => { expect(lit(tiny, [1]).size).toBe(4); expect(lit(tiny, [2]).size).toBe(7); expect(lit(tiny, [2]).has(key(2, 0))).toBe(false); expect(reach(tiny).most).toEqual([2]); });
  it('comes only from open sides', () => { const p = { ...tiny, lamps: [{ x: 2, y: 2, open: 2 }] }; expect([...lit(p, [2]).keys()]).toEqual([key(3, 2), key(4, 2)]); });
  it('does not pass through another lamp or a post', () => { const p = { ...tiny, lamps: [...tiny.lamps, { x: 3, y: 2, open: 15 }], posts: [[2, 3, 1]] as [number, number, number][] }, r = reach(p); expect(r.need[0].has(key(4, 2))).toBe(false); expect(r.need[0].has(key(2, 3))).toBe(true); expect(r.need[0].has(key(2, 4))).toBe(false); });
  it('knows when all is well', () => { expect(check(tiny, [2]).done).toBe(true); expect(check(tiny, [1]).done).toBe(false); expect(check({ ...tiny, sleepers: [[0, 2]] }, [2]).done).toBe(false); expect(check({ ...tiny, oil: 1 }, [2]).done).toBe(false); });
});
describe('the forty puzzles', () => {
  const all = CHAPTERS.flatMap((c, k) => c.levels.map((p, i) => ({ name: `${k + 1}.${i + 1}`, p, k, i })));
  it('are forty, eight for each parable, and the last has ten lamps', () => { expect(all.length).toBe(40); expect(all[39].p.lamps.length).toBe(10); });
  it.each(all)('$name can be reasoned out to its one answer', ({ p }) => { const z = solve(p); expect(z.ok).toBe(true); expect(z.range.low).toEqual(p.answer); expect(check(p, p.answer).done).toBe(true); const seen = new Set<number>(); for (const [x, y] of [...p.walls, ...p.lamps.map((l) => [l.x, l.y]), ...p.marks, ...p.sleepers, ...p.posts]) { expect(x >= 0 && y >= 0 && x < p.w && y < p.h).toBe(true); expect(seen.has(key(x, y))).toBe(false); seen.add(key(x, y)); } });
  it('have one answer when everything is tried (up to seven lamps)', () => { for (const { p, name } of all) if (p.lamps.length <= 7) expect(`${name} ${count(p)}`).toBe(`${name} 1`); }, 60000);
  it('grow harder in each chapter, and bring in one new thing at a time', () => { CHAPTERS.forEach((c, k) => { expect(depth(c.levels[7])).toBeGreaterThan(depth(c.levels[0]) + 3); for (const p of c.levels) { if (k < 1) expect(p.sleepers.length).toBe(0); if (k < 2) expect(p.posts.length).toBe(0); if (k < 3) expect(p.lamps.every((l) => l.open === 15)).toBe(true); } }); });
});
describe('reasoning', () => {
  it('never throws away the right answer', () => { const r = dice(3); let n = 0; for (let t = 0; t < 4000 && n < 60; t++) { const p = attempt({ w: 6, h: 6, lamps: 5, walls: 4, sleepers: 2, posts: 2, steps: 5, shutters: true }, r); if (!p) continue; n++; let g = open(p); for (const s of solve(p).steps) { g = apply(g, s); p.answer.forEach((a, i) => { expect(a).toBeGreaterThanOrEqual(g.low[i]); expect(a).toBeLessThanOrEqual(g.high[i]); }); } expect(count(p)).toBe(1); } expect(n).toBeGreaterThan(30); }, 60000);
  it('makes a good puzzle for each night, quickly, and the same one for everybody', () => { for (let d = 20812; d < 20842; d++) { const t = Date.now(), p = tonight(d); expect(solve(p).ok).toBe(true); expect(Date.now() - t).toBeLessThan(2500); } expect(tonight(20812)).toEqual(tonight(20812)); }, 90000);
});
describe('words and saving', () => {
  it('quotes the Bible exactly', () => { for (const x of [...CHAPTERS, ...CHAPTERS.map((c) => c.end), HOME, NIGHT]) expect(plain((verses as Record<string, string>)[x.ref])).toContain(plain(x.quote)); });
  it('survives damaged saves', () => { for (const r of [null, '', '{', '[]', '5', '{"done":["9-99",4],"oil":{"0-1":[99],"x":[1]},"nights":["a"]}']) expect(read(r)).toEqual({ done: [], oil: {}, sound: true, nights: [] }); expect(read('{"done":["0-1","0-1"],"sound":false}')).toMatchObject({ done: ['0-1'], sound: false }); });
});
