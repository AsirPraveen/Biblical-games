/** Makes the story's rooms: npx vite-node tools/levels.ts */
import { readFileSync, writeFileSync } from 'node:fs';
import { make, type Recipe } from '../src/generate';
import type { Kind, Level } from '../src/rules';
import { solve } from '../src/solver';

const small: Kind[] = ['mouse', 'hare', 'dove', 'tortoise'];
const calm: Kind[] = [...small, 'sheep', 'ostrich'];
const hunt: Kind[] = [...calm, 'fox', 'lion', 'crocodile'];
const wake: Kind[] = [...small, 'owl', 'bear', 'donkey', 'peacock', 'ostrich', 'sheep'];
const eat: Kind[] = ['sheep', 'camel', 'donkey', 'mouse', 'tortoise', 'ostrich', 'fox', 'owl', 'elephant'];
const all: Kind[] = [...new Set([...hunt, ...wake, ...eat, 'giraffe' as Kind])];

const recipes: Recipe[] = [
  // The lower story: pairs, then hunters.
  { w: 3, h: 2, from: small, fill: 0.6, answers: [1, 999] },
  { w: 4, h: 2, from: calm, must: ['sheep'], fill: 0.8, answers: [1, 300] },
  { w: 4, h: 3, from: calm, must: ['ostrich'], fill: 0.8, answers: [1, 300] },
  { w: 4, h: 3, from: calm, posts: 1, fill: 0.9, answers: [1, 80] },
  { w: 4, h: 3, from: hunt, must: ['fox', 'hare'], fill: 0.6, answers: [1, 60] },
  { w: 5, h: 3, from: hunt, must: ['lion', 'sheep'], fill: 0.65, answers: [1, 60] },
  { w: 5, h: 3, from: hunt, must: ['crocodile', 'dove'], fill: 0.7, posts: 1, answers: [1, 50] },
  { w: 5, h: 3, from: hunt, must: ['lion', 'mouse'], fill: 0.75, posts: 2, answers: [1, 40] },
  { w: 5, h: 4, from: hunt, must: ['fox', 'sheep', 'ostrich'], fill: 0.75, posts: 2, answers: [1, 40] },
  { w: 5, h: 4, from: hunt, must: ['lion', 'crocodile', 'hare'], fill: 0.78, posts: 1, answers: [1, 24] },
  // The second story: sleepers, then hay.
  { w: 4, h: 3, from: wake, must: ['owl', 'donkey'], fill: 0.6, answers: [1, 80] },
  { w: 5, h: 4, from: wake, must: ['bear', 'peacock'], fill: 0.65, answers: [1, 90] },
  { w: 5, h: 4, from: wake, must: ['bear', 'donkey', 'owl'], fill: 0.75, posts: 1, answers: [1, 40] },
  { w: 5, h: 4, from: wake, must: ['bear', 'peacock', 'donkey'], fill: 0.85, answers: [1, 40] },
  { w: 4, h: 3, from: eat, must: ['sheep', 'mouse'], fill: 0.7, hay: 1, answers: [1, 60] },
  { w: 5, h: 3, from: eat, must: ['camel'], fill: 0.8, hay: 1, answers: [1, 50] },
  { w: 5, h: 4, from: eat, must: ['camel', 'donkey', 'owl'], fill: 0.78, hay: 1, posts: 1, answers: [1, 40] },
  { w: 5, h: 4, from: eat, must: ['elephant'], fill: 0.8, hay: 1, answers: [1, 40] },
  { w: 6, h: 4, from: eat, must: ['elephant', 'owl', 'fox'], fill: 0.78, hay: 1, posts: 1, answers: [1, 30] },
  { w: 6, h: 4, from: eat, must: ['camel', 'sheep', 'fox'], fill: 0.84, hay: 1, posts: 1, answers: [1, 20] },
  // The third story: necks at the window, and everything at once.
  { w: 4, h: 3, from: calm, must: ['giraffe'], fill: 0.85, answers: [1, 60] },
  { w: 5, h: 4, from: hunt, must: ['giraffe', 'lion'], fill: 0.75, posts: 1, answers: [1, 40] },
  { w: 5, h: 4, from: all, must: ['giraffe', 'owl', 'peacock'], fill: 0.8, posts: 1, answers: [1, 30] },
  { w: 6, h: 4, from: all, must: ['giraffe', 'camel'], fill: 0.8, hay: 1, posts: 2, answers: [1, 24] },
  { w: 6, h: 4, from: all, must: ['bear', 'lion', 'sheep'], fill: 0.82, hay: 1, posts: 1, answers: [1, 20] },
  { w: 6, h: 4, from: all, must: ['elephant', 'giraffe'], fill: 0.84, hay: 1, answers: [1, 20] },
  { w: 6, h: 5, from: all, must: ['elephant', 'bear', 'dove'], fill: 0.78, hay: 1, posts: 2, answers: [1, 16] },
  { w: 6, h: 5, from: all, must: ['giraffe', 'crocodile', 'hare', 'owl'], fill: 0.8, hay: 1, posts: 2, answers: [1, 12] },
  { w: 6, h: 5, from: all, must: ['giraffe', 'bear', 'donkey', 'fox'], fill: 0.82, hay: 1, posts: 1, answers: [1, 10] },
  { w: 7, h: 5, from: all, must: ['giraffe', 'elephant', 'lion', 'dove'], fill: 0.8, hay: 2, posts: 2, answers: [1, 40] },
];

// `levels.ts 2 4` makes the second of four shares; `levels.ts join 4` puts them together.
const [a, b] = process.argv.slice(2);
const shares = Number(b);
const part = (n: number) => `../node_modules/.levels-${n}.json`;
if (a === 'join') {
  const all: Record<string, Level> = {};
  for (let n = 1; n <= shares; n++) Object.assign(all, JSON.parse(readFileSync(part(n), 'utf8')));
  const missing = recipes.flatMap((_, i) => (all[i] ? [] : [i + 1]));
  if (missing.length) throw new Error(`No room for: ${missing.join(', ')}`);
  writeFileSync('src/levels.json', JSON.stringify(recipes.map((_, i) => all[i]), null, 1) + '\n');
} else {
  const made: Record<string, Level> = {};
  recipes.forEach((recipe, i) => {
    if (i % shares !== Number(a) - 1) return;
    const t = performance.now();
    let level: Level | null = null;
    for (let seed = 0; !level && performance.now() - t < 9000; seed++) level = make(recipe, 1000 + i * 37 + seed * 5003, 25);
    const n = level ? solve(level, { limit: 1000, effort: 300_000 }).answers.length : 0;
    console.log(String(i + 1).padStart(2), `${recipe.w}x${recipe.h}`, `${n} answers`.padEnd(13), level?.animals.join(' ') ?? 'NONE', `${Math.round(performance.now() - t)} ms`);
    if (level) made[i] = level;
  });
  writeFileSync(part(Number(a)), JSON.stringify(made));
}
