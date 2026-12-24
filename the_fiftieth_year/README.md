# The Fiftieth Year

A board game of sowing, reaping and coming home, on a Byzantine mosaic floor. Play against the computer (four opponents) or against a friend on the same device.

It belongs to the old family of sowing games, with rules of its own taken from the laws of the land in Leviticus 25:

- **Sow.** Each turn is one year. Take the grain of one field and drop it one by one in the fields that follow.
- **Reap.** If your last grain brings a field to four, you reap three and leave one for the poor and the stranger. A full field behind it is reaped too, and so on.
- **Buy.** If your last grain falls in a neighbour's field that has one grain or none, you may buy the field. The price falls as the Jubilee comes near.
- **Redeem.** A field you lost can be bought back at the same fair price.
- **Rest.** Every seventh year nobody sows. Each field feeds the house that holds it, and empty fields sprout.
- **Jubilee.** In the fiftieth year every field goes home, with the grain standing in it. The fuller barn wins.

The lots are drawn at random but are the same for both houses. Five short lessons teach the game on the real board.

## How it is made

- SolidJS, TypeScript and Vite. The whole floor is laid stone by stone on a canvas in `src/mosaic.ts`, from pictures drawn in code. Sounds are made in the browser.
- `src/rules.ts` is the game, `src/mind.ts` the computer players. The rules were tuned by letting the computer play itself: `npm run balance`.
- No server and no accounts. A match is saved after every move, on the device only. It works offline after the first visit.
- Verses are from the King James Version, and a test compares them with the full text. The two houses and their match are imagined.

## Commands

    npm install
    npm run dev
    npm test
    npm run build
