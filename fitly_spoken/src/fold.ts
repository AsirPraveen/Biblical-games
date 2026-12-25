/* What a shape of paper brings together. No drawing here, only counting.
   A strip has n lines, numbered from 0. A crease is a number: 3 is the gap above line 3, 3.5 is line 3 itself,
   which then becomes the spine. Cut into lengths of p lines and laid one on another, every line lies on the one p lines before it. */
export interface Line { text: string; tag: string[]; ref?: string }
export type Shape = { kind: 'fold'; at: number[] } | { kind: 'cut'; per: number };
export type Pair = [number, number];
export const FLAT: Shape = { kind: 'fold', at: [] };

/** Lines that lie face to face. */
export function facing(n: number, s: Shape): Pair[] {
  const out: Pair[] = [];
  if (s.kind === 'cut') { if (s.per >= 2 && s.per < n) for (let i = 0; i + s.per < n; i++) out.push([i, i + s.per]); return out; }
  const at = [...s.at].sort((a, b) => a - b);
  at.forEach((c, k) => {
    const lo = k ? Math.ceil(at[k - 1]) : 0, hi = k + 1 < at.length ? Math.floor(at[k + 1]) : n;
    for (let a = Math.floor(c) - 1, b = Math.ceil(c); a >= lo && b < hi; a--, b++) out.push([a, b]);
  });
  return out;
}
export const shares = (a: Line, b: Line) => a.tag.some((t) => b.tag.includes(t));
export const golden = (lines: Line[], s: Shape) => facing(lines.length, s).filter(([a, b]) => shares(lines[a], lines[b]));
export const creases = (n: number, onLines = true) => Array.from({ length: 2 * n - 3 }, (_, i) => 1 + i / 2).filter((c) => onLines || c % 1 === 0);

/** The one fold that turns most to gold; ties go to the fold with fewer lines left staring at strangers. */
export function bestFold(lines: Line[]): { shape: Shape; gold: number; miss: number } {
  let best = { shape: FLAT as Shape, gold: 0, miss: 0 };
  for (const c of creases(lines.length)) { const shape: Shape = { kind: 'fold', at: [c] }, all = facing(lines.length, shape).length, gold = golden(lines, shape).length; if (gold > best.gold || (gold === best.gold && gold && all - gold < best.miss)) best = { shape, gold, miss: all - gold }; }
  return best;
}
/** The shortest cut that turns most to gold, measured against how many could have. */
export function bestCut(lines: Line[]): { shape: Shape; gold: number; miss: number } {
  let best = { shape: FLAT as Shape, gold: 0, miss: 0 }, top = -1;
  for (let per = 2; per < lines.length; per++) { const shape: Shape = { kind: 'cut', per }, all = lines.length - per, gold = golden(lines, shape).length, v = gold - (all - gold) * 0.5; if (gold && v > top + 1e-9) { top = v; best = { shape, gold, miss: all - gold }; } }
  return best;
}
/** Steps: a crease wherever a line ends on the word the next begins with. */
export function bestPleats(lines: Line[]): { shape: Shape; gold: number; miss: number } {
  const at: number[] = [];
  for (let i = 1; i < lines.length; i++) if (shares(lines[i - 1], lines[i]) && (!at.length || i - at[at.length - 1] > 1)) at.push(i);
  const shape: Shape = { kind: 'fold', at }; return { shape, gold: at.length, miss: at.length ? Math.max(0, lines.length - 2 * at.length - 2) : 0 };
}
