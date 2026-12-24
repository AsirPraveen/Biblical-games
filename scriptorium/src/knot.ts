/** Knotwork the old way: a grid of crossings, some of them broken so the cords turn back. */
export interface Knot { w: number; h: number; tiles: Tile[]; loops: number }
/** At each crossing two pieces of cord meet. a is on top. Ends are corners: 0 NW, 1 NE, 2 SE, 3 SW. */
export interface Tile { x: number; y: number; a: [number, number, number]; b?: [number, number, number] }
/** w and h count full cells; x and y in the result run 0..2w and 0..2h. */
export function knot(w: number, h: number, chance: () => number, breaks = 0.3): Knot {
  const W = 2 * w, H = 2 * h, kind = new Map<string, number>(), key = (x: number, y: number) => `${x},${y}`;
  for (let y = 1; y < H; y++) for (let x = 1; x < W; x++) if ((x + y) % 2) {
    const mx = Math.min(x, W - x), my = Math.min(y, H - y), k = key(mx, my);
    if (!kind.has(k)) kind.set(k, chance() < breaks ? (chance() < 0.5 ? 1 : 2) : 0);
  }
  const tiles: Tile[] = [], parent = new Map<string, string>();
  const root = (k: string): string => { let r = k; while (parent.get(r) !== undefined && parent.get(r) !== r) r = parent.get(r)!; return r; };
  // A piece of cord is named by the middle of the line between two crossings.
  const mid = (x: number, y: number, c: number) => key(x * 2 + (c === 1 || c === 2 ? 1 : -1), y * 2 + (c >= 2 ? 1 : -1));
  const join = (p: string, q: string) => { if (!parent.has(p)) parent.set(p, p); if (!parent.has(q)) parent.set(q, q); parent.set(root(p), root(q)); };
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) if ((x + y) % 2) {
    let pairs: [number, number][];
    if (x === 0) pairs = [[1, 2]]; else if (x === W) pairs = [[0, 3]]; else if (y === 0) pairs = [[3, 2]]; else if (y === H) pairs = [[0, 1]];
    else { const k = kind.get(key(Math.min(x, W - x), Math.min(y, H - y)))!; pairs = k === 1 ? [[0, 3], [1, 2]] : k === 2 ? [[0, 1], [3, 2]] : x % 2 ? [[0, 2], [1, 3]] : [[1, 3], [0, 2]]; }
    pairs.forEach(([p, q]) => join(mid(x, y, p), mid(x, y, q)));
    tiles.push({ x, y, a: [pairs[0][0], pairs[0][1], 0], ...(pairs[1] ? { b: [pairs[1][0], pairs[1][1], 0] as [number, number, number] } : {}) });
  }
  const names = new Map<string, number>(), loop = (k: string) => { const r = root(k); if (!names.has(r)) names.set(r, names.size); return names.get(r)!; };
  for (const t of tiles) for (const p of [t.a, t.b]) if (p) p[2] = loop(mid(t.x, t.y, p[0]));
  return { w, h, tiles, loops: names.size };
}
