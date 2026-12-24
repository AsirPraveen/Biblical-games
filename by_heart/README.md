# By Heart

Learn verses of the Bible by heart, a stitch at a time. Each verse has a cross-stitch picture; the longer you keep the verse, the more of it is sewn, and all your pictures together make a sampler you can save.

- A new verse goes in five steps: read it, put some words back, more words, type first letters while seeing them, then from memory.
- It comes back after 1, 3, 7, 16 and 35 days. A few slips bring it back tomorrow. There are no streaks to lose.
- Sixty-three verses in eight sets (King James Version), and your own verses in any language.
- Everything stays on the device. A copy can be saved to a file and brought back.

Made with Alpine.js, TypeScript, canvas and Vite. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev      # http://localhost:8816
npm test
npm run motifs   # draws the stitch pictures again from tools/motifs.mjs
npm run build    # dist/
```

`src/learn.ts` is how learning works, with no screens; `src/store.ts` reads and writes saves; `src/stitch.ts` draws thread; `src/app.ts` and `index.html` are the screens. A test checks every verse word for word.
