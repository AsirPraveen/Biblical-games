/** What is kept between visits, on this device only. */
import type { Kind } from './rules';

export interface Save {
  /** For each finished room: true if done without a hint. */
  done: Record<number, boolean>;
  met: Kind[];
  daily: string[];
  ended: boolean;
  seen: string[];
  sound: boolean;
  music: boolean;
}
const KEY = 'two_by_two_v1';
const fresh = (): Save => ({ done: {}, met: [], daily: [], ended: false, seen: [], sound: true, music: true });

function load(): Save {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (raw && typeof raw === 'object') {
      const s = { ...fresh(), ...(raw as Partial<Save>) };
      if (s.done && typeof s.done === 'object' && [s.met, s.daily, s.seen].every(Array.isArray)) return s;
    }
  } catch { /* A broken or blocked save starts fresh. */ }
  return fresh();
}
export const save = load();
export function keep() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* Private window: play on. */ }
}
export function startOver() {
  Object.assign(save, { ...fresh(), sound: save.sound, music: save.music });
  keep();
}
/** The first room not done yet, or -1 when the ark is full. */
export const nextRoom = (rooms: number) => Array.from({ length: rooms }, (_, i) => i).find((i) => !(i in save.done)) ?? -1;
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
