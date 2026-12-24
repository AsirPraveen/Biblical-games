# Seven Signs

John's Gospel tells seven signs, "that ye might believe". Here each is a mosaic of glass and gold, and you lay it tile by tile, by reasoning from numbers along the rows and columns.

- Seven pictures, 42 panels: Cana, Capernaum, Bethesda, the loaves, the lake, Siloam, Bethany.
- No guessing, ever. A solver checks that every panel can be reasoned out line by line, and the hint tells you which line to look at and why.
- Each panel brings the next words of the story (King James Version).
- Gold that catches a moving light. Finished pictures can be saved.
- Touch, mouse or keyboard (arrows, number keys, 0 for ground, Backspace).

Made with regl (WebGL), TypeScript and Vite. No server, no accounts, works offline after the first visit. Without WebGL it falls back to plain tiles.

```
npm install
npm run dev      # http://localhost:8818
npm test
npm run make     # draws the pictures again and cuts them into panels
npm run build    # dist/
```

`src/logic.ts` is the puzzle with nothing drawn; `src/gold.ts` is the mosaic shader; `tools/scenes.mjs` draws the pictures; `tools/make.ts` chooses each panel's ground colour and any fixed tiles.
