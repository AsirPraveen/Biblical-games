# Bone to His Bone

A game about Ezekiel 37. A true skeleton stands before you in the valley. You lay the sinews on it, from bone to bone, and let go. Real weight and real joints decide whether the body can bear itself. Then come flesh and skin, "but there was no breath in them."

- Eight postures, from *Look up* to *Upon their feet*, and a page to set and hold a posture of your own.
- Sinews only pull. They run between 23 real attachment places and bend round the joints.
- Any answer that holds is right. Nothing is scripted.
- Works offline. No accounts, no adverts, no tracking. The King James text, word for word.

## Run it

```
npm install
npm run dev      # http://localhost:8832
npm test
npm run build    # dist/
```

## How it is made

TypeScript, Canvas 2D and [planck](https://github.com/piqnt/planck.js) for the physics. No framework.

| File | What it holds |
| --- | --- |
| `src/body.ts` | bones, joints, weights, attachment places |
| `src/sinew.ts` | the path of a sinew, its pull and its turning effect |
| `src/world.ts` | the trial: 480 steps a second, three seconds to hold |
| `src/bodies.ts` | the eight postures |
| `src/stage.ts`, `src/app.ts` | drawing and the game itself |
| `tools/` | the engraving renderer that paints every picture, and the search for the fewest sinews |

`npx vite-node tools/make.ts all` paints the pictures again.

## What is real and what is play

The proportions and shares of weight are an average man's. It is a side view, so it shows one half of the matter. The vision, the word and the breath are Scripture; the eight postures, and matching them to verses from other books, are the game's own. "Fewest" means the fewest our search found.
