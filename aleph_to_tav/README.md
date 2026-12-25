# Aleph to Tav

Learn to write, by hand, the twenty-two Hebrew letters. Psalm 119 has a part for each of them, and every letter here opens with the first word of its own part.

- **Meet** the letter, **trace** it, **write** it from memory, **find** it among its look-alikes. Then it goes into the drawer, on its own potsherd, in your own hand.
- What you write is read as a teacher would read it: "This reads more like Resh. Let the roof run out past the post." It forgives size, place, slant and stroke order.
- Letters come back to be written from memory after 1, 3, 7, 16 and 35 days.
- Words open as you learn their letters: forty-four of them, from *father* to *covenant*.
- The five letters that change at the end of a word have lessons of their own.
- The finished alphabet can be saved as a picture. Nothing you write leaves the device.

Sounds are those of modern Hebrew. Scripture: King James Version.

Made with uhtml, SVG, TypeScript and Vite. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev      # http://localhost:8822
npm test
npm run build    # dist/
npx vite-node tools/look.ts out.png   # the strokes drawn over a Hebrew typeface
npx vite-node tools/hands.ts          # the judge against thousands of made-up hands
```

`src/letters.ts` holds the letters and words, `src/judge.ts` the reading of handwriting, `src/clay.ts` the sherds and the nib, `src/app.ts` the lessons.
