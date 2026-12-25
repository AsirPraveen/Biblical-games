import type { Tree } from './rooms'; import { PIECES, type Id } from './words';
/** Real levers. A beam hangs from a point `h` above its line, so its angle at rest is atan(moment / (load × h)). Wires and beams are taken as weightless. */
export type Hook = { id: Id; fixed: boolean }; export type Beam = { l: number; r: number; kids: [Node, Node] }; export type Node = { hook: number } | { beam: Beam };
export const wt = (id: Id): number => PIECES[id].w;
export type Plan = { root: Beam; beams: Beam[]; hooks: Hook[] };
/** The mobile's lines with every hook. For a cast burden the answer is found without it. Arms are worked out from the answer: a·left = b·right. A side that weighs nothing puts the other straight under the middle. */
export function plan(tree: Tree, even = false): Plan {
  const hooks: Hook[] = [], beams: Beam[] = [];
  const go = (t: Tree): { n: Node; w: number } => {
    if (typeof t === 'string') { const fixed = t[0] === '='; hooks.push({ id: (fixed ? t.slice(1) : t) as Id, fixed }); return { n: { hook: hooks.length - 1 }, w: hooks[hooks.length - 1].id === 'care' ? 0 : wt(hooks[hooks.length - 1].id) }; }
    const b = { l: 0, r: 0, kids: [] as unknown as [Node, Node] } as Beam; beams.push(b); const x = go(t[0]), y = go(t[1]); b.kids = [x.n, y.n]; const s = Math.abs(x.w) + Math.abs(y.w); b.l = even ? 0.5 : y.w / s; b.r = even ? 0.5 : x.w / s; return { n: { beam: b }, w: x.w + y.w };
  };
  const { n } = go(tree); if (!('beam' in n)) throw new Error('a mobile needs a beam'); return { root: n.beam, beams, hooks };
}
export const H = 0.2, MOST = 0.42;
/** The angle each beam comes to rest at, + for right side down. `on` gives the weight on each hook, 0 when empty. */
export function rest(p: Plan, on: number[]): number[] {
  const out: number[] = []; const load = (n: Node): [number, number] => 'hook' in n ? [on[n.hook], Math.abs(on[n.hook])] : (() => { const i = p.beams.indexOf(n.beam), [a, aa] = load(n.beam.kids[0]), [b, bb] = load(n.beam.kids[1]); const m = b * n.beam.r - a * n.beam.l, t = m / ((aa + bb) * H + 1e-9); out[i] = MOST * Math.tanh(t / MOST); if (aa + bb === 0) out[i] = 0; return [a + b, aa + bb]; })();
  load({ beam: p.root }); return out;
}
export const LEVEL = 0.012; export const level = (a: number[]) => a.every((x) => Math.abs(x) < LEVEL);
