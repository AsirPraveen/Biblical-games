import type { Id } from './words';
/** A mobile, written as the answer: a beam is [left, right]; a word is a piece; '=' before it means it hangs there already. */
export type Tree = string | [Tree, Tree];
export type Mobile = { id: string; tree: Tree; refs: string[]; /** share: one piece may be parted in two. cast: one piece must go up out of the picture. hang: nothing to balance, only to see. */ kind?: 'share' | 'cast' | 'hang'; even?: boolean; from?: Id[]; hint?: string };
export type Room = { name: string; line: string; mobiles: Mobile[] };
const m = (id: string, tree: Tree, ...refs: string[]): Mobile => ({ id, tree, refs });
export const ROOMS: Room[] = [
  { name: 'The table', line: 'What makes a dinner good?', mobiles: [
    m('herbs', ['=ox', 'herbs'], 'Proverbs 15:17'), m('little', ['little', 'treasure'], 'Proverbs 15:16'), m('morsel', [['feast', 'morsel'], '=handful'], 'Proverbs 17:1'),
    m('hands', [['handful', 'hands'], ['far', 'near']], 'Ecclesiastes 4:6', 'Proverbs 27:10'), m('housetop', ['corner', [['wide', 'dog'], 'lion']], 'Proverbs 21:9', 'Ecclesiastes 9:4') ] },
  { name: 'The strong', line: 'Who is the mighty one?', mobiles: [
    m('slow', ['mighty', 'slow'], 'Proverbs 16:32'), m('city', [['city', 'rule'], '=slow'], 'Proverbs 16:32'), m('child', [['king', 'child'], ['poor', 'fool']], 'Ecclesiastes 4:13', 'Proverbs 19:1'),
    m('princes', ['trust', ['princes', ['rebuke', 'secret']]], 'Psalms 118:9', 'Proverbs 27:5'), m('weapons', [['weapons', 'wisdom'], ['mighty', 'rule']], 'Ecclesiastes 9:18', 'Proverbs 16:32') ] },
  { name: 'The merchant', line: 'What would you sell it all to buy?', mobiles: [
    m('rubies', [['rubies', 'wisdom'], '=gold'], 'Proverbs 8:11', 'Proverbs 16:16'), m('name', ['name', [['riches', 'favour'], 'gold']], 'Proverbs 22:1'), m('sense', [['silver', 'sense'], ['wisdom', 'gold']], 'Proverbs 16:16'),
    m('pearl', ['all', 'pearl'], 'Matthew 13:46'), m('egypt', [['egypt', 'reproach'], ['law', 'thousands']], 'Hebrews 11:26', 'Psalms 119:72') ] },
  { name: 'The temple', line: 'What did he see, who sat over against the treasury?', mobiles: [
    m('mites', ['mites', 'abundance'], 'Mark 12:43'), m('obey', [['sacrifice', 'obey'], ['hearken', 'rams']], '1 Samuel 15:22'), m('mint', [['mint', 'judgment'], ['anise', ['mercy', '=cummin']]], 'Matthew 23:23'),
    m('courts', ['day', ['thousand', ['ye', 'sparrows']]], 'Psalms 84:10', 'Matthew 10:31'), m('charity', [['faith', 'charity'], 'hope'], '1 Corinthians 13:13'), m('soul', [['world', 'soul'], ['kindness', 'life']], 'Mark 8:36', 'Psalms 63:3') ] },
  { name: 'The heavy heart', line: 'What is heavier than sand?', mobiles: [
    m('wrath', [['stone', 'sand'], 'wrath'], 'Proverbs 27:3'), m('grief', [['sand', 'grief'], ['wrath', 'stone']], 'Job 6:3'),
    { id: 'bear', tree: [['half', 'other'], ['=wrath', 'mercy']], refs: ['Galatians 6:2'], kind: 'share', from: ['grief', 'mercy'], hint: 'One hook is left over. Touch the grief to share it.' },
    { id: 'cast', tree: [['=hope', '=faith'], ['=care', '=near']], refs: ['Psalms 55:22'], kind: 'cast', hint: 'This one is too heavy here. Lift it up, right out of the picture.' } ] },
  { name: 'The false balance', line: 'What is lighter than nothing?', mobiles: [
    { id: 'nations', tree: [['=just', 'nations'], '=just2'], refs: ['Isaiah 40:15'], kind: 'hang' },
    { id: 'high', tree: [['high', 'low'], '=stone'], refs: ['Psalms 62:9'], kind: 'hang', even: true },
    { id: 'tekel', tree: ['=just', ['tekel', ['vessels', 'lords']]], refs: ['Daniel 5:27'], kind: 'hang', even: true } ] },
];
