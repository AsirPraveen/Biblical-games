// Which streets have a standing guard who sees almost nothing? npx vite-node tools/check.ts
import levels from '../src/levels.json'; import { type Board, sees, start } from '../src/rules';
(levels as unknown as Board[]).forEach((b, i) => { const g = start(b).g; b.guards.forEach((q, k) => { if (q.kind === 'stand' && sees(b, g[k]).length < 2) console.log(i, q.x, q.y, sees(b, g[k]).length); }); });
