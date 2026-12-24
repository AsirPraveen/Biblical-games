import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { careful, casual } from '../src/bots';
import { RING, ground, outside, spot } from '../src/land';
import { DAYS, DOORS, FAMILIES, HEART, NEHEMIAH, REST, SECTIONS, type State, WALL, complete, guards, newGame, nextDay, setJob, settle, trumpet } from '../src/rules';
import { parse } from '../src/store';
import { ENDING, OPENING, SCENES, due, tell } from '../src/story';

const run = (seed: number, bot: (s: State) => void, hard = false, choice = 0, each?: (s: State) => void) => {
  const s = newGame(seed);
  while (!s.finished && s.day < 250) { let x; while ((x = due(s))) tell(s, x, x.choices ? Math.min(choice, x.choices.length - 1) : undefined); bot(s); nextDay(s, hard); each?.(s); }
  return s;
};
describe('the work', () => {
  it('can be done in fifty-two days by a careful player', () => { for (let i = 1; i < 40; i++) expect(run(i * 31, careful, i % 2 === 0).finished).toBeLessThanOrEqual(DAYS); });
  it('is always finished in the end, whatever was chosen', () => { for (let i = 1; i < 40; i++) expect(run(i * 17, casual, i % 2 === 0, i % 3 ? 1 : 0).finished).toBeGreaterThan(30); });
  it('is finished even by someone who only presses play', () => {
    const before: undefined[] = [];
    const s = newGame(5); let days = 0;
    // Everyone keeps their first job except that a family is sent for stone when it runs out.
    while (!s.finished && days++ < 400) { const news = nextDay(s); settle(s, before); if (news.some((n) => n.kind === 'no-stone')) setJob(s, 7, { kind: 'clear' }); if (news.some((n) => n.kind === 'no-timber')) setJob(s, 6, { kind: 'timber' }); }
    expect(s.finished).toBeGreaterThan(DAYS);
  });
  it('keeps every number in its range', () => run(99, casual, true, 1, (s) => {
    expect(s.stone).toBeGreaterThanOrEqual(0); expect(s.timber).toBeGreaterThanOrEqual(0); expect(s.heart).toBeGreaterThanOrEqual(0); expect(s.heart).toBeLessThanOrEqual(HEART);
    s.wall.forEach((v, i) => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(WALL); expect(s.doors[i]).toBeLessThanOrEqual(SECTIONS[i].gate ? DOORS : 0); });
    s.workers.forEach((w) => { expect(w.strength).toBeGreaterThanOrEqual(0); expect(w.strength).toBeLessThanOrEqual(REST); });
  }));
  it('hangs doors only when the stone is laid, and only with timber', () => { const s = newGame(1); s.wall[0] = WALL; setJob(s, 0, { kind: 'build', at: 0 }); nextDay(s); expect(s.doors[0]).toBe(0); s.timber = 5; nextDay(s); expect(s.doors[0]).toBe(5 - s.timber); expect(s.doors[0]).toBeGreaterThan(0); });
});
describe('the riders', () => {
  const coming = () => { const s = newGame(3); s.workers.forEach((w) => { w.job = { kind: 'rest' }; }); s.wall[5] = 20; s.day = 20; s.raid = { at: 5, day: 20 }; s.nextRaid = 99; return s; };
  it('harm a place that nobody guards', () => { const s = coming(); nextDay(s); expect(s.wall[5]).toBe(8); expect(s.harm).toBe(1); });
  it('turn back from a watch, also one beside it', () => { for (const at of [4, 5, 6]) { const s = coming(); setJob(s, 1, { kind: 'watch', at }); nextDay(s); expect(s.wall[5]).toBe(20); expect(s.turned).toBe(1); } });
  it('go round the ring: the last place is beside the first', () => { const s = coming(); setJob(s, 1, { kind: 'watch', at: 11 }); expect(guards(s, 0)).toEqual([1]); });
  it('turn back from builders with spears, but not from builders without', () => { const s = coming(); setJob(s, 1, { kind: 'build', at: 5 }); expect(guards(s, 5)).toEqual([]); s.spears = true; expect(guards(s, 5)).toEqual([1]); });
  it('turn back at the trumpet, which costs strength and stone', () => { const s = coming(), stone = s.stone; const came = trumpet(s); expect(came).toHaveLength(3); expect(came).not.toContain(NEHEMIAH); expect(s.raid).toBeNull(); expect(s.stone).toBe(stone - 4); expect(s.workers[came[0]].strength).toBe(REST - 2); });
  it('leave a finished place alone', () => { const s = coming(); s.wall[5] = WALL; s.doors[5] = DOORS; nextDay(s); expect(complete(s, 5)).toBe(true); });
  it('let the watch go back to its work', () => { const s = coming(); s.raid = null; setJob(s, 2, { kind: 'watch', at: 5 }); const b = []; b[2] = { kind: 'build' as const, at: 3 }; settle(s, b); expect(s.workers[2].job).toEqual({ kind: 'build', at: 3 }); });
});
describe('the city', () => {
  it('has as many places as the ring has sides', () => expect(RING).toHaveLength(SECTIONS.length));
  it('knows inside from outside all the way round', () => { for (let t = 0; t < 12; t += 0.25) { const i = spot(t, 1.3), o = spot(t, -1.3); expect(outside(i.x, i.z)).toBeLessThan(0); expect(outside(o.x, o.z)).toBeGreaterThan(0); expect(Number.isFinite(ground(o.x, o.z))).toBe(true); } });
});
describe('the words', () => {
  const kjv = JSON.parse(readFileSync(new URL('./nehemiah.json', import.meta.url), 'utf8')) as Record<string, string>;
  const all = [...OPENING, ...ENDING].flatMap((p) => (p.verse ? [p.verse] : [])).concat(SCENES.flatMap((x) => [...x.verses, ...(x.then ? [x.then] : [])]));
  it('are in the King James Bible, word for word', () => { expect(all.length).toBeGreaterThan(20); for (const v of all) expect(kjv[v.ref], v.ref).toContain(v.text); });
  it('name families who are in the chapter', () => { const words: Record<string, string> = { Priests: 'the priests', Hassenaah: 'the sons of Hassenaah', Jehoiada: 'Jehoiada', Goldsmiths: 'of the goldsmiths', Shallum: 'he and his daughters', Zanoah: 'the inhabitants of Zanoah', Mizpah: 'Shallun', Tekoa: 'the Tekoites' }; for (const f of FAMILIES) expect(kjv[f.ref], f.ref).toContain(words[f.short]); });
  it('come in order of the days', () => SCENES.forEach((x, i) => { if (i) expect(x.day).toBeGreaterThan(SCENES[i - 1].day); }));
});
describe('saving', () => {
  it('comes back the same', () => { const game = run(4, casual); const s = { game, best: 60, sound: false, hard: true, knows: ['pick'] }; expect(parse(JSON.stringify(s))).toEqual(s); });
  it('survives rubbish', () => { for (const t of [null, '', '{', '[]', '{"game":{"wall":[1]}}', '{"game":5,"best":"x","knows":3}']) { const p = parse(t); expect(p.game).toBeNull(); expect(p.best).toBe(0); expect(p.knows).toEqual([]); } });
});
