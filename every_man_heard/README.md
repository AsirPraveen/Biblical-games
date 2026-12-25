# Every Man Heard

*And how hear we every man in our own tongue, wherein we were born?* (Acts 2:8)

A game about Babel and Pentecost, played with real sound laws.

**Babel.** Three crews call for brick, slime, water and rope. You send it up. Then the LORD comes down, and each crew's speech begins to change: p becomes f, b becomes p, last sounds fall away. The words are still your own words, but you understand them less with every storey. The tower is never finished.

**Pentecost.** Three peoples say one verse, each in their own way. What changed for all three before they parted? What does only one of them do? Find every change and the verse comes clear. Five verses, the fifteen peoples of Acts 2:9–11.

**Scatter your own words.** Type anything and watch it part into nine tongues.

## How it works

- `src/laws.ts`: 22 sound laws, each a small rule over a list of sounds (not letters), each with a real example.
- `src/story.ts`: the crews, the peoples, the verses. `src/play.ts`: the rules of both halves.
- `src/sound.ts`: a small formant speaking machine, so the drift can be heard.
- `src/art.ts`: everything is painted by code as SVG, with a dry brush.
- `tools/words.ts` takes the sounds from the CMU Pronouncing Dictionary (BSD licence, © Carnegie Mellon University).

The tests prove that every change in a puzzle can be heard, and that only one set of cards explains each speaker's words. The names of God are left whole in every tongue. The Scripture is the King James text, checked word for word.

What is play: the peoples of Acts 2 did not speak like this, and Genesis says the confusion came at once, where sound laws take centuries. The game says so on its About page.

## Run

    npm install
    npm run dev      # http://localhost:8831
    npm test
    npm run build    # dist/, works without the internet after the first visit
