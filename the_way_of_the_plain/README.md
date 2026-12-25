# The Way of the Plain

The battle is over, and the Cushite is already running to tell the king. You are Ahimaaz. Outrun him (2 Samuel 18).

- **Three things to do:** hold to drive on, tap to leap, swipe down to duck. Keys: right arrow, up or space, down.
- **Breath is the race.** Driving spends it, climbing spends it faster, and it comes back going downhill. Spend it all and you are winded. A stumble only costs time.
- **Five stages:** the wood of Ephraim, the rocks of Gilead, the ford of the Jabbok, the plain, and the road up to Mahanaim at dusk. The Cushite set out first and never slows.
- **The gate.** What happens when you get there is told in the words of the chapter, to the end of verse 33.
- **Run till dark:** a new road every time, as far as the light lasts.

The order of the countryside between the wood and the city is imagined; the chapter names only the plain. Pictures are flat inks in the manner of travel posters of the 1930s, painted by code. Scripture: King James Version.

Made with Excalibur, TypeScript and Vite. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev                # http://localhost:8827
npm test                   # an automatic runner proves every stage can be won
npm run build              # dist/
npx vite-node tools/pace.ts   # how long each stage takes, run well and run badly
```

`src/run.ts` holds the rules of running, `src/ink.ts` the inks, `src/view.ts` the moving picture, `src/app.ts` everything around it.
