# Fitly Spoken

Fold a strip of Scripture until every word that comes back touches itself. When it does, it turns to gold.

> A word fitly spoken is like apples of gold in pictures of silver. (Proverbs 25:11)

The writers of the Bible often shape a passage so that its words come back: in reverse order (a mirror, or chiasm), step by step, or round again as a refrain. Scholars draw this with letters in a margin. Here each shape is something you do to paper:

- **Mirrors**: fold it once. The centre may be a line of its own, which becomes the spine.
- **Steps**: pleat it like a fan.
- **Refrains**: cut it into equal lengths and lay them on each other.

Twenty-five strips, ending with the flood (seven, seven, forty, a hundred and fifty; *And God remembered Noah*; a hundred and fifty, forty, seven, seven). Every line is set with its word exactly on the centre axis, so the words truly land on each other when the paper shuts and is held to the light.

- **Any passage**: open any part of the King James Bible as a strip, ask for its best shape, and see how often a random shuffle of the same lines does as well.
- **Found by counting**: 260 passages picked out by a search of the whole Bible (117,275 passages of one to four verses). They have not been checked by scholars, and some will be chance.
- **Print it**: a sheet to cut out and fold by hand.

## How it works
`src/fold.ts` counts which lines touch for a given set of creases or cuts. `src/curve.ts` bends the strip: the paper only ever bends one way, so it is one curve seen from the side, and it never stretches. `src/paper.ts` draws it with plain WebGL 2. `src/cut.ts` cuts a passage so that each line holds one word that comes back, and `tools/find.ts` runs that over the whole Bible to make `src/finds.json`.

Before building, a search for an app or game that folds text this way found none; that is not proof there is none. Finding chiasmus by computer in the Hebrew text has been studied (arXiv 2501.10739).

## What is ours
The words are the King James text, checked by a test. Where the lines break, which verses are chosen and the short notes are ours. "The same word" in the search means the same beginning after common endings are removed, which is sometimes wrong.

## Run
`npm install`, `npm run dev`, `npm test`, `npm run build`. No server, no accounts, no trackers; works offline once opened (the Bible text is about 4 MB).

Not checked: a real phone, sound by ear, a sheet on a real printer.
