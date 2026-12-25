import { BEATS } from './story';
export type Save = { sound: boolean; /** 1 usual, 1.7 slower pages */ pace: number; at: string; done: boolean; sat: number };
export const mend = (x: unknown): Save => { const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>; return { sound: o.sound !== false, pace: o.pace === 1.7 ? 1.7 : 1, at: BEATS.some((b) => b.id === o.at) ? (o.at as string) : '', done: o.done === true, sat: typeof o.sat === 'number' && o.sat >= 0 && o.sat < 1e6 ? Math.floor(o.sat) : 0 }; };
export const load = (): Save => { try { return mend(JSON.parse(localStorage.getItem('still-small-voice') ?? '{}')); } catch { return mend({}); } };
export const keep = (s: Save) => { try { localStorage.setItem('still-small-voice', JSON.stringify(s)); } catch { /* private window */ } };
