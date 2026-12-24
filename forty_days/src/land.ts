/** The journey as plain rules. Nothing here draws or listens. A `Run` is plain data, so it can be saved after every turn. */
import { FOV, Map as Maps, RNG } from 'rot-js';

export const W = 27, H = 44;
export const GROUND = 0, ROCK = 1, SCREE = 2, WELL = 3, JUNIPER = 4, CAVE = 5, WAY = 6;
export const DAY = 150;
export type Hour = 'morning' | 'noon' | 'afternoon' | 'dusk' | 'night';
export const hour = (t: number): Hour => { const d = t % DAY; return d < 45 ? 'morning' : d < 62 ? 'noon' : d < 100 ? 'afternoon' : d < 110 ? 'dusk' : 'night'; };

export type ItemKind = 'cake' | 'skin' | 'stone' | 'coals' | 'raven';
export type FoeKind = 'rider' | 'lion' | 'viper';
export interface Foe { kind: FoeKind; x: number; y: number; mood: 'calm' | 'hunt' | 'seek' | 'stunned' | 'flee' | 'reared'; tx: number; ty: number; wait: number; half: boolean }
export interface Item { kind: ItemKind; x: number; y: number }
export interface Omen { x: number; y: number; at: number; kind: 'wind' | 'quake' | 'fire' }
export type GiftKey = 'skin' | 'heart' | 'long' | 'quick' | 'loins' | 'ravens' | 'watch' | 'feet' | 'rest' | 'pouch';
export interface Run {
  seed: number; r: number; land: number; tick: number; x: number; y: number;
  cells: number[]; seen: number[]; lit: number[]; foes: Foe[]; items: Item[]; omens: Omen[];
  strength: number; water: number; pouch: ItemKind[]; gifts: GiftKey[]; offer: GiftKey[];
  mantle: number; rest: number; dry: number; ease: number; free: number; angel: boolean;
  end: '' | 'land' | 'angel' | 'over' | 'horeb'; by: string; log: string[]; told: number;
}

export const LANDS = [
  { name: 'Jezreel', say: 'Jezebel has sworn to kill you by tomorrow. Go south.', riders: 1, lions: 0, vipers: 0, scree: 0.05, wells: 2, trees: 12, rock: 0.47, start: 0 },
  { name: 'The hills of Ephraim', say: 'Riders cannot follow over scree, nor see you in a tree or a cave.', riders: 2, lions: 0, vipers: 0, scree: 0.09, wells: 2, trees: 12, rock: 0.50, start: 30 },
  { name: 'Judah, by night', say: 'The night is cool. But lions walk in it.', riders: 1, lions: 2, vipers: 0, scree: 0.08, wells: 2, trees: 11, rock: 0.50, start: 104 },
  { name: 'Beersheba', say: 'You leave your servant here, and go on alone.', riders: 2, lions: 1, vipers: 2, scree: 0.08, wells: 2, trees: 11, rock: 0.48, start: 0 },
  { name: 'A day into the wilderness', say: 'The sun is the enemy now. Walk in the shadow of the rocks.', riders: 1, lions: 1, vipers: 3, scree: 0.1, wells: 1, trees: 10, rock: 0.45, start: 25 },
  { name: 'Paran', say: 'Raiders ride here too. No one knows your name.', riders: 3, lions: 1, vipers: 3, scree: 0.12, wells: 1, trees: 10, rock: 0.49, start: 0 },
  { name: 'The great wilderness', say: 'Fiery serpents, and drought, where there was no water.', riders: 2, lions: 2, vipers: 5, scree: 0.13, wells: 1, trees: 9, rock: 0.47, start: 20 },
  { name: 'The foot of the mount', say: 'Forty days are nearly walked.', riders: 3, lions: 3, vipers: 3, scree: 0.14, wells: 1, trees: 10, rock: 0.51, start: 60 },
  { name: 'Horeb', say: 'Marked ground will be struck. Keep moving, and go up.', riders: 0, lions: 0, vipers: 0, scree: 0.06, wells: 1, trees: 3, rock: 0.47, start: 100 },
];
export const LAST = LANDS.length - 1;

export const GIFTS: Record<GiftKey, { name: string; say: string; ref: string }> = {
  skin: { name: 'A larger skin', say: 'Carry 10 more water.', ref: '1 Kings 19:6' },
  heart: { name: 'The strength of that meat', say: 'Two more strength, for good.', ref: '1 Kings 19:8' },
  long: { name: 'A wide mantle', say: 'The mantle hides you 4 turns longer.', ref: '1 Kings 19:13' },
  quick: { name: 'A ready mantle', say: 'The mantle is ready again sooner.', ref: '1 Kings 19:19' },
  loins: { name: 'Girded loins', say: 'When a rider sees you, he loses 3 turns.', ref: '1 Kings 18:46' },
  ravens: { name: 'Ravens', say: 'A cake is brought to you at every new land.', ref: '1 Kings 17:6' },
  watch: { name: 'Seven times toward the sea', say: 'You always know where the riders are.', ref: '1 Kings 18:43' },
  feet: { name: 'Quiet feet', say: 'Riders and lions notice you 2 cells later.', ref: '1 Kings 19:12' },
  rest: { name: 'Sleep under the juniper', say: 'Resting in shade heals twice as fast.', ref: '1 Kings 19:5' },
  pouch: { name: 'A deeper pouch', say: 'Carry 2 more things.', ref: '1 Kings 17:12' },
};

export const has = (s: Run, g: GiftKey) => s.gifts.includes(g);
export const most = (s: Run) => ({ strength: 10 + (has(s, 'heart') ? 2 : 0), water: 30 + (has(s, 'skin') ? 10 : 0), pouch: 4 + (has(s, 'pouch') ? 2 : 0), mantle: has(s, 'quick') ? 22 : 36, hidden: 6 + (has(s, 'long') ? 4 : 0) });
const at = (x: number, y: number) => y * W + x;
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
export const cell = (s: Run, x: number, y: number) => (inside(x, y) ? s.cells[at(x, y)] : ROCK);
export const far = (ax: number, ay: number, bx: number, by: number) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));

/** One number from the run's own chance, so that a saved run goes on just as it would have. */
export function roll(s: Run): number { s.r = (s.r + 0x6d2b79f5) | 0; let t = Math.imul(s.r ^ (s.r >>> 15), 1 | s.r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const pick = <T>(s: Run, a: T[]): T => a[Math.floor(roll(s) * a.length)];
const tell = (s: Run, t: string) => { s.told = s.tick; s.log.push(t); if (s.log.length > 6) s.log.shift(); };

export function start(seed: number): Run {
  const s: Run = { seed, r: seed, land: 0, tick: 0, x: 0, y: 0, cells: [], seen: [], lit: [], foes: [], items: [], omens: [], strength: 10, water: 30, pouch: ['cake'], gifts: [], offer: [], mantle: 0, rest: 0, dry: 0, ease: 0, free: 0, angel: false, end: '', by: '', log: [], told: 0 };
  lay(s); return s;
}

/** Steps to every cell from one place, for feet that may or may not cross scree. */
export function reach(s: Run, x: number, y: number, ok: (c: number, i: number) => boolean): Int32Array {
  const d = new Int32Array(W * H).fill(-1), q = [at(x, y)]; d[q[0]] = 0;
  for (let n = 0; n < q.length; n++) { const i = q[n], cx = i % W, cy = (i - cx) / W; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = cx + dx, ny = cy + dy; if ((!dx && !dy) || !inside(nx, ny)) continue; const j = at(nx, ny); if (d[j] < 0 && ok(s.cells[j], j)) { d[j] = d[i] + 1; q.push(j); } } }
  return d;
}
const walk = (c: number) => c !== ROCK;

function lay(s: Run) {
  const l = LANDS[s.land];
  RNG.setSeed(Math.floor(roll(s) * 1e9) + 1);
  const m = new Maps.Cellular(W, H, { born: [5, 6, 7, 8], survive: [4, 5, 6, 7, 8] });
  s.cells = new Array(W * H).fill(GROUND); m.randomize(l.rock); for (let i = 0; i < 2; i++) m.create();
  m.create((x, y, v) => { s.cells[at(x, y)] = v || x === 0 || x === W - 1 || y === 0 || y === H - 1 ? ROCK : GROUND; });
  // Join every pocket worth having to the largest one by cutting a pass; fill the small ones.
  for (;;) {
    const first = s.cells.findIndex(walk), parts: number[][] = [], done = new Uint8Array(W * H);
    for (let i = Math.max(0, first); i < W * H; i++) if (walk(s.cells[i]) && !done[i]) { const d = reach(s, i % W, Math.floor(i / W), walk), p: number[] = []; d.forEach((v, j) => { if (v >= 0) { p.push(j); done[j] = 1; } }); parts.push(p); }
    parts.sort((a, b) => b.length - a.length); for (const p of parts.slice(1)) if (p.length < 9) for (const j of p) s.cells[j] = ROCK;
    const other = parts.slice(1).find((p) => p.length >= 9); if (!other) break;
    let best = [0, 0, 1e9]; for (const a of other) for (let n = 0; n < parts[0].length; n += 3) { const b = parts[0][n], v = Math.abs((a % W) - (b % W)) + Math.abs(Math.floor(a / W) - Math.floor(b / W)); if (v < best[2]) best = [a, b, v]; }
    let x = best[0] % W, y = Math.floor(best[0] / W); const tx = best[1] % W, ty = Math.floor(best[1] / W); while (x !== tx || y !== ty) { if (x !== tx) x += Math.sign(tx - x); else y += Math.sign(ty - y); s.cells[at(x, y)] = GROUND; }
  }
  const free = () => s.cells.flatMap((c, i) => (c === GROUND ? [i] : []));
  // Horeb is climbed upward; every other land is crossed southward.
  const up = s.land === LAST, all = free(), top = all.filter((i) => Math.floor(i / W) === Math.floor(all[0] / W)), low = all.filter((i) => Math.floor(i / W) === Math.floor(all[all.length - 1] / W));
  const from = pick(s, up ? low : top), to = pick(s, up ? top : low);
  s.x = from % W; s.y = Math.floor(from / W); s.cells[to] = WAY;
  const d = reach(s, s.x, s.y, walk), road = d[to];
  const put = (kind: number, n: number, good: (i: number) => boolean) => { for (let k = 0; k < n; k++) { const a = free().filter((i) => i !== from && good(i)); if (a.length) s.cells[pick(s, a)] = kind; } };
  const near = (i: number, c: number) => { let n = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (cell(s, (i % W) + x, Math.floor(i / W) + y) === c) n++; return n; };
  const wells: number[] = []; for (let k = 0; k < l.wells; k++) { const lo = (road * (k + 0.6)) / (l.wells + 0.4), a = free().filter((i) => d[i] > lo - 5 && d[i] < lo + 9 && i !== from); if (a.length) { const w = pick(s, a); s.cells[w] = WELL; wells.push(w); } }
  put(JUNIPER, l.trees, (i) => d[i] > 3 && near(i, ROCK) < 5 && near(i, JUNIPER) === 0); put(CAVE, 2, (i) => d[i] > 5 && near(i, ROCK) >= 5);
  let scree = Math.round(l.scree * free().length); while (scree > 0) { const a = free().filter((i) => d[i] > 4); if (!a.length) break; let i = pick(s, a); for (let n = 0; n < 7 && scree > 0; n++) { if (s.cells[i] === GROUND && i !== from) { s.cells[i] = SCREE; scree--; } const b = [i - 1, i + 1, i - W, i + W].filter((j) => s.cells[j] === GROUND); if (!b.length) break; i = pick(s, b); } }
  // Creatures and things lie away from where you come in.
  const open = free().filter((i) => d[i] > 10 && i !== to && far(i % W, Math.floor(i / W), s.x, s.y) > 6), foe = (kind: FoeKind, n: number, ok = (_: number) => true) => { for (let k = 0; k < n; k++) { const a = open.filter((i) => ok(i) && !s.foes.some((f) => far(f.x, f.y, i % W, Math.floor(i / W)) < 5)); if (!a.length) continue; const i = pick(s, a), x = i % W, y = Math.floor(i / W); s.foes.push({ kind, x, y, mood: 'calm', tx: x, ty: y, wait: 0, half: false }); } };
  s.foes = []; foe('rider', l.riders, (i) => d[i] > 13); foe('lion', l.lions, (i) => d[i] > 13); // A viper may never close the only pass: the way on must be open with all of them left alone.
  const shut = new Set<number>(), ring = (i: number) => [-W - 1, -W, -W + 1, -1, 0, 1, W - 1, W, W + 1].map((k) => i + k), passes = (i: number) => { const b = new Set([...shut, ...ring(i)]); return !b.has(from) && !b.has(to) && reach(s, s.x, s.y, (c, j) => walk(c) && !b.has(j))[to] >= 0; };
  for (let k = 0; k < l.vipers; k++) for (let t = 0; t < 8; t++) { const n = s.foes.length; foe('viper', 1, (i) => near(i, ROCK) > 0 && near(i, ROCK) < 6 && near(i, WELL) === 0); if (s.foes.length === n) break; const f = s.foes[n], i = at(f.x, f.y); if (passes(i)) { ring(i).forEach((j) => shut.add(j)); break; } s.foes.pop(); }
  s.items = []; const kinds: ItemKind[] = s.land === LAST ? ['cake', 'skin'] : ['cake', 'skin', pick(s, ['stone', 'coals', 'raven', 'skin'] as ItemKind[]), pick(s, ['stone', 'coals', 'raven', 'cake'] as ItemKind[])];
  for (const kind of kinds) { const a = free().filter((i) => d[i] > 6 && !s.items.some((t) => far(t.x, t.y, i % W, Math.floor(i / W)) < 6)); if (a.length) { const i = pick(s, a); s.items.push({ kind, x: i % W, y: Math.floor(i / W) }); } }
  s.omens = []; s.tick = l.start; s.mantle = 0; s.rest = 0; s.free = 0; s.end = ''; s.seen = new Array(W * H).fill(0); s.log = [l.say]; s.told = l.start + 3; if (has(s, 'ravens') && s.pouch.length < most(s).pouch) s.pouch.push('cake'); look(s);
}

/** What Elijah can see: the hills stand in the way, and the night draws in. */
export const sight = (s: Run) => ({ morning: 11, noon: 12, afternoon: 11, dusk: 8, night: 6 })[hour(s.tick)];
function look(s: Run) { s.lit = new Array(W * H).fill(0); new FOV.PreciseShadowcasting((x, y) => cell(s, x, y) !== ROCK && inside(x, y)).compute(s.x, s.y, sight(s), (x, y, _r, v) => { if (v && inside(x, y)) { s.lit[at(x, y)] = 1; s.seen[at(x, y)] = 1; } }); // A hill is seen as a mass, a little way in.
  for (let k = 0; k < 2; k++) { const edge: number[] = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!s.lit[at(x, y)] && s.cells[at(x, y)] === ROCK) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inside(x + a, y + b) && s.lit[at(x + a, y + b)] && s.cells[at(x + a, y + b)] === ROCK) { edge.push(at(x, y)); break; } for (const i of edge) { s.lit[i] = 1; s.seen[i] = 1; } } }
export function clear(s: Run, ax: number, ay: number, bx: number, by: number): boolean { const n = far(ax, ay, bx, by); for (let i = 1; i < n; i++) if (cell(s, Math.round(ax + ((bx - ax) * i) / n), Math.round(ay + ((by - ay) * i) / n)) === ROCK) return false; return true; }

/** Shade falls west of the rocks in the morning and east of them in the afternoon; at noon only under a tree. */
export function shade(s: Run, x: number, y: number): boolean { const c = cell(s, x, y), h = hour(s.tick); if (c === JUNIPER || c === CAVE || h === 'night' || h === 'dusk') return true; return h === 'morning' ? cell(s, x + 1, y) === ROCK : h === 'afternoon' ? cell(s, x - 1, y) === ROCK : false; }
export const hidden = (s: Run) => s.mantle > 0 || [JUNIPER, CAVE].includes(cell(s, s.x, s.y));
export const eye = (s: Run) => (['night', 'dusk'].includes(hour(s.tick)) ? 4 : 8) - (has(s, 'feet') ? 2 : 0);
/** Would this rider see someone standing at x, y? */
export const sees = (s: Run, f: Foe, x: number, y: number) => f.kind === 'rider' && f.mood !== 'stunned' && far(f.x, f.y, x, y) <= eye(s) && clear(s, f.x, f.y, x, y);

function hurt(s: Run, n: number, by: string) {
  s.strength = Math.max(0, s.strength - n); s.by = by; if (s.strength > 0) return;
  if (!s.angel) { s.angel = true; s.end = 'angel'; } else s.end = 'over';
}
/** "Arise and eat": the one help that comes unasked. */
export function arise(s: Run) { if (s.end !== 'angel') return; s.end = ''; s.strength = most(s).strength; s.water = most(s).water; s.omens = []; for (const f of s.foes) if (f.kind !== 'viper') { const d = reach(s, s.x, s.y, foot(f.kind)), a = [...d].flatMap((v, i) => (v > 14 ? [i] : [])); if (a.length) { const i = pick(s, a); f.x = i % W; f.y = Math.floor(i / W); } f.mood = 'calm'; f.tx = f.x; f.ty = f.y; f.wait = 0; } else if (far(f.x, f.y, s.x, s.y) < 3) f.wait = 99; tell(s, 'Arise and eat; because the journey is too great for thee.'); look(s); }

const foot = (k: FoeKind) => (c: number) => (k === 'rider' ? c === GROUND || c === WELL || c === WAY : c !== ROCK && c !== CAVE && c !== WELL);
function go(s: Run, f: Foe, x: number, y: number, away = false): void {
  const ok = foot(f.kind), d = reach(s, x, y, (c, i) => ok(c) || i === at(x, y)), here = d[at(f.x, f.y)]; let best = here, to = [f.x, f.y];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = f.x + dx, ny = f.y + dy; if (!inside(nx, ny) || !ok(cell(s, nx, ny)) || (nx === s.x && ny === s.y) || s.foes.some((o) => o !== f && o.x === nx && o.y === ny)) continue; const v = d[at(nx, ny)]; if (v < 0) continue; if (away ? v > best : v < best || (best < 0 && v >= 0)) { best = v; to = [nx, ny]; } }
  [f.x, f.y] = to;
}
function wander(s: Run, f: Foe) { if ((f.x === f.tx && f.y === f.ty) || roll(s) < 0.04) { const d = reach(s, f.x, f.y, foot(f.kind)), a = [...d].flatMap((v, i) => (v > 4 && v < 16 ? [i] : [])); if (a.length) { const i = pick(s, a); f.tx = i % W; f.ty = Math.floor(i / W); } } go(s, f, f.tx, f.ty); }

function foes(s: Run) {
  const h = hour(s.tick);
  for (const f of s.foes) {
    if (s.end) return; if (f.wait > 0) { f.wait--; if (!f.wait && (f.mood === 'stunned' || f.mood === 'reared')) f.mood = 'calm'; continue; }
    const n = far(f.x, f.y, s.x, s.y);
    if (f.kind === 'viper') { if (n > 1 || s.mantle > 0) { f.mood = 'calm'; continue; } if (f.mood !== 'reared') { f.mood = 'reared'; tell(s, 'A viper rears. Step away.'); } else { tell(s, 'The viper bites.'); f.mood = 'calm'; f.wait = 6; hurt(s, 2, 'a viper'); } continue; }
    if (f.kind === 'lion') {
      if (h !== 'night' && h !== 'dusk') { f.mood = 'calm'; continue; } if (f.mood === 'flee') { go(s, f, s.x, s.y, true); if (n > 11 || roll(s) < 0.05) f.mood = 'calm'; continue; }
      const nose = 6 - (has(s, 'feet') ? 2 : 0), safe = cell(s, s.x, s.y) === CAVE || s.mantle > 0; if (!safe && n <= nose && clear(s, f.x, f.y, s.x, s.y)) { if (f.mood !== 'hunt') { f.mood = 'hunt'; tell(s, 'A lion has your scent.'); continue; } } else if (f.mood === 'hunt' && (safe || n > nose + 3)) f.mood = 'calm';
      if (f.mood === 'hunt') { if (n <= 1) { tell(s, 'The lion strikes, and goes.'); hurt(s, 3, 'a lion'); f.mood = 'flee'; continue; } f.half = !f.half; if (f.half || roll(s) < 0.5) go(s, f, s.x, s.y); } else if (roll(s) < 0.6) wander(s, f); continue;
    }
    // Riders.
    const spies = sees(s, f, s.x, s.y) && (!hidden(s) || n <= 1 && s.mantle === 0 && f.mood === 'hunt');
    if (spies) { if (f.mood !== 'hunt') { f.mood = 'hunt'; tell(s, s.land < 5 ? 'A rider has seen you.' : 'A raider has seen you.'); if (has(s, 'loins')) f.wait = 3; f.tx = s.x; f.ty = s.y; continue; } f.tx = s.x; f.ty = s.y; } else if (f.mood === 'hunt') f.mood = 'seek';
    if (f.mood === 'hunt') { if (n <= 1) { tell(s, 'He strikes at you, and his horse goes past.'); hurt(s, 2, 'a rider'); f.mood = 'stunned'; f.wait = 6; continue; } go(s, f, s.x, s.y); f.half = !f.half; if (f.half && far(f.x, f.y, s.x, s.y) > 1) go(s, f, s.x, s.y); }
    else if (f.mood === 'seek') { if (f.x === f.tx && f.y === f.ty || roll(s) < 0.06) f.mood = 'calm'; else { const [x, y] = [f.x, f.y]; go(s, f, f.tx, f.ty); if (f.x === x && f.y === y) f.mood = 'calm'; } }
    else if (roll(s) < 0.75) wander(s, f);
  }
}

/** Wind, earthquake and fire, one after another up the mount. All keep one rule: ground is marked, and three turns later it is struck. */
export const band = (y: number): Omen['kind'] => (y > 29 ? 'wind' : y > 15 ? 'quake' : 'fire');
function omens(s: Run) {
  if (s.land !== LAST) return; const now = s.omens.filter((o) => o.at <= s.tick), hit = now.find((o) => o.x === s.x && o.y === s.y); s.omens = s.omens.filter((o) => o.at > s.tick);
  if (hit) { tell(s, hit.kind === 'wind' ? 'The wind throws you down.' : hit.kind === 'quake' ? 'The ground breaks under you.' : 'The fire passes over you.'); hurt(s, 2, hit.kind === 'wind' ? 'the wind' : hit.kind === 'quake' ? 'the earthquake' : 'the fire'); }
  if (s.end) return; const kind = band(s.y), n = s.tick % (kind === 'quake' ? 3 : 5), mark = (x: number, y: number) => { if (inside(x, y) && walk(cell(s, x, y)) && cell(s, x, y) !== CAVE && cell(s, x, y) !== WAY && !s.omens.some((o) => o.x === x && o.y === y)) s.omens.push({ x, y, at: s.tick + 3, kind }); };
  if (n) return; if (kind === 'wind') { const y = s.y + Math.floor(roll(s) * 3) - 1; for (const row of [y, y - 2 + Math.floor(roll(s) * 2) * 4]) for (let x = 1; x < W - 1; x++) if (cell(s, x + 1, row) !== ROCK && cell(s, x - 1, row) !== ROCK) mark(x, row); }
  else if (kind === 'quake') { mark(s.x, s.y); for (let k = 0; k < 9; k++) mark(s.x + Math.floor(roll(s) * 7) - 3, s.y + Math.floor(roll(s) * 7) - 3); } else { const a = Math.floor(roll(s) * 2); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if ((x + y + s.x + s.y + a) % 3 === 0 && roll(s) < 0.9) mark(s.x + x, s.y + y); }
}

function turn(s: Run, still: boolean) {
  s.tick++; if (s.mantle > 0) s.mantle--; else if (s.rest > 0) s.rest--; const h = hour(s.tick), c = cell(s, s.x, s.y), m = most(s);
  if (c === WELL && s.water < m.water) { s.water = m.water; tell(s, 'You drink, and fill the skin.'); }
  if (!shade(s, s.x, s.y)) { s.dry += h === 'noon' ? 2 : 1; if (s.dry >= 3) { s.dry -= 3; if (s.water > 0) { s.water--; if (s.water === 6) tell(s, 'Your water is nearly gone.'); if (s.water === 0) tell(s, 'There is no water left.'); } else { s.ease++; if (s.ease >= 3) { s.ease = 0; tell(s, 'Thirst takes your strength.'); hurt(s, 1, 'thirst'); } } } }
  else if (still && s.water > 0 && s.strength < m.strength && s.land !== LAST) { s.free++; if (s.free >= (has(s, 'rest') ? 5 : 10)) { s.free = 0; s.strength++; s.water = Math.max(0, s.water - 1); tell(s, 'You rest, and are stronger.'); } }
  if (!s.end) foes(s); if (!s.end) omens(s); look(s);
}

/** Walk one cell, or stay (0, 0). Returns false if the way is shut. */
export function step(s: Run, dx: number, dy: number): boolean {
  if (s.end) return false; const x = s.x + dx, y = s.y + dy; if (cell(s, x, y) === ROCK) return false; const f = s.foes.find((o) => o.x === x && o.y === y && (dx || dy)); if (f) return false;
  s.x = x; s.y = y; const i = s.items.findIndex((t) => t.x === x && t.y === y); if (i >= 0) { if (s.pouch.length < most(s).pouch) { const [t] = s.items.splice(i, 1); s.pouch.push(t.kind); tell(s, `You find ${THINGS[t.kind].a}.`); } else if (dx || dy) tell(s, `Your pouch is full. Here lies ${THINGS[s.items[i].kind].a}.`); }
  if (cell(s, x, y) === WAY) { s.end = s.land === LAST ? 'horeb' : 'land'; if (s.end === 'land') { const a = (Object.keys(GIFTS) as GiftKey[]).filter((g) => !s.gifts.includes(g)); s.offer = []; while (s.offer.length < 3 && a.length) s.offer.push(a.splice(Math.floor(roll(s) * a.length), 1)[0]); } return true; }
  turn(s, !dx && !dy); return true;
}
export const THINGS: Record<ItemKind, { name: string; a: string; say: string }> = { cake: { name: 'Cake', a: 'a cake', say: 'Four strength.' }, skin: { name: 'Water', a: 'a skin of water', say: 'Fifteen water.' }, stone: { name: 'Stone', a: 'a stone', say: 'Throw it. Riders go to the sound.' }, coals: { name: 'Coals', a: 'a pot of coals', say: 'Lions and vipers flee.' }, raven: { name: 'Raven', a: 'a raven', say: 'Shows the whole land.' } };

/** Use what is in the pouch. A stone needs a place to fall. */
export function use(s: Run, n: number, x = -1, y = -1): boolean {
  if (s.end) return false; const k = s.pouch[n], m = most(s); if (!k) return false;
  if (k === 'cake') { if (s.strength >= m.strength) { tell(s, 'You are not hungry.'); return false; } s.strength = Math.min(m.strength, s.strength + 4); tell(s, 'You eat, and are stronger.'); }
  if (k === 'skin') { if (s.water >= m.water) { tell(s, 'Your skin is full.'); return false; } s.water = Math.min(m.water, s.water + 15); tell(s, 'You drink.'); }
  if (k === 'stone') { if (!inside(x, y) || cell(s, x, y) === ROCK || far(s.x, s.y, x, y) > 9) return false; let any = false; for (const f of s.foes) if (f.kind === 'rider' && far(f.x, f.y, x, y) <= 14 && f.mood !== 'stunned') { f.mood = 'seek'; f.tx = x; f.ty = y; f.wait = f.wait || 0; any = true; } tell(s, any ? 'The stone rattles. They turn to it.' : 'The stone rattles. No one hears.'); }
  if (k === 'coals') { for (const f of s.foes) if (f.kind === 'lion') f.mood = 'flee'; else if (f.kind === 'viper' && far(f.x, f.y, s.x, s.y) < 8) f.wait = 60; tell(s, 'You swing the coals. The beasts draw back.'); }
  if (k === 'raven') { s.seen.fill(1); tell(s, 'The raven goes up, and you see the land.'); }
  s.pouch.splice(n, 1); turn(s, true); return true;
}
export function wrap(s: Run): boolean { if (s.end || s.mantle > 0 || s.rest > 0) return false; const m = most(s); s.mantle = m.hidden + 1; s.rest = m.mantle; tell(s, 'You wrap yourself in the mantle.'); turn(s, true); return true; }
/** Take a gift and go on into the next land. */
export function onward(s: Run, g: GiftKey): boolean { if (s.end !== 'land' || !s.offer.includes(g)) return false; const b = most(s); s.gifts.push(g); s.offer = []; const m = most(s); s.strength = Math.min(m.strength, s.strength + 2 + (m.strength - b.strength)); s.water = Math.min(m.water, s.water + 8 + (m.water - b.water)); s.land++; lay(s); return true; }

/** The next steps of the shortest known way to a cell, keeping off marked ground and known vipers. */
export function path(s: Run, tx: number, ty: number, known = true): [number, number][] {
  const bad = new Set<number>(); for (const f of s.foes) { if (!s.lit[at(f.x, f.y)] && known) continue; if (f.kind === 'viper' && f.wait < 4) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) bad.add(at(f.x + x, f.y + y)); else bad.add(at(f.x, f.y)); } for (const o of s.omens) bad.add(at(o.x, o.y)); bad.delete(at(tx, ty)); bad.delete(at(s.x, s.y));
  let d = reach(s, tx, ty, (c, i) => walk(c) && !bad.has(i) && (!known || s.seen[i] === 1)); if (d[at(s.x, s.y)] < 0) { const full = new Set(s.foes.filter((f) => !known || s.lit[at(f.x, f.y)]).map((f) => at(f.x, f.y))); d = reach(s, tx, ty, (c, i) => walk(c) && !full.has(i) && (!known || s.seen[i] === 1)); } const out: [number, number][] = []; let x = s.x, y = s.y; if (d[at(x, y)] < 0) return []; while (d[at(x, y)] > 0) { let b: [number, number, number] = [0, 0, 1e9]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = inside(x + dx, y + dy) ? d[at(x + dx, y + dy)] : -1; if (v >= 0) { const w = v + (dx && dy ? 0.1 : 0); if (w < b[2]) b = [x + dx, y + dy, w]; } } x = b[0]; y = b[1]; out.push([x, y]); } return out;
}
