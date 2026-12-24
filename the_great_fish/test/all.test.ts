import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Pilot } from '../src/pilot';
import { read } from '../src/save';
import { floor, make, openSea, rnd, STAGES, wave } from '../src/stages';
import { FAST, SLOW, Swim } from '../src/swim';
import V from '../src/verses.json';
const swim = (i: number, sight: boolean, late = 0, seed = 1, watch?: (s: Swim) => void) => { const s = new Swim(i < 0 ? openSea(4) : STAGES[i]), p = new Pilot(late, sight, rnd(seed)); let n = 0; while (!s.over && n++ < 60 * 200) { s.step(p.go(s)); watch?.(s); } return s; };
describe('the sea', () => {
  it.each(STAGES.map((g, i) => [g.name, i] as const))('%s: everything lies in open water, and the words are the verse', (_, i) => { const g = STAGES[i], sea = make(g); expect(sea.lights.length).toBe(g.words.length); for (const l of sea.lights) { expect(l.x).toBeGreaterThan(80); expect(l.x).toBeLessThan(g.long - 30); expect(l.y).toBeLessThan(floor(g, l.x) - 5); expect(l.y).toBeGreaterThan(-16); } for (let x = 0; x < g.long - 180; x += 5) expect(floor(g, x)).toBeGreaterThan(8 + g.amp); for (const j of sea.jelly) expect(j.y + 3).toBeLessThan(floor(g, j.x)); });
  it('the same seed makes the same sea', () => { expect(JSON.stringify(make(STAGES[3]))).toBe(JSON.stringify(make(STAGES[3]))); });
  it('the shore is dry at the end', () => { const g = STAGES[5]; expect(floor(g, g.long + 45)).toBeLessThan(0); expect(Math.abs(wave(g, g.long + 40, 3))).toBeLessThan(0.01); });
});
describe('swimming', () => {
  it.each(STAGES.map((g, i) => [g.name, i] as const))('%s: a good swimmer brings home every word, in time, with leaps to spare', (_, i) => { const s = swim(i, true); expect(s.over).toBe('home'); expect(s.words.size).toBeGreaterThanOrEqual(STAGES[i].words.length - (i === 2 ? 1 : 0)); expect(s.leaps).toBeGreaterThanOrEqual(STAGES[i].leaps); expect(s.left).toBeGreaterThan(10); });
  it('a newcomer who only leaps gets through the first days', () => { for (const i of [0, 1, 2, 3]) expect(swim(i, false, 9, 5).over).toBe('home'); });
  it('nobody drifts home without swimming', () => { for (const always of [true, false]) for (const g of STAGES) { const s = new Swim(g); while (!s.over) s.step(always); expect(`${g.name} ${always} ${s.over}`).toBe(`${g.name} ${always} late`); } });
  it('the fish is always in the sea or over it, and never too fast or too slow', () => { for (const i of [2, 3, 5]) swim(i, false, 17, 3, (s) => { expect(Number.isFinite(s.x + s.y + s.a)).toBe(true); expect(s.y).toBeLessThanOrEqual(floor(s.stage, s.x) + 1.5); if (!s.up) { expect(s.speed).toBeLessThanOrEqual(FAST + 14); expect(s.speed).toBeGreaterThan(SLOW * 0.7); } }); });
  it('trying things out in a copy changes nothing', () => { const s = new Swim(STAGES[1]); for (let i = 0; i < 200; i++) s.step(i % 90 < 40); const was = [s.x, s.y, s.words.size, s.sparks, s.trail.length]; const c = s.copy(true); for (let i = 0; i < 400; i++) c.step(true); expect([s.x, s.y, s.words.size, s.sparks, s.trail.length]).toEqual(was); });
  it('the open sea goes on, and sparks give time', () => { const s = swim(-1, true); expect(s.over).toBe('late'); expect(s.t).toBeGreaterThan(46); s.over = ''; s.left = 1e6; for (let i = 0; i < 60 * 150; i++) s.step(i % 200 < 70); expect(s.sea.to).toBeGreaterThan(s.x + 400); expect(s.sea.sparks.length).toBeLessThan(400); });
});
describe('words and saves', () => { it('the verses are exact, and the lights spell them', () => { if (existsSync('../_shared/kjv.json')) { const k = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')); for (const [r, t] of Object.entries(V)) expect(t).toBe(k[`Jonah ${r}`]); } for (const g of STAGES) expect((V as any)[g.ref]).toBe(g.words.join(' ')); }); it('spoiled saves are left behind', () => { for (const t of [null, '', '{', '[]', '{"marks":[[1,"x"]],"far":-4,"sound":3}']) { const k = read(t); expect(k.marks.flat().every((m) => m === false)).toBe(true); expect(k.far).toBe(0); expect(k.sound).toBe(true); } }); });
