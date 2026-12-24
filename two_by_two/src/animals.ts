/** Every animal, cut from paper. One square of the ark is 100 units wide. */
import { type Kind, heightOf, widthOf } from './rules';

const INK = '#2a2230';
/** A piece of paper: the shape, and its shadow on the sheet below. */
const cut = (d: string, fill: string) =>
  `<path d="${d}" transform="translate(2 4)" fill="#1d1226" opacity=".2"/><path d="${d}" fill="${fill}"/>`;
const flat = (d: string, fill: string, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`;
const round = (x: number, y: number, rx: number, ry = rx) =>
  `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`;
const spin = (inner: string, deg: number, x: number, y: number) => `<g transform="rotate(${deg} ${x} ${y})">${inner}</g>`;
const eye = (x: number, y: number, r = 4.5) =>
  `<g class="eye" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.34}" fill="#fff"/></g>`;
const asleep = (x: number, y: number) =>
  `<path d="M${x - 7} ${y}q7 7 14 0" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
const line = (d: string, c: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const leg = (x: number, y: number, h: number, w: number, c: string, hoof = '') =>
  cut(`M${x} ${y}h${w}l-1 ${h}h${-w + 2}z`, c) + (hoof ? flat(`M${x + 0.6} ${y + h - 7}h${w - 1.2}l-.6 7h${-w + 2.4}z`, hoof) : '');

type Draw = (she: boolean) => string;

const DRAW: Record<Kind, Draw> = {
  mouse: (she) => {
    const c = she ? '#b9a7a0' : '#8f8791';
    return line('M22 80Q4 78 8 60Q11 48 20 52', '#d99a94', 4.5)
      + cut('M20 84Q16 50 48 48Q78 48 90 74Q92 82 84 84Z', c)
      + cut(round(52, 43, 15), c) + flat(round(52, 43, 9), '#e9b7ae')
      + cut(round(68, 46, 12), c) + flat(round(68, 46, 7), '#e9b7ae')
      + flat(round(89, 74, 4.5), '#d9736c') + eye(75, 66)
      + flat('M34 84q2 8 10 8h-14zM62 84q2 8 10 8h-14z', '#e9b7ae')
      + (she ? cut('M49 28l9 6 8-7 0 13-8-4-9 4z', '#c8553d') : '');
  },
  hare: (she) => {
    const c = she ? '#d9b48a' : '#b58a62', p = '#f1c9b4';
    return cut(round(18, 72, 10), '#fbf3e4')
      + spin(cut(round(56, 26, 7, 23), c) + flat(round(56, 27, 3.4, 16), p), -14, 56, 46)
      + spin(cut(round(68, 26, 7, 23), c) + flat(round(68, 27, 3.4, 16), p), 8, 68, 46)
      + cut('M18 90Q10 52 44 54Q70 54 72 90Z', c)
      + cut('M46 62Q46 42 66 42Q88 44 90 62Q88 74 68 74Q46 74 46 62Z', c)
      + flat('M62 74q-4 16 4 16h12q0-8-8-9z', '#fbf3e4')
      + flat('M22 92q0-14 16-14q14 0 14 14z', she ? '#c79f74' : '#9d7450')
      + flat(round(88, 60, 3.6), '#c8655c') + eye(74, 56);
  },
  dove: (she) => {
    const c = she ? '#fdf8ee' : '#e6e3ee';
    return cut('M6 58L34 56 32 72 10 74Z', she ? '#e8dcc6' : '#c9c4d8')
      + cut('M22 62Q30 84 56 82Q80 78 80 50Q92 44 80 34Q66 24 58 40Q54 54 22 62Z', c)
      + cut('M26 58Q44 40 62 56Q58 74 36 72Z', she ? '#efe3cd' : '#d3cfe0')
      + flat('M36 60q12-6 22-2M38 66q10-4 17-2', she ? '#d9c8a8' : '#b4aec8')
      + cut('M84 40l11 5-11 4z', '#dd8a3a') + eye(75, 40)
      + line('M50 82v9m-5 0h10M62 80v11m-5 0h10', '#c8553d', 3.4)
      + (she ? line('M90 46q6 4 2 12', '#6d8a4a', 2.6) + flat('M92 58q-8 0-9 8 8 2 9-8zM93 51q7-3 5-9-7 3-5 9z', '#7f9c4f') : '');
  },
  owl: (she) => {
    const c = she ? '#a8794f' : '#7d5a48', f = she ? '#f0dcb8' : '#e3cdb0';
    return cut('M20 48Q16 14 24 10L40 20H60L76 10Q84 14 80 48Q84 90 50 92Q16 90 20 48Z', c)
      + cut('M32 56Q50 48 68 56Q70 86 50 88Q30 86 32 56Z', f)
      + flat('M40 64l5 5 5-5 5 5 5-5M42 74l4 4 4-4 4 4 4-4', c, 0.55)
      + cut(round(37, 38, 15), f) + cut(round(63, 38, 15), f)
      + asleep(37, 39) + asleep(63, 39)
      + cut('M46 44h8l-4 10z', '#e2a53a')
      + cut('M20 50Q10 70 26 84Q30 66 26 50Z', she ? '#8d633f' : '#65473a')
      + cut('M80 50Q90 70 74 84Q70 66 74 50Z', she ? '#8d633f' : '#65473a')
      + line('M42 91v4M48 91v4M54 91v4M60 91v4', '#e2a53a', 4);
  },
  tortoise: (she) => {
    const s = she ? '#b7803f' : '#5e7d4a', d = she ? '#93622c' : '#476239', k = '#a9b56e';
    return cut('M10 78L2 86 16 84Z', k) + leg(22, 76, 16, 14, k) + leg(58, 76, 16, 14, k)
      + cut('M68 72Q74 48 86 48Q98 50 96 62Q94 70 84 72Q82 80 70 80Z', k)
      + cut('M10 80Q12 38 44 36Q76 38 78 80Z', s)
      + flat('M36 46h16l7 14-15 10-15-10z', d) + flat('M22 60l5 3-2 14H14q1-11 8-17zM66 60l-5 3 2 14h11q-1-11-8-17z', d)
      + flat('M9 76h70v6H9z', she ? '#d6a764' : '#87a267') + eye(88, 58);
  },
  sheep: (she) => {
    const w = she ? '#fbf3e4' : '#eadfca', f = '#4a3a44';
    const wool = 'M26 34Q34 14 54 20Q68 6 88 16Q108 6 122 20Q142 18 146 36Q158 48 146 60Q142 76 124 72Q108 84 92 74Q74 84 58 74Q36 80 30 64Q14 52 26 34Z';
    return leg(42, 64, 30, 11, f) + leg(62, 66, 28, 11, f) + leg(108, 66, 28, 11, f) + leg(126, 64, 30, 11, f)
      + cut('M26 40Q10 36 10 50Q14 60 28 56Z', w) + cut(wool, w)
      + line('M50 36q8-8 16 0M82 32q8-8 16 0M64 54q8-8 16 0M100 52q8-8 16 0', '#d8c8ab', 3.6)
      + cut('M146 34Q168 24 184 40Q194 54 186 64Q168 72 152 60Z', f)
      + (she
        ? cut('M150 36Q136 34 134 46Q144 52 154 46Z', f)
        : line('M154 32Q132 24 130 42Q132 58 148 56Q158 50 150 44', '#c79a5b', 9) + line('M136 34l4 5M131 46l6 0M139 56l3-5', '#9d7440', 2.6))
      + cut(round(156, 28, 12, 9), w) + flat(round(171, 44, 6), '#fff') + eye(172, 44)
      + flat(round(188, 56, 3), '#1f1722');
  },
  fox: (she) => {
    const c = she ? '#e08a4a' : '#cf5f35', w = '#fbf0dd', k = '#3b2a33';
    return cut('M56 56Q22 70 8 44Q4 26 18 20Q16 40 34 40Q50 40 62 48Z', c) + flat('M18 20Q4 26 8 44Q12 42 17 34Q15 28 18 20Z', w)
      + leg(56, 60, 32, 10, k) + leg(74, 62, 30, 10, k) + leg(116, 62, 30, 10, k) + leg(132, 60, 32, 10, k)
      + cut('M48 58Q50 36 76 38H128Q146 36 148 56Q144 74 122 72H68Q50 74 48 58Z', c)
      + flat('M118 72q4-16 26-18-2 20-26 18z', w)
      + cut('M128 24L132 4 146 18ZM150 18L164 4 166 26Z', c) + flat('M133 11l2 9 6-3zM161 11l-7 7 8 4z', k)
      + cut('M124 26Q134 14 150 16Q166 18 172 34L192 48Q176 62 154 60Q128 56 124 26Z', c)
      + flat('M134 44Q152 44 160 36Q172 46 192 48Q176 62 154 60Q140 57 134 44Z', w)
      + flat(round(190, 48, 5), k) + eye(156, 33);
  },
  lion: (she) => {
    const c = she ? '#dfb06a' : '#d99f4c', m = '#9c4f2c';
    const spikes = Array.from({ length: 13 }, (_, i) => {
      const a = (i / 13) * Math.PI * 2, b = a + Math.PI / 13, z = a + (Math.PI * 2) / 13;
      const at = (r: number, t: number) => `${(150 + Math.cos(t) * r).toFixed(1)} ${(42 + Math.sin(t) * r * 0.92).toFixed(1)}`;
      return `${i ? 'L' : 'M'}${at(33, a)}Q${at(47, b)} ${at(33, z)}`;
    }).join('') + 'Z';
    return line('M36 54Q10 60 12 34', c, 7) + cut('M12 38Q0 24 14 14Q26 26 12 38Z', m)
      + leg(40, 62, 32, 14, c) + leg(60, 64, 30, 14, c) + leg(106, 64, 30, 14, c) + leg(126, 62, 32, 14, c)
      + cut('M30 58Q32 34 58 36H120Q142 36 142 58Q140 76 118 74H54Q32 76 30 58Z', c)
      + (she ? '' : cut(spikes, m))
      + cut(round(133, 22, 9), c) + cut(round(165, 20, 9), c) + flat(round(133, 23, 4.5), '#b9763d') + flat(round(165, 21, 4.5), '#b9763d')
      + cut('M124 40Q126 16 150 16Q174 16 176 40Q178 66 152 68Q124 66 124 40Z', c)
      + cut('M142 50Q156 40 176 48Q178 64 160 66Q144 64 142 50Z', '#f6e0b5')
      + flat('M160 44h16l-7 9z', '#5b2f2a') + line('M168 52v5q-6 4-11 1', '#5b2f2a', 2.6)
      + eye(147, 38) + eye(166, 36);
  },
  donkey: (she) => {
    const c = she ? '#a59a97' : '#7e7680', k = '#463c48', w = '#efe6da';
    return line('M34 46Q18 54 20 72', c, 5) + cut('M20 68Q12 78 18 88Q28 82 26 70Z', k)
      + leg(42, 62, 32, 12, c, k) + leg(60, 64, 30, 12, c, k) + leg(104, 64, 30, 12, c, k) + leg(122, 62, 32, 12, c, k)
      + cut('M30 56Q32 34 58 38Q86 44 112 36L132 16 150 34Q144 62 134 70Q116 78 96 72H56Q32 76 30 56Z', c)
      + cut('M106 38Q116 26 130 8L138 14Q130 34 114 46Z', k)
      + spin(cut(round(134, 14, 6.5, 19), c) + flat(round(134, 15, 3, 13), '#e9b7ae'), -22, 134, 30)
      + spin(cut(round(150, 14, 6.5, 19), c) + flat(round(150, 15, 3, 13), '#e9b7ae'), 14, 150, 30)
      + cut('M130 34Q140 20 156 28L186 50Q194 62 182 70Q168 72 154 60Q132 56 130 34Z', c)
      + cut('M168 46Q184 44 190 58Q190 70 178 70Q166 68 164 56Z', w) + flat(round(182, 56, 2.6), k)
      + flat(round(153, 40, 8), w) + eye(154, 40)
      + flat('M54 40Q80 48 104 40L100 60Q78 68 58 60Z', '#c8553d') + line('M58 46Q80 53 101 46M59 54Q80 61 100 54', '#f0c878', 2.6);
  },
  peacock: (she) => {
    if (she) {
      const c = '#a98f6a';
      return cut('M8 60Q30 44 70 50L66 74Q34 78 8 60Z', '#8b734f') + line('M20 60q18-6 40-4M24 65q16-2 36 0', '#cbb58b', 3)
        + line('M96 78v14m-6 0h13M112 78v14m-6 0h13', '#8a6a3c', 3.6)
        + cut('M56 60Q62 38 94 42Q124 40 134 24Q142 10 156 14Q170 18 166 32Q158 74 112 82Q66 84 56 60Z', c)
        + flat('M136 30Q144 56 118 66Q146 60 156 34Z', '#5f8f7c') + flat('M74 56q18-10 36 0-18 18-36 0z', '#cbb58b')
        + cut('M166 24l16 6-16 5z', '#e2a53a') + line('M152 14l-4-9M156 13l0-10M160 14l5-9', '#5f8f7c', 2.8) + eye(156, 25);
    }
    const eyes = [[20, 46], [30, 22], [52, 8], [44, 38], [66, 26], [26, 68], [52, 60], [80, 12]].map(([x, y]) =>
      flat(round(x, y, 9, 10), '#e2a53a') + flat(round(x, y, 6, 7), '#2f8f8a') + flat(round(x, y + 1, 3.2), '#22315f')).join('');
    return cut('M104 60Q62 88 22 84Q0 62 8 34Q20 4 60 -2Q92 -2 108 20Z', '#3d7f55')
      + line('M100 56L20 46M100 54L30 22M102 50L52 8M104 48L80 12M100 60L26 68', '#76ab5c', 2.6) + eyes
      + line('M110 78v14m-6 0h13M126 78v14m-6 0h13', '#8a6a3c', 3.6)
      + cut('M84 60Q90 42 114 44Q134 40 140 24Q146 8 160 12Q174 16 170 32Q164 76 124 82Q90 82 84 60Z', '#2b5fa3')
      + flat('M92 60Q106 48 124 58Q112 76 92 60Z', '#5f94c9')
      + cut('M170 24l15 6-15 5z', '#e2a53a') + line('M156 12l-6-10M160 11l0-11M164 12l6-10', '#2b5fa3', 2.8)
      + flat(round(149, 2, 3) + round(160, 0, 3) + round(171, 2, 3), '#7fc0b4') + flat(round(160, 24, 7, 6), '#fff') + eye(161, 24);
  },
  crocodile: (she) => {
    const c = she ? '#7c9a57' : '#4d7a4f', d = she ? '#5f7b3f' : '#375d3e', b = '#e4dca6';
    let ridge = '';
    for (let x = 28; x < 176; x += 15) ridge += cut(`M${x} ${x < 60 ? 60 - (x - 28) * 0.42 : 45}l8-13 8 13z`, d);
    return leg(82, 68, 24, 15, d) + leg(158, 68, 24, 15, d) + ridge
      + cut('M4 74Q34 44 80 42H170Q190 40 200 50L196 74Q160 82 100 80Q50 84 4 74Z', c)
      + flat('M60 76Q100 66 190 68L196 74Q160 82 100 80Q76 82 60 76Z', b)
      + leg(98, 70, 23, 16, c) + leg(174, 70, 23, 16, c)
      + cut('M190 62L286 64Q296 68 290 76L200 80Z', c) + flat('M206 66l5 9 6-9 6 9 6-9 6 9 6-9 6 9 6-9 6 9 6-9 6 9 6-9z', '#fffaf0')
      + cut('M182 48Q186 30 204 32Q218 34 220 46L284 52Q298 56 294 66L196 68Q180 64 182 48Z', c)
      + flat(round(286, 57, 2.6), d) + flat(round(204, 42, 9), '#f4e7a0') + eye(206, 42, 5)
      + flat(round(112, 55, 5) + round(134, 53, 5) + round(156, 55, 5) + round(76, 58, 4), d, 0.6);
  },
  ostrich: (she) => {
    const b = she ? '#9a8878' : '#352c38', n = '#e3b39a', w = '#fbf3e4';
    return line('M42 152L38 190h12M58 152L60 190h12', '#d9977d', 6)
      + cut('M8 132Q0 116 14 108Q8 124 26 122Z', w) + cut('M6 144Q-2 134 8 124Q10 140 26 136Z', w)
      + line('M66 118Q84 92 62 62Q56 46 66 30', '#1d1226', 13).replace('stroke="#1d1226"', 'stroke="#1d1226" opacity=".2" transform="translate(2 4)"')
      + line('M66 118Q84 92 62 62Q56 46 66 30', n, 13)
      + cut('M14 134Q18 104 50 104Q84 104 86 128Q84 158 50 160Q18 158 14 134Z', b)
      + cut('M24 132Q44 116 68 130Q56 152 32 148Z', she ? '#b7a593' : '#4c4150') + cut('M20 146Q14 160 28 160Q38 156 38 148Z', w)
      + cut(round(67, 24, 15, 13), n) + cut('M78 20l18 6-18 6z', '#dd8a3a')
      + line('M60 12l-4-7M66 10l0-8M72 12l4-7', b, 2.8) + eye(71, 21, 5.4);
  },
  camel: (she) => {
    const c = she ? '#e0b878' : '#c98f4e', d = she ? '#c39550' : '#a36f36', k = '#6e4a2c';
    return line('M28 142Q14 150 16 168', c, 5) + cut('M16 164q-8 8-2 16 8-4 6-14z', k)
      + leg(34, 150, 44, 12, d, k) + leg(54, 152, 42, 12, c, k) + leg(112, 152, 42, 12, d, k) + leg(130, 150, 44, 12, c, k)
      + cut('M24 146Q26 124 46 122Q52 106 66 108Q78 104 90 122Q112 118 122 130Q140 128 142 96Q138 62 150 46L170 56Q164 84 168 108Q168 150 140 160Q110 168 70 160Q24 166 24 146Z', c)
      + cut('M46 124Q52 100 70 100Q90 100 94 124Q72 134 46 124Z', d)
      + cut(round(146, 32, 7, 8), c)
      + cut('M144 46Q142 28 160 26L186 34Q196 42 190 52Q178 60 164 58Q148 60 144 46Z', c)
      + line('M176 51q8 1 13-3', k, 2.6) + flat(round(187, 40, 2.4), k) + eye(162, 39)
      + flat('M40 126Q70 138 100 124L104 150Q72 160 38 148Z', she ? '#2f6f73' : '#b23f35')
      + line('M41 133Q70 144 101 131M40 142Q72 153 103 143', '#f0c878', 3)
      + flat('M44 150l2 9 4-8zM62 153l2 9 4-9zM80 152l3 9 3-9zM97 149l3 8 2-9z', '#f0c878');
  },
  bear: (she) => {
    const c = she ? '#a06d47' : '#6d4a3c', d = she ? '#87593a' : '#573a30', m = '#e2c29a';
    return cut(round(24, 122, 10), d)
      + cut('M14 170Q6 104 60 84Q116 66 158 92Q194 118 186 178Q184 192 160 192H34Q14 190 14 170Z', c)
      + flat('M26 180Q22 128 62 104Q28 134 40 188Q28 188 26 180Z', d, 0.6)
      + cut(round(112, 62, 13), c) + cut(round(166, 60, 13), c) + flat(round(112, 63, 6.5), m) + flat(round(166, 61, 6.5), m)
      + cut('M94 104Q94 58 140 58Q184 60 186 104Q184 142 140 144Q96 142 94 104Z', c)
      + cut('M118 116Q122 96 146 96Q172 98 174 116Q172 138 146 138Q120 138 118 116Z', m)
      + flat('M136 102h22q-2 12-11 13-9-1-11-13z', '#33222a') + line('M147 114v7q-6 7-13 3M147 121q6 7 13 3', '#33222a', 2.8)
      + asleep(122, 92) + asleep(166, 91)
      + cut('M78 164Q80 146 104 148Q132 150 130 170Q128 184 104 182Q80 182 78 164Z', d)
      + cut('M126 166Q130 148 152 150Q178 152 176 172Q174 186 150 184Q126 184 126 166Z', d)
      + flat(round(116, 168, 3) + round(122, 174, 3) + round(162, 170, 3) + round(168, 176, 3), m);
  },
  elephant: (she) => {
    const c = she ? '#a7a9b8' : '#7f879c', d = she ? '#8d90a3' : '#687086', p = '#dba9a4';
    return line('M22 92Q6 110 12 136', d, 6) + cut('M12 132q-8 8-2 16 9-5 6-15z', '#4a4c5e')
      + leg(34, 140, 54, 32, d) + leg(120, 140, 54, 32, d)
      + cut('M14 100Q14 34 84 26Q156 18 186 70Q192 120 172 146Q130 166 90 156Q46 166 26 148Q14 130 14 100Z', c)
      + leg(58, 142, 52, 34, c) + leg(142, 142, 52, 34, c)
      + flat('M60 194q5-8 10 0zM70 194q5-8 10 0zM80 194q5-8 10 0zM144 194q5-8 10 0zM154 194q5-8 10 0zM164 194q5-8 10 0z', '#f0e6da')
      + cut('M196 104Q232 96 246 124Q256 150 252 172Q258 180 270 172Q280 166 286 176Q282 196 258 196Q232 194 230 168Q230 146 208 148Z', c)
      + line('M236 128l12-4M236 142l16-3M233 156l18-1', d, 2.8)
      + cut('M154 92Q160 50 196 56Q232 66 230 112Q224 150 190 150Q154 142 154 92Z', c)
      + cut('M206 144Q228 160 238 146Q234 174 212 164Q200 158 206 144Z', '#fbf3e4')
      + cut('M176 78Q150 38 118 62Q100 92 122 126Q148 146 172 126Q184 104 176 78Z', d) + flat('M166 84Q148 58 128 72Q116 92 132 114Q150 126 164 114Q170 100 166 84Z', p)
      + eye(204, 98, 6) + (she ? cut(round(188, 50, 9) + round(202, 46, 9) + round(196, 58, 8), '#e2a53a') + flat(round(195, 51, 5), '#c8553d') : '');
  },
  giraffe: (she) => {
    const c = she ? '#f0cf8c' : '#e6b45e', s = she ? '#c48a4a' : '#a9602f', k = '#5b3a2c';
    return line('M22 206Q8 220 12 240', c, 5) + cut('M12 236q-8 9-1 18 9-6 6-17z', k)
      + leg(28, 236, 58, 13, s, k) + leg(50, 238, 56, 13, c, k) + leg(120, 238, 56, 13, s, k) + leg(142, 236, 58, 13, c, k)
      + cut('M140 56Q146 40 160 44L172 58Q162 120 168 200Q170 246 134 248H46Q16 246 18 218Q20 196 52 194Q100 192 126 176Q140 130 140 56Z', c)
      + flat('M145 74l12-4 2 14-13 5zM150 96l12 1-1 17-13-3zM143 118l12 3-1 16-14 0zM148 146l13-2 1 18-17 2zM128 176l16-6 3 20-17 6zM98 194l20-8 5 20-19 8zM70 200l18-2 6 18-22 5zM36 206l22-5 5 20-24 6zM150 196l15-4 2 20-16 4zM116 218l24-4 6 18-24 8zM78 228l24-3 3 17-26 2zM42 234l24-2 1 13-22 1z', s)
      + cut('M136 60Q132 100 128 150L138 152Q146 104 146 62Z', s)
      + line('M150 34L146 12M164 32L166 10', c, 6) + flat(round(146, 11, 6) + round(166, 9, 6), k)
      + cut('M142 40Q126 30 120 42Q128 54 146 50Z', c)
      + cut('M138 46Q138 26 158 26Q172 28 176 40L192 54Q198 66 186 72Q168 74 158 66Q140 66 138 46Z', c)
      + flat('M178 52Q194 50 195 62Q194 72 182 72Q170 72 170 62Z', '#fbe9c4') + flat(round(187, 58, 2.4), k) + line('M178 66q7 2 12-2', k, 2.4)
      + eye(160, 44, 6) + (she ? line('M154 36l-5-4M159 34l-2-6', k, 2.4) : '');
  },
};

const cache = new Map<string, string>();
/** The drawing, facing right for him and left for her. */
export function animal(kind: Kind, she: boolean): string {
  const key = kind + she;
  let svg = cache.get(key);
  if (!svg) {
    const w = widthOf(kind) * 100, h = heightOf(kind) * 100;
    const body = DRAW[kind](she);
    svg = `<svg class="animal" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${she ? `<g transform="translate(${w} 0) scale(-1 1)">${body}</g>` : body}</svg>`;
    cache.set(key, svg);
  }
  return svg;
}
