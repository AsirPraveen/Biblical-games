import type { Note, Way } from './music';
/** How near a tap must be, in seconds. */
export const NEAR = { bright: 0.075, good: 0.165 };
export type Mark = 0 | 1 | 2; // missed, good, bright
export interface Held { note: number; until: number }
/** Keeps count of what was played. Times are song times. */
export class Play {
  marks: (Mark | null)[]; next = 0; held: Held | null = null; run = 0; best = 0;
  constructor(public notes: Note[], public way: Way) { this.marks = notes.map(() => null); }
  /** A tap. Gives the note it met, or -1. */
  tap(t: number, high: boolean): number { let pick = -1, gap = NEAR.good; for (let i = this.next; i < this.notes.length && this.notes[i].at < t + NEAR.good; i++) { const n = this.notes[i]; if (this.marks[i] !== null) continue; if (this.way && n.syl >= 0 && n.high !== high) continue; const d = Math.abs(n.at - t); if (d <= gap) { gap = d; pick = i; } } if (pick < 0) return -1; this.marks[pick] = gap <= NEAR.bright ? 2 : 1; this.run++; this.best = Math.max(this.best, this.run); const n = this.notes[pick]; if (n.hold) this.held = { note: pick, until: n.at + n.hold }; return pick; }
  /** Let go of a long note. Letting go much too early dims it. */
  lift(t: number): number { const h = this.held; if (!h) return -1; this.held = null; const n = this.notes[h.note]; if (t < n.at + n.hold * 0.6) { this.marks[h.note] = 1; return h.note; } return -1; }
  /** Pass the time. Gives the notes that were missed. */
  pass(t: number): number[] { const out: number[] = []; if (this.held && t >= this.held.until) this.held = null; while (this.next < this.notes.length && (this.marks[this.next] !== null || this.notes[this.next].at < t - NEAR.good)) { if (this.marks[this.next] === null) { this.marks[this.next] = 0; this.run = 0; out.push(this.next); } this.next++; } return out; }
  get light() { return this.notes.length ? this.marks.reduce<number>((a, m) => a + (m === 2 ? 1 : m === 1 ? 0.7 : 0), 0) / this.notes.length : 0; } get over() { return this.next >= this.notes.length; }
}
