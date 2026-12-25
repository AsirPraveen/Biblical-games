import { describe, expect, it } from 'vitest'; import K from '../../_shared/kjv.json'; import V from '../src/verses.json'; import { BEATS, reading, say, SHOUT, SIT } from '../src/story'; import { Gale, Still } from '../src/still'; import { COUNT, places } from '../src/crowd'; import { mend } from '../src/save'; import { layout } from '../src/scenes';
const kjv = K as Record<string, string>, norm = (s: string) => s.replace(/\s+/g, ' ').trim();
describe('the words', () => {
  it('verses are the King James, unchanged', () => { for (const [r, t] of Object.entries(V as Record<string, string>)) expect(norm(t)).toBe(norm(kjv[r])); });
  it('every quotation is one unbroken piece of the verse it names', () => { for (const b of [...BEATS, ...SIT]) { expect(b.ref).toBeTruthy(); expect(kjv[b.ref!]).toContain(b.text!); expect(b.text!.length).toBeGreaterThan(8); } });
  it('go in the order they are written', () => { const pos = BEATS.map((b) => +b.ref!.split(':')[1] * 1000 + kjv[b.ref!].indexOf(b.text!)); expect([...pos].sort((a, b) => a - b)).toEqual(pos); });
  it('a wrong cut is refused', () => expect(() => say('1 Kings 19:12', 'nothing like it')).toThrow());
  it('what the storms shout is never given a reference', () => { for (const s of Object.values(SHOUT).flat()) for (const t of Object.values(kjv).slice(0, 200)) expect(t).not.toBe(s); expect(BEATS.filter((b) => b.kind === 'storm').map((b) => b.storm)).toEqual(['wind', 'quake', 'fire']); });
});
describe('stillness', () => {
  const run = (s: Still, sec: number, storm = false) => { for (let i = 0; i < sec * 30; i++) s.step(1 / 30, storm); };
  it('left alone, the page turns', () => { const s = new Still(); run(s, 12); expect(s.rest).toBeGreaterThan(11); });
  it('kept moving, it never does', () => { const s = new Still(); for (let i = 0; i < 900; i++) { s.move(0.02); s.step(1 / 30); } expect(s.rest).toBeLessThan(0.1); });
  it('one small slip costs a little, not everything', () => { const s = new Still(); run(s, 5); s.move(0.03); expect(s.rest).toBeGreaterThan(4); });
  it('a finger resting still keeps the page and does not spoil it', () => { const s = new Still(); run(s, 3); const r = s.rest; s.held = true; run(s, 20); expect(s.rest).toBeCloseTo(r, 5); });
  it('every page can be read before it turns, slower if asked', () => { for (const b of BEATS) { const n = b.text!.split(' ').length; expect(reading(b)).toBeGreaterThan(n * 0.33 + 2); expect(reading(b, 1.7)).toBeCloseTo(reading(b) * 1.7, 5); } });
});
describe('storms', () => {
  const last = (every: number) => { const g = new Gale(10); let t = 0; while (!g.step(1 / 30) && t < 200) { t += 1 / 30; if (every && Math.floor(t / every) > Math.floor((t - 1 / 30) / every)) g.answer(); } return t; };
  it('pass by themselves', () => expect(last(0)).toBeCloseTo(10, 0));
  it('go on longer when they are answered, but not for ever', () => { expect(last(2.5)).toBeGreaterThan(18); expect(last(0.2)).toBeLessThan(36); });
});
describe('seven thousand', () => {
  it('there are seven thousand of them, all on the screen, at any size', () => { for (const [w, h, top] of [[390, 844, 0.27], [844, 390, 0.34], [1280, 800, 0.34], [360, 640, 0.27]]) { const p = places(w, h, top); expect(COUNT).toBe(7000); expect(p.x.length).toBe(7000); for (let i = 0; i < 7000; i++) { if (!(p.x[i] >= 0 && p.x[i] <= 1 && p.y[i] > top - 0.08 && p.y[i] < 1.03 && p.s[i] > 2)) throw new Error(`${w} ${i} ${p.x[i]} ${p.y[i]} ${p.s[i]}`); } } });
});
describe('keeping', () => {
  it('damaged saves are mended', () => { for (const x of [null, 3, 'x', [], { at: 'nowhere', pace: 'fast', sat: -4, done: 1 }, { sat: Infinity }]) { const s = mend(x); expect(s.at).toBe(''); expect(s.pace).toBe(1); expect(s.sat).toBe(0); expect(s.done).toBe(false); expect(s.sound).toBe(true); } expect(mend({ at: 'voice', pace: 1.7, sat: 5 })).toMatchObject({ at: 'voice', pace: 1.7, sat: 5 }); });
  it('words and picture keep inside the screen', () => { for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1280, 800], [768, 1024]]) { const L = layout(w, h); expect(L.box.x).toBeGreaterThanOrEqual(24); expect(L.box.x + L.box.w).toBeLessThanOrEqual(w); expect(L.box.y + L.box.h).toBeLessThan(h * 0.9); } });
});
