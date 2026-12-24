# Two Spies

A quiet puzzle game about Joshua 2. Two men are in Jericho by night, and the king knows. They always step together: one swipe moves both, unless a wall holds one back. Get both to the red rings without ending a step where a guard will look.

- 24 streets in four chapters, from Joshua's order to the scarlet cord. Longest answer: 32 steps.
- Nothing is luck and nothing is timed: the yellow squares show where every guard will look next.
- Guards that stand, turn or walk; flax to hide in; undo as far as you like; a hint that always knows the way on.
- Swipe, arrow keys (space waits, Z goes back). King James Version.

Made with Zdog (round pseudo-3D on canvas), TypeScript and Vite. No server, no accounts, works offline after the first visit.

```
npm install
npm run dev      # http://localhost:8817
npm test
npm run build    # dist/
npx vite-node tools/make.ts 7   # looks for a new street 8, about 25 seconds
```

`src/rules.ts` is the whole game with no drawing. `src/solve.ts` looks at every way there is, so the "fewest steps" shown is truly the fewest; it also gives the hints and chose the streets. `src/view.ts` draws.
