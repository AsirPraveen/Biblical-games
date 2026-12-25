# The Potter's House

"Arise, and go down to the potter's house" (Jeremiah 18:2). Shape clay on a turning wheel with your finger, paint it, fire it, and fill the shelf.

- **Shape.** Drag the side of the clay out or in, drag up to raise the wall. The amount of clay never changes, so a bigger vessel has a thinner wall. Haste on a thin wall spoils it: "the vessel that he made of clay was marred in the hand of the potter: so he made it again."
- **Match.** Twelve vessels from scripture, each with its outline and its verse: Gideon's bowl, a cruse for Elisha's salt, Rebekah's pitcher, the jar for Jeremiah's deed, the potter's earthen bottle...
- **Paint.** Hold the brush still for a ring, move it for a wave, or stop the wheel and draw.
- **Fire** it, and set it on the shelf. After the first vessel there is free work with no outline.

Keyboard, at the wheel: arrows raise, lower, widen and narrow; W and S move the hand up and down.

The shapes are the game's own; scripture names the vessels but does not describe them. Scripture: King James Version.

Made with PicoGL (WebGL2), RE:DOM, TypeScript and Vite. The vessel is a turned surface built on the graphics card, and its shadows are found by walking toward the window through its own profile. No pictures are loaded. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev      # http://localhost:8824
npm test
npm run build    # dist/
npx vite-node tools/balance.ts   # a calm, a quick and a hasty potter at every vessel
```

`src/clay.ts` holds the clay and the vessels, `src/bot.ts` the made-up potter, `src/room.ts` the light, `src/app.ts` the screens.
