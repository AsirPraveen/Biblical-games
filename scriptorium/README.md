# Scriptorium

Turn any verse of the Bible into an illuminated page, and lay the gold on it with your own finger.

- All 31,102 verses of the King James Bible. Find one by its place (`1 cor 13:4-7`) or by its words (`still waters`), or browse the books
- Four real traditions, each with its own writing, borders and first letters: Northumbrian knotwork (about 700), a Paris book of hours (about 1400), Byzantine purple and gold (about 550) and Ethiopian harag (about 1450)
- **The page arrives without its gold.** Rub to lay the leaf; then it shines as you move the pointer or tilt the phone. "Lay it all" does it for you
- Twelve small pictures, three sets of inks for each hand, and a border that is never drawn twice the same
- Save as a phone wallpaper, a square, or a 5 by 7 card to print. Keep pages on a shelf on your device
- Works offline. No accounts, ads or trackers

## Run it

```
npm install
npm run dev      # http://localhost:8806
npm test
npm run build    # dist/
```

## How it is made

React, TypeScript, Vite and the Canvas API. No picture files: `src/page.ts` draws each page in three layers (colour, gold, ink line), `src/knot.ts` weaves the knots, `src/emblems.ts` draws the small pictures and `src/leaf.ts` makes the gold catch the light. Ornament is newly drawn in the spirit of each tradition; it does not copy a particular manuscript.

The tests check the text against a second copy, that all verses fit every page shape at a readable size, and that no cord of any knot has a loose end. (`npm test` compares with `../_shared/kjv.json`, which sits beside this folder on the author's computer.)

Fonts: Uncial Antiqua, Grenze Gotisch, Forum, Almendra and Figtree (SIL Open Font License).
