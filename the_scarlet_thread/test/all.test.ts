import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import books from '../src/books.json';
import { type Books, clean, Engine, TOKEN } from '../src/engine';
import { TRAILS } from '../src/trails';
const text = readFileSync('src/bible.txt', 'utf8'), e = new Engine(text, books as Books);
describe('the text', () => {
  it('is whole: 66 books, 1,189 chapters, 31,102 verses', () => { expect(e.books.length).toBe(66); expect(e.start.length - 1).toBe(1189); expect(e.verses.length).toBe(31102); expect(e.verses.every((v) => v.length > 8)).toBe(true); });
  it('finds its way both ways', () => { for (let v = 0; v < 31102; v += 37) expect(e.at(e.ref(v))).toBe(v); expect(e.verses[e.at('John 11:35')]).toBe('Jesus wept.'); expect(e.ref(31101)).toBe('Revelation 22:21'); });
});
describe('finding', () => {
  const slow = (w: string) => e.verses.reduce((n, t) => n + (t.match(TOKEN) ?? []).filter((x) => clean(x) === w).length, 0);
  it('counts the same as a slow count', () => { for (const w of ['lamb', 'thread', 'love', 'bread', 'jesus', 'selah', 'the']) expect(e.find(w, false)!.total).toBe(slow(w)); });
  it('agrees with itself', () => { for (const w of ['light', 'water', 'stone', 'king', 'the']) for (const all of [false, true]) { const f = e.find(w, all)!; expect(f.chapters.reduce((a, b) => a + b, 0)).toBe(f.total); expect(f.books.reduce((a, b) => a + b, 0)).toBe(f.total); expect(f.forms.reduce((a, b) => a + b.n, 0)).toBe(f.total); expect(f.hits[0]).toBe(f.first); expect(f.chapters[f.most.chapter]).toBe(Math.max(...f.chapters)); expect([...f.hits]).toEqual([...new Set(f.hits)].sort((a, b) => a - b)); } });
  it('knows the shapes of a word', () => { expect(e.forms('walk')).toEqual(expect.arrayContaining(['walk', 'walked', 'walketh', 'walking'])); expect(e.forms('cry')).toEqual(expect.arrayContaining(['cry', 'cried', 'crieth'])); expect(e.forms('love')).toEqual(expect.arrayContaining(['loved', 'loveth', 'loving'])); });
  it('says nothing for words that are not there', () => { for (const w of ['computer', '', '   ', '123', '<b>']) expect(e.find(w, true)).toBeNull(); expect(e.suggest('zzz')).toEqual([]); });
  it('suggests the word itself first, then the commonest', () => { expect(e.suggest('sheph')[0][0]).toBe('shepherd'); expect(e.suggest('love')[0][0]).toBe('love'); });
  it('finds good company', () => { const c = (w: string) => e.find(w, true)!.company.map((x) => x.word); expect(c('shepherd')).toContain('sheep'); expect(c('bread')).toContain('eat'); expect(c('lamb')).toContain('blemish'); });
  it('is quick', () => { const t = Date.now(); e.find('the', true); e.find('lord', true); expect(Date.now() - t).toBeLessThan(1200); });
});
describe('trails', () => { it('every stop is a real verse with the word in it, in Bible order', () => { for (const t of TRAILS) { const f = new Set(e.find(t.word, true)!.hits); let last = -1; for (const [r] of t.stops) { const v = e.at(r); expect(`${r} ${f.has(v) ? t.word : e.verses[v]}`).toBe(`${r} ${t.word}`); expect(v).toBeGreaterThan(last); last = v; } } }); });
