# Three Hundred

Gideon's night, from Judges 7. A great camp sleeps in the valley. You have three hundred men with torches hidden in jars, and trumpets. Draw where each company stands on the dark hills, choose the moment, and the camp runs. Nobody has to fight.

- Twelve nights, each a different valley, with three torches to win in each.
- Up to 3,500 people, each one moving on their own. Fear passes from one to the next, crowds jam in narrow places, and ridges block the light.
- Touch, mouse, or keys 1, 2 and 3 for the companies (space for all of them).
- Works without a connection after the first visit. No accounts, no tracking, no server.

## Work on it

```
npm install
npm run dev      # http://localhost:8813
npm test         # also plays a winning plan on every night
npm run build    # compiles the crowd and writes the site to dist/
npx vite-node tools/solve.ts 4 40   # search night 5 for a better plan, for 40 seconds
```

`assembly/sim.ts` is the crowd, written in AssemblyScript and compiled to WebAssembly. `src/nights.ts` holds the valleys. `src/view.ts` draws everything with WebGL 2. `src/app.ts` is the game round it.

## About the story

The valleys, the crowd and what frightens it are made up for the game. The verses are quoted from the King James Version.

Font: Reem Kufi (SIL Open Font License).
