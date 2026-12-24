import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allClues, can, type Clue, clues, cut, finished, hint, KEYS, learn, LINES, lineDone, reason, wrong } from '../src/logic';
import P from '../src/panels.json';
import pictures from '../src/pictures.json';
import { fresh, pack, read, unpack } from '../src/save';
import verses from '../src/verses.json';
const all = (P as { pic: string; ground: number; fixed: number[] }[][]).flatMap((s, i) => s.map((p, q) => ({ ...p, name: `${i + 1}.${q + 1}`, i, q })));
describe('one line', () => {
  it('numbers are runs of one colour, ground left out', () => { expect(clues([0, 1, 1, 2, 0, 2, 2, 0, 0, 1])).toEqual([[2, 1], [1, 2], [2, 2], [1, 1]]); expect(clues([0, 0])).toEqual([]); });
  it('agrees with trying every way there is', () => {
    const every = (n: number, m: number): number[][] => (n ? every(n - 1, m).flatMap((r) => Array.from({ length: m + 1 }, (_, c) => [...r, c])) : [[]]), lines = every(6, 2); let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let t = 0; t < 250; t++) { const truth = lines[Math.floor(r() * lines.length)], cl: Clue[] = clues(truth), known = truth.map((c) => (r() < 0.25 ? c : -1)), ok = lines.filter((l) => JSON.stringify(clues(l)) === JSON.stringify(cl) && l.every((c, i) => known[i] < 0 || known[i] === c)); const bits = truth.map((_, i) => ok.reduce((b, l) => b | (1 << l[i]), 0)); expect(can(known, cl)).toEqual(bits); }
    expect(can([1, -1, 1], [[2, 1]])).toBeNull();
  });
});
describe('the 42 panels', () => {
  all.forEach((p) => it(`${p.name} can be reasoned out with no guess, and only one way`, () => { const pic = cut(p.pic, p.ground), cl = allClues(pic); expect(pic.length).toBe(100); expect(Math.max(...cl.map((c) => c.length))).toBeLessThanOrEqual(7); expect(p.fixed.length).toBeLessThanOrEqual(5); const start = pic.map((c, i) => (p.fixed.includes(i) ? c : -1)), r = reason(start, cl); expect(r.state).toEqual(pic); expect(finished(start, pic)).toBe(false); }));
  it('put together they are the seven pictures', () => { for (const p of all) for (let y = 0; y < 10; y++) expect(p.pic.slice(y * 10, y * 10 + 10)).toBe((pictures as string[][])[p.i][Math.floor(p.q / 3) * 10 + y].slice((p.q % 3) * 10, (p.q % 3) * 10 + 10)); });
  it('hints alone finish every panel, and are never wrong', () => { for (const p of all) { const pic = cut(p.pic, p.ground), cl = allClues(pic), s = pic.map((c, i) => (p.fixed.includes(i) ? c : -1)); for (let n = 0; n < 200 && !finished(s, pic); n++) { const h = hint(s, cl)!; expect(h).not.toBeNull(); for (const [i, c] of h.cells) { expect(c).toBe(pic[i]); expect(LINES[h.k]).toContain(i); s[i] = c; } } expect(finished(s, pic)).toBe(true); } });
  it('wrong tiles are found, right lines are known', () => { const p = all[0], pic = cut(p.pic, p.ground), cl = allClues(pic), s = pic.map(() => -1); expect(wrong(s, pic)).toEqual([]); const a = pic.findIndex((c) => c === 0); s[a] = 2; expect(wrong(s, pic)).toEqual([a]); expect(LINES.every((_, k) => lineDone(pic, k, cl[k]))).toBe(true); expect(lineDone(s, 0, cl[0])).toBe(false); expect(learn(pic, 0, cl[0])).toEqual([]); });
  it('the ground counts as nothing', () => { expect(cut('.b', KEYS.indexOf('.'))).toEqual([0, 2]); expect(cut('.b', -1)).toEqual([1, 2]); });
});
describe('words and saves', () => {
  it('verses are exact: six for each sign, two for the end', () => { expect(verses.map((v) => v.length)).toEqual([6, 6, 6, 6, 6, 6, 6, 2]); if (!existsSync('../_shared/kjv.json')) return; const k = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')); for (const [r, t] of verses.flat()) expect(t).toBe(k[r]); });
  it('a save comes back, nonsense does not', () => { const k = fresh(); k.done[1][4] = true; k.work['0.3'] = pack(Array.from({ length: 100 }, (_, i) => (i % 10) - 1)); k.told = true; expect(read(JSON.stringify(k))).toEqual(k); expect(unpack(k.work['0.3'])[0]).toBe(-1); for (const t of [null, '', '{', '[]', 'null', '4']) expect(read(t)).toEqual(fresh()); expect(read(JSON.stringify({ done: [[1, 'x', true]], work: { '9.9': 'a', '0.0': '12', '0.1': 7 } }))).toEqual({ ...fresh(), done: fresh().done.map((r, i) => r.map((_, q) => !i && q === 2)) }); });
});
