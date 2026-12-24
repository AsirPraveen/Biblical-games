/** Ciphers, and what can be worked out about them. Letters are A to Z; nothing is drawn here. */
export const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; export type Kind = 'atbash' | 'shift' | 'mixed' | 'wall'; export type Key = Record<string, string>; // plain letter -> written letter
export const letters = (t: string) => [...new Set(t.toUpperCase().replace(/[^A-Z]/g, ''))]; const at = (n: number) => ABC[((n % 26) + 26) % 26];
/** The same verse always has the same key. */
export function key(kind: Kind, n: number): Key {
  if (kind === 'atbash') return Object.fromEntries([...ABC].map((c, i) => [c, at(25 - i)])); if (kind === 'shift') { const by = [7, 19, 11, 22, 5, 14][n % 6]; return Object.fromEntries([...ABC].map((c, i) => [c, at(i + by)])); }
  let s = n * 7919 + (kind === 'wall' ? 77 : 13); const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; for (;;) { const a = [...ABC]; for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a.every((c, i) => c !== ABC[i])) return Object.fromEntries(a.map((c, i) => [ABC[i], c])); }
}
export const write = (t: string, k: Key) => t.replace(/[A-Za-z]/g, (c) => k[c.toUpperCase()]); export const back = (k: Key): Key => Object.fromEntries(Object.entries(k).map(([a, b]) => [b, a]));
/** How often each written letter stands in the verse, most first. */
export const tally = (written: string): [string, number][] => { const n: Record<string, number> = {}; for (const c of written) if (/[A-Z]/.test(c)) n[c] = (n[c] ?? 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); };
/** Letters shown from the start: the rarest-helping ones first gate by gate, fewer as you go. */
export function given(text: string, k: Key, n: number): string[] { const t = tally(write(text, k)); return Array.from({ length: n }, (_, i) => t[Math.min(t.length - 1, 1 + i * 3)][0]); }
export const right = (guess: Key, k: Key, written: string) => { const b = back(k); return letters(written).every((c) => guess[c] === b[c]); }; export const wrong = (guess: Key, k: Key) => { const b = back(k); return Object.keys(guess).filter((c) => guess[c] && guess[c] !== b[c]); };
export interface Hint { letter: string; plain: string; why: string }
/** One letter, with a reason a person could have found. */
export function hint(text: string, k: Key, guess: Key): Hint | null {
  const written = write(text, k), b = back(k), done = (c: string) => guess[c] === b[c], ws = [...new Set(written.toUpperCase().match(/(?<![A-Z'\u2019])[A-Z]+(?![A-Z'\u2019])/g) ?? [])], open = letters(written).filter((c) => !done(c)); if (!open.length) return null; const say = (letter: string, why: string): Hint => ({ letter, plain: b[letter], why });
  for (const w of ws) if (w.length === 1 && !done(w)) return say(w, 'A word of one letter is A, I or O.');
  const plain = (w: string) => [...w].map((c) => b[c]).join(''), best = ws.map((w) => ({ w, left: [...new Set(w)].filter((c) => !done(c)) })).filter((x) => x.left.length === 1 && x.w.length > 2).sort((x, y) => y.w.length - x.w.length)[0]; if (best) return say(best.left[0], `Only one letter is missing from ${[...best.w].map((c) => (done(c) ? b[c] : '\u2013')).join('')}.`);
  const the = ws.find((w) => plain(w) === 'THE'); if (the) { const c = [...the].find((x) => !done(x)); if (c) return say(c, 'A word of three letters that comes often is likely THE.'); } const two = ws.find((w) => w.length > 1 && /(.)\1/.test(w) && !done(/(.)\1/.exec(w)![1])); if (two && open.length < 9) { const c = /(.)\1/.exec(two)![1]; return say(c, 'A letter that stands doubled is often L, E, S, O or T.'); }
  const top = tally(written).find(([c]) => !done(c))!; return say(top[0], `It stands ${top[1]} ${top[1] === 1 ? 'time' : 'times'}, more than any other letter still hidden.`);
}
