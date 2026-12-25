/* Reads data/family.txt into a tree and checks each name against its verse. */
import { readFileSync, writeFileSync } from 'node:fs';
export const BOOK: Record<string, string> = { G: 'Genesis', E: 'Exodus', V: 'Leviticus', N: 'Numbers', J: 'Joshua', U: 'Judges', S: '1 Samuel', T: '2 Samuel', K: '1 Kings', C: '1 Chronicles', D: '2 Chronicles', Z: 'Ezra', H: 'Nehemiah', W: 'Esther', B: 'Jeremiah', F: 'Ezekiel', I: 'Daniel', O: 'Haggai', M: 'Matthew', L: 'Luke', A: 'Acts', X: 'Romans' };
export interface Person { name: string; up: number; ref: string; gap?: 1; she?: 1 }
export function family() {
  const P: Person[] = [{ name: 'Abraham', up: -1, ref: 'G17:5' }], notes: string[] = [], kids = new Map<number, number[]>();
  const find = (t: string) => { t = t.replace(/^.*=/, ''); const [a, b] = t.includes('/') ? t.split('/') : ['', t]; const l = P.map((_, i) => i).filter((i) => P[i].name === b && (!a || (P[i].up >= 0 && P[P[i].up].name === a))); if (!l.length) throw Error('no ' + t); if (l.length > 1 && !a) notes.push(`${t}: took ${way(l[l.length - 1])} of ${l.length}`); if (a && l.length > 1) notes.push(`!! ${t} is not single: ${l.map(way).join(' | ')}`); return a ? l[0] : l[l.length - 1]; };
  const way = (i: number): string => { const o: string[] = []; for (let k = i; k >= 0 && o.length < 4; k = P[k].up) o.push(P[k].name); return o.join('<'); };
  for (const line of readFileSync('data/family.txt', 'utf8').split('\n')) { if (!line.trim() || line[0] === '#') continue; const m = /^(\S+) (\S+) (>|:>|~>) (.+)$/.exec(line.trim()); if (!m) throw Error(line); let up = find(m[2]); for (const k of m[4].split(' ')) { const she = k.endsWith('*'); P.push({ name: she ? k.slice(0, -1) : k, up, ref: m[1], ...(m[3] === '~>' ? { gap: 1 as const } : {}), ...(she ? { she: 1 as const } : {}) }); (kids.get(up) ?? kids.set(up, []).get(up)!).push(P.length - 1); if (m[3] === ':>') up = P.length - 1; } }
  return { P, notes, way };
}
export function verses(ref: string) { const m = /^([A-Z])(\d+):(\d+)(?:-(\d+))?$/.exec(ref)!; const o: string[] = []; for (let v = +m[3]; v <= +(m[4] ?? m[3]); v++) o.push(`${BOOK[m[1]]} ${m[2]}:${v}`); return o; }
if (process.argv[1]?.includes('family') || process.argv[2] === 'go') {
  const { P, notes, way } = family(), K = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')) as Record<string, string>; let bad = 0;
  P.forEach((p, i) => { const t = verses(p.ref).map((v) => K[v] ?? '').join(' ').toLowerCase().replace(/[^a-z ]/g, ''); if (!t.includes(p.name.toLowerCase())) { bad++; console.log('NOT IN VERSE', way(i), p.ref); } });
  console.log(notes.join('\n')); console.log(P.length, 'people;', bad, 'not in their verse; deepest', Math.max(...P.map((_, i) => { let n = 0; for (let k = i; P[k].up >= 0; k = P[k].up) n++; return n; })));
  const tribe: Record<string, number> = {}; P.forEach((_, i) => { let k = i, prev = i; while (P[k].up >= 0 && !(P[P[k].up].name === 'Jacob' && P[P[P[k].up].up]?.name === 'Isaac')) { prev = k; k = P[k].up; } tribe[P[k].up >= 0 ? P[k].name : P[prev].name] = (tribe[P[k].up >= 0 ? P[k].name : P[prev].name] ?? 0) + 1; }); console.log(tribe);
  writeFileSync('data/family.json', JSON.stringify(P));
}
