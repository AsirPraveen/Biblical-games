/** The rules of the ark. No screen code in here. */

export type Trait = 'hunter' | 'timid' | 'loud' | 'sleeper' | 'grazer' | 'tall';
export type Cell = readonly [x: number, y: number];

export interface Species {
  name: string;
  /** Squares it needs, facing right. Its partner faces left, so is mirrored. */
  cells: readonly Cell[];
  traits: readonly Trait[];
}

const s = (name: string, map: string, ...traits: Trait[]): Species => ({
  name,
  cells: map.split('/').flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [[x, y] as const] : []))),
  traits,
});

export const SPECIES = {
  mouse: s('Mouse', '#', 'timid'),
  hare: s('Hare', '#', 'timid'),
  dove: s('Dove', '#', 'timid'),
  owl: s('Owl', '#', 'sleeper'),
  tortoise: s('Tortoise', '#'),
  sheep: s('Sheep', '##', 'timid', 'grazer'),
  fox: s('Fox', '##', 'hunter'),
  lion: s('Lion', '##', 'hunter'),
  donkey: s('Donkey', '##', 'loud', 'grazer'),
  peacock: s('Peacock', '##', 'loud'),
  crocodile: s('Crocodile', '###', 'hunter'),
  ostrich: s('Ostrich', '#/#'),
  camel: s('Camel', '.#/##', 'grazer'),
  bear: s('Bear', '##/##', 'sleeper'),
  elephant: s('Elephant', '##./###', 'loud', 'grazer'),
  giraffe: s('Giraffe', '.#/.#/##', 'tall', 'grazer'),
} as const satisfies Record<string, Species>;

export type Kind = keyof typeof SPECIES;
export const KINDS = Object.keys(SPECIES) as Kind[];

/** A room is drawn as text: `.` floor, `#` wall or post, `h` hay. */
export interface Level {
  room: readonly string[];
  animals: readonly Kind[];
}

export interface Piece {
  id: number;
  kind: Kind;
  mirrored: boolean;
}

/** Where each piece stands, by id. Missing means still outside. */
export type Placing = ReadonlyMap<number, Cell>;

export const piecesOf = (level: Level): Piece[] =>
  level.animals.flatMap((kind, i) => [
    { id: i * 2, kind, mirrored: false },
    { id: i * 2 + 1, kind, mirrored: true },
  ]);

export const widthOf = (kind: Kind) => Math.max(...SPECIES[kind].cells.map(([x]) => x)) + 1;
export const heightOf = (kind: Kind) => Math.max(...SPECIES[kind].cells.map(([, y]) => y)) + 1;

const shapes = new Map<string, Cell[]>();
export function shapeOf(p: Pick<Piece, 'kind' | 'mirrored'>): Cell[] {
  const key = p.kind + p.mirrored;
  let shape = shapes.get(key);
  if (!shape) {
    const w = widthOf(p.kind);
    shape = SPECIES[p.kind].cells.map(([x, y]) => [p.mirrored ? w - 1 - x : x, y] as const);
    shapes.set(key, shape);
  }
  return shape;
}

export const cellsAt = (p: Piece, [x, y]: Cell): Cell[] => shapeOf(p).map(([dx, dy]) => [x + dx, y + dy] as const);
export const has = (kind: Kind, trait: Trait) => (SPECIES[kind].traits as readonly Trait[]).includes(trait);

const at = (level: Level, x: number, y: number) => level.room[y]?.[x] ?? '#';
const key = (x: number, y: number) => y * 64 + x;
const SIDES: readonly Cell[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Whether a piece can stand here without walls or others in the way. */
export function fits(level: Level, pieces: readonly Piece[], placing: Placing, piece: Piece, to: Cell): boolean {
  const taken = new Set<number>();
  for (const p of pieces) {
    const spot = placing.get(p.id);
    if (spot && p.id !== piece.id) for (const [x, y] of cellsAt(p, spot)) taken.add(key(x, y));
  }
  return cellsAt(piece, to).every(([x, y]) => at(level, x, y) === '.' && !taken.has(key(x, y)));
}

export type Trouble =
  | { rule: 'apart'; a: number; b: number }
  | { rule: 'hunted'; a: number; b: number }
  | { rule: 'woken'; a: number; b: number }
  | { rule: 'hungry'; a: number; b: number }
  | { rule: 'low'; a: number };

export const hasHay = (level: Level) => level.room.some((r) => r.includes('h'));

/** Everything that is wrong with the animals that are already inside. */
export function troubles(level: Level, pieces: readonly Piece[], placing: Placing): Trouble[] {
  const owner = new Map<number, Piece>();
  for (const p of pieces) {
    const spot = placing.get(p.id);
    if (spot) for (const [x, y] of cellsAt(p, spot)) owner.set(key(x, y), p);
  }
  const touching = new Map<number, Set<number>>();
  const fed = new Set<number>();
  for (const p of pieces) {
    const spot = placing.get(p.id);
    if (!spot) continue;
    const near = new Set<number>();
    for (const [x, y] of cellsAt(p, spot)) {
      for (const [dx, dy] of SIDES) {
        const other = owner.get(key(x + dx, y + dy));
        if (other && other !== p) near.add(other.id);
        if (at(level, x + dx, y + dy) === 'h') fed.add(p.id);
      }
    }
    touching.set(p.id, near);
  }
  const out: Trouble[] = [];
  const hay = hasHay(level);
  for (const p of pieces) {
    const near = touching.get(p.id);
    if (!near) continue;
    if (has(p.kind, 'tall') && placing.get(p.id)![1] !== 0) out.push({ rule: 'low', a: p.id });
    for (const id of near) {
      const other = pieces[id];
      if (has(p.kind, 'hunter') && has(other.kind, 'timid')) out.push({ rule: 'hunted', a: p.id, b: id });
      if (has(p.kind, 'loud') && has(other.kind, 'sleeper')) out.push({ rule: 'woken', a: p.id, b: id });
    }
    if (p.mirrored) continue;
    const mate = p.id + 1;
    if (!placing.has(mate)) continue;
    if (!near.has(mate)) out.push({ rule: 'apart', a: p.id, b: mate });
    if (hay && has(p.kind, 'grazer') && !fed.has(p.id) && !fed.has(mate)) out.push({ rule: 'hungry', a: p.id, b: mate });
  }
  return out;
}

export const solved = (level: Level, pieces: readonly Piece[], placing: Placing) =>
  placing.size === pieces.length && troubles(level, pieces, placing).length === 0;

// ---- The rules in words ----
export const the = (p: Piece) => `the ${SPECIES[p.kind].name.toLowerCase()}`;
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function explain(t: Trouble, pieces: readonly Piece[]): string {
  const a = the(pieces[t.a]);
  if (t.rule === 'low') return `${cap(a)} needs the top row, by the window.`;
  const b = the(pieces[t.b]);
  if (t.rule === 'apart') return `${cap(a)} pair should stand side by side.`;
  if (t.rule === 'hungry') return `${cap(a)} pair can\u2019t reach the hay.`;
  if (t.rule === 'hunted') return `${cap(a)} is too close to ${b}.`;
  return `${cap(a)} is keeping ${b} awake.`;
}

/** The rules that matter here, naming the animals they are about. */
export function rulesFor(level: Level): string[] {
  const names = (test: (k: Kind) => boolean) => level.animals.filter(test).map((k) => SPECIES[k].name.toLowerCase());
  const list = (n: string[]) => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`);
  const out = ['Partners stand side by side'];
  const pairs = [['hunter', 'timid'], ['loud', 'sleeper']] as const;
  for (const [one, two] of pairs) {
    const a = names((k) => has(k, one)), b = names((k) => has(k, two));
    if (a.length && b.length) out.push(`${cap(list(a))}: not next to ${list(b)}`);
  }
  const eat = names((k) => has(k, 'grazer'));
  if (hasHay(level) && eat.length) out.push(`${cap(list(eat))}: one of each pair touches hay`);
  if (level.animals.some((k) => has(k, 'tall'))) out.push('Giraffe: head in the top row');
  return out;
}
