import * as twgl from 'twgl.js';
import { EARTH, GATE, H, SAND, STONE, W, WATER } from './water';
const VS = `#version 300 es
in vec2 position; out vec2 uv; void main() { uv = position * vec2(.5, -.5) + .5; gl_Position = vec4(position, 0, 1); }`;
// The four channels of the picture: earth, stone, water, sand. Everything is drawn as ink on paper; only water and lamplight have colour.
const FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D cells; uniform vec2 size; uniform float time, scale; uniform vec4 lamps[3];
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float line(float v, float every, float thick) { float d = abs(fract(v / every) - .5) * every, w = fwidth(v) * .75; return 1. - smoothstep(thick * .5 - w, thick * .5 + w, d); }
vec4 at(vec2 p) { return texture(cells, p / size); }
vec4 soft(vec2 p) { return at(p) * .4 + (at(p + vec2(.8, 0)) + at(p - vec2(.8, 0)) + at(p + vec2(0, .8)) + at(p - vec2(0, .8))) * .15; }
void main() {
  vec2 p = uv * size; vec2 wob = vec2(ns(p * .45), ns(p * .45 + 40.)) - .5; vec4 m = soft(p + wob * 1.1), w4 = at(p); float solid = m.r + m.g, ink = 0.; vec3 paper = vec3(.965, .935, .87) * (.965 + .05 * ns(p * .16)) + (h(floor(p * scale)) - .5) * .02;
  vec2 e = vec2(1.6, 0); float up = soft(p + wob - e.yx * 1.5).r + soft(p + wob - e.yx * 1.5).g, dn = soft(p + wob + e.yx * 1.5).r + soft(p + wob + e.yx * 1.5).g; float deep = (up + dn + soft(p + wob + e).r + soft(p + wob + e).g + soft(p + wob - e).r + soft(p + wob - e).g) * .25;
  float wave = p.y + 2.2 * ns(vec2(p.x * .045, p.y * .06)) * 3. + .5 * sin(p.x * .11); float isE = smoothstep(.46, .54, m.r / max(.001, solid)) * step(.001, solid), cut = smoothstep(.46, .54, solid);
  // Earth: long engraved strokes that swell and thin, with a crossed set where it is darker.
  float dark = ns(p * .07) * .6 + ns(p * .025 + 9.) * .4, earth = line(wave, 1.35, .28 + .42 * dark) ; earth = max(earth, line(wave * .55 + p.x * .5, 1.9, (.55 * smoothstep(.5, .8, dark)))); earth *= .8 + .2 * step(.12, ns(p * vec2(.6, 2.2)));
  // Stone: squared blocks, lightly hatched, with ink joints.
  vec2 b = p / vec2(7.5, 5.); b.x += .5 * mod(floor(b.y), 2.); vec2 bf = abs(fract(b + wob * .06) - .5); float tone = h(floor(b)), joint = max(smoothstep(.47, .49, bf.x), smoothstep(.455, .48, bf.y)), stone = max(joint, line(p.x + p.y * 1.1, 1.5, .1 + .34 * step(.45, tone) * tone)); stone = max(stone, line(p.x - p.y, 1.7, .5 * step(.8, tone)));
  ink = cut * mix(stone, earth, isE); float edge = 1. - smoothstep(.0, .17, abs(solid - .5)); ink = max(ink, edge * step(.02, fwidth(solid) + abs(deep - 1.)));
  // Shade hatched under every overhang.
  float roof = 0.; for (float k = 1.; k < 5.; k++) { vec4 q = at(p + vec2(k * .5, -k * 1.1)); roof += step(.5, q.r + q.g); } ink = max(ink, (1. - cut) * step(.02, roof) * line(p.x * .8 + p.y, 1.25, .12 * roof));
  float sand = smoothstep(.42, .56, m.a); vec2 sp = p * 1.25, si = floor(sp); float dot_ = 1. - smoothstep(.16, .3, length(fract(sp) - .5 - (vec2(h(si), h(si + 7.)) - .5) * .5)); vec3 col = mix(paper, paper * vec3(.97, .9, .74), sand); ink = mix(ink, dot_ * .85, sand * (1. - cut));
  float light = 0.; for (int i = 0; i < 3; i++) if (lamps[i].z > 0.) light += lamps[i].z * exp(-length(p - lamps[i].xy) / (6.5 + .5 * sin(time * 7. + float(i)))); col = mix(col, vec3(1., .74, .33), clamp(light * .9, 0., .8));
  vec3 inkc = vec3(.13, .1, .1); col = mix(col, inkc, clamp(ink, 0., 1.) * .93);
  vec2 q = p + wob * .35; float run = max(at(q - vec2(0, 1.)).b + at(q + vec2(0, 1.)).b, at(q - vec2(0, 2.4)).b + at(q + vec2(0, 2.4)).b) * .62; float wet = max(smoothstep(.3, .52, soft(q).b), smoothstep(.34, .6, run * (1. - cut))), above = max(at(p - vec2(0, 1.2)).b, at(p - vec2(0, 2.3)).b); vec3 blue = mix(vec3(.05, .33, .62), vec3(.02, .19, .44), clamp(.5 + .5 * sin(p.y * .12 + 1.), 0., 1.) * .6); float rip = line(p.y + .7 * sin(p.x * .32 + time * 2.4) + .5 * sin(p.x * .13 - time * 1.3), 2.6, .34) * step(.35, ns(vec2(p.x * .12 - time * .5, floor(p.y / 2.6)))); vec3 wcol = mix(blue, vec3(.7, .88, .95), rip * .75); wcol = mix(wcol, vec3(.93, .98, 1.), smoothstep(.55, .2, above) * .8); col = mix(col, wcol, wet * (1. - cut * step(.9, solid)));
  o = vec4(col, 1);
}`;
export class Plate {
  gl: WebGL2RenderingContext; private pi: twgl.ProgramInfo; private buf: twgl.BufferInfo; private tex: WebGLTexture; private d = new Uint8Array(W * H * 4);
  constructor(public canvas: HTMLCanvasElement) { const gl = canvas.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) throw new Error('no WebGL2'); this.gl = gl; this.pi = twgl.createProgramInfo(gl, [VS, FS]); this.buf = twgl.primitives.createXYQuadBufferInfo(gl); this.tex = twgl.createTexture(gl, { width: W, height: H, src: this.d, minMag: gl.LINEAR, wrap: gl.CLAMP_TO_EDGE, auto: false }); }
  draw(c: Uint8Array, time: number, lamps: { x: number; y: number; w: number; h: number }[], lit = true) { const { gl, d } = this; for (let i = 0; i < c.length; i++) { const k = c[i], o = i * 4; d[o] = k === EARTH ? 255 : 0; d[o + 1] = k === STONE || k >= GATE ? 255 : 0; d[o + 2] = k === WATER ? 255 : 0; d[o + 3] = k === SAND ? 255 : 0; } gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.useProgram(this.pi.program); twgl.setBuffersAndAttributes(gl, this.pi, this.buf); const l = new Float32Array(12); lamps.slice(0, 3).forEach((b, i) => l.set([b.x + b.w / 2, b.y + b.h / 2, lit ? 1 : 0, 0], i * 4)); twgl.setUniforms(this.pi, { cells: this.tex, size: [W, H], time, scale: this.canvas.width / W, lamps: l }); twgl.drawBufferInfo(gl, this.buf); }
}
