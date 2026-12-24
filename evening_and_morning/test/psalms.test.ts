import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HEARTS, PLAN, PSALMS, dayNumber, every, hourOf, label, linkTo, nameOf, passage, planFor, prayerFor, steps, whole } from '../src/psalms';
import { moonPhase, paintAt } from '../src/sky';

const gutenberg = JSON.parse(readFileSync('test/gutenberg.json', 'utf8')) as string[][];
/** Where two other King James editions agree against the Gutenberg copy, which has small slips here. */
const SLIPS = '7:3 32:5 38:1 52:2 70:1 78:43 88:1 92:1 102:9 102:12 106:17 108:1 116:18 118:12 119:94 119:97 135:2 139:1'.split(' ');

describe('the text', () => {
  it('is the whole Psalter, matching the Gutenberg edition', () => {
    expect(PSALMS).toHaveLength(150);
    const differ = PSALMS.flatMap((p, i) => p.flatMap((v, k) => (v === gutenberg[i][k] ? [] : [`${i + 1}:${k + 1}`])));
    expect(differ).toEqual(SLIPS);
    expect(PSALMS.flat()).toHaveLength(2461);
    expect(PSALMS[118]).toHaveLength(176);
    expect(PSALMS[116]).toHaveLength(2);
    expect(PSALMS.flat().every((v) => v.length > 8 && v === v.trim() && !/[<>{}[\]_*|]| {2}/.test(v))).toBe(true);
    // No name of the LORD or of God lost its capital.
    expect(PSALMS.flat().filter((v) => /\bO (lord|god)\b/.test(v))).toEqual([]);
  });
  it('has known verses right', () => {
    expect(PSALMS[22][0]).toBe('The LORD is my shepherd; I shall not want.');
    expect(PSALMS[54][16]).toBe('Evening, and morning, and at noon, will I pray, and cry aloud: and he shall hear my voice.');
    expect(PSALMS[116][1]).toBe("For his merciful kindness is great toward us: and the truth of the LORD endureth for ever. Praise ye the LORD.");
  });
  it('keeps every word when it is broken into breaths', () => {
    for (let n = 1; n <= 150; n++) {
      const got = steps(whole(n)).map((s) => (s.kind === 'selah' ? 'Selah' : s.lines.join(' '))).join(' ');
      expect(got).toBe(PSALMS[n - 1].join(' ').replace(/Selah[.:]/g, 'Selah'));
    }
  });
  it('keeps lines short enough to read in a breath', () => {
    const lines = PSALMS.flatMap((_, i) => steps(whole(i + 1))).flatMap((s) => (s.kind === 'verse' ? s.lines : []));
    const long = lines.filter((l) => l.length > 110);
    expect(long).toEqual([]);
    expect(lines.filter((l) => l.length < 7)).toEqual([]);
  });
  it('stops at every Selah', () => {
    const all = PSALMS.flatMap((_, i) => steps(whole(i + 1))).filter((s) => s.kind === 'selah').length;
    expect(all).toBe(PSALMS.flat().join(' ').match(/Selah/g)!.length);
    expect(all).toBe(71);
    expect(steps({ psalm: 57, from: 3, to: 3 }).map((s) => s.kind)).toEqual(['verse', 'selah', 'verse']);
  });
});

describe('choosing', () => {
  it('only offers passages that exist, and links back to them', () => {
    for (const p of every()) expect(passage(linkTo(p).split('/')[2]), nameOf(p)).toEqual(p);
    for (const bad of ['0', '151', '23.1-7', '23.0-2', '23.4-2', 'x', '']) expect(passage(bad), bad).toBeNull();
    expect(passage('117')).toEqual({ psalm: 117, from: 1, to: 2 });
    expect(HEARTS.map((h) => h.name)).toHaveLength(new Set(HEARTS.map((h) => h.name)).size);
  });
  it('goes through every verse once in the month', () => {
    expect(PLAN).toHaveLength(30);
    const verses = PLAN.flat(2).flatMap((p) => Array.from({ length: p.to - p.from + 1 }, (_, i) => p.psalm * 1000 + p.from + i));
    expect(verses).toHaveLength(2461);
    expect(verses).toEqual([...verses].sort((a, b) => a - b));
    expect(label(planFor(new Date(2027, 0, 1, 8)))).toBe('1\u20135');
    expect(planFor(new Date(2027, 0, 31, 20))).toBe(PLAN[29][1]);
    expect(label(planFor(new Date(2027, 0, 24, 20)))).toBe('119:1\u201332');
  });
  it('knows the hour, and keeps one prayer from dusk until four', () => {
    expect([3, 4, 10, 11, 16, 17].map((h) => hourOf(new Date(2027, 0, 5, h)))).toEqual(['Evening', 'Morning', 'Morning', 'Noon', 'Noon', 'Evening']);
    expect(prayerFor(new Date(2027, 0, 6, 2))).toBe(prayerFor(new Date(2027, 0, 5, 22)));
    expect(dayNumber(new Date(2027, 2, 1)) - dayNumber(new Date(2027, 1, 28))).toBe(1);
  });
});

describe('the sky', () => {
  it('moves smoothly through the day', () => {
    for (let h = 0; h < 24; h += 0.05) {
      const a = paintAt(h), b = paintAt((h + 0.05) % 24);
      for (const k of ['top', 'mid', 'low', 'light', 'land'] as const) a[k].forEach((v, i) => { expect(Math.abs(v - b[k][i])).toBeLessThan(0.06); expect(v).toBeGreaterThanOrEqual(0); });
    }
    expect(paintAt(23).moon).toBe(1);
    expect(paintAt(12).stars).toBe(0);
  });
  it('knows the moon', () => {
    // Full moon 24 December 2026, new moon 7 January 2027.
    expect(Math.abs(moonPhase(new Date(Date.UTC(2026, 11, 24, 1))) - 0.5)).toBeLessThan(0.03);
    const n = moonPhase(new Date(Date.UTC(2027, 0, 7, 20)));
    expect(Math.min(n, 1 - n)).toBeLessThan(0.03);
  });
});
