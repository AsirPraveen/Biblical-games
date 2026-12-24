import { describe, expect, it } from 'vitest';
import { calendar, parse } from '../src/store.svelte';

describe('what is saved', () => {
  it('comes back whole', () => {
    const d = parse(null);
    d.kept.push({ at: 5, ref: 'Psalm 4', link: '#/pray/4.1-8', words: 'Thank you <b>' });
    d.read.push(4); d.size = 1.2; d.sky = 'dusk'; d.sound = false;
    expect(parse(JSON.stringify(d))).toEqual(d);
  });
  it('survives damage', () => {
    for (const bad of ['', '{', 'null', '7', '[]', '{"kept":5,"read":"x","sky":"mars","size":9,"times":["1"]}']) expect(parse(bad)).toEqual(parse(null));
    expect(parse('{"kept":[{"words":"a","at":1,"ref":"x","link":"javascript:alert(1)"}],"read":[1,1,900,"2"]}')).toMatchObject({ kept: [], read: [1] });
  });
});
it('writes a calendar other apps can read', () => {
  const c = calendar(['07:05', '12:30', '21:00'], new Date(2027, 0, 3));
  expect(c.match(/BEGIN:VEVENT/g)).toHaveLength(3);
  expect(c).toContain('DTSTART:20270103T070500\r\n');
  expect(c.match(/RRULE:FREQ=DAILY/g)).toHaveLength(3);
  expect(c.split('\r\n').every((l) => l.length <= 75)).toBe(true);
});
