# Cast the Net

Seven nights of fishing on the Sea of Galilee, painted in moving dots.

- **One finger.** Tap in the lamplight to throw the net; it sinks. Tap again to draw it. Tap further off and they row you there.
- Sardines swim at the top, musht half way down, barbel in the deep. Fish flee the splash, so waiting for the deep ones costs you the others.
- Too great a catch tears the net (Luke 5:6), and mending it takes part of the night (Mark 1:19).
- In the morning the catch is sorted: fish without scales are cast away (Leviticus 11:9; Matthew 13:48).
- After each good night one thing goes to the boat: a wider net, heavier leads, longer oars, a brighter lamp...
- On the seventh night they caught nothing. Then the morning came (John 21).

Keyboard: arrows row, space throws at the nearest fish and draws the net.

Every picture is made of round dabs: the water is coloured on the graphics card, the title and the shore are painted on a hidden canvas and taken apart into points. What the fish are worth, their depths and the boat's gear are the game's own invention. Scripture: King James Version.

Made with OGL (WebGL), TypeScript and Vite. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev      # http://localhost:8823
npm test
npm run build    # dist/
npx vite-node tools/balance.ts   # nights fished by a steady and a clumsy hand
```

`src/sea.ts` holds the lake and its rules, `src/bot.ts` the made-up fisherman, `src/dots.ts` the paint, `src/scenes.ts` the pictures, `src/app.ts` the week.
