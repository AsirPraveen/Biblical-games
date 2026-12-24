# The Scarlet Thread

Type a word and follow it through the whole Bible: 1,189 chapters drawn as one line, rising wherever the word appears.

- Drag along the thread, or use the arrow keys, to read each place.
- Lay up to three words side by side.
- See the first place, the last place, where the word is most common, and the words often found near it.
- Eight trails: one word followed through a few chosen verses, with a plain line at each.
- Keep verses on your cord and copy them.

Everything runs on the device, and after the first visit it works without a connection. No accounts, no tracking, no server.

## Work on it

```
npm install
npm run dev     # http://localhost:8811
npm test
npm run build   # the site is written to dist/
```

`src/engine.ts` finds and counts words and runs in a worker. `src/loom.ts` draws the thread. `src/app.ts` is the page. `src/trails.ts` holds the trails. `npm run pack` rebuilds `src/bible.txt` from the shared text file, which is kept outside this repository.

## The text

King James Version. Counts are of the English text, so they do not show which Hebrew or Greek word lies behind it.

Built with Mithril, D3 scales and shapes, Canvas, TypeScript and Vite. Fonts: Archivo and Archivo Black (SIL Open Font License).
