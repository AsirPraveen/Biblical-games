import { floor, type Jelly, make, type Sea, type Stage, streamY, wave } from './stages';
export const CRUISE = 27, SLOW = 11, FAST = 78, DT = 1 / 60; export type News = { kind: 'out' | 'clean' | 'flop' | 'in' | 'word' | 'spark' | 'rock' | 'net' | 'jelly' | 'weed' | 'end' | 'late'; n?: number; x: number; y: number };
const turn = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), cap = (v: number, m: number) => Math.max(-m, Math.min(m, v));
export class Swim {
  x = 0; y = 14; a = 0; vx = CRUISE; vy = 0; t = 0; left: number; air = 0; up = false; sea: Sea; words = new Set<number>(); leaps = 0; chain = 0; best = 0; sparks = 0; taken = new Set<object>(); trail: [number, number][] = []; news: News[] = []; over: '' | 'home' | 'late' = ''; riding = false; private hurt = 0; private inWeed = false;
  constructor(public stage: Stage) { this.left = stage.secs; this.sea = make(stage); for (let i = 0; i < 60; i++) this.trail.push([-i * 0.45, 14]); }
  get speed() { return Math.hypot(this.vx, this.vy); } get far() { return Math.min(1, this.x / this.stage.long); }
  /** A twin to try things with. It sees the same sea and touches nothing of ours. */
  copy(near = false): Swim { const c = Object.create(Swim.prototype) as Swim; Object.assign(c, this); c.words = new Set(this.words); c.trail = [[this.x, this.y]]; c.news = []; if (near) { const x = this.x, w = <T extends { x: number }>(a: T[], back = 12) => a.filter((q) => q.x > x - back && q.x < x + 190 && !this.taken.has(q)), q = this.sea; c.sea = { ...q, to: Infinity, lights: w(q.lights).filter((l) => !this.words.has(l.word)), sparks: w(q.sparks), weeds: w(q.weeds), nets: w(q.nets), jelly: w(q.jelly), streams: w(q.streams, 130) }; c.taken = new Set(); } else c.taken = new Set(this.taken); return c; }
  private tell(kind: News['kind'], n?: number) { this.news.push({ kind, n, x: this.x, y: this.y }); }
  jy(j: Jelly) { return j.y + Math.sin(this.t * 1.1 + j.p) * 2.2; }
  step(hold: boolean, dt = DT) {
    if (this.over) return; const g = this.stage; this.t += dt; this.left -= dt; this.hurt = Math.max(0, this.hurt - dt); const s0 = wave(g, this.x, this.t); let s = this.speed, dir = Math.atan2(this.vy, this.vx);
    if (this.y < s0) {
      if (!this.up) { this.up = true; this.air = 0; this.tell('out'); } this.air += dt; this.vy += (hold ? 56 : 34) * dt; dir = Math.atan2(this.vy, this.vx); this.a += cap(turn(this.a, hold ? Math.max(dir, 0.95) : dir), (hold ? 3.6 : 0.3) * dt); this.riding = false;
    } else {
      if (this.up) { this.up = false; const off = Math.abs(turn(this.a, dir)); if (this.air > 0.4) { if (off < 0.34) { this.chain++; this.leaps++; this.best = Math.max(this.best, this.chain); s = Math.min(FAST, s + 6 + Math.min(this.chain, 5) * 1.3); this.tell('clean', this.chain); } else { this.chain = 0; if (off > 0.8) { s *= 0.62; this.tell('flop'); } else this.tell('in'); } } else this.tell('in'); }
      this.a += cap(turn(this.a, hold ? 1.02 : -0.82), (hold ? 2.7 : 2.3) * dt); dir += cap(turn(dir, this.a), 7 * dt); s += 15 * Math.sin(dir) * dt; s += (CRUISE - s) * (s > CRUISE ? 0.13 : 1.1) * dt; this.riding = false;
      for (const c of this.sea.streams) if (this.x > c.x && this.x < c.x + c.long && Math.abs(this.y - streamY(c, this.x)) < 4.5) { s += 34 * dt; this.riding = true; }
      let weed = false; for (const w of this.sea.weeds) if (Math.abs(w.x - this.x) < w.w && this.y > w.top) weed = true; if (weed) { s -= (s - SLOW) * 1.5 * dt; if (!this.inWeed) this.tell('weed'); } this.inWeed = weed; s = Math.max(SLOW, Math.min(FAST, s)); this.vx = Math.cos(dir) * s; this.vy = Math.sin(dir) * s;
    }
    this.x += this.vx * dt; this.y += this.vy * dt; const f = floor(g, this.x) - 1.9; if (this.y > f) { const slope = Math.atan2(floor(g, this.x + 1) - floor(g, this.x - 1), 2); this.y = f; const into = Math.sin(turn(slope, Math.atan2(this.vy, this.vx))); if (into > 0.25 && !this.hurt) { this.hurt = 0.7; this.chain = 0; this.tell('rock'); const q = Math.max(SLOW, this.speed * 0.6); this.vx = Math.cos(slope - 0.35) * q; this.vy = Math.sin(slope - 0.35) * q; } else { const q = Math.max(SLOW, this.speed * 0.995); this.vx = Math.cos(slope) * q; this.vy = Math.sin(slope) * q; } this.a = slope - 0.15; }
    const slow = (k: number) => { const q = Math.max(SLOW, this.speed * k) / (this.speed || 1); this.vx *= q; this.vy *= q; this.chain = 0; };
    for (const n of this.sea.nets) if (!this.taken.has(n) && Math.abs(n.x - this.x) < 1.6 && this.y > s0 - 0.5 && this.y < n.deep + 1) { this.taken.add(n); slow(0.42); this.tell('net'); } for (const j of this.sea.jelly) if (!this.taken.has(j) && Math.hypot(j.x - this.x, this.jy(j) - this.y) < j.r + 1.9) { this.taken.add(j); slow(0.6); this.tell('jelly'); }
    for (const l of this.sea.lights) if (!this.words.has(l.word) && Math.hypot(l.x - this.x, l.y - this.y) < 5.2) { this.words.add(l.word); this.tell('word', l.word); } for (const k of this.sea.sparks) if (!this.taken.has(k) && Math.abs(k.x - this.x) < 4 && Math.hypot(k.x - this.x, k.y - this.y) < 3.6) { this.taken.add(k); this.sparks++; const q = Math.min(FAST, this.speed + 0.8) / this.speed; this.vx *= q; this.vy *= q; if (g.long > 1e8) this.left = Math.min(60, this.left + 0.22); this.tell('spark'); }
    const h = this.trail[0]; if (Math.hypot(this.x - h[0], this.y - h[1]) > 0.42) { this.trail.unshift([this.x, this.y]); if (this.trail.length > 60) this.trail.pop(); }
    if (g.long > 1e8 && this.x > this.sea.to - 500) { const more = make(g, this.sea.to, this.sea.to + 3000), keep = <T extends { x: number }>(a: T[]) => a.filter((q) => q.x > this.x - 200); for (const k of ['sparks', 'weeds', 'nets', 'jelly', 'streams'] as const) (this.sea as any)[k] = [...keep(this.sea[k] as any), ...(more[k] as any)]; this.sea.to = more.to; }
    if (this.x >= g.long) { this.over = 'home'; this.tell('end'); } else if (this.left <= 0) { this.over = 'late'; this.tell('late'); }
  }
  /** Arrived; every word; enough clean leaps. */
  marks(): [boolean, boolean, boolean] { const h = this.over === 'home'; return [h, h && this.words.size === this.stage.words.length, h && this.leaps >= this.stage.leaps]; }
}
