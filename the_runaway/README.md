# The Runaway

A story you walk through. A slave called Useful leaves Colossae by night. This is how he came to Rome, and to Paul in chains, and why he went home again with a letter.

- About a quarter of an hour's reading, in five parts and seventeen wall paintings. What you take, whom you tell the truth, and whom you help are remembered, and come back to meet you.
- A running account of what Onesimus owes, until Paul writes "put that on mine account".
- The whole letter to Philemon is read at the door. The story stops where scripture stops: Philemon's answer is not told.
- Touch the picture to look closer. Take back any choice. Your place is kept, and each part can be opened again.
- A note inside the app says what scripture tells and what is imagined, and does not make slavery gentler than it was.

The pictures are painted by code in the manner of Pompeii: flat forms, hatched light and dark, cracked plaster. Scripture: King James Version.

Made with ink (inkjs), Konva, TypeScript and Vite. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev                  # http://localhost:8826
npm test
npm run build                # dist/
npx vite-node tools/ink.ts   # after changing src/story.ink
npx vite-node tools/walk.ts 7   # read one random way through
```

`src/story.ink` is the story, `src/reader.ts` tells it a passage at a time, `src/paint.ts` holds the brushwork, `src/scenes.ts` the paintings, `src/app.ts` the page.
