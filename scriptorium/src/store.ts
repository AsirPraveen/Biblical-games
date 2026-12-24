import { type Emblem, EMBLEMS } from './emblems';
import { type Spec, HANDS, HEIGHT } from './page';
export interface Kept { id: number; spec: Spec; gilded: boolean; thumb: string }
export interface Desk { spec: Spec; gilded: boolean; end: number }
export interface Saved { desk: Desk | null; shelf: Kept[]; sound: boolean }
const KEY = 'scriptorium_v1';
export const okSpec = (s: unknown): s is Spec => { const x = s as Spec; return !!x && typeof x.ref === 'string' && typeof x.text === 'string' && /[A-Za-z]/.test(x.text) && x.text.length < 2000 && Object.keys(HANDS).includes(x.hand) && [0, 1, 2].includes(x.ink) && Object.keys(HEIGHT).includes(x.shape) && EMBLEMS.includes(x.emblem as Emblem) && Number.isFinite(x.seed); };
export function read(raw: string | null): Saved {
  try { const v = JSON.parse(raw ?? '') as Partial<Saved>; return { desk: v.desk && okSpec(v.desk.spec) ? { spec: v.desk.spec, gilded: !!v.desk.gilded, end: Number(v.desk.end) || 0 } : null, shelf: Array.isArray(v.shelf) ? v.shelf.filter((k) => k && okSpec(k.spec) && typeof k.thumb === 'string' && k.thumb.startsWith('data:image/')) : [], sound: v.sound !== false }; } catch { return { desk: null, shelf: [], sound: true }; }
}
export const load = () => { try { return read(localStorage.getItem(KEY)); } catch { return read(null); } };
/** False when the device has no room left. */
export const save = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } };
