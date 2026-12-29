# One by one: Bible games and apps

The user asked for this on 25 Dec 2026: build new Bible games and apps one at a
time, each in its own folder here with its own GitHub repo, finished completely
before the next, until the usage limit is reached. If the 5-hour limit stops the
work, carry on when it resets. They plan to press "Reset for free" themselves
before 13:29 IST on 25 Dec 2026 (they typed "dec 15"; the card says Dec 25).
Never press that button for them.

**Since 29 Dec 2026 everything is in ONE private repo, `AsirPraveen/Biblical-games`, whose top is this
folder** (the user had too many repos). No new repo per project: a new project is a new folder, sent
with `_shared/ship.sh`. The repo links in the table below no longer work: those repos were deleted on 29 Dec (user said yes). Old git data:
`D:\apps\Biblical games - old git backup`. Old and new commit numbers: `_shared/commit-map.tsv`.

**One shared `node_modules` at the top (npm workspaces), never one per project.** A new project: write
its package.json, add its folder to "workspaces" in the top package.json, run `npm install` at the top.
Do not copy node_modules or package-lock.json into it. Run things from inside the folder as before.

## What the user wants from each one
Complete, high quality, unique, attractive, biblical, optimised, visually rich,
easy to use, top-level UI/UX. Every project must differ in approach, stack, genre, type,
timeline (Bible period), art, style and category.

## New direction (user, 25 Dec 06:57), from project 28 on
"Show your full potential... do the most best... unique ones, that need to be developed first in
the world by us only. Think, anticipate, do discovery, invention." So: fewer projects, far more
work in each. Before building: write down several candidates, SEARCH for whether each exists
already (apps, sites, papers), choose the one with a new core idea (not a new skin on an old
genre), and prove the core idea with a small working test first. Never claim "first in the
world"; say what was searched and that nothing like it was found.

## Rules
- One at a time. Do not start the next until the current one passes "Done".
- Quality before quantity. Never spend usage for its own sake: use spare effort on
  testing and polishing, not filler.
- Free only: no backend, no paid services, works offline, no accounts, no trackers.
- Original names, art and music. No copied games. Check the name is not already a
  well-known app. All names are working titles until the user confirms.
- Scripture is the King James text, word for word, checked by a test against a verse
  file in the project. Take verses from `_shared/kjv.json` (all 66 books, Project
  Gutenberg edition, keys like "Psalms 23:1"). bible-api.com drops or changes words in
  places (it lost "me" in Psalm 57:3), so do not use it alone. Gutenberg also has small
  slips (LORD printed "lord", a few commas): if a verse looks odd, compare a second copy.
  Invented lines are never shown as Scripture. God is never drawn as a
  figure. No gore. The About page says what is invented.
- Accessibility: keyboard, touch, reduced motion, readable contrast, saves locally.
- Do not touch: `the_long_way`, `pilgrims_path`, `downloads`, or the user's other repos.

## Tools on this PC
- Node 20, npm, Python 3.11 (run with -I), Java 21, Dart (D:\tools\flutter\bin).
  Vite 5, TypeScript, Svelte, three, esbuild and rollup were tried and work.
  Flutter builds are blocked by Smart App Control (do not change that setting).
- GitHub: `export GH_TOKEN=$(gh auth token -u AsirPraveen)` for every gh command (the default
  login is another account). In each repo: `git config user.name AsirPraveen` and
  `git config user.email asir3praveen@gmail.com`. New repos are PRIVATE.
  Commit trailer: `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`
- GitHub Actions minutes for private repos are limited and mostly used this month:
  no CI in new repos for now. Test here.
- Preview: servers go in `D:\apps\Biblical games\.claude\launch.json` (preview_start by
  name), a new port each from 8801. Use the built-in browser. Never open or clear
  127.0.0.1:8792 or localhost:8792: the user's own saved game is there.

## Done means
1. Plays or works from start to finish, with beginning, middle and end.
2. Rules covered by automated tests, all passing; Scripture test passing.
3. Seen in the browser on a phone size and a desktop size, no console errors.
4. Production build works offline as an installable web app (manifest, icon, service worker).
5. README, committed and pushed in its own folder of the one repo.
6. Its line below updated, with anything not checked written down honestly.

## Projects
| # | Folder | What | Bible period | Genre | Stack | Art | Status |
|---|---|---|---|---|---|---|---|
| 1 | two_by_two | Fit the animals into the ark | Flood (Genesis 6-9) | Cosy packing puzzle | TypeScript + SVG, Vite | Cut-paper collage | DONE 25 Dec 01:25, github.com/AsirPraveen/two-by-two (private). Not checked: a real phone, music by ear |
| 2 | evening_and_morning | Pray the Psalms under a living sky | David's psalms | Calm prayer app | Svelte 5 + WebGL shader | Painted skies, large type | DONE 25 Dec 01:30, github.com/AsirPraveen/evening-and-morning (private). Not checked: a real phone, sound by ear, read-aloud voice |
| 3 | fifty_two_days | Rebuild Jerusalem's wall | Nehemiah, after exile | 3D building strategy | three.js | Low-poly miniature city | DONE 25 Dec 01:48, github.com/AsirPraveen/fifty-two-days (private). Not checked: a real phone, sound by ear |
| 4 | five_smooth_stones | David's sling | Judges to kings | Physics arcade | Phaser | Woven tapestry | DONE 25 Dec 02:00, github.com/AsirPraveen/five-smooth-stones (private). Not checked: a real phone, sound by ear |
| 5 | scriptorium | Letter and gild a verse, export a picture | Early church | Creative tool | React + Canvas | Illuminated manuscript | DONE 25 Dec 02:10, github.com/AsirPraveen/scriptorium (private). Not checked: a real phone, tilt, the share button, sound by ear |
| 6 | before_the_wreck | Paul's voyage to Rome | Acts 27 | Survival story, choices | Preact | Black and white woodcut | DONE 25 Dec 02:23, github.com/AsirPraveen/before-the-wreck (private). Not checked: a real phone, sound by ear |
| 7 | ten_lamps | Carry light through the dark | Parables of Jesus | Light puzzle | Vue | Glowing silhouettes | DONE 25 Dec 02:36, github.com/AsirPraveen/ten-lamps (private). Not checked: a real phone, sound by ear |
| 8 | the_fiftieth_year | Sow, reap, buy and redeem fields until the Jubilee | Judges, Ruth (Leviticus 25) | Board game for two or against the computer | SolidJS + Canvas | Byzantine floor mosaic | DONE 25 Dec 02:45, github.com/AsirPraveen/the-fiftieth-year (private). Not checked: a real phone, sound by ear |
| 9 | songs_of_the_steps | Play the fifteen Songs of Degrees, light the windows | Pilgrim feasts (Psalms 120-134) | Rhythm music game | Lit + WebGL2 + Web Audio | Stained glass | DONE 25 Dec 03:02, github.com/AsirPraveen/songs-of-the-steps (private). Checked by measurement: loudness, clipping, string tuning. Not checked: a real phone, the music by ear, the tap-along timing test |
| 10 | the_scarlet_thread | Follow any word through all 1,189 chapters | The whole Bible | Word explorer (reference app) | Mithril + D3 + Web Worker | Modernist print, scarlet and black | DONE 25 Dec 03:10, github.com/AsirPraveen/the-scarlet-thread (private). Counts checked against a slow count. Not checked: a real phone |
| 11 | for_such_a_time | Win the king's ear before the lot falls | Esther, Persia about 480 BC | Two-ended card game (tricks) | VanJS + GSAP + SVG | Persian miniature | DONE 25 Dec, github.com/AsirPraveen/for-such-a-time (private). Not checked: a real phone, sound by ear; chapters 1, 2, 4, 5, 7, 8 played by the tests and self-play, not one by one in the browser |
| 12 | three_hundred | Rout a camp at night with torches, jars and trumpets, without a fight | Gideon, Judges 7 | Crowd-herding tactics | AssemblyScript (WebAssembly) + WebGL2 | Embers and firelight on black hills | DONE 25 Dec, github.com/AsirPraveen/three-hundred (private). 60 frames a second with 3,500 people on this PC. Not checked: a real phone, sound by ear; nights 1, 6 and 12 seen in the browser, the others played by the tests |
| 13 | seven_and_seven | Boats, storehouses and grain on the Nile: seven years of gathering, seven of giving out | Joseph, Genesis 41-47 | Logistics (routes on a map) | PixiJS 8 | Egyptian tomb painting | DONE 25 Dec, github.com/AsirPraveen/seven-and-seven (private). First year of land 1 played by real drags, all four lands run through in the browser or tests with the automatic steward. Not checked: a real phone, sound by ear, a whole land played by hand |
| 14 | the_great_fish | You are the great fish: carry Jonah three days and nights to dry land | Jonah, about 760 BC | One-button momentum swimmer | Kontra.js + Canvas 2D | Japanese woodblock print | DONE 25 Dec, github.com/AsirPraveen/the-great-fish (private). Stretch 1 played whole by touch events at phone size; the other five swum by the automatic swimmer and looked at; open sea and ending opened. 60 frames a second on this PC. Not checked: a real phone, sound by ear, how hard it feels to a person |
| 15 | by_heart | Learn verses by heart; each becomes a stitched picture on your sampler | Law to letters (sixty verses) | Learning app (spaced practice) | Alpine.js + Canvas | Cross-stitch on linen | DONE 25 Dec, github.com/AsirPraveen/by-heart (private). A verse learned through all five steps by taps at phone size, a day's three verses said by keys, own verse added and removed. Not checked: a real phone, spoken reading by ear, saving the picture and copy files in the browser |
| 16 | two_spies | One swipe moves both spies; get them through Jericho unseen | Joshua 2, Rahab | Stealth puzzle (turns) | Zdog | Round toy 3D, moonlit colour blocks | DONE 25 Dec, github.com/AsirPraveen/two-spies (private). Every street played through in the browser by script; 34 tests. Not checked: real phone, sound by ear, how hard the streets feel to a person |
| 17 | seven_signs | Lay seven gold mosaics by number clues | John 2-11, Jesus' signs | Picture logic puzzle | regl (WebGL) + TypeScript | Byzantine gold mosaic | DONE 25 Dec, github.com/AsirPraveen/seven-signs (private). All 42 panels played in the browser by script, one finished by hints alone; 50 tests; 60 fps. Not checked: real phone, sound by ear, saving the picture |
| 18 | gihon | Dig the spring into Jerusalem before Assyria comes | Hezekiah, 2 Kings 20, 2 Chronicles 32 | Digging puzzle with flowing water | twgl (WebGL2) + own cellular water | Copperplate engraving, one blue | DONE 25 Dec, github.com/AsirPraveen/gihon (private). All 12 plates won in the browser by scripted drags, a wrong way lost; 32 tests; 60 fps. Not checked: real phone, sound by ear |
| 19 | sheshach | Break the ciphers of the exile, verse by verse | Babylon: Jeremiah, Daniel, Ezekiel, Psalm 137, Ezra | Cryptogram word puzzle | Hyperapp + SVG | Blue glazed brick, Ishtar Gate (relief lions, bulls, dragons) | DONE 25 Dec, github.com/AsirPraveen/sheshach (private). All 30 verses broken in the browser by script, one by hints alone; 9 tests. Not checked: real phone, sound by ear |
| 20 | forty_days | Elijah flees Jezebel to Horeb; a new land every time | Divided kingdom, 1 Kings 19 | Roguelike (turns, chance-made maps) | rot.js + Canvas 2D | Letterpress wood type: hills printed from the words of the chapter | DONE 25 Dec, github.com/AsirPraveen/forty-days (private). 17 tests; the automatic player finishes about 7 to 8 flights in 10; taps, swipes, keys, stone, mantle, both falls and the ending worked in the browser. Not checked: real phone, sound by ear, a whole flight by a person |
| 21 | aleph_to_tav | Learn to write and read the 22 Hebrew letters; keep the alphabet in your own hand | Ezra and the scribes, Psalm 119 | Language learning (handwriting) | uhtml + SVG nib | Iron ink on terracotta potsherds | DONE 25 Dec, github.com/AsirPraveen/aleph-to-tav (private). All 27 letter lessons, a review of 12 and a reading round done in the browser with scripted pen strokes; 14 tests. Not checked: real finger or pen on a phone, sound by ear, the saved picture by eye; words and sounds are from my own knowledge, worth a look by a Hebrew reader |
| 22 | cast_the_net | Fish the Sea of Galilee by night with a cast net; then the dawn of John 21 | Gospels: Luke 5, Matthew 13, John 21 | Fishing, calm action | OGL (WebGL points) | Pointillism: everything is dots of paint | DONE 25 Dec 05:55, github.com/AsirPraveen/cast-the-net (private). One whole night fished in the browser by scripted taps, the other nights shortened, seventh night and ending seen whole; 11 tests; 60 fps; works with server off. Not checked: real phone, sound by ear |
| 23 | the_potters_house | Shape clay on the wheel with a finger; paint it, fire it, fill the shelf | Jeremiah 18, about 605 BC | Sculpting and craft | PicoGL (WebGL2) + RE:DOM | Real window light in a dark workshop, like an old Dutch still life | DONE 25 Dec 06:10, github.com/AsirPraveen/the-potters-house (private). All 12 vessels shaped, painted and fired in the browser by scripted drags; a pot marred, free work made and broken; 10 tests; 60 fps; works with server off. Not checked: real phone, a person's own hand on the clay, sound by ear |
| 24 | from_the_beginning | Put Bible events in order on one line; alone, daily, or passing the phone round | Genesis to Revelation | Timeline card game (family, quiz) | Inferno + SVG | Isotype pictograms: flat inks on yellow | DONE 25 Dec 06:20, github.com/AsirPraveen/from-the-beginning (private). Solo run, daily twelve, a three-player match and dragging all done in the browser by script; 11 tests; works with server off. Not checked: real phone, sound by ear; the order of events was set by hand and is worth a teacher's look |
| 25 | the_runaway | You are Onesimus: from Colossae to Rome, to Paul in chains, and home again with a letter | Letters of Paul, about AD 60 (Philemon, Colossians 4) | Branching story (interactive fiction) | inkjs (ink script) + Konva or plain Canvas | Pompeian wall painting: red, black and ochre panels, cracked plaster | DONE 25 Dec 06:31, github.com/AsirPraveen/the-runaway (private). 400 random ways through reach the end in tests; one way read through in the browser; 6 tests; works with server off. Not checked: real phone, sound by ear |
| 26 | the_way_of_the_plain | Ahimaaz's race: outrun the Cushite from the wood of Ephraim to David at Mahanaim | David, about 975 BC (2 Samuel 18) | Runner (pace, breath, leaps) | Excalibur.js (WebGL) | 1930s travel poster: flat screenprint inks, grain | DONE 25 Dec 06:46, github.com/AsirPraveen/the-way-of-the-plain (private). All five stages and the ending run in the browser with the automatic runner; touch and keys tried by script; 9 tests; 60 fps; works with server off. Not checked: real phone, sound by ear, difficulty in a person's hands |
| 27 | the_pattern | Raise the tabernacle piece by piece from the words of Exodus 40, then walk in from the gate to the ark | Moses at Sinai, Exodus 25-40 | 3D builder and guided walk (learning app) | Babylon.js | Architect's blueprint: white line on blue, washed with gold, purple and scarlet | DONE 25 Dec 07:03, github.com/AsirPraveen/the-pattern (private). All 16 steps done by dragging in the browser by script; walk and ending seen; 9 tests; works with server off; no console errors. Not checked: a real phone, sound by ear, frame rate on a weak phone |
| 28 | things_to_come | Turn one body between two lamps until its two shadows come right at once: an Old Testament picture on one wall, what the New Testament says it meant on the other. Workshop: make your own and download it for 3D printing | Whole Bible (types and fulfilments) | NEW IDEA: two-shadow sculpture puzzle and maker | Raw WebGL2, no engine; own geometry maths; TypeScript | Plaster room, lamplight, gilded leaves | DONE 25 Dec 07:20, github.com/AsirPraveen/things-to-come (private). 30 tests; first body played through in the built version with the server off (using its help button); turning by drag tried by script on two bodies; six reveals, hall, workshop (write, draw, choose), print page and ending seen; phone, landscape, desktop; about 11 ms a frame on this PC's Intel graphics; no console errors. Not checked: a real phone, sound by ear, a real 3D print, difficulty in a person's hands |
| 29 | fitly_spoken | A strip of Scripture you fold, pleat or roll until every word that comes back touches itself and turns to gold: mirror (chiasm) = fold, steps = pleats, refrain = roll. Also: any passage of the Bible, finds made by searching all of it, strips to print and fold by hand | Whole Bible (its poetry) | NEW IDEA: the shape of a text as something you do to paper | TypeScript + own paper engine (WebGL2) | Silver leaf and white paper in daylight, words in gold | DONE 25 Dec 07:40, github.com/AsirPraveen/fitly-spoken (private). 36 tests; all 25 strips played by scripted taps in the browser; any passage, finds, print sheet, ending seen; phone, landscape, desktop; about 6 ms a frame; works with the server off; no console errors. Not checked: a real phone, sound by ear, a real printer |
| 30 | every_man_heard | Babel: your builders' words drift by real sound laws until you cannot follow them. Pentecost: three sister tongues say one verse; find which laws they share and which are one people's own, undo them, and each hears it plain. Toy: scatter your own words | Genesis 11 and Acts 2 | NEW IDEA: comparative-linguistics puzzle with arcade first act | TypeScript + SVG + Motion | Mid-century gouache picture book | DONE 25 Dec 07:57, github.com/AsirPraveen/every-man-heard. 17/17 tests, offline proof, three sizes; voices not heard by ear, no real phone |
| 31 | bone_to_his_bone | Ezekiel's valley: join a true skeleton, lay sinews from bone to bone, let go, and real physics shows whether the body holds itself up. No breath in it till the word is spoken; the army grows | Ezekiel 37 | NEW IDEA: anatomy + rigid body physics | TypeScript + planck + canvas | Drawing on blue paper: ink, white heightening, red chalk | DONE 08:19, pushed (bone-to-his-bone, private). 17/17 tests; 3 sizes; a body raised with the server off. Not checked: real phone, sound by ear |
| 32 | tell_the_stars | The true sky over Hebron about 2000 BC: try to count it until dawn, then call 1,132 of Abraham's family by name, each on one real star with a verse; the lines make new constellations; the morning star rises under Joseph; write a name on a star | Genesis 15:5 | NEW IDEA: real astronomy + genealogy | TypeScript + WebGL 2 | True night sky, camp and dawn | DONE 25 Dec 08:44, pushed (tell-the-stars, private). 15/15 tests; 13 seekings played by script; 3 sizes; works with the server off. Not checked: real phone, sound by ear |
| 33 | a_just_weight | Hanging mobiles: every beam must lie level, but a piece weighs what Scripture says it is worth, not what it looks (herbs with love outweigh the ox, two mites a treasury). Grief is shared, a burden cast up out of the picture, nations move nothing. Last room: hang your own burdens, then the weight of glory. Workshop | Proverbs 11:1, 15-22; Mark 12; 2 Corinthians 4:17 | NEW IDEA: worth as weight, real lever physics | TypeScript + Canvas 2D, no libraries | Mid-century gallery mobile: painted sheet metal, window light and shadow | DONE 25 Dec, pushed (a-just-weight, private). 13/13 tests; all 28 solved by scripted real drags; 3 sizes; first mobile hung with the server off. Not checked: real phone, sound by ear |
| 34 | with_what_measure | Hold to pour, let go to stop: the same measure sells grain by day, sentences strangers at night, and is poured back on you, because the cases were your own deeds in disguise; then mercy, the paint returns to the stone, and another morning | Matthew 7:2; 2 Samuel 12; Matthew 18; Luke 6:38 | NEW IDEA: judging yourself unknowingly, one gesture for everything | TypeScript + raw WebGL 2, no libraries | Carved limestone relief under a moving sun and lamp, old paint coming back | DONE 25 Dec 09:22, pushed (with-what-measure, private). 14/14 tests (256 mixes of choices all reach the end); whole story played by script with real pointer and key events at 390x844, 844x390 and 360x640, screens looked at in 1280x800 too; 45 files kept, first sale made with the server off; 6-10 ms a frame on Intel UHD. Not checked: real phone, sound by ear |
| 35 | she_saw | You are Balaam's ass: 340 degree sight in two colours, a rider whose will comes only through two reins. Learn to obey him over the years, then turn aside, press the wall, lie down, because you see the angel and he does not. Your buttons become words. Then your own recorded ride from his seat, in three colours | Numbers 22:21-35 | NEW IDEA: animal's-eye ride, disobedience as faithfulness, recorded path shown back | TypeScript + raw WebGL 2, no libraries | Risograph print: blue and yellow halftone, bare paper for the angel, red only in his eyes | DONE 25 Dec 09:34, pushed (she-saw, private). 13/13 tests; whole story played by script with real touch and key events at 390x844 and 844x390, screens looked at in 1280x800 too; 10 files kept, first ride finished with the server off; about 9 ms a frame. Not checked: real phone, sound by ear |
| 36 | still_small_voice | Picture and words float in real water: touch scatters the ink, stillness gathers it, and the page turns by itself. The storms are shouting app buttons: answer them and they last longer. The voice is so faint it can only be read while nothing moves. Then 7,000 people, counted, come up under your hand. Also a quiet timer with one verse | 1 Kings 19 | NEW IDEA: a game whose only skill is stillness | TypeScript + raw WebGL 2 fluid that carries displacement, not colour | Sumi ink on paper, one seal red | DONE 25 Dec 09:48, pushed (still-small-voice, private). 15/15 tests; whole story played by script at 390x844, 844x390 (from the bread on) and 360x640 with nothing overflowing; 1280x800 looked at; 9 files kept, first five pages with the server off; about 5 ms a frame. Not checked: real phone, sound by ear |
| 37 | handfuls_on_purpose | You lead Boaz's reapers through a real 3D barley field; nothing stops you reaping it all, but what is left standing, forgotten or let fall is what the people by the road carry home. The evening tells you, not the game. Ruth on day 4; the last words are what was written down | Ruth 2; Leviticus 19:9-10; Deuteronomy 24:19; Ruth 4; Luke 2:8 | NEW IDEA: a harvest game about what you leave | TypeScript + raw WebGL 2, about 70,000 stalks, no libraries | Low golden sun over barley, to starlight | DONE 25 Dec, pushed (handfuls-on-purpose, private). 15/15 tests; all five days played by script at 390x844 (touch events) and 844x390 (keys), days 1, 4, 5 and the end at 360x640, nothing overflowing; looked at 1280x800; 10 files cached, day 1 finished with the server off; about 14 ms a frame at worst (1280x800). After the offline proof only the About page's small-phone style changed. Not checked: real phone, sound by ear. Nearest found: Wheat Make Dark the Night (itch), Harvest (board game) |
| 38 | who_touched_me | Seen only from under her own veil: hems, feet, ground. Twelve years down one street touching nobody, then push through the crowd to the fringe; colour comes back; tell him all the truth (made of your own counts); the veil is lifted; the girl of twelve gives you her hand | Mark 5:21-43; Luke 8:40-56; Numbers 15:38 | NEW IDEA: a game seen at hem height, where touch is first avoided and then sought | TypeScript + raw WebGL 2, draped cloth in the vertex shader, no libraries | Madder-red wool, coins, woven stripes in low sun | DONE 25 Dec 13:06, pushed (who-touched-me, private). 8/8 tests; whole story played by script at 390x844 (touch) and 844x390 (keys), years 9 to 12 and the rest at 360x640, no text overflowing; looked at 1280x800; 9 files cached, first year began with the server off. Not checked: real phone, sound by ear; frame cost about 30-41 ms in the hidden pane on Intel UHD, lowers its resolution on slow devices |

## Log
- 25 Dec 00:55: plan written. 5-hour limit at 11%, weekly at 19%.
- 25 Dec 01:25: Two by Two finished and pushed. Lessons: launch.json entry `built` serves a dist folder on 8800 (change its folder); test offline by stopping that server and reloading; copy the offline plugin from two_by_two/vite.config.ts; `sharp` makes the PNG icons.
- 25 Dec 01:35: project 2 is Evening and Morning (Selah is already an app name). Psalm text merged from three editions.

## Design notes: project 5, scriptorium (port 8806)
- React + Canvas (Vite, TypeScript). Any verse of the 66 books (load `_shared/kjv.json` as a separate asset), find by reference or words, a short list of loved verses.
- Four historical hands, each with its own font, page colour and drawn-in-code ornament, different every time (seed): Insular knotwork (about 700-800), Gothic ivy-leaf Book of Hours (about 1400), Byzantine purple with gold and silver letters (6th century), Ethiopian harag interlace.
- The unique part: the page arrives without its gold. You lay the gold leaf by rubbing with a finger, then it shines as you tilt or move. "Gild it all" for anyone who does not want to rub.
- Choose inks (lapis, vermilion, malachite, purple), shape (phone wallpaper, square, card to print), save PNG, share, keep a shelf of finished pages on the device.
- Calm dark lapis workspace round a bright page. Tests: verse finder, line breaking keeps every word, all 31102 verses fit in every shape, knot grid.
- Reuse: vite.config.ts offline plugin, .gitignore, tsconfig from two_by_two; test verses from kjv.json. Use the `built` server for the offline check (its folder is set in .claude/launch.json).
- Next after that: 6 before_the_wreck (port 8807), 7 ten_lamps (port 8808).

## Design notes: project 6, before_the_wreck (port 8807)
- Preact + Canvas. You are Julius the centurion (Acts 27). Fourteen nights: share your gangs of men between helm, bailing, cables, rest and sitting with Paul; four gauges (ship, hold, strength, hope); a woodcut ship cut open in a moving woodcut sea, ink and paper with one red.
- Story beats with choices between the nights, each with its verse; after a choice, "In Acts" says what really happened. Invented beats are marked as imagined. The end is always the true one: ship lost, all 276 saved. A lost night is tried again, with a little help.
- Climax: ride the great waves on to the shore (one-tap timing), then 276 counted ashore.
- Fonts IM Fell. Bots in tests prove that every night can be won and that care matters.

## Design notes: project 7, ten_lamps (port 8808)
- Vue 3 + SVG. A new logic puzzle: lamps stand at fixed places; the drops of oil you pour into a lamp are how many squares it shines in all four directions (walls stop light). Light every marked stone, keep sleepers dark, numbered posts count the lamps whose light touches them, the jar holds only so much oil.
- Drag light out of a lamp, or tap to add a drop. Every puzzle has one answer and can be reasoned out with no guessing (the solver in src/puzzle.ts explains its steps, and the hint button uses it).
- 5 chapters of 8, each a parable of light with one new rule: the lost coin (Luke 15:8), the friend at midnight (sleepers, Luke 11:7), the waiting servants (numbers, Luke 12:35-36), the lamp on a stand (shuttered lamps that shine only some ways, Matthew 5:15), the ten virgins (all rules, ten lamps, Matthew 25). Plus one new puzzle each night (from the date).
- Look: black paper-cut silhouettes in front of glowing colour, a different night sky per chapter; warm light. Levels made by tools/make.ts into src/levels.json.
- Ideas after that (choose what differs most): 8 a Kotlin/Java-free text or audio app? e.g. "Forty Years" (roguelike in Rust/WASM if a toolchain exists), "The Upper Room" (memory/meal), "Jubilee" (board game for two on one phone), "Hallel" (rhythm), "Berean" (word study tool). Decide after 7.

## Design notes: project 8, the_fiftieth_year (port 8809)
- A sowing game (the old mancala family) with new rules from Leviticus 25. Ring of 14 fields, seven for each house (Olive, Pomegranate). Each turn is a year. Sow a field's grain one by one round the ring. If the last grain fills a field to the harvest number you reap it, but leave one for the poor (Leviticus 23:22). If it falls in a neighbour's empty field you may buy it; the price falls as the Jubilee comes near (25:15-16). A lost field can be redeemed at the fair price (25:25-27). Every seventh year the land rests and grows by itself. In the fiftieth year every field goes home, with the grain in it. Most grain wins.
- src/rules.ts (pure), src/mind.ts (search), balance by self-play, mosaic made of drawn tesserae, lyre and ram's horn sounds.
- Ideas after that: "Hallel" rhythm (PixiJS, temple Levites), "Forty Years" roguelike, "Berean" word tool.

## Design notes: project 9, songs_of_the_steps (port 8810)
- Psalms 120 to 134, one window each. The words themselves are the notes: src/songs.ts marks stresses (*), src/music.ts sets them to beats and writes a melody in a mode, src/sound.ts renders the song (plucked strings, flute, frame drum) into one buffer so it stays in time.
- Every note you play lights panes of a stained-glass window (src/glass.ts: painted scene, split into panes, WebGL2 light). No losing. Three ways to play: Walk (stresses, one touch), Sing (syllables, two hands), Dance (all, with drum). Also Listen. Timing setting for slow headphones.
- Home is a stair of fifteen windows.

## Design notes: project 10, the_scarlet_thread (port 8811)
- Not a game. Type or tap a word and see it run as a scarlet thread through the whole Bible: 1,189 chapters across, 66 books marked, height is how often. Drag a lens along it to read the verses. Lay up to three words side by side (scarlet, black, blue). First time, last time, where most, and which words keep it company.
- Trails: hand-picked journeys of about seven verses for one word (thread, lamb, water, bread, stone, garden, shepherd, light), each with one plain line per stop.
- Keep verses on a cord, copy them. Everything offline: the text is packed small and searched in a worker.
- Swiss poster look: off-white paper, black type, one red. Big numbers. Fonts not used before.
- Reuse vite.config.ts, tsconfig, .gitignore, vitest.config.ts from songs_of_the_steps.
## Idea for project 11, for_such_a_time (port 8812)
- Esther (Persia, about 480 BC). Card game of court favour and secrets, Persian miniature art, maybe PixiJS or Angular. Then a roguelike, then others that differ most.
- Known tool notes: a tab needs one screenshot before clicking by coordinates; javascript_tool stops at 45 s, so split long waits; audio needs one real click in the page.

## Design notes: project 11, for_such_a_time (port 8812)
- 36 cards, 4 houses (rings, cups, scrolls, horses), values 1-9, the other end of a card is 10 minus it. 9 cards each, follow the house if you can. "Turn" spins the trick: both cards count by their other end. Later: the lot (a house that beats the others), sceptres (the 5s, worth 2 more).
- Nine chapters of Esther, each with one twist, a picture and a real verse; then a free game. Opponent: samples the unseen cards and plays them out (src/mind.ts). Balance measured by self-play (test/balance).
- When Turn is on, the player's whole hand spins round, so the numbers to read are always upright.
- Fonts: El Messiri, Markazi Text.

## Design notes: project 12, three_hundred (port 8813)
- Judges 7. A sleeping camp of thousands of small figures (simulated in WebAssembly). Place three companies of a hundred on the dark hills, then give the signal: jars break, torches show, trumpets sound. Fear spreads from person to person and the crowd runs from light and noise. Drive them out by the open way (east, to the Jordan). No fighting by the player; the camp undoes itself.
- Sim in assembly/, small typed-array interface, same result every run (seeded) so that levels can be solved by a tool and tested.
- About 12 nights, each a different valley. Stars for how many are driven out.

## Design notes: project 13, seven_and_seven (port 8814)
- Genesis 41. A river with cities. Drag from city to city to give a boat its route. Good years: fields make heaps of grain, and a heap that is too high spoils; boats carry it to storehouses. Hungry years: the flow turns round; people queue at every city, boats carry grain from the storehouses out. A queue that is too long for too long loses the city's trust.
- 14 years of about 22 seconds. After each year choose one of two gifts: a boat, a storehouse, a bigger hold, faster rowers. Score: people fed. The brothers arrive in the second hungry year.
- Several maps (the Delta, the long river, ...) and a daily one. Rules in src/rules.ts with no drawing, a fixed step and a seed, so a tool can play and balance it.
- Tomb-painting art: ochre, black outline, blue-green water, figures in profile, registers. Fonts not used before.

## Design notes: project 14, the_great_fish (port 8815)
- Hold to dive, let go to rise. Diving gains speed, rising spends it; leap out of the sea and come down nose first for a push. No death: rocks, nets, jellyfish and weeds only slow you.
- Six stages, three days and three nights, each one verse of Jonah's prayer (2:2, 2:3, 2:5, 2:6, 2:7, 2:9). The words are lights to gather. The clock is the sun or the moon crossing the sky. Three marks a stage: arrive, every word, enough clean leaps. Then the open sea, endless.
- src/swim.ts has the whole motion with no drawing (fixed step), src/pilot.ts swims by itself for tuning, tests and the title. View: Canvas 2D, fish body bends along its own path.

Shipping: `bash _shared/ship.sh <folder> <repo> "<description>" "<commit subject>"` makes the repo and pushes.

## Design notes: project 15, by_heart (port 8816)
- Steps for a new verse: read, fill gaps (a third, then two thirds), first letters shown, then from memory by typing first letters. Later days: from memory only, after 1, 3, 7, 16, 35 days. Rules in src/learn.ts, no drawing, clock passed in.
- Each verse has a 24x24 cross-stitch motif (drawn as SVG in tools/motifs.mjs, turned into src/motifs.json). More is stitched as the verse holds. The sampler wall can be saved as a picture. Own verses can be added; a copy of everything can be saved to a file and brought back.

## Design notes: project 16, two_spies (port 8817)
- Grid puzzle in turns. A swipe moves BOTH spies the same way; a wall in front of one lets you shift them apart or together. Then the guards move, then look straight ahead until a wall. Seen = go back (undo is free). Flax hides you. Both must stand on the marked squares.
- Guards: stand, turn (quarter turn each step), walk (turn round at a wall). The squares they will see next are always shown, so it is planning, not luck.
- 24 levels in 4 chapters following Joshua 2; levels made by tools/make.ts (random boards kept by a breadth-first solver for long, few-branch solutions). Hint = the solver's next step.
- src/rules.ts (no drawing), src/solve.ts, src/view.ts (Zdog), fonts Fredoka.

## Design notes: project 17, seven_signs (port 8818)
- Coloured picture-logic (nonogram). Seven pictures 30x20 (tools/scenes.mjs, SVG -> palette), each cut in six 10x10 panels = 42 puzzles; blank = gold. Clues: coloured numbers; same colours need a gap, different ones may touch. tools/make.ts gives a few fixed tiles where a panel cannot be reasoned out line by line.
- After each panel one verse of the story (KJV); a finished picture glitters in the gallery (light follows pointer).
- src/logic.ts (clues, line solver, hints), src/gold.ts (regl shader), src/app.ts screens.

## Design notes: project 18, gihon (port 8819)
- 120x150 cells, falling-sand rules (earth, stone, water, sand, gate). Drag to dig; a level gives so many baskets of earth. Fill every cistern; do not douse a lamp, do not feed the Assyrian trough. Tap a gate to open it.
- src/water.ts (simulation, seeded so it repeats), src/levels.ts (drawn with small helpers in 24x30 blocks, each with a worked solution that tests play), src/plate.ts (twgl shader: hatching), src/app.ts. Font Libre Caslon.

## Design notes: project 19, sheshach (port 8820)
- Hook: Jeremiah 25:26 and 51:41 write Babel as "Sheshach", which is atbash (alphabet reversed). The first gate teaches that; others use a shifted alphabet, then a wholly mixed one (cryptogram), fewer given letters each time.
- About 32 short KJV verses in 4 gates: Atbash (Jeremiah) / Shifted (Daniel's youth) / Mixed (Ezekiel, Psalm 137) / The writing on the wall (Daniel 5-6, Ezra's return). Text exact from _shared/kjv.json.
- Play: tap a cipher letter, all its copies light up, tap a plain letter on the keyboard. Letter counts help. Hint gives a letter and says why (commonest letter, one-letter word, THE). A finished verse is laid as a glazed brick panel; every gate fills with animals.
- src/cipher.ts (pure), src/verses.json, src/app.ts (Hyperapp), src/brick.ts (SVG animals and rosettes). Deterministic ciphers from the verse number; mixed ones never map a letter to itself.
- Every past project used: Lessons: regl/WebGL needs depth test off for repeated full-screen draws; fit() must zero the size before measuring.

## Design notes: project 20, forty_days (port 8821)
- No killing. Strength and water; sun costs water, shade of rock (west of it in the morning, east in the afternoon), junipers and caves do not. Night is cool but lions walk.
- Riders see 8 cells by day, 4 by night, chase faster than you, cannot enter scree, junipers or caves. Vipers rear, then bite if you stay. Mantle hides you for some turns. Pouch: cake, skin of water, stone (throw for noise), coals (drive off lions), raven (shows the land).
- Nine lands, a gift (1 of 3) between them. Strength gone once: the angel, "Arise and eat". Twice: the run is over. Land 9 is Horeb: wind, earthquake, fire, all one rule (marked cells are struck three turns later). Then the still small voice: the player must be still.
- src/land.ts pure and seeded (whole state is plain JSON, saved every turn), src/bot.ts plays for balance and tests, src/print.ts draws, src/app.ts screens.
- The riders are imagined (scripture tells only of Jezebel's messenger): say so in the game.

## Design notes: project 21, aleph_to_tav (port 8822)
- Each letter: meet (name, sound, its Psalm 119 verse), trace over a guide, write from memory, then find it in words. Reviews come back after 1, 3, 7, 16, 35 days.
- src/letters.ts: strokes as centre lines in a 100 box, checked by eye over Frank Ruhl Libre with tools/look.ts. src/judge.ts: pure scoring (shape distance after fitting, forgiving of size and place). The learner's own ink is saved and shown on 22 sherds, and can be saved as a picture.
- Hebrew facts to keep right: begadkefat sounds, five final forms, right to left.

- Lesson: never press a 'save as picture' button in the browser check, it opens a save dialog on the user's screen. In uhtml use ?disabled=.

## Design notes: project 22, cast_the_net (port 8823)
- One finger: tap inside the lamplight to cast, tap again to draw the net, tap further off to row. The net sinks: deeper reaches deeper fish, but fish scatter from the splash. Too heavy a catch tears it (Luke 5:6); mending takes night time.
- Fish: sardine (shallow, many), musht (middle), barbel (deep, few), catfish (no scales, cast away on the shore, Leviticus 11, Matthew 13:47-48). Six nights with a goal and one choice of gear between; the seventh night nothing is caught, then the voice at dawn, the right side, 153.
- src/sea.ts pure seeded simulation, src/bot.ts for balance, src/dots.ts OGL points (water field in the shader, moving dots in one buffer), src/scenes.ts paintings on a hidden canvas turned into dots, src/app.ts.

## Design notes: project 23, the_potters_house (port 8824)
- The clay is a profile of radii and a height; the amount of clay is fixed, so a bigger pot has a thinner wall. Drag sideways: push the wall in or out where you touch. Drag up: raise it. Haste and thin walls make it wobble; too much and it is marred (Jeremiah 18:4) and made again.
- Twelve vessels from scripture as orders (outline to match), then a free wheel. Paint with slip while the wheel turns, fire it, put it on the shelf.
- src/clay.ts pure, src/room.ts PicoGL (lathe in the vertex shader, shadows marched through the profile), src/app.ts RE:DOM.

## Design notes: project 24, from_the_beginning (port 8825)
- About 110 events with one KJV verse each. A card is drawn; tap (or drop on) the gap where it belongs. Right: it stays, with its verse. Wrong: it goes to its true place and a mark is lost. Three wrong ends a solo run. Also a daily twelve, 2-6 players on one phone, and the whole line to read.
- Events whose order the Bible leaves open have a range, and either place is accepted. No dates are given, only order.
- src/events.ts (data), src/game.ts pure, src/signs.ts pictogram library and row layout, src/app.ts Inferno.

## Design notes: project 25, the_runaway (port 8826)
- Written in ink (inkjs, compiled at build by a tool to JSON). About 25 to 35 scenes in five parts: Colossae, the road and Ephesus, the sea and Rome, the hired house (Paul, Tychicus, Epaphras, Mark, Luke), the way back with the letter. Real choices with memory: what you took, whom you told the truth, whom you helped. All ways lead to Philemon's door; how you stand there differs. The ending stops where scripture stops: Philemon reads the letter (KJV, whole text shown), his answer is not told.
- Say plainly in the game what is imagined and what scripture tells (Philemon 10-19, Colossians 4:7-9). Never defend slavery: show its harm plainly; let "not now as a servant, but above a servant, a brother beloved" carry the weight.
- Art: each scene a fresco panel painted in code (framed in red/black/ochre, thin columns, garlands, small figures), plaster cracks and craquelure, lit by a slow lamp. Text beside it large and calm. Letter kept as a scroll that fills with the lines Paul says.
- Tests: every path reaches an ending (walk the story by random and exhaustive choice), no dead ends, scripture exact.
- Not used yet for later: kaplay, excalibur, melonJS, LittleJS, Angular, p5.js, Konva, Stencil, Riot; genres: platformer, deck-builder, tower defence, deduction (Solomon), map of Paul's journeys, music maker.

## Design notes: project 26, the_way_of_the_plain (port 8827)
- Two thumbs: hold left to drive (spends breath), tap right to leap, swipe down to duck. Keys: right / space or up / down. Breath is the game: spend on the flat, save on climbs, win back downhill. No death: a stumble costs time.
- Five stages (wood, rocks, ford of Jabbok, plain, gate at dusk), each to be run before the Cushite; then an endless "run on". Between stages the KJV text of 2 Samuel 18:19-32. Ending at the gate: David asks for Absalom; winning the race turns out not to be the point; stop at verse 33.
- Pure rules in src/run.ts with an automatic runner for tests (every stage winnable; doing nothing loses).
- Ideas left for later: tower defence, deck-builder, Solomon deduction (needs much invention, so low), hidden-object, map of Paul's journeys.

## Design notes: project 27, the_pattern (port 8828)
- Steps follow Exodus 40:18-33. Three kinds of act: sweep (draw along a wall and boards or pillars rise), place (read the verse, drag the thing where it says), light (tap seven lamps). Wrong places get a nudge from the verse, never a penalty.
- x is east, z is north, one unit is one cubit. Court 100 x 50 x 5, tent 30 x 10 x 10, vail 10 from the west. Say where scripture gives no measure (laver, candlestick's size) and where the exact spot is custom.
- Then the cloud (40:34), then a walk by the priest's way with measures and Hebrews 9-10.
- src/plan.ts pure (pieces, checks, verses), models.ts, stage.ts (camera), app.ts.

## Design notes: project 28, things_to_come (port 8829), first of the "new direction" projects
- Core idea: Colossians 2:17 and Hebrews 10:1 made into geometry. Searched 25 Dec: two-shadow sculpture is known as a technique (Mitra & Pauly "Shadow Art" 2009, Neural Shadow Art 2024) and one-shadow puzzle games exist (Shadowmatic); no Bible game or app using it was found, nor a ready web tool that makes a two-shadow print file. Say "nothing like it found", never "first in the world".
- Geometry (src/sculpt.ts, pure): both pictures share the height. In each row lay picture A's runs along t in 0..1 and picture B's runs likewise; pair slice i of A with slice p(i) of B (any permutation still covers both exactly) and span each pair with a curved thin leaf. So the body looks like scattered leaves from anywhere else. Printing uses the plain intersection, one box layer per row.
- Four yaws (0, 90, 180, 270) all read rightly; accept all, then turn the short way to the true one.
- Payoff: snap, bells, camera faces the left wall (old verse) then the right wall (new verse).
- Plate 1 has only the old lamp lit; when the serpent is found the other lamp lights and the cross is already there.
- Only links that the New Testament itself makes: serpent/cross (John 3:14), passover/bread and cup (1 Cor 5:7), manna (John 6), rock (1 Cor 10:4), ark (1 Pet 3:20-21), Jonah (Matt 12:40), thorns (Gal 3:13), priest/vail (Heb 10:19-20), stone (Acts 4:11), temple/Lamb (John 2:21, Rev 21:22), scroll/bread (Luke 24:27). Jesus is never drawn as a figure.
- Workshop: draw or type two pictures, see the body, play it, download STL.

## Next inventions (from 07:21): think, search, prove the core small, then build. This is the bar: things_to_come
Candidates, best first. Each needs a search for existing work before it is chosen, and a different stack, art, period and kind of play from everything in the table.
1. **The still small voice** (1 Kings 19): a game played by being quiet. The microphone level is the control: wind, earthquake and fire are drawn from the real noise in the room, and the world only opens as the room falls silent. Must also work without a microphone (stillness of the hand). Ask the browser for the microphone only on a press; nothing recorded or sent.
2. **Babel** (Genesis 11 and Acts 2): a building puzzle where the words of the instructions really drift into another tongue as the tower grows, by true sound-change rules, and Pentecost runs it backwards.
3. **Ezekiel's wheels / dry bones** (Ezekiel 1, 37): scattered bones that walk by real physics when the player joins them rightly ("bone to his bone").
4. **Joseph's fourteen years** (Genesis 41): seven full and seven lean years as one living grain-flow drawing.
5. **The writing on the wall** (Daniel 5): text that can only be read by the light the player casts.
Ports: next is 8830. Copy set-up files from things_to_come. Stop dev server `things-to-come` before starting. Usage at 07:21: weekly 35%, 5-hour 37% (resets 09:50 IST).

## Project 29 design: Fitly Spoken (port 8830), chosen 07:30
Searches (25 Dec): chiasm folding app/game: none found; closest: arXiv 2501.10739 (computers finding chiasmus in Hebrew), Demaine's strip-folding fonts, Paper Trail / Paper Fold games (no text idea). Name "Fitly Spoken" (Proverbs 25:11): no app found.
- Strip = lines of equal height, one repeating word each (tag). Creases at gaps, or ON a line (that line becomes the spine: the centre of the mirror). Two lines the same distance either side of a crease touch. Roll with period P: line i touches i+P.
- While working the paper stays half open (accordion), so every line is readable; threads join facing lines, gold where the word is the same. When all are gold it closes, light shines through, then it opens flat.
- Each puzzle allows only the number of folds it needs (else fold everywhere wins).
- Last puzzle: the flood, 7 7 40 150 [God remembered Noah] 150 40 7 7.
- Any passage: strip cut so that each line holds one word that comes back; best fold, pleats, roll; compared with shuffles of the same words (honest chance figure). Finds list from the whole Bible made by a tool, labelled as found by counting.
- Print page with fold marks.
Fonts: Castoro + Sen.

## Project 30 idea (07:42): Babel, working title to choose (port 8831)
Workers on the tower call for things (brick, slime, water, rope...). At first in plain English. With every floor, each crew's
speech goes through one more REAL sound law (Grimm: p>f t>th k>h; palatal k>ch; s>h; l<>r; w>v; vowel shift; lost endings;
Spanish e- before st; Japanese-style broken clusters...), so their words truly drift apart until you cannot follow your own
builders. You send what you think they asked for. Notebook of laws, each with a true example (Latin pater, English father).
The tower must fail (Genesis 11). Crews scatter into a family tree of tongues. Part two, Acts 2: undo the laws, one crowd at a
time, until every man hears in his own tongue "the wonderful works of God". Look: mid-century gouache picture book, cutaway tower.
Prove first: with words as phonemes, is the drift guessable but hard?

### Project 30 design, decided 07:50: Every Man Heard (Acts 2:6), port 8831
Searched: Tower of Babel (playful-crow, itch) and Nice Work Nimrod (itch) use random languages; Chants of Sennaar deciphers signs. None with lawful drift of the player's own language, none on Pentecost.
Proof done (`tools/proof.ts`): drifted verses read well ("da lor iz my shefer"). A word shows its normal spelling when no law touches it.
NO l/r swap and no broken-cluster law (reads as mocking accents). Laws tied to peoples where really known: Persian s>h, Egypt b d g>p t k, Arabic p>f, Aramaic b>v, Latin e- before st, h lost, Cretan k>ch. About page says which are play.
Act 1 Babel: 3 crews, 7 floors, 6 calls each, 10 goods; tap what they ask for. Act 2: 5 families of 3 peoples (15 of Acts 2:9-11), one verse each, tray of law cards, put a card on the trunk (all three) or on one speaker. Test: only one answer.
Sounds from CMU Pronouncing Dictionary (npm cmu-pronouncing-dictionary, BSD). Fonts: Londrina Solid + Hanken Grotesk.

Project 30 finished. The names of God are never changed by a sound law. Next port 8832. Fonts used: londrina-solid, hanken-grotesk.

## Project 31 design, decided 08:05: Bone to His Bone (Ezekiel 37:7), port 8832
Searched: Osteotic Bypass, Joint Together, Slay the Spine, Lost Ligaments (itch) are skeleton games; none has free sinews on a true skeleton judged by statics, none of Ezekiel 37.
2D side view, 8 bones, 7 joints, body masses from anthropometry, planck.js. Sinews only pull; sites are real muscle attachments; path bends round the joint on its own side. Rest lengths from a non-negative solve at the pose; the simulation then decides. Many answers may work.
8 bodies, each a posture with a verse. Bones > sinews > let go > flesh, skin > "no breath in them" > the word > stands and joins the army. The player is the prophet: the breath is never his own power.

## Project 32 idea (08:20): Tell the Stars (Genesis 15:5), port 8833
The real sky over Hebron some 4,000 years ago (true star positions, precession, proper motion, the eye growing used to the dark). The player really counts the stars until dawn, and cannot. Then the promise: every star takes the name of one of Abraham's own descendants from Scripture, and father to son lines join the real stars into new constellations, one for each tribe. Then walk the lines (Abraham to David to Christ) from star to star. Search first; prove: (1) the family can be read out of the KJV, (2) a tree can be laid on real stars with short lines.

## Project 33 (09:00): A Just Weight, port 8834
Searches: mobile + Proverbs "better than" game, Calder mobile app, moral-weight game: nothing with weights from Scripture. Closest: Counterweight (playgama, Calder-style mobile with numbered weights), Levers (Vectorpark). So the mobile puzzle itself is NOT new; the new part is worth as weight.
Fonts used: familjen-grotesk, besley. Next port 8835.

## Project 34 design (09:05): With What Measure (Matthew 7:2; 2 Samuel 12), port 8835, folder with_what_measure, repo with-what-measure
Searches: game where you unknowingly judge your own earlier deeds; Nathan and David game; judge at the gate + "with what measure ye mete": nothing like it. Closest: 12 Angry Sams (a live, physical juror game, itch.io). Never say "first in the world".
**Core invention**: ONE gesture carries everything: hold to pour, let go to stop, into one measure. (1) You sell grain with it. (2) At the gate you pour out each man's sentence with it. (3) The same level is poured back on you.
- Part 1, the shop, three short days. A steward's grain stall, sun going down, a sum to make by evening. Small choices, never labelled good or bad, both ways always open: a widow's measure (how full did you pour?), a dropped purse (call after him or not), a man who owes a hundred pence and begs time (wait, or take his cloak, Exodus 22:26), a servant who spilled grain, damp grain when the buyer asks, a rumour, a beggar at closing. In the corner of the carving a poor man lies at the gate the whole time; nothing points to him, but he can be touched and helped (Luke 16, Matthew 25:44). So nearly everyone has at least one thing.
- Part 2, the gate. You are made judge. Cases come, each one of YOUR deeds in disguise (oil for grain, a strayed sheep for the purse, a millstone for the cloak). Pour the sentence: empty = let him go, level = what he took, heaped = fourfold. Same poses, other clothes and things. If the player did well in something, that case is not used.
- Part 3, Nathan: an old man tells of the ewe lamb (2 Samuel 12:1-4 word for word). Pour. Then 12:7 "Thou art the man." The light swings round, each carving turns from the stranger to you, and your own sentences are poured into your vessel, till it is ten thousand talents (Matthew 18:24-25), more than can be paid.
- Part 4, mercy: Matthew 18:27 / 2 Samuel 12:13. The vessel is emptied. Then the next morning: the same widow, the same debtor, no sum to make. Pour again (Luke 6:38). If short again: Matthew 18:33, and another morning.
**Look**: Assyrian/Judean limestone low relief (Lachish style), real raking light in WebGL2 from height maps made of cut shapes; the light is the sun of the day; the reveal is done by moving the light. Not used before in the set.
**Care**: never mock or crush the player; no scoring; God is not drawn; invented lines are never shown as Scripture; the choices are kept on the device only.
**Prove first**: relief shading from 2D shapes looks like carved stone; the pour feels right; deed and disguised case can share one pose.
Fonts for it: none used before (check list). Stack: TypeScript + raw WebGL2.
DONE (see table). Notes: carvings PROVED and baked (`tools/carve.ts`, `figure.ts`, `scenes.ts`, `bake.ts`; `npx vite-node tools/bake.ts <lookdir> name,name` bakes only some; all 18 take 57 s, so split in parallel processes; webp slope maps R,G = slope, B = height in public/art). Story in `src/story.ts`. Still to write: `src/stone.ts` (WebGL light on the maps, scene crossfade while the light swings, block wall behind), `src/grain.ts` (pouring: columns with angle of repose, spill, sound), `src/app.ts`, css, tests, icon, README.
Measure slab: hollow x 262..738, y 170..760 of 1000; just line at y 246 = level 1.

## Project 35 design (09:30): She Saw (Numbers 22), port 8836, folder she_saw, repo she-saw
Searches: Balaam's donkey video game; game where you are the mount and the rider cannot see: nothing like it (closest: Horse Simulator on iOS, where you can play only the horse). Never say "first in the world".
**Core**: you ARE the ass. Real animal sight: about 340 degrees round, two colours only (no red). The rider's will reaches you as pull on the two reins, seen running to the screen's edges, where his feet hang. Prologue: three rides over the years where he is right and you learn lean / stand / lie down. Then the road to Moab: you see the angel (unprinted paper in an inked world), he does not. Turn into the field; press the wall; lie down. The verse only appears AFTER you have done it. You have no words all game, then "the LORD opened the mouth of the ass": your buttons speak, word by word. Then v31: the same ride, your own recorded path, seen from his seat, in three colours, first empty, then with the angel. Last: loose reins.
Nobody dies; if you obey and go on, she simply will not go nearer.
**Look**: risograph print: blue + yellow ink halftone, slight misregister, paper; red ink only for his eyes. WebGL2: scene pass writes ink amounts, second pass halftones. Billboards from a Canvas atlas, ground per pixel, projection on the CPU.
Fonts: bricolage-grotesque, young-serif.

## Project 36 design (09:40): working title "A Still Small Voice" (1 Kings 19), port 8837, folder still_small_voice, repo still-small-voice
(First idea, folding a chiasm, dropped: project 29 Fitly Spoken already does it. ALWAYS check the table first.)
**Core invention**: the only skill is being still. The picture is sumi ink in water (real GPU fluid). Every touch or pointer movement stirs it; left alone, the ink settles into the picture and then the words. The storms are the game's own interface clamouring: in the wind, the earthquake and the fire, buttons and calls to act come at you ("Hold on!", "Tap to shelter"). Touch them and the storm goes on longer; leave them and it passes, and the verse says "but the LORD was not in the wind". Then the voice: so faint that it can only be read while nothing moves.
**Turn at the end**: "I, even I only, am left" (19:14), then 19:18 "Yet I have left me seven thousand": now touch is asked for at last: draw your finger through the black water and exactly 7,000 small lights/people come up, one for one, until you are not alone.
Beats: 19:3-4 flight and the juniper tree (first lesson: rest); 5-8 sleep, a cake baken on the coals, arise and eat (touch only when told: the one touch that is right); forty days to Horeb (hold still while the way passes); 9 the cave, the question; 11-12 wind, earthquake, fire, voice; 13 mantle; 14 answer; 15-18; the seven thousand.
**Care**: must work for people who cannot keep a hand on a screen, and with keyboard and screen reader (a "stay still" timer that any input resets; text also given to the reader when settled). No failing. God is not drawn; the voice is only words.
**Look**: ink wash on wet paper, one seal red. WebGL2 fluid + settle force pulling dye towards a target picture drawn in code. Prove first: ink that swirls when touched and gathers into a readable picture and words when left alone, at good speed on Intel UHD (sim grid 128-192, dye 512-768).
Fonts not used before: try "zen-antique" / "klee-one" / "kaisei-tokumin" (check Latin). Stack: TypeScript + raw WebGL2 compute-by-fragment.
Quick start: copy config from she_saw; add launch entry 8837; `built` in launch.json now points at she_saw/dist.
Searches done 09:42 (game won by doing nothing / touch disturbs water; Elijah still small voice game): nothing like it; games that reward inactivity exist as a trope ([tvtropes](https://www.tvtropes.org/pmwiki/pmwiki.php/Main/RewardingInactivity)), "Lazy Fish" and "Still Water" on itch.io are the nearest by name.
**Technique decided**: do not advect dye. Advect an OFFSET field D (rg16f): D' = D(x - v dt) - v dt, picture = target(x + D), and when still D decays to 0, so the ink flows BACK into the picture. Pages are drawn on a screen-sized canvas (picture + words, R = ink, G = red). Pages advance by themselves when settled and read (a brush ring closes); stirring only re-opens the ring. Storm pages: forcing + clamouring buttons; ignored they fade. Last page: 7,000 points, one for one, lit by touch.

## Project 37 design (09:55): "Handfuls on Purpose" (Ruth 2; Leviticus 19:9; Deuteronomy 24:19), port 8838, folder handfuls_on_purpose, repo handfuls-on-purpose
Searches: Ruth/Boaz gleaning video game: none found; games scored by what is left: closest [Wheat Make Dark the Night](https://rsramos8672.itch.io/wheat-make-dark-the-night) (leave wheat to block city light), [Harvest on BGA](https://en.boardgamearena.com/gamepanel?game=harvest) (points for unharvested crops).
**Core**: a harvesting game turned over: you lead the reapers through a real 3D barley field in low sun; nothing stops you reaping all of it. People stand by the road. What you leave standing, forget, or let fall is what they carry home. Barn is counted but means nothing in the end.
Days: 1 reap (no hint), evening Lev 19:9 a; 2 corners, 19:9b-10; 3 the forgotten sheaf (go back for it / leave it), Deut 24:19; 4 Ruth, "let fall" (hold: what you cut falls instead of being carried), 2:16-19; 5 end of harvest, everyone; ending: camera rises, night over the same field: of the barn nobody wrote a word; of the handfuls: Boaz begat Obed, Obed Jesse, Jesse David; "in the same country" Luke 2:8.
**Look**: golden hour, against the light, after Millet. WebGL2 instanced stalks (tiles, LOD by prefix), state texture 104x104 (standing, fallen). People as one jointed mesh. Fonts gloock + brygada-1918. No losing.
Files: src/field.ts (pure), folk.ts (pure), story.ts, view.ts (GL), sound.ts, save.ts, app.ts.

## Project 38 design (10:12): "Who Touched Me" (Mark 5:21-43; Luke 8:40-56), port 8839, folder who_touched_me, repo who-touched-me
Searched 25 Dec: game about the woman with the issue of blood / hem / Jairus: none found; game seen only at hem height, avoiding touch: none found.
Seen from under her own veil: only hems, feet, ground. Words are on the veil. Veil edge drops each year and with each touch; 12 coins sewn on its edge pay the physicians (cures from Talmud, Shabbat 110a-b, later than Mark: say so).
Act 1: one lane, twelve years walked in about 2-3 min, everyone draws aside, keep from touching. The ruler (Jairus) is a blue hem in the same street; his daughter is born in year 1 and grows by the year (bare feet, saffron tunic): only she does not step back, until year 10 when somebody has taught her.
Act 2: the press. Now you must touch everybody. A white hem with a ribband of blue (Numbers 15:38). Reach. Colour comes back.
Act 3: every foot turns to you. "Told him all the truth" = your own counts. "Daughter": the veil goes up, low sun behind (Malachi 4:2, wings = corners of a garment); his face is never drawn. Then "Thy daughter is dead"; the blue hem kneels at your height. Same street, nobody draws aside; bare feet at the door, twelve years old; her hand.
