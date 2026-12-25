/** What comes after what. `v` lines are Scripture and are only ever cut at their ends; everything else is ours. */
import verses from './verses.json'; import { Walk } from './walk'; import { type Ride, ride } from './world';
export const V = verses as Record<string, string>;
export type Quote = { v: number; from?: string; to?: string };
export const say = (q: Quote) => { const t = V[`Numbers 22:${q.v}`], a = q.from ? t.indexOf(q.from) : 0, b = q.to ? t.indexOf(q.to) + q.to.length : t.length; return t.slice(a, b); };
export type Part = { id: string; kind: 'ride' | 'words' | 'speak' | 'eyes'; ride?: string; head?: string; text?: string; q?: Quote[]; hint?: string; end?: string; after?: Quote[]; stuck?: string[] };
export const PARTS: Part[] = [
  { id: 'first', kind: 'ride', ride: 'first', head: 'The first year', text: 'He is new to you, and you are new to him. He cannot see what you see, and you cannot say it. The reins are how he talks.', hint: 'When a rein pulls, lean that way.', end: 'He got down at his own door, and forgot the gate, and came back and shut it.' },
  { id: 'years', kind: 'ride', ride: 'years', head: 'The seventh year', text: 'You know his hand by now. When both reins pull, he wants you to stand.', hint: 'Lean with the rein. Both reins: stand.', end: 'It was a good year for wheat. He sang part of the way.' },
  { id: 'night', kind: 'ride', ride: 'night', head: 'A night in between', text: 'He is asleep. You can feel it in the reins.', hint: 'You know the way home. Mind the holes.', end: 'He woke at his own door, and did not ask how he had come there.' },
  { id: 'field', kind: 'ride', ride: 'field', head: 'The road to Moab', q: [{ v: 21 }], after: [{ v: 23 }], stuck: ['Nothing in you will go nearer. He does not see it.', 'He pulls you straight on. There is open field on both sides.'] },
  { id: 'wall', kind: 'ride', ride: 'wall', head: 'The vineyards', text: 'The road goes in between two walls.', after: [{ v: 24 }, { v: 25 }], stuck: ['Again. And he does not see.', 'There is a little room along the wall, if you press close.'] },
  { id: 'narrow', kind: 'ride', ride: 'narrow', head: 'The narrow place', text: 'The road goes up between rocks.', after: [{ v: 26 }, { v: 27 }], stuck: ['There is no room on this side, and none on that.', 'You cannot go on, and you cannot go round. You could go down.'] },
  { id: 'mouth', kind: 'speak', q: [{ v: 28, to: 'the ass,' }, { v: 28, from: 'What have I' }] },
  { id: 'mocked', kind: 'words', q: [{ v: 29 }] },
  { id: 'wont', kind: 'speak', q: [{ v: 30, to: 'Balaam,' }, { v: 30, from: 'Am not I', to: 'unto thee?' }] },
  { id: 'nay', kind: 'words', q: [{ v: 30, from: 'And he said, Nay.' }] },
  { id: 'opened', kind: 'words', q: [{ v: 31 }] },
  { id: 'eyes1', kind: 'eyes', ride: 'field', q: [{ v: 32, from: 'Wherefore', to: 'three times?' }] },
  { id: 'eyes2', kind: 'eyes', ride: 'wall', q: [{ v: 33, to: 'three times:' }] },
  { id: 'eyes3', kind: 'eyes', ride: 'narrow', q: [{ v: 33, from: 'unless she' }] },
  { id: 'sinned', kind: 'words', q: [{ v: 34, to: 'against me:' }] },
  { id: 'loose', kind: 'ride', ride: 'loose', head: 'The rest of the way', q: [{ v: 35, from: 'So Balaam went' }], hint: 'He holds the reins loosely now.', end: '' },
];
/** Someone who does as she did: goes with the rein, except where she saw. Used when there is no ride of yours to show, and to try every road. */
export function willing(w: Walk): { lean: number; stand: boolean } { const r = w.r, a = r.angel, gap = a ? a.z - w.z : 99, go = (to: number) => Math.max(-1, Math.min(1, (to - w.u) * 1.6)); if (a && gap < 12 && gap > -1.2) { if (a.way === 'field') return { lean: go(4.6), stand: false }; if (a.way === 'wall') return { lean: 1, stand: false }; return { lean: 0, stand: gap < 6.6 }; } const h = r.holes.find((q) => q[0] > w.z - 0.8 && q[0] - w.z < 10); return { lean: go(h ? h[1] - Math.sign(h[1] || 1) * (h[2] + 1.05) : w.want?.to ?? 0), stand: false }; }
export function ridden(r: Ride) { const w = new Walk(r); for (let i = 0; i < 9000 && !w.done; i++) w.step(1 / 60, willing(w)); return w; }
export const known = (id: string) => ridden(ride(id)).tracks;
