# Forty Days

Jezebel has sworn to kill you. Flee with Elijah from Jezreel to Horeb, the mount of God (1 Kings 19). The land is new every time.

A small roguelike in which you never fight, and the whole land is set in type: the hills are printed from the words of the chapter.

- Nothing moves until you do. Tap ground you have seen to walk there, or swipe, or use the keys.
- **Riders** see the red ground. They cannot follow over scree, nor see you in a tree or cave.
- **Sun** costs water. Shadows fall west in the morning and east in the afternoon, and you can walk in them. Night is cool, but lions walk in it.
- **Mantle, cake, water, stone, coals, raven**: what you carry. After each land, take one of three gifts.
- Fall once, and an angel comes: *Arise and eat*. Fall twice, and the flight is over.
- At Horeb come the wind, the earthquake and the fire. And after the fire you must do nothing at all.

Scripture speaks only of a messenger from Jezebel; the riders are imagined. King James Version.

Keys: arrows or WASD, Q E Z C for slants, space to wait, M for the mantle, 1 to 6 for the pouch.

Made with rot.js (maps and sight), Canvas 2D, TypeScript and Vite. No server, no accounts, works offline after the first visit. A flight is saved after every turn.

```
npm install
npm run dev      # http://localhost:8821
npm test
npm run build    # dist/
npx vite-node tools/balance.ts   # sixty flights by the automatic player
```

`src/land.ts` holds the rules (seeded, no drawing), `src/bot.ts` the automatic player, `src/print.ts` the printing, `src/app.ts` the screens.
