import createREGL from 'regl';
/** Colours as KEYS has them: nothing, gold, blue, sky, white, red, green, brown, black. */
export const RGB = [[0.7, 0.64, 0.6], [0.93, 0.66, 0.16], [0.11, 0.24, 0.6], [0.25, 0.63, 0.77], [0.96, 0.93, 0.86], [0.72, 0.12, 0.17], [0.23, 0.5, 0.24], [0.54, 0.31, 0.16], [0.16, 0.11, 0.2]]; export const css = (c: number) => `rgb(${RGB[c].map((v) => Math.round(v * 255)).join()})`;
const frag = `precision highp float; varying vec2 uv; uniform sampler2D cells; uniform vec2 grid, light; uniform float sub, px, loose; uniform vec3 pal[9];
vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i).x, h2(i + vec2(1, 0)).x, f.x), mix(h2(i + vec2(0, 1)).x, h2(i + 1.).x, f.x), f.y); }
void main() {
  vec2 p = uv * grid * sub, c = floor(p), f = fract(p), mg, mr; float d = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + .5 + (h2(c + g + 7.) - .5) * loose - f; float e = max(abs(r.x), abs(r.y)) * .55 + length(r) * .45; if (e < d) { d = e; mg = g; mr = r; } }
  float edge = 9.; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(i, j), r = g + .5 + (h2(c + g + 7.) - .5) * loose - f; if (dot(mr - r, mr - r) > .0001) edge = min(edge, dot(.5 * (mr + r), normalize(r - mr))); }
  vec2 id = c + mg, at = clamp(floor(id / sub), vec2(0), grid - 1.); vec4 t = texture2D(cells, (at + .5) / grid); int k = int(t.r * 255. + .5); float laid = t.g; vec2 h = h2(id + 3.1), n = (h2(id + 91.7) - .5);
  float grain = ns(p * 9.) * .5 + ns(p * 23.) * .5; vec3 bed = vec3(.36, .27, .27) * (.82 + .3 * grain), col = bed;
  if (k == 0) { vec2 q = abs(fract(p / sub) - .5); float l = smoothstep(.5 - 1.6 * px * sub, .5, max(q.x, q.y)); col = vec3(.72, .655, .62) * (.88 + .16 * ns(p * 3.) + .07 * grain); col = mix(col, vec3(.47, .37, .37), l * .75); }
  else { vec3 base = pal[0]; for (int i = 0; i < 9; i++) if (i == k) base = pal[i]; bool gold = k == 1;
    vec3 N = normalize(vec3(n * (gold ? .62 : .36) - mr * .16, 1.)); vec2 to = (light - uv) * vec2(grid.x / grid.y, 1.); vec3 L = normalize(vec3(to, .75)); float dif = max(dot(N, L), 0.), sp = pow(max(dot(N, normalize(L + vec3(0, 0, 1))), 0.), gold ? 46. : 90.);
    base *= .84 + .3 * h.x; base += (h.y - .5) * vec3(.05, .03, -.04); vec3 lit = gold ? base * (.42 + .62 * dif) + vec3(1., .86, .5) * sp * .85 : base * (.62 + .45 * dif) + vec3(1) * sp * .2; lit *= .95 + .09 * grain;
    float bev = smoothstep(.0, .12, edge); lit *= mix(.72 + .3 * step(0., dot(normalize(mr + .0001), vec2(-.6, .8))), 1., bev); float gap = mix(.5, .045, laid); col = mix(bed, lit, smoothstep(gap - px * 1.2, gap + px * 1.2, edge)); col += vec3(1., .9, .6) * (1. - laid) * .3 * step(gap, edge); }
  gl_FragColor = vec4(col, 1);
}`;
let gl: HTMLCanvasElement, regl: ReturnType<typeof createREGL>, draw: any, tex: any, last = ''; export let works = true;
function ready() { gl = document.createElement('canvas'); regl = createREGL({ canvas: gl, attributes: { antialias: false, preserveDrawingBuffer: true, alpha: false } }); tex = regl.texture({ width: 1, height: 1 }); draw = regl({ frag, vert: 'attribute vec2 a; varying vec2 uv; void main(){ uv = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0, 1); }', attributes: { a: [[0, 0], [2, 0], [0, 2]] }, count: 3, depth: { enable: false }, viewport: (_: any, p: any) => p.view, uniforms: { cells: (_: any, p: any) => p.cells, grid: (_: any, p: any) => p.grid, light: (_: any, p: any) => p.light, sub: (_: any, p: any) => p.sub, px: (_: any, p: any) => p.px, loose: (_: any, p: any) => p.loose, ...Object.fromEntries(RGB.map((c, i) => [`pal[${i}]`, c])) } }); }
/** Lay a field of tiles into part of a 2D canvas. `field` holds a colour for each cell, `age` how far it is laid (0 to 1). */
export function lay(to: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, cols: number, field: ArrayLike<number>, light: [number, number], sub = 1, age?: ArrayLike<number>, loose = 0.3) {
  const rows = field.length / cols; if (!gl && works) { try { ready(); } catch { works = false; } } if (!works) { for (let i = 0; i < field.length; i++) { to.fillStyle = css(field[i]); to.fillRect(x + ((i % cols) * w) / cols + 1, y + (Math.floor(i / cols) * h) / rows + 1, w / cols - 1, h / rows - 1); } return; }
  w = Math.round(w); h = Math.round(h); if (gl.width < w || gl.height < h) { gl.width = Math.max(gl.width, w); gl.height = Math.max(gl.height, h); } const d = new Uint8Array(field.length * 4); for (let i = 0; i < field.length; i++) { d[i * 4] = field[i]; d[i * 4 + 1] = age ? Math.round(age[i] * 255) : 255; d[i * 4 + 3] = 255; } const id = cols + ':' + d.join(); if (id !== last) { last = id; tex.destroy(); tex = regl.texture({ width: cols, height: rows, data: d, min: 'nearest', mag: 'nearest', wrap: 'clamp' }); } regl.poll();
  draw({ cells: tex, view: { x: 0, y: gl.height - h, width: w, height: h }, grid: [cols, rows], light, sub, px: (cols * sub) / w, loose }); to.drawImage(gl, 0, 0, w, h, Math.round(x), Math.round(y), w, h);
}
