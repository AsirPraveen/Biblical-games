import { LAWS, say } from '../src/laws'; import { CREWS, FAMILIES, GOODS } from '../src/story'; import words from '../src/words.json';
const W = words as Record<string, string>, line = (t: string, l: string[]) => t.split(' ').map((w) => say(w, W[w.toLowerCase().replace(/[^a-z]/g, '')]?.split(' '), l).t).join(' ');
for (const f of FAMILIES) { console.log(`\n${f.text}   [all: ${f.all}]`); for (const p of f.people) console.log('  ', p.name.padEnd(12), line(f.text, [...f.all, ...p.own]), '  ', p.own.join('+')); }
for (const c of CREWS) c.laws.forEach((l, i) => console.log(c.id, i + 1, GOODS.map((g) => line(g, l)).join('  '))); void LAWS;
