/** Kept on this device only. */
import { type State, FAMILIES, SECTIONS } from './rules';
export interface Save { game: State | null; best: number; sound: boolean; hard: boolean; knows: string[] }
const KEY = 'fifty_two_days_v1';
const nums = (l: unknown, n: number) => Array.isArray(l) && l.length === n && l.every((v) => Number.isFinite(v) && v >= 0);
const place = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < SECTIONS.length;
export function sound(g: unknown): g is State {
  const s = g as State;
  return !!s && nums(s.wall, SECTIONS.length) && nums(s.doors, SECTIONS.length) && [s.day, s.seed, s.stone, s.timber, s.heart, s.nextRaid, s.prayed, s.finished, s.turned, s.harm].every(Number.isFinite)
    && Array.isArray(s.told) && Array.isArray(s.workers) && s.workers.length === FAMILIES.length + 1
    && s.workers.every((w) => w && Number.isFinite(w.strength) && Number.isFinite(w.away) && w.job && (['clear', 'timber', 'rest', 'pray'].includes(w.job.kind) || (['build', 'watch'].includes(w.job.kind) && place((w.job as { at: number }).at))))
    && (s.raid === null || (place(s.raid.at) && Number.isFinite(s.raid.day)));
}
export function parse(text: string | null): Save {
  const out: Save = { game: null, best: 0, sound: true, hard: false, knows: [] };
  try {
    const r = JSON.parse(text ?? 'null') as Partial<Save> | null;
    if (!r) return out;
    if (sound(r.game)) out.game = r.game;
    if (Number.isFinite(r.best) && r.best! > 0) out.best = r.best!;
    out.sound = r.sound !== false; out.hard = r.hard === true;
    if (Array.isArray(r.knows)) out.knows = r.knows.filter((k) => typeof k === 'string');
  } catch { /* A broken save starts fresh. */ }
  return out;
}
export function load(): Save { try { return parse(localStorage.getItem(KEY)); } catch { return parse(null); } }
export function keep(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* Private window: play on. */ } }
