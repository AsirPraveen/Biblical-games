import type { Way } from './music';
export interface Save { light: number[]; way: Way; sound: boolean; shift: number }
export const KEY = 'songs_of_the_steps_v1', fresh = (): Save => ({ light: Array(15).fill(0), way: 1, sound: true, shift: 0 });
export function read(t: string | null): Save { const s = fresh(); try { const v = JSON.parse(t ?? '{}'); if (!v || typeof v !== 'object') return s; if (Array.isArray(v.light) && v.light.length === 15 && v.light.every((n: unknown) => typeof n === 'number' && n >= 0 && n <= 1)) s.light = v.light; if ([0, 1, 2].includes(v.way)) s.way = v.way; if (typeof v.sound === 'boolean') s.sound = v.sound; if (Number.isInteger(v.shift) && Math.abs(v.shift) <= 400) s.shift = v.shift; } catch { /* start again */ } return s; }
export const load = () => { try { return read(localStorage.getItem(KEY)); } catch { return fresh(); } }, keep = (s: Save) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window */ } };
/** A step is open once the one below it has been sung. */
export const open = (s: Save, i: number) => i === 0 || s.light[i] > 0 || s.light[i - 1] > 0;
