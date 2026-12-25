# Tell the Stars

"Look now toward heaven, and tell the stars, if thou be able to number them." (Genesis 15:5)

You stand by the tents at Hebron under the true sky of about 2000 BC and try to count it. You cannot. Then the stars are given names: 1,132 of Abraham's family, each on one real star, each with the verse that names them. Lines from father to child draw new constellations, and one line leads to the morning.

- **Count.** Sweep a finger over the stars until dawn.
- **Call them by name.** Thirteen seekings lead from Abraham to Isaac, Moses, David, Esther and at last a carpenter of Nazareth. After that the whole sky is open, with a search.
- **The morning star** (Revelation 22:16), and a star on which to write a name of your own.
- Works offline. No accounts, no adverts, no tracking. The King James text, word for word.

## Run it

```
npm install
npm run dev      # http://localhost:8833
npm test
npm run build    # dist/
```

## How it is made

TypeScript and plain WebGL 2 for the sky, Canvas 2D for lines and names. No framework.

| File | What it holds |
| --- | --- |
| `data/family.txt` | the family, written by hand from Scripture, a verse on every line |
| `src/sky.ts` | the earth's axis turned back 4,000 years, the stars' own motions, the horizon at Hebron |
| `src/gl.ts` | the shaders: air, Milky Way, stars, dawn, land |
| `src/view.ts` | the wide-angle view and its way back from page to sky |
| `src/seek.ts` | the thirteen seekings |
| `tools/lay.ts` | sets each person on a star: short lines, few crossings, tribes in the quarters of Numbers 2 |

After a change to the family: `npx vite-node tools/family.ts go`, `npx vite-node tools/lay.ts <seconds> <seed>`, copy the result you like to `data/laid.json`, then `npx vite-node tools/pack.ts`.

## What is true and what is ours

The stars, their colours, their brightness and their places over Hebron are computed from the Hipparcos catalogue. The names and the lines between them are from the Bible; a dotted line means someone between is not told. Which person has which star is our own drawing. The morning star is set where it would rise before that dawn, not worked out from the planet's true place. Genesis gives no date for the night.

Star data: [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn, BSD licence (`public/stars-licence.txt`).
