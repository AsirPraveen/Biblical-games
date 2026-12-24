/** Makes rooms. The story's rooms were made with this and kept; the daily room is made on the day. */
import { type Kind, type Level, SPECIES } from './rules';
import { solve } from './solver';

export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Recipe {
  w: number;
  h: number;
  /** Who may come, and who must. */
  from: readonly Kind[];
  must?: readonly Kind[];
  posts?: number;
  hay?: number;
  /** Share of the floor that is stood on. */
  fill: number;
  /** Fewest and most answers wanted. */
  answers: [least: number, most: number];
}

const size = (k: Kind) => SPECIES[k].cells.length * 2;

export function make(recipe: Recipe, seed: number, tries = 400): Level | null {
  const r = random(seed);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(r() * list.length)];
  let best: Level | null = null;
  for (let t = 0; t < tries; t++) {
    const room = Array.from({ length: recipe.h }, () => Array<string>(recipe.w).fill('.'));
    for (const [c, n] of [['#', recipe.posts ?? 0], ['h', recipe.hay ?? 0]] as const) {
      for (let i = 0; i < n; i++) {
        const x = Math.floor(r() * recipe.w), y = Math.floor(r() * recipe.h);
        if (room[y][x] === '.') room[y][x] = c;
      }
    }
    const floor = room.flat().filter((c) => c === '.').length;
    const animals: Kind[] = [...(recipe.must ?? [])];
    let used = animals.reduce((n, k) => n + size(k), 0);
    for (let i = 0; i < 40 && used < floor * recipe.fill; i++) {
      const k = pick(recipe.from);
      if (animals.includes(k) || used + size(k) > floor) continue;
      animals.push(k);
      used += size(k);
    }
    if (used < floor * recipe.fill - 1 || used > floor) continue;
    animals.sort((a, b) => size(b) - size(a));
    const level = { room: room.map((row) => row.join('')), animals };
    const [least, most] = recipe.answers;
    const found = solve(level, { limit: most + 1, effort: 60_000 });
    const n = found.answers.length;
    if (n >= least && n <= most && found.complete) return level;
    if (n > 0) best ??= level;
  }
  return best;
}

/** One room for each day, the same for everyone. Harder towards the Sabbath. */
export function daily(year: number, month: number, day: number): Level {
  const weekday = new Date(year, month, day).getDay();
  const all = Object.keys(SPECIES) as Kind[];
  const seed = (year * 372 + month * 31 + day) * 7919;
  const recipe: Recipe = {
    w: weekday < 3 ? 5 : 6,
    h: 4,
    from: all,
    posts: 1 + (weekday % 2),
    hay: 1,
    fill: 0.62 + weekday * 0.03,
    answers: [1, 60 - weekday * 7],
  };
  for (let i = 0; ; i++) {
    const level = make(recipe, seed + i, 12);
    if (level) return level;
  }
}
