import { bestFold, bestPleats, bestCut, type Line, type Shape } from './fold';
/* Cut any passage into a strip: one line for every word that comes back. */
const SMALL = new Set('a an the and but or nor for so yet if then than that this these those which who whom whose what when where why how is are was were be been being am art wast wert do doth dost did done have hath hast had having shall shalt will wilt would should may might can could let of in on at to unto from by with without into upon up down out over under after before against among between through as not no nor neither either both also even it its he him his she her hers they them their theirs we us our ours i me my mine you your yours ye thee thou thy thine there here all any every some such one other another said saith say saying therefore because now thus own himself herself themselves itself thyself yourselves ourselves myself about again make made maketh makest'.split(' '));
/** Words are "the same" when their stems are: love, loveth, loved. Plain rules, so it can be wrong now and then. */
export function stem(w: string): string {
  w = w.toLowerCase().replace(/[’']s?$/, '').replace(/[^a-z]/g, '');
  for (const [end, put] of [['eth', ''], ['est', ''], ['ing', ''], ['ied', 'y'], ['ies', 'y'], ['ed', ''], ['es', ''], ['s', ''], ['e', '']] as const) if (w.endsWith(end) && w.length - end.length >= 3 && !(end === 's' && w.endsWith('ss')) && !(end === 'ing' && w.length < 7)) { w = w.slice(0, -end.length) + put; break; }
  if (/([bdfgmnprt])\1$/.test(w) && w.length > 4) w = w.slice(0, -1); return w.replace(/e$/, '');
}
export interface Verse { ref: string; text: string }
interface Tok { w: string; key: string; ref?: string; stop: boolean; weak: boolean }
export function cut(verses: Verse[], most = 26): Line[] {
  const toks: Tok[] = []; for (const v of verses) v.text.split(/\s+/).forEach((w, i) => { const bare = w.toLowerCase().replace(/[^a-z’']/g, ''), key = SMALL.has(bare) || bare.length < 2 ? '' : stem(bare); toks.push({ w, key, stop: /[,;:.?!]\)?$/.test(w), weak: !key, ...(i ? {} : { ref: v.ref }) }); });
  const n: Record<string, number> = {}; toks.forEach((t) => { if (t.key) n[t.key] = (n[t.key] ?? 0) + 1; });
  const ks = toks.map((t, i) => (n[t.key] > 1 ? i : -1)).filter((i) => i >= 0), starts = [0];
  for (let j = 0; j + 1 < ks.length; j++) { const a = ks[j], b = ks[j + 1]; let at = -1; for (let i = b; i > a; i--) if (toks[i].ref) { at = i; break; } if (at < 0) for (let i = a; i < b; i++) if (toks[i].stop) at = i + 1; if (at < 0) { at = b; while (at - 1 > a && toks[at - 1].weak) at--; } starts.push(at); }
  return [...new Set(starts)].slice(0, most).map((s, j, all) => { const part = toks.slice(s, all[j + 1] ?? toks.length), tag = [...new Set(part.filter((t) => n[t.key] > 1).map((t) => t.key))]; const ref = part.find((t) => t.ref)?.ref; return { text: part.map((t) => (n[t.key] > 1 ? t.w.replace(/^([^A-Za-z]*)([A-Za-z’'-]*[A-Za-z])/, '$1{$2}') : t.w)).join(' '), tag, ...(ref ? { ref } : {}) }; });
}
export type How = 'fold' | 'pleat' | 'cut';
export const WAYS: Record<How, (l: Line[]) => { shape: Shape; gold: number; miss: number }> = { fold: bestFold, pleat: bestPleats, cut: bestCut };
export const worth = (b: { gold: number; miss: number }) => b.gold - b.miss * 0.5;
/** Shuffle the lines many times: how often does chance do at least as well? */
export function luck(lines: Line[], how: How, times = 1000, seed = 7): number {
  let r = seed; const rnd = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296), mine = worth(WAYS[how](lines)), a = lines.slice(); let hit = 0;
  for (let t = 0; t < times; t++) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (worth(WAYS[how](a)) >= mine - 1e-9) hit++; } return hit / times;
}
