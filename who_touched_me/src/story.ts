import V from './verses.json'; const verses = V as Record<string, string>;
/** The words of a verse, whole, or from one phrase to another. Nothing is changed in between. */
export const say = (ref: string, from = '', to = '') => { const t = verses[ref]; if (!t) throw new Error(ref); const a = from ? t.indexOf(from) : 0, e = to ? t.indexOf(to, a) : t.length - to.length; if (a < 0 || e < 0) throw new Error(`${ref}: ${from} … ${to}`); return { ref, text: t.slice(a, e + to.length) }; };
export type Line = { ref?: string; text: string }; const own = (text: string): Line => ({ text });
/** Twelve years of one street. `at` is what happens there; `folk` is how many are about; `room` how far they keep from her. */
export type Year = { line: Line; folk: number; room: number; at?: 'born' | 'steps' | 'ball' | 'beside' | 'taught' | 'shut' | 'physician'; cure?: string };
export const YEARS: Year[] = [
  { line: say('Mark 5:25'), folk: 5, room: 0.5, at: 'born' },
  { line: own('To touch you is to be unclean until the evening. Keep from touching anyone.'), folk: 6, room: 0.55 },
  { line: own('The third year.'), folk: 5, room: 0.65, at: 'physician', cure: 'Persian onions, boiled in wine.' },
  { line: own('The child from the ruler’s house can walk.'), folk: 5, room: 0.75, at: 'steps' },
  { line: say('Mark 5:26', 'had suffered', 'physicians,'), folk: 6, room: 0.85, at: 'physician', cure: 'Sit where two ways meet with a cup of wine, and let someone frighten you from behind.' },
  { line: own('A ball. She does not know yet.'), folk: 3, room: 0.95, at: 'ball' },
  { line: own('The seventh year.'), folk: 7, room: 1.05, at: 'physician', cure: 'Cumin, saffron and fenugreek, in wine.' },
  { line: own('She keeps you company, as far as the corner.'), folk: 4, room: 1.15, at: 'beside' },
  { line: say('Mark 5:26', 'had spent', 'she had,'), folk: 6, room: 1.25, at: 'physician', cure: 'The ash of an ostrich’s egg, in a linen rag.' },
  { line: own('Somebody has taught her.'), folk: 4, room: 1.4, at: 'taught' },
  { line: say('Mark 5:26', 'was nothing', 'grew worse,'), folk: 2, room: 1.6 },
  { line: own('The twelfth year. The ruler’s door is shut.'), folk: 0, room: 1.7, at: 'shut' },
];
export const COINS = 12, FEE = 3, LONG = 11;
export const HEAR: Line[] = [say('Mark 5:22', 'there cometh', 'at his feet,'), say('Mark 5:23', 'My little daughter', 'point of death:'), say('Mark 5:24', 'Jesus went')];
export const PRESS = say('Mark 5:28'), HEM = say('Numbers 15:38', 'put upon'), WHOLE = say('Mark 5:29');
export const ASKED = say('Mark 5:30', 'Who touched'), THRONG = say('Mark 5:31', 'Thou seest'), LOOKED = say('Mark 5:32'), CAME = say('Mark 5:33');
export const DAUGHTER = say('Mark 5:34', 'Daughter,', 'made thee whole;'), PEACE = say('Mark 5:34', 'go in peace');
export const NEWS = say('Mark 5:35', 'Thy daughter'), FEAR = say('Mark 5:36', 'Be not afraid'), AROSE = say('Mark 5:42', '', 'twelve years.');
const N = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], num = (n: number) => N[n] ?? String(n);
/** All the truth: made of what this player really did. */
export function truth(touched: number, pressed: number): string[] { return ['Twelve years.', 'Four physicians. Twelve coins.', touched === 0 ? 'In all that time I touched nobody.' : touched === 1 ? 'In all that time I touched one person, and was sorry.' : `In all that time I touched ${num(touched)} people, and was sorry each time.`, pressed < 2 ? 'And today, in the crowd, whoever stood in my way.' : `And today, in the crowd, ${num(pressed)}.`, 'And the border of your garment.']; }
