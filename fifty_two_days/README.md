# Fifty-Two Days

Rebuild the wall of Jerusalem with Nehemiah, one stone at a time. *"So the wall was finished ... in fifty and two days."* (Nehemiah 6:15)

A calm 3D strategy game. Nine groups of people, twelve places on the wall, and every stone you see is one unit of work that somebody did.

- Send families to build, clear stone, cut timber, rest, keep watch or pray
- They work faster at the place that Nehemiah 3 says was theirs
- Riders come for places that are unfinished and unguarded; sound the trumpet and the nearest families run to help
- Eight moments from the book where you decide, and then read what Nehemiah did
- Two choirs walk the finished wall by torchlight at the end
- Plays in about ten to fifteen minutes, saves every day, works offline, with touch, mouse or keyboard

## Run it

```
npm install
npm run dev      # http://localhost:8804
npm test
npm run build    # dist/
npx vite-node tools/balance.ts   # how long pretend players take
```

## How it is made

TypeScript, three.js and Vite. There are no model or picture files: the hill, city, people and stones are all built in code (`src/scene.ts`, `src/land.ts`). The rules (`src/rules.ts`) know nothing about drawing, so the tests can play whole games. Sound is made with Web Audio.

Verses are the King James Bible, checked word for word by `test/game.test.ts`. The line of the wall, the look of the city, the numbers and the lines without a reference are our own. In the book the enemies never break the wall; in the game they can.

Fonts: Vollkorn and Cabin (SIL Open Font License).
