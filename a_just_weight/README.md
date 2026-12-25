# A Just Weight

"A false balance is abomination to the LORD: but a just weight is his delight." (Proverbs 11:1)

Hanging mobiles in painted sheet metal. Every beam must lie level. But a piece does not weigh what it looks: it weighs what Scripture says it is worth. A dinner of herbs where love is outweighs a stalled ox. Two mites outweigh a treasury.

- Twenty-eight mobiles in six rooms, from the table to the false balance.
- Some rooms are not about balance at all: a grief too heavy for one hook must be shared; a burden must be lifted right out of the picture; the nations are hung, and nothing moves.
- A last room, where you may hang what is heavy for you today. Nothing you write there is kept.
- A workshop, where the threads slide until your own mobile is level.
- Works offline. No accounts, no adverts, no tracking. The King James text, word for word.

## Run it

```
npm install
npm run dev      # http://localhost:8834
npm test
npm run build    # dist/
```

## How it is made

TypeScript and Canvas 2D. No framework, no engine, no pictures: every shape is cut from code.

| File | What it holds |
| --- | --- |
| `src/words.ts` | the pieces, their weights, and the verse behind every "outweighs" |
| `src/rooms.ts` | the mobiles, each written as its answer |
| `src/balance.ts` | the lever law: arms from the answer, angles from what is hung |
| `src/cut.ts` | the sheet-metal shapes |
| `src/stage.ts` | layout, swinging, drawing and the shadow on the wall |
| `src/app.ts` | the rooms, the shelf, the workshop, the last room |

`npx vite-node tools/check.ts` tries every way to hang every mobile.

## What is Scripture and what is ours

Which thing outweighs which is from the verses, and a piece weighs the same in every room. How much it weighs is the game's own choice, since the Bible mostly says only "better than". The pictures are the game's own.
