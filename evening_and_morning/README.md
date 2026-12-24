# Evening and Morning

Pray the Psalms under a painted sky. *"Evening, and morning, and at noon, will I pray, and cry aloud: and he shall hear my voice."* (Psalm 55:17)

- A psalm for this morning, noon or evening, one verse at a time in large type
- "How is your heart?": twelve honest answers, each with psalms that speak to it
- Where a psalm says **Selah**, the app stops, the words leave, and the sky opens
- For heavy psalms the sky begins stormy and clears as you pray
- The sky, still water and moon are painted live and follow the real time of day and tonight's moon
- All 150 psalms, and the thirty-day plan from the Book of Common Prayer
- Write a line back to God; it is kept on this device only
- "Read to me", text sizes, calendar reminders for any calendar app
- Works offline. No accounts, ads or trackers

## Run it

```
npm install
npm run dev      # http://localhost:8803
npm test
npm run build    # dist/
```

## How it is made

Svelte 5 and TypeScript with Vite. The sky is one WebGL shader (`src/sky.ts`), drawn about 20 times a second at reduced size to save battery. Sound is made with Web Audio (`src/sound.ts`).

The text is the King James Bible. Three public copies were compared verse by verse and the wording that at least two share was used; `test/psalms.test.ts` checks it against the Project Gutenberg edition and lists the 18 verses where that copy has small slips. Line breaks only happen at the text's own punctuation.

Fonts: Alegreya and Alegreya Sans (SIL Open Font License).
