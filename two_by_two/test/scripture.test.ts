import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ALBUM, ENDING, STORIES, type Verse } from '../src/text';

const kjv = JSON.parse(readFileSync('test/kjv.json', 'utf8')) as Record<string, string>;
const verses: Verse[] = [
  ...STORIES.flatMap((s) => s.intro), ...ENDING, ...Object.values(ALBUM),
].flatMap((c) => (c.verse ? [c.verse] : []));

it('quotes the King James text word for word', () => {
  expect(verses.length).toBeGreaterThan(25);
  for (const { ref, text } of verses) {
    const full = kjv[ref];
    expect(full, ref).toBeTruthy();
    expect(full.includes(text), `${ref}: ${text}`).toBe(true);
    // Never start or stop in the middle of a word.
    const at = full.indexOf(text);
    expect(/\w/.test(full[at - 1] ?? ' ') || /\w/.test(full[at + text.length] ?? ' '), ref).toBe(false);
  }
});
