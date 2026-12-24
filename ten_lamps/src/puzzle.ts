/** Oil and light. A lamp with n drops shines n squares up, down, left and right, until a wall. */
export type Dir = 0 | 1 | 2 | 3;
export interface Lamp { x: number; y: number; /** Which of up, right, down, left are open. */ open: number }
export interface Puzzle { w: number; h: number; walls: [number, number][]; lamps: Lamp[]; marks: [number, number][]; sleepers: [number, number][]; posts: [number, number, number][]; oil: number; answer: number[] }
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const FAR = 5;
export const key = (x: number, y: number) => y * 32 + x;
/** For each lamp: the squares it can reach, and how many drops each one needs. Posts take light but stop it. */
export function reach(p: Puzzle): { need: Map<number, number>[]; most: number[] } {
  const stop = new Set(p.walls.map(([x, y]) => key(x, y))), posts = new Set(p.posts.map(([x, y]) => key(x, y))), lamps = new Set(p.lamps.map((l) => key(l.x, l.y))), need: Map<number, number>[] = [], most: number[] = [];
  for (const l of p.lamps) { const m = new Map<number, number>(); let far = 0; for (let d = 0; d < 4; d++) if (l.open & (1 << d)) for (let n = 1; n <= FAR; n++) { const x = l.x + DX[d] * n, y = l.y + DY[d] * n, k = key(x, y); if (x < 0 || y < 0 || x >= p.w || y >= p.h || stop.has(k) || lamps.has(k)) break; m.set(k, n); far = Math.max(far, n); if (posts.has(k)) break; } need.push(m); most.push(far); } return { need, most };
}
export const lit = (p: Puzzle, oil: number[], r = reach(p)) => { const s = new Map<number, number>(); r.need.forEach((m, i) => m.forEach((n, k) => { if (oil[i] >= n) s.set(k, (s.get(k) ?? 0) + 1); })); return s; };
export interface Check { marks: number; woken: [number, number][]; posts: boolean[]; used: number; done: boolean }
export function check(p: Puzzle, oil: number[], r = reach(p)): Check {
  const s = lit(p, oil, r), on = ([x, y]: number[]) => (s.get(key(x, y)) ?? 0) > 0, marks = p.marks.filter(on).length, woken = p.sleepers.filter(on), posts = p.posts.map(([x, y, n]) => (s.get(key(x, y)) ?? 0) === n), used = oil.reduce((a, b) => a + b, 0); return { marks, woken, posts, used, done: marks === p.marks.length && !woken.length && posts.every(Boolean) && used <= p.oil };
}
export type Why = 'only' | 'sleeper' | 'post-full' | 'post-need' | 'oil' | 'less' | 'more';
export interface Step { lamp: number; low: number; high: number; why: Why; at?: [number, number]; }
export interface Range { low: number[]; high: number[] }
export const open = (p: Puzzle, r = reach(p)): Range => ({ low: p.lamps.map(() => 0), high: [...r.most] });
/** Everything that must be true next, found without guessing. Easiest kinds first. */
export function clues(p: Puzzle, g: Range, r = reach(p), first = false): Step[] {
  const out: Step[] = [], all = p.lamps.map((_, i) => i), tell = (lamp: number, low: number, high: number, why: Why, at?: [number, number]) => { if (low > g.low[lamp] || high < g.high[lamp]) out.push({ lamp, low: Math.max(low, g.low[lamp]), high: Math.min(high, g.high[lamp]), why, at }); return first && out.length > 0; };
  for (const [x, y] of p.sleepers) for (const i of all) { const n = r.need[i].get(key(x, y)); if (n && tell(i, 0, n - 1, 'sleeper', [x, y])) return out; }
  for (const [x, y] of p.marks) { const k = key(x, y), can = all.filter((i) => g.high[i] >= (r.need[i].get(k) ?? 99)); if (can.length === 1 && tell(can[0], r.need[can[0]].get(k)!, 9, 'only', [x, y])) return out; }
  for (const [x, y, n] of p.posts) { const k = key(x, y), yes = all.filter((i) => g.low[i] >= (r.need[i].get(k) ?? 99)), may = all.filter((i) => g.high[i] >= (r.need[i].get(k) ?? 99)); if (yes.length === n) for (const i of may) if (!yes.includes(i) && tell(i, 0, r.need[i].get(k)! - 1, 'post-full', [x, y])) return out; if (may.length === n) for (const i of may) if (tell(i, r.need[i].get(k)!, 9, 'post-need', [x, y])) return out; }
  const low = g.low.reduce((x, y) => x + y, 0); for (const i of all) if (tell(i, 0, p.oil - low + g.low[i], 'oil')) return out; return out;
}
/** Is there something here that cannot be? */
function broken(p: Puzzle, g: Range, r: ReturnType<typeof reach>): boolean {
  if (g.low.some((v, i) => v > g.high[i]) || g.low.reduce((x, y) => x + y, 0) > p.oil) return true; const n = p.lamps.length; for (const [x, y] of p.marks) { const k = key(x, y); let any = false; for (let i = 0; i < n && !any; i++) any = g.high[i] >= (r.need[i].get(k) ?? 99); if (!any) return true; }
  for (const [x, y, want] of p.posts) { const k = key(x, y); let yes = 0, may = 0; for (let i = 0; i < n; i++) { const d = r.need[i].get(k) ?? 99; if (g.low[i] >= d) yes++; if (g.high[i] >= d) may++; } if (yes > want || may < want) return true; } return false;
}
/** Suppose one lamp had less, or more: does it end badly? Then it cannot be so. */
function suppose(p: Puzzle, g: Range, r: ReturnType<typeof reach>): Step | null {
  const bad = (h: Range) => { for (let n = 0; n < 60; n++) { if (broken(p, h, r)) return true; const c = clues(p, h, r, true)[0]; if (!c) return false; h = apply(h, c); } return false; };
  for (let i = 0; i < p.lamps.length; i++) { if (g.low[i] === g.high[i]) continue; if (bad(apply(g, { lamp: i, low: g.low[i], high: g.low[i], why: 'less' }))) return { lamp: i, low: g.low[i] + 1, high: g.high[i], why: 'less' }; if (bad(apply(g, { lamp: i, low: g.high[i], high: g.high[i], why: 'more' }))) return { lamp: i, low: g.low[i], high: g.high[i] - 1, why: 'more' }; } return null;
}
export const deduce = (p: Puzzle, g: Range, r = reach(p)): Step | null => clues(p, g, r, true)[0] ?? suppose(p, g, r);
/** How many discoveries stand on one another: a truer measure of difficulty than the number of steps. Supposing counts for more. */
export function depth(p: Puzzle, r = reach(p)): number { let g = open(p, r), n = 0; for (let t = 0; t < 90; t++) { const c = clues(p, g, r); if (!c.length) { const s = suppose(p, g, r); if (!s) break; g = apply(g, s); n += 1.5; continue; } const low = [...g.low], high = [...g.high]; for (const s of c) { low[s.lamp] = Math.max(low[s.lamp], s.low); high[s.lamp] = Math.min(high[s.lamp], s.high); } g = { low, high }; if (c.some((s) => s.why !== 'oil')) n++; } return n; }
export const apply = (g: Range, s: Step): Range => ({ low: g.low.map((v, i) => (i === s.lamp ? s.low : v)), high: g.high.map((v, i) => (i === s.lamp ? s.high : v)) });
export interface Solved { ok: boolean; steps: Step[]; range: Range }
/** Solve by reason alone. When it ends, the least oil that may stand is the answer. */
export function solve(p: Puzzle, r = reach(p)): Solved { let g = open(p, r); const steps: Step[] = []; for (let n = 0; n < 200; n++) { const s = deduce(p, g, r); if (!s) break; if (s.low > s.high) return { ok: false, steps, range: g }; steps.push(s); g = apply(g, s); } return { ok: check(p, g.low, r).done && g.low.every((v, i) => v === g.high[i]), steps, range: g }; }
/** (The steps of solve are certain ones, so a solved puzzle has one answer; the tests count to be sure.) How many answers there are, counted by trying everything. Stops at two. */
export function count(p: Puzzle, r = reach(p)): number {
  let found = 0; const oil = p.lamps.map(() => 0), dark = p.lamps.map((_, i) => Math.min(r.most[i], ...p.sleepers.map(([x, y]) => (r.need[i].get(key(x, y)) ?? 99) - 1))); const walk = (i: number, left: number) => { if (found > 1) return; if (i === p.lamps.length) { if (check(p, oil, r).done) found++; return; } for (let n = 0; n <= Math.min(dark[i], left); n++) { oil[i] = n; walk(i + 1, left - n); } oil[i] = 0; }; walk(0, p.oil); return found;
}
export function dice(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export interface Wish { w: number; h: number; lamps: number; walls: number; sleepers: number; posts: number; shutters?: boolean; steps: number }
/** Make one puzzle, or null when this throw of the dice does not give a good one. */
export function attempt(o: Wish, r: () => number): Puzzle | null {
  const pick = (n: number) => Math.floor(r() * n), taken = new Set<number>(), spot = (): [number, number] => { for (let i = 0; i < 200; i++) { const x = pick(o.w), y = pick(o.h); if (!taken.has(key(x, y))) { taken.add(key(x, y)); return [x, y]; } } return [0, 0]; };
  const p: Puzzle = { w: o.w, h: o.h, walls: [], lamps: [], marks: [], sleepers: [], posts: [], oil: 0, answer: [] };
  for (let i = 0; i < o.lamps; i++) { let [x, y] = spot(); for (let t = 0; t < 6 && p.lamps.some((l) => Math.abs(l.x - x) + Math.abs(l.y - y) < 2); t++) { taken.delete(key(x, y)); [x, y] = spot(); } let open = 15; if (o.shutters && r() < 0.6) { open = 0; while (!open || open === 15) open = 1 + pick(14); } p.lamps.push({ x, y, open }); }
  for (let i = 0; i < o.walls; i++) p.walls.push(spot()); for (let i = 0; i < o.posts; i++) p.posts.push([...spot(), 0]);
  const m = reach(p); if (m.most.some((n) => n < 1)) return null; p.answer = m.most.map((n) => 1 + pick(Math.min(n, 4))); p.oil = p.answer.reduce((a, b) => a + b, 0); let s = lit(p, p.answer, m); for (const q of p.posts) { q[2] = s.get(key(q[0], q[1])) ?? 0; } if (p.posts.some(([x, y, n]) => !n && !m.need.some((v) => v.has(key(x, y))))) return null;
  // Every lit square is a marked stone at first; sleepers lie just past the light, where they matter.
  const posts = new Set(p.posts.map(([x, y]) => key(x, y))), dark: [number, number][] = []; for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const k = key(x, y); if (taken.has(k)) continue; if (s.get(k)) p.marks.push([x, y]); else if (m.need.some((v) => v.has(k))) dark.push([x, y]); } void posts;
  dark.sort((a, b) => Math.min(...m.need.map((v, i) => (v.get(key(...a)) ?? 99) - p.answer[i])) - Math.min(...m.need.map((v, i) => (v.get(key(...b)) ?? 99) - p.answer[i])) || r() - 0.5); p.sleepers = dark.slice(0, o.sleepers); if (p.sleepers.length < o.sleepers) return null;
  if (!solve(p, m).ok) return null;
  // Then take away every stone that is not needed, so that there is something to think about.
  for (const q of [...p.marks].sort(() => r() - 0.5)) { const less = p.marks.filter((v) => v !== q), t = { ...p, marks: less }; if (less.length && solve(t, m).ok) p.marks = less; }
  // A few of them come back when the page looks too empty.
  const z = solve(p, m); return z.ok && z.steps.length >= o.steps && p.marks.length >= Math.ceil(o.lamps / 2) ? p : null;
}
export function make(o: Wish, seed: number, tries = 4000): Puzzle | null { const r = dice(seed); for (let i = 0; i < tries; i++) { const p = attempt(o, r); if (p) return p; } return null; }
export const KINDS = (p: Puzzle, r = reach(p)) => new Set(solve(p, r).steps.map((s) => s.why)).size;
export const tonight = (day: number) => { const k = day % 3, o: Wish = { w: 6, h: 7 + (k > 0 ? 1 : 0), lamps: 6 + k, walls: 5 + k, sleepers: 2 + k, posts: 2 + (k > 1 ? 1 : 0), shutters: k > 0, steps: 9 + k }; let best: Puzzle | null = null, top = 0; for (let i = 0; i < 24; i++) { const p = make(o, day * 97 + i, 400), d = p ? depth(p) : 0; if (p && d > top) { top = d; best = p; } if (top >= 6) break; } return best ?? make({ ...o, steps: 5 }, day, 5000)!; };
