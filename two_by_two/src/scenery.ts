/** Paper landscapes for the story, and the cut letters of the title. */
import { animal } from './animals';
import { type Kind, heightOf, widthOf } from './rules';
import type { Look } from './text';

const sheet = (d: string, fill: string, more = '') =>
  `<g ${more}><path d="${d}" transform="translate(0 -5)" fill="#1d1226" opacity=".16"/><path d="${d}" fill="${fill}"/></g>`;

/** A torn hill edge: bumps between points, down to the bottom of the page. */
const hill = (pts: [number, number][], base = 1300) => {
  let d = `M-700 ${base}V${pts[0][1]}H${pts[0][0]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i - 1], [X, Y] = pts[i];
    d += `C${x + (X - x) * 0.5} ${y} ${x + (X - x) * 0.5} ${Y} ${X} ${Y}`;
  }
  return `${d}H1700V${base}Z`;
};
const waves = (y: number, size: number) => {
  let d = `M-120 1300V${y}`;
  for (let x = -120; x < 1120; x += size) d += `q${size * 0.3} ${-size * 0.34} ${size * 0.62} ${-size * 0.08}q${size * 0.16} ${size * 0.16} ${size * 0.38} ${size * 0.08}`;
  return `${d}V1300Z`;
};

export function ark(open = false): string {
  const plank = '#b0713f', dark = '#8c5530', light = '#cd9259';
  const windows = Array.from({ length: 5 }, (_, i) => `<path d="M${104 + i * 62} 92v-20a11 11 0 0 1 22 0v20z" fill="#3b2433"/><path d="M${107 + i * 62} 92v-19a8 8 0 0 1 16 0v19z" fill="#f3c25e"/>`).join('');
  return `<g class="ark">${sheet('M84 104L96 48H432L446 104Z', '#dba765')}${sheet('M70 54L128 14H402L460 54Z', '#a8472f')}`
    + `<path d="M128 14H402l14 10H113zM96 36H434l12 9H83z" fill="#c8603f"/>${windows}`
    + sheet('M8 96Q40 112 90 112H440Q492 112 522 92Q518 176 470 214Q300 236 62 214Q14 180 8 96Z', plank)
    + `<path d="M12 128Q60 142 120 142H420Q480 142 517 124M18 158Q70 172 130 172H410Q470 172 506 156M36 190Q90 202 150 203H390Q450 202 486 190" fill="none" stroke="${dark}" stroke-width="4"/>`
    + `<path d="M9 101Q42 118 92 118H440Q490 118 521 98l1-6Q492 112 440 112H90Q40 112 8 96z" fill="${light}"/>`
    + (open ? `<path d="M232 206V148a24 24 0 0 1 48 0v58z" fill="#3b2433"/><path d="M240 206v-56a16 16 0 0 1 32 0v56z" fill="#f3c25e"/>${sheet('M238 206h36l74 74h-92z', light)}` : `<path d="M232 206V148a24 24 0 0 1 48 0v58z" fill="${dark}"/><path d="M238 206v-56a18 18 0 0 1 36 0v56z" fill="${light}"/><path d="M256 134v72M238 170h36" stroke="${dark}" stroke-width="3"/>`)
    + '</g>';
}
const cloud = (x: number, y: number, s: number, c: string, cls: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${sheet('M10 60Q-14 36 18 26Q26 -4 62 8Q92 -14 116 14Q152 6 152 36Q172 58 140 62Z', c, `class="cloud ${cls}"`)}</g>`;

/** Stand an animal with its feet at `y`. */
const stand = (kind: Kind, she: boolean, x: number, y: number, w: number) => {
  const h = Math.round((w * heightOf(kind)) / widthOf(kind));
  return animal(kind, she).replace('class="animal"', `x="${x}" y="${y - h}" width="${w}" height="${h}"`);
};

const SKY: Record<Look, [string, string]> = {
  build: ['#f6dca4', '#f0b98a'], gather: ['#cfe0d2', '#f1dcae'], door: ['#8f98ac', '#c9b7a4'], rain: ['#46506e', '#6f7a93'],
  flood: ['#343c5c', '#5a6a8a'], wind: ['#7fa3ae', '#d6d5bd'], rest: ['#a9c9c6', '#f3d9a8'], dove: ['#e8a878', '#f6dca4'], bow: ['#a7cfd6', '#f8e9c4'],
};

/** Marchers up the ramp, sized by hand so the elephant looks like one. */
function parade(): string {
  const row: [Kind, boolean, number, number, number][] = [
    ['giraffe', false, 20, 470, 84], ['giraffe', false, 104, 474, 82], ['elephant', false, 194, 478, 124], ['camel', false, 326, 480, 74],
    ['sheep', false, 408, 478, 56], ['hare', false, 470, 480, 28],
  ];
  return row.map(([k, she, x, y, w], i) => `<g class="walk" style="animation-delay:${-i * 0.4}s">${stand(k, she, x, y, w)}</g>`).join('');
}
/** Tall screens see the middle, with more sky above and room for words below. The wide home page keeps its left side clear. */
export function scene(look: Look, home = false): string {
  const upright = innerHeight > innerWidth * 1.1, tall = upright || home;
  const [a, b] = SKY[look], wet = look === 'rain' || look === 'flood' || look === 'wind';
  const sun = look === 'build' || look === 'gather' ? `<circle cx="${tall ? 690 : 780}" cy="${tall ? 60 : 130}" r="62" fill="#1d1226" opacity=".12"/><circle cx="${tall ? 690 : 780}" cy="${tall ? 56 : 126}" r="60" fill="#f3b545"/>`
    : look === 'dove' ? `<circle cx="240" cy="330" r="92" fill="#f7cf73"/>` : look === 'bow' || look === 'rest' ? `<circle cx="840" cy="110" r="54" fill="#f8d77c"/>` : '';
  const bow = look !== 'bow' ? '' : `<g class="bow">${['#b8433a', '#dd8336', '#efc04f', '#6d9a57', '#3f86a0', '#6a5a94'].map((c, i) => `<path pathLength="1" d="M${70 + i * 22} 640A${430 - i * 22} ${600 - i * 22} 0 0 1 ${930 - i * 22} 640" fill="none" stroke="${c}" stroke-width="23" style="animation-delay:${i * 0.16}s"/>`).join('')}</g>`;
  const grey = look === 'rain' || look === 'flood' ? ['#5d6784', '#4d5775'] : look === 'door' ? ['#a3a3b1', '#8d90a4'] : ['#fdf6e6', '#fbeed4'];
  const clouds = cloud(90, 60, 1.25, grey[0], 'one') + cloud(560, 40, 1.05, grey[1], 'two') + (look === 'rain' || look === 'flood' || look === 'door' ? cloud(300, 20, 1.6, grey[0], 'two') + cloud(760, 80, 1.3, grey[1], 'one') : '');
  let land: string;
  if (wet) {
    const c = look === 'wind' ? ['#7fa9ac', '#5b8f98', '#3d7480'] : ['#4a6485', '#38506f', '#283b57'];
    const y = look === 'rain' ? 60 : 0;
    land = sheet(waves(430 + y, 130), c[0], 'class="sea one"') + `<g class="float"><g transform="translate(265 ${222 + y}) scale(.92)">${ark()}</g></g>`
      + sheet(waves(486 + y, 160), c[1], 'class="sea two"') + sheet(waves(560 + y / 2, 190), c[2], 'class="sea three"');
  } else if (look === 'rest' || look === 'dove') {
    land = sheet(hill([[-20, 470], [180, 360], [330, 300], [470, 410], [640, 330], [820, 400], [1020, 350]]), '#8c7f94')
      + `<g transform="translate(250 212) rotate(-3 260 150) scale(.86)">${ark()}</g>`
      + sheet(hill([[-20, 430], [200, 410], [420, 402], [640, 408], [820, 470], [1020, 440]]), '#6f6a86') + sheet(waves(530, 170), '#5b8f98', 'class="sea two"') + sheet(waves(590, 200), '#3d7480', 'class="sea three"')
      + (look === 'dove' ? `<g class="fly">${stand('dove', false, 560, 260, 110)}<path d="M664 196q22 4 30-12-24-4-30 12zM668 200q12 14 28 8-10-16-28-8z" fill="#6d8a4a"/></g>` : '');
  } else {
    const green = look === 'bow' ? ['#a9bf7f', '#86a562', '#5f8650'] : look === 'door' ? ['#9a9a86', '#80836f', '#62685a'] : ['#d9b77b', '#c1945a', '#9c7446'];
    land = sheet(hill([[-20, 380], [160, 320], [380, 390], [600, 330], [820, 380], [1020, 310]]), green[0])
      + `<g transform="translate(${look === 'build' || tall ? 240 : 420} 206) scale(${look === 'build' || tall ? 0.95 : 1})">${ark(look === 'gather')}</g>`
      + sheet(hill([[-20, 470], [240, 480], [500, 440], [760, 455], [1020, 420]]), green[1])
      + (look === 'gather' && !tall ? parade() : '') + (look === 'bow' ? ([['lion', 100, 548, 104], ['sheep', 262, 540, 84], ['hare', 372, 548, 44], ['elephant', 560, 556, 180], ['peacock', 800, 540, 110]] as [Kind, number, number, number][]).map(([k, x, y, w]) => stand(k, false, x, y, w)).join('') : '')
      + sheet(hill([[-20, 560], [260, 540], [560, 575], [800, 545], [1020, 560]]), green[2]) + (look === 'gather' && tall ? `<g transform="translate(232 118) scale(1)">${parade()}</g>` : '');
  }
  const drops = look === 'rain' || look === 'flood' || look === 'door' ? `<g class="rain ${look}"${tall ? ' transform="translate(0 -420) scale(1 1.9)"' : ''}>${Array.from({ length: look === 'door' ? 14 : 60 }, (_, i) => `<path d="M${(i * 173) % 1040} ${(i * 97) % 640 - 60}l-7 30" stroke="#c9d6e6" stroke-width="4" stroke-linecap="round" style="animation-delay:${-((i * 37) % 100) / 100}s"/>`).join('')}</g>` : '';
  return `<svg class="scene ${look}" viewBox="${upright ? '210 -230 570 1234' : home ? '-330 -60 1130 706' : '0 0 1000 640'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky-${look}" gradientUnits="userSpaceOnUse" x1="0" y1="${tall ? -260 : 0}" x2="0" y2="520"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-700" y="-800" width="2400" height="2100" fill="url(#sky-${look})"/>${sun}${bow}${clouds}${land}${drops}</svg>`;
}

/** The title, each letter snipped out by hand. */
const LETTERS: Record<string, string> = {
  T: 'M4 6L78 0 80 24 54 27 57 98 30 100 28 28 5 30Z',
  W: 'M0 4L26 0 34 60 48 22 66 21 78 58 88 2 114 5 94 98 68 100 57 64 43 99 18 97Z',
  O: 'M48 0Q96 2 94 52Q92 100 46 100Q0 98 2 48Q4 2 48 0ZM47 28Q28 30 29 52Q30 73 48 72Q67 71 66 49Q65 28 47 28Z',
  B: 'M4 2L48 0Q78 2 76 26Q75 40 64 46Q82 52 80 72Q78 98 46 100L6 98ZM30 22L31 38 46 37Q52 30 46 23ZM31 58L32 77 48 76Q56 67 48 58Z',
  Y: 'M0 3L28 0 42 34 58 1 86 4 56 58 57 98 30 100 29 59Z',
};
export function title(): string {
  const words = ['TWO', 'BY', 'TWO'], colour = ['#c8553d', '#2f6f73', '#e2a53a', '#6d8a4a', '#a8472f', '#3f86a0', '#c8553d', '#2f6f73'];
  const wide: Record<string, number> = { T: 84, W: 116, O: 98, B: 84, Y: 88 };
  let i = 0, out = '';
  words.forEach((word, row) => {
    const total = [...word].reduce((n, l) => n + wide[l], 0);
    let x = (320 - total) / 2;
    for (const l of word) {
      out += `<g transform="translate(${x} ${row * 108 + 6}) rotate(${[-3, 2, -2, 3, -3, 3, -2, 2][i]} 45 50)"><g class="letter" style="animation-delay:${i * 0.08}s"><path d="${LETTERS[l]}" transform="translate(3 6)" fill="#1d1226" opacity=".22" fill-rule="evenodd"/><path d="${LETTERS[l]}" fill="${colour[i]}" fill-rule="evenodd"/></g></g>`;
      x += wide[l];
      i++;
    }
  });
  return `<svg class="logo" viewBox="0 0 320 330" role="img" aria-label="Two by Two">${out}</svg>`;
}
