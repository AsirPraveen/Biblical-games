/** A painted sky over still water. It follows the real time of day, and clears as you pray. */
const FRAG = `precision highp float;
uniform vec2 size; uniform float time, bare, storm, stars, moon, phase; uniform vec2 sun;
uniform vec3 top, mid, low, light, lit, dark, land;
float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
vec3 heaven(vec2 p, vec2 raw, float fine){
  float y=max(p.y,0.);
  vec3 c=mix(low,mid,smoothstep(0.,.32,y)); c=mix(c,top,smoothstep(.22,.95,y));
  float d=distance(p,sun);
  c+=light*(exp(-d*4.2)*.62+exp(-d*1.5)*.2)*(1.-storm*.6);
  c=mix(c,light*1.06+.08,smoothstep(.052,.046,distance(raw,sun)+.003*noise(raw*60.))*(1.-moon));
  if(moon>0.){ vec2 m=vec2(.37,.60); float a=distance(raw,m)+.0015*noise(raw*90.), b=distance(raw,m+vec2(phase*.080,.006)); float lit=max(smoothstep(.034,.042,b),step(.93,abs(phase)));
    c+=vec3(.5,.56,.7)*exp(-a*7.)*.34*moon; c=mix(c,vec3(.98,.95,.86),smoothstep(.041,.036,a)*lit*moon); }
  if(stars>0.&&fine>0.){ vec2 g=p*34.; vec2 i=floor(g); float h=hash(i); vec2 o=vec2(hash(i+7.),hash(i+13.))*.7+.15;
    float s=smoothstep(.09*h+.02,0.,distance(fract(g),o))*step(.72,h); c+=s*stars*(.65+.35*sin(time*1.4+h*90.))*smoothstep(.02,.3,y); }
  vec2 q=vec2(p.x*1.5+time*.012,y*3.4); float w=fbm(q+vec2(0,time*.006)); vec2 r=q+vec2(w*1.5,w*.7);
  float n=fbm(r*1.25+3.1), cover=mix(.56,.30,storm);
  float body=smoothstep(cover,cover+.2,n+.05*noise(p*vec2(30.,70.)));
  float up=fbm(r*1.25+3.1+normalize(sun-p+vec2(.0001,.1))*.24);
  float l=clamp((n-up)*2.6+.52+exp(-d*2.4)*.35,0.,1.); l=floor(l*7.+noise(p*vec2(24.,90.))*1.1)/7.5;
  vec3 cloud=mix(dark,lit,l); cloud=mix(cloud,cloud*vec3(.50,.53,.62),storm*.75);
  c=mix(c,cloud,body*mix(.82,.97,storm)*smoothstep(-.05,.12,y));
  return c;
}
void main(){
  vec2 p=gl_FragCoord.xy/size.y; float wide=size.x/size.y; p.x+=.5-wide*.5;
  float shore=.235, y=p.y; vec3 c;
  // Loose brushwork: nearby points borrow colour from each other along the stroke.
  vec2 b=vec2(noise(p*vec2(16.,58.)),noise(p*vec2(16.,58.)+9.))-.5; vec2 s=p+b*vec2(.022,.008);
  float near=0.;
  if(y>shore){
    c=heaven(vec2(s.x,s.y-shore),vec2(p.x,p.y-shore),1.);
    for(int i=0;i<3;i++){ float f=float(i); float h=shore+(.150-.045*f)*(.35+fbm(vec2(p.x*(1.5+f*.9)+f*11.3,f)))+.004*noise(p*vec2(90.,20.));
      if(y<h){ vec3 far=mix(land,mix(low,mid,.4),.62-.26*f); c=far*(.86+.3*noise(s*vec2(9.,34.)+f*5.))+light*.05*(1.-storm)*noise(p*vec2(40.,12.)); } }
  } else {
    float depth=(shore-y)/shore; float rip=(noise(vec2(p.x*7.,y*110./(.35+depth)+time*.45))-.5)*.05*(.3+depth);
    vec2 m=vec2(s.x+rip,(shore-y)*2.3+rip*.6);
    c=heaven(m,m,0.); float h=(.150)*(.35+fbm(vec2(m.x*1.5,0.)))*1.0; if(m.y<h*.9) c=mix(land,mix(low,mid,.4),.4);
    c=mix(c*vec3(.70,.76,.80),land,.16+.2*depth);
    float glint=smoothstep(.80,1.,noise(vec2(p.x*26.,y*210.+time*.8)))*exp(-abs(p.x-sun.x)*5.); c+=light*glint*.5*(1.-storm)*(1.-moon*.4);
    near=smoothstep(.02,.0,y-(.045+.055*fbm(vec2(p.x*3.+2.,4.))*(1.+abs(p.x-.5)*1.6)));
    c=mix(c,land*.42*(.8+.5*noise(p*vec2(60.,26.))),near);
  }
  c*=1.+(noise(p*mat2(.94,.34,-.34,.94)*vec2(26.,210.))-.5)*.13;
  c=clamp(c*(1.-storm*.16),0.,1.);
  // While there are words to read, the brightest paint is held back. At Selah it is let go.
  float Y=dot(c,vec3(.299,.587,.114)), cap=Y<.46?Y:.46+.17*(1.-exp(-(Y-.46)/.17)); c*=mix(cap/max(Y,.001),1.,bare);
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1.03)),1.);
}`;

type RGB = [number, number, number];
interface Paint { at: number; top: RGB; mid: RGB; low: RGB; light: RGB; lit: RGB; dark: RGB; land: RGB; stars: number; moon: number }
const hex = (s: string): RGB => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as RGB;
const paint = (at: number, c: string, stars: number, moon: number): Paint => {
  const [top, mid, low, light, lit, dark, land] = c.split(' ').map(hex);
  return { at, top, mid, low, light, lit, dark, land, stars, moon };
};
const NIGHT = '#0b1230 #152149 #2c3a66 #3a4a78 #46557f #1a2447 #0f1730';
const PAINTS: Paint[] = [
  paint(0, NIGHT, 1, 1), paint(4.4, NIGHT, 1, 1),
  paint(5.4, '#1f2c5c #5a4f86 #d98a7a #ffb27a #e7a08f #49457a #1f2747', 0.35, 0),
  paint(6.4, '#345089 #8a759f #e59f74 #ffc87a #f3c29b #65608f #2f3856', 0, 0),
  paint(8.5, '#2a659f #5590b2 #c9b48c #ffe2a0 #e9dcc4 #6d87a3 #2f4c59', 0, 0),
  paint(12, '#1f5f9f #4488b8 #9cc0c4 #fff0c0 #e6edf0 #6f8cab #2c5259', 0, 0),
  paint(15.5, '#2c6199 #5a8fae #c9b083 #ffdc94 #ecd9b8 #6c809d #344c53', 0, 0),
  paint(17.6, '#3a4d8a #b0728c #f6a05e #ffb45e #ffc793 #705a88 #3a3a58', 0, 0),
  paint(18.8, '#1d2757 #6a4a80 #d2705f #f08a5a #d98a80 #40386a #22264a', 0.3, 0),
  paint(20.2, NIGHT, 1, 1), paint(24, NIGHT, 1, 1),
];
export function paintAt(hour: number): Omit<Paint, 'at'> {
  let i = 0;
  while (i < PAINTS.length - 2 && PAINTS[i + 1].at <= hour) i++;
  const a = PAINTS[i], b = PAINTS[i + 1], t = Math.min(1, Math.max(0, (hour - a.at) / (b.at - a.at)));
  const mix = (x: number, y: number) => x + (y - x) * t;
  const rgb = (x: RGB, y: RGB) => x.map((v, k) => mix(v, y[k])) as RGB;
  return { top: rgb(a.top, b.top), mid: rgb(a.mid, b.mid), low: rgb(a.low, b.low), light: rgb(a.light, b.light), lit: rgb(a.lit, b.lit), dark: rgb(a.dark, b.dark), land: rgb(a.land, b.land), stars: mix(a.stars, b.stars), moon: mix(a.moon, b.moon) };
}
/** 0 is new, 0.5 is full: days since a known new moon, 6 January 2000. */
export const moonPhase = (d: Date) => ((((d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % 29.530588) + 29.530588) % 29.530588 / 29.530588;

export class Sky {
  /** Null follows the clock. */
  hour: number | null = null;
  storm = 0;
  /** 1 when there is nothing to read, so the light can be as bright as it likes. */
  bare = 0;
  private now = 0;
  private open = 0;
  private gl: WebGLRenderingContext | null;
  private at: Record<string, WebGLUniformLocation | null> = {};
  private frame = 0;
  private last = 0;
  private start = performance.now();
  private still = matchMedia('(prefers-reduced-motion: reduce)');
  private onresize = () => this.resize();

  constructor(private canvas: HTMLCanvasElement) {
    this.gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    this.build();
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { this.build(); this.resize(); });
    addEventListener('resize', this.onresize);
    this.resize();
    const loop = (t: number) => {
      this.frame = requestAnimationFrame(loop);
      // A painting does not need sixty frames a second.
      if (t - this.last < 48) return;
      const gap = Math.min(0.2, (t - this.last) / 1000);
      this.last = t;
      const before = this.now;
      this.now += (this.storm - this.now) * Math.min(1, gap * 0.5);
      this.open += (this.bare - this.open) * Math.min(1, gap * 0.8);
      if (this.still.matches && Math.abs(before - this.now) < 0.0008 && Math.abs(this.bare - this.open) < 0.004 && t - this.start > 1500) { if (Math.floor(t / 60000) === Math.floor((t - gap * 1000) / 60000)) return; }
      this.draw(t);
    };
    this.frame = requestAnimationFrame(loop);
  }
  private build() {
    const gl = this.gl;
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.error(gl.getShaderInfoLog(s)); this.gl = null; return; }
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
    for (const n of ['size', 'time', 'bare', 'storm', 'stars', 'moon', 'phase', 'sun', 'top', 'mid', 'low', 'light', 'lit', 'dark', 'land']) this.at[n] = gl.getUniformLocation(program, n);
  }
  private resize() {
    const w = innerWidth, h = innerHeight, k = Math.min(1, Math.sqrt(420_000 / (w * h)));
    this.canvas.width = Math.round(w * k);
    this.canvas.height = Math.round(h * k);
    this.gl?.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.draw(performance.now());
  }
  draw(t: number) {
    const gl = this.gl;
    if (!gl || gl.isContextLost()) return;
    const d = new Date(), hour = this.hour ?? d.getHours() + d.getMinutes() / 60, c = paintAt(hour), a = this.at;
    const along = (hour - 5.4) / 13.2;
    gl.uniform2f(a.size, this.canvas.width, this.canvas.height);
    gl.uniform1f(a.time, this.still.matches ? 40 : (t - this.start) / 1000 + 40);
    gl.uniform1f(a.storm, this.now);
    gl.uniform1f(a.bare, this.open);
    gl.uniform1f(a.stars, c.stars); gl.uniform1f(a.moon, c.moon);
    const ph = moonPhase(d);
    gl.uniform1f(a.phase, ph < 0.5 ? -ph * 2 : (1 - ph) * 2);
    gl.uniform2f(a.sun, 0.33 + along * 0.34, along < -0.02 || along > 1.02 ? -0.2 : Math.sin(Math.PI * Math.min(1, Math.max(0, along))) * 0.6 + 0.03);
    for (const k of ['top', 'mid', 'low', 'light', 'lit', 'dark', 'land'] as const) gl.uniform3f(a[k], ...c[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  settle() { this.now = this.storm; }
  stop() { cancelAnimationFrame(this.frame); removeEventListener('resize', this.onresize); }
}
