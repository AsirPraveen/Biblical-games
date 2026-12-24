// Looks for seas where every word can be gathered in one swim. npx vite-node tools/seeds.ts <stage>
import { rnd, STAGES } from '../src/stages'; import { Swim } from '../src/swim'; import { Pilot } from '../src/pilot';
const g0 = STAGES[+process.argv[2]], out: string[] = []; for (let k = 0; k < 9; k++) { const g = { ...g0, seed: g0.seed + k * 100 }, s = new Swim(g), p = new Pilot(0, true, rnd(1)); while (!s.over) { s.step(p.go(s)); } out.push(`${g.seed}: ${s.words.size}/${g.words.length} leaps ${s.leaps} ${s.t.toFixed(0)}s`); } console.log(g0.name, out.join(' | '));
