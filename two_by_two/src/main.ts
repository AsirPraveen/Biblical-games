import '@fontsource/grandstander/latin-700.css';
import '@fontsource/andika/latin-400.css';
import '@fontsource/andika/latin-700.css';
import './style.css';
import { animal } from './animals';
import LEVELS from './levels.json';
import { type Room, openRoom } from './play';
import { type Cell, type Kind, type Level, KINDS, SPECIES, rulesFor } from './rules';
import { scene, title } from './scenery';
import { music, play as sound, rain, wake } from './sound';
import type { Hint } from './solver';
import { keep, nextRoom, save, startOver, today } from './store';
import { ABOUT, ALBUM, type Card, ENDING, LESSONS, STORIES, TRAITS } from './text';
import type { Ask } from './thinker';

const rooms = LEVELS as Level[];
const app = document.querySelector<HTMLElement>('#app')!;
const go = (to: string) => { if (location.hash === to) route(); else location.hash = to; };

// ---- The thinker, off to one side ----
let worker: Worker | null = null, asked = 0;
const waiting = new Map<number, (answer: never) => void>();
type Question = Ask extends infer A ? (A extends Ask ? Omit<A, 'id'> : never) : never;
function think<T>(q: Question): Promise<T> {
  if (!worker) {
    worker = new Worker(new URL('./thinker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<{ id: number; answer: never }>) => { waiting.get(data.id)?.(data.answer); waiting.delete(data.id); };
  }
  return new Promise<T>((done) => { const id = ++asked; waiting.set(id, done as (a: never) => void); worker!.postMessage({ id, ...q }); });
}

// ---- Small helpers ----
const ICON = {
  back: 'M20 5L9 16l11 11', bulb: 'M11 23h10M13 28h6M16 4a9 9 0 0 0-5 16v3h10v-3a9 9 0 0 0-5-16z', empty: 'M7 13a10 10 0 1 1-1 7M7 5v8h8',
  gear: 'M4 9h13M25 9h3M4 23h3M15 23h13M21 5v8M11 19v8', close: 'M7 7l18 18M25 7L7 25',
};
const icon = (k: keyof typeof ICON) => `<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const html = (s: string) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild as HTMLElement; };
let leave: (() => void) | null = null;
function show(el: HTMLElement) {
  leave?.();
  leave = null;
  app.replaceChildren(el);
  scrollTo(0, 0);
  const h = el.querySelector<HTMLElement>('h1');
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
const on = (root: ParentNode, sel: string, fn: (el: HTMLElement) => void) =>
  root.querySelectorAll<HTMLElement>(sel).forEach((b) => b.addEventListener('click', () => { sound('tap'); fn(b); }));

// ---- Home ----
function home() {
  const next = nextRoom(rooms.length), begun = Object.keys(save.done).length > 0;
  const label = next < 0 ? 'Visit the ark' : begun ? `Go on to room ${next + 1}` : 'Open the ark';
  const daily = save.daily.includes(today());
  const el = html(`<main class="home">
    ${scene(save.ended ? 'bow' : 'gather', true)}
    <h1>${title()}</h1>
    <nav class="paper menu">
      <button class="main" data-go="${next < 0 ? '#/ark' : begun ? `#/room/${next + 1}` : '#/start'}">${label}</button>
      ${begun && next >= 0 ? '<button data-go="#/ark">All rooms</button>' : ''}
      <button data-go="#/today">Today\u2019s room${daily ? ' <small>done</small>' : ''}</button>
      <button data-go="#/animals">Animals <small>${save.met.length} of ${KINDS.length}</small></button>
      <button data-go="#/settings">Settings and about</button>
    </nav></main>`);
  on(el, '[data-go]', (b) => go(b.dataset.go!));
  show(el);
}

// ---- The ark, floor by floor ----
function ark() {
  const next = nextRoom(rooms.length);
  const floor = (f: number) => {
    const open = f === 0 || Array.from({ length: f * 10 }, (_, i) => i).every((i) => i in save.done);
    const cells = Array.from({ length: 10 }, (_, k) => {
      const i = f * 10 + k, done = i in save.done, can = done || i === next;
      const who = rooms[i].animals[k % rooms[i].animals.length];
      return `<button class="cabin ${done ? 'lit' : can ? 'now' : 'shut'}" ${can ? `data-go="#/room/${i + 1}"` : 'disabled'} aria-label="Room ${i + 1}${done ? `, finished${save.done[i] ? ' without a hint' : ''}` : can ? ', next' : ', not open yet'}">
        ${done ? `<span class="peek">${animal(who, k % 2 === 1)}</span>` : ''}<b>${i + 1}</b>${save.done[i] ? '<i class="leaf"></i>' : ''}</button>`;
    }).join('');
    return `<section class="floor ${open ? '' : 'later'}"><h2>${STORIES[f].name}</h2><div class="cabins">${cells}</div></section>`;
  };
  const el = html(`<main class="arkpage"><header class="bar"><button class="round" data-go="#/" aria-label="Home">${icon('back')}</button><h1>The ark</h1><span></span></header>
    <div class="hull"><div class="roof"></div>${[2, 1, 0].map(floor).join('')}<div class="keel"></div></div>
    <p class="note"><i class="leaf"></i> finished without a hint</p>
    ${save.ended ? '<p class="note"><button data-go="#/ending">Watch the ending again</button></p>' : next < 0 ? '<p class="note"><button class="main" data-go="#/ending">Shut the door</button></p>' : ''}</main>`);
  on(el, '[data-go]', (b) => go(b.dataset.go!));
  show(el);
  el.querySelector('.now')?.scrollIntoView({ block: 'center' });
}

// ---- Story pages ----
function story(cards: Card[], then: () => void, last = 'Go on') {
  let i = 0;
  const el = html(`<main class="story"><div class="view"></div><div class="paper words" aria-live="polite"></div>
    <div class="turn"><button class="skip">Skip</button><span class="dots">${cards.map(() => '<i></i>').join('')}</span><button class="main next">Next</button></div></main>`);
  const view = el.querySelector('.view')!, words = el.querySelector('.words')!, next = el.querySelector<HTMLButtonElement>('.next')!;
  const page = () => {
    const { look, verse, say } = cards[i];
    if (!view.querySelector(`.scene.${look}:last-child`)) {
      const old = view.lastElementChild;
      view.append(html(`<div class="sheet">${scene(look)}</div>`).firstElementChild!);
      if (old) setTimeout(() => old.remove(), 900);
    }
    rain(look === 'rain' || look === 'flood');
    words.innerHTML = verse ? `<blockquote>${verse.text}</blockquote><cite>${verse.ref}</cite>` : `<p>${say}</p>`;
    el.querySelectorAll('.dots i').forEach((d, n) => d.classList.toggle('on', n === i));
    next.textContent = i === cards.length - 1 ? last : 'Next';
  };
  const end = () => { rain(false); then(); };
  next.addEventListener('click', () => { sound('page'); if (++i < cards.length) page(); else end(); });
  el.querySelector('.skip')!.addEventListener('click', () => { sound('tap'); end(); });
  show(el);
  leave = () => rain(false);
  page();
  next.focus({ preventScroll: true });
}

// ---- A room ----
function room(level: Level, name: string, lesson: { title: string; text: string } | undefined, back: string, done: (clean: boolean, meet: Kind[]) => void) {
  const el = html(`<main class="play"><header class="bar"><button class="round" data-back aria-label="Back">${icon('back')}</button><h1>${name}</h1>
      <span><button class="round" data-hint aria-label="Hint">${icon('bulb')}</button><button class="round" data-empty aria-label="Empty the room">${icon('empty')}</button></span></header>
    ${lesson ? `<p class="lesson paper"><b>${lesson.title}.</b> ${lesson.text}</p>` : ''}
    <ul class="rules">${rulesFor(level).map((r) => `<li>${r}</li>`).join('')}</ul>
    <p class="say" role="status"></p></main>`);
  const say = el.querySelector('.say')!;
  const r: Room = openRoom({
    level,
    say: (t, calm = false) => { say.textContent = t; say.classList.toggle('calm', calm); },
    ask: (l, placing: [number, Cell][]) => think<Hint>({ what: 'hint', level: l, placing }),
    won: (clean) => {
      const meet = level.animals.filter((k) => !save.met.includes(k));
      save.met.push(...meet);
      done(clean, meet);
      keep();
    },
  });
  el.insertBefore(r.el, say);
  on(el, '[data-back]', () => go(back));
  on(el, '[data-hint]', () => void r.hint());
  on(el, '[data-empty]', () => r.empty());
  show(el);
  leave = r.leave;
  return el;
}
function result(el: HTMLElement, clean: boolean, meet: Kind[], head: string, button: string, to: () => void) {
  setTimeout(() => {
    if (!el.isConnected) return;
    const box = html(`<section class="result paper" role="dialog" aria-label="${head}"><h2>${head}</h2>
      <p>${clean ? '<i class="leaf"></i> No hints. An olive leaf for your ark.' : 'Every pair has a place to sleep.'}</p>
      ${meet.length ? `<div class="meet">${meet.map((k) => `<figure>${animal(k, false)}<figcaption>${SPECIES[k].name}</figcaption></figure>`).join('')}</div><p class="small">New in your animal book</p>` : ''}
      <button class="main">${button}</button></section>`);
    box.querySelector('button')!.addEventListener('click', () => { sound('page'); to(); });
    el.append(box);
    box.querySelector('button')!.focus({ preventScroll: true });
  }, 1300);
}
function storyRoom(i: number) {
  const f = Math.floor(i / 10), key = `floor${f}`;
  if (i % 10 === 0 && !save.seen.includes(key)) {
    story(STORIES[f].intro, () => { save.seen.push(key); keep(); storyRoom(i); }, 'Begin');
    return;
  }
  const el = room(rooms[i], `Room ${i + 1}`, i in save.done ? undefined : LESSONS[i], '#/ark', (clean, meet) => {
    save.done[i] = clean || !!save.done[i];
    const next = nextRoom(rooms.length), full = next < 0 && !save.ended;
    result(el, clean, meet, full ? 'The ark is full' : i % 10 === 9 ? `${STORIES[f].name} is full` : `Room ${i + 1} is full`,
      full ? 'Shut the door' : i + 1 < rooms.length ? 'Next room' : 'Back to the ark', () => go(full ? '#/ending' : i + 1 < rooms.length ? `#/room/${i + 2}` : '#/ark'));
  });
}
async function daily() {
  const now = new Date(), key = today(now);
  show(html('<main class="wait"><h1>Today\u2019s room</h1><p>Sweeping the floor\u2026</p></main>'));
  const level = await think<Level>({ what: 'daily', date: [now.getFullYear(), now.getMonth(), now.getDate()] });
  if (location.hash !== '#/today') return;
  const el = room(level, now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }), undefined, '#/', (clean, meet) => {
    if (!save.daily.includes(key)) save.daily = [...save.daily.slice(-400), key];
    result(el, clean, meet, 'Goodnight, everyone', 'Home', () => go('#/'));
  });
}

// ---- The animal book ----
function animals() {
  const el = html(`<main class="book"><header class="bar"><button class="round" data-go="#/" aria-label="Home">${icon('back')}</button><h1>Animals</h1><span></span></header>
    <div class="cards">${KINDS.map((k) => (save.met.includes(k)
      ? `<button class="paper card" data-kind="${k}"><span class="pair">${animal(k, false)}${animal(k, true)}</span><b>${SPECIES[k].name}</b></button>`
      : `<div class="card unknown"><span class="pair">${animal(k, false)}</span><b>Not met yet</b></div>`)).join('')}</div>
    <dialog class="paper"></dialog></main>`);
  const box = el.querySelector('dialog')!;
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  on(el, '[data-go]', (b) => go(b.dataset.go!));
  on(el, '[data-kind]', (b) => {
    const k = b.dataset.kind as Kind, { fact, verse, note } = ALBUM[k];
    box.innerHTML = `<button class="round shut" aria-label="Close">${icon('close')}</button><span class="pair">${animal(k, false)}${animal(k, true)}</span><h2>${SPECIES[k].name}</h2>
      <ul class="traits">${SPECIES[k].traits.map((t) => `<li><b>${TRAITS[t].name}.</b> ${TRAITS[t].about}</li>`).join('')}</ul>
      <p>${fact}</p>${note ? `<p class="small">${note}</p>` : ''}${verse ? `<blockquote>${verse.text}</blockquote><cite>${verse.ref}</cite>` : ''}`;
    box.querySelector('.shut')!.addEventListener('click', () => box.close());
    box.showModal();
  });
  show(el);
}

// ---- Settings and about ----
function settings() {
  const el = html(`<main class="settings"><header class="bar"><button class="round" data-go="#/" aria-label="Home">${icon('back')}</button><h1>Settings</h1><span></span></header>
    <section class="paper"><label>Sounds<input type="checkbox" role="switch" name="sound" ${save.sound ? 'checked' : ''}></label><label>Music<input type="checkbox" role="switch" name="music" ${save.music ? 'checked' : ''}></label></section>
    <section class="paper"><h2>About</h2>${ABOUT.map((p) => `<p>${p}</p>`).join('')}</section>
    <section class="paper"><h2>Start over</h2><p>Empties every room and the animal book on this device.</p><button class="reset">Start over</button></section>
    <dialog class="paper"><h2>Empty the whole ark?</h2><p>Your finished rooms, leaves and animals will be cleared. This can\u2019t be undone.</p><div class="row"><button class="no main">Keep my ark</button><button class="yes">Start over</button></div></dialog></main>`);
  const box = el.querySelector('dialog')!;
  el.querySelectorAll('input').forEach((i) => i.addEventListener('change', () => { save[i.name as 'sound' | 'music'] = i.checked; keep(); if (i.name === 'music') music(); else sound('tap'); }));
  on(el, '[data-go]', (b) => go(b.dataset.go!));
  on(el, '.reset', () => box.showModal());
  on(el, '.no', () => box.close());
  on(el, '.yes', () => { box.close(); startOver(); go('#/'); });
  show(el);
}

function ending() {
  if (nextRoom(rooms.length) >= 0) { go('#/ark'); return; }
  story(ENDING, () => { save.ended = true; keep(); go('#/'); }, 'The end');
}
function route() {
  const [, page = '', arg] = location.hash.split('/');
  const n = Number(arg) - 1, next = nextRoom(rooms.length);
  if (page === 'ark') ark();
  else if (page === 'start') storyRoom(Math.max(0, next));
  else if (page === 'room' && rooms[n] && (n in save.done || n === next)) storyRoom(n);
  else if (page === 'room') go('#/ark');
  else if (page === 'today') void daily();
  else if (page === 'animals') animals();
  else if (page === 'settings') settings();
  else if (page === 'ending') ending();
  else home();
}
addEventListener('hashchange', route);
wake();
route();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(() => {});
