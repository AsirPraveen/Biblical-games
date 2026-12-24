import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHAPTERS, FREE, verse } from '../src/chapters';
import { choose, guess, moves } from '../src/mind';
import { beats, copy, deal, DECK, type Hand, legal, mover, over, play, rnd, verdict } from '../src/rules';
import { read } from '../src/save';
import given from './verses.json';
const id = (house: number, n: number) => house * 9 + n - 1, all = [...CHAPTERS, FREE];
describe('cards', () => {
  it('there are 36, nine in each house', () => { expect(DECK.length).toBe(36); for (let h = 0; h < 4; h++) expect(DECK.filter((c) => c.house === h).map((c) => c.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]); expect(DECK[id(2, 7)]).toEqual({ house: 2, n: 7 }); });
  it('the higher takes it, and a turn makes the lower take it', () => { const a = { card: id(0, 8), turn: false }, b = { card: id(0, 3), turn: false }; expect(beats(a, b, -1)).toBe(false); expect(beats(a, { ...b, turn: true }, -1)).toBe(true); expect(beats({ ...a, turn: true }, { ...b, turn: true }, -1)).toBe(false); expect(beats({ ...a, turn: true }, b, -1)).toBe(true); });
  it('another house never wins unless it is the lot, turned or not', () => { for (const t of [false, true]) { expect(beats({ card: id(0, 1), turn: false }, { card: id(1, 9), turn: t }, -1)).toBe(false); expect(beats({ card: id(0, 9), turn: false }, { card: id(1, 1), turn: t }, 1)).toBe(true); expect(beats({ card: id(1, 1), turn: false }, { card: id(0, 9), turn: t }, 1)).toBe(false); } });
  it('you must follow if you can', () => { const h = deal(FREE.rules, 0, rnd(3)); const c = h.hands[0][0], s = DECK[c].house; play(h, { card: c, turn: false }); const L = legal(h), f = h.hands[1].filter((x) => DECK[x].house === s); expect(L).toEqual(f.length ? f : h.hands[1]); const bad = h.hands[1].find((x) => !L.includes(x)); if (bad !== undefined) expect(() => play(h, { card: bad, turn: false })).toThrow(); });
});
const whole = (h: Hand, seed: number, care = 0) => { const r = rnd(seed); while (!over(h)) { const m = moves(h), p = choose(h, care, r); expect(m).toContainEqual(p); play(h, p); } return h; };
describe('a hand', () => {
  it('always ends, with every favour given out', () => { all.forEach((c, k) => { for (let i = 0; i < 40; i++) { const h = deal(c.rules, (i % 2) as 0 | 1, rnd(i * 31 + k)), fives = c.rules.sceptres ? [...h.hands[0], ...h.hands[1]].filter((x) => DECK[x].n === 5).length : 0; whole(h, i); expect(h.tricks[0] + h.tricks[1]).toBe(9); expect(h.favour[0] + h.favour[1]).toBe(9 + 2 * fives); expect(Math.min(...h.turns)).toBeGreaterThanOrEqual(0); } }); });
  it('the restless lot moves after three and six tricks', () => { const h = deal(CHAPTERS[6].rules, 0, rnd(5)); expect(new Set(h.lots).size).toBe(3); const at: number[] = []; while (!over(h)) { if (!h.led) at.push(h.lot); play(h, choose(h, 0, rnd(1))); } expect(at).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 2].map((i) => h.lots[i])); });
  it('the boast shows the four highest', () => { const h = deal(CHAPTERS[5].rules, 0, rnd(9)); expect(h.open.length).toBe(4); const low = Math.min(...h.open.map((c) => DECK[c].n)); expect(h.hands[1].filter((c) => !h.open.includes(c)).every((c) => DECK[c].n <= low)).toBe(true); });
  it('an even count goes to the player', () => { expect(verdict(CHAPTERS[0].rules, [5, 5])).toBe(0); expect(verdict(CHAPTERS[3].rules, [5, 5])).toBe(0); expect(verdict(CHAPTERS[3].rules, [6, 5])).toBe(1); expect(verdict(CHAPTERS[0].rules, [4, 5])).toBe(1); });
});
describe('the opponent', () => {
  it('does not peek: its choice is the same whatever you really hold', () => { for (let i = 0; i < 25; i++) { const h = deal(FREE.rules, 1, rnd(i)); const o = copy(h); const pool = [...DECK.keys()].filter((c) => !h.hands[1].includes(c)); o.hands[0] = pool.filter((c) => !h.hands[0].includes(c)).slice(0, 9); expect(choose(h, 6, rnd(77))).toEqual(choose(o, 6, rnd(77))); } });
  it('its guesses fit what it has seen', () => { for (let i = 0; i < 30; i++) { const h = deal(FREE.rules, 0, rnd(i)); for (let k = 0; k < 9; k++) play(h, choose(h, 0, rnd(k))); const me = mover(h), you = (1 - me) as 0 | 1, g = guess(h, me, rnd(i)); expect(g.hands[you].length).toBe(h.hands[you].length); expect(g.hands[you].some((c) => h.seen.includes(c) || h.hands[me].includes(c))).toBe(false); expect(g.hands[me]).toEqual(h.hands[me]); } });
  it('thinking beats not thinking', () => { let s = 0; for (let i = 0; i < 120; i++) { const r = rnd(i), h = deal(CHAPTERS[2].rules, (i % 2) as 0 | 1, r); while (!over(h)) play(h, choose(h, mover(h) ? 14 : 0, r)); s += h.favour[1] - h.favour[0]; } expect(s / 120).toBeGreaterThan(0.6); });
});
describe('words and saves', () => {
  it('every verse is exact', () => { for (const c of all) expect(verse(c.ref)).toBe((given as Record<string, string>)[c.ref]); if (existsSync('../_shared/kjv.json')) { const k = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')); for (const [r, t] of Object.entries(given)) expect(t).toBe(k[r]); } });
  it('spoiled saves are left behind', () => { for (const t of [null, '', '{', '[]', '{"won":[99,"a",2],"game":{"chapter":3}}', '{"game":{"chapter":1,"k":0,"start":0,"care":1,"total":[0,0],"hand":{"hands":[[1],[1]],"seen":[]}}}']) { const k = read(t); expect(k.game).toBeNull(); expect(k.won.every((x) => x < 9)).toBe(true); } const g = { chapter: 2, care: 6, k: 0, start: 0, total: [0, 0], hand: deal(CHAPTERS[2].rules, 0, rnd(1)) }; expect(read(JSON.stringify({ game: g })).game).toEqual(g); });
});
