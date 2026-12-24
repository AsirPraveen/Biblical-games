/** Finding verses, and breaking them into lines. */
export type Bible = [name: string, chapters: string[][]][];
export interface Passage { ref: string; text: string }
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ALIAS: Record<string, string> = { psalm: 'Psalms', ps: 'Psalms', pss: 'Psalms', songofsongs: 'Song of Solomon', canticles: 'Song of Solomon', mt: 'Matthew', mk: 'Mark', lk: 'Luke', jn: 'John', jhn: 'John', phil: 'Philippians', philem: 'Philemon', jas: 'James', jude: 'Jude', rev: 'Revelation', revelations: 'Revelation', gen: 'Genesis', ex: 'Exodus', is: 'Isaiah', jer: 'Jeremiah', eccl: 'Ecclesiastes', pr: 'Proverbs', prov: 'Proverbs', dt: 'Deuteronomy', deut: 'Deuteronomy', jdg: 'Judges', '1jn': '1 John', '2jn': '2 John', '3jn': '3 John', '1pet': '1 Peter', '2pet': '2 Peter' };
export function book(b: Bible, name: string): number {
  const n = squash(name.replace(/^(first|1st|i)\s+/i, '1 ').replace(/^(second|2nd|ii)\s+/i, '2 ').replace(/^(third|3rd|iii)\s+/i, '3 ')); if (!n) return -1;
  const want = ALIAS[n] ? squash(ALIAS[n]) : n, exact = b.findIndex(([x]) => squash(x) === want); return exact >= 0 ? exact : n.length < 2 ? -1 : b.findIndex(([x]) => squash(x).startsWith(want));
}
export const title = (name: string) => (name === 'Psalms' ? 'Psalm' : name);
export const LONGEST = 700;
/** "John 3:16", "ps 23", "1 cor 13:4-7". A long passage stops at a verse end. */
export function lookUp(b: Bible, q: string): Passage | null {
  const m = q.trim().match(/^(.*?[a-z])\.?\s*(\d+)(?:\s*[:. ]\s*(\d+)(?:\s*[-\u2013]\s*(\d+))?)?$/i); if (!m) return null;
  const i = book(b, m[1]); if (i < 0) return null; const [name, ch] = b[i];
  let c = +m[2], v = +(m[3] ?? 1), to = +(m[4] ?? m[3] ?? 1); if (ch.length === 1 && !m[3]) { v = c; to = c; c = 1; }
  const list = ch[c - 1]; if (!list?.[v - 1]) return null; to = Math.max(v, Math.min(to, list.length)); let text = list[v - 1], last = v;
  while (last < to && text.length + list[last].length < LONGEST) text += ` ${list[last++]}`;
  return { ref: `${title(name)} ${c}:${v}${last > v ? `\u2013${last}` : ''}`, text };
}
/** Verses that hold all these words. */
export function search(b: Bible, q: string, most = 40): Passage[] {
  const w = q.toLowerCase().split(/[^a-z']+/).filter((x) => x.length > 1); if (!w.length) return [];
  const out: (Passage & { s: number })[] = [], phrase = w.join(' ');
  for (const [name, ch] of b) ch.forEach((c, ci) => c.forEach((t, vi) => { const l = t.toLowerCase(); if (!w.every((x) => l.includes(x))) return; const words = new Set(l.split(/[^a-z']+/)); out.push({ ref: `${title(name)} ${ci + 1}:${vi + 1}`, text: t, s: (l.replace(/[^a-z' ]/g, '').includes(phrase) ? 5 : 0) + w.filter((x) => words.has(x)).length * 2 - t.length / 400 }); }));
  return out.sort((x, y) => y.s - x.s).slice(0, most).map(({ ref, text }) => ({ ref, text }));
}
export const LOVED = ['John 3:16', 'Psalms 23:1', 'Philippians 4:13', 'Isaiah 40:31', 'Joshua 1:9', 'Romans 8:28', 'Jeremiah 29:11', 'Matthew 11:28', 'Proverbs 3:5', 'Psalms 119:105', 'John 1:5', 'Numbers 6:24', 'Lamentations 3:22', 'Psalms 46:10', 'Micah 6:8', '1 Corinthians 13:13', 'Isaiah 9:6', 'Luke 2:14', 'Galatians 5:22', 'Matthew 5:9', 'Psalms 121:1', 'Isaiah 43:2', 'John 14:27', 'Hebrews 11:1', '1 John 4:19', 'Genesis 1:1', 'Psalms 19:1', 'Revelation 21:4', 'Ecclesiastes 3:1', 'Ruth 1:16'];

export interface Line { words: string[]; x: number; width: number; used: number; last: boolean }
export interface Set { size: number; lead: number; lines: Line[]; initial: string; before: string; drop: number; box: number; height: number }
export type Measure = (text: string, size: number) => number;
/** The largest writing that fits the space, with room for a great first letter. */
export function setText(text: string, measure: Measure, width: number, height: number, o: { max: number; lead: number; drop: number }): Set {
  const at = text.search(/[A-Za-z]/), before = text.slice(0, at), initial = text[at].toUpperCase(), rest = text.slice(at + 1);
  const attempt = (size: number): Set | null => {
    const lead = size * o.lead, drop = text.length < 70 ? 2 : o.drop, box = lead * drop - (lead - size) * 0.8, gap = size * 0.32, space = measure(' ', size), words = rest.trimStart().split(/\s+/).filter(Boolean), lines: Line[] = []; let cur: string[] = [], used = 0;
    const room = () => (lines.length < drop ? width - box - gap : width);
    for (const w of words) { const n = measure(w, size); if (n > room()) return null; if (cur.length && used + space + n > room()) { lines.push({ words: cur, x: width - room(), width: room(), used, last: false }); cur = []; used = 0; if (n > room()) return null; } used += (cur.length ? space : 0) + n; cur.push(w); }
    if (cur.length) lines.push({ words: cur, x: width - room(), width: room(), used, last: true });
    const h = Math.max(lines.length, drop) * lead; return h <= height ? { size, lead, lines, initial, before, drop, box, height: h } : null;
  };
  let lo = 8, hi = o.max, best = attempt(lo); if (!best) best = attempt(5)!; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, t = attempt(m); if (t) { best = t; lo = m; } else hi = m; } return best;
}
