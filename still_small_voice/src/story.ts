import V from './verses.json'; import type { Scene } from './scenes';
const verses = V as Record<string, string>;
/** The words of a verse, whole, or from one phrase to another. Nothing is changed in between. */
export const say = (ref: string, from = '', to = '') => { const t = verses[ref]; if (!t) throw new Error(ref); const a = from ? t.indexOf(from) : 0, e = to ? t.indexOf(to, a) : t.length - to.length; if (a < 0 || e < 0) throw new Error(`${ref}: ${from} … ${to}`); return t.slice(a, e + to.length); };
export type Storm = 'wind' | 'quake' | 'fire';
export type Beat = { id: string; /** rest: leave it alone. touch: the one thing asked. way: forty days. storm: leave it alone while it shouts. voice: only just there. crowd: seven thousand. */ kind: 'rest' | 'touch' | 'way' | 'storm' | 'voice' | 'crowd'; scene: Scene; text?: string; ref?: string; note?: string; ask?: string; storm?: Storm; hold?: number };
const v = (n: string, from = '', to = '') => ({ text: say(`1 Kings 19:${n}`, from, to), ref: `1 Kings 19:${n}` });
export const BEATS: Beat[] = [
  { id: 'flee', kind: 'rest', scene: 'flee', note: 'He has called down fire and rain. Now a queen has sworn to kill him.', ...v('3', '', 'went for his life,') },
  { id: 'enough', kind: 'rest', scene: 'broom', ...v('4', 'and he requested', '') },
  { id: 'sleep', kind: 'rest', scene: 'sleep', ...v('5', '', 'under a juniper tree,'), hold: 3 },
  { id: 'eat', kind: 'touch', scene: 'bread', ...v('5', 'behold, then an angel', ''), ask: 'Take and eat' },
  { id: 'again', kind: 'rest', scene: 'sleep', ...v('6', 'And he did eat', ''), hold: 2 },
  { id: 'eat2', kind: 'touch', scene: 'bread', ...v('7', 'Arise and eat;', ''), ask: 'Take and eat' },
  { id: 'way', kind: 'way', scene: 'way', ...v('8', 'and went in the strength', '') },
  { id: 'cave', kind: 'rest', scene: 'cave', ...v('9', '', 'and lodged there;') },
  { id: 'ask', kind: 'rest', scene: 'ask', ...v('9', 'What doest thou', '') },
  { id: 'only', kind: 'rest', scene: 'ask', ...v('10', 'I, even I only,', '') },
  { id: 'forth', kind: 'rest', scene: 'forth', ...v('11', 'Go forth,', 'the LORD passed by,') },
  { id: 'wind', kind: 'storm', scene: 'wind', storm: 'wind', ...v('11', 'and a great and strong wind', 'before the LORD;') },
  { id: 'nowind', kind: 'rest', scene: 'bare', ...v('11', 'but the LORD was not in the wind', 'in the wind:') },
  { id: 'quake', kind: 'storm', scene: 'quake', storm: 'quake', ...v('11', 'and after the wind an earthquake', 'an earthquake;') },
  { id: 'noquake', kind: 'rest', scene: 'bare', ...v('11', 'but the LORD was not in the earthquake', '') },
  { id: 'fire', kind: 'storm', scene: 'fire', storm: 'fire', ...v('12', '', 'a fire;') },
  { id: 'nofire', kind: 'rest', scene: 'bare', ...v('12', 'but the LORD was not in the fire', 'in the fire:') },
  { id: 'voice', kind: 'voice', scene: 'hush', ...v('12', 'and after the fire', '') },
  { id: 'mantle', kind: 'rest', scene: 'mantle', ...v('13', '', 'entering in of the cave.') },
  { id: 'ask2', kind: 'voice', scene: 'hush', ...v('13', 'What doest thou', '') },
  { id: 'only2', kind: 'rest', scene: 'alone', ...v('14', 'I, even I only,', 'am left;') },
  { id: 'go', kind: 'rest', scene: 'path', ...v('15', 'Go, return on thy way', 'thy way') },
  { id: 'crowd', kind: 'crowd', scene: 'hush', ...v('18', '', 'in Israel,') },
  { id: 'field', kind: 'rest', scene: 'field', ...v('19', 'Elijah passed by him', ''), hold: 2 },
];
/** What the storms shout. All of it ours, and none of it true. */
export const SHOUT: Record<Storm, string[]> = {
  wind: ['Hold on!', 'Do something', 'Tap to take shelter', 'Hold on tighter', 'Don’t just stand there', 'Tap here', 'Quick!', 'Run?', 'Act now'],
  quake: ['Everything is falling', 'Fix it', 'Fix it now', 'You should have been ready', 'Hold it together', 'Tap to hold it up', 'Is this your fault?', 'Fix everything'],
  fire: ['Hurry', '9 seconds left', 'You are behind', '3 new alarms', '27 new alarms', 'Everyone else has answered', 'Last chance', 'Answer now', '99+'],
};
export const SIT = [['Psalms 46:10', '', 'I am God:'], ['Isaiah 30:15', 'in quietness', 'your strength:'], ['Exodus 14:14', '', ''], ['Lamentations 3:26', '', ''], ['Psalms 62:5', '', ''], ['Psalms 37:7', '', 'patiently for him:'], ['Psalms 131:2', '', ''], ['Habakkuk 2:20', '', ''], ['Zephaniah 3:17', 'he will rest in his love', 'with singing.']].map(([ref, a, b]) => ({ ref, text: say(ref, a, b) }));
/** How long a page stays once the ink has come home, in seconds. */
export const reading = (b: { text?: string; note?: string; hold?: number }, pace = 1) => (2.4 + 0.34 * `${b.text ?? ''} ${b.note ?? ''}`.trim().split(/\s+/).length + (b.hold ?? 0)) * pace;
