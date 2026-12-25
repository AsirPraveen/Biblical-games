/* Go through the whole Bible, cut every passage of one to four verses into a strip, and keep the ones that fold, pleat or roll best. */
import { readFileSync, writeFileSync } from 'node:fs';
import { cut, luck, stem, WAYS, type How, type Verse } from '../src/cut';
import { golden } from '../src/fold';
import { plain } from '../src/texts';
const K = JSON.parse(readFileSync('../_shared/kjv.json', 'utf8')) as Record<string, string>, V: Verse[] = Object.entries(K).map(([ref, text]) => ({ ref, text })), ch = (r: string) => r.replace(/:.*/, '');
// Rare words count for more than common ones, and a word counts for less each time it is used again.
const df: Record<string, number> = {}; for (const v of V) for (const k of new Set(v.text.split(/\s+/).map(stem))) df[k] = (df[k] ?? 0) + 1;
const rare = (k: string) => Math.max(0.05, Math.min(1, Math.log(V.length / (df[k] ?? 1)) / 6 - 0.25)), DULL = new Set(['son', 'begat', 'hundr', 'thousand', 'twenty', 'chief', 'nam', 'nin', 'sev', 'cubit', 'shekel', 'duk', 'daught']);
const out: { how: How; i: number; n: number; g: number; m: number; v: number; p: number }[] = []; let seen = 0;
for (let i = 0; i < V.length; i++) for (let n = 1; n <= 4; n++) { const vs = V.slice(i, i + n); if (vs.length < n || ch(vs[n - 1].ref) !== ch(V[i].ref)) break; seen++; const L = cut(vs); if (L.length < 4 || L.length > 12 || L.some((l) => plain(l.text).length > 105)) continue;
  for (const how of ['fold', 'pleat', 'cut'] as How[]) { const b = WAYS[how](L); if (b.gold < 3 || b.miss > 1) continue; const G = golden(L, b.shape), times: Record<string, number> = {}; let v = -b.miss * 0.6 - L.length * 0.05; for (const [x] of G) for (const t of L[x].tag) { times[t] = (times[t] ?? 0) + 1; if (!DULL.has(t)) v += rare(t) / (how === 'cut' ? Math.sqrt(times[t]) : times[t]); } const kinds = Object.keys(times).filter((t) => !DULL.has(t)).length; if (kinds < (how === 'cut' ? 2 : 3)) continue; if (how === 'pleat' && (G.some(([x, y]) => y - x > 1) || kinds < G.length)) continue; out.push({ how, i, n, g: b.gold, m: b.miss, v, p: 0 }); } }
const kept: typeof out = [], used = new Set<number>(), left: Record<How, number> = { fold: 120, pleat: 70, cut: 70 };
for (const o of out.sort((a, b) => b.v - a.v)) { if (!left[o.how]) continue; let clash = false; for (let j = o.i; j < o.i + o.n; j++) if (used.has(j)) clash = true; if (clash) continue; o.p = luck(cut(V.slice(o.i, o.i + o.n)), o.how, 400); if (o.p > (o.how === 'pleat' ? 0.15 : 0.05)) continue; for (let j = o.i; j < o.i + o.n; j++) used.add(j); kept.push(o); left[o.how]--; }
writeFileSync('src/finds.json', JSON.stringify(kept.map((o) => [o.how, V[o.i].ref, o.n, o.g, o.m]))); console.log(seen, 'passages', out.length, 'candidates', left);
for (const how of ['fold', 'pleat', 'cut']) for (const o of kept.filter((k) => k.how === how).slice(0, 16)) console.log(how, V[o.i].ref, '+' + (o.n - 1), o.g, o.m, o.p, '|', cut(V.slice(o.i, o.i + o.n)).map((l) => l.text.match(/\{[^}]+\}/g)?.join('+').replace(/[{}]/g, '')).join(' '));
