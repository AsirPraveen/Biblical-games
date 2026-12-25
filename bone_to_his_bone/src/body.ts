/* A body seen from the side, facing right. Metres and kilograms. Every length is measured standing upright. */
export type V = [number, number];
export const PARTS = ['foot', 'shank', 'thigh', 'pelvis', 'chest', 'head', 'arm', 'fore'] as const;
export type Part = (typeof PARTS)[number];
/** Joints: [the bone nearer the middle, the bone beyond, place when standing upright, least and most angle of the outer against the inner]. Positive turns lean the top backwards. */
export interface Joint { id: string; a: Part; b: Part; at: V; lo: number; hi: number; r: number }
export const JOINTS: Joint[] = [
  { id: 'ankle', a: 'foot', b: 'shank', at: [0, 0.08], lo: -0.6, hi: 0.7, r: 0.045 },
  { id: 'knee', a: 'shank', b: 'thigh', at: [0.012, 0.5], lo: 0, hi: 2.5, r: 0.045 },
  { id: 'hip', a: 'thigh', b: 'pelvis', at: [0, 0.92], lo: -2.1, hi: 0.25, r: 0.06 },
  { id: 'waist', a: 'pelvis', b: 'chest', at: [-0.02, 1.04], lo: -1.0, hi: 0.4, r: 0.055 },
  { id: 'neck', a: 'chest', b: 'head', at: [-0.015, 1.5], lo: -0.9, hi: 0.7, r: 0.035 },
  { id: 'shoulder', a: 'chest', b: 'arm', at: [0.0, 1.42], lo: -0.8, hi: 3.1, r: 0.05 },
  { id: 'elbow', a: 'arm', b: 'fore', at: [-0.005, 1.12], lo: 0, hi: 2.5, r: 0.03 },
];
/** Weight and middle of each part. */
export const MASS: Record<Part, { m: number; c: V; len: number; w: number }> = {
  foot: { m: 2, c: [0.06, 0.04], len: 0.24, w: 0.07 }, shank: { m: 6.5, c: [0.006, 0.31], len: 0.42, w: 0.09 }, thigh: { m: 14, c: [0.012, 0.73], len: 0.42, w: 0.14 }, pelvis: { m: 9, c: [0.01, 0.98], len: 0.2, w: 0.2 },
  chest: { m: 24, c: [0.035, 1.27], len: 0.46, w: 0.22 }, head: { m: 5.5, c: [0.035, 1.64], len: 0.28, w: 0.17 }, arm: { m: 4, c: [0, 1.28], len: 0.3, w: 0.08 }, fore: { m: 3.2, c: [0.01, 0.94], len: 0.42, w: 0.06 },
};
/** Places where sinews take hold; side +1 is the front of the bone, -1 the back. */
export interface Site { id: string; part: Part; at: V; side: 1 | -1; name: string }
const s = (id: string, part: Part, x: number, y: number, side: 1 | -1, name: string): Site => ({ id, part, at: [x, y], side, name });
export const SITES: Site[] = [
  s('heel', 'foot', -0.055, 0.045, -1, 'heel bone'), s('toe', 'foot', 0.075, 0.075, 1, 'top of the foot'),
  s('shinF', 'shank', 0.05, 0.44, 1, 'front of the shin bone'), s('shinM', 'shank', 0.03, 0.32, 1, 'middle of the shin'), s('shinB', 'shank', -0.03, 0.42, -1, 'back of the shin bone'),
  s('thighF', 'thigh', 0.04, 0.78, 1, 'front of the thigh bone'), s('thighB', 'thigh', -0.02, 0.76, -1, 'back of the thigh bone'), s('thighK', 'thigh', -0.028, 0.54, -1, 'above the hollow of the knee'),
  s('hipF', 'pelvis', 0.075, 1.0, 1, 'front of the hip bone'), s('sit', 'pelvis', -0.045, 0.875, -1, 'sitting bone'), s('sacrum', 'pelvis', -0.085, 1.01, -1, 'back of the hip bone'), s('pubis', 'pelvis', 0.07, 0.915, 1, 'share bone'),
  s('ribF', 'chest', 0.115, 1.2, 1, 'lower ribs, in front'), s('breast', 'chest', 0.095, 1.36, 1, 'breastbone'), s('ribB', 'chest', -0.085, 1.22, -1, 'back of the ribs'), s('blade', 'chest', -0.09, 1.38, -1, 'shoulder blade'), s('collar', 'chest', 0.03, 1.475, 1, 'collar bone'),
  s('nape', 'head', -0.055, 1.6, -1, 'back of the skull'), s('jaw', 'head', 0.07, 1.545, 1, 'jaw'),
  s('armF', 'arm', 0.022, 1.3, 1, 'front of the arm bone'), s('armB', 'arm', -0.025, 1.3, -1, 'back of the arm bone'),
  s('foreF', 'fore', 0.022, 1.07, 1, 'front of the forearm'), s('elbowB', 'fore', -0.028, 1.13, -1, 'point of the elbow'),
];
export const SITE = Object.fromEntries(SITES.map((x) => [x.id, x])) as Record<string, Site>;
export const rot = ([x, y]: V, a: number): V => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/** Turn of each part and where its joint nearest the foot has gone, for these joint angles. `foot` is the turn of the foot itself. */
export type Pose = Partial<Record<string, number>>;
export interface Placed { a: number; o: V; j: V }
export function place(p: Pose): Record<Part, Placed> { const out = {} as Record<Part, Placed>; out.foot = { a: p.foot ?? 0, o: [0, 0], j: [0, 0] }; for (const j of JOINTS) { const A = out[j.a], w = world(A, j.at); out[j.b] = { a: A.a + (p[j.id] ?? 0), o: w, j: j.at }; } return out; }
/** From the upright drawing to where the part now is. */
export const world = (t: Placed, at: V): V => { const r = rot([at[0] - t.j[0], at[1] - t.j[1]], t.a); return [t.o[0] + r[0], t.o[1] + r[1]]; };
/** Joints passed on the way between two parts, in order from the first. Null if they are the same bone. */
export function between(a: Part, b: Part): Joint[] | null { if (a === b) return null; const up = (p: Part): Joint[] => { const l: Joint[] = []; let q = p; for (;;) { const j = JOINTS.find((k) => k.b === q); if (!j) return l; l.push(j); q = j.a; } }; const A = up(a), B = up(b), ca = A.filter((j) => !B.includes(j)), cb = B.filter((j) => !A.includes(j)); return [...ca, ...cb.reverse()]; }
