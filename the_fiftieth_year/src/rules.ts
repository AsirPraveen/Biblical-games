/** The rules of The Fiftieth Year. Fields 0 to 6 belong to house 0 and 7 to 13 to house 1; sowing goes round in that order. */
export type House = 0 | 1;
export interface Game { grain: number[]; holder: House[]; barn: [number, number]; year: number; turn: House; first: House }
/** Sow a field, buying the last field if it may be bought, or redeem a field that was sold. */
export type Move = { sow: number; buy?: boolean } | { redeem: number } | { rest: true };
export const FULL = 4, KEEP = 1, LAST = 49, FIELDS = 14;
export const home = (f: number): House => (f < 7 ? 0 : 1), other = (h: House): House => (h ? 0 : 1), sabbath = (y: number) => y % 7 === 0;
/** The lots are drawn once and are the same for both houses. */
export const lots = (rnd: () => number, sum = 21): number[] => { const l = [2, 2, 2, 2, 2, 2, 2]; for (let n = sum - 14; n > 0; ) { const i = Math.floor(rnd() * 7); if (l[i] < 5) { l[i]++; n--; } } return l; };
export const begin = (first: House = 0, lot: number[] = [3, 3, 3, 3, 3, 3, 3]): Game => ({ grain: [...lot, ...lot], holder: Array.from({ length: 14 }, (_, i) => home(i)), barn: [0, 0], year: 1, turn: first, first });
/** The price of a field falls as the Jubilee comes near. */
export const price = (year: number) => Math.max(1, Math.ceil((50 - year) / PRICE.step)); export const PRICE = { step: 10, poor: 1 };
export const over = (g: Game) => g.year > LAST;
/** Where the last grain of a field would fall. The field that is sown is passed over. */
export function path(g: Game, f: number): number[] { const out: number[] = []; let at = f; for (let n = g.grain[f]; n > 0; n--) { at = (at + 1) % FIELDS; if (at === f) at = (at + 1) % FIELDS; out.push(at); } return out; }
export const canBuy = (g: Game, f: number) => { const p = path(g, f), last = p[p.length - 1]; return p.length > 0 && g.grain[last] <= PRICE.poor && p.indexOf(last) === p.length - 1 && g.holder[last] !== g.turn && g.barn[g.turn] >= price(g.year); };
export function moves(g: Game): Move[] {
  const out: Move[] = []; if (over(g)) return out; for (let f = 0; f < FIELDS; f++) { if (g.holder[f] === g.turn && g.grain[f]) { if (canBuy(g, f)) out.push({ sow: f, buy: true }); out.push({ sow: f }); } if (home(f) === g.turn && g.holder[f] !== g.turn && g.barn[g.turn] >= price(g.year)) out.push({ redeem: f }); } return out.length ? out : [{ rest: true }];
}
export type Event = { kind: 'sow'; from: number; path: number[] } | { kind: 'reap'; field: number; took: number; left: number } | { kind: 'buy'; field: number; price: number } | { kind: 'redeem'; field: number; price: number } | { kind: 'rest' } | { kind: 'gift'; fields: number[] } | { kind: 'sabbath'; year: number; fields: number[]; fed: [number, number] } | { kind: 'jubilee'; fields: number[] };
const copy = (g: Game): Game => ({ ...g, grain: g.grain.slice(), holder: g.holder.slice(), barn: [g.barn[0], g.barn[1]] });
export function play(was: Game, m: Move, log?: Event[]): Game {
  const g = copy(was), me = g.turn, you = other(me), cost = price(g.year);
  if ('sow' in m) {
    const p = path(g, m.sow), last = p[p.length - 1], buy = m.buy && canBuy(g, m.sow); g.grain[m.sow] = 0; for (const f of p) g.grain[f]++; log?.push({ kind: 'sow', from: m.sow, path: p });
    if (buy) { g.barn[me] -= cost; g.barn[you] += cost; g.holder[last] = me; log?.push({ kind: 'buy', field: last, price: cost }); }
    for (let f = last, n = 0; n < p.length && n < 13 && f !== m.sow && g.grain[f] === FULL; f = (f + 13) % 14, n++) { g.grain[f] = KEEP; g.barn[me] += FULL - KEEP; log?.push({ kind: 'reap', field: f, took: FULL - KEEP, left: KEEP }); }
  } else if ('redeem' in m) { g.barn[me] -= cost; g.barn[you] += cost; g.holder[m.redeem] = me; log?.push({ kind: 'redeem', field: m.redeem, price: cost }); }
  else log?.push({ kind: 'rest' });
  g.year++; g.turn = you;
  if (sabbath(g.year)) { const f = g.grain.flatMap((n, i) => (n <= GROW.upto ? [i] : [])); for (const i of f) g.grain[i]++; const fed: [number, number] = [0, 0]; for (const h of g.holder) fed[h] += GROW.feed; g.barn[0] += fed[0]; g.barn[1] += fed[1]; log?.push({ kind: 'sabbath', year: g.year, fields: f, fed }); g.year++; }
  if (over(g)) { const f = g.holder.flatMap((h, i) => (h !== home(i) ? [i] : [])); g.holder = g.holder.map((_, i) => home(i)); log?.push({ kind: 'jubilee', fields: f }); }
  /* Open thine hand wide: a house with nothing to sow is given grain from the other's barn. */
  else if (!g.holder.some((h, i) => h === g.turn && g.grain[i]) && g.barn[other(g.turn)] >= 3) { const f = [0, 1, 2, 3, 4, 5, 6].map((i) => i + g.turn * 7).filter((i) => g.holder[i] === g.turn).slice(0, 3); if (f.length) { g.barn[other(g.turn)] -= f.length; for (const i of f) g.grain[i]++; log?.push({ kind: 'gift', fields: f }); } }
  return g;
}
export const GROW = { upto: 0, feed: 1 };
/** What each house has when the count is made: its barn and the grain standing in its own fields. */
export const total = (g: Game): [number, number] => { const t: [number, number] = [g.barn[0], g.barn[1]]; g.grain.forEach((n, i) => (t[home(i)] += n)); return t; };
