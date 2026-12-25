import { ALL } from './texts';
export interface Save { found: string[]; sound: boolean }
const KEY = 'fitly_spoken_v1'; export const fresh = (): Save => ({ found: [], sound: true });
export function read(t: string | null): Save { try { const o = JSON.parse(t ?? ''); if (!o || !Array.isArray(o.found) || typeof o.sound !== 'boolean') return fresh(); return { found: ALL.map((s) => s.id).filter((i) => o.found.includes(i)), sound: o.sound }; } catch { return fresh(); } }
export const load = () => { try { return read(localStorage.getItem(KEY)); } catch { return fresh(); } };
export const store = (s: Save) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window */ } };
