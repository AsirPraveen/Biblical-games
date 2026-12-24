# For Such a Time

A card game from the book of Esther. Every card has two ends that add up to ten. Turn a trick and both cards spin round, so the low one wins. It is played over nine chapters of Esther's story, each with one new twist, and then as a free game against three strengths of opponent.

- Works with touch, mouse or keyboard (arrow keys and Enter for cards, T to turn).
- A game left in the middle is kept on the device.
- Works without a connection after the first visit. No accounts, no tracking, no server.

## Work on it

```
npm install
npm run dev        # http://localhost:8812
npm test
npm run balance    # the computer plays every chapter against itself
npm run build      # the site is written to dist/
```

`src/rules.ts` is the game. `src/mind.ts` is the opponent: it deals the cards it cannot see in many possible ways and plays each one out. It never looks at your hand, and a test checks that. `src/art.ts` draws every picture as SVG. `src/table.ts` moves the cards.

## About the setting

The pictures are in the manner of Persian miniatures, which are about two thousand years younger than Esther's own time. The clothes and buildings are not a reconstruction. Scripture is quoted from the King James Version.

Built with VanJS, GSAP, SVG, TypeScript and Vite. Fonts: El Messiri and Markazi Text (SIL Open Font License).
