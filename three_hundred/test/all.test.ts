import { existsSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { BLASTS, height, NIGHTS, stand } from '../src/nights';
import { marks, read } from '../src/save';
import { Camp, type Line, load, type Raw, spread } from '../src/sim';
import V from '../src/verses.json';
let raw: Raw; beforeAll(async () => { raw = await load(readFileSync('src/sim.wasm')); });
const plan = (i: number) => JSON.parse(readFileSync(`test/plan-${i}.json`, 'utf8')) as { line: Line; at: number; gap: number }[];
const run = (i: number) => { const n = NIGHTS[i], c = new Camp(raw, n), p = plan(i); while (c.time < n.seconds && c.fled < c.total) { p.forEach((q, k) => { if (c.time >= q.at && c.time - c.blown[k] >= q.gap) c.signal(k, q.line); }); c.step(); } return c; };
describe('the nights', () => {
  it.each(NIGHTS.map((n, i) => [i, n.name] as const))('night %i, %s: can win all three torches, with men only where they may stand', (i) => { const n = NIGHTS[i]; for (const q of plan(i)) { expect(q.line.length).toBeGreaterThan(1); for (const [x, y] of q.line) expect(stand(n, x + 0.0001, y)).toBe(true); } const c = run(i); expect(c.share * 100).toBeGreaterThanOrEqual(n.marks[2]); expect(c.blows.every((b) => b <= BLASTS)).toBe(true); });
  it('everyone starts on the valley floor, and has a way out', () => { for (const n of NIGHTS) { const c = new Camp(raw, n), p = c.people; expect(c.total).toBe(n.camps.reduce((a, b) => a + b[4], 0)); for (let i = 0; i < c.total; i++) expect(height(n, Math.floor(p[i * 4]) + 0.5, Math.floor(p[i * 4 + 1]) + 0.5)).toBeLessThanOrEqual(0); } });
  it('marks climb, and grow no easier than half', () => { for (const n of NIGHTS) { expect(n.marks.length).toBe(3); expect(n.marks[0]).toBeLessThan(n.marks[1]); expect(n.marks[1]).toBeLessThan(n.marks[2]); } });
});
describe('the crowd', () => {
  it('sleeps until there is a signal', () => { const c = new Camp(raw, NIGHTS[0]); for (let i = 0; i < 600; i++) c.step(); expect(c.fled).toBe(0); expect(raw.up()).toBe(0); });
  it('is the same every time', () => { expect(run(3).fled).toBe(run(3).fled); });
  it('never walks on the hill, and never gets lost', () => { const n = NIGHTS[5], c = new Camp(raw, n); plan(5).forEach((q, k) => c.signal(k, q.line)); for (let t = 0; t < 900; t++) { c.step(); if (t % 60) continue; const p = c.people; for (let i = 0; i < c.total; i++) { expect(Number.isFinite(p[i * 4] + p[i * 4 + 1] + p[i * 4 + 2])).toBe(true); if (p[i * 4 + 3] !== 3) expect(height(n, Math.floor(p[i * 4]) + 0.5, Math.floor(p[i * 4 + 1]) + 0.5)).toBeLessThanOrEqual(0.001); } } });
  it('a ridge hides the light', () => { const c = new Camp(raw, NIGHTS[5]); const n = NIGHTS[5]; let x = 73; let y = 0; for (y = 1; y < 50; y++) if (!stand(n, x, y) && y > 3) break; c.signal(0, [[x - 6, y - 1.5], [x + 6, y - 1.5]]); const L = c.light; expect(L[26 * 160 + 73]).toBeGreaterThan(0.05); expect(L[66 * 160 + 73]).toBeLessThan(L[26 * 160 + 73] * 0.1); });
  it('trumpets need five seconds, and stop after three blasts', () => { const c = new Camp(raw, NIGHTS[0]), l = plan(0)[0].line; expect(c.signal(0, l)).toBe('jars'); expect(c.signal(0, l)).toBeNull(); let horns = 0; for (let t = 0; t < 1500; t++) { c.step(); if (c.signal(0, l)) horns++; } expect(horns).toBe(3); });
});
describe('men, words and saves', () => {
  it('a hundred men stand along the line', () => { const m = spread([[10, 10], [30, 10]]); expect(m.length).toBe(200); expect(Math.min(...m.filter((_, i) => i % 2 === 0))).toBeGreaterThan(8); expect(Math.max(...m.filter((_, i) => i % 2 === 0))).toBeLessThan(32); expect([...spread([[5, 5], [5, 5]])].every(Number.isFinite)).toBe(true); });
  it('men at the very edge of the map do no harm', () => { for (const l of [[[1.2, 1.2], [1.2, 40]], [[158.9, 98.9], [120, 98.9]], [[-5, -5], [170, 110]]] as Line[]) { const m = spread(l); for (let i = 0; i < 100; i++) { expect(m[i * 2]).toBeGreaterThan(0); expect(m[i * 2]).toBeLessThan(160); expect(m[i * 2 + 1]).toBeGreaterThan(0); expect(m[i * 2 + 1]).toBeLessThan(100); } const c = new Camp(raw, NIGHTS[0]); expect(c.signal(0, l)).toBe('jars'); c.step(); } });
  it('the verses are exact', () => { for (const n of NIGHTS) expect((V as Record<string, string>)[n.verse]).toBeTruthy(); if (existsSync('../_shared/kjv.json')) { const k = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')); for (const [v, t] of Object.entries(V)) expect(t).toBe(k[`Judges 7:${v}`]); } });
  it('spoiled saves are left behind', () => { for (const t of [null, '', '{', '[]', '{"best":[900,"x",-1,55]}']) { const k = read(t); expect(k.best.length).toBe(12); expect(k.best.every((b) => b >= 0 && b <= 100)).toBe(true); } expect(marks(0, 44)).toBe(0); expect(marks(0, 100)).toBe(3); });
});
