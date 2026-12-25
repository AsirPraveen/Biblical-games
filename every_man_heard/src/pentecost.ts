/* Act two. Three sister tongues say one verse. Find what changed for them all, and what is one people's own. */
import { animate } from 'motion';
import { flame, LOOKS, person, reseed, street } from './art';
import { verse } from './babel';
import { drift, LAW, NAMES } from './laws';
import { bare, judge, lawsOn, need, SOUNDS, tray, voice } from './play';
import { play, utter } from './sound';
import { FAMILIES, type Family } from './story';
import { type App, calmed, el, face, ICON, speech, spoken } from './ui';

const back = (page: HTMLElement, dawn: number, app: App) => {
  const draw = () => {
    const w = innerWidth, h = innerHeight, g = h < 480 ? 74 : h * (h > w ? 0.17 : 0.27) + 26; let o = street(w, h, g, dawn); reseed(30); const n = 5, k = h < 480 ? 0.5 : 0.36 + Math.min(w, 1000) / 4200; /* the flames move, so they get a small picture of their own */ let fires = '';
    for (let i = 0; i < n; i++) { const x = w / 2 + (i - (n - 1) / 2) * Math.min(64, w * 0.11); o += `<g transform="translate(${x.toFixed(1)} ${g - 1}) scale(${k})">${person({ robe: ['#e8dcc0', '#b6654a', '#7f9a94', '#caa05a', '#8f6b7d'][i], trim: '#5b4636', skin: ['#c98a5e', '#b87446'][i % 2], hat: 'none', hair: '#2f1d14', beard: '#3b2418', pat: (['stripe', 'hem', 'zig', 'dot', 'stripe'] as const)[i] }, i > 2 ? -1 : 1, i === 2 ? 'up' : 'down')}</g>`; fires += `<g transform="translate(${x.toFixed(1)} ${g - 1 - 94 * k}) scale(${k})">${flame(1.15)}</g>`; }
    page.querySelector('.scene')!.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg><svg class="fires" style="left:${w / 2 - 170}px;top:${g - 170 * k}px;width:340px;height:${90 * k}px" viewBox="${w / 2 - 170} ${g - 170 * k} 340 ${90 * k}" aria-hidden="true">${fires}</svg>`; page.style.setProperty('--roof', `${g}px`);
  };
  draw(); addEventListener('resize', draw); app.onLeave(() => removeEventListener('resize', draw));
};
const face2 = (n: string, i: number, arms: 'down' | 'up' = 'down') => { reseed(n.length * 7 + i); return `<svg viewBox="-34 -112 68 118" aria-hidden="true">${person(LOOKS[n], i === 2 ? -1 : 1, arms)}</svg>`; };

export function pentecost(app: App, id?: string) {
  const f = FAMILIES.find((x) => x.id === id); if (f) { puzzle(app, f); return; }
  const done = app.save.done, page = el(`<main class="heard list"><div class="scene"></div><div class="inner"><h1>How hear we every man?</h1>${verse('Acts 2:3')}
    <ul class="families">${FAMILIES.map((x) => `<li><button data-f="${x.id}" class="${done.includes(x.id) ? 'done' : ''}"><span class="trio">${x.people.map((p, k) => face2(p.name, k, done.includes(x.id) ? 'up' : 'down')).join('')}</span><b>${x.name}</b><small>${x.people.map((p) => p.name).join(', ')}</small><em>${done.includes(x.id) ? 'Heard' : `${need(x)} changes to find`}</em></button></li>`).join('')}</ul>
    ${done.length === FAMILIES.length ? '<button class="big end">The wonderful works of God</button>' : ''}</div></main>`);
  back(page, 0.2 + done.length * 0.16, app); page.querySelectorAll<HTMLElement>('[data-f]').forEach((b) => { b.onclick = () => { play.tap(); app.go(`heard/${b.dataset.f}`); }; }); page.querySelector<HTMLElement>('.end')?.addEventListener('click', () => app.go('ending')); app.root.append(page);
}

function puzzle(app: App, f: Family) {
  const undone = new Set<string>(), cards = tray(f), first = FAMILIES.indexOf(f) === 0 && !app.save.done.length;
  const page = el(`<main class="heard puzzle"><div class="scene"></div><div class="stand">
    <section class="three">${f.people.map((p, i) => `<article data-on="${i}" tabindex="0" role="button" aria-label="${p.name}"><div class="words"><p></p><small></small></div><div class="who">${face2(p.name, i)}<h2>${p.name}</h2><div class="chips"></div></div><button class="round hear" aria-label="Hear ${p.name}">${ICON.on}</button></article>`).join('')}</section>
    <div class="root" data-on="all" tabindex="0" role="button" aria-label="All three"><svg viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M100 0Q104 34 300 38M300 0V38M500 0Q496 34 300 38" fill="none"/></svg><b>All three, before they parted</b><div class="chips"></div></div>
    <p class="tell" aria-live="polite"></p><div class="tray">${cards.map((c) => `<button class="card" data-c="${c}" aria-label="${spoken(c)}">${face(c)}</button>`).join('')}</div></div></main>`);
  const arts = [...page.querySelectorAll<HTMLElement>('article')], root = page.querySelector<HTMLElement>('.root')!, tell = page.querySelector<HTMLElement>('.tell')!, trayEl = page.querySelector<HTMLElement>('.tray')!;
  let held: string | null = null, misses = 0, won = false;
  const left = () => need(f) - undone.size;
  const say = (t: string, how = '') => { tell.className = `tell ${how}`; tell.innerHTML = t; };
  const lines = (pop: boolean) => arts.forEach((a, i) => { const p = a.querySelector('p')!, old = [...p.querySelectorAll('.w')].map((x) => x.textContent); p.innerHTML = speech(f.text, lawsOn(f, i, undone)); if (pop) [...p.querySelectorAll<HTMLElement>('.w')].forEach((x, k) => { if (x.textContent !== old[k]) { x.classList.add('new'); if (!calmed()) animate(x, { scale: [1.35, 1] }, { type: 'spring', stiffness: 300, damping: 14, delay: k * 0.03 }); } }); });
  const hold = (c: string | null) => { held = c; page.classList.toggle('holding', !!c); trayEl.querySelectorAll<HTMLElement>('.card').forEach((b) => { b.classList.toggle('held', b.dataset.c === c); b.setAttribute('aria-pressed', String(b.dataset.c === c)); }); if (c) say(`${LAW[c].ex} <b>Who does it here?</b>`); };
  const put = (where: string) => {
    if (!held || won) { if (!won && !held) say('Pick a change below first, then who made it.'); return; }
    const on = where === 'all' ? 'all' as const : Number(where), law = held, v = judge(f, law, on, undone), who = on === 'all' ? '' : f.people[on].name, box = on === 'all' ? root : arts[on];
    if (v === 'right') {
      undone.add(`${on}:${law}`); misses = 0; box.querySelector('.chips')!.append(el(`<span class="card found">${face(law)}</span>`)); if (![...f.all.map((l) => `all:${l}`), ...f.people.flatMap((p, i) => p.own.map((l) => `${i}:${l}`))].some((k) => k.endsWith(`:${law}`) && !undone.has(k))) trayEl.querySelector(`[data-c="${law}"]`)?.remove(); lines(true); play.open(undone.size); hold(null);
      if (left()) say(`Yes. ${on === 'all' ? 'All three carried that with them.' : `That is ${who === 'Arabians' || who.endsWith('s') ? 'their' : `${who}’s`} own.`} ${left()} to find.`, 'good'); else win();
      return;
    }
    play.no(); misses++; if (!calmed()) animate(box, { x: [0, -7, 7, -4, 0] }, { duration: 0.3 });
    say(v === 'done' ? 'You have found that one already.' : v === 'shared' ? 'They do, but so do the other two. It is older than that.' : v === 'notall' ? 'Not all three. Look for the one who still says it the old way.' : on === 'all' ? 'Not all three do that. Perhaps nobody does.' : 'Nothing in their words shows that.', 'bad');
    if (misses >= 3) { const h = el<HTMLButtonElement>('<button class="hint">Show me one</button>'); h.onclick = hint; tell.append(' ', h); }
  };
  /** Point at the words one unfound change has touched. */
  const hint = () => {
    const opts: [string, number | 'all'][] = [...f.all.map((l) => [l, 'all'] as [string, 'all']), ...f.people.flatMap((p, i) => p.own.map((l) => [l, i] as [string, number]))]; const o = opts.find(([l, on]) => !undone.has(`${on}:${l}`)); if (!o) return; const [law, on] = o; misses = 0;
    arts.forEach((a, i) => { if (on !== 'all' && on !== i) return; const now = lawsOn(f, i, undone), without = now.filter((x) => x !== law); f.text.split(' ').forEach((w, k) => { const s = SOUNDS[bare(w)]; if (!NAMES.has(bare(w)) && drift(s, now).join() !== drift(s, without).join()) a.querySelectorAll('.w')[k].classList.add('look'); }); });
    say(on === 'all' ? 'Look at these words, in all three.' : `Look at these words of ${f.people[on].name}.`);
  };
  const win = () => {
    won = true; if (!app.save.done.includes(f.id)) app.save.done.push(f.id); app.keep(); page.classList.add('won'); play.all();
    arts.forEach((a, i) => { a.querySelector('.who svg')!.outerHTML = face2(f.people[i].name, i, 'up'); const own = [...f.all, ...f.people[i].own]; a.querySelector('small')!.innerHTML = speech(f.text, own); });
    const next = FAMILIES.find((x) => !app.save.done.includes(x.id)); say(`<span>${f.verse.replace('Psalms', 'Psalm')}. Each still says it in their own tongue, and now you hear it.</span>`, 'good');
    const b = el<HTMLButtonElement>(`<button class="big">${next ? next.name : 'The wonderful works of God'}</button>`); b.onclick = () => app.go(next ? `heard/${next.id}` : 'ending'); trayEl.replaceChildren(b);
  };
  /* Tap a card and then a place, or drag it there. */
  let ghost: HTMLElement | null = null, sx = 0, sy = 0, from: HTMLElement | null = null;
  const at = (e: PointerEvent) => document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>('[data-on]')).find(Boolean) ?? null;
  trayEl.onpointerdown = (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('.card'); if (!b || won) return; from = b; sx = e.clientX; sy = e.clientY; if (e.pointerType !== 'touch') e.preventDefault(); };
  const move = (e: PointerEvent) => { if (!from) return; if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) > 9) { hold(from.dataset.c!); ghost = from.cloneNode(true) as HTMLElement; ghost.classList.add('ghost'); ghost.style.width = `${from.offsetWidth}px`; page.append(ghost); } if (ghost) { ghost.style.transform = `translate(${e.clientX - from.offsetWidth / 2}px, ${e.clientY - from.offsetHeight / 2}px) rotate(-3deg)`; const o = at(e); page.querySelectorAll('.over').forEach((x) => x.classList.toggle('over', x === o)); o?.classList.add('over'); } };
  const up = (e: PointerEvent) => { if (!from) return; const b = from; from = null; if (ghost) { ghost.remove(); ghost = null; page.querySelectorAll('.over').forEach((x) => x.classList.remove('over')); const o = e.type === 'pointerup' ? at(e) : null; if (o) put(o.dataset.on!); dragged = true; setTimeout(() => { dragged = false; }, 0); } else void b; };
  let dragged = false;
  trayEl.onclick = (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('.card'); if (!b || dragged || won) return; play.tap(); hold(held === b.dataset.c ? null : b.dataset.c!); };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); app.onLeave(() => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
  page.querySelectorAll<HTMLElement>('[data-on]').forEach((b) => { b.onclick = (e) => { if (dragged) return; const h = (e.target as HTMLElement).closest('.hear'); if (h) { const i = Number(b.dataset.on); utter(voice(f.text, won ? [...f.all, ...f.people[i].own] : lawsOn(f, i, undone)), [112, 165, 135][i]); return; } put(b.dataset.on!); }; b.onkeydown = (e) => { if (e.target === b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); put(b.dataset.on!); } }; });
  back(page, 0.2 + app.save.done.length * 0.16, app); lines(false); app.root.append(page);
  say(first ? 'Three peoples say one verse. What changed in their speech? Pick a change, then who made it: one of them, or all three.' : `${need(f)} changes to find. What do all three do? What does only one?`);
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).lab = { solve: (keep = 0) => { const todo: [string, string][] = [...f.all.map((l) => [l, 'all'] as [string, string]), ...f.people.flatMap((p, i) => p.own.map((l) => [l, String(i)] as [string, string]))]; for (const [l, on] of todo.slice(0, todo.length - keep)) { if (held !== l) trayEl.querySelector<HTMLElement>(`[data-c="${l}"]`)!.click(); page.querySelector<HTMLElement>(`[data-on="${on}"]`)!.click(); } return left(); }, hint };
}

export function ending(app: App) {
  app.save.ended = true; app.keep(); const names = FAMILIES.flatMap((f) => f.people.map((p) => p.name));
  const page = el(`<main class="heard close"><div class="scene"></div><div class="inner"><h1>The wonderful works of God</h1>${verse('Acts 2:11')}<div class="crowd">${names.map((n, i) => face2(n, i % 3, i % 4 === 1 ? 'up' : 'down')).join('')}</div><p>The tongues were not made one again. They stayed many, and every man understood.</p>${verse('Revelation 7:9')}<nav><button class="big" data-to="scatter">Scatter your own words</button><button class="plain" data-to="">Home</button></nav></div></main>`);
  back(page, 1, app); page.querySelectorAll<HTMLElement>('[data-to]').forEach((b) => { b.onclick = () => app.go(b.dataset.to!); }); app.root.append(page);
  if (!calmed()) page.querySelectorAll('.crowd svg').forEach((s, i) => animate(s, { opacity: [0, 1], y: [24, 0] }, { delay: 0.3 + i * 0.09, type: 'spring', stiffness: 160, damping: 16 }));
}
