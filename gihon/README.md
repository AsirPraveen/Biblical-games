# Gihon

*or, the bringing of the waters into the city of David*

Assyria is coming, and Jerusalem's only spring lies outside the wall (2 Kings 20, 2 Chronicles 32). Dig with a finger through the hill and lead the water into the city's cisterns.

- Twelve plates, from the first cut to the famous tunnel dug from both ends.
- Real flowing water: it falls, spreads, fills, runs over and finds the way you forgot. Sand runs and stops it. Sluices hold it.
- Mind the diggers' lamps, and do not fill Assyria's trough. The water waits until you begin.
- Baskets of earth are counted; digging little earns "clean work".
- Touch or mouse; or arrow keys to walk the pick and the space bar to dig. King James Version.

Made with twgl (WebGL 2), TypeScript and Vite, with its own water simulation. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev      # http://localhost:8819
npm test
npm run build    # dist/
npx vite-node tools/look.ts out.png   # plays every worked answer and draws it
```

`src/water.ts` is the simulation (seeded, so the same digging gives the same water). `src/levels.ts` draws the plates; each carries a worked answer and tempting wrong ones, and the tests play them all. `src/plate.ts` is the engraving, one shader.
