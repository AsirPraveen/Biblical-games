import '@fontsource/vollkorn/latin-500.css';
import '@fontsource/vollkorn/latin-500-italic.css';
import '@fontsource/cabin/latin-500.css';
import '@fontsource/cabin/latin-700.css';
import './style.css';
import { type Job, type News, DAYS, DOORS, FAMILIES, HEART, NEHEMIAH, REST, SECTIONS, WALL, complete, guards, needsDoors, newGame, nextDay, output, progress, setJob, settle, total, trumpet, working } from './rules';
import { World } from './scene';
import { keep, load } from './store';
import { ABOUT, ENDING, OPENING, SCENES, type Scene, due, tell, verdict } from './story';
import * as audio from './sound';

const save = load();
let s = save.game ?? newGame(Date.now());
const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const PATHS: Record<string, string> = {
  stone: '<path d="M3 9.5 7 5h8l5 4.5v8L15 20H6l-3-3z"/><path d="M3 9.5h11l6 0M14 9.5V20"/>', timber: '<circle cx="7" cy="15" r="3.6"/><circle cx="17" cy="15" r="3.6"/><circle cx="12" cy="7.4" r="3.6"/>',
  heart: '<path d="M12 20S4 15 4 9.3A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.3C20 15 12 20 12 20z"/>', build: '<path d="m13 7 5 5M4 20l8.5-8.5M10.5 5.5 14 3l7 7-2.5 3.5z"/>', watch: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.500 7-4.500 7-9V6z"/>',
  rest: '<path d="M20 14.500A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10.500z"/>', pray: '<path d="M12 3v18M7 8h10"/>', play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3.500"/>', fast: '<path d="M4 6v12l8-6zM12 6v12l8-6z" fill="currentColor"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', home: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', horn: '<path d="M4 10v4c6 0 9 2 14 5V5C13 8 10 10 4 10zM18 9.500a3 3 0 0 1 0 5"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', gate: '<path d="M5 20V11a7 7 0 0 1 14 0v9M12 4v16M5 20h14"/>', spears: '<path d="M6 21 17 4M18 21 7 4M17 4l1 4M17 4l-3 2.500M7 4 6 8M7 4l3 2.500"/>', alert: '<path d="M12 5v9M12 18.500v.5" stroke-width="3"/>',
};
PATHS.pray = '<path d="M12 4c-1 3-4 6-4 10v6h8v-6c0-4-3-7-4-10zM12 8v12"/>';
const icon = (n: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;

$('#app').innerHTML = `
<header id="top" inert><div id="day"><b></b><span></span><i><u></u></i></div>
  <ul id="stores"><li data-k="stone"></li><li data-k="timber"></li><li data-k="heart"></li></ul>
  <button id="menu" class="round" aria-label="Menu">${icon('menu')}</button></header>
<div id="pins" inert></div>
<div id="side" inert><button id="whole" class="round" aria-label="See the whole city">${icon('home')}</button><button id="spears" class="round" aria-pressed="false" aria-label="Builders carry spears" hidden>${icon('spears')}</button></div>
<div id="news" role="status" aria-live="polite"></div>
<section id="tray" inert><div id="coach"></div><div id="jobs" role="group" aria-label="What should they do?"></div>
  <div id="row"><div id="who" role="group" aria-label="Families"></div><div id="time"><button id="play" aria-label="Start the day"></button><button id="fast" aria-pressed="false" aria-label="Double speed">${icon('fast')}</button></div></div></section>
<div id="tale"></div><dialog id="card"></dialog>`;
const world = new World($<HTMLCanvasElement>('#city'));

/* ---- time ---- */
type Mode = 'title' | 'tale' | 'game' | 'end';
let mode: Mode = 'title', playing = false, fast = false, dayPart = 0, picked = -1, act: 'build' | 'watch' = 'build', card = false;
const before: (Job | undefined)[] = [];
const LONG = 3.6;
const store = () => { save.game = s; keep(save); };
const learn = (k: string) => { if (!save.knows.includes(k)) { save.knows.push(k); store(); } };
const knows = (k: string) => save.knows.includes(k);

function endOfDay() {
  const news = nextDay(s, save.hard);
  const moved = settle(s, before);
  for (const n of news) report(n);
  if (moved.length && !news.some((n) => n.kind === 'section')) say(`${FAMILIES[moved[0].who]?.short ?? 'Nehemiah'} moved on to the ${SECTIONS[moved[0].at].name}`);
  store(); paint();
  if (s.finished) { playing = false; setTimeout(finish, world.calm ? 300 : 1800); return; }
  const scene = due(s);
  if (scene) { playing = false; setTimeout(() => show(scene), 350); }
}
function report(n: News) {
  if (n.kind === 'section') { say(`The ${SECTIONS[n.at].name} is finished`, 'check', n.at); audio.play('gate'); world.puff(n.at, 8); }
  if (n.kind === 'raid-seen') { audio.play('warn'); playing = false; const safe = guards(s, n.at).length > 0; say(safe ? `Riders are coming to the ${SECTIONS[n.at].name}. It is guarded.` : `Riders are coming to the ${SECTIONS[n.at].name}. Send someone to keep watch.`, 'alert', n.at, true); world.look(n.at); if (!safe) { act = 'watch'; } }
  if (n.kind === 'raid-turned') { audio.play('turned'); say('They saw the guard and turned back', 'watch', n.at); }
  if (n.kind === 'raid-wall') { audio.play('turned'); say('They found a finished wall and turned back', 'check', n.at); }
  if (n.kind === 'raid-harm') { audio.play('harm'); world.puff(n.at, 30); say(`They broke down part of the ${SECTIONS[n.at].name}`, 'alert', n.at, true); }
  const on = (k: string) => s.workers.some((w) => working(w) && w.job.kind === k);
  if (n.kind === 'no-stone' && !(on('clear') && knows('stone'))) { if (!knows('stone')) { playing = false; learn('stone'); } say('The builders have run out of stone. Send a family to clear stone.', 'stone'); }
  if (n.kind === 'no-timber' && !on('timber')) { if (!knows('timber')) { playing = false; learn('timber'); } say('A gate is waiting for its doors. Send a family to cut timber.', 'timber'); }
  if (n.kind === 'low-heart') say('People are losing heart. Nehemiah can pray.', 'heart');
}
let sayTimer = 0;
function say(text: string, ic = 'build', at?: number, big = false) {
  const el = $('#news'); el.innerHTML = `<${at === undefined ? 'div' : 'button'} class="note${big ? ' big' : ''}">${icon(ic)}<span>${esc(text)}</span></${at === undefined ? 'div' : 'button'}>`;
  if (at !== undefined) el.querySelector('button')!.onclick = () => world.look(at);
  clearTimeout(sayTimer); sayTimer = window.setTimeout(() => { el.innerHTML = ''; }, big ? 9000 : 5200);
}
function setPlay(on: boolean) {
  if (mode !== 'game' || card) return;
  // Riders at the gate: time does not run on until the player has had a chance to sound the trumpet.
  playing = on; if (on) { learn('play'); clearTimeout(sayTimer); } audio.wake(); paint();
}

/* ---- the tray ---- */
const jobText = (id: number) => { const w = s.workers[id]; if (w.away) return `Away, ${w.away} days`; if (w.asleep) return 'Asleep'; const j = w.job; return j.kind === 'build' ? SECTIONS[j.at].name : j.kind === 'watch' ? `Watch, ${SECTIONS[j.at].name}` : { clear: 'Clearing stone', timber: 'Cutting timber', rest: 'Resting', pray: 'Praying' }[j.kind]; };
const nameOf = (id: number) => (id === NEHEMIAH ? 'Nehemiah' : FAMILIES[id].name);
$('#who').innerHTML = [NEHEMIAH, ...FAMILIES.map((_, i) => i)].map((id) => `<button data-who="${id}" aria-pressed="false" style="--c:${id === NEHEMIAH ? '#fffaf0' : FAMILIES[id].colour}"><i></i><b>${id === NEHEMIAH ? 'Nehemiah' : FAMILIES[id].short}</b><span></span><u><u></u></u></button>`).join('');
$('#pins').innerHTML = SECTIONS.map((x, i) => `<button data-at="${i}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle class="arc" cx="20" cy="20" r="16" pathLength="100"/></svg><i></i><span>${x.name}</span><em></em></button>`).join('');
const pins = [...document.querySelectorAll<HTMLButtonElement>('#pins button')], chips = [...document.querySelectorAll<HTMLButtonElement>('#who button')];

function paint() {
  const flow = { stone: 0, timber: 0 };
  s.workers.forEach((w, id) => { if (!working(w)) return; if (w.job.kind === 'clear') flow.stone += output(s, id); if (w.job.kind === 'timber') flow.timber += output(s, id); if (w.job.kind === 'build') flow[needsDoors(s, w.job.at) ? 'timber' : 'stone'] -= output(s, id); });
  const part = Math.floor(total(s) * 100);
  $('#day b').textContent = `Day ${s.day}`; $('#day span').textContent = s.day > DAYS ? `${part}% built` : `of ${DAYS}, ${part}% built`; $('#day u').style.width = `${part}%`;
  const fl = (n: number) => (n ? `<small class="${n < 0 ? 'down' : ''}">${n > 0 ? '+' : '\u2212'}${Math.abs(n)}</small>` : '');
  $('[data-k=stone]').innerHTML = `${icon('stone')}<span class="sr">Stone</span><b>${s.stone}</b>${fl(flow.stone)}`; $('[data-k=stone]').className = s.stone < 6 ? 'low' : '';
  $('[data-k=timber]').innerHTML = `${icon('timber')}<span class="sr">Timber</span><b>${s.timber}</b>${fl(flow.timber)}`;
  $('[data-k=heart]').innerHTML = `${icon('heart')}<span class="sr">Heart, out of ${HEART}</span><b>${s.heart}</b>`; $('[data-k=heart]').className = s.heart <= 2 ? 'low' : '';
  for (const c of chips) { const id = +c.dataset.who!, w = s.workers[id]; c.setAttribute('aria-pressed', String(id === picked)); c.classList.toggle('off', w.asleep || w.away > 0); c.querySelector('span')!.textContent = jobText(id); const bar = c.querySelector<HTMLElement>('u u')!; bar.style.width = `${id === NEHEMIAH ? 100 : (w.strength / REST) * 100}%`; bar.className = w.strength <= 1 ? 'low' : ''; c.setAttribute('aria-label', `${nameOf(id)}: ${jobText(id)}${id === NEHEMIAH ? '' : `, strength ${w.strength} of ${REST}`}`); }
  pins.forEach((p, i) => { const done = complete(s, i), raid = s.raid?.at === i, hang = needsDoors(s, i), here = s.workers.flatMap((w, id) => ('at' in w.job && w.job.at === i && !w.away ? [id] : [])); p.className = [done ? 'done' : '', raid ? (guards(s, i).length ? 'held' : 'raid') : '', picked >= 0 && !done ? 'open' : '', here.length ? 'used' : ''].join(' '); p.querySelector<SVGElement>('.arc')!.style.strokeDashoffset = String(100 - progress(s, i) * 100); p.querySelector('i')!.innerHTML = raid ? icon(guards(s, i).length ? 'watch' : 'alert') : done ? icon('check') : hang ? icon('timber') : SECTIONS[i].gate ? icon('gate') : icon('stone'); p.querySelector('em')!.innerHTML = done ? '' : here.map((id) => `<s style="--c:${id === NEHEMIAH ? '#fffaf0' : FAMILIES[id].colour}"></s>`).join(''); p.setAttribute('aria-label', `${SECTIONS[i].name}, ${done ? 'finished' : `${Math.round(progress(s, i) * 100)}% built`}${raid ? ', riders are coming here' : ''}${here.length ? `, ${here.map((h) => nameOf(h)).join(', ')} here` : ''}`); });
  const jobs = $('#jobs'); jobs.hidden = picked < 0;
  if (picked >= 0) { const w = s.workers[picked], cur = w.job.kind, b = (k: string, l: string, on: boolean) => `<button data-job="${k}" aria-pressed="${on}">${icon(k === 'clear' ? 'stone' : k)}${l}</button>`; jobs.innerHTML = b('build', 'Build', act === 'build') + (s.told.includes('watch') ? b('watch', 'Watch', act === 'watch') : '') + '<hr>' + b('clear', 'Clear stone', cur === 'clear') + b('timber', 'Cut timber', cur === 'timber') + (picked === NEHEMIAH ? b('pray', 'Pray', cur === 'pray') : b('rest', 'Rest', cur === 'rest')); }
  $('#play').innerHTML = icon(playing ? 'pause' : 'play'); $('#play').setAttribute('aria-label', playing ? 'Pause' : 'Start the day'); $('#play').classList.toggle('go', !playing && mode === 'game');
  $('#fast').setAttribute('aria-pressed', String(fast));
  $('#spears').hidden = !s.told.includes('spears'); $('#spears').setAttribute('aria-pressed', String(s.spears));
  world.picked = picked;
  coach();
  trayHeight();
}
function coach() {
  let t = '';
  if (picked >= 0) t = act === 'watch' ? `Tap the place ${picked === NEHEMIAH ? 'Nehemiah' : 'they'} should guard` : `Tap a place to build, or choose a job`;
  else if (!knows('pick')) t = 'Tap a family to give them work';
  else if (!knows('play')) t = 'Everyone is at work. Press play to start the day.';
  else if (s.raid && !guards(s, s.raid.at).length && !complete(s, s.raid.at)) t = `The ${SECTIONS[s.raid.at].name} has no guard`;
  $('#coach').textContent = t;
}
function trayHeight() { const h = mode === 'game' ? $('#tray').offsetHeight : 0; if (Math.abs(h - inset) > 3) { inset = h; world.resize(h); } document.documentElement.style.setProperty('--tray', `${h}px`); }
let inset = 0;

function choose(id: number) { audio.wake(); audio.play('tap'); picked = picked === id ? -1 : id; if (!(s.raid && !guards(s, s.raid.at).length)) act = 'build'; if (picked >= 0) learn('pick'); paint(); }
function send(job: Job) {
  if (picked < 0) return; const id = picked, w = s.workers[id];
  if (w.away) { say(`${FAMILIES[id]?.short ?? 'Nehemiah'} will be back in ${w.away} days`); return; }
  if (job.kind !== 'rest' && w.strength === 0 && id !== NEHEMIAH) { w.job = job; say(`${FAMILIES[id].short} will go when they have slept`, 'rest'); }
  else { if (job.kind === 'watch') before[id] = w.job.kind === 'watch' ? before[id] : w.job; else before[id] = undefined; setJob(s, id, job); }
  audio.play('send'); picked = -1; act = 'build'; store(); paint();
}
function tapPlace(i: number) {
  audio.wake();
  if (picked < 0) { audio.play('tap'); placeCard(i); return; }
  if (complete(s, i)) { say(`The ${SECTIONS[i].name} is finished. Choose another place.`, 'check'); return; }
  send({ kind: act, at: i });
}
$('#who').onclick = (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-who]'); if (b) choose(+b.dataset.who!); };
$('#pins').onclick = (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-at]'); if (b) tapPlace(+b.dataset.at!); };
$('#jobs').onclick = (e) => { const k = (e.target as HTMLElement).closest<HTMLElement>('[data-job]')?.dataset.job; if (!k) return; if (k === 'build' || k === 'watch') { act = k; audio.play('tap'); paint(); $(`[data-job=${k}]`).focus(); } else send({ kind: k as 'clear' }); };
$('#play').onclick = () => setPlay(!playing);
$('#fast').onclick = () => { fast = !fast; audio.play('tap'); paint(); };
$('#whole').onclick = () => world.home();
$('#spears').onclick = () => { s.spears = !s.spears; audio.play('send'); say(s.spears ? 'Builders now guard where they work, and build more slowly' : 'Builders put down their spears', 'spears'); store(); paint(); };
$('#menu').onclick = () => menu();

/* A tap on the model itself, not a drag. */
let down: { x: number; y: number } | null = null;
const canvas = $<HTMLCanvasElement>('#city');
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; audio.wake(); });
canvas.addEventListener('pointerup', (e) => { if (mode !== 'game' || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) return; const h = world.hit(e.clientX, e.clientY); if (picked >= 0 && h.at === undefined && h.who === undefined) { picked = -1; paint(); } else if (picked >= 0 && h.at !== undefined) tapPlace(h.at); else if (h.who !== undefined) { choose(h.who); chips.find((c) => +c.dataset.who! === h.who)?.scrollIntoView({ inline: 'center', block: 'nearest' }); } else if (h.at !== undefined) tapPlace(h.at); });
addEventListener('keydown', (e) => {
  if (mode !== 'game' || card || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
  if (k === ' ' && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); setPlay(!playing); }
  else if (/^[0-8]$/.test(k)) choose(k === '0' ? NEHEMIAH : +k - 1); else if (k === 'Escape' && picked >= 0) { picked = -1; paint(); }
  else if (k === 'ArrowLeft') world.turn(-0.4); else if (k === 'ArrowRight') world.turn(0.4); else if (k === '+' || k === '=') world.turn(0, 0.8); else if (k === '-') world.turn(0, 1.25);
});

/* ---- cards ---- */
const dlg = $<HTMLDialogElement>('#card');
function open(html: string, shut = true) { card = true; playing = false; $('#news').innerHTML = ''; paint(); dlg.innerHTML = `<div class="in">${html}</div>${shut ? `<button class="round shut" aria-label="Close">${icon('x')}</button>` : ''}`; dlg.oncancel = (e) => { if (!shut) e.preventDefault(); }; dlg.querySelector<HTMLElement>('.shut')?.addEventListener('click', close); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; dlg.onclick = (e) => { if (e.target === dlg && shut) close(); }; }
function close() { dlg.close(); }
dlg.addEventListener('close', () => { card = false; if (mode === 'game') paint(); });
const verse = (v: { ref: string; text: string }) => `<blockquote>${esc(v.text)}<cite>${v.ref}</cite></blockquote>`;

function show(x: Scene) {
  audio.play('page');
  
  open(`<h2>${x.title}</h2>${x.verses.map(verse).join('')}${x.say ? `<p>${x.say}</p>` : ''}<div class="picks">${x.choices ? x.choices.map((c, i) => `<button data-c="${i}"><b>${c.label}</b><small>${c.note}</small></button>`).join('') : '<button class="main" data-c="-1">Back to the wall</button>'}</div>`, false);
  dlg.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) => { b.onclick = () => {
    const i = +b.dataset.c!; tell(s, x, i < 0 ? undefined : i); store(); audio.play('send');
    if (i < 0) { close(); return; }
    open(`<h2>${x.title}</h2><p class="lead">${x.choices![i].after}</p>${x.then ? `<p class="soft">Nehemiah writes:</p>${verse(x.then)}` : ''}<div class="picks"><button class="main">Back to the wall</button></div>`, false); dlg.querySelector<HTMLElement>('.main')!.onclick = close; dlg.querySelector<HTMLElement>('.main')!.focus();
  }; });
}
function placeCard(i: number) {
  const x = SECTIONS[i], done = complete(s, i), raid = s.raid?.at === i, hang = needsDoors(s, i), here = s.workers.flatMap((w, id) => ('at' in w.job && w.job.at === i ? [id] : [])), fam = FAMILIES.filter((f) => f.home === i);
  const chip = (id: number, l: string) => `<button data-go="${id}" style="--c:${id === NEHEMIAH ? '#fffaf0' : FAMILIES[id].colour}"><i></i><b>${id === NEHEMIAH ? 'Nehemiah' : FAMILIES[id].short}</b><small>${l}</small></button>`;
  const free = s.workers.map((_, id) => id).filter((id) => !here.includes(id) && !s.workers[id].away).sort((a, b) => Number(FAMILIES[b]?.home === i) - Number(FAMILIES[a]?.home === i) || s.workers[b].strength - s.workers[a].strength);
  const canBlow = raid && s.told.includes('spears') && !guards(s, i).length;
  open(`<h2>${x.name}</h2><div class="meter"><u style="width:${progress(s, i) * 100}%"></u></div><p class="soft">${done ? 'Finished.' : hang ? `The stone is laid. ${DOORS - s.doors[i]} more timber for the doors.` : `${WALL - s.wall[i]} more stone${x.gate ? ', then the doors' : ''}.`} ${here.length ? `${here.map((h) => nameOf(h)).join(', ')} ${here.length > 1 || here[0] !== NEHEMIAH ? 'are' : 'is'} here.` : ''}</p>
    ${raid ? `<p class="warn">Riders will be here ${s.raid!.day <= s.day ? 'today' : `in ${s.raid!.day - s.day} day${s.raid!.day - s.day > 1 ? 's' : ''}`}. ${guards(s, i).length ? 'It is guarded.' : 'Nobody is guarding it.'}</p>` : ''}
    ${canBlow ? `<div class="picks"><button class="main" id="blow">${icon('horn')}Sound the trumpet</button><small>The nearest three families run here. They lose strength, and 4 stone is spilled.</small></div>` : ''}
    ${done ? '' : `<h3>${raid ? 'Send someone to keep watch' : 'Send someone to build'}</h3><div class="send">${free.map((id) => chip(id, s.workers[id].asleep ? 'Asleep' : raid ? jobText(id) : `${output(s, id, { kind: 'build', at: i })} a day`)).join('')}</div>`}
    ${fam.length ? `<p class="soft small">${fam.map((f) => f.name).join(', and ')} built near here (${fam[0].ref}), so they work faster in this place.</p>` : ''}`);
  dlg.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((b) => { b.onclick = () => { picked = +b.dataset.go!; close(); send({ kind: raid ? 'watch' : 'build', at: i }); }; });
  const blow = dlg.querySelector<HTMLButtonElement>('#blow'); if (blow) blow.onclick = () => { const came = trumpet(s); audio.play('horn'); world.puff(i, 10); close(); say(`${came.map((c) => FAMILIES[c].short).join(', ')} ran to the trumpet, and the riders turned back`, 'horn'); store(); paint(); };
}
function menu() {
  open(`<h2>Fifty-Two Days</h2><div class="list"><label><span>Sound</span><input type="checkbox" id="snd" ${save.sound ? 'checked' : ''}></label><label><span>Harder<small>Riders come more often and hearts sink faster</small></span><input type="checkbox" id="hard" ${save.hard ? 'checked' : ''}></label>
  <button data-m="how">How to play</button><button data-m="about">About this game</button><button data-m="new">Start again</button></div>`);
  const snd = $<HTMLInputElement>('#snd'), hard = $<HTMLInputElement>('#hard'); snd.onchange = () => { save.sound = snd.checked; audio.mute(!snd.checked); if (snd.checked) audio.wake(); store(); }; hard.onchange = () => { save.hard = hard.checked; store(); };
  dlg.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) => { b.onclick = () => ({ how, about, new: again })[b.dataset.m as 'how'](); });
}
const back = '<div class="picks"><button class="main" id="ok">Done</button></div>';
function how() { open(`<h2>How to play</h2><ol><li><b>Give work.</b> Tap a family, then tap a place on the wall. They work faster at the place that is theirs in the book.</li><li><b>Keep stone coming.</b> The wall needs stone from the rubble, and gates also need timber for their doors. The small numbers show what you gain or use each day.</li><li><b>Let people sleep.</b> A family tires in six days and then sleeps. Resting earlier keeps them quicker.</li><li><b>Keep watch.</b> Riders can only harm a place that is unfinished and unguarded.</li><li><b>Keep heart.</b> When hearts are high, everyone builds faster. Nehemiah can pray, and finished places lift everyone.</li></ol><p class="soft">Drag to turn the city, pinch or scroll to come closer. On a keyboard: 0 to 8 choose people, space starts and stops the day, arrows turn.</p>${back}`); $('#ok').onclick = close; }
function about() { open(`<h2>About this game</h2>${ABOUT.map((p) => `<p>${p}</p>`).join('')}${back}`); $('#ok').onclick = close; }
function again() { open(`<h2>Start again?</h2><p>The wall goes back to rubble and the days start from one.</p><div class="picks"><button class="main" id="yes">Start again</button><button id="no">Keep building</button></div>`); $('#yes').onclick = () => { s = newGame(Date.now()); before.length = 0; world.snap(s); close(); start(); }; $('#no').onclick = close; }

/* ---- telling the story ---- */
function chrome(on: boolean) { for (const q of ['#top', '#pins', '#side', '#tray']) $(q).inert = !on; document.body.dataset.mode = mode; if (on) paint(); else { $('#coach').textContent = ''; inset = -9; trayHeight(); } }
function pages(list: { verse?: { ref: string; text: string }; say?: string; view: Parameters<World['view']>[0] }[], done: () => void, last = 'Begin') {
  let i = 0; const el = $('#tale');
  const go = () => { const p = list[i]; world.view(p.view); if (p.view === 'walk') { world.parade = true; clock0 = clock; } el.innerHTML = `<div class="page">${p.verse ? verse(p.verse) : `<p>${esc(p.say!)}</p>`}</div><nav><button id="skip">Skip</button><span>${list.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span><button id="next">${i === list.length - 1 ? last : 'Next'}</button></nav>`;
    $('#next').onclick = () => { audio.wake(); audio.play('page'); if (++i < list.length) go(); else end(); }; $('#skip').onclick = end; $('#next').focus({ preventScroll: true }); };
  const end = () => { el.innerHTML = ''; done(); };
  go();
}
let clock0 = 0;
function start() { mode = 'game'; world.parade = false; world.view('day'); picked = -1; playing = false; chrome(true); store(); const x = due(s); if (x) show(x); }
function begin() { mode = 'tale'; chrome(false); pages(OPENING, start); }
function finish() {
  mode = 'end'; $('#news').innerHTML = ''; chrome(false); audio.play('joy'); const first = !save.best || s.finished < save.best; if (first) save.best = s.finished; store();
  pages(ENDING, () => { $('#tale').innerHTML = `<div class="page"><h2>The wall is finished</h2><p>${verdict(s)}</p><p class="soft">Riders turned back: ${s.turned}. Times the wall was harmed: ${s.harm}.${save.best < s.finished ? ` Your quickest is ${save.best} days.` : ''}</p></div><nav class="two"><button id="look">Look around</button><button id="next">Build again</button></nav>`; $('#next').onclick = () => { s = newGame(Date.now()); world.snap(s); world.parade = false; start(); }; $('#look').onclick = () => { document.body.classList.toggle('bare'); const bare = document.body.classList.contains('bare'); $('#look').textContent = bare ? 'Back' : 'Look around'; }; }, 'Finish');
}
function title() {
  mode = 'title'; document.body.dataset.mode = mode; world.view('far'); chrome(false);
  const going = save.game && !s.finished && (s.day > 1 || knows('play'));
  $('#tale').innerHTML = `<div class="page title"><h1>Fifty-Two Days</h1><p>Rebuild the wall of Jerusalem with Nehemiah, one stone at a time.</p></div><nav class="two">${going ? `<button id="fresh">New wall</button><button id="next">Go on from day ${s.day}</button>` : '<button id="next">Begin</button>'}</nav>`;
  $('#next').onclick = () => { audio.wake(); audio.play('page'); $('#tale').innerHTML = ''; if (going) start(); else { s = newGame(Date.now()); world.snap(s); begin(); } };
  if (going) $('#fresh').onclick = () => { audio.wake(); again(); };
}

/* ---- the clock ---- */
let clock = 0, last = 0, beat = 0;
function tick(now: number) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.1, (now - last) / 1000 || 0.016); if (!playing && mode === 'game' && now - last < 28 && !world.controls.enabled === false && idle(now)) return; last = now; clock += dt;
  if (playing && !card) { dayPart += (dt / LONG) * (fast ? 2.2 : 1); if (dayPart >= 1) { dayPart = 0; endOfDay(); } }
  if ((beat += dt) > 0.9) { beat = 0; if (playing) audio.work(s.workers.filter((w) => working(w) && w.job.kind === 'build').length); }
  audio.music(mode === 'end' ? 'feast' : mode !== 'game' ? 'quiet' : s.raid ? 'watch' : 'work');
  world.frame(s, dt, world.parade ? clock - clock0 : clock, dayPart, playing ? (fast ? 2 : 1) : 0, !playing);
  if (mode === 'game') layPins();
}
let touched = 0; for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown']) addEventListener(e, () => { touched = performance.now(); }, { passive: true });
const idle = (now: number) => now - touched > 1500;
function layPins() { const all = SECTIONS.map((_, i) => world.screen(i)), mid = all.reduce((a, p) => a + p.far, 0) / all.length; all.forEach((p, i) => { pins[i].style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; pins[i].style.zIndex = String(Math.round(300 - (p.far - mid) * 4)); }); }

addEventListener('resize', () => { world.resize(); trayHeight(); if (mode === 'game') world.home(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (playing) { playing = false; paint(); } audio.mute(true); } else if (save.sound) audio.mute(false); });
audio.mute(!save.sound);
world.snap(s);
title();
requestAnimationFrame(tick);
if (import.meta.env.DEV) Object.assign(window, { game: { get s() { return s; }, set s(v) { s = v; world.snap(v); paint(); }, world, endOfDay, finish, show: (id: string) => show(SCENES.find((x) => x.id === id)!), get mode() { return mode; } } });
if ('serviceWorker' in navigator && import.meta.env.PROD) void navigator.serviceWorker.register('./sw.js');
