/** The card game. Every card has two ends, and the two ends always add up to ten. */
export type Side = 0 | 1; export interface Card { house: number; n: number } export interface Play { card: number; turn: boolean }
export const HOUSES = ['rings', 'cups', 'scrolls', 'horses'] as const; export const DECK: Card[] = [...Array(36).keys()].map((i) => ({ house: Math.floor(i / 9), n: (i % 9) + 1 }));
/** A chapter's rules. `low`: the one with less favour wins. `ahead`: favour the other side begins with. */
export interface Rules { hands: number; turns: [number, number]; lot: boolean; restless: boolean; sceptres: boolean; low: boolean; open: number; ahead: number }
export interface Hand { rules: Rules; hands: [number[], number[]]; led: Play | null; leader: Side; turns: [number, number]; lot: number; lots: number[]; favour: [number, number]; tricks: [number, number]; seen: number[]; voids: [boolean[], boolean[]]; open: number[] }
export type Rnd = () => number; export const rnd = (seed: number): Rnd => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const shuffle = <T>(a: T[], r: Rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function deal(rules: Rules, leader: Side, r: Rnd): Hand { const d = shuffle([...DECK.keys()], r), lots = rules.restless ? shuffle([0, 1, 2, 3], r).slice(0, 3) : [Math.floor(r() * 4)], hands: [number[], number[]] = [d.slice(0, 9).sort((a, b) => a - b), d.slice(9, 18).sort((a, b) => a - b)]; return { rules, hands, led: null, leader, turns: [...rules.turns], lot: rules.lot ? lots[0] : -1, lots, favour: [0, 0], tricks: [0, 0], seen: [], voids: [Array(4).fill(false), Array(4).fill(false)], open: [...hands[1]].sort((a, b) => DECK[b].n - DECK[a].n).slice(0, rules.open) }; }
export const mover = (h: Hand): Side => (h.led ? ((1 - h.leader) as Side) : h.leader); export const over = (h: Hand) => !h.led && !h.hands[0].length;
export function legal(h: Hand): number[] { const own = h.hands[mover(h)]; if (!h.led) return own; const s = DECK[h.led.card].house, f = own.filter((c) => DECK[c].house === s); return f.length ? f : own; }
export const worth = (card: number, rules: Rules) => (rules.sceptres && DECK[card].n === 5 ? 2 : 0);
/** Does the second card win? Two turns cancel each other. */
export function beats(a: Play, b: Play, lot: number) { const A = DECK[a.card], B = DECK[b.card], t = a.turn !== b.turn; if (A.house === B.house) return t ? B.n < A.n : B.n > A.n; return B.house === lot; }
export interface Trick { plays: [Play, Play]; by: [Side, Side]; winner: Side; got: number; turned: boolean }
export function play(h: Hand, p: Play): Trick | null {
  const m = mover(h); if (!legal(h).includes(p.card)) throw new Error('not legal'); if (p.turn) { if (h.turns[m] < 1) throw new Error('no turns left'); h.turns[m]--; } h.hands[m] = h.hands[m].filter((c) => c !== p.card); h.seen.push(p.card); if (!h.led) { h.led = p; return null; }
  const a = h.led; if (DECK[a.card].house !== DECK[p.card].house) h.voids[m][DECK[a.card].house] = true; const winner = beats(a, p, h.lot) ? m : h.leader, got = 1 + worth(a.card, h.rules) + worth(p.card, h.rules), by: [Side, Side] = [h.leader, m]; h.favour[winner] += got; h.tricks[winner]++; h.leader = winner; h.led = null; const done = h.tricks[0] + h.tricks[1]; if (h.rules.restless && done % 3 === 0 && done < 9) h.lot = h.lots[done / 3]; return { plays: [a, p], by, winner, got, turned: a.turn !== p.turn };
}
export const copy = (h: Hand): Hand => ({ ...h, hands: [h.hands[0].slice(), h.hands[1].slice()], turns: [...h.turns], favour: [...h.favour], tricks: [...h.tricks], seen: h.seen.slice(), voids: [h.voids[0].slice(), h.voids[1].slice()] });
/** Who has won the chapter. An even count goes to the player. */
export const verdict = (r: Rules, total: [number, number]): Side => (r.low ? (total[0] <= total[1] ? 0 : 1) : total[0] >= total[1] ? 0 : 1);
