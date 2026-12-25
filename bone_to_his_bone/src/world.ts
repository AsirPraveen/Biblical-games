/* The body let go: planck does the bones, joints and ground, we do the sinews. */
import { Box, Edge, RevoluteJoint, Vec2, World, type Body } from 'planck';
import { JOINTS, MASS, type Part, PARTS, place, type Placed, type Pose, rot, type V, world } from './body';
import { balance, G, length, type Load, MOST, path, pulls, type Sinew } from './sinew';
const HZ = 480;
export class Trial {
  t = 0; pull: number[]; private w: World; private b = {} as Record<Part, Body>; private rest: number[]; private was: number[]; private start: Record<Part, Placed>;
  constructor(public pose: Pose, public sinews: Sinew[], public loads: Load[] = [], public knees = false) {
    this.start = place(pose); const T = this.start;
    this.w = new World({ gravity: new Vec2(0, -G) }); const ground = this.w.createBody(); let low = 9; const shape = (p: Part): { c: V; hx: number; hy: number } => p === 'foot' ? { c: [0.075, 0.03], hx: 0.135, hy: 0.03 } : { c: MASS[p].c, hx: MASS[p].w / 2.6, hy: MASS[p].len / 2.1 };
    for (const p of PARTS) { const s = shape(p); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) low = Math.min(low, world(T[p], [s.c[0] + x * s.hx, s.c[1] + y * s.hy])[1]); }
    this.floor = low; ground.createFixture({ shape: new Edge(new Vec2(-9, low), new Vec2(9, low)), friction: 1.1 });
    for (const p of PARTS) { const s = shape(p), at = world(T[p], MASS[p].c), b = this.w.createBody({ type: 'dynamic', position: new Vec2(...at), angle: T[p].a, allowSleep: false, linearDamping: 0.05, angularDamping: 0.3 }); const o: V = [s.c[0] - MASS[p].c[0], s.c[1] - MASS[p].c[1]]; b.createFixture({ shape: new Box(s.hx, s.hy, new Vec2(...o)), friction: 1.1, filterGroupIndex: -1 }); const m = MASS[p].m; b.setMassData({ mass: m, center: new Vec2(0, 0), I: (m * (MASS[p].len ** 2 + MASS[p].w ** 2)) / 12 + 0.004 }); this.b[p] = b; }
    for (const l of loads) { const b = this.b[l.part], md = { mass: 0, center: new Vec2(0, 0), I: 0 }; b.getMassData(md); const M = md.mass + l.m, d: V = [l.at[0] - MASS[l.part].c[0], l.at[1] - MASS[l.part].c[1]], c: V = [(d[0] * l.m) / M, (d[1] * l.m) / M]; b.setMassData({ mass: M, center: new Vec2(...c), I: md.I + l.m * (d[0] ** 2 + d[1] ** 2) }); }
    for (const j of JOINTS) { const A = this.b[j.a], B = this.b[j.b], ca = MASS[j.a].c, cb = MASS[j.b].c; this.w.createJoint(new RevoluteJoint({ bodyA: A, bodyB: B, localAnchorA: new Vec2(j.at[0] - ca[0], j.at[1] - ca[1]), localAnchorB: new Vec2(j.at[0] - cb[0], j.at[1] - cb[1]), referenceAngle: 0, enableLimit: true, lowerAngle: j.lo, upperAngle: j.hi, enableMotor: true, motorSpeed: 0, maxMotorTorque: 2 })); }
    const bal = balance(sinews, pose, T, loads, knees); this.pull = bal.pull; this.miss = bal.miss; this.was = sinews.map((s) => length(path(s, T))); this.rest = [...this.was];
  }
  floor: number; miss: number[];
  now(): Record<Part, Placed> { const o = {} as Record<Part, Placed>; for (const p of PARTS) { const b = this.b[p], q = b.getWorldPoint(new Vec2(this.start[p].j[0] - MASS[p].c[0], this.start[p].j[1] - MASS[p].c[1])); o[p] = { a: b.getAngle(), o: [q.x, q.y], j: this.start[p].j }; } return o; }
  tension: number[] = [];
  step(dt: number) { const n = Math.max(1, Math.round(dt * HZ)); for (let i = 0; i < n; i++) { const T = this.now(); this.sinews.forEach((s, k) => { const p = path(s, T), L = length(p), v = (L - this.was[k]) * HZ, f = Math.max(0, Math.min(MOST, this.pull[k] + (L - this.rest[k]) * 4e5 + v * 3000)); this.was[k] = L; this.tension[k] = f; if (f) for (const q of pulls(p)) this.b[q.on].applyForce(new Vec2(q.f[0] * f, q.f[1] * f), new Vec2(...q.at), true); }); this.w.step(1 / HZ, 12, 8); this.t += 1 / HZ; } }
  /** Furthest any joint has gone from the pose, and which. */
  off(): { most: number; joint: string } { const T = this.now(); let most = 0, joint = ''; for (const j of JOINTS) { if (this.knees && j.id === 'ankle') continue; const d = Math.abs(T[j.b].a - T[j.a].a - (this.pose[j.id] ?? 0)); if (d > most) { most = d; joint = j.id; } } return { most, joint }; }
  tilt() { const p: Part = this.knees ? 'shank' : 'foot'; return Math.abs(this.now()[p].a - this.start[p].a); }
}
export const HOLD = 3, GIVE = 0.4;
export function stands(pose: Pose, s: Sinew[], loads: Load[] = [], knees = false) { const w = new Trial(pose, s, loads, knees); let worst = { most: 0, joint: '' }; while (w.t < HOLD) { w.step(1 / 60); const o = w.off(); if (o.most > worst.most) worst = o; if (o.most > GIVE || w.tilt() > 0.3) return { ok: false, t: w.t, worst, tilt: w.tilt(), pull: w.pull, miss: w.miss }; } return { ok: true, t: w.t, worst, tilt: w.tilt(), pull: w.pull, miss: w.miss }; }
export { rot };
