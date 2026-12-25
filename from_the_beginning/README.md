# From the Beginning

What came first? Put 118 events of the Bible in order on one line, one picture at a time.

- **Play.** A card is drawn; tap the gap where it belongs, or drag it there. Three mistakes and the line ends. The cards come closer together as the line grows, and ones you missed come back sooner.
- **Today.** The same twelve cards for everyone, and a result to copy.
- **Together.** Two to six people, one phone, one line.
- **The whole line.** Every card in order with its verse, marked when you have placed it rightly.
- Three smaller decks: Creation to the Judges; Kings, exile and return; Jesus and the apostles.

Every card opens its verse in full. No dates are given, only the order. Where the Bible leaves the place of an event open (Ruth among the judges, the burning furnace, the wedding at Cana and others) more than one gap is accepted, and the card says so. The order was set by hand; a teacher's look at it would be welcome.

The pictures are Isotype signs: ninety-two flat shapes on one grid, repeated and combined. Scripture: King James Version.

Made with Inferno, SVG, TypeScript and Vite. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev      # http://localhost:8825
npm test
npm run build    # dist/
npx vite-node tools/look.ts out.png signs   # every sign on one sheet
npx vite-node tools/look.ts out.png 0       # sixty cards, from the first
```

`src/events.json` holds the events (made from `tools/list.txt`), `src/signs.ts` the signs, `src/game.ts` the rules, `src/app.ts` the screens.
