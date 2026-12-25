/** Walking: one ass, one rider, one road. No screen in here, so that every ride can be tried by a script. */
import { bend, type Ride, slope } from './world';
export type Hand = { lean: number; stand: boolean }; export type Mark = { z: number; u: number; a: number; d: number };
export type Happens = 'stumble' | 'heel' | 'refuse' | 'turned' | 'wall' | 'down' | 'end' | 'stood' | 'step';
export const PACE = 2.7, NEAR = 6.2;
export class Walk {
  z = 0; u = 0; v = 0; side = 0; /** how far down she is: 0 standing, 1 lying */ low = 0; held = 0; pull = 0; urge = 0; jolt = 0; stood = 0; done = false; met = false; past = false; gait = 0; shake = 0; tracks: Mark[] = []; private hit = new Set<number>(); private heel = 0; private foot = 0; crush = 0; t = 0; private refused = false;
  constructor(public r: Ride) {}
  get limit() { const w = this.r.walls?.find((q) => this.z > q.from - 1 && this.z < q.till); return w ? w.at - 0.38 : this.r.angel?.way === 'field' && this.z > 40 ? 6.2 : this.r.half + 0.9; }
  /** The way she faces, seen from above. */
  get head() { return Math.atan(slope(this.r, this.z)) + this.side * 0.34; }
  get x() { return bend(this.r, this.z) + this.u; }
  get want() { return this.r.wants.find((w) => this.z >= w.from && this.z < w.till) ?? null; }
  step(dt: number, h: Hand): Happens[] {
    const e: Happens[] = [], r = this.r; if (this.done) return e; this.t += dt; const a = r.angel, w = this.want, gap = a ? a.z - this.z : 99, clear = !a || this.past || (a.way === 'field' ? Math.abs(this.u - a.u) > 3.5 : a.way === 'wall' ? Math.abs(this.u) > this.limit - 0.1 : false), barred = gap < NEAR && gap > -1 && !clear;
    const stopAt = w?.stand && this.stood < w.stand && this.z > w.till - 2.2, stand = h.stand || !!stopAt; this.held = h.stand && this.v < 0.4 ? this.held + dt : 0;
    if (stopAt && this.v < 0.3) { this.stood += dt; if (this.stood >= w!.stand!) e.push('stood'); }
    const down = this.held > 0.75 && (a?.way === 'down' ? gap < NEAR + 1.5 : false); this.low += ((down || (this.low > 0.5 && a?.way === 'down') ? 1 : h.stand ? 0.12 : 0) - this.low) * Math.min(1, dt * 2.6); if (a?.way === 'down' && this.low > 0.93 && !this.past) { this.past = true; e.push('down'); this.done = true; return e; }
    const goal = stand || barred || this.jolt > 0 ? 0 : PACE * (1 - Math.min(0.35, Math.abs(this.side) * 0.3)); this.v += (goal - this.v) * Math.min(1, dt * (goal < this.v ? 5 : 2.2)); this.side += (h.lean * (this.low > 0.3 ? 0 : 1) - this.side) * Math.min(1, dt * 6);
    this.z += this.v * dt; this.u += this.side * dt * (barred ? 1.5 : 1.75) * (h.stand ? 0.2 : 1); const lim = this.limit; this.crush = Math.max(0, Math.abs(this.u) - lim + 0.02) * 20; if (Math.abs(this.u) > lim) this.u = Math.sign(this.u) * lim;
    if (barred && !this.refused) { this.refused = true; e.push('refuse'); } if (a && !this.met && gap < 20) this.met = true;
    if (a && !this.past && a.way !== 'down' && gap < -0.6) { this.past = true; this.jolt = 1.1; this.shake = 1; e.push(a.way === 'wall' ? 'wall' : 'turned'); }
    r.holes.forEach(([hz, hu, hr], i) => { if (!this.hit.has(i) && Math.abs(this.z - hz) < 0.6 && Math.abs(this.u - hu) < hr) { this.hit.add(i); this.jolt = 0.5; this.shake = 0.6; e.push('stumble'); } });
    // The rider: a steady pull towards where he wants her, sharper the longer she will not.
    const off = w ? w.to - this.u : 0, need = w && !(r.loose && this.z > r.loose[0]) ? Math.max(-1, Math.min(1, off / 0.9)) * (Math.abs(off) > 0.3 ? 1 : 0) : 0; this.pull += (need - this.pull) * Math.min(1, dt * 5); this.urge = barred ? Math.min(1, this.urge + dt * 0.4) : Math.max(0, this.urge - dt); if (barred) { this.heel += dt; if (this.heel > 1.3) { this.heel = 0; this.shake = 0.35; e.push('heel'); } }
    this.jolt = Math.max(0, this.jolt - dt); this.shake = Math.max(0, this.shake - dt * 2.4); const was = this.gait; this.gait += this.v * dt * 1.5; if (Math.floor(was) !== Math.floor(this.gait)) { this.foot++; e.push('step'); }
    if (a && gap < 20 && gap > -8 && (!this.tracks.length || this.t - this.lastT > 0.05)) { this.lastT = this.t; this.tracks.push({ z: this.z, u: this.u, a: this.side, d: this.low }); }
    if (this.z >= r.len) { this.done = true; e.push('end'); } return e;
  }
  private lastT = 0;
}
