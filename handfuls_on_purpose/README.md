# Handfuls on Purpose

"And let fall also some of the handfuls of purpose for her, and leave them, that she may glean them, and rebuke her not." (Ruth 2:16)

A harvest game turned over. You lead the reapers of Boaz through a real field of barley in low sun, for five days. Nothing stops you from reaping all of it. But there are people waiting by the road, and what they carry home is what you left standing, what you forgot, and what you let fall.

- Hold a finger on the field and the reapers walk there, cutting as they go. Arrow keys work too; F lets fall.
- Nobody tells you what to leave. The evening does.
- Day 3: a sheaf is forgotten. You may go back for it.
- Day 4: Ruth comes, and stays shyly behind the reapers. "Let fall", and walk.
- Those who were fed come back.
- At the end you hear which part of the harvest was written down.

Nobody can lose. Works offline. No accounts, no adverts, no tracking.

## Run it

```
npm install
npm run dev      # http://localhost:8838
npm test
npm run build    # dist/
```

## How it is made

TypeScript and raw WebGL 2, no libraries, no picture or model files.

| File | What it holds |
| --- | --- |
| `src/field.ts` | 10,816 handfuls: standing, lying, carried. Grain is never made or lost |
| `src/folk.ts` | the reapers you lead, and how the gleaners find what is left |
| `src/view.ts` | about 70,000 stalks in tiles that thin out with distance, wind, people, trees, Bethlehem on its ridge, the light from morning to night |
| `src/story.ts` | the five days, and which words are Scripture |
| `src/app.ts` | the screen |

It draws at a lower resolution on slow devices.

## What is Scripture and what is ours

Words with a reference are the King James text, unchanged, cut only at their ends. The people by the road (other than Ruth), what is said about their evening, and all numbers are ours. "About an ephah" is taken as 900 handfuls here; nobody knows the count. That the shepherds of Luke 2:8 kept watch over this very field is only a thought: Luke says "in the same country".
