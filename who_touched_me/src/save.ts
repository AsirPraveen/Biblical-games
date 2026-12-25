export type Save = { sound: boolean; /** the year she has come to, 0 at the start */ year: number; touched: number; done: boolean };
export const mend = (x: unknown): Save => { const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, n = (v: unknown, hi: number) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(hi, Math.floor(v)) : 0); return { sound: o.sound !== false, year: n(o.year, 12), touched: n(o.touched, 99), done: o.done === true }; };
export const load = (): Save => { try { return mend(JSON.parse(localStorage.getItem('who-touched-me') ?? '{}')); } catch { return mend({}); } };
export const keep = (s: Save) => { try { localStorage.setItem('who-touched-me', JSON.stringify(s)); } catch { /* private window */ } };
