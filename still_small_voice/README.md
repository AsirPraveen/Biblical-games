# A Still Small Voice

"But the LORD was not in the wind: and after the wind an earthquake; but the LORD was not in the earthquake." (1 Kings 19:11)

First Kings 19, painted in ink on water. The only thing to be good at is being still.

- The picture and the words float in water. Every touch stirs them. Leave them alone and the ink flows back to where it belongs, a brush ring closes, and the page turns by itself.
- In the wind, the earthquake and the fire, buttons shout at you. Press one and the storm goes on longer. Leave them and it passes.
- Twice something is asked of you: "Arise and eat."
- The voice is so faint that it can only be read while nothing moves.
- At the end, when he says he is the only one left, you put your hand in the water and seven thousand come up. There really are 7,000, counted.
- "Sit a while": one verse, still water, one, three or ten minutes, or no end. No streaks, no scores.

Nobody can lose. Works offline. No accounts, no adverts, no tracking.

## Run it

```
npm install
npm run dev      # http://localhost:8837
npm test
npm run build    # dist/
```

## How it is made

TypeScript and raw WebGL 2, no libraries, no picture files.

| File | What it holds |
| --- | --- |
| `src/water.ts` | a small fluid simulation. It does not carry colour, it carries how far each drop has been moved from home, so the ink can find its way back |
| `src/brush.ts` | a brush made of hairs, washes, mountains, mist |
| `src/scenes.ts` | the pictures, and where the words go |
| `src/still.ts` | how still it is, and how long a storm lasts |
| `src/crowd.ts` | the seven thousand |
| `src/story.ts` | the order of things, and which words are Scripture |

## For everyone

- Pages can be set to turn slower (About). A finger resting without moving keeps a page.
- The verses are given to screen readers as they come, including the faint one. The shouting buttons are hidden from them.
- At the end the seven thousand also come by themselves, or with any key.
- With "reduce motion" on, the storms are weaker.

## What is Scripture and what is ours

Words with a reference are the King James text, unchanged. The opening line, the shouting and the button names are ours. God is not drawn. The way of painting is East Asian, and much later than Elijah.
