/** Two pretend players, used to balance the game. */
import { type State, FAMILIES, NEHEMIAH, SECTIONS, complete, guards, needsDoors, progress, setJob, trumpet } from './rules';

/** Looks at the stores each morning and moves people as little as it can. */
export function careful(s: State) {
  const open = SECTIONS.map((_, i) => i).filter((i) => !complete(s, i));
  const free = s.workers.map((_, i) => i).filter((i) => !s.workers[i].away);
  const busy = new Set<number>();
  const doors = open.filter((i) => needsDoors(s, i)), wantTimber = SECTIONS.reduce((n, x, i) => n + (x.gate && s.wall[i] >= 28 ? 12 - s.doors[i] : 0), 0);
  if (s.raid && !complete(s, s.raid.at) && !guards(s, s.raid.at).length) {
    const at = s.raid.at, who = free.filter((i) => i !== NEHEMIAH && !s.workers[i].asleep).sort((a, b) => s.workers[b].strength - s.workers[a].strength)[0] ?? NEHEMIAH;
    setJob(s, who, { kind: 'watch', at }); busy.add(who);
  }
  if (s.heart < 8) setJob(s, NEHEMIAH, { kind: 'pray' }); else setJob(s, NEHEMIAH, { kind: 'clear' });
  busy.add(NEHEMIAH);
  const awake = free.filter((i) => !busy.has(i) && !s.workers[i].asleep);
  let clear = s.stone > 60 ? 0 : s.stone > 24 ? 2 : 3, cut = s.timber < Math.min(18, wantTimber) ? 1 : 0;
  // Those furthest from an open home carry; the rest build, home first.
  awake.sort((a, b) => Number(complete(s, FAMILIES[b].home)) - Number(complete(s, FAMILIES[a].home)));
  for (const id of awake) {
    if (s.workers[id].strength <= 1) { setJob(s, id, { kind: 'rest' }); continue; }
    if (cut > 0) { cut--; setJob(s, id, { kind: 'timber' }); continue; }
    if (clear > 0) { clear--; setJob(s, id, { kind: 'clear' }); continue; }
    const home = FAMILIES[id].home, at = !complete(s, home) ? home : (doors[0] ?? open.sort((a, b) => progress(s, b) - progress(s, a))[0]);
    if (at !== undefined) setJob(s, id, { kind: 'build', at });
  }
}
/** Reacts only when the game stops and tells it to. */
export function casual(s: State) {
  s.workers.forEach((w, id) => {
    if (id === NEHEMIAH) return;
    if (w.job.kind === 'watch' && !s.raid) setJob(s, id, { kind: 'build', at: FAMILIES[id].home });
    if (w.job.kind === 'build' && complete(s, w.job.at)) { const at = SECTIONS.findIndex((_, i) => !complete(s, i) && !s.workers.some((o) => 'at' in o.job && o.job.at === i)); setJob(s, id, { kind: 'build', at: at < 0 ? SECTIONS.findIndex((_, i) => !complete(s, i)) : at }); }
  });
  if (s.stone < 6) { const who = s.workers.findIndex((w, i) => i !== NEHEMIAH && w.job.kind === 'build'); if (who >= 0 && s.workers.filter((w) => w.job.kind === 'clear').length < 4) setJob(s, who, { kind: 'clear' }); }
  if (s.stone > 50) { const who = s.workers.findIndex((w, i) => i !== NEHEMIAH && w.job.kind === 'clear'); if (who >= 0) setJob(s, who, { kind: 'build', at: SECTIONS.findIndex((_, i) => !complete(s, i)) }); }
  const hanging = SECTIONS.some((_, i) => needsDoors(s, i)), cutters = s.workers.filter((w) => w.job.kind === 'timber').length;
  if (hanging && s.timber < 4 && !cutters) setJob(s, 7, { kind: 'timber' });
  if (!hanging && cutters && s.timber > 12) setJob(s, 7, { kind: 'clear' });
  if (s.raid && s.day >= s.raid.day && !complete(s, s.raid.at) && !guards(s, s.raid.at).length && s.day > 24) trumpet(s);
}
