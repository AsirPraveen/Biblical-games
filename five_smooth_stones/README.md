# Five Smooth Stones

The story of David and his sling (1 Samuel 16 and 17), played inside one long embroidered tapestry.

- **One touch.** Press and hold to whirl the sling; red stitches show where the stone would go. Let go to throw.
- Seven scenes: gourds on posts, straying sheep, the lion, the bear behind the rocks, the king's armour, choosing stones from the brook, and the valley of Elah
- Each scene starts as a pencil sketch. Finish it and a needle sews it in colour
- At the end, save the whole tapestry as a picture
- The long watch: an endless night guarding three lambs
- A slower sling and a full aiming line for anyone who wants them; touch, mouse or keyboard
- Works offline. No accounts, ads or trackers

## Run it

```
npm install
npm run dev      # http://localhost:8805
npm test
npm run build    # dist/
```

## How it is made

Phaser 3, TypeScript and Vite. There are no picture files: `src/art.ts` lays every thread on a canvas when the game opens, in the manner of the Bayeux Tapestry. The rules (`src/rules.ts`) know nothing about drawing, and `src/bot.ts` plays every scene in the tests to prove that it can be won. Music and sounds are made with Web Audio.

Verses are the King James Bible, checked word for word by `test/words.test.ts`.

Fonts: Uncial Antiqua and Grenze (SIL Open Font License).
