/* Act one. Three crews call for what they need; what they call it changes. */
import { animate } from 'motion';
import { cloud, CREW, GOOD, person, reseed, shinar, tier } from './art';
import { say } from './laws';
import { type Call, laws, SOUNDS, Tower, voice } from './play';
import { play, utter } from './sound';
import { CREWS, FLOORS, type Good, GOODS } from './story';
import { type App, calmed, el, face, speech, spoken } from './ui';
import V from './verses.json';

const T = V as Record<string, string>, PITCH = [105, 150, 125];
export const verse = (r: string) => `<blockquote><p>${T[r]}</p><cite>${r.replace('Psalms', 'Psalm')}</cite></blockquote>`;

export function babel(app: App) {
  const tower = new Tower(Math.floor(Math.random() * 1e6) + 1), page = el(`<main class="babel"><div class="scene"></div><div class="says"></div><div class="top"><span class="count" aria-live="polite"></span><button class="clock"></button></div><div class="goods" role="group" aria-label="Send up"></div></main>`);
  const scene = page.querySelector<HTMLElement>('.scene')!, says = page.querySelector<HTMLElement>('.says')!, goods = page.querySelector<HTMLElement>('.goods')!, count = page.querySelector<HTMLElement>('.count')!, clock = page.querySelector<HTMLButtonElement>('.clock')!;
  let w = 0, h = 0, anchor = 0, tw = 0, th = 0, size = 1, world: SVGGElement, hills: SVGGElement, ground: SVGGElement, crews: SVGGElement[] = [], running = false, last = 0, raf = 0, cam = { H: 0, z: 1 }, gone = false;
  const bubbles = new Map<Call, HTMLElement>(), held = [0, 0, 0];
  goods.innerHTML = GOODS.map((g, i) => { reseed(20 + i); return `<button data-g="${g}" aria-label="${g}"><svg viewBox="0 0 60 60" aria-hidden="true">${GOOD[g]()}</svg><span>${g}</span></button>`; }).join('');

  const height = () => (tower.floor + (tower.bricks.length - tower.floor * 5) / 5) * th;
  const place = () => {
    world.setAttribute('transform', `translate(${w / 2} ${anchor + cam.z * cam.H}) scale(${cam.z})`);
    hills.setAttribute('transform', `translate(0 ${cam.z * cam.H * 0.62})`); ground.setAttribute('transform', `translate(0 ${cam.z * cam.H})`);
    const half = (tw * (1 - tower.floor * 0.085)) / 2;
    crews.forEach((g, i) => g.setAttribute('transform', `translate(${(i - 1) * half * 0.66} ${-cam.H + 1}) scale(${size / cam.z})`));
  };
  const paint = () => {
    w = page.clientWidth; h = page.clientHeight; const tray = goods.offsetHeight, room = h - tray;
    anchor = room * (h > w ? 0.68 : 0.64); tw = Math.min(w * 0.94, room * 1.35, 620); th = Math.min(tw * 0.3, 130); size = Math.min(1.6, Math.max(0.72, room / 430));
    let o = shinar(w, h, anchor + 6) + '<g class="world">'; reseed(8);
    for (const [x, k, s] of [[-0.62, 2.7, 1], [0.7, 3.5, 1.3], [-0.72, 4.6, 1.5], [0.6, 5.6, 1.1], [-0.55, 6.6, 1.3]]) o += cloud(x * tw * 0.95, -k * th, s * (w < 600 ? 0.8 : 1.1));
    for (let i = 0; i < 7; i++) o += `<g class="tier" transform="translate(0 ${-i * th})"></g>`;
    for (let i = 0; i < 3; i++) o += '<g class="crew"></g>';
    scene.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</g></svg>`;
    world = scene.querySelector('.world')!; hills = scene.querySelector('.hills')!; ground = scene.querySelector('.ground')!; crews = [...scene.querySelectorAll<SVGGElement>('.crew')];
    for (let i = 0; i < 7; i++) course(i); crews.forEach((_, i) => pose(i, 'down')); cam = { H: height(), z: 1 / (1 - tower.floor * 0.085) }; place(); seat();
  };
  const course = (i: number) => { const made = [0, 1, 2, 3, 4].map((r) => tower.bricks[i * 5 + r]); scene.querySelectorAll('.tier')[i].innerHTML = made[0] === undefined ? '' : tier(i, tw, th + 0.6, made); };
  const pose = (i: number, arms: 'down' | 'up' | 'out') => { reseed(60 + i); crews[i].innerHTML = person(CREW[CREWS[i].id], i === 2 ? -1 : 1, arms); };
  const rise = () => { const from = { ...cam }, to = { H: height(), z: 1 / (1 - Math.min(6, tower.floor) * 0.085) }; if (calmed()) { cam = to; place(); return; } animate(0, 1, { duration: 0.7, ease: 'easeInOut', onUpdate: (t) => { cam = { H: from.H + (to.H - from.H) * t, z: from.z + (to.z - from.z) * t }; if (!gone) place(); } }); };

  /** Put each bubble over the one who speaks. */
  const seat = () => {
    const half = (tw * (1 - tower.floor * 0.085)) / 2 / (1 - tower.floor * 0.085), head = anchor - 104 * size;
    says.querySelectorAll<HTMLElement>('.say').forEach((b) => { const i = Number(b.dataset.crew), x = w / 2 + (i - 1) * half * 0.66, bw = b.offsetWidth, left = Math.max(8, Math.min(w - bw - 8, x - bw / 2 + (i - 1) * bw * 0.22)); b.style.left = `${left}px`; b.style.bottom = `${h - head + (i === 1 && w < 760 ? 74 * Math.min(1, h / 700) : 6)}px`; b.style.setProperty('--tail', `${Math.max(18, Math.min(bw - 26, x - left - 6))}px`); });
  };
  const call = (c: Call) => {
    const l = laws(c.crew, tower.floor), text = c.ask.replace('*', c.good).replace(/ ([!?.])/g, '$1');
    says.querySelectorAll(`.say[data-crew="${c.crew}"]`).forEach((x) => x.remove());
    const b = el(`<div class="say ${CREWS[c.crew].id}" data-crew="${c.crew}"><p aria-live="polite">${speech(text, l)}</p><i class="left"></i></div>`);
    says.append(b); bubbles.set(c, b); seat(); pose(c.crew, 'out'); play.tap(); utter(voice(text, l), PITCH[c.crew]);
    if (!calmed()) animate(b, { opacity: [0, 1], scale: [0.7, 1] }, { type: 'spring', stiffness: 420, damping: 24 });
  };
  /** After a call: say what they had wanted. */
  const answer = (c: Call, how: 'right' | 'wrong' | 'late') => {
    const b = bubbles.get(c); bubbles.delete(c); if (!b) return;
    const theirs = say(c.good, SOUNDS[c.good], laws(c.crew, tower.floor));
    b.classList.add(how); b.innerHTML = `<p>${how === 'right' ? '' : how === 'late' ? 'Too slow. ' : 'No! '}${theirs.same ? `<b>${c.good}</b>` : `<span class="odd">${theirs.t}</span> is <b>${c.good}</b>`}</p>`; seat();
    pose(c.crew, how === 'right' ? 'up' : 'down'); (how === 'right' ? play.lay : play.crack)(); held[c.crew] = performance.now() + (how === 'right' ? 900 : 1900);
    setTimeout(() => { b.remove(); if (!gone && ![...bubbles.keys()].some((x) => x.crew === c.crew)) pose(c.crew, 'down'); }, how === 'right' ? 900 : 1900);
    course(tower.floor); rise(); tally();
  };
  const tally = () => { count.textContent = tower.bricks.length ? `${tower.good} of ${tower.bricks.length} understood` : 'No bricks yet'; };
  const send = (g: Good) => {
    if (!running) return; const r = tower.send(g); if (!r) return;
    const from = goods.querySelector<HTMLElement>(`[data-g="${g}"]`)!, to = bubbles.get(r.call);
    if (to && !calmed()) { const a = from.getBoundingClientRect(), z = to.getBoundingClientRect(), f = el(`<div class="fly">${from.querySelector('svg')!.outerHTML}</div>`); page.append(f); f.style.left = `${a.left + a.width / 2 - 26}px`; f.style.top = `${a.top}px`; animate(f, { x: z.left + z.width / 2 - a.left - a.width / 2, y: z.bottom - a.top, rotate: r.right ? 8 : -40, opacity: [1, 1, 0] }, { duration: 0.38, ease: 'easeOut' }).then(() => f.remove()); }
    answer(r.call, r.right ? 'right' : 'wrong');
  };
  goods.onclick = (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-g]'); if (b) send(b.dataset.g as Good); };
  const keys = (e: KeyboardEvent) => { if (e.repeat || e.ctrlKey || e.metaKey) return; const i = '1234567890'.indexOf(e.key); if (i >= 0) send(GOODS[i]); };
  const label = () => { clock.textContent = app.save.calm ? 'No hurry' : 'Against time'; clock.setAttribute('aria-pressed', String(app.save.calm)); page.classList.toggle('calm', app.save.calm); };
  clock.onclick = () => { app.save.calm = !app.save.calm; app.keep(); label(); };

  /** Between the storeys. */
  const between = () => {
    running = false; const f = tower.floor, F = FLOORS[f];
    const news = f >= 2 && f <= 4 ? CREWS.map((c) => ({ c, l: c.laws[f].filter((x) => !c.laws[f - 1].includes(x)) })).filter((x) => x.l.length) : [];
    const card = el(`<div class="veil"><section class="sheet" role="dialog" aria-label="${F.head}"><h2>${F.head}</h2>${F.refs.map(verse).join('')}
      ${f === 0 ? '<p>Three crews call down for what they need. Send it up.</p>' : f === 1 ? '<p>Now two of them call at once. Any order will do.</p>' : ''}
      ${news.length ? `<p>${f === 2 ? 'Listen. They have begun to say things differently.' : 'And it goes further.'}</p><ul class="news">${news.map(({ c, l }) => `<li class="${c.id}"><span>${c.name}</span>${l.map((x) => `<span class="card" aria-label="${spoken(x)}">${face(x)}</span>`).join('')}</li>`).join('')}</ul>` : f >= 5 ? '<p>More has changed. Nobody can tell you what. Listen for the words underneath.</p>' : ''}
      <button class="big">${f ? 'Go on up' : 'Build'}</button></section></div>`);
    page.append(card); const go = card.querySelector<HTMLButtonElement>('button')!; go.focus({ preventScroll: true });
    go.onclick = () => { play.tap(); card.remove(); held.fill(performance.now() + 250); running = true; };
  };
  const end = () => {
    running = false; app.save.babel = Math.max(app.save.babel, tower.good); app.keep();
    const go = () => crews.forEach((g, i) => { reseed(60 + i); g.innerHTML = person(CREW[CREWS[i].id], i === 0 ? -1 : i === 2 ? 1 : 1, 'down'); if (!calmed()) animate(g, { opacity: [1, 0] }, { duration: 2.2, delay: 0.4 + i * 0.5 }); else g.style.opacity = '0'; });
    go(); setTimeout(() => {
      if (gone) return;
      const s = el(`<div class="veil"><section class="sheet" role="dialog" aria-label="They left off to build the city"><h2>They left off</h2>${verse('Genesis 11:8')}
        <p>You understood <b>${tower.good} of 35</b> calls. At first that was easy. By the seventh storey, <b>timber</b> was ${CREWS.map((_, i) => `<span class="odd">${say('timber', SOUNDS.timber, laws(i, 6)).t}</span>`).join(', ')}.</p>
        <p>The tower stands unfinished, however well you build. But the story of the tongues goes on, a long way off, in Jerusalem.</p>
        <nav><button class="big blue">Pentecost</button><button class="plain">Build again</button></nav></section></div>`);
      page.append(s); s.querySelector<HTMLElement>('.big')!.onclick = () => app.go('heard'); s.querySelector<HTMLElement>('.plain')!.onclick = () => app.go('babel');
    }, calmed() ? 300 : 2600);
  };
  /** One step of the building. */
  const step = (dt: number, now: number) => {
    if (!running) return;
    if (!app.save.calm) for (const c of tower.tick(dt)) answer(c, 'late');
    if (tower.floorDone && !says.querySelector('.say')) { tower.up(); if (tower.over) end(); else { rise(); between(); } return; }
    const before = new Set(tower.calls);
    if (held.every((t) => t < now) || (tower.calls.length && !tower.floorDone && held.filter((t) => t < now).length > 1)) tower.fill();
    for (const c of tower.calls) if (!before.has(c)) call(c);
    for (const [c, b] of bubbles) (b.lastElementChild as HTMLElement).style.transform = `scaleX(${c.left / c.full})`;
  };
  const frame = (t: number) => { raf = requestAnimationFrame(frame); const dt = Math.min(0.1, (t - last) / 1000); last = t; step(dt, performance.now()); };
  app.root.append(page); label(); paint(); tally(); between(); raf = requestAnimationFrame(frame);
  addEventListener('resize', paint); addEventListener('keydown', keys);
  app.onLeave(() => { gone = true; cancelAnimationFrame(raf); removeEventListener('resize', paint); removeEventListener('keydown', keys); });
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).lab = { tower, send, step: () => step(0.016, performance.now() + 5000), clear: () => says.querySelectorAll('.say.right,.say.wrong,.say.late').forEach((x) => x.remove()), jump: (f: number) => { while (tower.floor < f) { while (tower.bricks.length < (tower.floor + 1) * 5) tower.bricks.push(tower.bricks.length % 7 !== 3); tower.good = tower.bricks.filter(Boolean).length; tower.up(); } tower.served = 0; bubbles.clear(); says.innerHTML = ''; page.querySelector('.veil')?.remove(); tally(); paint(); between(); } };
}
