# Things to Come

One body hangs between two lamps. Turn it until both its shadows come right at once: an old picture on the left wall and, on the right wall, what the New Testament says it was about.

> Which are a shadow of things to come; but the body is of Christ. (Colossians 2:17)

- **Eleven bodies**, from the serpent of brass and the cross to Moses' scroll and the road to Emmaus. Some turn one way, some every way, some hang in parts. Five quiet voices come into tune as you get near.
- **Make your own**: write, draw or choose a picture for each wall, and the body is worked out at once. Turn it, or save it as an STL file for a 3D printer.
- Nothing swaps or fades. Every shadow is cast by the same leaves.

## How it works
Each picture is cut into 260 rows. In every row the dark stretches of one picture are paired with the dark stretches of the other, and a thin curved leaf is laid between each pair, so it covers one stretch from the front and the other from the side. Any pairing gives the same two shadows, so the leaves can be shuffled in depth until nothing can be guessed from the body (`src/sculpt.ts`). For printing, each row becomes a flat layer, and loose pieces are held by thin posts (`src/print.ts`). The room is drawn with plain WebGL 2, no engine (`src/stage.ts`).

Making one object with two shadows is known as shadow art (for example Mitra and Pauly, 2009). Before building, a search for a Bible game or app that uses it found none; that is not proof there is none.

## Told and drawn
Only links the New Testament itself makes are used, and the verse that makes each is shown. The pictures are imagined. Jesus is not drawn as a figure. Scripture is the King James text, checked word for word by a test.

## Run
`npm install`, `npm run dev`, `npm test`, `npm run build`. Pictures live in `tools/draw.ts`; after changing them run `npx vite-node tools/pics.ts`. No server, no accounts, no trackers; works offline once opened.

Not checked: a real phone, sound by ear, a real 3D print.
