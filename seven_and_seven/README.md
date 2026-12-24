# Seven and Seven

Joseph in Egypt (Genesis 41 to 47). Seven years of plenty, then seven of hunger. Drag from city to city along the river to send boats; build storehouses; bring the land through.

- Good years: fields make heaps of grain, and full heaps spoil. Boats carry grain to the storehouses.
- Hungry years: the flow turns round. Boats carry grain to the cities that have none. A city that cries too long for bread is lost.
- Four lands and a daily one. After each year you choose one of two gifts.

Made with TypeScript, PixiJS 8 and Vite. Drawn in the manner of Egyptian tomb paintings, all in code. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev      # http://localhost:8814
npm test
npm run balance  # three automatic stewards play every land
npm run build    # dist/
```

`src/rules.ts` holds the game with no drawing, `src/steward.ts` a player who plays by himself (title picture, balance, tests), `src/view.ts` the painting, `src/app.ts` the screens. Verses are from the King James Version and a test checks them word for word. What is made up: the number of boats, the gifts, the lives of the cities, and which cities had storehouses.
