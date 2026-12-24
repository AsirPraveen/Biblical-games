import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allowed, bare, type Card, choices, day, gaps, grade, isDue, KNOWN, rnd, SHARE, short, SPANS, stitches, words } from '../src/learn';
import motifs from '../src/motifs.json';
import { letters, wide } from '../src/stitch';
import { read, SETS } from '../src/store';
const all = SETS.flatMap((s) => s.verses), card = (o: Partial<Card> = {}): Card => ({ ref: 'x', text: 'one two three four five six seven eight nine ten', motif: 'star', box: 0, due: 0, seen: 0, ...o });
describe('verses', () => {
  it('are exact, each once, each with a picture', () => { expect(new Set(all.map((v) => v.ref)).size).toBe(all.length); expect(all.length).toBeGreaterThan(55); for (const v of all) expect(v.motif in motifs).toBe(true); if (existsSync('../_shared/kjv.json')) { const k = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')); for (const v of all) expect(v.text).toBe(k[v.ref.replace('Psalm', 'Psalms')].trim()); } });
  it('the words put together are the verse again, and each has a letter to type', () => { for (const v of all) { const w = words(v.text); expect(w.map((x) => x.raw).join(' ')).toBe(v.text); for (const x of w) expect(x.key).toMatch(/^[a-z]$/); } });
  it('marks and other languages do no harm', () => { expect(words('Lord \u2014 my \u201CGod\u201D').map((x) => x.key).join('')).toBe('lmg'); expect(words('\u2014 \u00C9l es bueno')[0].key).toBe('e'); expect(words('\u0B95\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BB0\u0BCD \u0B8E\u0BA9\u0BCD').length).toBe(2); expect(words('   ')).toEqual([]); });
});
describe('gaps and choices', () => {
  it('gaps are in order, not twice, and the right number', () => { for (const v of all) for (const s of [0.34, 0.67]) for (let k = 0; k < 5; k++) { const w = words(v.text), g = gaps(w, s, rnd(k)); expect(g.length).toBe(Math.max(1, Math.round(w.length * s))); g.forEach((x, i) => expect(x).toBeGreaterThan(i ? g[i - 1] : -1)); expect(g[g.length - 1]).toBeLessThan(w.length); } });
  it('there is always exactly one right answer among four', () => { for (const v of all) { const w = words(v.text); w.forEach((x, i) => { const c = choices(w, i, rnd(i), ['mercy', 'peace', 'earth', 'heart']); expect(c.length).toBe(4); expect(new Set(c).size).toBe(4); expect(c.filter((y) => y === bare(x.raw)).length).toBe(1); }); } });
});
describe('coming back', () => {
  it('five good days make it known, further and further apart', () => { let c = card(), t = 100; const seen: number[] = []; for (let i = 0; i < 5; i++) { const n = grade(c, 0, t); seen.push(n.due - t); t = n.due; c = n; } expect(seen).toEqual(SPANS); expect(c.box).toBe(KNOWN); expect(SHARE[c.box]).toBe(1); expect(grade(c, 0, t).due - t).toBe(60); });
  it('slips bring it back tomorrow, one step down, never to nothing', () => { const n = grade(card({ box: 3, due: 5 }), 4, 9); expect([n.box, n.due]).toEqual([2, 10]); expect(grade(card({ box: 1, due: 5 }), 9, 9).box).toBe(1); expect(grade(card(), 9, 9).box).toBe(1); expect(allowed(10)).toBe(1); expect(allowed(37)).toBe(3); });
  it('practising early does not hurry it on', () => { const c = card({ box: 2, due: 20 }), n = grade(c, 0, 15); expect([n.box, n.due, n.seen]).toEqual([2, 20, 1]); expect(isDue(c, 19)).toBe(false); expect(isDue(c, 20)).toBe(true); expect(isDue(card(), 99)).toBe(false); });
  it('a day begins at midnight where you are', () => { const a = new Date(2026, 11, 25, 0, 5), b = new Date(2026, 11, 25, 23, 55), c = new Date(2026, 11, 26, 0, 5); expect(day(a)).toBe(day(b)); expect(day(c)).toBe(day(b) + 1); });
});
describe('stitches and saves', () => {
  it('every picture is 24 by 24 and every stitch is sewn once', () => { for (const g of Object.values(motifs)) { expect(g.length).toBe(24); for (const r of g) expect(r).toMatch(/^[a-z.]{24}$/); const s = stitches(g); expect(new Set(s.map(([x, y]) => `${x},${y}`)).size).toBe(s.length); expect(s.length).toBe(g.join('').replace(/\./g, '').length); expect(s.length).toBeGreaterThan(90); } });
  it('every name fits under its picture', () => { for (const v of all) { expect(letters(short(v.ref)).length).toBeGreaterThan(10); expect(wide(short(v.ref)) / 2).toBeLessThan(32); } expect(short('Psalm 119:105')).toBe('Ps 119:105'); expect(short('2 Corinthians 5:17')).toBe('2Cor 5:17'); });
  it('a save comes back the same, and spoiled parts are left out', () => { const v = all[3], own = { ref: 'Mine', text: 'be still', motif: 'tree', box: 2, due: 9, seen: 3, own: true }, k = { v: 1, name: 'Ruth', sound: false, cards: { [v.ref]: { ...v, box: 4, due: 7, seen: 5 }, Mine: own } }; expect(read(JSON.stringify(k))).toEqual(k); for (const t of [null, '', '{', '[]', '3', 'null']) expect(read(t)).toEqual({ v: 1, name: '', sound: true, cards: {} }); const bad = read(JSON.stringify({ name: 5, cards: { a: { ref: 'a', box: 9, due: 1, text: 't' }, b: { ref: 'b', box: 1, due: 1 }, c: { ref: v.ref, text: 'changed words', box: 1, due: 1 }, d: null } })); expect(Object.keys(bad.cards)).toEqual([v.ref]); expect(bad.cards[v.ref].text).toBe(v.text); });
});
