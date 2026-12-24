/** The storm in numbers. Four gauges, all 0 to 10, all good when high. */
export type Gauge = 'ship' | 'hold' | 'strength' | 'hope';
export type Job = 'helm' | 'bail' | 'mend' | 'rest' | 'paul';
export type Jobs = Record<Job, number>;
export interface State { ship: number; hold: number; strength: number; hope: number; laden: number; trust: number; at: number; lost: number; like: number; chose: Record<string, number>; hard: boolean; ride: number }
export const JOBS: Job[] = ['helm', 'bail', 'mend', 'rest', 'paul'];
export const MOST: Jobs = { helm: 3, bail: 3, mend: 2, rest: 3, paul: 2 };
/** The first night on which each job is open. */
export const FROM: Jobs = { helm: 1, bail: 1, rest: 2, mend: 3, paul: 5 };
/** How many great waves come each night. */
export const WAVES = [2, 3, 4, 4, 3, 4, 4, 3, 5, 4, 4, 5, 4, 5];
/** The nights with one wave more in hard weather. */
const HARDER = [1, 5, 8, 11, 13];
export const NIGHTS = WAVES.length;
export const fresh = (hard = false): State => ({ ship: 9, hold: 9, strength: 9, hope: 9, laden: 2, trust: 0, at: 0, lost: 0, like: 0, chose: {}, hard, ride: 0 });
export const none = (): Jobs => ({ helm: 0, bail: 0, mend: 0, rest: 0, paul: 0 });
const clamp = (n: number) => Math.max(0, Math.min(10, n));
export const waves = (s: State, night: number) => WAVES[night - 1] + (s.hard && HARDER.includes(night) ? 1 : 0);
/** Gangs that can still work: tired men and men without hope do less. */
export const gangs = (s: State) => 6 - (s.strength < 6 ? 1 : 0) - (s.strength < 3 ? 1 : 0) - (s.hope < 4 ? 1 : 0);
export const used = (j: Jobs) => JOBS.reduce((n, k) => n + j[k], 0);
export const canAdd = (s: State, j: Jobs, k: Job, night: number) => night >= FROM[k] && j[k] < MOST[k] && used(j) < gangs(s);
export interface Outcome { waves: number; turned: number; hits: number; after: Record<Gauge, number>; lost: Gauge | null }
/** extra: one wave more than the lookout saw. */
export function outcome(s: State, j: Jobs, night: number, extra = 0): Outcome {
  const w = waves(s, night) + extra, turned = Math.min(w, j.helm), hits = w - turned, seep = s.ship < 4 ? 2 : s.ship < 7 ? 1 : 0;
  const after = { ship: clamp(s.ship - Math.ceil(hits / 2) + j.mend), hold: clamp(s.hold - hits - (hits ? s.laden : 0) - seep + j.bail * 2), strength: clamp(s.strength - 1 - (w >= 4 ? 1 : 0) + j.rest), hope: clamp(s.hope - (night > 5 ? 1 : 0) - (hits >= 3 ? 1 : 0) + j.paul) };
  return { waves: w, turned, hits, after, lost: (Object.keys(after) as Gauge[]).find((g) => after[g] === 0) ?? null };
}
/** A wave the lookout did not see comes only on the worst nights. */
export const rogue = (s: State, night: number, chance: number) => (waves(s, night) >= 5 && chance < 0.35 ? 1 : 0);
export type Fx = Partial<Record<Gauge | 'laden' | 'trust', number>>;
export function apply(s: State, fx: Fx = {}): State { const n = { ...s }; for (const [k, v] of Object.entries(fx) as [keyof Fx, number][]) n[k] = k === 'trust' ? n[k] + v : k === 'laden' ? Math.max(0, n[k] + v) : Math.max(1, clamp(n[k] + v)); return n; }
/** After a lost night the watch begins again, and the weakest things are a little better. */
export function again(s: State): State { const n = { ...s, lost: s.lost + 1 }; for (const g of ['ship', 'hold', 'strength', 'hope'] as Gauge[]) n[g] = clamp(Math.max(n[g] + 1, 5)); return n; }
