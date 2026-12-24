import { describe, expect, it } from 'vitest';
import { playOut } from '../src/bot';
import { FOREHEAD, GROUND, HAND, SPEED, type Sim, angle, begin, hold, loose, path, pick, power, step, threads } from '../src/rules';

const run = (s: Sim, t: number) => { for (let i = 0; i < t * 30; i++) step(s, 1 / 30); };
describe('every scene', () => {
  for (const level of ['gourds', 'strays', 'lion', 'bear', 'armour', 'brook', 'goliath'] as const) for (const slow of [false, true])
    it(`${level} can be won${slow ? ' with the slow sling' : ''}`, () => { for (const seed of [1, 7, 42]) { const s = playOut(level, seed, slow); expect(s.over).toBe('won'); expect(threads(s)).toBeGreaterThan(0); } });
  it('goliath can fall to the first stone', () => { const s = playOut('goliath', 3); expect(s.thrown).toBeLessThanOrEqual(2); });
});
describe('the sling', () => {
  it('sweeps up and down and stays in range', () => { const s = begin('gourds'); let lo = 9, hi = -9; for (let t = 0; t < 8; t += 0.02) { const a = angle(s, t); lo = Math.min(lo, a); hi = Math.max(hi, a); } expect(lo).toBeGreaterThan(-0.2); expect(hi).toBeCloseTo((72 * Math.PI) / 180, 1); });
  it('needs a moment to gather speed', () => { const s = begin('gourds'); expect(power(s, 0)).toBeLessThan(power(s, 0.4)); expect(power(s, 5)).toBe(SPEED); });
  it('flies where the dotted line says', () => { const s = begin('armour'); s.level = 'gourds'; s.foes = [{ ...s.foes[0], kind: 'gourd', x: 5000 }]; hold(s); run(s, 0.8); const p = path(s).at(-1)!; loose(s); let last = { x: 0, y: 0 }; for (let i = 0; i < 400 && s.shots.length; i++) { last = { ...s.shots[0] }; step(s, 1 / 120); } expect(Math.abs(last.x - p.x)).toBeLessThan(24); });
  it('starts at the hand', () => { const s = begin('gourds'); hold(s); expect(path(s)[0]).toEqual(HAND); });
});
describe('what happens', () => {
  it('a lion gets away if nobody stops it', () => { const s = begin('lion'); run(s, 30); expect(s.over).toBe('lost'); });
  it('five stones and no more', () => { const s = begin('goliath'); s.foes[0].speed = 0; for (let i = 0; i < 5; i++) { hold(s); step(s, 0.02); loose(s); run(s, 1.5); } expect(s.over).toBe('lost'); expect(s.thrown).toBe(5); });
  it('goliath does not notice a stone on his armour', () => { const s = begin('goliath'); s.foes[1].x = -900; s.shots.push({ x: s.foes[0].x - 60, y: 300, vx: 700, vy: 0, id: 9 }); s.foes = [s.foes[0]]; step(s, 0.1); expect(s.events.some((e) => e.kind === 'clang')).toBe(true); expect(s.over).toBe(''); });
  it('a stone on the forehead ends it', () => { const s = begin('goliath'), g = s.foes[0]; s.foes = [g]; s.shots.push({ x: g.x + FOREHEAD.dx - 40, y: FOREHEAD.y, vx: 700, vy: 0, id: 9 }); step(s, 0.1); expect(s.over).toBe('won'); });
  it('a sheep turns back from a stone in front of it, not behind', () => { for (const [d, back] of [[60, true], [-60, false]] as const) { const s = begin('strays'); s.foes = [s.foes[1]]; s.foes[0].t = 1; s.shots.push({ x: s.foes[0].x + d, y: GROUND - 20, vx: 0, vy: 300, id: 9 }); if (!back) s.shots[0].x -= 20; step(s, 0.2); expect(s.foes[0].mood === 'back').toBe(back); } });
  it('hitting a sheep startles it and costs a thread', () => { const s = begin('strays'); s.shots.push({ x: s.foes[0].x, y: 380, vx: 0, vy: 200, id: 9 }); step(s, 0.2); expect(s.slips).toBe(1); });
  it('rough stones go back in the brook', () => { const s = begin('brook'), n = s.foes.length, f = s.foes.find((o) => o.kind === 'rough')!; s.foes = s.foes.filter((o) => o === f || Math.hypot(o.x - f.x, o.y - f.y) > 60); const m = s.foes.length; pick(s, f.x, f.y); expect(s.bag).toBe(0); expect(s.foes.length).toBe(m); expect(n).toBe(15); });
  it('the long watch gets harder and ends', () => { const s = begin('watch', 5); run(s, 60); expect(s.over).toBe('lost'); expect(s.lambs).toBe(0); const b = playOut('watch', 5, false, 40); expect(b.score).toBeGreaterThan(4); });
});
