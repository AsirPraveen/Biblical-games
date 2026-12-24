/** Every word of the story. Verses are King James, word for word: test/scripture.test.ts checks them. */
import type { Kind, Trait } from './rules';

export interface Verse { ref: string; text: string }
export type Look = 'build' | 'gather' | 'door' | 'rain' | 'flood' | 'wind' | 'dove' | 'rest' | 'bow';
export interface Card { look: Look; verse?: Verse; say?: string }

const v = (ref: string, text: string): Verse => ({ ref, text });

export const OPENING: Card[] = [
  { look: 'build', verse: v('Genesis 6:9', 'Noah was a just man and perfect in his generations, and Noah walked with God.') },
  { look: 'build', verse: v('Genesis 6:14', 'Make thee an ark of gopher wood; rooms shalt thou make in the ark') },
  { look: 'gather', verse: v('Genesis 6:19', 'two of every sort shalt thou bring into the ark, to keep them alive with thee; they shall be male and female.') },
  { look: 'gather', say: 'The ark is built, and the animals are coming. Noah has a job for you: find every pair a place where they can sleep in peace.' },
];

export const STORIES: { name: string; intro: Card[] }[] = [
  { name: 'The lower story', intro: OPENING },
  { name: 'The second story', intro: [
    { look: 'gather', verse: v('Genesis 7:9', 'There went in two and two unto Noah into the ark, the male and the female, as God had commanded Noah.') },
    { look: 'gather', say: 'The lower story is full. Up the ramp come the ones who sleep all day, and the ones who sing all day. Try to keep them apart.' },
  ] },
  { name: 'The third story', intro: [
    { look: 'build', verse: v('Genesis 6:16', 'A window shalt thou make to the ark, and in a cubit shalt thou finish it above') },
    { look: 'gather', say: 'One floor left, right under the roof. Clouds are gathering, and the giraffes have just arrived.' },
  ] },
];

export const ENDING: Card[] = [
  { look: 'door', verse: v('Genesis 6:22', 'Thus did Noah; according to all that God commanded him, so did he.') },
  { look: 'door', verse: v('Genesis 7:16', 'and the LORD shut him in.') },
  { look: 'rain', verse: v('Genesis 7:12', 'And the rain was upon the earth forty days and forty nights.') },
  { look: 'flood', verse: v('Genesis 7:17', 'and the waters increased, and bare up the ark, and it was lift up above the earth.') },
  { look: 'flood', say: 'It is dark, and it is long. In every room, two by two, they lean on each other and wait.' },
  { look: 'wind', verse: v('Genesis 8:1', 'And God remembered Noah, and every living thing, and all the cattle that was with him in the ark') },
  { look: 'rest', verse: v('Genesis 8:4', 'And the ark rested in the seventh month, on the seventeenth day of the month, upon the mountains of Ararat.') },
  { look: 'dove', verse: v('Genesis 8:11', 'And the dove came in to him in the evening; and, lo, in her mouth was an olive leaf pluckt off') },
  { look: 'bow', verse: v('Genesis 9:13', 'I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.') },
  { look: 'bow', verse: v('Genesis 8:22', 'While the earth remaineth, seedtime and harvest, and cold and heat, and summer and winter, and day and night shall not cease.') },
];

/** Shown the first time a rule matters: which room, and what to say. */
export const LESSONS: Record<number, { title: string; text: string }> = {
  0: { title: 'Stay together', text: 'Drag each animal into the room, or tap it and then tap a square. Partners must stand side by side.' },
  4: { title: 'Hunters', text: 'Foxes, lions and crocodiles hunt. Don\u2019t let one touch a mouse, hare, dove or sheep.' },
  10: { title: 'Sleepers', text: 'Owls and bears are asleep. Don\u2019t let one touch a donkey, peacock or elephant. They are loud.' },
  14: { title: 'Hay', text: 'Grazers need supper. In every grazing pair, at least one must touch the hay.' },
  20: { title: 'Long necks', text: 'Giraffes only fit if their heads are in the top row, by the window.' },
};

export const TRAITS: Record<Trait, { name: string; about: string }> = {
  hunter: { name: 'Hunter', about: 'Keep away from timid animals' },
  timid: { name: 'Timid', about: 'Keep away from hunters' },
  loud: { name: 'Loud', about: 'Keep away from sleepers' },
  sleeper: { name: 'Sleeper', about: 'Keep away from loud animals' },
  grazer: { name: 'Grazer', about: 'One of the pair must touch hay' },
  tall: { name: 'Tall', about: 'Head goes in the top row' },
};

export const ALBUM: Record<Kind, { fact: string; verse?: Verse; note?: string }> = {
  mouse: { fact: 'A mouse can squeeze through a gap about as wide as a pencil.', verse: v('1 Samuel 6:5', 'images of your mice that mar the land') },
  hare: { fact: 'Baby hares are born with fur on and eyes open.', verse: v('Deuteronomy 14:7', 'the camel, and the hare, and the coney') },
  dove: { fact: 'Doves can find their way home from very far away.', verse: v('Matthew 10:16', 'be ye therefore wise as serpents, and harmless as doves.') },
  owl: { fact: 'Soft edges on its feathers help an owl fly almost silently.', verse: v('Psalms 102:6', 'I am like an owl of the desert.') },
  tortoise: { fact: 'The shell is part of its skeleton. It can\u2019t climb out.', verse: v('Leviticus 11:29', 'the weasel, and the mouse, and the tortoise after his kind') },
  sheep: { fact: 'Sheep can remember the faces of other sheep for years.', verse: v('Psalms 100:3', 'we are his people, and the sheep of his pasture.') },
  fox: { fact: 'A fox can hear a mouse moving under snow.', verse: v('Luke 9:58', 'Foxes have holes, and birds of the air have nests; but the Son of man hath not where to lay his head.') },
  lion: { fact: 'A lion\u2019s roar can be heard about 8 kilometres away.', verse: v('Proverbs 30:30', 'A lion which is strongest among beasts, and turneth not away for any') },
  donkey: { fact: 'Big ears help a donkey hear far off, and help it stay cool.', verse: v('Numbers 22:28', 'And the LORD opened the mouth of the ass, and she said unto Balaam, What have I done unto thee') },
  peacock: { fact: 'Only the male has the great train of feathers. He drops it and grows a new one every year.', verse: v('1 Kings 10:22', 'bringing gold, and silver, ivory, and apes, and peacocks.') },
  crocodile: { fact: 'A mother crocodile carries her babies to the water in her mouth.', note: 'The King James text never says \u201ccrocodile\u201d. Some readers think the leviathan of Job 41 was one.' },
  ostrich: { fact: 'The largest bird alive, and the fastest on two legs.', verse: v('Job 39:18', 'What time she lifteth up herself on high, she scorneth the horse and his rider.') },
  camel: { fact: 'The hump holds fat, not water.', verse: v('Matthew 19:24', 'It is easier for a camel to go through the eye of a needle, than for a rich man to enter into the kingdom of God.') },
  bear: { fact: 'Some bears sleep through most of the winter without eating.', verse: v('1 Samuel 17:37', 'The LORD that delivered me out of the paw of the lion, and out of the paw of the bear') },
  elephant: { fact: 'There are tens of thousands of muscle parts in an elephant\u2019s trunk, and no bones.', note: 'Elephants are not named in the King James text, but Solomon\u2019s ships carried ivory (1 Kings 10:22).' },
  giraffe: { fact: 'A giraffe\u2019s neck has seven bones, the same number as yours.', note: 'Giraffes are not named in the King James text.', verse: v('Psalms 104:24', 'O LORD, how manifold are thy works! in wisdom hast thou made them all: the earth is full of thy riches.') },
};

export const ABOUT = [
  'Two by Two is a puzzle about the story of Noah in Genesis 6 to 9.',
  'The verses are from the King James Bible, word for word. The puzzles, the room rules and the lines without a verse beside them are our own.',
  'Genesis does not list the animals or say how they were housed. It also says that clean beasts and birds came in by sevens (Genesis 7:2 and 7:3). This game shows one pair of each kind.',
  'Nothing leaves your device. There are no ads, accounts or trackers, and it works without the internet.',
];
