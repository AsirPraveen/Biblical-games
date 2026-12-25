import { FAMILIES } from './story';
const NAME = 'every_man_heard_v1';
export interface Save { babel: number; done: string[]; sound: boolean; calm: boolean; ended: boolean }
export const fresh = (): Save => ({ babel: -1, done: [], sound: true, calm: false, ended: false });
export function read(t: string | null): Save {
  const s = fresh();
  try {
    const v = JSON.parse(t ?? '{}'); if (!v || typeof v !== 'object') return s;
    if (Number.isInteger(v.babel) && v.babel >= 0 && v.babel <= 35) s.babel = v.babel;
    if (Array.isArray(v.done)) s.done = FAMILIES.map((f) => f.id).filter((k) => v.done.includes(k));
    if (typeof v.sound === 'boolean') s.sound = v.sound; s.calm = v.calm === true; s.ended = v.ended === true;
  } catch { /* start fresh */ }
  return s;
}
export const load = () => read((() => { try { return localStorage.getItem(NAME); } catch { return null; } })());
export const store = (s: Save) => { try { localStorage.setItem(NAME, JSON.stringify(s)); } catch { /* private window */ } };
