import V from './verses.json'; import type { Kind } from './folk';
const verses = V as Record<string, string>;
/** The words of a verse, whole, or from one phrase to another. Nothing is changed in between. */
export const say = (ref: string, from = '', to = '') => { const t = verses[ref]; if (!t) throw new Error(ref); const a = from ? t.indexOf(from) : 0, e = to ? t.indexOf(to, a) : t.length - to.length; if (a < 0 || e < 0) throw new Error(`${ref}: ${from} … ${to}`); return { ref, text: t.slice(a, e + to.length) }; };
export type Line = { ref?: string; text: string };
export type Day = { open: Line[]; /** who waits by the road, and how many handfuls each needs */ who: [Kind, number][]; after: Line[]; forgotten?: boolean; ruth?: boolean; mid?: Line[] };
export const DAYS: Day[] = [
  { open: [say('Ruth 1:22', 'and they came', '')], who: [['widow', 130], ['child', 60], ['child', 60]], after: [say('Leviticus 19:9', '', 'the corners of thy field,')] },
  { open: [{ text: 'The road is busier this morning.' }], who: [['widow', 130], ['child', 60], ['child', 60], ['old', 120], ['stranger', 170]], after: [say('Leviticus 19:10', 'thou shalt leave them', '')] },
  { open: [{ text: 'Today the sheaves are carted home.' }], who: [['stranger', 170], ['widow', 130], ['child', 60], ['old', 120]], forgotten: true, after: [say('Deuteronomy 24:19', '', 'and for the widow:')] },
  { open: [say('Ruth 2:3', '', 'after the reapers:')], who: [['ruth', 900], ['old', 120], ['child', 60]], ruth: true, mid: [say('Ruth 2:15', 'Boaz commanded', ''), say('Ruth 2:16', '', 'may glean them,')], after: [] },
  { open: [say('Ruth 2:23', '', 'of wheat harvest;')], who: [['ruth', 260], ['widow', 130], ['child', 60], ['child', 60], ['old', 120], ['stranger', 170], ['mother', 120], ['stranger', 170], ['child', 60], ['widow', 130]], after: [] },
];
export const RUTH_FULL = say('Ruth 2:17'), RUTH_PART = say('Ruth 2:17', '', 'until even,'), NAOMI = say('Ruth 2:19', '', 'take knowledge of thee.');
export const END: Line[] = [{ ref: 'Ruth 4:21–22', text: `${say('Ruth 4:21', 'and Boaz', '').text} ${say('Ruth 4:22').text}` }, say('Luke 2:8')];
const WHO: Record<Kind, string> = { reaper: '', widow: 'the widow', child: 'the child', stranger: 'the stranger', old: 'the old man', ruth: 'Ruth', mother: 'the mother' };
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** How the evening went for the ones by the road, in one or two sentences. */
export function told(l: { kind: Kind; bag: number; need: number }[]): string { const o = l.filter((s) => s.kind !== 'ruth'), full = o.filter((s) => s.bag >= s.need * 0.93), some = o.filter((s) => s.bag < s.need * 0.93 && s.bag >= s.need * 0.2), none = o.filter((s) => s.bag < s.need * 0.2); const cap = (s: string) => s[0].toUpperCase() + s.slice(1), n = (a: typeof o) => (a.length === 1 ? WHO[a[0].kind] : `${NUM[a.length] ?? a.length} of them`); if (full.length === o.length) return 'Everyone by the road went home with enough.'; if (none.length === o.length) return 'Everyone by the road went home with nothing.'; if (some.length === o.length) return 'Everyone by the road went home with a little.'; const p: string[] = []; if (full.length) p.push(`${cap(n(full))} went home with enough.`); if (some.length) p.push(`${cap(n(some))} went home with a little.`); if (none.length) p.push(`${cap(n(none))} went home with nothing.`); return p.join(' '); }
export const sheaves = (n: number) => (n === 1 ? '1 sheaf' : `${n} sheaves`);
