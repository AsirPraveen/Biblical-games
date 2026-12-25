/** The day is kept on this device only. Anything damaged is put right, never trusted. */
import { ALL, CASES, type Deed, fresh, type State } from './story';
const KEY = 'with-what-measure'; export type Kept = { sound: boolean; at: string; s: State };
const num = (v: unknown, lo: number, hi: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d), DEEDS = CASES.map((c) => c.deed), obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
export function mend(raw: unknown): Kept {
  const r = obj(raw), q = obj(r.s), f = fresh(), j: State['judged'] = {}; for (const [k, v] of Object.entries(obj(q.judged))) if ((k === 'lamb' || DEEDS.includes(k as Deed)) && typeof v === 'number') j[k as Deed] = num(v, 0, 1.4, 0);
  const s: State = { silver: Math.round(num(q.silver, 0, 60, f.silver)), sack: num(q.sack, 0, 9, f.sack), sold: Array.isArray(q.sold) ? q.sold.map(obj).filter((x) => typeof x.who === 'string' && typeof x.level === 'number').slice(0, 9).map((x) => ({ who: String(x.who).slice(0, 40), level: num(x.level, 0, 1.4, 1) })) : [], deeds: Array.isArray(q.deeds) ? DEEDS.filter((d) => (q.deeds as unknown[]).includes(d)) : [], helped: q.helped === true, judged: j, again: Math.round(num(q.again, 0, 999, 0)), kind: Array.isArray(q.kind) ? q.kind.slice(0, 9).map((x) => x === true) : [] };
  // A short measure with no sale behind it cannot be told of.
  if (!s.sold.length) s.deeds = s.deeds.filter((d) => d !== 'short'); return { sound: r.sound !== false, at: ALL.some((a) => a.id === r.at) ? String(r.at) : '', s };
}
export const read = (): Kept => { try { return mend(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return mend(null); } };
export const keep = read(); export const write = () => { try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch { /* private window: play on without keeping */ } };
