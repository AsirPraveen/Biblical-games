# The Long Way (working title)

An Exodus RPG where Scripture is the moveset. Part one: Goshen, the Passover,
the Red Sea, Marah and Elim. Part two: manna, the rock, the hill and Mount Sinai
(Exodus 5 to 24). Always landscape and full screen: 19 maps, 17 battles, 23
verses, 13 animals to befriend, 4 shops, 5 hidden stones, 3 shepherd's marks, a
bag and settings. No Firebase, no accounts, works offline.

## Run
```
dart run tool/build.dart        # makes build/index.html, one self-contained page
```
Open `build/index.html` in any browser.

## Check
```
dart test                       # includes a walk through the whole chapter
dart run tool/simulate.dart     # win rates for careful and careless players
dart run tool/build.dart auto   # build/auto.html, a copy that plays itself
```
Plain Dart tools work on this PC even though Smart App Control blocks Flutter's.

## Layout
- `tool/make_world.py`: maps, people, story, goals, animals, shops. Edit this,
  not the file it writes: `python -I tool/make_world.py assets/content/world.json`.
  Script commands are described at the top of `lib/world/story.dart`.
- `assets/content/battle.json`: verses, party, Trials, battles.
- `lib/world/`, `lib/battle/`: all the rules. Pure Dart, no UI.
- `web/`: screens, code-drawn pixel art, synthesised music and sound. `fitApp` in
  `dom.dart` keeps everything landscape, turning the page on an upright phone.
  `land.dart` paints a whole map's ground as one landscape; `scene.dart` draws
  battles and the title; `lib/world/guide.dart` finds the way for tap-to-walk and
  for the goal pointer (each goal's `to` in `make_world.py`).

## Why not Flutter + Flame
That was the first plan. Flutter cannot build on this PC, so every visual change
would have needed a CI run. The rules do not depend on the screen, so moving to
Flame later stays possible.

## Android
`android/` is a small shell with no permissions that shows the page full screen
and passes on the Back button. Every push builds a test app and plays the opening
on a virtual phone (`android/phone_test.mjs`). Download the app from the run's
Artifacts on GitHub. It is signed with a throwaway key and has its own app ID
ending in `.test`; a Play Store release needs a real upload key and a final app ID.
`tool/make_icon.py` draws the icon.

## Rules for content
- Scripture (`@ref|speaker|words`) must match `test/kjv.json` word for word; a
  test checks it. Add new verses there from a trusted King James text.
- Moses speaks only Scripture (tested). God is never drawn as a figure.
- Original game: no other game's names, creatures, art, music or screens.
- Animals are real ones named in the Bible, befriended and never harmed.
- Trials are feelings: never people, never spirits. Nobody dies on screen.
- Elim has twelve wells and seventy palms (tested, Exodus 15:27).
- A map marker must not be a tile character used on the same map.
