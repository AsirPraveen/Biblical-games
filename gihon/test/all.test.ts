import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { read } from '../src/save';
import verses from '../src/verses.json';
import { AIR, EARTH, GATE, H, Hill, type Level, play, SAND, STONE, W, WATER } from '../src/water';
const bare = (f: (c: Uint8Array) => void, o: Partial<Level> = {}): Level => { const c = new Uint8Array(W * H); f(c); return { name: '', cells: c, springs: [], cisterns: [], lamps: [], troughs: [], gates: [], baskets: 100, solve: [], bad: [], ...o }; }, many = (h: Hill, k: number) => h.c.reduce((n, v) => n + +(v === k), 0), box = (c: Uint8Array, x: number, y: number, w: number, hh: number, k: number) => { for (let j = y; j < y + hh; j++) for (let i = x; i < x + w; i++) c[j * W + i] = k; };
describe('water and sand', () => {
  it('water is neither made nor lost in a closed tank, and lies level', () => { const h = new Hill(bare((c) => { box(c, 20, 60, 60, 60, STONE); box(c, 25, 60, 50, 55, AIR); box(c, 25, 62, 12, 40, WATER); })); const n = many(h, WATER); for (let i = 0; i < 1500; i++) h.step(); expect(many(h, WATER)).toBe(n); const tops = Array.from({ length: 50 }, (_, x) => { let y = 0; while (h.c[y * W + 25 + x] !== WATER && y < H - 1) y++; return y; }); expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1); });
  it('sand sinks through water and heaps up', () => { const h = new Hill(bare((c) => { box(c, 20, 60, 60, 60, STONE); box(c, 25, 60, 50, 55, AIR); box(c, 25, 95, 50, 20, WATER); box(c, 45, 62, 10, 20, SAND); })); const s = many(h, SAND), w = many(h, WATER); for (let i = 0; i < 1200; i++) h.step(); expect([many(h, SAND), many(h, WATER)]).toEqual([s, w]); const height = (x: number) => { let n = 0; for (let y = 60; y < 115; y++) if (h.c[y * W + x] === SAND) n++; return n; }; expect(height(50)).toBeGreaterThan(height(36)); expect(height(50)).toBeGreaterThan(5); });
  it('water leaves at the foot of the hill, and is counted', () => { const h = new Hill(bare((c) => box(c, 50, 20, 5, 5, WATER))); for (let i = 0; i < 400; i++) h.step(); expect(many(h, WATER)).toBe(0); expect(h.lost).toBe(25); });
  it('digging takes only earth, and only while baskets last', () => { const h = new Hill(bare((c) => { box(c, 10, 10, 80, 80, EARTH); box(c, 40, 10, 5, 80, STONE); box(c, 60, 10, 5, 80, SAND); }, { baskets: 60 })); h.drag(20, 50, 80, 50); expect(h.dug).toBe(60); expect(h.baskets).toBe(0); expect(many(h, STONE)).toBe(400); expect(many(h, SAND)).toBe(400); expect(h.dig(20, 70)).toBe(false); });
});
describe('the twelve plates', () => {
  LEVELS.forEach((l, i) => { it(`${i + 1}, ${l.name}: the worked answer brings the water in`, () => { const h = play(l); expect(h.end).toBe('won'); expect(h.dug).toBeLessThanOrEqual(l.baskets * 0.95); expect(h.fed.every((f) => f < 1)).toBe(true); }); it(`${i + 1}: the tempting ways fail, and so does doing nothing`, () => { for (const b of [...l.bad, [[0]]]) expect(play(l, b, 3000).end).not.toBe('won'); }); });
  it('the same digging always gives the same water', () => { const a = play(LEVELS[7]), b = play(LEVELS[7]); expect(a.tick).toBe(b.tick); expect(a.c).toEqual(b.c); });
  it('caves, tanks and lamps are open, springs are in the air, gates have cells', () => { for (const l of LEVELS) { for (const s of l.springs) for (let i = 0; i < s.w; i++) expect(l.cells[s.y * W + s.x + i]).toBe(AIR); for (const b of [...l.cisterns, ...l.troughs, ...l.lamps]) expect(l.cells[(b.y + b.h - 1) * W + b.x + 2]).toBe(AIR); l.gates.forEach((_, g) => expect(l.cells.includes(GATE + g)).toBe(true)); expect(l.springs.reduce((n, s) => n + s.left, 0)).toBeGreaterThan(l.cisterns.reduce((n, c) => n + c.need, 0)); } });
});
describe('words and saves', () => {
  it('verses are exact', () => { if (!existsSync('../_shared/kjv.json')) return; const k = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')); for (const [r, t] of Object.entries(verses)) expect(t).toBe(k[r]); });
  it('a save comes back, nonsense does not', () => { const k = { best: LEVELS.map((_, i) => (i < 4 ? 400 + i : 0)), sound: false }; expect(read(JSON.stringify(k))).toEqual(k); for (const t of [null, '', '{', '[]', 'null', '2']) expect(read(t)).toEqual({ best: LEVELS.map(() => 0), sound: true }); expect(read('{"best":[-3,"x",99999,1.5]}').best.every((b) => b === 0)).toBe(true); });
});
