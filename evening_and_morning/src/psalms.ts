/** The psalms and how they are broken into breaths. The words are never changed, only where lines end. */
import text from './psalms.json';

export const PSALMS = text as string[][];

export type Step = { kind: 'verse'; verse: number; lines: string[] } | { kind: 'selah' };
export interface Passage { psalm: number; from: number; to: number }

export const whole = (psalm: number): Passage => ({ psalm, from: 1, to: PSALMS[psalm - 1].length });
export function nameOf({ psalm, from, to }: Passage): string {
  if (from === 1 && to === PSALMS[psalm - 1].length) return `Psalm ${psalm}`;
  return `Psalm ${psalm}:${from}${to > from ? `\u2013${to}` : ''}`;
}

const SHORT = 16, LONG = 74;
/** Break at the pauses the translators marked, then at commas if a line is still long. */
export function breathe(verse: string): string[] {
  const join = (parts: string[], long: number) => parts.reduce<string[]>((out, part) => {
    const last = out[out.length - 1];
    if (last !== undefined && (last.length < SHORT || part.length < SHORT) && last.length + part.length < long) out[out.length - 1] = `${last} ${part}`;
    else out.push(part);
    return out;
  }, []);
  return join(verse.split(/(?<=[:;?!.]\)?) /), LONG).flatMap((line) => {
    if (line.length <= LONG) return [line];
    const parts = line.split(/(?<=,) /);
    const out: string[] = [];
    for (const p of parts) {
      const last = out[out.length - 1];
      if (last !== undefined && (last.length < SHORT || last.length + p.length < LONG * 0.72)) out[out.length - 1] = `${last} ${p}`;
      else out.push(p);
    }
    return out;
  });
}

export function steps({ psalm, from, to }: Passage): Step[] {
  return PSALMS[psalm - 1].slice(from - 1, to).flatMap((verse, i) =>
    verse.split(/(Selah[.:]?)/).flatMap((part): Step[] => {
      const words = part.trim();
      if (!words) return [];
      return /^Selah[.:]?$/.test(words) ? [{ kind: 'selah' }] : [{ kind: 'verse', verse: from + i, lines: breathe(words) }];
    }));
}

/** The old way through all 150 psalms in a month, morning and evening, from the Book of Common Prayer. */
const MONTH = `1-5/6-8 9-11/12-14 15-17/18 19-21/22-23 24-26/27-29 30-31/32-34 35-36/37 38-40/41-43 44-46/47-49 50-52/53-55
56-58/59-61 62-64/65-67 68/69-70 71-72/73-74 75-77/78 79-81/82-85 86-88/89 90-92/93-94 95-97/98-101 102-103/104
105/106 107/108-109 110-113/114-115 116-118/119:1-32 119:33-72/119:73-104 119:105-144/119:145-176 120-125/126-131 132-135/136-138 139-141/142-143 144-146/147-150`;
export const PLAN: [morning: Passage[], evening: Passage[]][] = MONTH.split(/\s+/).map((day) =>
  day.split('/').map((half) => {
    const part = /^(\d+):(\d+)-(\d+)$/.exec(half);
    if (part) return [{ psalm: +part[1], from: +part[2], to: +part[3] }];
    const [a, b = a] = half.split('-').map(Number);
    return Array.from({ length: b - a + 1 }, (_, i) => whole(a + i));
  }) as [Passage[], Passage[]]);
/** The 31st repeats the 30th, as the prayer book does. */
export const planFor = (d: Date) => PLAN[Math.min(d.getDate(), 30) - 1][d.getHours() < 14 ? 0 : 1];
export const label = (half: Passage[]) => {
  const a = half[0], b = half[half.length - 1];
  return a === b ? nameOf(a).replace('Psalm ', '') : `${a.psalm}\u2013${b.psalm}`;
};

const p = (psalm: number, from: number, to: number): Passage => ({ psalm, from, to });
/** `storm` is how heavy the sky begins. It clears as the prayer goes on. */
export const HEARTS: { name: string; storm: number; pick: Passage[] }[] = [
  { name: 'Afraid', storm: 0.75, pick: [p(27, 1, 6), p(56, 3, 13), p(46, 1, 11), p(91, 1, 6), p(34, 1, 8)] },
  { name: 'Thankful', storm: 0, pick: [p(103, 1, 5), p(100, 1, 5), p(116, 1, 9), p(136, 1, 9), p(30, 1, 5)] },
  { name: 'Weary', storm: 0.4, pick: [p(23, 1, 6), p(62, 5, 8), p(61, 1, 4), p(121, 1, 8), p(131, 1, 3)] },
  { name: 'Guilty', storm: 0.6, pick: [p(51, 1, 12), p(32, 1, 7), p(130, 1, 8), p(103, 8, 14)] },
  { name: 'Grieving', storm: 0.9, pick: [p(42, 1, 5), p(13, 1, 6), p(77, 1, 14), p(31, 9, 15), p(147, 1, 5)] },
  { name: 'Joyful', storm: 0, pick: [p(98, 1, 9), p(150, 1, 6), p(47, 1, 8), p(96, 1, 13), p(66, 1, 9)] },
  { name: 'Alone', storm: 0.6, pick: [p(139, 1, 12), p(142, 1, 7), p(25, 14, 21), p(73, 23, 26)] },
  { name: 'Waiting', storm: 0.35, pick: [p(40, 1, 5), p(27, 7, 14), p(37, 3, 7), p(130, 1, 8), p(33, 18, 22)] },
  { name: 'Wronged', storm: 0.8, pick: [p(43, 1, 5), p(10, 12, 18), p(37, 1, 9), p(94, 16, 22), p(140, 1, 8)] },
  { name: 'Awake at night', storm: 0.2, pick: [p(4, 1, 8), p(3, 1, 8), p(63, 1, 8), p(16, 7, 11)] },
  { name: 'Amazed', storm: 0, pick: [p(8, 1, 9), p(19, 1, 6), p(104, 24, 34), p(148, 1, 14), p(65, 8, 13)] },
  { name: 'Lost', storm: 0.55, pick: [p(25, 4, 10), p(119, 169, 176), p(143, 5, 10), p(139, 23, 24)] },
];

export type Hour = 'Morning' | 'Noon' | 'Evening';
export const hourOf = (d: Date): Hour => (d.getHours() < 4 || d.getHours() >= 17 ? 'Evening' : d.getHours() < 11 ? 'Morning' : 'Noon');
const HOURS: Record<Hour, Passage[]> = {
  Morning: [p(5, 1, 3), p(143, 8, 10), p(63, 1, 8), p(90, 12, 17), p(92, 1, 5), p(118, 19, 29), p(57, 7, 11), p(19, 1, 6), p(24, 1, 10)],
  Noon: [p(121, 1, 8), p(84, 1, 12), p(1, 1, 6), p(16, 5, 11), p(46, 1, 11), p(119, 33, 40), p(125, 1, 2), p(67, 1, 7)],
  Evening: [p(4, 1, 8), p(141, 1, 4), p(134, 1, 3), p(8, 1, 9), p(23, 1, 6), p(139, 7, 12), p(91, 1, 6), p(55, 16, 18), p(36, 5, 10)],
};
export const dayNumber = (d: Date) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
export function prayerFor(d: Date): Passage {
  const list = HOURS[hourOf(d)];
  // The small hours still belong to the evening before.
  return list[(dayNumber(d) - (d.getHours() < 4 ? 1 : 0)) % list.length];
}
export const every = (): Passage[] => [...Object.values(HOURS).flat(), ...HEARTS.flatMap((h) => h.pick), ...PLAN.flat(2)];
export const passage = (s: string): Passage | null => {
  const m = /^(\d+)(?:\.(\d+)-(\d+))?$/.exec(s), verses = m && PSALMS[+m[1] - 1]?.length;
  if (!m || !verses) return null;
  if (!m[2]) return whole(+m[1]);
  const from = +m[2], to = +m[3];
  return from >= 1 && to >= from && to <= verses ? { psalm: +m[1], from, to } : null;
};
export const linkTo = ({ psalm, from, to }: Passage) => `#/pray/${psalm}.${from}-${to}`;
