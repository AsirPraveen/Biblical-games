/* The valley, one body at a time. */
import { FIGURES, type Figure } from './bodies';
import { JOINTS, PARTS, type Part, place, type Placed, type Pose, rot, SITE, SITES, type V, world } from './body';
import figures from './figures.json';
import { nameOf } from './names';
import { load, store } from './save';
import { allowed, length, type Load, path, type Sinew } from './sinew';
import { audio, bone, breath, hush, pluck, rattle, rise, thud, wake } from './sound';
import { ORDER, pic, ready, Stage } from './stage';
import texts from './verses.json';
import { GIVE, HOLD, Trial } from './world';

const T = texts as Record<string, string>, FIG = figures as unknown as Record<string, number[]>;
const el = <E extends HTMLElement>(h: string): E => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild as E; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const key = (s: Sinew) => [s.from, s.to].sort().join('-');
const ON = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16.5 8.5q3 3.5 0 7M19 5.5q5.5 6.5 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const OFF = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="m16.5 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const BACK = '<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const verse = (r: string, t = T[r]) => `<blockquote><p>${t}</p><cite>${r.replace('Psalms', 'Psalm')}</cite></blockquote>`;
const PART: Record<Part, string> = { foot: 'the foot', shank: 'the shin bones', thigh: 'the thigh bone', pelvis: 'the hip bone', chest: 'the ribs and the backbone', head: 'the skull', arm: 'the arm bone', fore: 'the forearm and the hand' };
const GAVE: Record<string, string> = { ankle: 'His ankle gave way first.', knee: 'His knee gave way first.', hip: 'His hip gave way first.', waist: 'His back gave way first.', neck: 'His head fell first.', shoulder: 'His arm fell first.', elbow: 'His forearm fell first.' };

export function start(root: HTMLElement) {
  const save = load(); audio.on = save.sound; let off: (() => void)[] = [];
  const keep = () => store(save), go = (to: string) => { if (location.hash.slice(1) === to) show(); else location.hash = to; };
  /** Runs a picture until the page is left. */
  const run = (draw: (dt: number, now: number) => void) => { let last = performance.now(), id = 0; const f = (t: number) => { id = requestAnimationFrame(f); const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t; draw(dt, t); }; id = requestAnimationFrame(f); off.push(() => cancelAnimationFrame(id)); };
  const listen = (n: string, f: (e: Event) => void) => { addEventListener(n, f); off.push(() => removeEventListener(n, f)); };
  const show = () => {
    off.forEach((f) => f()); off = []; breath(false); root.innerHTML = ''; const [page, arg] = location.hash.slice(1).split('/'); root.dataset.page = page || 'home';
    const f = FIGURES.find((x) => x.id === arg);
    if (page === 'body' && f) body(f); else if (page === 'own') body({ id: 'own', name: 'Your own posture', ref: '', pose: { ankle: -0.02, knee: 0.03, hip: -0.01, neck: 0.05, shoulder: 0.05, elbow: 0.15 }, given: [], par: 0, say: '' }, true); else if (page === 'army') army(); else if (page === 'about') about(); else home();
    const s = el<HTMLButtonElement>(`<button class="round sound" aria-label="Sound" aria-pressed="${save.sound}">${save.sound ? ON : OFF}</button>`); s.onclick = () => { save.sound = audio.on = !save.sound; keep(); if (save.sound) { wake(); bone(); } else hush(); s.innerHTML = save.sound ? ON : OFF; s.setAttribute('aria-pressed', String(save.sound)); }; root.append(s);
    if (page) { const b = el<HTMLButtonElement>(`<button class="round back" aria-label="Back to the valley">${BACK}</button>`); b.onclick = () => go(''); root.append(b); }
  };

  function home() {
    const n = FIGURES.filter((f) => save.best[f.id]).length, next = FIGURES.find((f) => !save.best[f.id]);
    const page = el(`<main class="home"><canvas aria-hidden="true"></canvas><header><h1>Bone to <br>His Bone</h1><p>A valley full of bones. Lay the sinews on them, let go, and see whether the body can bear itself.</p>
      <nav><button class="ink" data-go="${next ? `body/${next.id}` : 'army'}">${n === 0 ? 'Go down into the valley' : next ? next.name : 'An exceeding great army'}</button></nav></header>
      <section><ol>${FIGURES.map((f, i) => `<li><button data-go="body/${f.id}" class="${save.best[f.id] ? 'up' : ''}"><img src="./art/${save.best[f.id] ? 'skin' : 'bones'}_${f.id}.webp" alt=""><span>${f.name}</span><small>${save.best[f.id] ? `${save.best[f.id]} sinew${save.best[f.id] > 1 ? 's' : ''}` : `Body ${i + 1}`}</small></button></li>`).join('')}</ol>
      <p class="more"><button data-go="own">Your own posture</button><button data-go="about">About</button></p></section></main>`);
    root.append(page); page.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => { b.onclick = () => { bone(); go(b.dataset.go!); }; });
    const st = new Stage(page.querySelector('canvas')!); const draw = () => { st.fit(); st.fy = st.h * 0.86; st.ground(); }; draw(); void ready(['valley']).then(draw); listen('resize', draw);
  }

  function body(f: Figure, own = false) {
    const pose: Pose = { ...f.pose }, loads: Load[] = f.load ? [f.load] : [], given: Sinew[] = f.given.map((k) => { const [from, to] = k.split('-'); return { from, to }; });
    let laid: Sinew[] = [], stage: 'bones' | 'sinews' | 'trial' | 'fallen' | 'flesh' | 'word' | 'breath' | 'risen' = own ? 'sinews' : 'bones';
    const page = el(`<main class="body"><canvas aria-label="${f.name}"></canvas><div class="sites"></div><div class="head"><h1>${f.name}</h1><p class="sub"></p></div><p class="tip" hidden></p><footer><div class="say" aria-live="polite"></div><nav></nav></footer></main>`);
    const cv = page.querySelector('canvas')!, st = new Stage(cv), say = page.querySelector<HTMLElement>('.say')!, nav = page.querySelector<HTMLElement>('nav')!, tip = page.querySelector<HTMLElement>('.tip')!, sites = page.querySelector<HTMLElement>('.sites')!, sub = page.querySelector<HTMLElement>('.sub')!, foot = page.querySelector<HTMLElement>('footer')!;
    root.append(page);
    let P = place(pose), floor = 0, trial: Trial | null = null, t = 0, hold: string | null = null, at: V | null = null, near: string | null = null, gave: { joint: string; at: V } | null = null, first: string | null = null, wind = 0, blowing = false, limb: { part: Part; a: number; p0: number } | null = null, moved = false, done = false, posing = own;
    const all = () => [...given, ...laid];
    const low = () => { const w = new Trial(pose, [], [], f.knees); floor = w.floor; }; low();
    const room = () => { const b = own ? [-0.95, Math.max(1.72, ...SITES.map((s) => world(P[s.part], s.at)[1] + 0.12), world(P.fore, [0.02, 0.72])[1] + 0.06), 1.9, 2.2] : FIG[f.id]; st.fit(); st.frame(b, floor, innerHeight < 480 ? 14 : 84, foot.offsetHeight + (innerHeight < 480 ? 12 : 22)); dots(); };
    /* The bones lying about, before they come together. */
    let seed = f.id.length * 91 + 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const heap: Record<string, { x: number; y: number; a: number; k: number; from: V }> = {}; const order = ['pelvis', 'chest', 'head', 'thigh', 'shank', 'foot', 'arm', 'fore'] as Part[];
    order.forEach((p, i) => { heap[p] = { x: ((i * 0.618 + 0.13) % 1), y: rnd(), a: rnd() * 5 - 2.5, k: 0, from: [0, 0] }; });
    const byHand = f.id === FIGURES[0].id && !save.best[f.id]; let drag: { p: Part; dx: number; dy: number } | null = null, together = 0, called = false;
    const lie = (p: Part): V => { const q = heap[p]; const m = 70; return [m + q.x * (st.w - m * 2), st.fy - 16 - q.y * Math.min(st.h * 0.2, 130)]; };
    const middle = (p: Part): V => { const b = P[p], c: Record<Part, V> = { foot: [0.07, 0.04], shank: [0, 0.29], thigh: [0, 0.72], pelvis: [0, 0.97], chest: [0, 1.28], head: [0.02, 1.64], arm: [0, 1.28], fore: [0.01, 0.92] }; return world(b, c[p]); };
    /** Where a loose bone is now: between the ground and its place. */
    const loose = (p: Part): Placed => { const q = heap[p], g = q.k * q.k * (3 - 2 * q.k), home = P[p], c = middle(p), from = st.from(drag?.p === p ? q.from : lie(p)), a = home.a + q.a * (1 - g), mid: V = [from[0] + (c[0] - from[0]) * g, from[1] + (c[1] - from[1]) * g + Math.sin(g * Math.PI) * 0.12], r = rot([home.o[0] - c[0], home.o[1] - c[1]], q.a * (1 - g)); return { a, o: [mid[0] + r[0], mid[1] + r[1]], j: home.j }; };

    const button = (text: string, fn: () => void, cls = 'ink') => { const b = el<HTMLButtonElement>(`<button class="${cls}">${text}</button>`); b.onclick = fn; return b; };
    const set = (text: string, ...b: HTMLElement[]) => { say.innerHTML = text; nav.replaceChildren(...b); requestAnimationFrame(room); };
    const count = () => { sub.textContent = own ? (laid.length ? `${laid.length} sinew${laid.length > 1 ? 's' : ''}` : '') : stage === 'bones' ? '' : `${laid.length} sinew${laid.length === 1 ? '' : 's'} laid. ${f.par} ${f.par === 1 ? 'is' : 'are'} enough.`; };
    const work = () => {
      stage = 'sinews'; trial = null; hold = null; count(); dots();
      if (posing) { near = null; name(null); set('<p>Take hold of a limb and set him as you like.</p>', button('Lay the sinews', () => { posing = false; cv.style.cursor = ''; work(); })); return; }
      const go1 = button('Let go', let_go), un = button('Take off the last', () => { laid.pop(); bone(); work(); }, 'line'), cl = button('Begin again', () => { laid = []; bone(); work(); }, 'line'); un.disabled = cl.disabled = !laid.length;
      const said = gave ? `<b>${GAVE[gave.joint] ?? 'He fell.'}</b> Lay another sinew, or move one.` : laid.length ? `${nameOf(laid[laid.length - 1].from, laid[laid.length - 1].to) ? `That is <b>${nameOf(laid[laid.length - 1].from, laid[laid.length - 1].to)}</b>.` : 'No man has that one, but it may hold.'} ${laid.length < 2 ? 'Touch a sinew to take it off.' : ''}` : f.say || 'Draw sinews from place to place. They can only pull.';
      set(own ? said : laid.length || gave || !f.ref ? said : `${said}`, ...(own ? [button('Set him again', () => { posing = true; gave = null; work(); }, 'line')] : []), un, ...(laid.length > 1 && !own ? [cl] : []), go1);
    };
    const bones = () => { stage = 'bones'; count(); if (byHand) set(`${verse('Ezekiel 37:3')}<p>Bring each bone to its place.</p>`, button('Speak to them instead', call, 'line')); else set(verse(f.id === 'knees' ? 'Ezekiel 37:4' : f.ref), button('O ye dry bones, hear', call)); };
    const call = () => { called = true; rattle(1.5); set(verse('Ezekiel 37:7')); };
    const let_go = () => { stage = 'trial'; gave = null; first = null; trial = new Trial(pose, all(), loads, f.knees); t = 0; set('<p>Let go.</p>'); count(); };
    const fell = () => { stage = 'fallen'; t = 0; thud(); const J = JOINTS.find((j) => j.id === first)!, now = trial!.now(); gave = { joint: first!, at: world(now[J.a], J.at) }; set(`<p><b>${GAVE[first!]}</b></p>`, button('Take him up again', work)); };
    const held = () => { t = 0; if (own) { done = true; stage = 'risen'; set(`<p><b>He bears himself</b> with ${laid.length} sinew${laid.length === 1 ? '' : 's'}.</p>`, button('Change it', () => { done = false; gave = null; work(); })); return; } stage = 'flesh'; set(verse('Ezekiel 37:8')); save.best[f.id] = Math.min(save.best[f.id] ?? 99, laid.length); };
    const word = () => { stage = 'word'; t = 0; const b = button('Prophesy unto the wind', () => undefined); const down = (e: Event) => { e.preventDefault(); if (stage === 'word') { blowing = true; breath(true); } }, up = () => { blowing = false; if (stage === 'word') breath(false); }; b.onpointerdown = down; b.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') down(e); }; b.onkeyup = up; listen('pointerup', up); listen('pointercancel', up); b.oncontextmenu = (e) => e.preventDefault(); set(`${verse('Ezekiel 37:9')}<p>Hold it down until he lives.</p>`, b); b.focus({ preventScroll: true }); };
    const risen = () => { stage = 'risen'; t = 0; breath(false); rise(); keep(); const n = FIGURES.find((x) => !save.best[x.id]); set(`${verse(f.ref)}<p>${laid.length < f.par ? `You held him with ${laid.length}. That is fewer than we ever found.` : laid.length === f.par ? `You held him with ${laid.length}, as few as we have found.` : `You held him with ${laid.length}. ${f.par} can do it.`}</p>`, ...(laid.length > f.par ? [button('Try with fewer', () => { gave = null; wind = 0; work(); }, 'line')] : []), button(n ? n.name : 'An exceeding great army', () => go(n ? `body/${n.id}` : 'army'))); };

    /* Places to take hold of. The canvas finds the nearest; the buttons are for the keyboard. */
    const dots = () => { sites.hidden = stage !== 'sinews' || posing; if (sites.hidden) return; if (!sites.childElementCount) SITES.forEach((s) => { const b = el<HTMLButtonElement>(`<button aria-label="${s.name}"></button>`); b.onclick = () => take(s.id); b.onfocus = () => { near = s.id; name(s.id); }; b.dataset.s = s.id; sites.append(b); }); sites.querySelectorAll<HTMLElement>('button').forEach((b) => { const s = SITE[b.dataset.s!], q = st.to(world(P[s.part], s.at)); b.style.transform = `translate(${q[0] - 15}px, ${q[1] - 15}px)`; }); };
    const name = (id: string | null) => { if (!id) { tip.hidden = true; return; } const s = SITE[id], q = st.to(world(P[s.part], s.at)); tip.hidden = false; tip.textContent = s.name; const w = tip.offsetWidth, r = q[0] + 18 + w < st.w - 8; tip.style.transform = `translate(${r ? q[0] + 18 : q[0] - 18 - w}px, ${q[1] - 15}px)`; };
    const can = (id: string) => !hold || (hold !== id && !!allowed({ from: hold, to: id }) && !all().some((s) => key(s) === key({ from: hold!, to: id })));
    const take = (id: string) => { if (!hold) { hold = id; bone(0, 0.4); return; } if (hold === id) { hold = null; return; } if (can(id)) { const s = { from: hold, to: id }; laid.push(s); pluck(length(path(s, P))); hold = null; gave = null; work(); } else { const a = SITE[hold], b = SITE[id]; hold = null; say.innerHTML = a.part === b.part ? '<p>Both ends are on the same bone. It must pass a joint.</p>' : '<p>Too far. A sinew here passes two joints at most.</p>'; } };
    const find = (q: V, ok: (id: string) => boolean, r = 34) => { let b: string | null = null, m = r; for (const s of SITES) { if (!ok(s.id)) continue; const p = st.to(world(P[s.part], s.at)), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < m) { m = d; b = s.id; } } return b; };
    const onSinew = (q: V) => laid.find((s) => { const p = path(s, P).map((x) => st.to(x.at)); return p.slice(1).some((b, i) => { const a = p[i], dx = b[0] - a[0], dy = b[1] - a[1], u = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1); return u > 0.18 && u < 0.82 && Math.hypot(a[0] + dx * u - q[0], a[1] + dy * u - q[1]) < 12; }); });
    const partAt = (q: V): Part | null => { let b: Part | null = null, m = 46; for (const p of PARTS) { if (p === 'foot') continue; const c = st.to(middle(p)), d = Math.hypot(c[0] - q[0], c[1] - q[1]); if (d < m) { m = d; b = p; } } return b; };
    const xy = (e: PointerEvent): V => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = (e) => {
      const q = xy(e); moved = false; cv.setPointerCapture(e.pointerId);
      if (stage === 'bones' && byHand && !called) { let b: Part | null = null, m = 80; for (const p of order) { if (heap[p].k) continue; const l = lie(p), d = Math.hypot(l[0] - q[0], l[1] - q[1]); if (d < m) { m = d; b = p; } } if (b) { const l = lie(b); drag = { p: b, dx: l[0] - q[0], dy: l[1] - q[1] }; heap[b].from = l; bone(); say.innerHTML = `<p><b>${PART[b][0].toUpperCase()}${PART[b].slice(1)}.</b></p>`; } return; }
      if (stage !== 'sinews') return; if (posing) { const p = partAt(q); if (p) { const j = JOINTS.find((k) => k.b === p)!, o = P[j.b].o, w = st.from(q); limb = { part: p, a: Math.atan2(w[1] - o[1], w[0] - o[0]), p0: pose[j.id] ?? 0 }; cv.style.cursor = 'grabbing'; } return; } at = q; const over = hold ? undefined : onSinew(q), s = over && !find(q, can, 13) ? null : find(q, can, e.pointerType === 'mouse' ? 24 : 36); if (s) { if (hold) { take(s); return; } take(s); name(s); return; }
      const c = over; if (c) { laid = laid.filter((x) => x !== c); pluck(0.5, 0.25); gave = null; hold = null; work(); return; }
      hold = null;
    };
    cv.onpointermove = (e) => {
      const q = xy(e); if (at && Math.hypot(q[0] - at[0], q[1] - at[1]) > 8) moved = true;
      if (drag) { heap[drag.p].from = [q[0] + drag.dx, q[1] + drag.dy]; return; } if (stage !== 'sinews') return;
      if (limb) { const j = JOINTS.find((k) => k.b === limb!.part)!, o = P[j.b].o, w = st.from(q); let d = Math.atan2(w[1] - o[1], w[0] - o[0]) - limb.a; d = Math.atan2(Math.sin(d), Math.cos(d)); pose[j.id] = Math.max(j.lo + 0.03, Math.min(j.hi - 0.03, limb.p0 + d)); P = place(pose); low(); dots(); return; }
      if (posing) { cv.style.cursor = partAt(q) ? 'grab' : ''; return; } if (hold) at = q; near = find(q, can, 34); name(near); cv.style.cursor = near || onSinew(q) ? 'pointer' : '';
    };
    const up = (e: PointerEvent) => {
      if (drag) { const p = drag.p, q = heap[p].from, h = st.to(middle(p)); drag = null; if (Math.hypot(q[0] - h[0], q[1] - h[1]) < 90) { heap[p].k = 1; bone(); bone(0.05); if (order.every((x) => heap[x].k)) { called = true; together = 1; } } else { say.innerHTML = '<p>That is not its place. Look for the faint one.</p>'; const w = Math.max(0, Math.min(1, (q[0] - 70) / Math.max(1, st.w - 140))); heap[p].x = w; } return; }
      if (limb) { limb = null; room(); } if (stage === 'sinews' && hold && moved) { const s = find(xy(e), can, 40); if (s) take(s); else hold = null; } at = null; if (e.pointerType !== 'mouse') name(null);
    };
    cv.onpointerup = up; cv.onpointercancel = () => { drag = null; limb = null; hold = null; at = null; }; cv.onpointerleave = () => { if (!hold) { near = null; name(null); } };
    listen('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Escape' && stage === 'sinews') hold = null; if (k === 'Backspace' && stage === 'sinews' && laid.length) { laid.pop(); work(); } });

    const draw = (dt: number, now: number) => {
      t += dt; st.ground(); const others = FIGURES.filter((x) => x.id !== f.id && save.best[x.id]); if (st.h > 480) others.forEach((x, i) => { const n = i - (others.length - 1) / 2; st.little(x.id, st.w / 2 + Math.sign(n || 1) * (st.w * 0.2 + Math.abs(n) * Math.min(84, st.w * 0.085)), st.fy - st.h * 0.1, Math.min(150, st.h * 0.16), 0.95, n > 0); });
      if (stage === 'bones') {
        if (called && together < 1) { for (const p of order) { const d = order.indexOf(p) * 0.13; heap[p].k = Math.max(heap[p].k, Math.max(0, Math.min(1, (together * 2.4 - d) / 1.2))); } together = Math.min(1, together + dt / (calm() ? 0.3 : 1.8)); }
        if (byHand && !called) { st.g.save(); st.body(P, 0.3); st.g.restore(); } for (const p of ORDER) { const b = heap[p].k >= 1 ? P[p] : loose(p); if (p === 'foot' || p === 'shank' || p === 'thigh' || p === 'arm' || p === 'fore') st.part(p, b, true, heap[p].k); } for (const p of ORDER) st.part(p, heap[p].k >= 1 ? P[p] : loose(p));
        if (called && together >= 1) { stage = 'sinews'; bone(); work(); } return;
      }
      if (trial && (stage === 'trial' || stage === 'fallen')) {
        trial.step(Math.min(dt, 1 / 30)); const B = trial.now(); st.body(B); if (f.load) st.load(B, f.load.at); const hum = Math.sin(now / 14) * Math.max(0, 1 - trial.t) * 1.6; all().forEach((s, i) => st.sinew(s, B, (trial!.tension[i] ?? 0) / 2500, { hot: (trial!.tension[i] ?? 0) > 900, hum: i % 2 ? hum : -hum }));
        const o = trial.off(); if (stage === 'trial') { if (o.most > 0.16 && !first) first = o.joint; if (o.most > GIVE || trial.tilt() > 0.3) { first = o.most > GIVE && first ? first : f.knees ? 'knee' : 'ankle'; fell(); } else if (trial.t >= HOLD) held(); else { const g = st.g, a = trial.t / HOLD, x = st.w / 2, y = st.fy + 9; g.fillStyle = 'rgba(22,32,47,.35)'; g.fillRect(x - 70, y, 140, 5); g.fillStyle = '#fffdf4'; g.fillRect(x - 70, y, 140 * a, 5); } } else if (gave && t < 2.2) { const J = JOINTS.find((j) => j.id === gave!.joint)!; st.ring(world(B[J.a], J.at), 26 + Math.sin(now / 120) * 3); }
        return;
      }
      if (stage === 'sinews' || (own && stage === 'risen')) {
        st.body(P); if (f.load) st.load(P, f.load.at); given.forEach((s) => st.sinew(s, P, 0.15, { faint: true })); laid.forEach((s) => st.sinew(s, P, 0.35)); if (done || posing) return; if (gave) { const J = JOINTS.find((j) => j.id === gave!.joint)!; st.ring(world(P[J.a], J.at), 24 + Math.sin(now / 200) * 2, 0.9); }
        for (const s of SITES) st.dot(world(P[s.part], s.at), s.id === hold ? 'on' : s.id === near && can(s.id) ? 'end' : can(s.id) ? 'open' : 'shut'); if (hold && at) { const a = st.to(world(P[SITE[hold].part], SITE[hold].at)), g = st.g; g.strokeStyle = '#b8402f'; g.lineWidth = 4; g.setLineDash([9, 6]); g.beginPath(); g.moveTo(...a); g.lineTo(...at); g.stroke(); g.setLineDash([]); } return;
      }
      /* flesh, skin, wind, life */
      const fa = stage === 'flesh' ? Math.min(1, Math.max(0, t - 0.5) / 1.4) : 1, sa = stage === 'flesh' ? Math.min(1, Math.max(0, t - 2.4) / 1.6) : 1; if (stage === 'flesh' && t > 4.2) word(); if (stage === 'word') { wind = Math.max(0, Math.min(1, wind + (blowing ? dt / 2.6 : -dt * 0.8))); if (wind >= 1) risen(); }
      if (sa < 1) { st.body(P); all().forEach((s) => st.sinew(s, P, 0.4)); st.whole('flesh', f.id, fa); } const life = stage === 'risen' ? 1 : stage === 'word' ? wind : 0, c = st.g; if (sa > 0) { c.save(); if ('filter' in c && life < 1) c.filter = `saturate(${0.12 + life * 0.88}) brightness(${0.8 + life * 0.2})`; st.whole('skin', f.id, sa, stage === 'risen' && !calm() ? 0.006 + Math.sin(t * 1.7) * 0.006 : 0); c.restore(); } if (f.load) st.load(P, f.load.at); const m = world(P.head, [0.09, 1.6]); if (stage === 'word' && wind > 0) st.winds(wind, m);
    };
    listen('resize', room); if (own) work(); else bones(); room(); void ready(['valley', ...PARTS, ...(f.load ? ['burden'] : []), ...(own ? [] : [`flesh_${f.id}`, `skin_${f.id}`]), ...FIGURES.filter((x) => save.best[x.id]).map((x) => `skin_${x.id}`)]).then(room); run(draw);
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).lab = { lay: (l: string) => { laid = l.split(' ').map((k) => { const [from, to] = k.split('-'); return { from, to }; }); work(); }, run: (s: number) => { for (let i = 0; i < s * 30; i++) draw(1 / 30, performance.now() + i * 33); return stage; }, blow: () => { blowing = true; }, call, spot: (id: string) => st.to(world(P[SITE[id].part], SITE[id].at)), get stage() { return stage; }, pose, st };
  }

  function army() {
    const page = el(`<main class="army"><canvas aria-hidden="true"></canvas><footer><div class="say">${verse('Ezekiel 37:10')}</div><nav><button class="ink">Go on</button></nav></footer></main>`); root.append(page); save.ended = true; keep();
    const st = new Stage(page.querySelector('canvas')!), kinds = ['stand', 'head', 'hands', 'stand', 'burden', 'stand', 'hands', 'head']; let t = 0, crowd: { x: number; y: number; s: number; k: string; at: number; flip: boolean }[] = [], seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const lay = () => { st.fit(); st.fy = st.h * 0.7; seed = 5; crowd = []; const rows = 13; for (let r = 0; r < rows; r++) { const d = (r / (rows - 1)) ** 1.7, y = st.fy - st.h * 0.085 + d * st.h * 0.4, s = Math.min(st.h, 900) * (0.045 + d * 0.31), gap = s * 0.42, n = Math.ceil(st.w / gap) + 1; for (let i = 0; i < n; i++) crowd.push({ x: (i + (r % 2) * 0.5 - 0.2 + (rnd() - 0.5) * 0.35) * gap, y: y + (rnd() - 0.5) * s * 0.06, s: s * (0.94 + rnd() * 0.1), k: kinds[Math.floor(rnd() * kinds.length)], at: 0.4 + (1 - d) * 3.4 + rnd() * 0.9, flip: i > n / 2 }); } };
    const paint = () => { st.ground(); for (const c of crowd) { const u = Math.max(0, Math.min(1, (t - c.at) / 0.7)); if (!u) continue; const e = 1 - (1 - u) ** 3; st.little(c.k, c.x, c.y + (1 - e) * c.s * 0.25, c.s * (0.55 + e * 0.45), u, c.flip); } }; let still = false;
    lay(); void ready(['valley', ...new Set(kinds.map((k) => `skin_${k}`))]).then(() => { lay(); still = false; if (calm()) t = 9; rise(); }); listen('resize', () => { lay(); still = false; }); run((dt) => { if (still) return; t += dt; paint(); if (t > 6) still = true; });
    const steps = ['Ezekiel 37:11', 'Ezekiel 37:12', 'Ezekiel 37:14']; const b = page.querySelector<HTMLButtonElement>('nav button')!, say = page.querySelector<HTMLElement>('.say')!; b.onclick = () => { const s = steps.shift(); if (!s) { go(''); return; } say.innerHTML = verse(s); if (!steps.length) b.textContent = 'Return to the valley'; };
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).lab = { run: (s: number) => { t = s; still = false; paint(); return crowd.length; } };
  }

  function about() {
    root.append(el(`<main class="about"><div class="art"><img src="./art/bones_hands.webp" alt="Bones"><img src="./art/flesh_hands.webp" alt="Flesh"><img src="./art/skin_hands.webp" alt="Skin"></div><div><h1>About</h1><p>Ezekiel saw this valley among the captives in Babylon. God told him what it was: a people who said, <i>Our bones are dried, and our hope is lost.</i></p>${verse('Psalms 139:14')}
      <h2>The body is a real one</h2><p>The bones have a man's true proportions, and each part has its true share of his weight: a head of 5½ kilograms, a trunk of 33. Sinews can pull and never push. When you let go, the fall is worked out from weight, joints and pull. Nothing is scripted, so your answer need not be anyone else's.</p><p>It is a side view of one half of the matter. A living man also has many small sinews, and keeps his balance by moving.</p>
      <h2>The breath is not yours</h2><p>In the vision the bones came together at the word, and God laid the sinews. Here your hands lay them, to learn how a man is made. But no number of sinews makes him live. That comes only with the breath, and in Ezekiel only at God's word.</p><p>In the vision there is one great army of the slain. The eight postures, and their verses from other books, are the game's own.</p>
      <h2>Yours</h2><p>The King James text, word for word. No accounts, no adverts. It works without the internet, and what you do stays on this device.</p></div></main>`));
  }
  addEventListener('hashchange', show); addEventListener('pointerdown', wake); addEventListener('keydown', wake); document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else wake(); }); void pic('valley'); show();
}
