import { fresh, type State } from './rules';
import { total } from './story';
const KEY = 'before_the_wreck_v1';
export interface Saved { game: State | null; done: number; sound: boolean }
export function read(raw: string | null): Saved {
  const out: Saved = { game: null, done: 0, sound: true }; try { const v = JSON.parse(raw ?? ''); if (!v || typeof v !== 'object') return out; out.sound = v.sound !== false; out.done = Math.max(0, Math.floor(Number(v.done)) || 0); const g = v.game; if (g && typeof g === 'object') { const f = fresh(!!g.hard), num = (k: keyof State, lo: number, hi: number) => { const n = Number(g[k]); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : (f[k] as number); }; if (Number.isInteger(g.at) && g.at >= 0 && g.at < total) out.game = { ...f, ship: num('ship', 1, 10), hold: num('hold', 1, 10), strength: num('strength', 1, 10), hope: num('hope', 1, 10), laden: num('laden', 0, 2), trust: num('trust', -9, 99), at: g.at, lost: num('lost', 0, 999), like: num('like', 0, 99), ride: num('ride', 0, 99) }; } } catch { /* begin again */ } return out;
}
export const load = () => { try { return read(localStorage.getItem(KEY)); } catch { return read(null); } };
export const save = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window */ } };
