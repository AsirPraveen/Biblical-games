# Two by Two

A cosy cut-paper puzzle about Noah's ark (Genesis 6 to 9). Find a place in each room for every pair of animals.

- 30 rooms on three stories, then the flood, the dove and the rainbow
- 16 kinds of animal, each drawn as a male and a female
- Rules arrive one at a time: partners together, hunters away from the timid, loud ones away from sleepers, hay for grazers, long necks by the window
- A new room every day, made on the device
- Hints from a solver that can lead you out of any muddle
- Drag, tap, or keyboard; works with a screen reader and with reduced motion
- Works offline as an installed web app. No accounts, ads or trackers

## Run it

```
npm install
npm run dev      # http://localhost:8801
npm test
npm run build    # dist/
```

## How it is made

TypeScript and SVG with Vite, and no framework. All art is SVG paths in `src/animals.ts` and `src/scenery.ts`; all sound is made with Web Audio in `src/sound.ts`.

| File | What it does |
|---|---|
| `src/rules.ts` | The rules, with no screen code |
| `src/solver.ts` | Solves a room; gives hints |
| `src/generate.ts` | Makes rooms, including the daily one |
| `src/play.ts` | The board and all ways to move animals |
| `src/text.ts` | Every word and verse |
| `tools/levels.ts` | Makes the 30 story rooms (`npx vite-node tools/levels.ts 1 4` to `4 4`, then `join 4`) |
| `tools/selfplay.js` | Plays rooms in the browser with real pointer moves |

Verses are from the King James Bible and are checked word for word against `test/kjv.json`. Fonts: Grandstander and Andika (SIL Open Font License).
