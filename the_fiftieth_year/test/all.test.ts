import { describe, expect, it } from 'vitest';
import verses from './verses.json';
import { choose } from '../src/mind';
import { begin, canBuy, type Event, type Game, home, lots, moves, over, path, play, price, total } from '../src/rules';
import { read } from '../src/save';
import { END, GIFT, LESSONS, MINDS, RESTS, TITLE } from '../src/words';
const dice = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
const at = (grain: number[], o: Partial<Game> = {}): Game => ({ ...begin(), grain, ...o });
describe('rules', () => {
  it('sows one in each field and passes over the field that was sown', () => { const g = at([0, 0, 0, 0, 0, 0, 15, 0, 0, 0, 0, 0, 0, 0]); expect(path(g, 6)).toEqual([7, 8, 9, 10, 11, 12, 13, 0, 1, 2, 3, 4, 5, 7, 8]); });
  it('reaps a full last field and full fields behind it, leaving one', () => { const g = play(at([3, 1, 3, 3, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0]), { sow: 0 }); expect(g.grain.slice(0, 4)).toEqual([0, 2, 1, 1]); expect(g.barn).toEqual([6, 0]); });
  it('sells only poor fields, at a price that falls', () => { const g = at([0, 0, 0, 0, 0, 0, 1, 1, 0, 3, 0, 0, 0, 0], { barn: [9, 2] }); expect(canBuy(g, 6)).toBe(true); const n = play(g, { sow: 6, buy: true }); expect(n.holder[7]).toBe(0); expect(n.barn).toEqual([4, 7]); expect(canBuy({ ...g, barn: [4, 2] }, 6)).toBe(false); expect(canBuy({ ...g, grain: [0, 0, 0, 0, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0] }, 6)).toBe(false); const p = Array.from({ length: 49 }, (_, i) => price(i + 1)); expect(p[0]).toBe(5); expect(p[48]).toBe(1); expect([...p].sort((a, b) => b - a)).toEqual(p); });
  it('lets a house redeem only its own field', () => { const h = begin().holder.slice(); h[3] = 1; h[9] = 0; const g = at(begin().grain, { holder: h, barn: [9, 0] }); expect(moves(g).filter((m) => 'redeem' in m)).toEqual([{ redeem: 3 }]); const n = play(g, { redeem: 3 }); expect(n.holder[3]).toBe(0); expect(n.barn).toEqual([4, 5]); });
  it('rests every seventh year and sends every field home at the end', () => { const h = begin().holder.slice(); h[3] = 1; const log: Event[] = []; const n = play(at([2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], { year: 48, holder: h }), { sow: 0 }, log); expect(log.map((e) => e.kind)).toEqual(['sow', 'sabbath', 'jubilee']); expect(n.barn).toEqual([6, 8]); expect(n.holder).toEqual(begin().holder); expect(over(n)).toBe(true); });
  it('gives to a house that has nothing to sow', () => { const g = at([0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0], { turn: 1, barn: [2, 8] }), n = play(g, { sow: 7 }); expect(n.barn).toEqual([2, 5]); expect(n.grain.slice(0, 3)).toEqual([1, 1, 1]); });
  it('keeps every grain, in five hundred matches at random', () => { for (let k = 0; k < 500; k++) { const r = dice(k * 31 + 1); let g = begin((k % 2) as 0 | 1, lots(r)), n = 0; while (!over(g)) { const all = moves(g), before = total(g), log: Event[] = []; g = play(g, all[Math.floor(r() * all.length)], log); const more = log.reduce((q, e) => q + (e.kind === 'sabbath' ? e.fields.length + 14 : 0), 0), t = total(g); expect(t[0] + t[1]).toBe(before[0] + before[1] + more); expect(Math.min(...g.grain, ...g.barn)).toBeGreaterThanOrEqual(0); expect(over(g) || g.year % 7 !== 0).toBe(true); expect(++n).toBeLessThan(50); } expect(g.holder.every((h, i) => h === home(i))).toBe(true); } });
  it('draws equal lots for both houses', () => { for (let k = 0; k < 200; k++) { const l = lots(dice(k)); expect(l.reduce((a, b) => a + b)).toBe(21); expect(Math.min(...l)).toBeGreaterThan(1); } });
});
describe('the four minds', () => {
  const duel = (a: number, b: number, n: number) => { let w = 0; for (let k = 0; k < n; k++) { const r = dice(k * 71 + 3); let g = begin((k % 2) as 0 | 1, lots(dice(k >> 1))); while (!over(g)) g = play(g, choose(g, MINDS[g.turn ? b : a], r)); const t = total(g); w += t[0] > t[1] ? 1 : t[0] === t[1] ? 0.5 : 0; } return w / n; };
  it('are each stronger than the one before', () => { expect(duel(1, 0, 40)).toBeGreaterThan(0.65); expect(duel(2, 1, 40)).toBeGreaterThan(0.52); expect(duel(3, 2, 12)).toBeGreaterThan(0.52); }, 90000);
  it('answer quickly', () => { let g = begin(0, lots(dice(4))), slow = 0; while (!over(g)) { const t = Date.now(); const m = choose(g, MINDS[3], dice(1)); slow = Math.max(slow, Date.now() - t); g = play(g, m); } expect(slow).toBeLessThan(700); }, 60000);
});
describe('lessons, words, saving', () => {
  it('every lesson can be done, and shows what it says', () => { const kinds = [['sow'], ['sow', 'reap', 'reap'], ['sow', 'buy'], ['redeem'], ['sow', 'sabbath', 'jubilee']]; LESSONS.forEach((l, i) => { const ok = moves(l.game).filter(l.want); expect(ok.length).toBeGreaterThan(0); for (const m of ok) { const log: Event[] = []; play(l.game, m, log); expect(log.map((e) => e.kind).filter((k) => i !== 4 || (k !== 'reap' && k !== 'buy'))).toEqual(kinds[i]); } }); });
  it('quotes the Bible exactly', () => { expect(RESTS.length).toBe(7); for (const x of [...RESTS, ...END, GIFT, TITLE]) expect((verses as Record<string, string>)[x.ref]).toContain(x.quote); });
  it('survives damaged saves', () => { const clean = read(null); for (const r of ['', '{', '5', '[]', '{"match":{"mode":9}}', '{"match":{"mode":1,"game":{"grain":[1]}},"wins":[1],"start":7}']) expect(read(r)).toEqual(clean); const m = { mode: 2, game: begin(), left: 3 }; expect(read(JSON.stringify({ ...clean, match: m })).match).toEqual(m); });
});
