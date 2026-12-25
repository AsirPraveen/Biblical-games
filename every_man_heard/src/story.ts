/** Things the builders call for. */
export const GOODS = ['brick', 'slime', 'water', 'rope', 'timber', 'straw', 'bread', 'basket', 'ladder', 'fire'] as const; export type Good = (typeof GOODS)[number];
/** How they ask. */
export const ASK = ['Bring * !', 'We need * now.', 'More * !', 'Give us * .', 'Send up the * .', 'Is there any * ?', 'Where is the * ?', 'Quick, * !'];
/** What happens to each crew's speech, floor by floor. The first floor is of one language. */
export const CREWS: { id: string; name: string; laws: string[][] }[] = [
  { id: 'red', name: 'the red crew', laws: [[], [], ['btp'], ['btp', 'wv'], ['btp', 'wv', 'tts'], ['btp', 'wv', 'tts', 'kkh', 'rr'], ['btp', 'wv', 'tts', 'kkh', 'rr', 'eye', 'ohoo', 'ie', 'fin']] },
  { id: 'blue', name: 'the blue crew', laws: [[], [], ['pf'], ['pf', 'bv'], ['pf', 'bv', 'sh', 'est'], ['pf', 'bv', 'est', 'ao', 'ow'], ['pf', 'bv', 'est', 'ao', 'ow', 'kch', 'wv', 'fin']] },
  { id: 'gold', name: 'the gold crew', laws: [[], [], ['thd'], ['thd', 'fin'], ['thd', 'fin', 'ohoo'], ['thd', 'fin', 'ohoo', 'est', 'rr'], ['thd', 'fin', 'ohoo', 'est', 'rr', 'btp', 'ao', 'eye']] },
];
/** Read before each floor, from Genesis 11. Speech only begins to part after verse 7, as it is written. */
export const FLOORS: { refs: string[]; head: string }[] = [
  { refs: ['Genesis 11:1'], head: 'One language' }, { refs: ['Genesis 11:4'], head: 'Let us make us a name' }, { refs: ['Genesis 11:5', 'Genesis 11:7'], head: 'The LORD came down' },
  { refs: [], head: 'Fourth storey' }, { refs: [], head: 'Fifth storey' }, { refs: [], head: 'Sixth storey' }, { refs: [], head: 'Seventh storey' }];
export interface People { name: string; own: string[] }
/** Three peoples, one verse. `all` happened to the three together, `own` afterwards to one of them. */
export interface Family { id: string; name: string; verse: string; text: string; all: string[]; people: [People, People, People]; decoy: string[] }
export const FAMILIES: Family[] = [
  { id: 'east', name: 'Out of the east', verse: 'Genesis 1:3', text: 'Let there be light: and there was light.', all: ['thd'], people: [{ name: 'Parthians', own: ['wv'] }, { name: 'Medes', own: [] }, { name: 'Elamites', own: ['btp'] }], decoy: ['pf'] },
  { id: 'rivers', name: 'Between the rivers', verse: 'Psalms 23:1', text: 'The LORD is my shepherd; I shall not want.', all: ['pf'], people: [{ name: 'Mesopotamia', own: ['shs'] }, { name: 'Judaea', own: ['wv'] }, { name: 'Arabians', own: ['btp', 'zs'] }], decoy: ['est', 'gj'] },
  { id: 'hills', name: 'Over the mountains', verse: 'Psalms 19:1', text: 'The heavens declare the glory of God;', all: ['vb'], people: [{ name: 'Cappadocia', own: ['hh'] }, { name: 'Pontus', own: ['btp', 'thd'] }, { name: 'Asia', own: ['fin'] }], decoy: ['wv', 'bv', 'pf'] },
  { id: 'sea', name: 'Across the sea', verse: 'Psalms 136:1', text: 'O give thanks unto the LORD; for he is good:', all: ['btp', 'tts'], people: [{ name: 'Phrygia', own: ['fin'] }, { name: 'Pamphylia', own: ['ow', 'kkh'] }, { name: 'Cretes', own: ['kch', 'hh'] }], decoy: ['pf', 'gj', 'thd'] },
  { id: 'south', name: 'From the south and from Rome', verse: 'Acts 2:32', text: 'This Jesus hath God raised up, whereof we all are witnesses.', all: ['thd', 'zs'], people: [{ name: 'Egypt', own: ['btp', 'pf'] }, { name: 'Libya', own: ['ao', 'wv'] }, { name: 'Rome', own: ['hh', 'fin'] }], decoy: ['bv', 'est', 'shs'] },
];
