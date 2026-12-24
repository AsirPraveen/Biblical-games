import books from './books.json';
import textUrl from './bible.txt?url';
import { type Books, Engine } from './engine';
let e: Engine; const ready = fetch(textUrl).then((r) => { if (!r.ok) throw new Error('The text could not be loaded'); return r.text(); }).then((t) => { e = new Engine(t, books as Books); });
/** Ask by name: find, suggest, chapter, verse. */
addEventListener('message', async (m: MessageEvent<{ id: number; ask: string; args: any[] }>) => { const { id, ask, args } = m.data; try { await ready; const out = ask === 'find' ? e.find(args[0], args[1]) : ask === 'suggest' ? e.suggest(args[0]) : ask === 'chapter' ? { from: e.start[args[0]], verses: e.verses.slice(e.start[args[0]], e.start[args[0] + 1]) } : ask === 'verses' ? (args[0] as string[]).map((r) => { const v = e.at(r); return { ref: r, v, text: e.verses[v], chapter: e.chapterOf[v] }; }) : ask === 'refs' ? (args[0] as number[]).map((v) => e.ref(v)) : true; postMessage({ id, out }); } catch (x) { postMessage({ id, bad: String(x) }); } });
