/** One room: the board, the animals waiting outside, and every way to move them. */
import { animal } from './animals';
import { type Cell, type Level, type Piece, type Trouble, SPECIES, cap, cellsAt, explain, fits, has, heightOf, piecesOf, shapeOf, solved, the, troubles, widthOf } from './rules';
import type { Hint } from './solver';
import { play as sound } from './sound';

export interface Room {
  el: HTMLElement;
  empty(): void;
  hint(): Promise<void>;
  leave(): void;
}
interface Options {
  level: Level;
  ask: (level: Level, placing: [number, Cell][]) => Promise<Hint>;
  say: (text: string, calm?: boolean) => void;
  won: (withoutHint: boolean) => void;
}
interface Held { piece: Piece; at: Cell; from: Cell | undefined; pointer: number | null; gx: number; gy: number; moved: boolean; sx: number; sy: number; wasPicked: boolean }

const FRAME = 24, ROOF = 46;

function boardArt(level: Level): string {
  const w = level.room[0].length * 100, h = level.room.length * 100;
  const tall = level.animals.some((k) => has(k, 'tall'));
  let s = `<path d="M${-FRAME} ${-ROOF}H${w + FRAME}V${h + FRAME}H${-FRAME}Z" transform="translate(0 9)" fill="#1d1226" opacity=".28"/>`
    + `<path d="M${-FRAME} ${-ROOF + 6}L${w / 2} ${-ROOF - 6} ${w + FRAME} ${-ROOF + 5}V${h + FRAME - 3}L${w / 2} ${h + FRAME + 3} ${-FRAME} ${h + FRAME}Z" fill="#8c5530"/>`
    + `<path d="M${-FRAME} ${-ROOF + 6}L${w / 2} ${-ROOF - 6} ${w + FRAME} ${-ROOF + 5}v9L${w / 2} ${-ROOF + 4} ${-FRAME} ${-ROOF + 15}Z" fill="#b0713f"/>`;
  for (let x = 0; x < w / 100; x++) {
    s += tall
      ? `<path d="M${x * 100 + 16} -5V-24a10 10 0 0 1 10-10H${x * 100 + 74}a10 10 0 0 1 10 10V-5Z" fill="#a9cdd0"/><path d="M${x * 100 + 50} -34V-5" stroke="#8c5530" stroke-width="6"/>`
      : `<circle cx="${x * 100 + 50}" cy="-18" r="5" fill="#6d3f24"/>`;
  }
  s += `<path d="M0 0H${w}V${h}H0Z" fill="#5a3426"/>`;
  level.room.forEach((row, y) => [...row].forEach((c, x) => {
    const X = x * 100, Y = y * 100, tone = (x * 3 + y * 5) % 4;
    if (c === '#') {
      s += `<path d="M${X} ${Y}h100v100h-100z" fill="#4a2a22"/><path d="M${X + 9} ${Y + 6}l82 3-3 84-78 1z" fill="#9c6238"/><path d="M${X + 9} ${Y + 6}l82 3-1 15-81-2z" fill="#c08450"/><path d="M${X + 24} ${Y + 34}h52M${X + 22} ${Y + 54}h54M${X + 25} ${Y + 74}h50" stroke="#7c4a2b" stroke-width="5" stroke-linecap="round"/>`;
    } else {
      s += `<path d="M${X + 2} ${Y + 2}h96v96h-96z" fill="${['#e9c795', '#e4c08c', '#edcd9e', '#e1bb85'][tone]}"/><path d="M${X + 2} ${Y + 34}h96M${X + 2} ${Y + 67}h96" stroke="#cfa670" stroke-width="2.5"/>`;
    }
    if (c === 'h') {
      s += `<path d="M${X + 8} ${Y + 92}Q${X + 2} ${Y + 42} ${X + 30} ${Y + 32}Q${X + 48} ${Y + 6} ${X + 68} ${Y + 28}Q${X + 100} ${Y + 40} ${X + 92} ${Y + 92}Z" fill="#1d1226" opacity=".2" transform="translate(2 5)"/><path d="M${X + 8} ${Y + 92}Q${X + 2} ${Y + 42} ${X + 30} ${Y + 32}Q${X + 48} ${Y + 6} ${X + 68} ${Y + 28}Q${X + 100} ${Y + 40} ${X + 92} ${Y + 92}Z" fill="#e2b03a"/><path d="M${X + 26} ${Y + 84}l8-38M${X + 46} ${Y + 86}l-4-58M${X + 62} ${Y + 84}l8-44M${X + 78} ${Y + 84}l-6-30M${X + 18} ${Y + 70}l18 6M${X + 52} ${Y + 52}l22 8" stroke="#b98724" stroke-width="4" stroke-linecap="round"/><path d="M${X + 14} ${Y + 40}l-8-10M${X + 84} ${Y + 40}l9-9M${X + 50} ${Y + 18}l4-12" stroke="#e2b03a" stroke-width="5" stroke-linecap="round"/>`;
    }
  }));
  return s;
}

export function openRoom({ level, ask, say, won }: Options): Room {
  const cols = level.room[0].length, rows = level.room.length;
  const pieces = piecesOf(level);
  const placing = new Map<number, Cell>();
  const el = document.createElement('div');
  el.className = 'stage';
  el.innerHTML = `<div class="mat"></div><svg class="board" viewBox="${-FRAME} ${-ROOF - 8} ${cols * 100 + FRAME * 2} ${rows * 100 + FRAME + ROOF + 22}" aria-hidden="true">${boardArt(level)}<g class="ghost"></g></svg>`;
  const mat = el.querySelector<HTMLElement>('.mat')!, board = el.querySelector<SVGElement>('.board')!, ghost = el.querySelector<SVGGElement>('.ghost')!;
  const buttons = pieces.map((p) => {
    const b = document.createElement('button');
    b.className = 'piece';
    b.type = 'button';
    b.innerHTML = `<span>${animal(p.kind, p.mirrored)}</span><i class="alert" aria-hidden="true">!</i>`;
    el.append(b);
    return b;
  });

  let c = 60, bx = 0, by = 0, small = 0.6;
  const outside = new Map<number, Cell>();
  let held: Held | null = null, picked: Piece | null = null, over = false, hinted = false, thinking = false;

  function measure() {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    const wide = W > H * 1.15, uw = cols + (FRAME * 2) / 100, uh = rows + (FRAME + ROOF + 22) / 100;
    const area = wide ? { w: W * 0.56, h: H } : { w: W, h: H * 0.6 };
    c = Math.floor(Math.min((area.w - 12) / uw, (area.h - 8) / uh, 132));
    bx = Math.round((area.w - cols * c) / 2);
    by = wide ? Math.round((H - uh * c) / 2 + ((ROOF + 8) / 100) * c) : Math.round(((ROOF + 8) / 100) * c + 4);
    Object.assign(board.style, { left: `${bx - (FRAME / 100) * c}px`, top: `${by - ((ROOF + 8) / 100) * c}px`, width: `${uw * c}px`, height: `${uh * c}px` });
    const tray = wide ? { x: area.w + 8, y: 12, w: W - area.w - 20, h: H - 24 } : { x: 10, y: by + rows * c + (FRAME / 100) * c + 16, w: W - 20, h: 0 };
    if (!wide) tray.h = H - tray.y - 8;
    Object.assign(mat.style, { left: `${tray.x}px`, top: `${tray.y}px`, width: `${tray.w}px`, height: `${tray.h}px` });

    // Partners wait side by side; shrink until every couple fits on the mat.
    const pad = 12;
    for (let k = Math.min(1, 92 / c); k > 0.2; k *= 0.95) {
      const lines: { items: Piece[]; w: number; h: number }[] = [];
      for (let i = 0; i < pieces.length; i += 2) {
        const w = widthOf(pieces[i].kind) * c * k * 2 + 4, h = heightOf(pieces[i].kind) * c * k;
        const last = lines[lines.length - 1];
        if (last && last.w + pad * 1.4 + w <= tray.w - pad * 2) { last.w += pad * 1.4 + w; last.h = Math.max(last.h, h); last.items.push(pieces[i]); }
        else lines.push({ items: [pieces[i]], w, h });
      }
      const high = lines.reduce((n, l) => n + l.h, 0) + pad * (lines.length + 1);
      if ((high > tray.h || lines.some((l) => l.w > tray.w - pad)) && k > 0.22) continue;
      small = k;
      let y = tray.y + (tray.h - high) / 2 + pad;
      for (const l of lines) {
        let x = tray.x + (tray.w - l.w) / 2;
        for (const p of l.items) {
          const w = widthOf(p.kind) * c * k, top = y + l.h - heightOf(p.kind) * c * k;
          outside.set(p.id, [x, top]);
          outside.set(p.id + 1, [x + w + 4, top]);
          x += w * 2 + 4 + pad * 1.4;
        }
        y += l.h + pad;
      }
      break;
    }
    el.classList.add('still');
    draw();
    void el.offsetWidth;
    el.classList.remove('still');
  }

  const troubled = () => troubles(level, pieces, placing);
  function draw() {
    const bad = new Map<number, Trouble>();
    for (const t of troubled()) { bad.set(t.a, t); if ('b' in t) bad.set(t.b, bad.get(t.b) ?? t); }
    pieces.forEach((p, i) => {
      const b = buttons[i], spot = placing.get(p.id), mine = held?.piece === p;
      b.style.width = `${widthOf(p.kind) * c}px`;
      b.style.height = `${heightOf(p.kind) * c}px`;
      if (!(mine && held!.pointer !== null)) {
        const at = mine ? held!.at : spot;
        const [x, y] = at ? [bx + at[0] * c, by + at[1] * c] : outside.get(p.id) ?? [0, 0];
        b.style.transform = `translate(${x}px,${y}px) scale(${at ? 1 : small})`;
      }
      const why = bad.get(p.id);
      b.classList.toggle('bad', !!why && !mine);
      b.classList.toggle('in', !!spot);
      b.classList.toggle('held', mine);
      b.classList.toggle('picked', picked === p);
      const place = mine ? 'picked up' : spot ? `in the room, column ${spot[0] + 1}, row ${spot[1] + 1}` : 'waiting outside';
      b.setAttribute('aria-label', `${SPECIES[p.kind].name}, ${p.mirrored ? 'her' : 'him'}, ${place}${why ? `. ${explain(why, pieces)}` : ''}`);
      b.setAttribute('aria-pressed', String(mine || picked === p));
    });
  }
  function shade(p: Piece | null, at?: Cell) {
    if (!p || !at) { ghost.innerHTML = ''; return; }
    const ok = fits(level, pieces, placing, p, at);
    ghost.innerHTML = cellsAt(p, at).filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows)
      .map(([x, y]) => `<rect x="${x * 100 + 4}" y="${y * 100 + 4}" width="92" height="92" rx="9" fill="${ok ? '#4f8f6b' : '#b8433a'}" opacity=".5"/>`).join('');
  }

  function settle(p: Piece, at: Cell | undefined, before: Cell | undefined) {
    if (at) placing.set(p.id, at); else placing.delete(p.id);
    const changed = at?.[0] !== before?.[0] || at?.[1] !== before?.[1];
    if (changed) sound(at ? 'place' : 'lift');
    draw();
    if (!changed) return;
    if (solved(level, pieces, placing)) { finish(); return; }
    const mine = troubled().find((t) => t.a === p.id || ('b' in t && t.b === p.id));
    if (mine) sound('no');
    say(mine ? explain(mine, pieces) : '');
  }
  function finish() {
    over = true;
    picked = null;
    draw();
    el.classList.add('won');
    pieces.forEach((p, i) => buttons[i].style.setProperty('--wait', `${(placing.get(p.id)![0] + placing.get(p.id)![1]) * 70}ms`));
    say('Everyone is settled.');
    sound('done');
    won(!hinted);
  }

  const point = (e: PointerEvent): Cell => {
    const r = el.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const cellOf = ([x, y]: Cell): Cell => [Math.floor((x - bx) / c), Math.floor((y - by) / c)];
  const inside = ([x, y]: Cell) => x >= 0 && y >= 0 && x < cols && y < rows;
  function pieceAt(pt: Cell): Piece | null {
    const [cx, cy] = cellOf(pt);
    for (const p of pieces) {
      const spot = placing.get(p.id);
      if (spot && cellsAt(p, spot).some(([x, y]) => x === cx && y === cy)) return p;
    }
    let best: Piece | null = null, near = 14;
    for (const p of pieces) {
      if (placing.has(p.id)) continue;
      const [x, y] = outside.get(p.id)!, w = widthOf(p.kind) * c * small, h = heightOf(p.kind) * c * small;
      const d = Math.max(x - pt[0], pt[0] - x - w, y - pt[1], pt[1] - y - h, 0);
      if (d < near) { near = d; best = p; }
    }
    return best;
  }
  /** Put the chosen animal so that it covers the tapped square, if it can. */
  function putOn(p: Piece, [cx, cy]: Cell): boolean {
    const tries = [...shapeOf(p)].sort((a, b) => b[1] - a[1]);
    for (const [dx, dy] of tries) {
      const at: Cell = [cx - dx, cy - dy];
      if (!fits(level, pieces, placing, p, at)) continue;
      const before = placing.get(p.id);
      picked = null;
      settle(p, at, before);
      return true;
    }
    return false;
  }

  el.addEventListener('pointerdown', (e) => {
    if (over || held || e.button) return;
    const pt = point(e), p = pieceAt(pt), cell = cellOf(pt);
    if (!p || (picked && p !== picked && inside(cell) && !placing.has(p.id))) {
      if (picked) {
        if (inside(cell)) { if (!putOn(picked, cell)) { sound('no'); say(`${cap(the(picked))} doesn\u2019t fit there.`); } }
        else { const q = picked; picked = null; settle(q, undefined, placing.get(q.id)); }
      }
      return;
    }
    e.preventDefault();
    buttons[p.id].focus({ preventScroll: true });
    const spot = placing.get(p.id), [ox, oy] = spot ? [bx + spot[0] * c, by + spot[1] * c] : outside.get(p.id)!;
    const k = spot ? c : c * small;
    held = { piece: p, at: spot ?? [0, 0], from: spot, pointer: e.pointerId, gx: (pt[0] - ox) / k, gy: (pt[1] - oy) / k, moved: false, sx: pt[0], sy: pt[1], wasPicked: picked === p };
    try { el.setPointerCapture(e.pointerId); } catch { /* The pointer has already gone. */ }
  });
  el.addEventListener('pointermove', (e) => {
    if (!held || held.pointer !== e.pointerId) return;
    const [x, y] = point(e);
    if (!held.moved) {
      if (Math.hypot(x - held.sx, y - held.sy) < 7) return;
      held.moved = true;
      picked = null;
      placing.delete(held.piece.id);
      sound('lift');
      draw();
    }
    const lift = e.pointerType === 'touch' ? c * 0.55 : 0;
    const px = x - held.gx * c, py = y - held.gy * c - lift;
    buttons[held.piece.id].style.transform = `translate(${px}px,${py}px) scale(1.04)`;
    const at: Cell = [Math.round((px - bx) / c), Math.round((py - by) / c)];
    held.at = at;
    const near = cellsAt(held.piece, at).filter(inside).length * 2 >= shapeOf(held.piece).length;
    shade(near ? held.piece : null, at);
  });
  const release = (e: PointerEvent, cancelled: boolean) => {
    if (!held || held.pointer !== e.pointerId) return;
    const h = held;
    held = null;
    shade(null);
    if (!h.moved) {
      if (cancelled) { draw(); return; }
      if (h.wasPicked) { picked = null; settle(h.piece, undefined, h.from); return; }
      picked = h.piece;
      sound('tap');
      say(h.from ? 'Tap a square to move, or tap again to send outside.' : 'Now tap a square.', true);
      draw();
      return;
    }
    const good = !cancelled && fits(level, pieces, placing, h.piece, h.at);
    const missed = cellsAt(h.piece, h.at).filter(inside).length * 2 < shapeOf(h.piece).length;
    settle(h.piece, good ? h.at : cancelled || !missed ? h.from : undefined, h.from);
  };
  el.addEventListener('pointerup', (e) => release(e, false));
  el.addEventListener('pointercancel', (e) => release(e, true));

  buttons.forEach((b, i) => {
    const p = pieces[i];
    // Screen readers press buttons without a pointer or a key.
    b.addEventListener('click', (e) => { if (e.detail === 0 && !held && !over) lift(p); });
    b.addEventListener('blur', () => { if (held?.pointer === null && held.piece === p) drop(false); });
    b.addEventListener('keydown', (e) => {
      if (over || (held && held.pointer !== null)) return;
      const move = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, Cell>)[e.key];
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (held) drop(true); else lift(p); }
      else if (held && move) {
        e.preventDefault();
        held.at = [Math.min(cols - widthOf(p.kind), Math.max(0, held.at[0] + move[0])), Math.min(rows - heightOf(p.kind), Math.max(0, held.at[1] + move[1]))];
        shade(p, held.at);
        draw();
        say(`Column ${held.at[0] + 1}, row ${held.at[1] + 1}${fits(level, pieces, placing, p, held.at) ? '' : ', taken'}`, true);
      } else if (held && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); drop(false); }
      else if (!held && (e.key === 'Delete' || e.key === 'Backspace') && placing.has(p.id)) { e.preventDefault(); settle(p, undefined, placing.get(p.id)); }
    });
  });
  function lift(p: Piece) {
    const from = placing.get(p.id);
    placing.delete(p.id);
    let at = from;
    for (let y = 0; !at && y < rows; y++) for (let x = 0; !at && x < cols; x++) if (fits(level, pieces, placing, p, [x, y])) at = [x, y];
    picked = null;
    held = { piece: p, at: at ?? [0, 0], from, pointer: null, gx: 0, gy: 0, moved: true, sx: 0, sy: 0, wasPicked: false };
    sound('lift');
    shade(p, held.at);
    draw();
    say('Arrow keys move, Enter puts down, Escape cancels.', true);
  }
  function drop(put: boolean) {
    const h = held!;
    if (put && !fits(level, pieces, placing, h.piece, h.at)) { sound('no'); say(`${cap(the(h.piece))} doesn\u2019t fit there.`); return; }
    held = null;
    shade(null);
    settle(h.piece, put ? h.at : h.from, h.from);
  }

  const watch = new ResizeObserver(measure);
  watch.observe(el);
  // Lay out as soon as the page is built, not a frame later.
  queueMicrotask(measure);
  return {
    el,
    empty() {
      if (over || held) return;
      placing.clear();
      picked = null;
      sound('page');
      say('');
      draw();
    },
    async hint() {
      if (over || held || thinking) return;
      thinking = true;
      const before = JSON.stringify([...placing]);
      const h = await ask(level, [...placing]);
      thinking = false;
      if (over || held || !h || JSON.stringify([...placing]) !== before) return;
      hinted = true;
      picked = null;
      const p = pieces[h.id];
      settle(p, h.to ?? undefined, placing.get(p.id));
      if (!over) say(h.to ? `${cap(the(p))} is happy here.` : `${cap(the(p))} was in the way. Try somewhere else.`, true);
      buttons[h.id].classList.add('hinted');
      setTimeout(() => buttons[h.id].classList.remove('hinted'), 1200);
    },
    leave() { watch.disconnect(); },
  };
}
