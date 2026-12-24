/** The model city. It only reads the state; it never changes the rules. */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ground, heading, length, outside, spot, wrap } from './land';
import { type State, DOORS, FAMILIES, NEHEMIAH, SECTIONS, WALL, complete, progress } from './rules';

export type View = 'far' | 'night' | 'city' | 'day' | 'high' | 'gate' | 'walk';
const V = THREE.Vector3, UP = new V(0, 1, 0);
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const between = (a: number, b: number) => a + (b - a) * rnd();
const pick = <T,>(l: readonly T[]) => l[Math.floor(rnd() * l.length)];
const mat = (o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true, ...o });
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new V(), S = new V(), C = new THREE.Color(), E = new THREE.Euler();
const place = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) =>
  mesh.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz)));

/** A box whose corners have been knocked about a little, so it catches the light like cut stone. */
function stone(k = 0.05) {
  const g = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), edges = +(Math.abs(x) > 0.4) + +(Math.abs(y) > 0.4) + +(Math.abs(z) > 0.4);
    const pull = 1 - (edges >= 2 ? k * (edges - 1) : 0), n = Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * k * 0.35;
    p.setXYZ(i, x * pull + n, y * pull + n * 0.6, z * pull - n);
  }
  g.computeVertexNormals();
  return g;
}
const COURSES = 6, ACROSS = 7, RISE = 0.27, GAP = RISE * 4;
interface Block { x: number; y: number; z: number; w: number; h: number; d: number; ry: number }
const HOME_R = 1.9, YARD = 6.05, WOOD = 2.0, FOREST = 2.5;

interface Person { who: number; t: number; r: number; goalT: number; goalR: number; carry: number; next: number; phase: number; out: boolean; face: number; x: number; z: number; busy: boolean }

export class World {
  readonly camera = new THREE.PerspectiveCamera(30, 1, 1, 260);
  readonly controls: OrbitControls;
  private gl: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private sun = new THREE.DirectionalLight('#fff0d2', 3);
  private sky = new THREE.HemisphereLight('#dcecff', '#b08a5a', 1.35);
  private blocks: Block[] = [];
  private walls: THREE.InstancedMesh;
  private planks: THREE.InstancedMesh;
  private plank: { s: number; k: number; b: Block }[] = [];
  private rubble: THREE.InstancedMesh;
  private heaps: { s: number; m: THREE.Matrix4; order: number }[] = [];
  private tops: THREE.InstancedMesh;
  private topOf: { s: number; m: THREE.Matrix4 }[] = [];
  private yard: THREE.InstancedMesh;
  private logs: THREE.InstancedMesh;
  private robes: THREE.InstancedMesh;
  private heads: THREE.InstancedMesh;
  private loads: THREE.InstancedMesh;
  private spears: THREE.InstancedMesh;
  private flames: THREE.InstancedMesh;
  private torches = [0, 1, 2, 3].map(() => new THREE.PointLight('#ff9d45', 0, 7, 1.6));
  private riders = new THREE.Group();
  private riderAt = 0;
  private riderFade = 0;
  private lamps = mat({ color: '#3a2b22', emissive: '#ffb347', emissiveIntensity: 0 });
  private dust: THREE.InstancedMesh;
  private puffs: { x: number; y: number; z: number; age: number }[] = [];
  private grow = new Float32Array(SECTIONS.length * WALL);
  private hang = new Float32Array(SECTIONS.length * DOORS);
  private people: Person[] = [];
  private glow: THREE.Mesh;
  private night = 0;
  private wantNight = 0;
  private fly: { from: THREE.Vector3; to: THREE.Vector3; a: THREE.Vector3; b: THREE.Vector3; k: number; time: number } | null = null;
  private inset = 0;
  private slow = 0;
  private frames = 0;
  parade = false;
  picked = -1;
  readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private canvas: HTMLCanvasElement) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.gl.toneMapping = THREE.ACESFilmicToneMapping;
    this.gl.toneMappingExposure = 1.02;
    this.scene.fog = new THREE.Fog('#e9d9bd', 60, 190);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const c = this.sun.shadow.camera; c.left = c.bottom = -15; c.right = c.top = 15; c.near = 10; c.far = 80;
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target, this.sky);

    this.land(); this.town(); this.trees();

    // The wall: one block for each unit of work, laid course by course.
    const tints = ['#e8d3a8', '#dfc695', '#f0dfba', '#d6bb8b', '#e5cc9e'];
    SECTIONS.forEach((sec, i) => {
      const list: Block[] = [], len = length(i), w = len / ACROSS, ry = heading(i);
      const add = (f: number, y: number, wide = 1, deep = 0.72, high = RISE, base?: number) => { const p = spot(i + f); list.push({ x: p.x, z: p.z, y: (base ?? ground(p.x, p.z)) + y, w: w * wide * 0.99, h: high * 0.98, d: deep, ry }); };
      for (let y = 0; y < COURSES; y++) for (let k = 0; k < ACROSS; k++) {
        if (sec.gate && y < 4 && k > 1 && k < 5 && (k === 3 || y >= 0)) { if (k !== 3) add((k + (k === 2 ? 0.22 : 0.78)) / ACROSS, (y + 0.5) * RISE, 0.56, 0.95); continue; }
        const lean = k === 0 || k === ACROSS - 1 ? 0 : y % 2 ? 0.24 : -0.24;
        add((k + 0.5 + (sec.gate && y < 4 ? 0 : lean) + (k === 0 ? (y % 2 ? 0.12 : -0.12) : k === ACROSS - 1 ? (y % 2 ? 0.12 : -0.12) : 0)) / ACROSS, (y + 0.5) * RISE, k === 0 ? (y % 2 ? 1.24 : 0.76) : k === ACROSS - 1 ? (y % 2 ? 0.76 : 1.24) : 1, y === 0 ? 0.86 : 0.72);
      }
      // A gate has a gap, so its stones left over make the two towers.
      if (sec.gate) for (let y = 0; list.length < WALL; y++) for (const f of [1.6, 5.4]) if (list.length < WALL) add(f / ACROSS, (COURSES + y + 0.5) * RISE, 1.5, 1.05);
      this.blocks.push(...list.slice(0, WALL));
      for (let k = 0; k < DOORS; k++) {
        const wide = 1.56 * w, f = (3.5 + ((k + 0.5) / DOORS - 0.5) * 1.56) / ACROSS, p = spot(i + f, -0.06);
        if (sec.gate) this.plank.push({ s: i, k, b: { x: p.x, z: p.z, y: ground(p.x, p.z) + GAP / 2, w: (wide / DOORS) * 0.93, h: GAP * 0.97, d: 0.12, ry } });
      }
      for (let k = 0; k < 8; k++) if (!sec.gate || k < 2 || k > 5) {
        const p = spot(i + (k + 0.5) / 8, -0.18), y = ground(p.x, p.z) + COURSES * RISE + 0.1;
        this.topOf.push({ s: i, m: new THREE.Matrix4().compose(new V(p.x, y, p.z), new THREE.Quaternion().setFromAxisAngle(UP, ry), new V(len / 8 * 0.55, 0.24, 0.3)) });
      }
      for (let k = 0; k < 22; k++) {
        const p = spot(i + between(0.02, 0.98), between(-1.5, 0.7)), s = between(0.12, 0.42);
        this.heaps.push({ s: i, order: rnd(), m: new THREE.Matrix4().compose(new V(p.x, ground(p.x, p.z) + s * 0.25, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3)), new V(s, s * between(0.6, 1), s)) });
      }
    });
    this.walls = this.many(stone(), mat(), this.blocks.length);
    this.blocks.forEach((_, i) => this.walls.setColorAt(i, C.set(tints[(i * 7 + (i >> 3)) % 5]).multiplyScalar(between(0.93, 1.05))));
    this.planks = this.many(new THREE.BoxGeometry(1, 1, 1), mat(), this.plank.length);
    this.plank.forEach((_, i) => this.planks.setColorAt(i, C.set(i % 3 ? '#8a5a34' : '#7a4c2a')));
    this.tops = this.many(stone(0.05), mat({ color: '#efdcb4' }), this.topOf.length);
    this.rubble = this.many(stone(0.16), mat(), this.heaps.length);
    this.heaps.forEach((_, i) => this.rubble.setColorAt(i, C.set(pick(['#a98f6d', '#8d7456', '#5a4a3e', '#c2a67d', '#3f3631']))));
    this.yard = this.many(stone(), mat({ color: '#e2cb9d' }), 60);
    const log = new THREE.CylinderGeometry(0.09, 0.09, 1.5, 7); log.rotateZ(Math.PI / 2);
    this.logs = this.many(log, mat({ color: '#94643c' }), 30);

    const robe = new THREE.CylinderGeometry(0.075, 0.17, 0.42, 7); robe.translate(0, 0.21, 0);
    const head = new THREE.IcosahedronGeometry(0.095, 1); head.translate(0, 0.51, 0);
    const spear = new THREE.CylinderGeometry(0.014, 0.014, 0.95, 5); spear.translate(0.17, 0.47, 0.03);
    for (let w = 0; w <= NEHEMIAH; w++) for (let k = 0; k < (w === NEHEMIAH ? 1 : 4); k++) {
      const t = w === NEHEMIAH ? 0.4 : FAMILIES[w].home + 0.25 + k * 0.17;
      this.people.push({ who: w, t, r: 1.2, goalT: t, goalR: 1.2, carry: 0, next: 0, phase: rnd() * 6, out: false, face: 0, x: 0, z: 0, busy: false });
    }
    const n = this.people.length;
    this.robes = this.many(robe, mat(), n); this.heads = this.many(head, mat({ color: '#a8734c' }), n);
    this.loads = this.many(stone(), mat(), n); this.spears = this.many(spear, mat({ color: '#4a3524' }), n);
    this.flames = this.many(new THREE.IcosahedronGeometry(0.075, 1), new THREE.MeshBasicMaterial({ color: '#ffc861' }), n); this.flames.castShadow = false; this.scene.add(...this.torches);
    this.people.forEach((p, i) => this.robes.setColorAt(i, C.set(p.who === NEHEMIAH ? '#f6f1e4' : FAMILIES[p.who].colour).multiplyScalar(i % 2 ? 1 : 0.86)));

    this.dust = this.many(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#dcc39a', transparent: true, opacity: 0.5, roughness: 1, depthWrite: false }), 40);
    this.dust.castShadow = false;
    this.makeRiders();

    const ring = new THREE.RingGeometry(0.88, 1, 40); ring.rotateX(-Math.PI / 2);
    this.glow = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.9, depthTest: false }));
    this.glow.renderOrder = 5; this.glow.visible = false; this.scene.add(this.glow);

    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.09, enablePan: false, minPolarAngle: 0.35, maxPolarAngle: 1.28, rotateSpeed: 0.6 });
    this.controls.target.set(-0.8, -0.6, -0.6);
    this.resize();
    this.home(true);
  }

  private many(g: THREE.BufferGeometry, m: THREE.Material, n: number) {
    const mesh = new THREE.InstancedMesh(g, m, n);
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    this.scene.add(mesh);
    return mesh;
  }

  private land() {
    const R = 19, rings = 58, around = 120, pos: number[] = [0, ground(0, 0), 0], col: number[] = [], idx: number[] = [];
    const colour = (x: number, z: number) => {
      const d = outside(x, z), n = Math.sin(x * 2.1) * Math.sin(z * 1.7) * 0.5 + 0.5;
      C.set('#d9bd8a');
      if (d > 0.6) C.lerp(new THREE.Color(n > 0.5 ? '#a9a05c' : '#bfa968'), Math.min(1, (d - 0.6) / 3));
      if (d > 3 && d < 7.5 && z > -4) C.lerp(new THREE.Color('#7f8f4c'), 0.55);
      const road = Math.min(Math.abs(z + 1 - x * -0.12) + (x > -7 ? 9 : 0), Math.abs(x + 2.6 + (z + 9) * 0.12) + (z > -9 ? 9 : 0));
      if (road < 0.7) C.set('#e6cfa0');
      C.multiplyScalar(0.95 + n * 0.08);
      col.push(C.r, C.g, C.b);
    };
    colour(0, 0);
    for (let i = 1; i <= rings; i++) for (let k = 0; k < around; k++) { const r = (i / rings) * R, a = (k / around) * Math.PI * 2, x = Math.cos(a) * r - 0.8, z = Math.sin(a) * r - 0.6; pos.push(x, ground(x, z), z); colour(x, z); }
    for (let k = 0; k < around; k++) idx.push(0, 1 + ((k + 1) % around), 1 + k);
    for (let i = 0; i < rings - 1; i++) for (let k = 0; k < around; k++) { const a = 1 + i * around + k, b = 1 + i * around + ((k + 1) % around); idx.push(a, b, a + around, b, b + around, a + around); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat({ vertexColors: true })); m.receiveShadow = true; this.scene.add(m);
    // The cut edge, like a slice of cake: soil over stone.
    const sp: number[] = [], sc: number[] = [], si: number[] = [], start = 1 + (rings - 1) * around, layers: [number, string][] = [[0, '#a5854f'], [0.5, '#8f6a41'], [1.5, '#b08a5a'], [2.6, '#7b5a3c'], [4.4, '#5f4634']];
    for (const [down, c] of layers) for (let k = 0; k < around; k++) { const j = (start + k) * 3, y = pos[j + 1]; sp.push(pos[j], down > 4 ? -6.4 : y - down - Math.sin(k * 0.7) * 0.12 * (down ? 1 : 0), pos[j + 2]); C.set(c); sc.push(C.r, C.g, C.b); }
    for (let l = 0; l < layers.length - 1; l++) for (let k = 0; k < around; k++) { const a = l * around + k, b = l * around + ((k + 1) % around); si.push(a, b, a + around, b, b + around, a + around); }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); s.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); s.setIndex(si); s.computeVertexNormals();
    this.scene.add(new THREE.Mesh(s, mat({ vertexColors: true, side: THREE.DoubleSide })));
    const under = new THREE.Mesh(new THREE.CircleGeometry(34, 60), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: softDisc() })); under.rotation.x = -Math.PI / 2; under.position.y = -6.5; this.scene.add(under);
  }

  private town() {
    const homes: { x: number; z: number; w: number; d: number; h: number; ry: number }[] = [];
    const clear = (x: number, z: number) => { const y = spot(YARD, 2), w = spot(WOOD, 2); return outside(x, z) < -2.35 && Math.hypot(x - 1.7, z + 4.6) > 2.7 && Math.hypot(x - y.x, z - y.z) > 1.4 && Math.hypot(x - w.x, z - w.z) > 1.4; };
    for (let tries = 0; tries < 5000 && homes.length < 78; tries++) {
      const x = between(-7, 6), z = between(-9, 8);
      if (!clear(x, z) || homes.some((h) => Math.hypot(h.x - x, h.z - z) < 1.02)) continue;
      homes.push({ x, z, w: between(0.62, 0.95), d: between(0.6, 0.9), h: between(0.42, 0.95), ry: Math.round(rnd() * 3) * (Math.PI / 2) + between(-0.18, 0.18) + 0.12 });
    }
    const n = homes.length, body = this.many(new THREE.BoxGeometry(1, 1, 1), mat(), n), rim = this.many(new THREE.BoxGeometry(1, 1, 1), mat(), n * 4), roof = this.many(new THREE.BoxGeometry(1, 1, 1), mat({ color: '#c9a677' }), n), hole = this.many(new THREE.BoxGeometry(1, 1, 1), this.lamps, n * 3), cloth = this.many(new THREE.BoxGeometry(1, 1, 1), mat(), n);
    homes.forEach((h, i) => {
      const y = ground(h.x, h.z), c = Math.cos(h.ry), s = Math.sin(h.ry), at = (a: number, b: number) => [h.x + a * c + b * s, h.z - a * s + b * c] as const;
      const tint = pick(['#e9d2a6', '#dcc092', '#f1e2c4', '#e2c08f', '#d8b98a']);
      place(body, i, h.x, y + h.h / 2 - 0.1, h.z, h.w, h.h + 0.2, h.d, h.ry); body.setColorAt(i, C.set(tint));
      place(roof, i, h.x, y + h.h + 0.005, h.z, h.w * 0.94, 0.03, h.d * 0.94, h.ry);
      for (let k = 0; k < 4; k++) { const side = k < 2, sgn = k % 2 ? 1 : -1, [x, z] = side ? at(0, (sgn * h.d) / 2) : at((sgn * h.w) / 2, 0); place(rim, i * 4 + k, x, y + h.h + 0.03, z, side ? h.w + 0.06 : 0.07, 0.13, side ? 0.07 : h.d + 0.06, h.ry); rim.setColorAt(i * 4 + k, C.set(tint).multiplyScalar(1.04)); }
      const [dx, dz] = at(h.w * 0.12, h.d / 2); place(hole, i * 3, dx, y + 0.15, dz, 0.16, 0.3, 0.03, h.ry);
      for (let k = 0; k < 2; k++) { const [wx, wz] = k ? at(h.w / 2, -h.d * 0.1) : at(-h.w * 0.28, h.d / 2); place(hole, i * 3 + 1 + k, wx, y + h.h * 0.66, wz, k ? 0.03 : 0.11, 0.11, k ? 0.11 : 0.03, h.ry); }
      const [ax, az] = at(h.w * 0.12, h.d / 2 + 0.17), show = rnd() < 0.3 ? 1 : 0.0001;
      place(cloth, i, ax, y + 0.4, az, 0.42 * show, 0.02, 0.36 * show, h.ry, 0.3); cloth.setColorAt(i, C.set(pick(['#b5523b', '#3f7f8c', '#dda136', '#a4508b', '#f1e6cf'])));
    });
    // The house of God, on its platform in the north of the city.
    const T = new THREE.Group(), y = ground(1.7, -4.6), box = (w: number, h: number, d: number, x: number, yy: number, z: number, c: string) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat({ color: c })); b.position.set(x, yy, z); b.castShadow = b.receiveShadow = true; T.add(b); return b; };
    box(4.1, 0.5, 3.5, 0, 0.1, 0, '#d3b888'); box(3.8, 0.14, 3.2, 0, 0.4, 0, '#efdfba');
    box(1.7, 1.3, 1.05, -0.65, 1.1, 0, '#f7ecd0'); box(0.42, 1.75, 1.5, 0.35, 1.32, 0, '#fbf3dc'); box(1.8, 0.1, 1.15, -0.65, 1.8, 0, '#e3c98f'); box(0.5, 0.1, 1.6, 0.35, 2.23, 0, '#d9a93d');
    box(0.05, 0.95, 0.5, 0.57, 0.95, 0, '#6d4527'); box(0.5, 0.36, 0.5, 1.35, 0.6, 0, '#a98f6d');
    for (const z of [-0.55, 0.55]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.3, 8), mat({ color: '#c98b3a', metalness: 0.35, roughness: 0.5 })); c.position.set(0.72, 1.12, z); c.castShadow = true; T.add(c); }
    for (let k = 0; k < 4; k++) box(0.25, 0.12 * (4 - k), 1.4, 2.12 + k * 0.17, 0.06 * (4 - k) - 0.02, 0, '#e2cfa5');
    T.position.set(1.7, y, -4.6); T.rotation.y = -0.08; this.scene.add(T);
  }

  private trees() {
    const olives: [number, number, number][] = [], tall: [number, number, number][] = [];
    for (let i = 0; i < 1500 && olives.length < 120; i++) { const a = rnd() * 6.283, r = between(9, 18.4), x = Math.cos(a) * r - 0.8, z = Math.sin(a) * r - 0.6, d = outside(x, z); if (d > 2.6 && !(Math.abs(z + 1) < 1.3 && x < 0) && !(Math.abs(x + 2.6) < 1.1 && z < 0) && olives.every((o) => Math.hypot(o[0] - x, o[1] - z) > 0.85)) olives.push([x, z, between(0.26, 0.46)]); }
    const f = spot(FOREST, -5.6);
    for (let i = 0; i < 500 && tall.length < 30; i++) { const x = f.x + between(-4.5, 1.6), z = f.z + between(-1.6, 1.9); if (outside(x, z) > 2.4 && Math.hypot(x + 0.8, z + 0.6) < 18.2 && Math.abs(x + 2.6) > 0.9 && tall.every((o) => Math.hypot(o[0] - x, o[1] - z) > 0.55)) tall.push([x, z, between(0.8, 1.5)]); }
    for (const [x, z] of [[-4.2, -3.6], [2.9, 1.2], [-0.3, 4.1], [-3.4, 1.6], [4.0, -1.7]]) tall.push([x, z, between(0.8, 1.1)]);
    const trunk = this.many(new THREE.CylinderGeometry(0.05, 0.08, 0.5, 5), mat({ color: '#6b5138' }), olives.length + tall.length), leaf = this.many(new THREE.IcosahedronGeometry(1, 0), mat(), olives.length * 2), cone = this.many(new THREE.ConeGeometry(0.24, 1.5, 7), mat(), tall.length);
    olives.forEach(([x, z, s], i) => { const y = ground(x, z); place(trunk, i, x, y + 0.2, z, 1); for (let k = 0; k < 2; k++) { place(leaf, i * 2 + k, x + (k ? s * 0.55 : 0), y + 0.42 + s * (k ? 0.25 : 0.5), z + (k ? s * 0.3 : 0), s * (k ? 0.7 : 1), s * (k ? 0.55 : 0.78), s * (k ? 0.7 : 1), rnd() * 6); leaf.setColorAt(i * 2 + k, C.set(pick(['#7f8f4c', '#6d8148', '#94a05c', '#5f7443']))); } });
    tall.forEach(([x, z, s], i) => { const y = ground(x, z); place(trunk, olives.length + i, x, y + 0.1, z, 1); place(cone, i, x, y + 0.2 + 0.75 * s, z, 1, s, 1, rnd() * 6); cone.setColorAt(i, C.set(pick(['#41603a', '#4c6b3f', '#375534']))); });
  }

  private makeRiders() {
    const dark = mat({ color: '#4a2f2a' }), coat = [mat({ color: '#5b3a28' }), mat({ color: '#8a6a4a' }), mat({ color: '#3a2a24' })], red = mat({ color: '#8e2f2b' }), skin = mat({ color: '#a8734c' });
    for (let k = 0; k < 6; k++) {
      const g = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0) => { const b = new THREE.Mesh(geo, m); b.position.set(x, y, z); b.rotation.x = rx; b.castShadow = true; g.add(b); };
      const c = coat[k % 3];
      add(new THREE.BoxGeometry(0.2, 0.22, 0.56), c, 0, 0.42, 0); add(new THREE.BoxGeometry(0.12, 0.34, 0.15), c, 0, 0.62, 0.3, 0.5); add(new THREE.BoxGeometry(0.11, 0.12, 0.26), c, 0, 0.76, 0.43, 0.25);
      for (const [x, z] of [[-0.07, 0.22], [0.07, 0.22], [-0.07, -0.22], [0.07, -0.22]]) add(new THREE.BoxGeometry(0.055, 0.34, 0.055), c, x, 0.17, z);
      add(new THREE.CylinderGeometry(0.07, 0.14, 0.38, 6), k % 2 ? red : dark, 0, 0.7, -0.03); add(new THREE.IcosahedronGeometry(0.09, 1), skin, 0, 0.98, -0.03); add(new THREE.CylinderGeometry(0.013, 0.013, 1.1, 5), dark, 0.16, 0.85, 0.05, 0.15);
      g.position.set((k % 3 - 1) * 0.62 + (k > 2 ? 0.3 : 0), 0, k > 2 ? -0.85 : 0); g.userData.k = k; g.scale.setScalar(1.15);
      this.riders.add(g);
    }
    this.riders.visible = false; this.scene.add(this.riders);
  }

  /* ---- camera ---- */
  private reach() { const t = Math.tan((this.camera.fov * Math.PI) / 360); return Math.min(120, Math.max(8.9 / t, 8.1 / (t * this.camera.aspect))); }
  private eye(turn: number, tilt: number, far: number, at: THREE.Vector3) { if (this.camera.aspect < 0.8 && tilt > 0.86) tilt *= 0.76; return new V(Math.sin(turn) * Math.sin(tilt), Math.cos(tilt), Math.cos(turn) * Math.sin(tilt)).multiplyScalar(far).add(at); }
  private go(at: THREE.Vector3, eye: THREE.Vector3, time = 1.4) {
    if (this.calm || time === 0) { this.controls.target.copy(at); this.camera.position.copy(eye); this.fly = null; this.controls.update(); return; }
    this.fly = { from: this.camera.position.clone(), to: eye, a: this.controls.target.clone(), b: at, k: 0, time }; this.controls.enabled = false;
  }
  home(now = false) { const at = new V(-0.8, -0.6, -0.6); this.go(at, this.eye(-0.5, 0.88, this.reach(), at), now ? 0 : 1.6); }
  /** Swing round so that a place faces the player. */
  look(i: number, near = 1) { const p = spot(i + 0.5), o = spot(i + 0.5, -1), at = new V(p.x * 0.45 - 0.4, -0.5, p.z * 0.45 - 0.3); this.go(at, this.eye(Math.atan2(o.x - p.x, o.z - p.z), 0.9, this.reach() * near, at), 1.1); }
  view(v: View) {
    const r = this.reach(), c = new V(-0.8, -0.4, -0.6);
    this.wantNight = v === 'night' || v === 'walk' ? 1 : v === 'gate' ? 0.25 : 0;
    if (v === 'far') this.go(c, this.eye(-0.9, 1.1, r * 1.5, c), 0);
    if (v === 'night') { const p = spot(5.5), at = new V(p.x + 1, 0, p.z); this.go(at, this.eye(-1.25, 1.12, r * 0.55, at), 4); }
    if (v === 'city') this.go(c, this.eye(-0.2, 1.02, r * 0.8, c), 3);
    if (v === 'day') this.home();
    if (v === 'high') this.go(c, this.eye(-0.75, 1.05, r * 1.05, c), 3);
    if (v === 'gate') { const p = spot(9.5), at = new V(p.x - 1, 0, p.z); this.go(at, this.eye(1.0, 1.0, r * 0.55, at), 4); }
    if (v === 'walk') this.go(c, this.eye(-0.3, 0.92, r * 0.82, c), 4);
  }
  /** Zoom buttons and keys. */
  turn(by: number, zoom = 1) { const o = this.camera.position.clone().sub(this.controls.target).applyAxisAngle(UP, by).multiplyScalar(zoom); o.setLength(Math.max(this.controls.minDistance, Math.min(this.controls.maxDistance, o.length()))); this.go(this.controls.target.clone(), o.add(this.controls.target), 0.45); }
  /** The tray covers the bottom, so the city moves up by half of that. */
  resize(bottom = this.inset) {
    this.inset = bottom;
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.gl.setPixelRatio(Math.min(devicePixelRatio, 1.75) * (this.slow > 1 ? 0.7 : 1)); this.gl.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.setViewOffset(w, h, 0, bottom / 2, w, h); this.camera.updateProjectionMatrix();
    const r = this.reach(); this.controls.minDistance = r * 0.35; this.controls.maxDistance = r * 1.3;
  }
  private out = new V();
  /** Where a place is on screen, in CSS pixels. */
  screen(i: number): { x: number; y: number; far: number } {
    const p = spot(i + 0.5, -0.1); this.out.set(p.x, ground(p.x, p.z) + 2.55, p.z);
    const far = this.out.distanceTo(this.camera.position); this.out.project(this.camera);
    return { x: ((this.out.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - this.out.y) / 2) * this.canvas.clientHeight, far };
  }
  private ray = new THREE.Raycaster();
  /** What is under a tap: a family or a place on the wall. */
  hit(x: number, y: number): { who?: number; at?: number } {
    this.ray.setFromCamera(new THREE.Vector2((x / this.canvas.clientWidth) * 2 - 1, 1 - (y / this.canvas.clientHeight) * 2), this.camera);
    let best = { d: 0.42, i: -1 };
    this.people.forEach((p, i) => { const d = this.ray.ray.distanceToPoint(this.out.set(p.x, ground(p.x, p.z) + 0.3, p.z)); if (d < best.d) best = { d, i }; });
    if (best.i >= 0) return { who: this.people[best.i].who };
    let near = { d: 1.5, i: -1 };
    for (let i = 0; i < SECTIONS.length; i++) for (const f of [0.25, 0.5, 0.75]) { const p = spot(i + f), d = this.ray.ray.distanceToPoint(this.out.set(p.x, ground(p.x, p.z) + 0.7, p.z)); if (d < near.d) near = { d, i }; }
    return near.i >= 0 ? { at: near.i } : {};
  }

  puff(i: number, n = 14) { for (let k = 0; k < n; k++) { const p = spot(i + Math.random(), Math.random() - 0.5); this.puffs.push({ x: p.x, y: ground(p.x, p.z) + Math.random() * 1.2, z: p.z, age: -Math.random() * 0.3 }); } if (this.puffs.length > 40) this.puffs.splice(0, this.puffs.length - 40); }
  /** Jump straight to the state, with nothing dropping into place. */
  snap(s: State) { SECTIONS.forEach((_, i) => { for (let k = 0; k < WALL; k++) this.grow[i * WALL + k] = k < s.wall[i] ? 1 : 0; for (let k = 0; k < DOORS; k++) this.hang[i * DOORS + k] = k < s.doors[i] ? 1 : 0; }); this.parade = false; this.riderFade = 0; }

  /* ---- one frame ---- */
  frame(s: State, dt: number, clock: number, day: number, speed: number, held: boolean) {
    this.night += (this.wantNight - this.night) * Math.min(1, dt * 1.2);
    const n = this.night, arc = this.calm || held && !speed ? 0.35 : day, sunTurn = -1.1 + arc * 2.0, dip = this.calm ? 0 : Math.pow(Math.abs(arc - 0.5) * 2, 6);
    this.sun.position.set(Math.sin(sunTurn + 0.2) * -26, 27 - Math.abs(arc - 0.5) * 14, Math.cos(sunTurn) * 20 + 4);
    this.sun.intensity = (3.1 - dip * 0.8) * (1 - n) + 1.5 * n; this.sun.color.set('#fff0d2').lerp(C.set('#ffc98a'), dip * 0.6).lerp(C.set('#8fb0ff'), n);
    this.sky.intensity = 1.35 * (1 - n) + 0.85 * n; this.sky.color.set('#dcecff').lerp(C.set('#5570b8'), n); this.sky.groundColor.set('#b08a5a').lerp(C.set('#2b2c48'), n);
    this.lamps.emissiveIntensity = n * 4;
    (this.scene.fog as THREE.Fog).color.set('#e9d9bd').lerp(C.set('#1d2546'), n);
    this.canvas.style.setProperty('--night', n.toFixed(3));

    // Stones drop into place one after another.
    const quick = Math.min(1, dt * 7);
    for (let i = 0; i < this.blocks.length; i++) {
      const sec = Math.floor(i / WALL), k = i % WALL, want = k < s.wall[sec] ? 1 : 0, g = this.grow[i];
      if (g !== want) this.grow[i] = Math.abs(want - g) < 0.01 ? want : g + (want - g) * quick * (k % 3 === 0 ? 0.7 : 1);
      const v = this.grow[i], b = this.blocks[i], z = v < 0.02 ? 0.0001 : 1;
      place(this.walls, i, b.x, b.y + (1 - v) * 1.4, b.z, b.w * z * Math.min(1, v * 1.6), b.h * z, b.d * z, b.ry + (1 - v) * 0.5);
    }
    this.plank.forEach((p, i) => { const j = p.s * DOORS + p.k, want = p.k < s.doors[p.s] ? 1 : 0; this.hang[j] += (want - this.hang[j]) * quick; const v = this.hang[j], b = p.b; place(this.planks, i, b.x, b.y - (1 - v) * b.h * 0.5, b.z, b.w * (v < 0.02 ? 0.0001 : 1), b.h * Math.max(v, 0.0001), b.d, b.ry); });
    this.topOf.forEach((t, i) => { const full = complete(s, t.s); this.tops.setMatrixAt(i, full ? t.m : M.makeScale(0, 0, 0)); });
    const cleared = SECTIONS.map((_, i) => progress(s, i));
    this.heaps.forEach((h, i) => this.rubble.setMatrixAt(i, h.order > cleared[h.s] * 1.15 ? h.m : M.makeScale(0, 0, 0)));
    const y = spot(YARD, 2.05), w = spot(WOOD, 2.1), gy = ground(y.x, y.z), gw = ground(w.x, w.z);
    for (let i = 0; i < 60; i++) { const l = i < 30 ? 0 : i < 48 ? 1 : 2, j = l === 0 ? i : l === 1 ? i - 30 : i - 48, across = [6, 5, 4][l], show = i < s.stone ? 1 : 0.0001; place(this.yard, i, y.x + ((j % across) - (across - 1) / 2) * 0.33, gy + 0.1 + l * 0.21, y.z + (Math.floor(j / across) - [2, 1.3, 1][l]) * 0.27, 0.3 * show, 0.2 * show, 0.24 * show, 0.1 * ((i * 7) % 3)); }
    for (let i = 0; i < 30; i++) { const l = i < 12 ? 0 : i < 22 ? 1 : 2, j = i - [0, 12, 22][l]; place(this.logs, i, w.x, gw + 0.1 + l * 0.17, w.z + (j - [5.5, 4.5, 3.5][l]) * 0.17, i < s.timber ? 1 : 0.0001, undefined, undefined, 0.02 * ((i * 5) % 3)); }

    this.walk(s, dt, clock, speed);
    this.ride(s, dt, clock, day);
    let j = 0; for (const p of this.puffs) { p.age += dt; const a = Math.max(0, p.age), k = a > 1.4 ? 0.0001 : 0.1 + a * 0.4; place(this.dust, j++, p.x, p.y + a * 0.5, p.z, k * (a > 0.9 ? Math.max(0.01, (1.4 - a) * 2) : 1)); } while (j < 40) place(this.dust, j++, 0, -9, 0, 0.0001);
    this.puffs = this.puffs.filter((p) => p.age < 1.4);
    for (const m of [this.walls, this.planks, this.tops, this.rubble, this.yard, this.logs, this.dust]) m.instanceMatrix.needsUpdate = true;

    const f = this.fly;
    if (f) { f.k = Math.min(1, f.k + dt / f.time); const e = f.k * f.k * (3 - 2 * f.k); this.controls.target.lerpVectors(f.a, f.b, e); const p = new THREE.Spherical().setFromVector3(this.out.copy(f.from).sub(f.a)), q = new THREE.Spherical().setFromVector3(this.out.copy(f.to).sub(f.b)); let turn = q.theta - p.theta; if (turn > Math.PI) turn -= 2 * Math.PI; if (turn < -Math.PI) turn += 2 * Math.PI; const o = new V().setFromSphericalCoords(THREE.MathUtils.lerp(p.radius, q.radius, e), THREE.MathUtils.lerp(p.phi, q.phi, e), p.theta + turn * e); this.camera.position.copy(this.controls.target).add(o); this.camera.lookAt(this.controls.target); if (f.k === 1) { this.fly = null; this.controls.enabled = true; } }
    else this.controls.update();
    this.gl.render(this.scene, this.camera);
    // On a slow phone, draw fewer pixels.
    if (++this.frames > 40 && this.slow < 2 && dt > 0.034 && dt < 0.2 && !document.hidden) { if ((this.slow += 0.012) >= 1.5) { this.slow = 2; this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; this.resize(); } }
  }

  private walk(s: State, dt: number, clock: number, speed: number) {
    const pace = dt * (0.55 + 0.35 * Math.max(1, speed)) * (speed || this.parade ? 1 : 0.8);
    this.people.forEach((p, i) => {
      const w = s.workers[p.who], k = i % 4, j = w.job; let guard = false; p.busy = false;
      const off = (k - 1.5) * 0.19;
      if (this.parade) {
        const right = p.who % 2 === 0, order = Math.floor(p.who / 2) * 4 + k, along = Math.min(5.5, Math.max(0, clock * 0.42 - order * 0.11));
        p.t = wrap(right ? 6.5 + along : 6.5 - along); p.r = 0; p.goalT = p.t; p.goalR = 0;
      } else {
        let t = FAMILIES[p.who]?.home ?? 0, r = HOME_R; const home = t + 0.5;
        if (w.away) { t = 5.5; r = -7 - k * 0.4; }
        else if (w.asleep || j.kind === 'rest') { t = home + off * 0.8; r = HOME_R + 0.3 + (k % 2) * 0.35; }
        else if (j.kind === 'build') {
          t = j.at + 0.5 + off; r = 0.78; p.busy = true;
          if (k === 0 && p.who !== NEHEMIAH) { if (p.out) { t = YARD + 0.1; r = 1.35; } p.busy = !p.out; }
          guard = s.spears;
        } else if (j.kind === 'watch') { t = j.at + 0.5 + off * 1.2; r = -1.05; guard = true; }
        else if (j.kind === 'pray') { t = 11.35; r = 2.6; }
        else if (j.kind === 'clear') { t = p.out ? wrap(home + (k - 1.5) * 0.7) : YARD + off * 0.7; r = p.out ? -0.55 : 1.4; }
        else if (j.kind === 'timber') { t = p.out ? FOREST + off * 0.8 : WOOD + off * 0.8; r = p.out ? -4.2 : 1.45; }
        p.goalT = wrap(t); p.goalR = r;
        let dT = p.goalT - p.t; if (dT > 6) dT -= 12; if (dT < -6) dT += 12;
        const lane = 1.3 + (i % 3) * 0.12, stepT = pace * 0.62, stepR = pace * 2.1;
        const go = (want: number) => { const d = want - p.r; p.r += Math.sign(d) * Math.min(Math.abs(d), stepR); return Math.abs(want - p.r) < 0.01; };
        if (Math.abs(dT) > 0.6 && Math.abs(p.r - lane) > 0.03) go(lane);
        else if (Math.abs(dT) > 0.01) { p.t = wrap(p.t + Math.sign(dT) * Math.min(Math.abs(dT), stepT)); if (Math.abs(dT) < 0.6) go(p.goalR); }
        else if (go(p.goalR)) {
          const hauls = j.kind === 'clear' || j.kind === 'timber' || (j.kind === 'build' && k === 0);
          if (hauls && !w.asleep && !w.away && clock > p.next) { p.out = !p.out; p.next = clock + 0.5 + k * 0.25; const store = j.kind === 'build'; p.carry = store ? (p.out ? 0 : 1) : p.out ? 0 : j.kind === 'timber' ? 2 : 1; }
          if (!hauls) p.carry = 0;
        }
      }
      const at = spot(p.t, p.r), moved = Math.hypot(at.x - p.x, at.z - p.z), still = moved < 0.0008;
      if (!still && moved < 2) { const want = Math.atan2(at.x - p.x, at.z - p.z); let d = want - p.face; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; p.face += d * Math.min(1, dt * 10); }
      else if (still) { const e = spot(p.t, p.r + (guard && j.kind === 'watch' ? -1 : p.busy ? -1 : 1)); p.face += (Math.atan2(e.x - at.x, e.z - at.z) - p.face) * Math.min(1, dt * 4); }
      p.x = at.x; p.z = at.z;
      const lift = this.parade ? COURSES * RISE + 0.02 : 0, hop = this.calm ? 0 : still ? 0 : Math.abs(Math.sin(clock * 9 + p.phase)) * 0.06, work = still && p.busy && !this.calm ? Math.max(0, Math.sin(clock * 6 + p.phase)) * 0.38 : 0, lie = still && (w.asleep || j.kind === 'rest') && !this.parade ? 1 : 0, kneel = still && j.kind === 'pray' && !this.parade ? 0.72 : 1, sing = this.parade ? Math.sin(clock * 5 + p.phase) * 0.08 : 0;
      const gy = ground(p.x, p.z) + hop + lift, big = p.who === NEHEMIAH ? 1.42 : 1.18;
      for (const m of [this.robes, this.heads]) place(m, i, p.x, gy + lie * 0.12, p.z, big, big * kneel, big, p.face, work + lie * 1.45, sing);
      const fire0 = this.parade && i % 2 === 0;
      place(this.spears, i, p.x, gy, p.z, (guard && !this.parade) || fire0 ? 1.15 : p.who === NEHEMIAH && !lie ? 1.1 : 0.0001, undefined, undefined, p.face);
      const fire = fire0; place(this.flames, i, p.x + Math.cos(p.face) * 0.2, gy + 1.12, p.z - Math.sin(p.face) * 0.2, fire ? 1 : 0.0001, fire ? 1.5 + (this.calm ? 0 : Math.sin(clock * 11 + i) * 0.25) : 0.0001, fire ? 1 : 0.0001);
      const lead = [0, 4, 16, 20].indexOf(i); if (lead >= 0) { this.torches[lead].intensity = this.parade ? 9 * this.night : 0; this.torches[lead].position.set(p.x, gy + 1.3, p.z); }
      const load = p.carry && !still ? 1 : 0.0001;
      place(this.loads, i, p.x, gy + 0.74, p.z, (p.carry === 2 ? 0.12 : 0.26) * load, (p.carry === 2 ? 0.12 : 0.18) * load, (p.carry === 2 ? 0.85 : 0.22) * load, p.face); this.loads.setColorAt(i, C.set(p.carry === 2 ? '#94643c' : '#e8d3a8'));
    });
    for (const m of [this.robes, this.heads, this.spears, this.loads, this.flames]) m.instanceMatrix.needsUpdate = true;
    if (this.loads.instanceColor) this.loads.instanceColor.needsUpdate = true;
    if (this.picked >= 0 && !this.parade) { const l = this.people.filter((p) => p.who === this.picked), x = l.reduce((a, p) => a + p.x, 0) / l.length, z = l.reduce((a, p) => a + p.z, 0) / l.length, far = Math.max(0.55, ...l.map((p) => Math.hypot(p.x - x, p.z - z) + 0.4)); this.glow.visible = far < 4; this.glow.position.set(x, ground(x, z) + 0.06, z); this.glow.scale.setScalar(far + (this.calm ? 0 : Math.sin(clock * 4) * 0.05)); } else this.glow.visible = false;
  }

  private ride(s: State, dt: number, clock: number, day: number) {
    if (s.raid) { this.riderAt = s.raid.at; this.riderFade = 1; } else this.riderFade = Math.max(0, this.riderFade - dt * 0.45);
    this.riders.visible = this.riderFade > 0;
    if (!this.riders.visible) return;
    const left = s.raid ? Math.max(0, s.raid.day - s.day + 1 - day) / 3 : 1 - this.riderFade, r = -(2.1 + left * 8.2), p = spot(this.riderAt + 0.5, r), q = spot(this.riderAt + 0.5, r + 1), away = s.raid ? 0 : Math.PI;
    this.riders.position.set(p.x, 0, p.z); this.riders.rotation.y = Math.atan2(q.x - p.x, q.z - p.z) + away;
    this.riders.children.forEach((g) => { this.out.copy(g.position).applyAxisAngle(UP, this.riders.rotation.y).add(this.riders.position); g.position.y = ground(this.out.x, this.out.z) + (this.calm ? 0 : Math.abs(Math.sin(clock * 8 + g.userData.k)) * 0.09); });
  }
}
function softDisc() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 20, 64, 64, 64);
  g.addColorStop(0, '#4a321fa0'); g.addColorStop(0.5, '#4a321f55'); g.addColorStop(1, '#4a321f00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
