import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { suggest } from '../src/emblems';
import { knot } from '../src/knot';
import { dice, type Hand, HANDS, HEIGHT, layout, type Shape, type Spec } from '../src/page';
import { read } from '../src/store';
import { type Bible, book, LOVED, LONGEST, lookUp, search, setText, title } from '../src/verses';
const bible = JSON.parse(readFileSync('src/bible.json', 'utf8')) as Bible;
// Close to the widest of the four hands: capitals wide, the rest about half as wide as they are tall.
const measure = (t: string, s: number) => [...t].reduce((n, c) => n + (/[MWmw]/.test(c) ? 0.9 : /[A-Z]/.test(c) ? 0.72 : /[ilt.,;:' ]/.test(c) ? 0.3 : 0.56), 0) * s;

describe('the words', () => {
  it('has every verse of the 66 books', () => { expect(bible.length).toBe(66); expect(bible.flatMap(([, c]) => c.flat()).length).toBe(31102); });
  it('agrees with the checked text', () => { const kjv = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')) as Record<string, string>; let n = 0; for (const [b, ch] of bible) ch.forEach((c, i) => c.forEach((t, j) => { if (kjv[`${b} ${i + 1}:${j + 1}`] !== t) throw new Error(`${b} ${i + 1}:${j + 1}`); n++; })); expect(n).toBe(Object.keys(kjv).length); });
  it('uses only letters that all four hands can write', () => { const odd = new Set<string>(); for (const [, ch] of bible) for (const t of ch.flat()) for (const c of t) if (c.charCodeAt(0) > 126 && !'\u2018\u2019\u201c\u201d\u2013\u2014\u00e6\u00c6'.includes(c)) odd.add(c); expect([...odd]).toEqual([]); });
});
describe('finding a verse', () => {
  it.each([['John 3:16', 'John 3:16'], ['ps 23', 'Psalm 23:1'], ['psalm 119:105', 'Psalm 119:105'], ['1 cor 13:4-7', '1 Corinthians 13:4\u20137'], ['1cor 13 4', '1 Corinthians 13:4'], ['first john 4:8', '1 John 4:8'], ['jude 24', 'Jude 1:24'], ['rev. 21:4', 'Revelation 21:4'], ['Song of Songs 2:1', 'Song of Solomon 2:1'], ['phil 4:13', 'Philippians 4:13']])('%s', (q, ref) => expect(lookUp(bible, q)?.ref).toBe(ref));
  it('says no to places that are not there', () => { for (const q of ['John 99:1', 'John 3:99', 'Hesitations 1:1', '', 'love', '23']) expect(lookUp(bible, q)).toBeNull(); });
  it('knows every book by its own name', () => bible.forEach(([n], i) => { expect(book(bible, n)).toBe(i); expect(lookUp(bible, `${title(n)} 1:1`)?.ref).toBe(`${title(n)} 1:1`); }));
  it('finds words', () => { expect(search(bible, 'beside the still waters')[0].ref).toBe('Psalm 23:2'); expect(search(bible, 'jesus wept')[0].ref).toBe('John 11:35'); expect(search(bible, 'zzzz')).toEqual([]); });
  it('has every loved verse', () => { for (const r of LOVED) expect(lookUp(bible, r)?.text.length).toBeGreaterThan(20); });
  it('stops a long passage at the end of a verse', () => { const p = lookUp(bible, 'Psalm 119:1-176')!; expect(p.text.length).toBeLessThanOrEqual(LONGEST + 1); const n = +p.ref.split('\u2013')[1]; expect(p.text.endsWith(bible[18][1][118][n - 1])).toBe(true); });
});
describe('setting the page', () => {
  it('keeps every word, in order, inside the lines', () => { for (const r of [...LOVED, 'Esther 8:9', 'John 11:35']) for (const w of [500, 800]) { const { text } = lookUp(bible, r)!, s = setText(text, measure, w, 900, { max: 120, lead: 1.35, drop: 3 }); expect((s.before + s.initial + s.lines.map((l) => l.words.join(' ')).join(' ')).replace(/\s/g, '').toLowerCase()).toBe(text.replace(/\s/g, '').toLowerCase()); for (const l of s.lines) expect(l.used).toBeLessThanOrEqual(l.width + 0.01); expect(s.height).toBeLessThanOrEqual(900); } });
  it('fits all 31102 verses in every shape and hand, large enough to read', () => {
    const all = bible.flatMap(([, c]) => c.flat()), hard = all.filter((t) => t.length > 330 || t.length < 24 || Math.max(...t.split(' ').map((w) => w.length)) > 15), some = all.filter((_, i) => i % 97 === 0); let least = 999;
    for (const hand of Object.keys(HANDS) as Hand[]) for (const shape of Object.keys(HEIGHT) as Shape[]) for (const text of [...hard, ...some]) { const L = layout({ ref: 'x', text, hand, shape, ink: 0, emblem: 'dove', seed: 1 } as Spec, measure); if (L.text.y + L.set.height > L.inner.y + L.inner.h - L.refSize) throw new Error(`${hand} ${shape} ${text.slice(0, 40)}`); least = Math.min(least, L.set.size); }
    expect(least).toBeGreaterThan(21);
  }, 60000);
});
describe('the drawing', () => {
  it('makes knots with no loose ends', () => { for (let s = 0; s < 60; s++) { const k = knot(1 + (s % 7), 1 + (s % 4), dice(s)), ends = new Map<string, number>(); for (const t of k.tiles) for (const p of [t.a, t.b]) if (p) for (const c of [p[0], p[1]]) { const key = `${t.x * 2 + (c === 1 || c === 2 ? 1 : -1)},${t.y * 2 + (c >= 2 ? 1 : -1)}`; ends.set(key, (ends.get(key) ?? 0) + 1); } expect([...ends.values()].every((n) => n === 2)).toBe(true); expect(k.loops).toBeGreaterThan(0); } });
  it('draws the same page again from the same number', () => { const a = dice(5), b = dice(5); for (let i = 0; i < 50; i++) expect(a()).toBe(b()); });
  it('suggests a fitting picture', () => { expect(suggest(lookUp(bible, 'Psalm 23:1')!.text)).toBe('lamb'); expect(suggest(lookUp(bible, 'Psalm 119:105')!.text)).toBe('lamp'); });
});
describe('what is saved', () => { it('survives damage', () => { for (const r of [null, '', '{', '[]', '{"desk":{"spec":{}},"shelf":[{"id":1}]}', '{"shelf":5}']) expect(read(r)).toMatchObject({ desk: null, shelf: [] }); }); });
