/** The sling, the stones and what they meet. No drawing here. Units are those of one panel, 860 wide; y goes down. */
export const GROUND = 440, HAND = { x: 128, y: 316 }, GRAVITY = 620, SPEED = 740, DAVID = 110;
export const LEVELS = ['title', 'gourds', 'strays', 'lion', 'bear', 'armour', 'brook', 'goliath', 'end', 'watch'] as const;
export type Level = (typeof LEVELS)[number];
export interface Foe { id: number; kind: 'gourd' | 'sheep' | 'lion' | 'bear' | 'goliath' | 'bearer' | 'smooth' | 'rough' | 'target'; x: number; y: number; r: number; hp: number; mood: string; t: number; face: 1 | -1; speed: number; lamb?: boolean }
export interface Shot { x: number; y: number; vx: number; vy: number; id: number }
export type Event = { kind: 'throw' | 'hit' | 'miss' | 'clang' | 'land' | 'back' | 'startle' | 'edge' | 'free' | 'charge' | 'pick' | 'rough' | 'fall' | 'taunt' | 'grab' | 'win' | 'lose' | 'shield'; x: number; y: number; foe?: number };
export interface Sim { level: Level; t: number; foes: Foe[]; shots: Shot[]; thrown: number; missed: number; bag: number; lambs: number; score: number; held: number; whirl: number; over: '' | 'won' | 'lost'; slow: boolean; events: Event[]; seed: number; next: number; slips: number; ids: number }

const foe = (s: Sim, kind: Foe['kind'], x: number, y: number, r: number, o: Partial<Foe> = {}) => { const f: Foe = { id: ++s.ids, kind, x, y, r, hp: 1, mood: '', t: 0, face: -1, speed: 0, ...o }; s.foes.push(f); return f; };
export function chance(s: Sim): number { s.seed = (s.seed + 0x6d2b79f5) >>> 0; let t = s.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

export function begin(level: Level, seed = 1, slow = false): Sim {
  const s: Sim = { level, t: 0, foes: [], shots: [], thrown: 0, missed: 0, bag: level === 'goliath' ? 5 : 0, lambs: 3, score: 0, held: -1, whirl: 0, over: '', slow, events: [], seed, next: 2, slips: 0, ids: 0 };
  if (level === 'gourds') for (const [x, y] of [[330, 330], [455, 296], [580, 352], [700, 270], [800, 322]]) foe(s, 'gourd', x, y - 4, 23);
  if (level === 'strays') [360, 470, 570, 660].forEach((x, i) => foe(s, 'sheep', x, 414, 26, { face: 1, speed: 24 + i * 3, mood: 'graze', t: -i * 2.2 }));
  if (level === 'lion') foe(s, 'lion', 330, 392, 40, { hp: 3, face: 1, speed: 64, mood: 'flee', lamb: true });
  if (level === 'bear') foe(s, 'bear', 700, 386, 46, { hp: 3, face: 1, speed: 52, mood: 'pace', lamb: true });
  if (level === 'armour') foe(s, 'target', 590, 330, 30);
  if (level === 'brook') for (let i = 0; i < 15; i++) foe(s, i < 7 ? 'smooth' : 'rough', ((i * 7) % 15) * 62 - 20 + chance(s) * 18, 346 + ((i * 4) % 5) * 27, 24, { speed: 20 + ((i * 3) % 5) * 5, t: chance(s) * 6, face: i % 2 ? 1 : -1 });
  if (level === 'goliath') { foe(s, 'goliath', 770, 214, 17, { speed: 9 }); foe(s, 'bearer', 690, 330, 0, { speed: 9 }); }
  return s;
}
/** Rocks in the bear's scene: the only way is over. */
export const ROCK = { x: 470, w: 120, top: 318 };

/** Where the sling points after this long. It rises and falls, a little slower at each end. */
export const sweep = (s: Pick<Sim, 'slow' | 'level'>) => (s.level === 'armour' ? 3.6 : s.slow ? 4.2 : 2.7);
export function angle(s: Pick<Sim, 'slow' | 'level'>, held: number): number {
  const p = (held / sweep(s)) % 1, tri = p < 0.5 ? p * 2 : 2 - p * 2, e = tri * 0.75 + tri * tri * (3 - 2 * tri) * 0.25;
  return ((-7 + e * 79) * Math.PI) / 180;
}
export const power = (s: Pick<Sim, 'level'>, held: number) => (s.level === 'armour' ? 320 : SPEED) * (0.45 + 0.55 * Math.min(1, held / 0.35));
export const canThrow = (s: Sim) => !s.over && s.level !== 'brook' && s.shots.length < (s.level === 'goliath' ? 1 : 3) && (s.level !== 'goliath' || s.bag > 0);
export function hold(s: Sim) { if (canThrow(s) && s.held < 0) s.held = 0; }
export function loose(s: Sim): boolean {
  if (s.held < 0) return false; const a = angle(s, s.held), v = power(s, s.held); s.held = -1; if (!canThrow(s)) return false;
  s.shots.push({ x: HAND.x, y: HAND.y, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, id: ++s.ids }); s.thrown++; if (s.level === 'goliath') s.bag--;
  s.events.push({ kind: 'throw', x: HAND.x, y: HAND.y }); return true;
}
/** Points along the path a stone would take if it left now. */
export function path(s: Sim, share = 1): { x: number; y: number }[] {
  const a = angle(s, s.held), v = power(s, s.held), out = []; let x = HAND.x, y = HAND.y, vy = -Math.sin(a) * v; const vx = Math.cos(a) * v;
  for (let i = 0; i < 260 && y < GROUND && x < 900; i++) { if (i % 3 === 0) out.push({ x, y }); x += vx / 100; vy += GRAVITY / 100; y += vy / 100; }
  return out.slice(0, Math.ceil(out.length * share));
}
export function pick(s: Sim, x: number, y: number): boolean {
  if (s.over || s.level !== 'brook') return false;
  const f = s.foes.filter((o) => Math.hypot(o.x - x, o.y - y) < o.r + 12).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (!f) return false;
  if (f.kind === 'rough') { s.slips++; f.t = 0; f.mood = 'put back'; s.events.push({ kind: 'rough', x: f.x, y: f.y, foe: f.id }); return true; }
  s.foes = s.foes.filter((o) => o !== f); s.bag++; s.events.push({ kind: 'pick', x: f.x, y: f.y, foe: f.id }); if (s.bag >= 5) finish(s, true); return true;
}
function finish(s: Sim, won: boolean) { if (s.over) return; s.over = won ? 'won' : 'lost'; s.held = -1; s.events.push({ kind: won ? 'win' : 'lose', x: 430, y: 300 }); }
/** Places on Goliath, measured from his feet at x. */
export const FOREHEAD = { dx: -17, y: 204, r: 17 }, SHIELD = { dx: -8, half: 62 };

function struck(s: Sim, f: Foe, x: number, y: number) {
  if (f.kind === 'gourd') { f.hp = 0; f.mood = 'down'; f.t = 0; s.events.push({ kind: 'hit', x, y, foe: f.id }); if (s.foes.every((o) => o.hp <= 0)) finish(s, true); return; }
  if (f.kind === 'target') { s.events.push({ kind: 'clang', x, y }); return; }
  if (f.kind === 'sheep') { f.mood = 'startled'; f.t = 0; f.face = 1; s.slips++; s.events.push({ kind: 'startle', x, y, foe: f.id }); return; }
  f.hp--; f.t = 0; s.events.push({ kind: 'hit', x, y, foe: f.id });
  if (s.level === 'watch') { if (f.hp <= 0) { f.mood = 'down'; s.score += f.kind === 'bear' ? 3 : 1; if (f.lamb) { f.lamb = false; s.events.push({ kind: 'free', x: f.x, y: f.y }); } } else f.mood = 'stunned'; return; }
  if (f.lamb && f.hp <= 0) { f.lamb = false; f.hp = 1; f.mood = 'turn'; s.events.push({ kind: 'free', x: f.x, y: f.y, foe: f.id }); }
  else if (f.hp <= 0) { f.mood = 'down'; finish(s, true); }
  else f.mood = 'stunned';
}
function move(s: Sim, f: Foe, dt: number) {
  f.t += dt; const near = 190;
  if (f.kind === 'gourd' || f.kind === 'target') return;
  if (f.kind === 'smooth' || f.kind === 'rough') { f.x += f.speed * f.face * dt; if (f.x > 890) f.x = -30; if (f.x < -30) f.x = 890; f.y += Math.sin(s.t * 1.4 + f.id) * 5 * dt; if (f.mood && f.t > 0.8) f.mood = ''; return; }
  if (f.kind === 'sheep') {
    if (f.mood === 'graze' && f.t > 0) { const go = Math.sin(f.t * 1.1) > -0.35; f.face = 1; if (go) f.x += f.speed * dt; if (f.x > 800) { f.x = 800; f.mood = 'edge'; f.t = 0; s.slips++; s.events.push({ kind: 'edge', x: f.x, y: f.y, foe: f.id }); } }
    if (f.mood === 'startled') { f.x = Math.min(800, f.x + 120 * dt); if (f.t > 0.7) { f.mood = f.x >= 800 ? 'edge' : 'graze'; f.t = 0.3; } }
    if (f.mood === 'back') { f.face = -1; f.x -= 105 * dt; if (f.x < 225 + (f.id % 4) * 16) { f.mood = 'home'; f.hp = 0; if (s.foes.every((o) => o.hp <= 0)) finish(s, true); } }
    return;
  }
  if (f.kind === 'goliath') {
    const step = Math.sin(s.t * 2.2) > -0.2 ? 1 : 0.25; if (f.mood !== 'down') { f.x -= f.speed * (s.slow ? 0.75 : 1) * step * dt; if (s.t > s.next) { s.next = s.t + 11; s.events.push({ kind: 'taunt', x: f.x, y: 180 }); } if (f.x < 250) finish(s, false); else if (s.bag === 0 && !s.shots.length && !s.over) finish(s, false); }
    return;
  }
  if (f.kind === 'bearer') { const g = s.foes[0]; f.x = g.x - 84; f.y = 300 + Math.sin(s.t * (s.slow ? 1 : 1.35)) * 92; return; }
  const pause = f.kind === 'lion' ? Math.sin(s.t * 1.9) > 0.55 : Math.sin(s.t * 1.2) > 0.7;
  if (f.mood === 'stunned') { if (f.t > 0.75) f.mood = s.level === 'watch' ? 'come' : f.lamb ? (f.kind === 'lion' ? 'flee' : 'pace') : 'charge'; return; }
  if (f.mood === 'flee') { f.face = 1; if (!pause) f.x += f.speed * (s.slow ? 0.7 : 1) * dt; if (f.x > 850) finish(s, false); }
  if (f.mood === 'pace') { if (!pause) f.x += f.speed * f.face * (s.slow ? 0.7 : 1) * dt; if (f.x > 800) f.face = -1; if (f.x < 610) f.face = 1; }
  if (f.mood === 'turn') { f.face = -1; if (f.t > 1.5) { f.mood = 'charge'; f.t = 0; s.events.push({ kind: 'charge', x: f.x, y: f.y, foe: f.id }); } }
  if (f.mood === 'charge') { f.face = -1; f.x -= (s.slow ? 70 : f.kind === 'lion' ? 115 : 92) * dt; if (f.x < near) finish(s, false); }
  if (f.mood === 'come') { f.face = -1; f.x -= f.speed * (s.slow ? 0.7 : 1) * dt; if (f.x < near) { f.mood = 'gone'; f.hp = 0; s.lambs--; s.events.push({ kind: 'grab', x: f.x, y: f.y, foe: f.id }); if (s.lambs <= 0) finish(s, false); } }
}
export function step(s: Sim, dt: number) {
  const n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) tick(s, dt / n);
}
function tick(s: Sim, dt: number) {
  s.t += dt; if (s.held >= 0) s.held += dt;
  if (s.over) { s.shots = []; for (const f of s.foes) f.t += dt; return; }
  for (const f of s.foes) move(s, f, dt);
  if (s.level === 'watch') {
    s.foes = s.foes.filter((f) => f.hp > 0 || f.t < 1.4);
    if (s.t > s.next) { const late = Math.min(1, s.t / 150), bear = chance(s) < 0.12 + late * 0.3; foe(s, bear ? 'bear' : 'lion', 900, bear ? 386 : 392, bear ? 46 : 40, { hp: bear ? 2 : 1, speed: (bear ? 40 : 58) + late * 48 + chance(s) * 18, mood: 'come' }); s.next = s.t + 4.6 - late * 2.5 + chance(s) * 1.4; }
  }
  for (const b of [...s.shots]) {
    b.x += b.vx * dt; b.vy += GRAVITY * dt; b.y += b.vy * dt; const end = () => { s.shots = s.shots.filter((o) => o !== b); };
    if (s.level === 'bear' && Math.abs(b.x - ROCK.x) < ROCK.w / 2 && b.y > ROCK.top + Math.abs(b.x - ROCK.x) * 0.5) { end(); s.missed++; s.events.push({ kind: 'clang', x: b.x, y: b.y }); continue; }
    let met = false;
    for (const f of s.foes) {
      if (f.hp <= 0 || f.mood === 'back') continue;
      if (f.kind === 'goliath') {
        if (Math.hypot(b.x - (f.x + FOREHEAD.dx), b.y - FOREHEAD.y) < FOREHEAD.r) { f.hp = 0; f.mood = 'down'; f.t = 0; s.events.push({ kind: 'fall', x: b.x, y: b.y, foe: f.id }); end(); finish(s, true); met = true; break; }
        if ((Math.abs(b.x - f.x) < 36 && b.y > 236) || Math.hypot(b.x - f.x - 3, b.y - 184) < 21) { s.missed++; s.events.push({ kind: 'clang', x: b.x, y: b.y, foe: f.id }); end(); met = true; break; }
      } else if (f.kind === 'bearer') { if (Math.abs(b.x - f.x - SHIELD.dx) < 11 && Math.abs(b.y - f.y) < SHIELD.half) { s.missed++; s.events.push({ kind: 'shield', x: b.x, y: b.y, foe: f.id }); end(); met = true; break; } }
      else if (Math.hypot(b.x - f.x, (b.y - f.y) * (f.kind === 'lion' || f.kind === 'bear' ? 1.15 : 1)) < f.r + 5) { end(); struck(s, f, b.x, b.y); met = true; break; }
    }
    if (met) continue;
    if (b.y > GROUND - 4 || b.x > 900) {
      end(); s.events.push({ kind: 'land', x: b.x, y: GROUND - 4 });
      if (s.level === 'strays') { const f = s.foes.filter((o) => o.hp > 0 && (o.mood === 'graze' || o.mood === 'edge') && b.x > o.x + 14 && b.x < o.x + 135).sort((a, c) => c.x - a.x)[0]; if (f) { f.mood = 'back'; f.t = 0; s.events.push({ kind: 'back', x: f.x, y: f.y, foe: f.id }); continue; } }
      s.missed++; s.events.push({ kind: 'miss', x: b.x, y: b.y });
    }
  }
  if (s.level === 'armour' && s.thrown >= 3 && !s.shots.length) finish(s, true);
}
/** Gold threads earned, one to three. */
export function threads(s: Sim): number {
  if (s.over !== 'won') return 0;
  const n = { gourds: [8, 5], strays: [0, 0], lion: [7, 4], bear: [8, 4], armour: [9, 9], brook: [2, 0], goliath: [3, 1], title: [0, 0], end: [0, 0], watch: [0, 0] }[s.level];
  const v = s.level === 'brook' ? s.slips : s.thrown; if (s.level === 'strays') return s.slips === 0 ? (s.thrown <= 6 ? 3 : 2) : 1;
  return v <= n[1] ? 3 : v <= n[0] ? 2 : 1;
}
