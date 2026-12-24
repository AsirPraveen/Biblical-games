// Packs the King James text into one plain file: a line for every verse, and the length of every chapter.
import { readFileSync, writeFileSync } from 'node:fs';
const k = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')), books = [], lines = [];
for (const [ref, text] of Object.entries(k)) { const [, book, c, v] = /^(.*) (\d+):(\d+)$/.exec(ref); let b = books[books.length - 1]; if (!b || b[0] !== book) books.push((b = [book, []])); if (b[1].length !== +c) { if (b[1].length !== c - 1) throw new Error(ref); b[1].push(0); } if (++b[1][c - 1] !== +v) throw new Error(ref); lines.push(text.replace(/\s+/g, ' ').trim()); }
writeFileSync('src/bible.txt', lines.join('\n')); writeFileSync('src/books.json', JSON.stringify(books)); console.log(books.length, 'books', books.reduce((a, b) => a + b[1].length, 0), 'chapters', lines.length, 'verses');
