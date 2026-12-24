# Ten Lamps

A quiet logic puzzle game about the parables of light, drawn as cut paper with light behind it.

Pour oil into a lamp and it shines that many squares up, down, left and right. The oil is limited, walls stop the light, sleeping children must stay in the dark, posts want light from an exact number of lamps, and some lamps are shut on one side. Five parables (the lost coin, the friend at midnight, the servants who watched, the lamp on a stand, the ten who waited) each bring in one new idea, eight puzzles at a time. There is also a new puzzle every night, the same for everybody.

Every puzzle has exactly one answer and can be reached by thought alone. The hint button explains the next step of the reasoning instead of just giving the answer.

## How it is made

- Vue 3, TypeScript and Vite. The board and the scenery are SVG, sounds are made in the browser.
- `src/puzzle.ts` holds the rules, the reasoning solver and the puzzle maker. `npm run levels` makes the forty puzzles again.
- No server and no accounts. Progress stays on the device. It works offline after the first visit.
- Verses are from the King James Version, and a test compares them with the full text.

## Commands

    npm install
    npm run dev
    npm test
    npm run build

Controls: drag light out of a lamp, or tap to add a drop. Keyboard: Tab to a lamp, + and - or 0 to 5, Escape to go back.
