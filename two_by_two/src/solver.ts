/** Finds ways to fit everyone in: for hints, and to prove every room can be done. */
import { type Cell, type Level, type Piece, type Placing, cellsAt, has, heightOf, piecesOf, shapeOf, solved, troubles, widthOf } from './rules';

export interface Search {
  /** Stop after this many answers. */
  limit?: number;
  /** Stop after trying this many positions. */
  effort?: number;
  /** Pieces that must stay where they are. */
  fixed?: Placing;
}

export interface Found {
  answers: Map<number, Cell>[];
  /** False when the search gave up early, so there may be more. */
  complete: boolean;
}

export function solve(level: Level, { limit = 1, effort = 200_000, fixed = new Map() }: Search = {}): Found {
  const pieces = piecesOf(level);
  const h = level.room.length, w = level.room[0].length;
  // Largest first, partners together, so dead ends show early.
  const order: Piece[] = pieces
    .filter((p) => !fixed.has(p.id))
    .sort((a, b) => shapeOf(b).length - shapeOf(a).length || a.id - b.id);
  const taken = level.room.map((row) => [...row].map((c) => c !== '.'));
  const placing = new Map<number, Cell>(fixed);
  for (const [id, spot] of fixed) for (const [x, y] of cellsAt(pieces[id], spot)) taken[y][x] = true;

  const answers: Map<number, Cell>[] = [];
  let left = effort;
  const place = (i: number): void => {
    if (answers.length >= limit || left <= 0) return;
    if (i === order.length) {
      if (solved(level, pieces, placing)) answers.push(new Map(placing));
      return;
    }
    const p = order[i];
    const maxY = has(p.kind, 'tall') ? 0 : h - heightOf(p.kind);
    for (let y = 0; y <= maxY; y++) {
      for (let x = 0; x <= w - widthOf(p.kind); x++) {
        const cells = cellsAt(p, [x, y]);
        if (!cells.every(([cx, cy]) => !taken[cy][cx])) continue;
        if (--left <= 0) return;
        placing.set(p.id, [x, y]);
        // Every rule broken by animals already inside stays broken.
        if (!troubles(level, pieces, placing).length) {
          for (const [cx, cy] of cells) taken[cy][cx] = true;
          place(i + 1);
          for (const [cx, cy] of cells) taken[cy][cx] = false;
        }
        placing.delete(p.id);
        if (answers.length >= limit || left <= 0) return;
      }
    }
  };
  if (!troubles(level, pieces, placing).length) place(0);
  return { answers, complete: left > 0 && answers.length < limit };
}

/** The next good move from here: put someone in, or take someone out. */
export type Hint = { id: number; to: Cell } | { id: number; to: null } | null;

export function hint(level: Level, placing: Placing): Hint {
  const pieces = piecesOf(level);
  const from = solve(level, { fixed: placing }).answers[0];
  if (from) {
    const next = pieces.find((p) => !placing.has(p.id));
    return next ? { id: next.id, to: from.get(next.id)! } : null;
  }
  // No way on from here. Find who is in the way: keep as many as we can.
  const any = solve(level).answers[0];
  for (const id of placing.keys()) {
    const without = new Map(placing);
    without.delete(id);
    if (solve(level, { fixed: without, effort: 20_000 }).answers.length) return { id, to: null };
  }
  const wrong = [...placing].find(([id, [x, y]]) => any && (any.get(id)![0] !== x || any.get(id)![1] !== y));
  return wrong ? { id: wrong[0], to: null } : null;
}
