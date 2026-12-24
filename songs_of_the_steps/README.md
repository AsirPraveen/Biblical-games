# Songs of the Steps

A music game of the fifteen Songs of Degrees (Psalms 120 to 134), the songs of the road up to Jerusalem. The words of each psalm are the notes. Play them in time, and every note lights a few panes of a stained-glass window.

- **Fifteen songs, fifteen windows**, on a stair that climbs from the tents of Kedar to the house of the LORD by night.
- **Three ways to play.** Walk: one touch, on the strong beats. Sing: two hands, on the words. Dance: every word, and the drum. You can also just listen.
- **Nobody loses.** A window keeps the most light you have ever given it.
- **Timing** helps with headphones and phones that sound late.

Controls: tap the left half for low notes and the right half for high ones, or use F and J. Hold long notes. Escape pauses.

## How it is made

- Lit, TypeScript, WebGL2 and Web Audio, built with Vite.
- `src/songs.ts` holds the words with their stresses marked. `src/music.ts` sets them to beats and writes a melody in one of six modes. `src/sound.ts` makes the strings, flute, drum and voices from numbers and records the whole song before it starts, so it never drifts.
- `src/scenes.ts` paints the scenes, `src/glass.ts` cuts them into leaded panes and lights them with a shader.
- No server and no accounts. Progress stays on the device. It works offline after the first visit.
- Words are from the King James Version, and a test compares every line with the full text. The tunes and the travellers are new.

## Commands

    npm install
    npm run dev
    npm test
    npm run build
