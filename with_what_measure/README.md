# With What Measure

"With what measure ye mete, it shall be measured to you again." (Matthew 7:2)

You keep a grain stall by the gate. There is a sum to make by sunset. At night the elders ask you to judge other men's cases, because you know the market. You do all of it with one hand and one stone measure: hold to pour, let go to stop.

- One day, one night, one morning. About ten minutes, and the day can go many ways.
- Nothing is marked good or bad while you play, and nothing is scored.
- Every picture is a stone carving under a light that really moves: morning sun, sunset, a lamp.
- Works with one finger, a mouse, a keyboard or a screen reader. Works offline.
- No accounts, no adverts, no tracking. What you choose stays on the device.

## Run it

```
npm install
npm run dev      # http://localhost:8835
npm test
npm run build    # dist/
```

## How it is made (this gives the story away)

After Nathan's way with David (2 Samuel 12): the cases you judge are your own deeds of that day, with other men in them. A deed and its disguise are carved in the same poses, so one can wear away into the other while the lamp swings round.

| File | What it holds |
| --- | --- |
| `src/story.ts` | the day, the cases, the morning, and what leads to what |
| `src/grain.ts` | the grain: columns that slump, a stream still falling after you let go, a rim it runs over |
| `src/stone.ts` | WebGL 2: slopes and heights lit by a moving sun or lamp, with cast shadows, and the old paint |
| `src/app.ts` | the screen |
| `tools/figure.ts`, `tools/scenes.ts` | the people and things, drawn in code |
| `tools/carve.ts`, `tools/bake.ts` | cuts them into relief and writes the slope pictures: `npx vite-node tools/bake.ts "" sell,widow` |

TypeScript and raw WebGL 2, no libraries.

## What is Scripture and what is ours

Everything in a quotation block is the King James text, word for word. The stall, the buyers and the cases are ours. The lord in the carving "loosed" is the lord of the parable in Matthew 18; God is not pictured.
