import { CREW, LOOKS, person, reseed, shinar, tier } from './art';
import { babel } from './babel';
import { LAWS } from './laws';
import { ending, pentecost } from './pentecost';
import { load, store } from './save';
import { scatter } from './scatter';
import { audio, hush, play, wake } from './sound';
import { CREWS } from './story';
import { type App, el, face, ICON } from './ui';

export function start(root: HTMLElement) {
  const save = load(); audio.on = save.sound;
  let leave: (() => void)[] = [];
  const app: App = {
    root, save, keep: () => store(save), onLeave: (f) => leave.push(f),
    go: (to) => { if (location.hash.slice(1) === to) show(); else location.hash = to; },
  };
  const show = () => {
    leave.forEach((f) => f()); leave = []; root.innerHTML = ''; scrollTo(0, 0);
    const [page, arg] = location.hash.slice(1).split('/');
    root.dataset.page = page || 'home';
    const pages: Record<string, (a: App) => void> = { babel, scatter, laws: book, about, ending, heard: (a) => pentecost(a, arg) };
    (pages[page] ?? home)(app);
    const s = el<HTMLButtonElement>(`<button class="round sound" aria-label="Sound" aria-pressed="${save.sound}">${save.sound ? ICON.on : ICON.off}</button>`);
    s.onclick = () => { save.sound = audio.on = !save.sound; app.keep(); if (save.sound) { wake(); play.tap(); } else hush(); s.innerHTML = save.sound ? ICON.on : ICON.off; s.setAttribute('aria-pressed', String(save.sound)); };
    root.append(s);
    if (page) { const b = el<HTMLButtonElement>(`<button class="round back" aria-label="Back">${ICON.back}</button>`); b.onclick = () => app.go(page === 'heard' && arg ? 'heard' : ''); root.append(b); }
  };
  addEventListener('hashchange', show); addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else wake(); });
  show();
}

function home(app: App) {
  const s = app.save, n = s.done.length;
  const page = el(`<main class="home"><div class="scene"></div>
    <div class="front"><h1><span>Every</span> <span>Man</span> <span>Heard</span></h1>
    <p class="lead">At Babel your own words drift away from you, by the real laws that turned one tongue into many. At Pentecost you learn to hear again.</p>
    <nav><button class="big" data-to="babel"><b>Babel</b><small>${s.babel < 0 ? 'Build, while you understand them' : `Best: ${s.babel} of 35 understood`}</small></button>
    <button class="big blue" data-to="heard"><b>Pentecost</b><small>${n ? `${n * 3} of 15 peoples heard` : 'Fifteen peoples, five puzzles'}</small></button></nav>
    <nav class="small"><button data-to="scatter">Scatter your own words</button><button data-to="laws">The laws</button><button data-to="about">About</button></nav></div></main>`);
  const draw = () => {
    const w = innerWidth, h = innerHeight, tall = h > w, g = h * (tall ? 0.5 : 0.93), x = tall ? w * 0.5 : w * 0.71, tw = tall ? w * 0.6 : Math.min(w * 0.36, h * 0.66), th = (g * (tall ? 0.66 : 0.72)) / 5;
    let o = shinar(w, h, g); const R = [true, true, true, true, true];
    for (let i = 0; i < 5; i++) o += `<g transform="translate(${x} ${g - i * th})">${tier(i, tw, th + 0.5, i < 4 ? R : R.slice(0, 2))}</g>`;
    reseed(4); const k = tall ? 0.62 : h / 720;
    CREWS.forEach((c, i) => { o += `<g transform="translate(${x + (i - 1) * tw * 0.2} ${g - 4.4 * th + 1}) scale(${k * 0.72})">${person(CREW[c.id], i === 2 ? -1 : 1, i === 1 ? 'up' : 'out')}</g>`; });
    page.querySelector('.scene')!.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`;
  };
  draw(); addEventListener('resize', draw); app.onLeave(() => removeEventListener('resize', draw));
  page.querySelectorAll<HTMLElement>('[data-to]').forEach((b) => { b.onclick = () => { play.tap(); app.go(b.dataset.to!); }; });
  app.root.append(page);
}

function book(app: App) {
  app.root.append(el(`<main class="paper"><h1>The laws</h1><p class="lead">Nobody decides to change a language. A sound shifts in the mouths of a whole people, and it shifts in every word that has it. These are real ones.</p>
    <ul class="book">${LAWS.map((l) => `<li><div class="card">${face(l.id)}</div><p>${l.ex}</p></li>`).join('')}</ul></main>`));
}

function about(app: App) {
  reseed(6);
  app.root.append(el(`<main class="paper"><h1>What is true here</h1>
    <div class="row">${['Parthians', 'Judaea', 'Egypt', 'Cretes', 'Rome'].map((n, i) => `<svg viewBox="-32 -112 64 118" aria-hidden="true">${person(LOOKS[n], i > 2 ? -1 : 1, i === 2 ? 'up' : 'down')}</svg>`).join('')}</div>
    <h2>The Scripture</h2><p>Genesis 11:1–9 and Acts 2 are given in the King James text, word for word. The five verses the peoples speak are quoted from it too. In every tongue here the names of God are left whole.</p>
    <h2>The laws</h2><p>Each sound law is one that linguists know from real languages, with a real example. Here they are worked on English, because English is what you speak, on the sounds of each word and not its letters.</p>
    <h2>What is play</h2><p>The peoples of Acts 2 did not speak like this. Their laws were picked to make good puzzles. Some do touch their real speech: Aramaic in Judaea said v for b after a vowel, Egypt hardly had b, d and g, and Rome was losing its h.</p>
    <p>Genesis says God confounded the language of Babel at once. Sound laws take centuries. The game borrows them so that you can feel understanding slip away, not to explain the miracle. In the same way Acts says each man heard in his own tongue; learning to hear them, as you do here, is the nearest a game can come.</p>
    <h2>Sounds of the words</h2><p>From the CMU Pronouncing Dictionary, © Carnegie Mellon University, used under its BSD licence. The voices are made by a small speaking machine in the game.</p>
    <h2>Yours</h2><p>No accounts and no adverts. Your progress stays on this device, and the game works without the internet.</p></main>`));
}
