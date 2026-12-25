# Who Touched Me

"For she said, If I may touch but his clothes, I shall be whole." (Mark 5:28)

Mark 5:21–43, seen from under the veil of the woman in the crowd. She keeps her eyes down, so you see what she saw: hems, feet, the ground. The words of the story are written on the veil itself.

- **Twelve years of one street.** Hold where you want to walk (or use the arrow keys) and touch nobody. Each year people draw further aside, the veil hangs lower, and the colour goes out of things. The coins on its edge are the money for the physicians.
- **The crowd.** Now you must push in among the very people you avoided. You cannot see him. You can see which way the feet point.
- **The touch.** Hold to reach the fringe.
- **"Tell him."** What she tells is made of what you really did.
- Then the veil is lifted.

Nobody can lose. Works offline. No accounts, no adverts, no tracking.

## Run it

```
npm install
npm run dev      # http://localhost:8839
npm test
npm run build    # dist/
```

## How it is made

TypeScript and raw WebGL 2, no libraries, no picture or model files. Every garment is one bent sheet of cloth, shaped in the vertex shader.

| File | What it holds |
| --- | --- |
| `src/story.ts` | the twelve years, the words, and which of them are Scripture |
| `src/crowd.ts` | how people walk, draw aside, press, and stand round |
| `src/shaders.ts` | cloth, weave, stone, sky, the veil, the hands |
| `src/view.ts` | the street, shadows, and what need not be drawn |
| `src/app.ts` | the scenes |
| `src/play.dev.js` | plays the story by itself, for checks only; not in the build |

It draws at a lower resolution on slow devices.

## What is Scripture and what is ours

Words with a reference are the King James text, unchanged, cut only at their ends. Her street, her coins, and that she knew the ruler's daughter are ours. The Bible says only that the girl was twelve, and that the woman had been ill twelve years. The physicians' cures are from the Talmud (Shabbat 110a–b), written down some centuries later. The face of Jesus is never shown.
