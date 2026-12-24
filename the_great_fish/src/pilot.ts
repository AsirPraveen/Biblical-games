import { floor } from './stages';
import type { Swim } from './swim';
/** The swimming everybody finds: dive to some depth, let go, leap, tip the nose down, and go in clean. */
class Beat { down = true; constructor(public deep: number) {} thumb(s: Swim): boolean { if (s.up) { this.down = true; const d = Math.atan2(s.vy, s.vx); return s.vy > -9 && s.a < d + 0.06; } if (this.down && (s.y > this.deep || s.y + s.vy * 0.55 > floor(s.stage, s.x + s.vx * 0.55) - 4)) this.down = false; return this.down; } }
/** `late` is how many sixtieths its thumb lags; `sight` is whether it plans for the words ahead, or just swims. Used for tuning, tests and the title. */
export class Pilot {
  private n = 0; private line: boolean[] = []; private beat = new Beat(18); constructor(private late: number, private sight: boolean, private r: () => number) {}
  go(s: Swim): boolean {
    if (this.n++ % 12 === 0) { if (!this.sight) { if (s.up) this.beat.deep = 10 + this.r() * 22; } else { const near = s.copy(true); let top = -1e9, best = this.beat; for (const deep of [4, 9, 14, 20, 27, 35, 45]) for (const down of [true, false]) { const c = near.copy(), b = new Beat(deep); b.down = down; let v = 0, t = 0; for (; t < 130 && !c.over; t++) c.step(b.thumb(c), 1 / 30); for (const q of c.news) v += q.kind === 'word' ? 90 : q.kind === 'spark' ? 2 : q.kind === 'clean' ? 9 : q.kind === 'flop' || q.kind === 'rock' ? -12 : 0; v += (c.x - s.x) / (t / 30) + Math.sqrt(Math.max(0, c.speed ** 2 - 30 * c.y + 1500)); if (v > top) { top = v; best = new Beat(deep); best.down = down; } } this.beat = best; } }
    this.line.push(this.beat.thumb(s)); return this.line.length > this.late ? this.line.shift()! : false;
  }
}
