import { describe, expect, it } from 'vitest';
import LEVELS from '../src/levels.json';
import { daily } from '../src/generate';
import { type Cell, type Kind, type Level, KINDS, cellsAt, fits, piecesOf, rulesFor, shapeOf, solved, troubles, widthOf } from '../src/rules';
import { hint, solve } from '../src/solver';

const rooms = LEVELS as Level[];
const level = (room: string[], ...animals: Kind[]): Level => ({ room, animals });
const put = (...spots: Cell[]) => new Map(spots.map((s, i) => [i, s] as const));
const wrong = (l: Level, p: Map<number, Cell>) => troubles(l, piecesOf(l), p).map((t) => t.rule);

describe('the rules', () => {
  it('mirrors partners inside the same box', () => {
    for (const kind of KINDS) {
      const w = widthOf(kind);
      const flip = shapeOf({ kind, mirrored: false }).map(([x, y]) => `${w - 1 - x},${y}`).sort();
      expect(shapeOf({ kind, mirrored: true }).map(String).sort()).toEqual(flip);
    }
  });
  it('keeps animals off walls, hay, edges and each other', () => {
    const l = level(['.#h.'], 'mouse'), ps = piecesOf(l);
    expect([0, 1, 2, 3, 4, -1].map((x) => fits(l, ps, new Map([[1, [3, 0]]]), ps[0], [x, 0]))).toEqual([true, false, false, false, false, false]);
  });
  it('wants partners side by side, not corner to corner', () => {
    const l = level(['..', '..'], 'mouse');
    expect(wrong(l, put([0, 0], [1, 1]))).toEqual(['apart']);
    expect(wrong(l, put([0, 0], [1, 0]))).toEqual([]);
  });
  it('knows who hunts and who sleeps', () => {
    expect(wrong(level(['........'], 'fox', 'hare'), put([0, 0], [2, 0], [4, 0], [5, 0]))).toEqual(['hunted']);
    expect(wrong(level(['........'], 'fox', 'hare'), put([0, 0], [2, 0], [5, 0], [6, 0]))).toEqual([]);
    expect(wrong(level(['........'], 'donkey', 'owl'), put([0, 0], [2, 0], [4, 0], [5, 0]))).toEqual(['woken']);
  });
  it('feeds a pair when one of them can reach', () => {
    expect(wrong(level(['h....'], 'sheep'), put([1, 0], [3, 0]))).toEqual([]);
    expect(wrong(level(['h.....'], 'sheep'), put([2, 0], [4, 0]))).toEqual(['hungry']);
    expect(wrong(level(['......'], 'sheep'), put([2, 0], [4, 0]))).toEqual([]);
  });
  it('wants giraffes at the window', () => {
    const l = level(['....', '....', '....', '....'], 'giraffe');
    expect(wrong(l, put([0, 0], [2, 0]))).toEqual([]);
    expect(wrong(l, put([0, 1], [2, 1]))).toEqual(['low', 'low']);
  });
});

describe('the rooms', () => {
  it('has thirty, and every one can be done', () => {
    expect(rooms).toHaveLength(30);
    rooms.forEach((l, i) => {
      const [answer] = solve(l).answers;
      expect(answer, `room ${i + 1}`).toBeTruthy();
      const ps = piecesOf(l);
      expect(solved(l, ps, answer)).toBe(true);
      const cells = ps.flatMap((p) => cellsAt(p, answer.get(p.id)!).map(String));
      expect(new Set(cells).size).toBe(cells.length);
      expect(l.room.every((r) => r.length === l.room[0].length && /^[.#h]+$/.test(r))).toBe(true);
    });
  });
  it('introduces a rule only from the room that explains it', () => {
    const about = (i: number, w: string) => rulesFor(rooms[i]).some((r) => r.includes(w));
    for (let i = 0; i < 4; i++) expect(rulesFor(rooms[i])).toHaveLength(1);
    expect(about(4, 'Fox')).toBe(true);
    for (let i = 0; i < 10; i++) expect(about(i, 'owl')).toBe(false);
    expect(about(10, 'owl')).toBe(true);
    for (let i = 0; i < 14; i++) expect(about(i, 'hay')).toBe(false);
    expect(about(14, 'hay')).toBe(true);
    for (let i = 0; i < 20; i++) expect(about(i, 'Giraffe')).toBe(false);
    expect(about(20, 'Giraffe')).toBe(true);
  });
  it('brings every animal aboard', () => {
    expect([...new Set(rooms.flatMap((l) => l.animals))].sort()).toEqual([...KINDS].sort());
  });
});

describe('hints', () => {
  it('lead out of any muddle', () => {
    let slowest = 0, seed = 7;
    const r = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (const l of rooms) {
      const ps = piecesOf(l), at = new Map<number, Cell>();
      for (const p of ps) {
        if (r() < 0.5) continue;
        const spot: Cell = [Math.floor(r() * l.room[0].length), Math.floor(r() * l.room.length)];
        if (fits(l, ps, at, p, spot)) at.set(p.id, spot);
      }
      let steps = 0;
      while (!solved(l, ps, at)) {
        const t = performance.now(), h = hint(l, at);
        slowest = Math.max(slowest, performance.now() - t);
        expect(h).toBeTruthy();
        if (h!.to) at.set(h!.id, h!.to); else at.delete(h!.id);
        expect(++steps).toBeLessThan(ps.length * 3);
      }
    }
    console.log(`slowest hint ${Math.round(slowest)} ms`);
  });
});

describe('the daily room', () => {
  it('can always be done, and is the same all day', () => {
    let slowest = 0;
    for (let d = 1; d <= 42; d++) {
      const t = performance.now(), l = daily(2027, 0, d);
      slowest = Math.max(slowest, performance.now() - t);
      expect(solve(l).answers).toHaveLength(1);
      if (d < 8) expect(daily(2027, 0, d)).toEqual(l);
    }
    console.log(`slowest daily room ${Math.round(slowest)} ms`);
  });
});
