# She Saw

"And the ass saw the angel of the LORD standing in the way, and his sword drawn in his hand." (Numbers 22:23)

Numbers 22 from under the saddle. You are the ass. You see nearly all the way round, in two colours. The man on your back sees three colours, and only what is in front of him. He talks to you through two reins. You cannot talk to him at all.

- Six rides over the years, and then the words you were not able to say.
- Three things to do: lean left, lean right, stand. Buttons, two thumbs on the picture, or the arrow keys.
- At the end you ride it once more from his seat: your own path, kept from the first time, in his colours.
- Nobody can lose. If you go with the rein where you should not, she simply will not go nearer.
- Works offline. No accounts, no adverts, no tracking.

## Run it

```
npm install
npm run dev      # http://localhost:8836
npm test
npm run build    # dist/
```

## How it is made

TypeScript and raw WebGL 2, no libraries, no picture files.

| File | What it holds |
| --- | --- |
| `src/world.ts` | the roads: bends, holes, walls, wheat, sheep, what the rider wants and where |
| `src/walk.ts` | walking, leaning, standing, the pull of the reins, and what she will not walk into |
| `src/ink.ts` | first pass: how much blue, yellow and red ink lies where, seen by her (340 degrees) or by him; second pass: the print, in dots |
| `src/shapes.ts` | everything beside the road, drawn once into one sheet |
| `src/story.ts` | what comes after what, and which words are Scripture |
| `src/app.ts` | the screen |

## What is Scripture and what is ours

Quotations with a reference are the King James text, word for word, cut only at their ends. A verse is shown after you have done what it tells. The earlier years, the sheep and the cart are ours. The angel is drawn as bare paper: the one thing in the picture the ink does not touch.

An ass sees roughly 340 to 350 degrees with two kinds of cone cells, like a horse. The two inks stand for that; they are a picture of it, not a measurement.
