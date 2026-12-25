/* The night itself: air, Milky Way, dawn and every star, drawn by the graphics chip. */
const QUAD = `#version 300 es
in vec2 p; out vec2 q; void main(){ q=p; gl_Position=vec4(p,0.,1.); }`;
const AIR = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform vec2 half_; uniform vec3 R,U,F,sun; uniform mat3 gal; uniform float eye,time;
float h(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ float a=0.,w=.5; for(int i=0;i<5;i++){ a+=w*n(p); p=p*2.07+7.3; w*=.52; } return a; }
void main(){
  vec2 s=q*half_; float d=1.+dot(s,s); vec3 v=(R*2.*s.x+U*2.*s.y+F*(1.-dot(s,s)))/d; float up=max(v.z,0.);
  vec3 g=gal*v; float b=g.z, l=dot(normalize(g.xy+1e-5),vec2(1.,0.));
  float w=fb(g*5.), w2=fb(g*13.+4.);
  float band=exp(-pow(abs(b+.035*(w-.5))/(.12+.09*smoothstep(.2,1.,l)),1.6)), core=exp(-(b*b*22.+(1.-l)*2.6));
  float dust=smoothstep(.36,.72,fb(g*vec3(7.,7.,15.)+2.))*exp(-pow(abs(b-.012)/.085,2.));
  float mw=(band*(.32+.75*w)*(.55+.45*l)+core*.95)*(1.-.82*dust)*(.72+.6*w2);
  float air=mix(1.,.0,pow(up,.42));
  vec3 c=mix(vec3(.008,.014,.031),vec3(.014,.027,.036),air)+vec3(.050,.066,.036)*pow(air,1.7)*(.7+.6*fb(vec3(v.xy*3.,time*.02)));
  vec3 mc=mix(vec3(.15,.19,.27),vec3(.42,.32,.21),smoothstep(.1,.95,l)*(1.-.4*dust)); float fine=fb(g*38.)-.5; c+=(mw*mc*(.62+fine*.75)+dust*band*vec3(.022,.010,.004))*eye*smoothstep(0.,.3,up);
  float sa=sun.z, tw=smoothstep(-.30,.02,sa), near=.5+.5*dot(normalize(v.xy+1e-5),normalize(sun.xy+1e-5));
  float low=exp(-up*(3.4-1.4*tw));
  vec3 rose=mix(vec3(.95,.42,.16),vec3(1.,.74,.40),smoothstep(-.18,-.02,sa));
  c+=tw*(vec3(.05,.115,.20)*(1.1-.5*low)*(.4+.6*near)*1.5*tw+rose*pow(low,1.25)*pow(near,3.5)*(.25*tw+1.25*tw*tw)+vec3(.20,.12,.14)*low*(1.-near)*tw*.6);
  c+=(h(vec3(gl_FragCoord.xy,time))-.5)*.006;
  o=vec4(pow(max(c,0.),vec3(.78)),1.);
}`;
const STAR_V = `#version 300 es
in vec3 at; in vec2 look; in float told; uniform mat3 hor; uniform vec3 R,U,F; uniform vec2 half_; uniform float lim,px,time,day; out vec3 col; out float a; out float core;
void main(){
  vec3 v=hor*at; float f=dot(v,F); vec2 s=vec2(dot(v,R),dot(v,U))/(1.+f); float m=look.x+.28*(1./max(.06,v.z+.03)-1.)*.55+day*7.;
  float show=smoothstep(lim+.35,lim-.45,m)*step(-.02,v.z)*step(-.6,f);
  float tw=1.+.22*sin(time*(5.+fract(look.y*91.)*6.)+at.x*900.)*(1.3-v.z)*step(look.x,4.5);
  float b=pow(10.,-.4*(m-2.2)*.62); float r=clamp(1.15+2.5*sqrt(b),1.3,11.)*px;
  vec3 hot=vec3(.70,.80,1.),mid=vec3(1.,.97,.90),cool=vec3(1.,.72,.45); col=look.y<.35?mix(hot,mid,smoothstep(-.25,.35,look.y)):mix(mid,cool,smoothstep(.35,1.7,look.y));
  a=show*clamp(.30+b*.95,0.,1.)*tw; if(told>.5){ col=vec3(1.,.77,.33); a=min(1.,a*1.6+.28*show); r=max(r*1.3,2.1*px); } core=clamp(.20+.05*b,.16,.42);
  gl_PointSize=show>.001?r*4.6:0.; gl_Position=vec4(s/half_,0.,show>.001?1.:-1.);
}`;
const STAR_F = `#version 300 es
precision highp float; in vec3 col; in float a; in float core; out vec4 o; void main(){ vec2 p=gl_PointCoord*2.-1.; float d=length(p); if(d>1.)discard; float k=smoothstep(core+.10,core-.08,d), g=pow(max(0.,1.-d),3.2)*.55; vec3 c=mix(col,vec3(1.),k*.55); o=vec4(c*(k+g)*a,1.); }`;
const LAND_F = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform vec2 half_; uniform vec3 R,U,F,sun; uniform sampler2D land; void main(){ vec2 s=q*half_; float d=1.+dot(s,s); vec3 v=(R*2.*s.x+U*2.*s.y+F*(1.-dot(s,s)))/d; float az=atan(v.x,v.y)/6.2831853, al=asin(clamp(v.z,-1.,1.))*57.29578; float y=(26.-al)/40.; if(y<0.){discard;} vec2 dx=dFdx(vec2(v.x,v.y)); float lod=log2(max(1.,length(dFdx(s))*2.*8192./6.28)); vec4 t=textureLod(land,vec2(az,min(y,.999)),lod*.6); float tw=smoothstep(-.28,.05,sun.z), near=pow(.5+.5*dot(normalize(v.xy),normalize(sun.xy+1e-5)),2.); vec3 c=t.rgb/max(t.a,.001)*vec3(1.15,1.2,1.25)*(1.+tw*(1.2+near*1.6)); o=vec4(c*t.a,t.a); }`;
export interface Look { R: number[]; U: number[]; F: number[]; half: [number, number] }
export class Night {
  g: WebGL2RenderingContext; air: WebGLProgram; land: WebGLProgram; stars: WebGLProgram; copy: WebGLProgram; tex: WebGLTexture; fbo: WebGLFramebuffer; quad: WebGLVertexArrayObject; pts: WebGLVertexArrayObject; told: WebGLBuffer; marks: Float32Array; low: [number, number] = [0, 0]; panorama: WebGLTexture; n: number; dpr = 1; fine = 1; ready = false;
  constructor(public cv: HTMLCanvasElement, at: Float32Array, look: Float32Array) {
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) throw Error('webgl2'); this.g = g; this.n = at.length / 3;
    const make = (v: string, f: string) => { const p = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) { const o = g.createShader(t)!; g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o) ?? 'shader'); g.attachShader(p, o); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p) ?? 'link'); return p; };
    this.air = make(QUAD, AIR); this.land = make(QUAD, LAND_F); this.stars = make(STAR_V, STAR_F); this.copy = make(QUAD, `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D t; void main(){ o=texture(t,q*.5+.5); }`);
    const buf = (p: WebGLProgram, name: string, size: number, data: Float32Array, use: number = g.STATIC_DRAW) => { const b = g.createBuffer()!, l = g.getAttribLocation(p, name); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, data, use); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, size, g.FLOAT, false, 0, 0); return b; };
    this.quad = g.createVertexArray()!; g.bindVertexArray(this.quad); const qd = new Float32Array([-1, -1, 3, -1, -1, 3]); for (const p of [this.air, this.land, this.copy]) g.bindAttribLocation(p, 0, 'p'); for (const p of [this.air, this.land, this.copy]) g.linkProgram(p); buf(this.air, 'p', 2, qd);
    this.pts = g.createVertexArray()!; g.bindVertexArray(this.pts); buf(this.stars, 'at', 3, at); buf(this.stars, 'look', 2, look); this.marks = new Float32Array(this.n); this.told = buf(this.stars, 'told', 1, this.marks, g.DYNAMIC_DRAW);
    this.tex = g.createTexture()!; this.fbo = g.createFramebuffer()!; this.panorama = g.createTexture()!;
  }
  ground(c: HTMLCanvasElement) { const g = this.g; g.bindTexture(g.TEXTURE_2D, this.panorama); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); this.ready = true; }
  mark(i: number, on: number) { if (this.marks[i] === on) return; this.marks[i] = on; const g = this.g; g.bindBuffer(g.ARRAY_BUFFER, this.told); g.bufferSubData(g.ARRAY_BUFFER, i * 4, this.marks, i, 1); }
  clear() { this.marks.fill(0); const g = this.g; g.bindBuffer(g.ARRAY_BUFFER, this.told); g.bufferSubData(g.ARRAY_BUFFER, 0, this.marks); }
  size(w: number, h: number) { this.dpr = Math.max(1, Math.min(2, devicePixelRatio || 1) * this.fine); const W = Math.round(w * this.dpr), H = Math.round(h * this.dpr); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } const g = this.g, lw = Math.max(2, Math.round(w * 0.55 * this.fine)), lh = Math.max(2, Math.round(h * 0.55 * this.fine)); if (this.low[0] !== lw || this.low[1] !== lh) { this.low = [lw, lh]; g.bindTexture(g.TEXTURE_2D, this.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, lw, lh, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, this.fbo); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.tex, 0); } }
  draw(v: Look, o: { hor: number[]; gal: number[]; sun: number[]; lim: number; eye: number; time: number; day: number }) {
    const g = this.g, col = (m: number[]) => new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]); const view = (p: WebGLProgram) => { g.useProgram(p); const u = (n: string) => g.getUniformLocation(p, n); g.uniform2f(u('half_'), v.half[0], v.half[1]); g.uniform3fv(u('R'), v.R); g.uniform3fv(u('U'), v.U); g.uniform3fv(u('F'), v.F); return u; };
    g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, this.fbo); g.viewport(0, 0, ...this.low); let u = view(this.air); g.uniform3fv(u('sun'), o.sun); g.uniformMatrix3fv(u('gal'), false, col(o.gal)); g.uniform1f(u('eye'), o.eye); g.uniform1f(u('time'), o.time % 1000); g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.cv.width, this.cv.height); g.useProgram(this.copy); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex); g.drawArrays(g.TRIANGLES, 0, 3);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); u = view(this.stars); g.uniformMatrix3fv(u('hor'), false, col(o.hor)); g.uniform1f(u('lim'), o.lim); g.uniform1f(u('px'), this.dpr); g.uniform1f(u('time'), o.time % 1000); g.uniform1f(u('day'), o.day); g.bindVertexArray(this.pts); g.drawArrays(g.POINTS, 0, this.n);
    if (this.ready) { g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); u = view(this.land); g.uniform3fv(u('sun'), o.sun); g.bindTexture(g.TEXTURE_2D, this.panorama); g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLES, 0, 3); }
  }
}
