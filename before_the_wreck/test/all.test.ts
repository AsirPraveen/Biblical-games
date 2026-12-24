import { describe, expect, it } from 'vitest';
import acts from './acts.json';
import { careful, careless, ordinary, voyage } from '../src/bot';
import { again, apply, canAdd, fresh, gangs, JOBS, none, outcome, waves } from '../src/rules';
import { END, LEAD, RIDE, STEPS } from '../src/story';
const dice = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
const plain = (t: string) => t.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
const runs = (f: (i: number) => ReturnType<typeof voyage>, n = 200) => { const r = Array.from({ length: n }, (_, i) => f(i + 1)); return { lost: r.reduce((t, x) => t + x.lost.length, 0) / n, clean: r.filter((x) => !x.lost.length).length / n, low: r.reduce((t, x) => t + Math.min(...x.low), 0) / n }; };
describe('the words', () => {
  const all = [...STEPS.flatMap((s) => (s.kind === 'beat' ? [s] : [])), LEAD, RIDE, END, END.after];
  it.each(all.map((x) => [x.ref, x.quote]))('%s: %s', (ref, quote) => expect(plain((acts as Record<string, string>)[ref])).toContain(plain(quote)));
  it('quotes inside the notes are real too', () => { const whole = plain(Object.values(acts).join(' ')).toLowerCase(); for (const s of STEPS) if (s.kind === 'beat') for (const q of (s.acts ?? '').match(/\u201c[^\u201d]+\u201d/g) ?? []) expect(whole).toContain(plain(q).replace(/"/g, '').replace(/[.,]$/, '').toLowerCase()); });
  it('marks what was imagined, and every choice from Acts says what Acts says', () => { for (const s of STEPS) if (s.kind === 'beat' && s.options.length > 1 && s.id !== 'myra') expect(!!s.acts !== !!s.imagined).toBe(true); });
});
describe('the storm', () => {
  it('has fourteen nights, in order', () => expect(STEPS.flatMap((s) => (s.kind === 'night' ? [s.n] : []))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]));
  it('can be come through whole by a careful centurion', () => { const r = runs((i) => voyage(careful, dice(i))); console.log('careful', r); expect(r.clean).toBeGreaterThan(0.97); expect(r.low).toBeLessThan(7.5); });
  it('can be come through on hard weather too', () => { const r = runs((i) => voyage(careful, dice(i), true)); console.log('careful, hard', r); expect(r.clean).toBeGreaterThan(0.6); expect(r.low).toBeLessThan(5); });
  it('lets most ordinary players through, but they feel it', () => { const r = runs((i) => { const d = dice(i); return voyage((s, n) => ordinary(s, n, d), d, false, (n) => Math.floor(d() * n)); }); expect(r.clean).toBeGreaterThan(0.55); expect(r.low).toBeLessThan(3.5); });
  it('punishes carelessness, but not at once', () => { const r = runs((i) => { const d = dice(i); return voyage((s, n) => careless(s, n, d), d, false, (n) => Math.floor(d() * n)); }); console.log('careless', r); expect(r.lost).toBeGreaterThan(0.8); expect(r.lost).toBeLessThan(6); });
  it('never lets the first night be lost, whatever is done', () => { const s = apply(fresh(), { ship: -2 }); expect(outcome(s, none(), 1).lost).toBeNull(); });
  it('keeps every gauge between 0 and 10, and never gives more work than men', () => { const d = dice(7); for (let i = 0; i < 500; i++) { const s = { ...fresh(d() > 0.5), ship: 1 + Math.floor(d() * 10), hold: 1 + Math.floor(d() * 10), strength: 1 + Math.floor(d() * 10), hope: 1 + Math.floor(d() * 10) }, n = 1 + Math.floor(d() * 14), j = careless(s, n, d), o = outcome(s, j, n); expect(JOBS.reduce((t, k) => t + j[k], 0)).toBeLessThanOrEqual(gangs(s)); for (const v of Object.values(o.after)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(10); } expect(o.hits + o.turned).toBe(waves(s, n)); } });
  it('opens jobs one at a time', () => { const s = fresh(); expect(canAdd(s, none(), 'mend', 2)).toBe(false); expect(canAdd(s, none(), 'mend', 3)).toBe(true); expect(canAdd(s, none(), 'paul', 4)).toBe(false); });
  it('helps after a lost night, and no choice can sink the ship by itself', () => { const s = again({ ...fresh(), hold: 1, hope: 2 }); expect(s.hold).toBe(5); expect(s.lost).toBe(1); expect(apply({ ...fresh(), ship: 1 }, { ship: -2 }).ship).toBe(1); });
});
