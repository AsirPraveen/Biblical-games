/** Kept on this device only. */
import { PAGES } from './story';
export interface Save { threads: number[]; best: number; sound: boolean; slow: boolean; whole: boolean }
const KEY = 'five_smooth_stones_v1';
export function parse(text: string | null): Save {
  const out: Save = { threads: PAGES.map(() => 0), best: 0, sound: true, slow: false, whole: false };
  try { const r = JSON.parse(text ?? 'null') as Partial<Save> | null; if (!r) return out;
    if (Array.isArray(r.threads)) out.threads = out.threads.map((_, i) => { const n = r.threads![i]; return Number.isInteger(n) && n >= 0 && n <= 3 ? n : 0; });
    if (Number.isFinite(r.best) && r.best! > 0) out.best = r.best!; out.sound = r.sound !== false; out.slow = r.slow === true; out.whole = r.whole === true;
  } catch { /* A broken save starts fresh. */ } return out;
}
export const save: Save = (() => { try { return parse(localStorage.getItem(KEY)); } catch { return parse(null); } })();
export function keep() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* Private window: play on. */ } }
/** The scenes before this one are all sewn. */
export const open = (i: number, t = save.threads) => i <= 1 || t.slice(1, i).every((n) => n > 0);
