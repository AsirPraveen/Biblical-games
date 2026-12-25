import type { Verse } from './cut';
let got: Promise<Map<string, string>> | null = null; export let BOOKS: string[] = [];
export function bible(): Promise<Map<string, string>> { return (got ??= fetch('bible.txt').then((r) => { if (!r.ok) throw new Error('no text'); return r.text(); }).then((t) => { const m = new Map<string, string>(); let b = ''; BOOKS = []; for (const l of t.split('\n')) if (l[0] === '#') { b = l.slice(1); BOOKS.push(b); } else { const i = l.indexOf(' '); m.set(`${b} ${l.slice(0, i)}`, l.slice(i + 1)); } return m; }).catch((e) => { got = null; throw e; })); }
/** Read "Isaiah 6:10", "neh 9:12-15", "1 cor 12:12", "Psalm 67" or "Jude 3". */
export function parse(q: string, books: string[], has: (r: string) => boolean): Verse['ref'][] | null {
  const m = q.trim().toLowerCase().replace(/[–—]/g, '-').replace(/^(i{1,3}) /, (_, i) => i.length + ' ').match(/^((?:[123] ?)?[a-z ]+?)\.? *(\d+)(?:\s*[:.]\s*(\d+)(?:\s*-\s*(\d+))?)?$/); if (!m) return null;
  const want = m[1].replace(/\s+/g, '').replace(/^psalm$/, 'psalms').replace(/^songofsongs$/, 'songofsolomon'), flat = (b: string) => b.toLowerCase().replace(/\s+/g, ''), book = books.find((b) => flat(b) === want) ?? (want.length > 1 ? books.find((b) => flat(b).startsWith(want)) ?? { jn: 'John', mt: 'Matthew', mk: 'Mark', lk: 'Luke', gn: 'Genesis', dt: 'Deuteronomy', php: 'Philippians', phm: 'Philemon', jas: 'James', jdg: 'Judges' }[want] : undefined); if (!book) return null;
  let ch = +m[2], a = m[3] ? +m[3] : 1, b = m[4] ? +m[4] : m[3] ? a : 999; if (!m[3] && !has(`${book} 2:1`) && ch > 1) { a = b = ch; ch = 1; } const out: string[] = []; for (let v = a; v <= Math.min(b, a + 175) && has(`${book} ${ch}:${v}`); v++) out.push(`${book} ${ch}:${v}`); return out.length ? out : null;
}
