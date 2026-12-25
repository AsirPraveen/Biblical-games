/** The whole story as plain steps. Lines from the Bible are only ever shown through `verse`; everything else is ours. */
export type Deed = 'short' | 'damp' | 'spill' | 'cloak' | 'purse' | 'gate';
export type State = { silver: number; sack: number; sold: { who: string; level: number }[]; deeds: Deed[]; helped: boolean; judged: Partial<Record<Deed | 'lamb', number>>; again: number; kind: boolean[] };
export const fresh = (): State => ({ silver: 4, sack: 3.45, sold: [], deeds: [], helped: false, judged: {}, again: 0, kind: [] });
export type Choice = { say: string; do: (s: State) => void; then?: string };
export type Step = { id: string; art: string; /** where the sun stands: 0 morning, 1 sunset, 2 lamp, 3 dawn */ sun: number; say: (s: State) => string; verse?: string | string[]; /** the first and last words shown */ part?: [string, string]; pour?: 'sell' | 'judge' | 'give'; who?: string; deed?: Deed | 'lamb'; choices?: Choice[]; next?: string; skip?: (s: State) => boolean; beggar?: boolean; turn?: Deed };
export const JUST = 0.94, HEAP = 1.16; const add = (s: State, d: Deed) => { if (!s.deeds.includes(d)) s.deeds.push(d); };
export const NEED = 10; export const pay = (s: State, n: number) => { s.silver += n; };
/** Selling: the grain leaves the sack, the silver comes in, and the level is remembered. */
export const sell = (s: State, who: string, level: number) => { s.sold.push({ who, level }); s.sack = Math.max(0, s.sack - level); pay(s, 1); if (level < JUST && s.sack > 0.03) add(s, 'short'); };
/** At sunset the baker buys what is left, and the man at the gate is either helped or not. */
export const LEFT = 0.25; export const sunset = (s: State) => { pay(s, Math.min(4, Math.floor(s.sack / LEFT))); s.sack = 0; }; export const night = (s: State) => { if (!s.helped) add(s, 'gate'); };
/** Bread for the man at the gate costs a little of the grain. */
export const help = (s: State) => { if (!s.helped) { s.helped = true; s.sack = Math.max(0, s.sack - 0.2); } };
export const least = (s: State) => s.sold.reduce((a, b) => (b.level < a.level ? b : a), { who: '', level: 9 });
export const sentence = (l: number) => (l < 0.06 ? 'Let him go.' : l < 0.45 ? 'Let him give back a little.' : l < JUST ? 'Let him give back most of it.' : l < HEAP ? 'Let him give back all he took.' : 'Let him give it back fourfold.');
export const CASES: { deed: Deed; art: string; say: string; was: string; now: (s: State) => string }[] = [
  { deed: 'short', art: 'oil', was: 'widow', say: 'A seller of oil filled a blind man’s jar, and stopped before the line. The blind man thanked him, and went home.', now: (s) => `The measure you filled for ${least(s).who}. You stopped before the line, and were thanked.` },
  { deed: 'damp', art: 'ass', was: 'damp', say: 'A man sold an ass to a stranger. “Is it sound?” he was asked. He knew about the foot. “It is sound,” he said.', now: () => 'The damp grain. You were asked. “It is dry,” you said.' },
  { deed: 'spill', art: 'boy', was: 'spill', say: 'A carrier’s boy let a load fall. It was a small loss to the carrier. He took it out of the boy’s wages.', now: () => 'The boy, and the broken jar. You took it out of his wages.' },
  { deed: 'cloak', art: 'mill', was: 'cloak', say: 'A woman could not pay what she owed him. So he took the stone she grinds her bread with.', now: () => 'The cloak. It was cold that night, and he had nothing else to sleep in.' },
  { deed: 'purse', art: 'sheep', was: 'purse', say: 'A man found his neighbour’s sheep on the road. He saw whose it was. He put it in with his own, and told no one.', now: () => 'The purse. You had seen whose it was, and you told no one.' },
  { deed: 'gate', art: 'passed', was: 'gate', say: 'An ass lay fallen under its load. A man stepped round it and went home. “I did nothing,” he says.', now: () => 'The man who lay at your gate all that day. You stepped round him, and went in.' },
];
const L = '“', R = '”';
export const DAY: Step[] = [
  { id: 'open', art: 'sell', sun: 0, say: () => 'You keep a grain stall by the gate. The grain is not yours, and neither is the silver. By sunset your master wants ten pieces. You have four. Whatever is left in the sack, the baker will buy.', beggar: true },
  { id: 'builder', art: 'sell', sun: 0.1, pour: 'sell', who: 'the builder', say: () => 'A builder wants a measure of wheat. He holds out a piece of silver.', beggar: true },
  { id: 'damp', art: 'damp', sun: 0.25, say: () => `A traveller puts his hand on the sack. ${L}Is it dry, all the way down?${R} It was wet at the bottom last week.`, choices: [{ say: `${L}It is dry.${R}`, do: (s) => { add(s, 'damp'); pay(s, 2); }, then: 'He buys twice what he meant to, and loads his ass.' }, { say: `${L}The bottom is damp.${R}`, do: (s) => pay(s, 1), then: 'He thanks you. He buys a little, from the top.' }] },
  { id: 'widow', art: 'widow', sun: 0.4, pour: 'sell', who: 'the widow', say: () => 'A widow opens her hand. There is one piece of silver in it. The sack is going down fast.', beggar: true },
  { id: 'spill', art: 'spill', sun: 0.5, say: () => 'Your boy stumbles. A jar breaks, and the grain runs out over the stones.', choices: [{ say: 'Take it from his wages', do: (s) => { add(s, 'spill'); pay(s, 1); s.sack -= 0.4; }, then: 'He nods. He goes to fetch the broom.' }, { say: 'Kneel and gather it with him', do: (s) => { s.sack -= 0.15; }, then: 'It takes a long time. Two buyers go to the other stall.' }] },
  { id: 'cloak', art: 'cloak', sun: 0.65, say: () => 'A man who owes you a piece of silver is on his knees. He asks for more time. He has a good cloak, and nothing else.', choices: [{ say: 'Take the cloak', do: (s) => { add(s, 'cloak'); pay(s, 1); }, then: 'It is sold before he has reached the corner.' }, { say: 'Give him time', do: () => undefined, then: 'He goes quickly, before you can change your mind.' }] },
  { id: 'purse', art: 'purse', sun: 0.8, say: () => 'A stranger hurries by. A purse falls from his belt. He has not heard it.', choices: [{ say: 'Pick it up, and say nothing', do: (s) => { add(s, 'purse'); pay(s, 2); }, then: 'Two pieces. It goes in with the rest.' }, { say: 'Call after him', do: () => undefined, then: 'He runs back, takes it, and is gone again. He forgets to thank you.' }] },
  { id: 'girl', art: 'sell', sun: 0.94, pour: 'sell', who: 'the girl’s father', say: () => 'The sun is on the wall. One more buyer: he has a girl at home who has not eaten. There is not much left in the sack, and the baker is waiting.', beggar: true },
  { id: 'count', art: 'gate', sun: 1, say: (s) => `Your master counts it. ${s.silver >= NEED ? `${L}${s.silver} pieces. Good,${R} he says, and does not ask how.` : `${L}${s.silver} pieces. I asked for ten,${R} he says, and goes out.`} ${s.helped ? 'You shut the stall. The man at the gate lifts his hand to you.' : 'You shut the stall, step round the man at the gate, and go in.'}`, beggar: true },
];
export const NIGHT: Step[] = [
  { id: 'called', art: 'nathan', sun: 2, say: () => `The elders send for you. ${L}Our judge is sick, and there are cases waiting. You know the market. Sit in the gate tonight, and judge for us.${R}` },
  ...CASES.map((c): Step => ({ id: 'case-' + c.deed, art: c.art, sun: 2, pour: 'judge', deed: c.deed, say: () => c.say, skip: (s) => !chosen(s).includes(c.deed) })),
  { id: 'old', art: 'nathan', sun: 2, say: () => 'It is late. One more comes in, an old man with a staff. He has a case also.' },
  { id: 'two', art: 'lamb', sun: 2, say: () => '', verse: ['2 Samuel 12:1', '2 Samuel 12:2'], part: ['There were two men', 'flocks and herds:'] },
  { id: 'ewe', art: 'lamb', sun: 2, say: () => '', verse: '2 Samuel 12:3' },
  { id: 'took', art: 'lamb', sun: 2, say: () => '', verse: '2 Samuel 12:4' },
  { id: 'pay', art: 'lamb', sun: 2, say: () => 'The old man leans on his staff. “How much shall that man pay?”', pour: 'judge', deed: 'lamb' },
];
/** Which cases are heard: every one that is yours, and others beside, so that there are always three at least. */
export const chosen = (s: State): Deed[] => { const own = s.deeds.slice(), rest = CASES.map((c) => c.deed).filter((d) => !own.includes(d)); return CASES.map((c) => c.deed).filter((d) => own.includes(d) || rest.slice(0, Math.max(0, 3 - own.length)).includes(d)); };
export const MAN: Step[] = [
  { id: 'man', art: 'nathan', sun: 2, say: () => '', verse: '2 Samuel 12:7', part: ['And Nathan', 'Thou art the man.'], skip: (s) => !s.deeds.length },
  ...CASES.map((c): Step => ({ id: 'turn-' + c.deed, art: c.was, sun: 2, turn: c.deed, say: c.now, skip: (s) => !s.deeds.includes(c.deed) })),
  { id: 'secret', art: 'nathan', sun: 2, say: () => 'The old man looks at you a long time. He names nothing you did today. There were other days.', verse: 'Psalms 19:12', skip: (s) => !!s.deeds.length },
  { id: 'mete', art: 'nathan', sun: 2, say: () => '', verse: 'Matthew 7:2' },
  { id: 'debt', art: 'loosed', sun: 2, say: (s) => (s.deeds.length ? 'And these are only one day’s.' : 'And that was one good day, out of all of them.'), verse: 'Matthew 18:24', choices: [{ say: 'I cannot pay it', do: () => undefined }] },
  { id: 'loosed', art: 'loosed', sun: 3, say: () => '', verse: 'Matthew 18:27' },
  { id: 'away', art: 'loosed', sun: 3, say: () => '', verse: '2 Samuel 12:13' },
];
export const MORNING: Step[] = [
  { id: 'm-open', art: 'sell', sun: 0, say: (s) => (s.again ? 'Another morning. The sack is full again.' : 'It is morning. The sack is full, and today nobody has named a sum.'), beggar: true },
  { id: 'm-widow', art: 'widow', sun: 0.05, pour: 'give', who: 'the widow', say: () => 'The widow is back. She opens her hand.', beggar: true },
  { id: 'm-cloak', art: 'cloak', sun: 0.15, say: (s) => (s.deeds.includes('cloak') ? 'The man whose cloak you took is waiting. He still owes you the silver.' : 'The man who owes you silver is waiting. He has brought only half.'), choices: [{ say: 'Ask for all of it', do: (s) => { s.kind.push(false); }, then: 'He looks at the ground.' }, { say: 'Loose him, and forgive the debt', do: (s) => { s.kind.push(true); }, then: 'He stands there. He does not know what to do with his hands.' }] },
  { id: 'm-gate', art: 'gate', sun: 0.2, pour: 'give', who: 'the man at the gate', say: () => 'And there is the man at the gate.' },
  { id: 'm-shouldest', art: 'loosed', sun: 0.4, say: () => '', verse: 'Matthew 18:33', skip: (s) => s.kind.every(Boolean), choices: [{ say: 'Another morning', do: (s) => { s.again++; s.kind = []; } }] },
  { id: 'm-give', art: 'widow', sun: 0.3, say: () => '', verse: 'Luke 6:38', skip: (s) => !s.kind.every(Boolean) },
];
export const ALL = [...DAY, ...NIGHT, ...MAN, ...MORNING];
export const at = (id: string) => ALL.findIndex((s) => s.id === id); export const step = (i: number) => ALL[i];
/** The step after this one, passing over those that do not belong to this player's day. */
export const after = (i: number, s: State): number => { if (ALL[i].id === 'm-shouldest') return at('m-open'); let j = i + 1; while (j < ALL.length && ALL[j].skip?.(s)) j++; return j; };
