/** The whole of the skill: how still it is, and for how long it has been so. */
export class Still {
  /** how much the water is moving */ trouble = 0; /** seconds of rest so far on this page */ rest = 0; /** a finger lying quite still keeps the page */ held = false; private since = 9;
  move(d: number) { if (d <= 0) return; this.trouble = Math.min(1.6, this.trouble + d * 2.6); this.rest *= Math.exp(-d * 3.2); this.since = 0; }
  step(dt: number, storm = false) { this.trouble *= Math.exp(-dt * 1.15); this.since += dt; if (!this.held && (storm || this.trouble < 0.09) && this.since > 0.35) this.rest += dt; }
  get calm() { return 1 - Math.min(1, this.trouble * 1.6); }
  turn() { this.rest = 0; }
}
/** How long a storm still has to run. Answered, it goes on; left alone, it goes. */
export class Gale { left: number; answered = 0; total = 0; constructor(public len = 10, private most = 34) { this.left = len; } answer() { this.answered++; this.left = Math.min(this.left + 3, Math.max(0, this.most - this.total)); } step(dt: number) { this.left -= dt; this.total += dt; return this.left <= 0; } get force() { return Math.min(1, this.total / 1.6) * Math.min(1, Math.max(0, this.left) / 2.4); } }
