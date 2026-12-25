/* Real sound laws, worked on real sounds. A word is a list of sounds; a law changes every sound it fits, everywhere, and knows nothing of meaning. */
export type S = string;
export const VOW = new Set(['a', 'e', 'i', 'o', 'u', 'ee', 'ay', 'eye', 'oh', 'oo', 'ur', 'ow', 'aw', 'oy', 'er', 'ar', 'or', 'air', 'uh']);
const V = (s?: S) => !!s && VOW.has(s), FRONT = new Set(['e', 'i', 'ee', 'ay', 'eye', 'air']);
export type W = S[];
const map = (m: Record<S, S>) => (w: W): W => w.map((s) => m[s] ?? s);
/** ours: how it was; theirs: how they say it now. */
export interface Law { id: string; ours: string; theirs: string; note?: string; ex: string; run: (w: W) => W }
const L = (id: string, ours: string, theirs: string, ex: string, run: Law['run'], note?: string): Law => ({ id, ours, theirs, ex, run, ...(note ? { note } : {}) });
export const LAWS: Law[] = [
  L('pf', 'p', 'f', 'Latin pater is English father. Arabic did the same.', map({ p: 'f' })),
  L('btp', 'b d g', 'p t k', 'Latin duo is English two. Old Egyptian hardly had b, d and g at all.', map({ b: 'p', d: 't', g: 'k' })),
  L('wv', 'w', 'v', 'English water is German Wasser, said “vasser”.', map({ w: 'v' })),
  L('thd', 'th', 'd', 'English thing is Dutch ding.', map({ th: 'd', dh: 'd' })),
  L('sh', 's', 'h', 'The river Sindhu became Hindu in Persian, and so we say India.', (w) => w.map((s, i) => (s === 's' && V(w[i + 1]) ? 'h' : s)), 'before a vowel'),
  L('kch', 'k', 'ch', 'Latin centum, said “kentum”, is Italian cento, said “chento”.', (w) => w.map((s, i) => (s === 'k' && FRONT.has(w[i + 1]) ? 'ch' : s)), 'before e and i'),
  L('bv', 'b', 'v', 'Hebrew and Aramaic say v for b after a vowel, and Greek came to say it everywhere.', map({ b: 'v' })),
  L('vb', 'v', 'b', 'Latin vivere is Spanish vivir, said “bibir”.', map({ v: 'b' })),
  L('est', 'st', 'est', 'Latin schola is Spanish escuela. Romans were writing it so by the second century.', (w) => (w[0] === 's' && w[1] && !V(w[1]) ? ['e', ...w] : w), 'e before s and a consonant'),
  L('eye', 'ee', 'eye', 'Old English mīn, said “meen”, is our mine.', map({ ee: 'eye' })),
  L('ow', 'oo', 'ow', 'Old English hūs, said “hoos”, is our house.', map({ oo: 'ow', ur: 'ow' })),
  L('ao', 'a', 'o', 'Phoenicians and Hebrews turned a long a to o: Aramaic shlama, Hebrew shalom.', map({ a: 'o', ar: 'or' })),
  L('fin', 'last sound', 'lost', 'Latin est, “is”, is French est, said “ay”.', (w) => (w.length > 2 && !V(w[w.length - 1]) ? w.slice(0, -1) : w), 'when it is a consonant'),
  L('hh', 'h', 'lost', 'Latin hora is Italian ora. English hour lost it too.', (w) => (w[0] === 'h' && w.length > 1 ? w.slice(1) : w), 'at the start'),
  L('kkh', 'k', 'kh', 'English make is German machen, with the sound in loch. Aramaic does it after a vowel.', map({ k: 'kh' })),
  L('tts', 't', 'ts', 'English ten is German zehn, said “tsayn”.', map({ t: 'ts' })),
  L('gj', 'g', 'j', 'Hebrew gamal, a camel, is Arabic jamal.', map({ g: 'j' })),
  L('shs', 'sh', 's', 'Say now Shibboleth: and he said Sibboleth. (Judges 12:6)', map({ sh: 's' })),
  L('zs', 'z v', 's f', 'In Amsterdam the Dutch words zee and vis, sea and fish, are now said “say” and “fiss”.', map({ z: 's', v: 'f' })),
  L('ie', 'i', 'e', 'Latin bibere, to drink, is Italian bevere, later bere.', map({ i: 'e' })),
  L('ohoo', 'oh', 'oo', 'Old English mōna, said “mohna”, is our moon.', map({ oh: 'oo' })),
  L('rr', 'r', 'lost', 'London says “wata” for water. Boston does too.', map({ er: 'uh', ar: 'o', or: 'aw', air: 'e' }), 'after a vowel'),
];
export const LAW: Record<string, Law> = Object.fromEntries(LAWS.map((l) => [l.id, l]));
const SP: Record<S, string> = { eye: 'y', dh: 'th', ur: 'oo' };
/** Write sounds down so that an English reader says them more or less right. */
export const spell = (w: W): string => pieces(w).join('');
export function pieces(w: W): string[] { if (w.length === 1 && w[0] === 'eye') return ['I']; return w.map((s, i) => { const n = w[i + 1], p = w[i - 1]; if (s === 'eye') return i ? 'y' : 'ey'; if (s === 'uh') return !n || !p ? 'a' : 'e'; if (s === 'ay' && n) return 'ai'; if (s === 'oh' && n) return 'oa'; if (s === 'i' && !n) return 'ih'; if (s === 'e' && !n) return 'eh'; if (s === 'a' && !n) return 'ah'; if (s === 'o' && !n) return 'oh'; if (s === 'ur' && !n) return 'uh'; if (s === 's' && V(p) && !n) return 'ss'; if (s === 'k' && !n && ['a', 'e', 'i', 'o', 'u'].includes(p ?? '')) return 'ck'; return SP[s] ?? s; }); }
export const drift = (w: W, laws: string[]): W => laws.reduce((x, l) => LAW[l].run(x), w);
/** The names of God are left whole in every tongue here. */
export const NAMES = new Set(['god', 'lord', 'jesus', 'christ', 'jehovah', 'jah', 'emmanuel', 'immanuel', 'ghost', 'holy']);
/** Say a word after these laws: its own spelling if nothing in it has changed. */
export function say(word: string, sounds: W | undefined, laws: string[]): { t: string; same: boolean } { const m = word.match(/^([^A-Za-z]*)(.*?)([^A-Za-z]*)$/)!; if (!sounds || NAMES.has(m[2].toLowerCase())) return { t: word, same: true }; const now = drift(sounds, laws); if (now.join() === sounds.join()) return { t: word, same: true }; let t = spell(now); if (/^[A-Z]/.test(m[2])) t = m[2] === m[2].toUpperCase() && m[2].length > 1 ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1); return { t: m[1] + t + m[3], same: false }; }
const ARPA: Record<string, S> = { AA: 'o', AE: 'a', AO: 'aw', AW: 'ow', AY: 'eye', EH: 'e', ER: 'er', EY: 'ay', IH: 'i', IY: 'ee', OW: 'oh', OY: 'oy', UH: 'ur', UW: 'oo', HH: 'h', JH: 'j', DH: 'dh', TH: 'th', NG: 'ng', ZH: 'zh' };
/** From the CMU Pronouncing Dictionary's signs to ours. */
export function arpa(t: string): W { const a = t.trim().split(/\s+/), out: W = []; for (let i = 0; i < a.length; i++) { const p = a[i].replace(/\d/, ''), r = a[i + 1] === 'R'; if (r && p === 'AA') { out.push('ar'); i++; } else if (r && p === 'AO') { out.push('or'); i++; } else if (r && p === 'EH') { out.push('air'); i++; } else if (p === 'AH') out.push(a[i].endsWith('0') ? 'uh' : 'u'); else out.push(ARPA[p] ?? p.toLowerCase()); } return out; }
