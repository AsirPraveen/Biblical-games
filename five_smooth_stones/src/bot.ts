/** A patient pretend player: it looks ahead and lets go when the stone would meet something. */
import { type Event, type Sim, begin, hold, loose, pick, step } from './rules';
const GOOD: Event['kind'][] = ['hit', 'back', 'fall'];
export function wouldHit(s: Sim): boolean {
  const c = structuredClone(s); c.events = []; if (!loose(c)) return false; c.events = [];
  for (let i = 0; i < 50 && c.shots.length; i++) step(c, 0.05);
  return c.events.some((e) => GOOD.includes(e.kind)) && !c.events.some((e) => e.kind === 'startle');
}
export function playOut(level: Sim['level'], seed: number, slow = false, limit = 120): Sim {
  const s = begin(level, seed, slow);
  while (!s.over && s.t < limit) {
    if (level === 'brook') { const f = s.foes.find((o) => o.kind === 'smooth' && o.x > 20 && o.x < 840); if (f) pick(s, f.x, f.y); step(s, 0.4); continue; }
    if (s.held < 0 && !s.shots.length) hold(s);
    if (s.held > 0.35 && ((level === 'armour' && s.held > 1) || wouldHit(s))) loose(s);
    step(s, 1 / 30); s.events = [];
  }
  return s;
}
