/** Rebuilding the wall, day by day. No drawing in here. */
export interface SectionInfo { name: string; gate: boolean; side: 'north' | 'west' | 'south' | 'east' }
/** Round the city the way Nehemiah 3 lists it, starting at the sheep gate. */
export const SECTIONS: readonly SectionInfo[] = [
  { name: 'Sheep gate', gate: true, side: 'north' },
  { name: 'Tower of Hananeel', gate: false, side: 'north' },
  { name: 'Fish gate', gate: true, side: 'north' },
  { name: 'Old gate', gate: true, side: 'west' },
  { name: 'Broad wall', gate: false, side: 'west' },
  { name: 'Valley gate', gate: true, side: 'west' },
  { name: 'Dung gate', gate: true, side: 'south' },
  { name: 'Fountain gate', gate: true, side: 'south' },
  { name: 'Stairs of David', gate: false, side: 'south' },
  { name: 'Water gate', gate: true, side: 'east' },
  { name: 'Horse gate', gate: true, side: 'east' },
  { name: 'Corner', gate: false, side: 'east' },
];
export interface FamilyInfo { name: string; short: string; home: number; ref: string; colour: string }
export const FAMILIES: readonly FamilyInfo[] = [
  { name: 'Eliashib and the priests', short: 'Priests', home: 0, ref: 'Nehemiah 3:1', colour: '#e9e2d0' },
  { name: 'The sons of Hassenaah', short: 'Hassenaah', home: 2, ref: 'Nehemiah 3:3', colour: '#3f7f8c' },
  { name: 'Jehoiada and Meshullam', short: 'Jehoiada', home: 3, ref: 'Nehemiah 3:6', colour: '#b5523b' },
  { name: 'Uzziel and the goldsmiths', short: 'Goldsmiths', home: 4, ref: 'Nehemiah 3:8', colour: '#dda136' },
  { name: 'Shallum and his daughters', short: 'Shallum', home: 4, ref: 'Nehemiah 3:12', colour: '#a4508b' },
  { name: 'Hanun and the men of Zanoah', short: 'Zanoah', home: 5, ref: 'Nehemiah 3:13', colour: '#5d8a4a' },
  { name: 'Shallun of Mizpah', short: 'Mizpah', home: 7, ref: 'Nehemiah 3:15', colour: '#4c66a8' },
  { name: 'The Tekoites', short: 'Tekoa', home: 9, ref: 'Nehemiah 3:5', colour: '#8a6242' },
];
export const NEHEMIAH = FAMILIES.length;

export const WALL = 42, DOORS = 12, REST = 6, DAYS = 52, HEART = 10;
export type Job =
  | { kind: 'build' | 'watch'; at: number }
  | { kind: 'clear' | 'timber' | 'rest' | 'pray' };
export interface Worker { job: Job; strength: number; /** Gone home to sleep, back to work when rested. */ asleep: boolean; away: number }
export interface Raid { at: number; day: number }
export interface State {
  day: number;
  seed: number;
  wall: number[];
  doors: number[];
  workers: Worker[];
  stone: number;
  timber: number;
  heart: number;
  /** Builders carry spears: slower work, but every builder guards their place. */
  spears: boolean;
  raid: Raid | null;
  nextRaid: number;
  prayed: number;
  finished: number;
  told: string[];
  turned: number;
  harm: number;
}

export const newGame = (seed: number): State => ({
  day: 1, seed: seed >>> 0, wall: SECTIONS.map(() => 0), doors: SECTIONS.map(() => 0),
  workers: [...FAMILIES.map((f): Worker => ({ job: { kind: 'build', at: f.home }, strength: REST, asleep: false, away: 0 })), { job: { kind: 'clear' }, strength: REST, asleep: false, away: 0 }],
  stone: 24, timber: 0, heart: 6, spears: false, raid: null, nextRaid: 12, prayed: 0, finished: 0, told: [], turned: 0, harm: 0,
});

export const needsDoors = (s: State, i: number) => SECTIONS[i].gate && s.wall[i] >= WALL && s.doors[i] < DOORS;
export const complete = (s: State, i: number) => s.wall[i] >= WALL && (!SECTIONS[i].gate || s.doors[i] >= DOORS);
export const progress = (s: State, i: number) => (s.wall[i] + s.doors[i]) / (WALL + (SECTIONS[i].gate ? DOORS : 0));
export const total = (s: State) => SECTIONS.reduce((n, x, i) => n + s.wall[i] + (x.gate ? s.doors[i] : 0), 0) / SECTIONS.reduce((n, x) => n + WALL + (x.gate ? DOORS : 0), 0);
export const working = (w: Worker) => !w.asleep && !w.away && w.job.kind !== 'rest';
/** On either side of a place, going round the ring. */
export const beside = (a: number, b: number) => { const d = Math.abs(a - b); return Math.min(d, SECTIONS.length - d) <= 1; };

function chance(s: State): number {
  s.seed = (s.seed + 0x6d2b79f5) >>> 0;
  let t = s.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** What one worker gets done in a day at this job. */
export function output(s: State, id: number, job: Job = s.workers[id].job): number {
  const w = s.workers[id];
  const mood = s.heart >= 8 ? 1 : s.heart <= 2 ? -1 : 0, worn = id !== NEHEMIAH && w.strength <= 1 ? -1 : 0;
  if (job.kind === 'build') return Math.max(1, 3 + mood + worn + (id !== NEHEMIAH && FAMILIES[id].home === job.at ? 1 : 0) - (s.spears ? 1 : 0));
  if (job.kind === 'clear') return Math.max(1, 7 + mood + worn);
  if (job.kind === 'timber') return Math.max(1, 4 + mood + worn);
  return 0;
}
/** Who would stand in the way if they came to this place today. */
export const guards = (s: State, at: number): number[] => s.workers.flatMap((w, id) =>
  working(w) && ((w.job.kind === 'watch' && beside(w.job.at, at)) || (s.spears && w.job.kind === 'build' && w.job.at === at)) ? [id] : []);
export const safe = (s: State, at: number) => complete(s, at) || guards(s, at).length > 0;

export type News =
  | { kind: 'section' | 'raid-seen' | 'raid-turned' | 'raid-harm' | 'raid-wall'; at: number }
  | { kind: 'no-stone' | 'no-timber' | 'finished' | 'low-heart' }
  | { kind: 'idle' | 'asleep'; who: number };

export function setJob(s: State, id: number, job: Job) {
  const w = s.workers[id];
  w.job = job;
  // Sending someone to work wakes them, however tired they are, unless they have nothing left.
  if (job.kind !== 'rest' && w.strength > 0) w.asleep = false;
}

/** Everyone nearby drops their tools and runs: Nehemiah 4:20. Returns who came. */
export function trumpet(s: State): number[] {
  if (!s.raid) return [];
  const at = s.raid.at, far = (id: number) => { const j = s.workers[id].job, from = 'at' in j ? j.at : id === NEHEMIAH ? at : FAMILIES[id].home; const d = Math.abs(from - at); return Math.min(d, 12 - d); };
  const came = s.workers.map((_, id) => id).filter((id) => id !== NEHEMIAH && !s.workers[id].away && s.workers[id].strength > 0).sort((a, b) => far(a) - far(b)).slice(0, 3);
  for (const id of came) { s.workers[id].strength = Math.max(0, s.workers[id].strength - 2); s.workers[id].asleep = s.workers[id].strength === 0; }
  s.stone = Math.max(0, s.stone - 4);
  s.raid = null;
  s.turned++;
  return came;
}

/** One day of work. */
export function nextDay(s: State, hard = false): News[] {
  if (s.finished) return [];
  const news: News[] = [];
  const order = s.workers.map((_, i) => i);
  // Loads come up first, so today's stone can be laid today.
  for (const id of order) {
    const w = s.workers[id];
    if (!working(w)) continue;
    if (w.job.kind === 'clear') s.stone += output(s, id);
    if (w.job.kind === 'timber') s.timber += output(s, id);
    if (w.job.kind === 'pray' && ++s.prayed % 2 === 0) s.heart = Math.min(HEART, s.heart + 1);
  }
  let noStone = false, noTimber = false;
  for (const id of order) {
    const w = s.workers[id];
    if (!working(w) || w.job.kind !== 'build') continue;
    const at = w.job.at;
    if (complete(s, at)) continue;
    const hang = s.wall[at] >= WALL, store = hang ? s.timber : s.stone, room = hang ? DOORS - s.doors[at] : WALL - s.wall[at];
    const n = Math.min(output(s, id), store, room);
    if (n === 0) { if (hang) noTimber = true; else noStone = true; continue; }
    if (hang) { s.timber -= n; s.doors[at] += n; } else { s.stone -= n; s.wall[at] += n; }
    if (complete(s, at)) { s.heart = Math.min(HEART, s.heart + 1); news.push({ kind: 'section', at }); }
  }
  if (noStone) news.push({ kind: 'no-stone' });
  if (noTimber) news.push({ kind: 'no-timber' });

  if (s.raid && s.day >= s.raid.day) {
    const { at } = s.raid;
    if (complete(s, at)) news.push({ kind: 'raid-wall', at });
    else if (guards(s, at).length) { s.turned++; s.heart = Math.min(HEART, s.heart + 1); news.push({ kind: 'raid-turned', at }); }
    else { s.harm++; s.heart = Math.max(0, s.heart - 2); if (s.doors[at]) s.doors[at] = Math.max(0, s.doors[at] - 5); else s.wall[at] = Math.max(0, s.wall[at] - 12); news.push({ kind: 'raid-harm', at }); }
    s.raid = null;
  }
  for (const id of order) {
    if (id === NEHEMIAH) continue;
    const w = s.workers[id];
    if (w.away) { w.away--; w.strength = Math.min(REST, w.strength + 1); continue; }
    if (w.asleep || w.job.kind === 'rest') {
      w.strength = Math.min(REST, w.strength + 3);
      if (w.strength === REST) w.asleep = false;
    } else if (w.job.kind !== 'watch' || s.day % 2) {
      if (--w.strength <= 0) { w.strength = 0; w.asleep = true; news.push({ kind: 'asleep', who: id }); }
    }
  }
  if (SECTIONS.every((_, i) => complete(s, i))) { s.finished = s.day; s.raid = null; news.push({ kind: 'finished' }); return news; }
  order.forEach((id) => { const w = s.workers[id]; if (!w.asleep && !w.away && 'at' in w.job && w.job.kind === 'build' && complete(s, w.job.at)) news.push({ kind: 'idle', who: id }); });

  s.day++;
  if (s.day % (hard ? 5 : 7) === 0 && s.heart > 0) { s.heart--; if (s.heart === 2) news.push({ kind: 'low-heart' }); }
  if (!s.raid && s.day >= s.nextRaid) {
    const open = SECTIONS.map((_, i) => i).filter((i) => !complete(s, i));
    // They like a low place that nobody is watching.
    const weight = open.map((i) => (guards(s, i).length ? 1 : 3) + (s.wall[i] > 0 && s.wall[i] < 30 ? 1 : 0));
    let r = chance(s) * weight.reduce((a, b) => a + b, 0), k = 0;
    while (k < open.length - 1 && (r -= weight[k]) > 0) k++;
    s.raid = { at: open[k], day: s.day + 2 };
    s.nextRaid = s.day + (hard ? 4 : 6) + Math.floor(chance(s) * 3);
    news.push({ kind: 'raid-seen', at: open[k] });
  }
  return news;
}

/** Nobody stands about: finished builders go to the nearest open place, and a watch goes back to work once the riders are gone. */
export function settle(s: State, before: (Job | undefined)[]): { who: number; at: number }[] {
  const moved: { who: number; at: number }[] = [];
  s.workers.forEach((w, id) => {
    if (w.job.kind === 'watch' && !s.raid && before[id]) { w.job = before[id]!; before[id] = undefined; }
    if (w.job.kind !== 'build' || !complete(s, w.job.at)) return;
    const from = w.job.at;
    const crowd = (i: number) => s.workers.filter((o) => o.job.kind === 'build' && o.job.at === i).length;
    const cost = (i: number) => { const d = Math.abs(i - from); return Math.min(d, SECTIONS.length - d) + crowd(i) * 2; };
    const open = SECTIONS.map((_, i) => i).filter((i) => !complete(s, i)).sort((a, b) => cost(a) - cost(b));
    if (open.length) { w.job = { kind: 'build', at: open[0] }; moved.push({ who: id, at: open[0] }); }
  });
  return moved;
}
