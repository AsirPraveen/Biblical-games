# The Great Fish

Jonah's three days and three nights, from the fish's side. One button: hold to dive, let go to rise, leap out of the sea and come down nose first.

- Six stretches of sea, each one verse of Jonah's prayer (Jonah 2). The words are lights to gather. The clock is the sun or the moon crossing the sky.
- Three seals for each: arrive in time, every word, enough clean leaps. Then the open sea, with no end.
- Nothing kills you. Rocks, nets, jellyfish and weeds only slow you down.

Made with TypeScript, Kontra.js and the 2D canvas, drawn in code in the manner of a Japanese woodblock print; sound made in the browser. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev      # http://localhost:8815
npm test
npm run balance  # automatic swimmers of different skill try every stretch
npm run build    # dist/
```

`src/swim.ts` is the whole motion with no drawing, `src/stages.ts` lays out the sea from a seed, `src/pilot.ts` swims by itself (tuning, tests, title picture), `src/view.ts` draws. Verses are from the King James Version and a test checks them, and that the lights spell them. The sea, the boats and the fish's leaping are invented; the Bible does not say what kind of fish it was.
