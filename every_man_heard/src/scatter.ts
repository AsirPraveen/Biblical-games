/* A toy: give it your own words and watch them part into nine tongues. */
import { animate } from 'motion';
import { arpa, LAWS, NAMES, type W } from './laws';
import { bare, voice } from './play';
import { play, utter, wake } from './sound';
import { type App, calmed, el, face, ICON, speech } from './ui';

let words: Map<string, string> | null = null;
/** The list keeps the dictionary's own signs; they are turned into ours only for the words asked for. */
export const readWords = (t: string) => new Map(t.split('\n').map((l) => { const i = l.indexOf(' '); return [l.slice(0, i), l.slice(i + 1)] as [string, string]; }));
export const soundOf = (list: Map<string, string>, w: string): W | null => { const a = list.get(bare(w)); return a ? arpa(a) : null; };
/** Which of these laws would be heard in this line, after what has already happened to it. */
export const heard = (line: W[], past: string[]) => LAWS.map((l) => l.id).filter((id) => !past.includes(id) && line.some((w) => { const a = past.reduce((x, p) => LAWS.find((l) => l.id === p)!.run(x), w); return LAWS.find((l) => l.id === id)!.run(a).join() !== a.join(); }));
export interface Tongue { laws: string[]; own: string[]; kids: Tongue[] }
export function part(line: W[], rnd: () => number): Tongue {
  const grow = (past: string[], depth: number): Tongue[] => {
    if (!depth) return []; const pool = heard(line, past), used: string[] = [];
    return [0, 1, 2].slice(0, depth === 2 ? 3 : 2).map(() => { const own: string[] = []; for (let k = 0; k < 2; k++) { const free = pool.filter((x) => !used.includes(x) && !own.includes(x) && heard(line, [...past, ...own]).includes(x)); if (!free.length) break; const x = free[Math.floor(rnd() * free.length)]; own.push(x); used.push(x); } return { laws: [...past, ...own], own, kids: grow([...past, ...own], depth - 1) }; });
  };
  return { laws: [], own: [], kids: grow([], 2) };
}
export function scatter(app: App) {
  const page = el(`<main class="paper scatter"><h1>Scatter your own words</h1><p class="lead">Write something. Three peoples leave with it, and each of those parts again.</p>
    <form><input maxlength="90" aria-label="Your words" value="In the beginning God created the heaven and the earth." autocomplete="off" spellcheck="false"><button class="big">Scatter</button></form><p class="tell" aria-live="polite">Fetching the sounds of 124,664 words…</p><div class="tree"></div></main>`);
  const form = page.querySelector('form')!, input = page.querySelector('input')!, tree = page.querySelector<HTMLElement>('.tree')!, tell = page.querySelector<HTMLElement>('.tell')!, hue = ['red', 'blue', 'gold'];
  const draw = () => {
    if (!words) return; const text = input.value.replace(/\s+/g, ' ').trim(); if (!text) { tell.textContent = 'Write a few words first.'; return; }
    const known = text.split(' ').map((w) => soundOf(words!, w)), odd = text.split(' ').filter((w, i) => bare(w) && !known[i]), line = known.filter((x, i): x is W => !!x && !NAMES.has(bare(text.split(' ')[i])));
    tell.textContent = odd.length ? `I do not know the sound of ${odd.slice(0, 3).join(', ')}, so it stays as it is.` : 'Every change below is a real sound law. Scatter again for other tongues.';
    const S = Object.fromEntries(text.split(' ').map((w, i) => [bare(w), known[i]]).filter((x) => x[1])) as Record<string, W>, t = part(line, Math.random);
    const node = (n: Tongue, k: number, deep: number): string => `<li class="${hue[k]}"><div class="tongue"><div class="chips">${n.own.map((x) => `<span class="card">${face(x)}</span>`).join('') || '<span class="card"><small>nothing left to change</small></span>'}</div><p>${speech(text, n.laws, S)}</p><button class="round hear" data-l="${n.laws.join()}" aria-label="Hear it">${ICON.on}</button></div>${n.kids.length ? `<ul>${n.kids.map((c) => node(c, k, deep + 1)).join('')}</ul>` : ''}</li>`;
    tree.innerHTML = `<ul>${t.kids.map((n, k) => node(n, k, 0)).join('')}</ul>`;
    tree.onclick = (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-l]'); if (b) { wake(); utter(voice(text, b.dataset.l ? b.dataset.l.split(',') : [], (w) => words!.has(w) ? arpa(words!.get(w)!) : null), 130); } };
    if (!calmed()) tree.querySelectorAll('.tongue').forEach((x, i) => animate(x, { opacity: [0, 1], y: [-14, 0] }, { delay: i * 0.05, duration: 0.35 }));
  };
  form.onsubmit = (e) => { e.preventDefault(); play.tap(); draw(); };
  app.root.append(page);
  if (words) draw(); else fetch('./words.txt').then((r) => { if (!r.ok) throw r; return r.text(); }).then((t) => { words = readWords(t); if (page.isConnected) draw(); }).catch(() => { tell.textContent = 'The list of sounds could not be read. Go back and try again.'; });
}
