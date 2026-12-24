import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ABC, back, given, hint, key, type Key, letters, right, tally, write, wrong } from '../src/cipher';
import { open, read, VERSES } from '../src/save';
const K = (v: (typeof VERSES)[0]) => key(v.kind, v.n);
describe('ciphers', () => {
  it('every key is a true exchange of the alphabet and comes back', () => { for (const v of VERSES) { const k = K(v); expect(new Set(Object.values(k)).size).toBe(26); expect(k).toEqual(K(v)); expect(write(write(v.text, k), back(k))).toBe(v.text.toUpperCase()); if (v.kind === 'mixed' || v.kind === 'wall') for (const c of ABC) expect(k[c]).not.toBe(c); } });
  it('atbash turns Babel to Sheshach in Hebrew, and A to Z here', () => { const he = '\u05D0\u05D1\u05D2\u05D3\u05D4\u05D5\u05D6\u05D7\u05D8\u05D9\u05DB\u05DC\u05DE\u05E0\u05E1\u05E2\u05E4\u05E6\u05E7\u05E8\u05E9\u05EA'; expect([...'\u05D1\u05D1\u05DC'].map((c) => he[21 - he.indexOf(c)]).join('')).toBe('\u05E9\u05E9\u05DB'); expect(write('ABZ', key('atbash', 0))).toBe('ZYA'); });
  it('the shift gates really are shifts, never zero', () => { for (const v of VERSES.filter((x) => x.kind === 'shift')) { const k = K(v), d = (ABC.indexOf(k.A) + 26) % 26; expect(d).toBeGreaterThan(0); for (const c of ABC) expect(ABC.indexOf(k[c])).toBe((ABC.indexOf(c) + d) % 26); } });
  it('counts letters, and given letters are different letters of the verse', () => { expect(tally('AAB C')).toEqual([['A', 2], ['B', 1], ['C', 1]]); for (const v of VERSES) for (const n of [1, 3, 5]) { const g = given(v.text, K(v), n); expect(new Set(g).size).toBe(n); for (const c of g) expect(write(v.text, K(v))).toContain(c); } });
});
describe('hints', () => {
  it('are always true, give a true reason, and alone finish every verse', () => { for (const v of VERSES) { const k = K(v), w = write(v.text, k), b = back(k); let g: Key = {}; for (let i = 0; i < 27; i++) { const x = hint(v.text, k, g); if (!x) break; expect(b[x.letter]).toBe(x.plain); expect(g[x.letter]).toBeUndefined(); if (x.why.startsWith('A word of one')) expect('AIO').toContain(x.plain); if (x.why.startsWith('A letter that')) expect('LESOT').toContain(x.plain); g = { ...g, [x.letter]: x.plain }; } expect(right(g, k, w)).toBe(true); expect(letters(w).every((c) => g[c])).toBe(true); } });
  it('wrong letters are found', () => { const k = key('atbash', 0); expect(wrong({ Z: 'A', Y: 'C' }, k)).toEqual(['Y']); expect(right({ Z: 'A' }, k, 'Z')).toBe(true); expect(right({}, k, 'Z')).toBe(false); });
});
describe('verses and saves', () => {
  it('thirty different verses, exact', () => { expect(VERSES.length).toBe(30); expect(new Set(VERSES.map((v) => v.ref)).size).toBe(30); if (!existsSync('../_shared/kjv.json')) return; const k = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')); for (const v of VERSES) expect(v.text).toBe(k[v.ref.replace('Psalm ', 'Psalms ')]); });
  it('gates open after three verses', () => { expect(open(0, [])).toBe(true); expect(open(1, [0, 1])).toBe(false); expect(open(1, [0, 1, 4])).toBe(true); expect(open(3, [0, 1, 2])).toBe(false); });
  it('a save comes back, nonsense does not', () => { const s = { done: [0, 3], work: { 4: { A: 'B' } }, sound: false }; expect(read(JSON.stringify(s))).toEqual(s); for (const t of [null, '', '{', '[]', 'null', '7']) expect(read(t)).toEqual({ done: [], work: {}, sound: true }); expect(read('{"done":[-1,99,1.5,2,2],"work":{"99":{"A":"B"},"1":{"a":"B","C":7},"2":null}}')).toEqual({ done: [2], work: {}, sound: true }); });
});
