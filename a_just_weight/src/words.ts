/** Every piece that can be hung. `w` is its weight: the order comes from the verses below, the amounts are the game's own. `r` is how large it looks. */
export type Piece = { w: number; r: number; say: string; note?: string };
const p = (w: number, r: number, say: string, note?: string): Piece => ({ w, r, say, note });
export const PIECES = {
  herbs: p(6, 30, 'a dinner of herbs', 'where love is'), ox: p(2, 62, 'a stalled ox', 'and hatred therewith'),
  little: p(8, 28, 'little', 'with the fear of the LORD'), treasure: p(2, 56, 'great treasure', 'and trouble therewith'),
  morsel: p(6, 26, 'a dry morsel', 'and quietness'), feast: p(3, 60, 'an house full of sacrifices', 'with strife'),
  name: p(9, 34, 'a good name'), riches: p(3, 56, 'great riches'), favour: p(8, 34, 'loving favour'), silver: p(3, 40, 'silver'), gold: p(4, 44, 'gold'),
  slow: p(9, 34, 'he that is slow to anger'), mighty: p(3, 58, 'the mighty'), rule: p(10, 32, 'he that ruleth his spirit'), city: p(4, 62, 'he that taketh a city'),
  wisdom: p(15, 34, 'wisdom'), rubies: p(5, 42, 'rubies'), weapons: p(3, 58, 'weapons of war'), sense: p(12, 32, 'understanding'),
  dog: p(5, 38, 'a living dog'), lion: p(1, 62, 'a dead lion'), handful: p(4, 30, 'an handful', 'with quietness'), hands: p(2, 48, 'both the hands full', 'with travail'),
  child: p(8, 32, 'a poor and a wise child'), king: p(2, 58, 'an old and foolish king'), near: p(5, 38, 'a neighbour that is near'), far: p(2, 40, 'a brother far off'),
  rebuke: p(5, 34, 'open rebuke'), secret: p(1, 44, 'secret love'), poor: p(7, 38, 'the poor', 'that walketh in his integrity'), fool: p(1, 50, 'a fool', 'perverse in his lips'),
  corner: p(4, 30, 'a corner of the housetop'), wide: p(2, 62, 'a wide house', 'with brawling'),
  day: p(12, 36, 'a day in thy courts'), thousand: p(5, 56, 'a thousand'), obey: p(12, 34, 'to obey'), sacrifice: p(4, 54, 'sacrifice'), hearken: p(9, 34, 'to hearken'), rams: p(2, 54, 'the fat of rams'),
  trust: p(12, 34, 'to trust in the LORD'), princes: p(2, 58, 'confidence in princes'), kindness: p(18, 36, 'thy lovingkindness'), life: p(9, 44, 'life'),
  law: p(15, 36, 'the law of thy mouth'), thousands: p(6, 58, 'thousands of gold and silver'),
  mites: p(9, 22, 'two mites'), abundance: p(4, 60, 'of their abundance'), soul: p(16, 30, 'his own soul'), world: p(5, 64, 'the whole world'),
  pearl: p(14, 24, 'one pearl of great price'), all: p(5, 60, 'all that he had'), ye: p(10, 38, 'ye'), sparrows: p(2, 48, 'many sparrows'),
  reproach: p(14, 34, 'the reproach of Christ'), egypt: p(4, 62, 'the treasures in Egypt'), judgment: p(8, 34, 'judgment'), mercy: p(10, 34, 'mercy'), faith: p(9, 32, 'faith'), hope: p(7, 34, 'hope'), charity: p(12, 34, 'charity'),
  mint: p(2, 40, 'mint'), anise: p(2, 42, 'anise'), cummin: p(2, 38, 'cummin'),
  stone: p(8, 48, 'a stone'), sand: p(10, 50, 'the sand'), wrath: p(14, 40, 'a fool’s wrath'), grief: p(18, 40, 'my grief'), half: p(9, 30, 'my grief', 'and my friend with me'), other: p(9, 30, 'my grief', 'and my friend with me'), care: p(16, 46, 'thy burden'), just: p(8, 30, 'a just weight'), just2: p(8, 30, 'a just weight'), vessels: p(1, 52, 'the golden vessels'), lords: p(1, 58, 'a thousand of his lords'),
  b1: p(7, 50, ''), b2: p(7, 50, ''), b3: p(7, 50, ''), b4: p(7, 50, ''), b5: p(7, 50, ''), glory: p(900, 54, 'an eternal weight of glory'),
  high: p(-3, 54, 'men of high degree'), low: p(-2, 44, 'men of low degree'), nations: p(0, 62, 'the nations'), tekel: p(1, 60, 'Belshazzar the king'),
} satisfies Record<string, Piece>;
export type Id = keyof typeof PIECES;
/** Which outweighs which, and where it is written. */
export const VERSES: { ref: string; more: Id[]; less: Id[] }[] = [
  { ref: 'Proverbs 15:17', more: ['herbs'], less: ['ox'] }, { ref: 'Proverbs 15:16', more: ['little'], less: ['treasure'] }, { ref: 'Proverbs 17:1', more: ['morsel'], less: ['feast'] },
  { ref: 'Proverbs 22:1', more: ['name'], less: ['riches'] }, { ref: 'Proverbs 22:1', more: ['favour'], less: ['silver', 'gold'] }, { ref: 'Proverbs 16:32', more: ['slow'], less: ['mighty'] }, { ref: 'Proverbs 16:32', more: ['rule'], less: ['city'] },
  { ref: 'Proverbs 8:11', more: ['wisdom'], less: ['rubies'] }, { ref: 'Proverbs 16:16', more: ['wisdom'], less: ['gold'] }, { ref: 'Proverbs 16:16', more: ['sense'], less: ['silver'] }, { ref: 'Ecclesiastes 9:18', more: ['wisdom'], less: ['weapons'] },
  { ref: 'Ecclesiastes 9:4', more: ['dog'], less: ['lion'] }, { ref: 'Ecclesiastes 4:6', more: ['handful'], less: ['hands'] }, { ref: 'Ecclesiastes 4:13', more: ['child'], less: ['king'] }, { ref: 'Proverbs 27:10', more: ['near'], less: ['far'] },
  { ref: 'Proverbs 27:5', more: ['rebuke'], less: ['secret'] }, { ref: 'Proverbs 19:1', more: ['poor'], less: ['fool'] }, { ref: 'Proverbs 21:9', more: ['corner'], less: ['wide'] },
  { ref: 'Psalms 84:10', more: ['day'], less: ['thousand'] }, { ref: '1 Samuel 15:22', more: ['obey'], less: ['sacrifice'] }, { ref: '1 Samuel 15:22', more: ['hearken'], less: ['rams'] }, { ref: 'Psalms 118:9', more: ['trust'], less: ['princes'] },
  { ref: 'Psalms 63:3', more: ['kindness'], less: ['life'] }, { ref: 'Psalms 119:72', more: ['law'], less: ['thousands'] }, { ref: 'Mark 12:43', more: ['mites'], less: ['abundance'] }, { ref: 'Mark 8:36', more: ['soul'], less: ['world'] },
  { ref: 'Matthew 13:46', more: ['pearl'], less: ['all'] }, { ref: 'Matthew 10:31', more: ['ye'], less: ['sparrows'] }, { ref: 'Hebrews 11:26', more: ['reproach'], less: ['egypt'] },
  { ref: 'Matthew 23:23', more: ['judgment', 'mercy', 'faith'], less: ['mint', 'anise', 'cummin'] }, { ref: '1 Corinthians 13:13', more: ['charity'], less: ['faith', 'hope'] },
  { ref: 'Proverbs 27:3', more: ['wrath'], less: ['stone', 'sand'] }, { ref: 'Job 6:3', more: ['grief'], less: ['sand'] },
];
