/** What happens along the way. Verses are King James; everything without a reference is ours. */
import { type State, DAYS, HEART, NEHEMIAH, REST, setJob } from './rules';

export interface Verse { ref: string; text: string }
export interface Choice { label: string; note: string; effect: (s: State) => void; after: string }
export interface Scene { id: string; day: number; title: string; verses: Verse[]; say?: string; choices?: Choice[]; /** What Nehemiah did. */ then?: Verse }
const v = (ref: string, text: string): Verse => ({ ref: `Nehemiah ${ref}`, text });
const heart = (s: State, n: number) => { s.heart = Math.max(0, Math.min(HEART, s.heart + n)); };
const tire = (s: State, n: number) => s.workers.forEach((w, i) => { if (i !== NEHEMIAH) { w.strength = Math.max(0, Math.min(REST, w.strength + n)); w.asleep = w.strength === 0; } });

export const OPENING: { verse?: Verse; say?: string; view: 'far' | 'night' | 'city' | 'day' }[] = [
  { view: 'far', verse: v('1:3', 'the wall of Jerusalem also is broken down, and the gates thereof are burned with fire.') },
  { view: 'far', say: 'Nehemiah carries the king\u2019s wine in Persia, a thousand miles away. He weeps, he prays for months, and then he asks the king to let him go and build.' },
  { view: 'night', verse: v('2:13', 'And I went out by night by the gate of the valley, even before the dragon well, and to the dung port, and viewed the walls of Jerusalem, which were broken down, and the gates thereof were consumed with fire.') },
  { view: 'city', verse: v('2:17', 'come, and let us build up the wall of Jerusalem, that we be no more a reproach.') },
  { view: 'day', verse: v('2:18', 'And they said, Let us rise up and build. So they strengthened their hands for this good work.') },
];

export const SCENES: Scene[] = [
  {
    id: 'mocked', day: 6, title: 'Laughter from the road',
    verses: [v('4:1', 'But it came to pass, that when Sanballat heard that we builded the wall, he was wroth, and took great indignation, and mocked the Jews.'), v('4:3', 'Even that which they build, if a fox go up, he shall even break down their stone wall.')],
    say: 'Everyone on the wall has heard it. They look at you.',
    choices: [
      { label: 'Pray, and keep building', note: 'Heart +2', effect: (s) => heart(s, 2), after: 'You say it to God instead of to them, and pick up a stone.' },
      { label: 'Go out and answer them', note: 'Heart +1, everyone loses strength', effect: (s) => { heart(s, 1); tire(s, -2); }, after: 'It feels good for an hour. Half the day is gone, and nobody was persuaded.' },
    ],
    then: v('4:6', 'So built we the wall; and all the wall was joined together unto the half thereof: for the people had a mind to work.'),
  },
  {
    id: 'watch', day: 11, title: 'They mean to come',
    verses: [v('4:8', 'And conspired all of them together to come and to fight against Jerusalem, and to hinder it.'), v('4:9', 'Nevertheless we made our prayer unto our God, and set a watch against them day and night, because of them.')],
    say: 'From now on, riders may come to break down unfinished places. You will see them two days before they arrive. Send someone to keep watch there. A watch also covers the places on either side.',
  },
  {
    id: 'rubbish', day: 18, title: 'Too much rubbish',
    verses: [v('4:10', 'And Judah said, The strength of the bearers of burdens is decayed, and there is much rubbish; so that we are not able to build the wall.')],
    say: 'They are not lazy. They are worn out.',
    choices: [
      { label: 'Send everyone home for a day', note: 'Everyone rested, one day passes', effect: (s) => { tire(s, REST); s.day++; }, after: 'The wall is quiet. Bread is baked. In the morning they come back walking faster than they left.' },
      { label: 'Keep going', note: 'No time lost, heart \u22122', effect: (s) => heart(s, -2), after: 'Nobody argues. Nobody sings either.' },
    ],
    then: v('4:14', 'Be not ye afraid of them: remember the LORD, which is great and terrible, and fight for your brethren, your sons, and your daughters, your wives, and your houses.'),
  },
  {
    id: 'spears', day: 24, title: 'One hand for the work',
    verses: [v('4:17', 'every one with one of his hands wrought in the work, and with the other hand held a weapon.'), v('4:20', 'In what place therefore ye hear the sound of the trumpet, resort ye thither unto us: our God shall fight for us.')],
    say: 'Two new things you can do. \u201cSpears\u201d lets builders guard the place where they work, though they build more slowly. And when riders reach a place nobody is guarding, you can sound the trumpet and the nearest families will run to it.',
  },
  {
    id: 'debt', day: 30, title: 'A cry from inside the wall',
    verses: [v('5:3', 'We have mortgaged our lands, vineyards, and houses, that we might buy corn, because of the dearth.'), v('5:5', 'Yet now our flesh is as the flesh of our brethren, our children as their children')],
    say: 'Rich families have been lending to poor ones at interest, and taking their fields and their children when they can\u2019t pay.',
    choices: [
      { label: 'Make them give it all back', note: 'Heart +3, the lenders withhold 12 stone and 6 timber', effect: (s) => { heart(s, 3); s.stone = Math.max(0, s.stone - 12); s.timber = Math.max(0, s.timber - 6); }, after: 'It costs you friends among the nobles. That evening, people go home to their own houses.' },
      { label: 'Finish the wall first', note: 'Heart \u22122, two families leave for 4 days', effect: (s) => { heart(s, -2); for (const i of [4, 7]) s.workers[i].away = 4; }, after: 'Shallum\u2019s family and the Tekoites put down their tools and go to work off what they owe.' },
    ],
    then: v('5:11', 'Restore, I pray you, to them, even this day, their lands, their vineyards, their oliveyards, and their houses'),
  },
  {
    id: 'ono', day: 36, title: 'An invitation',
    verses: [v('6:2', 'Come, let us meet together in some one of the villages in the plain of Ono. But they thought to do me mischief.')],
    say: 'Sanballat is polite now. It is a day\u2019s ride away.',
    choices: [
      { label: 'Stay on the wall', note: 'Heart +1', effect: (s) => heart(s, 1), after: 'They ask four more times. You send the same answer four more times.' },
      { label: 'Go and hear them out', note: 'You are away for 4 days, heart \u22121', effect: (s) => { heart(s, -1); s.workers[NEHEMIAH].away = 4; }, after: 'Halfway there, a friend stops your mule and turns you round. It was a trap.' },
    ],
    then: v('6:3', 'I am doing a great work, so that I cannot come down: why should the work cease, whilst I leave it, and come down to you?'),
  },
  {
    id: 'letter', day: 42, title: 'An open letter',
    verses: [v('6:6', 'It is reported among the heathen, and Gashmu saith it, that thou and the Jews think to rebel')],
    say: 'The letter was left unsealed so that everyone who carried it could read it. People are whispering.',
    choices: [
      { label: 'Say it is false, and pray for strength', note: 'Heart +2, everyone gains strength', effect: (s) => { heart(s, 2); tire(s, 2); }, after: 'You read it aloud yourself, on the wall, and then you ask God for strong hands.' },
      { label: 'Say nothing and hope it passes', note: 'Heart \u22122', effect: (s) => heart(s, -2), after: 'By night there are three versions of the story, each worse than the one before.' },
    ],
    then: v('6:9', 'Now therefore, O God, strengthen my hands.'),
  },
  {
    id: 'hide', day: 47, title: 'Come and hide',
    verses: [v('6:10', 'Let us meet together in the house of God, within the temple, and let us shut the doors of the temple: for they will come to slay thee')],
    say: 'Shemaiah says this as a prophet. But the message is only fear, and he will not quite look at you.',
    choices: [
      { label: 'Refuse to hide', note: 'Heart +2', effect: (s) => heart(s, 2), after: 'You walk back out along the wall, where everybody can see you.' },
      { label: 'Hide until morning', note: 'Heart \u22123', effect: (s) => heart(s, -3), after: 'Nothing happens in the night. In the morning, everybody knows where you were.' },
    ],
    then: v('6:11', 'Should such a man as I flee? and who is there, that, being as I am, would go into the temple to save his life? I will not go in.'),
  },
];
/** The next thing to tell, if its day has come. */
export const due = (s: State): Scene | null => (s.finished ? null : SCENES.find((x) => s.day >= x.day && !s.told.includes(x.id)) ?? null);
export function tell(s: State, scene: Scene, choice?: number) {
  s.told.push(scene.id);
  if (choice !== undefined) scene.choices?.[choice].effect(s);
  if (scene.id === 'watch') s.nextRaid = Math.min(s.nextRaid, s.day + 1);
  if (scene.id === 'rubbish' && choice === 0) s.workers.forEach((w, i) => { if (i !== NEHEMIAH && w.job.kind === 'rest') setJob(s, i, w.job); });
}

export const ENDING: { verse?: Verse; say?: string; view: 'high' | 'gate' | 'walk' | 'night' }[] = [
  { view: 'high', verse: v('6:16', 'when all our enemies heard thereof, and all the heathen that were about us saw these things, they were much cast down in their own eyes: for they perceived that this work was wrought of our God.') },
  { view: 'gate', verse: v('8:1', 'And all the people gathered themselves together as one man into the street that was before the water gate') },
  { view: 'gate', verse: v('8:10', 'neither be ye sorry; for the joy of the LORD is your strength.') },
  { view: 'walk', say: 'Then two choirs climb up onto the wall. One goes to the right and one to the left, walking on the stones they laid, until they meet at the house of God.' },
  { view: 'night', verse: v('12:43', 'for God had made them rejoice with great joy: the wives also and the children rejoiced: so that the joy of Jerusalem was heard even afar off.') },
];
export function verdict(s: State): string {
  if (s.finished < DAYS) return `You finished in ${s.finished} days. Nehemiah\u2019s wall took fifty-two.`;
  if (s.finished === DAYS) return 'You finished in fifty-two days, the same as Nehemiah.';
  return `You finished in ${s.finished} days. Nehemiah\u2019s wall took fifty-two. The stones stand just as firmly.`;
}
export const ABOUT = [
  'Fifty-Two Days follows Nehemiah 1 to 12. The verses are from the King James Bible, word for word.',
  'The places and the families who built there come from Nehemiah 3. The book names many more families than this, and we chose eight. Where the wall stood, how the city looked, the numbers and the lines without a reference are our own.',
  'In the book, enemies plan attacks but never get to break the wall. In this game they sometimes do, so that keeping watch matters.',
  'Nothing leaves your device. There are no ads, accounts or trackers, and it works without the internet.',
];
