import { type Mode, type Song } from './songs';
/** Words to music: every syllable gets a beat and a pitch. Beats are counted from the start of the song. */
export interface Syl { text: string; end: boolean; strong: boolean; at: number; long: number; step: number; line: number }
export interface Score { syls: Syl[]; lines: { at: number; long: number; first: number; count: number; words: number }[]; beats: number; second: number }
export const MODES: Record<Mode, number[]> = { dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], ahava: [0, 1, 4, 5, 7, 8, 10] };
/** Chords by scale step, one for each half line. */
export const CHORDS: Record<Mode, number[][]> = { dorian: [[0, 6], [0, 3], [6, 0], [3, 0]], minor: [[0, 5], [3, 0], [5, 6], [6, 0]], phrygian: [[0, 1], [0, 3], [1, 0], [1, 0]], major: [[0, 3], [0, 4], [5, 3], [4, 0]], mixolydian: [[0, 6], [3, 0], [0, 3], [6, 0]], ahava: [[0, 1], [0, 3], [1, 0], [1, 0]] };
export const pitch = (s: Song, step: number) => s.root + 12 * Math.floor(step / 7) + MODES[s.mode][((step % 7) + 7) % 7];
export const dice = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
export function syllables(line: string) { return line.split(' ').flatMap((w) => w.split('-').map((p, i, a) => ({ text: p.replace('*', ''), strong: p.startsWith('*'), end: i === a.length - 1 }))); }
/** Put stressed syllables on the beats and let the others run between them. */
export function set(line: string, feel: 2 | 3): { at: number[]; beats: number; lead: number } {
  const s = syllables(line), strong = s.map((x) => x.strong), first = strong.indexOf(true), at: number[] = []; let beat = 0; const cut = feel === 3 ? { 1: [2 / 3], 2: [1 / 3, 2 / 3], 3: [1 / 3, 2 / 3, 5 / 6] } : { 1: [0.5], 2: [0.5, 0.75], 3: [0.25, 0.5, 0.75] };
  for (let i = 0; i < first; i++) at.push(-(first - i) / (feel === 3 ? 3 : first > 2 ? 4 : 2)); for (let i = first; i < s.length; ) { let j = i + 1; while (j < s.length && !strong[j]) j++; const gap = j - i - 1, tail = j === s.length; at.push(beat); if (gap > 3) { for (let k = 1; k <= gap; k++) at.push(beat + k / 2); beat += Math.ceil((gap + 1) / 2); } else { if (gap) for (const c of tail && gap === 1 ? [1] : tail && gap === 2 ? [0.5, 1] : cut[gap as 1 | 2 | 3]) at.push(beat + c); beat += 1; } i = j; }
  const last = at[at.length - 1]; return { at, beats: Math.max(4, Math.ceil((last + 1.4) / 2) * 2), lead: first };
}
const LEAD = 4, BREAK = 4;
export function compose(s: Song): Score {
  const r = dice(s.psalm * 7919 + 13), syls: Syl[] = [], lines: Score['lines'] = []; let now = LEAD; const tunes = s.lines.map(([, l], n) => { const p = set(l, s.feel), list = syllables(l), final = n === s.lines.length - 1, close = final ? 0 : n % 2 ? [0, 0, 2][Math.floor(r() * 3)] : [4, 4, 1][Math.floor(r() * 3)], from = n === 0 ? 0 : n % 2 ? 4 : [2, 4, 7][Math.floor(r() * 3)], peak = 5 + Math.floor(r() * 3) + (n >= s.lines.length - 3 ? 1 : 0), top = 0.3 + r() * 0.3, ch = CHORDS[s.mode][n % 4]; let was = from;
    const step = list.map((y, i) => { const u = list.length < 2 ? 1 : i / (list.length - 1), want = i === list.length - 1 || (final && i >= list.length - 1) ? close : u < top ? from + (peak - from) * (u / top) : peak + (close - peak) * ((u - top) / (1 - top)); let v: number; if (i === list.length - 1) v = close; else if (y.strong) { const c = ch[p.at[i] >= p.beats / 2 ? 1 : 0], tones = [-1, 0, 1].flatMap((o) => [0, 2, 4].map((t) => c + t + 7 * o)); v = tones.reduce((a, b) => (Math.abs(b - want) + Math.abs(b - was) * 0.35 < Math.abs(a - want) + Math.abs(a - was) * 0.35 ? b : a)); } else v = was + Math.max(-1, Math.min(1, Math.round(want - was + (r() - 0.5)))); v = Math.max(-2, Math.min(10, v)); was = v; return v; }); return { ...p, list, step }; });
  let second = 0; for (const pass of [0, 1]) { if (pass) { second = now; now += BREAK; } tunes.forEach((t) => { const first = syls.length, words = t.list.filter((x) => x.end).length; t.list.forEach((y, i) => syls.push({ ...y, at: now + t.at[i], long: (i < t.at.length - 1 ? t.at[i + 1] : t.beats - 0.5) - t.at[i], step: t.step[i], line: lines.length })); lines.push({ at: now, long: t.beats, first, count: t.list.length, words }); now += t.beats; }); }
  return { syls, lines, beats: now + 4, second };
}
export type Way = 0 | 1 | 2; export interface Note { at: number; hold: number; high: boolean; syl: number }
/** What the player plays, in seconds. */
export function chart(s: Song, m: Score, way: Way): Note[] {
  const sec = 60 / s.bpm, out: Note[] = []; m.syls.forEach((y, i) => { if (way === 0 && !y.strong) return; const at = y.at * sec, last = out[out.length - 1]; const near = way === 1 ? 0.27 : way === 0 ? 0.42 : 0.15; if (last && at - last.at < near) { if (!(y.strong && !m.syls[last.syl].strong)) return; out.pop(); } out.push({ at, hold: way && y.long >= 1.4 && y.long * sec > 0.8 ? (y.long - 0.4) * sec : 0, high: y.step >= 4, syl: i }); });
  const clamp = () => out.forEach((n, i) => { const next = out[i + 1]; if (next && n.hold) { n.hold = Math.min(n.hold, next.at - n.at - 0.3); if (n.hold < 0.4) n.hold = 0; } }); clamp();
  if (way === 2) { const extra: Note[] = []; for (const l of m.lines) for (let b = l.at; b < l.at + l.long; b += 0.5) { const t = b * sec; if (s.feel === 3 && b % 1) continue; if (!out.some((n) => t > n.at - 0.21 && t < n.at + n.hold + 0.21)) extra.push({ at: t, hold: 0, high: false, syl: -1 }); } for (const b of [m.second, m.second + 1, m.second + 2, 1, 2]) if (!out.some((n) => Math.abs(n.at - b * sec) < 0.3 || (b * sec > n.at && b * sec < n.at + n.hold + 0.2))) extra.push({ at: b * sec, hold: 0, high: false, syl: -1 }); out.push(...extra); out.sort((a, b) => a.at - b.at); } return out;
}
