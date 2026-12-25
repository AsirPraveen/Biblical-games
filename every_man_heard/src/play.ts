import { drift, LAW, NAMES, type W } from './laws'; import { ASK, CREWS, FAMILIES, type Family, GOODS, type Good } from './story'; import raw from './words.json';
export const SOUNDS: Record<string, W> = Object.fromEntries(Object.entries(raw as Record<string, string>).map(([w, s]) => [w, s.split(' ')]));
export const bare = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
/** A whole line as sounds after these laws, for the speaking machine. */
export const voice = (text: string, laws: string[], sound: (w: string) => W | null | undefined = (w) => SOUNDS[w]): W[] => text.split(' ').map((t) => { const b = bare(t), s = sound(b); return s ? (NAMES.has(b) ? s : drift(s, laws)) : null; }).filter((x): x is W => !!x);
/** The laws still at work on speaker i, oldest first. */
export const lawsOn = (f: Family, i: number, undone: Set<string>) => [...f.all.filter((l) => !undone.has(`all:${l}`)), ...f.people[i].own.filter((l) => !undone.has(`${i}:${l}`))];
export type Verdict = 'right' | 'shared' | 'notall' | 'no' | 'done';
/** Put a law card on one speaker (0, 1, 2) or on all three. */
export function judge(f: Family, law: string, on: number | 'all', undone: Set<string>): Verdict { if (undone.has(`${on}:${law}`)) return 'done'; if (on === 'all') return f.all.includes(law) ? 'right' : f.people.some((p) => p.own.includes(law)) ? 'notall' : 'no'; if (f.people[on].own.includes(law)) return 'right'; return f.all.includes(law) ? (undone.has(`all:${law}`) ? 'done' : 'shared') : 'no'; }
export const need = (f: Family) => f.all.length + f.people.reduce((n, p) => n + p.own.length, 0);
/** The cards on the table: every law at work, and a few that are not. In the order of the big list, so that the order tells nothing. */
export const tray = (f: Family) => { const s = new Set([...f.all, ...f.people.flatMap((p) => p.own), ...f.decoy]); return Object.keys(LAW).filter((l) => s.has(l)); };
export interface Call { crew: number; good: Good; ask: string; left: number; full: number }
/** The building of the tower. No clock of its own: the app feeds it seconds. */
export class Tower { floor = 0; served = 0; good = 0; calls: Call[] = []; over = false; bricks: boolean[] = []; private seed: number; private last: Good[] = []; private crewNext = 0; constructor(seed = 1) { this.seed = seed; }
  private rnd() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; return this.seed / 4294967296; }
  static CALLS = 5; get most() { return this.floor < 2 ? 1 : 2; } get patience() { return [16, 14, 13, 12, 12, 12, 11][this.floor]; }
  fill() { while (this.calls.length < this.most && this.served + this.calls.length < Tower.CALLS) { const busy = this.calls.map((c) => c.crew); let crew = this.crewNext; while (busy.includes(crew)) crew = (crew + 1) % 3; this.crewNext = (crew + 1) % 3; const pool = GOODS.filter((g) => !this.last.includes(g) && !this.calls.some((c) => c.good === g)), good = pool[Math.floor(this.rnd() * pool.length)], ask = this.floor ? ASK[Math.floor(this.rnd() * ASK.length)] : ASK[this.served % 4]; this.last = [...this.last, good].slice(-4); this.calls.push({ crew, good, ask, left: this.patience, full: this.patience }); } }
  /** Send something up. It goes to the crew that wants it; if nobody does, to the one who has waited longest. */
  send(good: Good): { call: Call; right: boolean } | null { if (!this.calls.length) return null; const call = this.calls.find((c) => c.good === good) ?? [...this.calls].sort((a, b) => a.left - b.left)[0], right = call.good === good; this.finish(call, right); return { call, right }; }
  private finish(c: Call, right: boolean) { this.calls = this.calls.filter((x) => x !== c); this.served++; if (right) this.good++; this.bricks.push(right); }
  tick(dt: number): Call[] { const out: Call[] = []; for (const c of [...this.calls]) { c.left -= dt; if (c.left <= 0) { this.finish(c, false); out.push(c); } } return out; }
  get floorDone() { return this.served >= Tower.CALLS && !this.calls.length; }
  up() { this.floor++; this.served = 0; if (this.floor >= 7) this.over = true; }
}
export const laws = (crew: number, floor: number) => CREWS[crew].laws[Math.min(6, floor)];
export { drift, FAMILIES };
