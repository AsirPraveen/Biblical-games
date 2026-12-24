import { writeFileSync } from 'node:fs';
import { attempt, depth, dice, KINDS, type Puzzle, type Wish } from '../src/puzzle';
const W = (w: number, h: number, lamps: number, walls: number, sleepers: number, posts: number, steps: number, shutters = false): Wish => ({ w, h, lamps, walls, sleepers, posts, steps, shutters });
const PLAN: Wish[][] = [
  [W(4, 4, 1, 1, 0, 0, 1), W(4, 5, 2, 2, 0, 0, 2), W(5, 5, 3, 3, 0, 0, 4), W(5, 5, 3, 4, 0, 0, 4), W(5, 6, 4, 4, 0, 0, 6), W(5, 6, 4, 5, 0, 0, 6), W(6, 6, 5, 5, 0, 0, 7), W(6, 6, 5, 6, 0, 0, 7)],
  [W(4, 5, 2, 2, 1, 0, 3), W(5, 5, 3, 3, 1, 0, 4), W(5, 6, 3, 3, 2, 0, 4), W(5, 6, 4, 4, 2, 0, 6), W(6, 6, 4, 4, 3, 0, 6), W(6, 6, 5, 5, 3, 0, 8), W(6, 7, 6, 5, 3, 0, 9), W(6, 7, 6, 6, 4, 0, 9)],
  [W(5, 5, 3, 2, 0, 1, 4), W(5, 5, 3, 2, 0, 2, 4), W(5, 6, 4, 3, 1, 2, 6), W(6, 6, 4, 4, 1, 2, 6), W(6, 6, 5, 4, 1, 3, 8), W(6, 7, 6, 4, 2, 3, 9), W(6, 7, 6, 5, 2, 4, 9), W(6, 8, 7, 5, 2, 4, 11)],
  [W(4, 5, 3, 2, 0, 0, 4, true), W(5, 5, 4, 2, 1, 0, 5, true), W(5, 6, 4, 3, 1, 1, 6, true), W(5, 6, 5, 3, 1, 2, 7, true), W(6, 6, 6, 4, 2, 2, 9, true), W(6, 7, 6, 4, 2, 2, 9, true), W(6, 7, 7, 5, 3, 3, 11, true), W(6, 8, 8, 5, 3, 3, 12, true)],
  [W(6, 7, 7, 5, 3, 2, 11), W(6, 7, 7, 5, 3, 3, 11, true), W(6, 8, 8, 6, 3, 3, 12), W(6, 8, 8, 6, 3, 3, 13, true), W(7, 8, 9, 6, 4, 3, 14), W(7, 8, 9, 6, 4, 4, 14, true), W(7, 9, 10, 7, 4, 4, 15), W(7, 9, 10, 7, 4, 5, 16, true)],
];
const only = process.argv[2] ? [Number(process.argv[2])] : [0, 1, 2, 3, 4];
for (const c of only) {
  const t0 = Date.now(), out: Puzzle[] = PLAN[c].map((o, i) => {
    const r = dice(1000 * (c + 1) + i), want = [1, 2, 3, 4, 5, 6, 7, 8][i] + (c > 1 ? 1 : 0) + (c === 4 ? 2 : 0), end = Date.now() + 5500; let best: Puzzle | null = null, top = -1e9;
    while (Date.now() < end && top < 90) { const p = attempt(o, r); if (!p) continue; const d = depth(p), v = (Math.abs(d - want) < 0.6 ? 80 : 0) - Math.abs(d - want) * 4 + KINDS(p) * 1.6 + Math.min(p.marks.length, 9) * 0.3; if (v > top) { top = v; best = p; } }
    if (!best) throw new Error(`no puzzle ${c + 1}.${i + 1}`); console.log(`${c + 1}.${i + 1} lamps ${best.lamps.length} oil ${best.oil} marks ${best.marks.length} kinds ${KINDS(best)} depth ${depth(best)} (wanted ${want})`); return best; });
  writeFileSync(`src/levels${c + 1}.json`, JSON.stringify(out)); console.log('chapter', c + 1, Date.now() - t0, 'ms');
}
