/** Wool on linen. Every picture in the game is sewn here, stitch by stitch, when it opens. */
export type P = [number, number];
export const WOOL = { linen: '#eadfc4', dark: '#2b2a33', red: '#b2452d', blue: '#2f6470', navy: '#2a3b55', sage: '#83935c', olive: '#55623c', gold: '#d09c35', buff: '#c79f66', skin: '#c8956a', brown: '#6d4630', wool: '#f4ead2', ruddy: '#8a3b20', iron: '#7c8488' } as const;
export type Wool = keyof typeof WOOL;
let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** A smooth line through points. */
function curve(p: P[], closed: boolean, sharp: boolean): Path2D {
  const q = new Path2D(), n = p.length;
  q.moveTo(...p[0]);
  if (sharp) p.slice(1).forEach((a) => q.lineTo(...a));
  else for (let i = 0; i < (closed ? n : n - 1); i++) {
    const at = (k: number) => (closed ? p[(k + n) % n] : p[Math.max(0, Math.min(n - 1, k))]), a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    q.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (closed) q.closePath();
  return q;
}
export class Pen {
  constructor(readonly c: CanvasRenderingContext2D, /** Only the drawn outline, for scenes not sewn yet. */ readonly bare = false) { c.lineCap = c.lineJoin = 'round'; }
  /** Laid wool: long threads side by side, held down by small ones across. */
  private lay(path: Path2D, colour: string, turn: number, box: [number, number, number, number]) {
    const c = this.c; if (this.bare) return;
    c.save(); c.clip(path); c.fillStyle = colour; c.fillRect(box[0] - 9, box[1] - 9, box[2] - box[0] + 18, box[3] - box[1] + 18);
    const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, R = Math.hypot(box[2] - box[0], box[3] - box[1]) / 2 + 6;
    c.translate(cx, cy); c.rotate(turn);
    for (let y = -R; y < R; y += 2.1) { const v = rnd(); c.strokeStyle = v > 0.5 ? `rgba(255,245,220,${0.05 + (v - 0.5) * 0.3})` : `rgba(20,14,20,${0.04 + (0.5 - v) * 0.3})`; c.lineWidth = 1.15; c.beginPath(); c.moveTo(-R, y); c.lineTo(R, y + (rnd() - 0.5)); c.stroke(); }
    c.strokeStyle = 'rgba(20,14,20,.17)'; c.lineWidth = 1; for (let x = -R; x < R; x += 8.5) { c.beginPath(); c.moveTo(x, -R); c.lineTo(x + 1.5, R); c.stroke(); }
    c.restore();
  }
  /** Stem stitch: a line that looks like twisted thread. */
  stitch(path: Path2D, colour: string = WOOL.dark, w = 3) {
    const c = this.c; c.save(); c.strokeStyle = this.bare ? 'rgba(90,74,52,.55)' : colour; c.lineWidth = this.bare ? 1.4 : w;
    if (this.bare) c.setLineDash([5, 4]); c.stroke(path);
    if (!this.bare && w > 1.6) { c.setLineDash([3.2, 3.4]); c.lineWidth = w * 0.36; c.strokeStyle = 'rgba(255,240,210,.3)'; c.stroke(path); }
    c.restore();
  }
  shape(p: P[], wool: Wool | null, o: { turn?: number; sharp?: boolean; line?: Wool | null; w?: number } = {}) {
    const path = curve(p, true, !!o.sharp), xs = p.map((a) => a[0]), ys = p.map((a) => a[1]);
    if (wool) this.lay(path, WOOL[wool], o.turn ?? 1.2, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
    if (o.line !== null) this.stitch(path, WOOL[o.line ?? 'dark'], o.w ?? 2.8);
    return this;
  }
  line(p: P[], wool: Wool = 'dark', w = 2.8, sharp = false) { this.stitch(curve(p, false, sharp), WOOL[wool], w); return this; }
  /** An arm or a leg. */
  limb(p: P[], w: number, wool: Wool, sharp = false) {
    const path = curve(p, false, sharp), c = this.c; c.save(); c.lineWidth = w + 5; c.strokeStyle = this.bare ? 'rgba(90,74,52,.55)' : WOOL.dark; c.stroke(path);
    c.lineWidth = this.bare ? w + 2.4 : w; c.strokeStyle = this.bare ? WOOL.linen : WOOL[wool]; c.stroke(path);
    if (!this.bare) { c.setLineDash([2, 3]); c.lineWidth = w; c.lineCap = 'butt'; c.strokeStyle = 'rgba(20,14,20,.13)'; c.stroke(path); }
    c.restore(); return this;
  }
  round(x: number, y: number, rx: number, ry: number, wool: Wool | null, o: { turn?: number; line?: Wool | null; w?: number } = {}) { return this.shape(Array.from({ length: 12 }, (_, i): P => [x + Math.cos((i / 12) * 6.283) * rx, y + Math.sin((i / 12) * 6.283) * ry]), wool, o); }
  dot(x: number, y: number, r: number, wool: Wool = 'dark') { const c = this.c; c.fillStyle = this.bare ? 'rgba(90,74,52,.55)' : WOOL[wool]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); return this; }
  words(t: string, x: number, y: number, size: number, wool: Wool = 'navy', width = 800) {
    const c = this.c; c.save(); c.font = `${size}px "Uncial Antiqua"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = this.bare ? 1 : 1.2;
    if (this.bare) { c.strokeStyle = 'rgba(90,74,52,.6)'; c.strokeText(t, x, y, width); } else {
      c.fillStyle = WOOL[wool]; c.fillText(t, x, y, width); c.globalCompositeOperation = 'source-atop';
      c.strokeStyle = 'rgba(255,240,210,.22)'; for (let k = x - width / 2 - size; k < x + width / 2; k += 3.4) { c.beginPath(); c.moveTo(k, y - size / 2); c.lineTo(k + size * 0.5, y + size / 2); c.stroke(); }
      c.globalCompositeOperation = 'source-over'; }
    c.restore(); return this;
  }
  move(x: number, y: number, s: number, f: () => void, flip = false) { this.c.save(); this.c.translate(x, y); this.c.scale(flip ? -s : s, s); f(); this.c.restore(); return this; }
}

/* ---- the figures. Each stands on y = 0 and faces right, except the Philistines. ---- */
const eye = (p: Pen, x: number, y: number, d = 1) => { p.shape([[x - 4.5, y], [x, y - 3], [x + 5, y], [x, y + 2.6]], 'wool', { w: 1.6 }); p.dot(x + 0.8 * d, y - 0.2, 1.7); };
const FIG = {
  david(p: Pen) {
    p.limb([[-6, -56], [-14, -30], [-20, -6]], 9, 'skin').limb([[-20, -5], [-8, -3]], 6, 'brown');
    p.limb([[8, -56], [12, -30], [10, -6]], 9, 'skin').limb([[10, -5], [23, -3]], 6, 'brown');
    p.limb([[-10, -94], [-24, -78], [-14, -62]], 8, 'skin');
    p.shape([[-13, -104], [13, -105], [16, -84], [23, -48], [2, -43], [-21, -48], [-14, -82]], 'red', { turn: 1.45 });
    p.line([[-20, -51], [2, -46], [22, -51]], 'gold', 3.4).line([[-15, -74], [1, -70], [17, -75]], 'navy', 4.5);
    p.line([[-8, -103], [12, -72]], 'brown', 4).shape([[8, -76], [24, -76], [26, -62], [16, -56], [6, -62]], 'buff', { turn: 0.2 });
    p.shape([[-10, -134], [0, -141], [13, -136], [15, -127], [21, -121], [15, -117], [13, -110], [2, -107], [-9, -113]], 'skin', { turn: 0.3 });
    p.shape([[-13, -112], [-18, -128], [-12, -146], [4, -152], [17, -145], [18, -134], [6, -137], [-3, -130], [-4, -116]], 'ruddy', { turn: 0.9 });
    p.line([[-16, -133], [2, -140], [18, -137]], 'gold', 3.6); eye(p, 9, -127); p.line([[10, -114], [15, -114]], 'dark', 1.8);
  },
  arm(p: Pen) { p.limb([[0, 0], [15, -9], [30, -20]], 8, 'skin').limb([[0, 0], [9, -5]], 11, 'red').dot(31, -21, 5, 'skin'); },
  armour(p: Pen) {
    p.shape([[-20, -108], [19, -109], [24, -80], [30, -40], [2, -34], [-28, -40], [-22, -82]], 'iron', { turn: 0.2 }); scales(p, -17, -98, 36, 54);
    p.shape([[-23, -112], [-24, -136], [-10, -156], [8, -158], [24, -146], [26, -130], [14, -132], [10, -122], [6, -106], [-8, -104]], 'gold', { turn: 0.6 }); p.line([[-22, -132], [24, -132]], 'brown', 3).line([[0, -157], [2, -172], [-14, -178]], 'red', 6); p.dot(16, -126, 2.2);
  },
  goliath(p: Pen) {
    p.limb([[12, -100], [16, -56], [18, -10]], 17, 'skin').limb([[18, -8], [0, -5]], 10, 'brown').shape([[6, -66], [26, -66], [27, -16], [10, -16]], 'gold', { turn: 0.1 });
    p.limb([[-16, -100], [-18, -56], [-20, -10]], 17, 'skin').limb([[-20, -8], [-40, -5]], 10, 'brown').shape([[-29, -66], [-8, -66], [-10, -16], [-30, -16]], 'gold', { turn: 0.1 });
    p.shape([[-32, -108], [34, -110], [42, -72], [4, -64], [-38, -72]], 'red', { turn: 1.5 }); for (let i = -3; i < 4; i++) p.line([[i * 10, -105], [i * 11.5, -70]], 'dark', 1.8);
    p.shape([[-28, -204], [28, -206], [40, -170], [38, -104], [0, -97], [-37, -104], [-36, -168]], 'gold', { turn: 0.1 }); scales(p, -29, -196, 62, 86); p.line([[-37, -118], [0, -110], [38, -118]], 'brown', 6);
    p.limb([[24, -194], [44, -160], [30, -132]], 15, 'skin');
    p.shape([[17, -238], [2, -245], [-14, -240], [-17, -230], [-26, -222], [-17, -217], [-15, -204], [2, -197], [16, -204], [20, -220]], 'skin', { turn: 0.3 });
    p.shape([[-18, -214], [-22, -196], [-6, -180], [14, -188], [21, -222], [12, -218], [2, -208], [-10, -211]], 'dark', { turn: 1.3 });
    p.shape([[-17, -243], [-14, -256], [2, -264], [20, -256], [27, -234], [21, -214], [14, -222], [12, -240]], 'gold', { turn: 0.5 });
    for (let i = 0; i < 7; i++) p.line([[-13 + i * 6, -258 - Math.sin((i / 6) * 3.1) * 7], [-17 + i * 7.4, -290 - Math.sin((i / 6) * 3.1) * 6]], i % 2 ? 'navy' : 'red', 5.5);
    p.line([[-16, -251], [3, -258], [24, -247]], 'red', 4); eye(p, -11, -226, -1); p.line([[-19, -233], [-6, -231]], 'dark', 3);
  },
  spear(p: Pen) { p.limb([[-6, 128], [6, -150]], 7, 'brown', true); for (let y = -120; y < 120; y += 26) p.line([[-4 - y * 0.043, y], [4 - y * 0.043, y - 5]], 'gold', 2.4); p.shape([[6, -206], [17, -166], [7, -148], [-4, -166]], 'iron', { sharp: true }); p.limb([[28, -44], [16, -24], [0, -10]], 14, 'skin').dot(0, -9, 8, 'skin'); },
  bearer(p: Pen) {
    p.limb([[8, -56], [13, -28], [16, -6]], 9, 'skin').limb([[16, -5], [4, -3]], 6, 'brown').limb([[-6, -56], [-10, -28], [-10, -6]], 9, 'skin').limb([[-10, -5], [-22, -3]], 6, 'brown');
    p.shape([[-14, -106], [13, -106], [20, -50], [0, -44], [-20, -50]], 'blue', { turn: 1.4 }).line([[-19, -54], [0, -49], [19, -54]], 'gold', 3);
    p.shape([[10, -134], [0, -139], [-10, -135], [-12, -128], [-18, -122], [-12, -118], [-10, -110], [0, -107], [9, -112]], 'skin', { turn: 0.3 }).shape([[-12, -136], [-6, -148], [8, -147], [15, -134], [12, -118], [6, -126], [4, -135]], 'gold', { turn: 0.4 }); eye(p, -6, -127, -1); p.line([[-2, -148], [0, -160], [10, -164]], 'red', 5);
  },
  shield(p: Pen) { p.shape([[-11, -62], [4, -66], [12, -40], [13, 0], [12, 40], [4, 66], [-11, 62], [-17, 30], [-18, 0], [-17, -30]], 'red', { turn: 1.5, w: 4 }).line([[-14, -34], [10, -36]], 'gold', 4).line([[-14, 34], [10, 36]], 'gold', 4).round(-3, 0, 9, 13, 'gold', { turn: 0.4 }); },
  lion(p: Pen) {
    p.line([[-58, -52], [-86, -62], [-92, -92], [-74, -102]], 'dark', 8).line([[-58, -52], [-86, -62], [-92, -92], [-74, -102]], 'gold', 4).shape([[-78, -96], [-64, -106], [-58, -98], [-68, -92]], 'red');
    p.limb([[-44, -38], [-58, -20], [-50, -4]], 10, 'buff').limb([[30, -36], [38, -18], [32, -4]], 10, 'buff');
    p.shape([[-64, -58], [-40, -72], [0, -66], [36, -74], [52, -54], [40, -30], [0, -34], [-40, -26], [-62, -36]], 'gold', { turn: 0.15 });
    p.limb([[-50, -38], [-40, -20], [-44, -4]], 11, 'gold').limb([[-44, -4], [-34, -3]], 7, 'gold').limb([[36, -40], [54, -22], [62, -6]], 11, 'gold').limb([[62, -5], [73, -4]], 7, 'gold');
    const mane: P[] = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283, r = i % 2 ? 38 : 29; return [50 + Math.cos(a) * r * 0.9, -66 + Math.sin(a) * r]; }); p.shape(mane, 'red', { turn: 0.8 });
    p.shape([[34, -80], [50, -88], [66, -80], [82, -66], [82, -56], [68, -48], [48, -46], [36, -58]], 'buff', { turn: 0.2 }).shape([[36, -84], [34, -96], [46, -90]], 'gold'); eye(p, 60, -71); p.shape([[78, -68], [85, -65], [81, -59]], 'dark').line([[80, -56], [70, -53], [62, -57]], 'dark', 2);
  },
  bear(p: Pen) {
    p.limb([[-46, -40], [-54, -22], [-52, -6]], 18, 'olive').limb([[32, -40], [38, -20], [36, -6]], 18, 'olive');
    p.shape([[-74, -44], [-66, -80], [-30, -96], [10, -92], [40, -100], [62, -90], [70, -74], [90, -66], [90, -55], [66, -48], [46, -40], [0, -26], [-50, -24]], 'brown', { turn: 0.3 });
    p.limb([[-34, -36], [-32, -18], [-34, -6]], 19, 'brown').limb([[-34, -5], [-20, -4]], 10, 'brown').limb([[46, -44], [54, -22], [56, -6]], 19, 'brown').limb([[56, -5], [70, -4]], 10, 'brown');
    p.shape([[34, -98], [30, -112], [44, -112], [50, -99]], 'brown', { turn: 0.6 }).shape([[66, -76], [90, -66], [90, -55], [70, -51], [60, -62]], 'buff', { turn: 0.2 }); eye(p, 60, -80); p.dot(89, -62, 4.5).line([[88, -55], [76, -56]], 'dark', 2); for (const x of [16, 22, 28]) p.line([[x - 60, -82], [x - 66, -66]], 'dark', 1.6);
  },
  sheep(p: Pen) {
    for (const x of [-20, -10, 12, 21]) p.limb([[x, -22], [x + 1, -4]], 5, 'brown');
    const w: P[] = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.283, k = i % 2 ? 1.08 : 0.94; return [-1 + Math.cos(a) * 32 * k, -34 + Math.sin(a) * 18 * k]; }); p.shape(w, 'wool', { turn: 0.5 });
    for (const [x, y] of [[-18, -36], [-3, -42], [-6, -28], [11, -35]]) p.line([[x - 4, y + 2], [x - 1, y - 4], [x + 5, y - 1], [x + 2, y + 4], [x, y + 1]], 'buff', 2);
    p.shape([[24, -54], [34, -60], [46, -50], [50, -42], [42, -37], [28, -40]], 'brown', { turn: 0.4 }).shape([[26, -56], [16, -58], [22, -49]], 'brown'); p.dot(38, -50, 2.2, 'wool').dot(38.5, -50, 1.2);
  },
  gourd(p: Pen) { p.round(0, 0, 19, 17, 'gold', { turn: 1.5 }).line([[-7, -15], [-11, 0], [-7, 15]], 'red', 2).line([[7, -15], [11, 0], [7, 15]], 'red', 2).line([[0, -16], [2, -26], [9, -28]], 'olive', 5); },
  stone(p: Pen) { p.round(0, 0, 8, 7, 'iron', { turn: 0.4, w: 2.4 }); },
  smooth(p: Pen) { p.round(0, 0, 19, 15, 'wool', { turn: 0.3 }).line([[-9, -5], [0, -8], [8, -6]], 'iron', 2); },
  smooth2(p: Pen) { p.round(0, 0, 17, 17, 'buff', { turn: 0.9 }).line([[-8, -6], [0, -9], [8, -7]], 'wool', 2); },
  rough(p: Pen) { p.shape([[-20, 6], [-13, -12], [-4, -7], [5, -18], [12, -6], [21, -3], [13, 13], [2, 8], [-9, 16]], 'wool', { sharp: true, turn: 0.3 }).line([[-4, -7], [2, 8]], 'iron', 2); },
  rough2(p: Pen) { p.shape([[-18, -10], [0, -17], [19, -13], [12, 0], [19, 12], [-2, 16], [-20, 13], [-12, 2]], 'buff', { sharp: true, turn: 0.9 }).line([[12, 0], [-2, 3], [-12, 2]], 'brown', 2); },
  rock(p: Pen) { p.shape([[-66, 0], [-58, -48], [-40, -70], [-22, -110], [2, -122], [24, -104], [38, -64], [60, -42], [68, 0]], 'iron', { turn: 0.5 }).line([[-22, -108], [-14, -64], [-28, -26]], 'dark', 2).line([[24, -100], [16, -60], [36, -22]], 'dark', 2).shape([[-78, 2], [-70, -26], [-48, -32], [-32, 2]], 'buff', { turn: 1 }); },
  saul(p: Pen) {
    p.shape([[-40, 0], [-40, -88], [-30, -92], [-28, -46], [34, -46], [34, 0], [24, 0], [22, -34], [-28, -34], [-28, 0]], 'gold', { sharp: true, turn: 0.2 }).round(-35, -96, 7, 7, 'red');
    p.shape([[-24, -112], [12, -114], [20, -78], [42, -52], [40, -10], [20, -8], [16, -38], [-26, -40]], 'navy', { turn: 1.3 }).line([[-6, -112], [2, -80], [30, -50], [30, -10]], 'gold', 4);
    p.limb([[8, -104], [26, -88], [44, -96]], 10, 'blue').dot(46, -97, 5, 'skin').limb([[30, -8], [46, -4]], 7, 'red');
    p.shape([[-14, -146], [0, -152], [12, -146], [14, -138], [20, -131], [14, -127], [12, -118], [0, -114], [-12, -122]], 'skin', { turn: 0.3 }).shape([[-14, -124], [2, -128], [14, -126], [13, -108], [2, -98], [-10, -108]], 'iron', { turn: 1.4 });
    p.shape([[-16, -144], [-18, -166], [-8, -154], [0, -170], [7, -154], [16, -165], [15, -144]], 'gold', { sharp: true }); eye(p, 7, -138);
  },
  tent(p: Pen) { p.shape([[-80, 0], [-58, -66], [0, -118], [58, -66], [80, 0]], 'buff', { sharp: true, turn: 1.4 }); p.shape([[-44, 0], [-34, -84], [0, -118], [-14, 0]], 'red', { sharp: true, turn: 1.4 }).shape([[44, 0], [34, -84], [0, -118], [14, 0]], 'red', { sharp: true, turn: 1.4 }).shape([[-14, 0], [0, -74], [14, 0]], 'dark', { sharp: true }); p.line([[0, -118], [0, -142]], 'brown', 4).shape([[0, -142], [28, -134], [0, -126]], 'gold', { sharp: true }); },
  /** A tree the way the old embroiderers drew one, branches plaited together. */
  tree(p: Pen) {
    p.limb([[-6, 0], [-8, -34], [10, -62], [-10, -92], [-28, -114]], 7, 'brown').limb([[8, 0], [8, -34], [-10, -62], [12, -92], [30, -116]], 7, 'buff').limb([[2, -78], [2, -110], [0, -134]], 6, 'brown');
    for (const [x, y, a, w] of [[-34, -124, -0.6, 'sage'], [36, -126, 0.6, 'sage'], [0, -148, 0, 'olive'], [-26, -88, -1.2, 'olive'], [28, -88, 1.2, 'olive'], [-14, -138, -0.3, 'blue'], [17, -140, 0.35, 'blue']] as [number, number, number, Wool][]) { p.c.save(); p.c.translate(x, y); p.c.rotate(a); p.shape([[0, 16], [-11, 2], [-6, -14], [0, -24], [6, -14], [11, 2]], w, { turn: 1.1 }).line([[0, 14], [0, -14]], 'dark', 1.6); p.c.restore(); }
  },
  men(p: Pen) {
    for (let i = 0; i < 5; i++) { const x = i * 27; p.line([[x + 12, -20], [x + 14, -150]], 'brown', 3.4).shape([[x + 14, -168], [x + 19, -152], [x + 14, -146], [x + 9, -152]], 'iron', { sharp: true, w: 2 }); }
    for (let i = 4; i >= 0; i--) { const x = i * 27; p.limb([[x, -40], [x - 3, -4]], 7, 'skin').limb([[x + 7, -40], [x + 10, -4]], 7, 'skin'); p.shape([[x - 9, -96], [x + 13, -96], [x + 17, -40], [x - 13, -40]], (['blue', 'sage', 'navy', 'red', 'olive'] as Wool[])[i], { turn: 1.4 }); p.shape([[x - 6, -120], [x + 4, -124], [x + 12, -119], [x + 17, -110], [x + 11, -100], [x - 4, -100]], 'skin').shape([[x - 9, -112], [x - 6, -126], [x + 4, -132], [x + 14, -122], [x + 12, -117], [x, -118]], 'buff'); p.dot(x + 9, -112, 1.6); p.round(x + 6, -70, 12, 15, i % 2 ? 'gold' : 'buff', { w: 2.4 }).dot(x + 6, -70, 3.5, 'red'); }
  },
  crown(p: Pen) { p.shape([[-26, 10], [-30, -16], [-14, -4], [0, -22], [14, -4], [30, -16], [26, 10]], 'gold', { sharp: true }); },
};
function scales(p: Pen, x: number, y: number, w: number, h: number) { for (let j = 0; j * 9 < h; j++) for (let i = 0; i * 9 < w; i++) { const a = x + i * 9 + (j % 2 ? 4.5 : 0), b = y + j * 9; p.line([[a, b], [a + 4.5, b + 5], [a + 9, b]], 'brown', 1.5); } }
export type Fig = keyof typeof FIG;
export const draw = (p: Pen, f: Fig, x: number, y: number, s = 1, flip = false) => p.move(x, y, s, () => FIG[f](p), flip);

/** Box round a figure, with its feet at (ax, ay). */
export const SIZE: Record<Fig, [w: number, h: number, ax: number, ay: number]> = {
  david: [80, 166, 40, 160], arm: [54, 46, 12, 34], armour: [90, 190, 44, 184], goliath: [110, 312, 56, 306], spear: [64, 350, 20, 212], bearer: [70, 176, 36, 170], shield: [44, 146, 24, 73],
  lion: [200, 122, 104, 116], bear: [190, 128, 84, 122], sheep: [100, 74, 42, 68], gourd: [52, 60, 25, 36], stone: [24, 22, 12, 11], smooth: [50, 44, 25, 22], smooth2: [50, 44, 25, 22], rough: [50, 44, 25, 22], rough2: [50, 44, 25, 22], rock: [156, 134, 82, 128], saul: [110, 184, 50, 178], tent: [172, 154, 86, 148], tree: [110, 184, 55, 178], men: [160, 180, 18, 174], crown: [70, 44, 35, 28],
};
export const SCALE = 2;
export function picture(f: Fig, bare = false): HTMLCanvasElement {
  const [w, h, ax, ay] = SIZE[f], c = document.createElement('canvas'); c.width = w * SCALE; c.height = h * SCALE;
  const x = c.getContext('2d')!; x.scale(SCALE, SCALE); seed = 11; draw(new Pen(x, bare), f, ax, ay); return c;
}

/* ---- the cloth ---- */
export const PW = 860, PH = 560, GROUND = 440, EDGE = 58;
export function linen(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; x.fillStyle = WOOL.linen; x.fillRect(0, 0, w, h); seed = 5;
  for (let i = 0; i < w; i += 2) { x.fillStyle = `rgba(${rnd() > 0.5 ? '255,250,232' : '120,96,60'},${rnd() * 0.11})`; x.fillRect(i, 0, 1, h); }
  for (let i = 0; i < h; i += 2) { x.fillStyle = `rgba(${rnd() > 0.5 ? '255,250,232' : '120,96,60'},${rnd() * 0.11})`; x.fillRect(0, i, w, 1); }
  return c;
}
/** Hills and a strip of ground, as rows of stitched waves. */
function land(p: Pen, tops: [Wool, number, number, number][]) {
  tops.forEach(([wool, y, amp, ph]) => { const pts: P[] = []; for (let x = -120; x <= PW + 120; x += 40) pts.push([x, y + Math.sin(x / 90 + ph) * amp + Math.sin(x / 37 + ph * 2) * amp * 0.3]); p.shape([...pts, [PW + 160, PH - EDGE + 60], [-160, PH - EDGE + 60]], wool, { turn: 0.12 }); for (let k = 1; k < 3; k++) p.line(pts.map(([x, b]): P => [x, b + k * 14]), k % 2 ? 'gold' : 'olive', 2); });
}
function border(p: Pen, n: number) {
  const beasts: Fig[] = ['sheep', 'lion', 'tree', 'crown', 'sheep', 'bear', 'gourd'];
  for (const top of [true, false]) {
    const y = top ? EDGE : PH - EDGE; p.line([[0, y], [PW / 2, y + 1], [PW, y]], 'navy', 4).line([[0, top ? y - 6 : y + 6], [PW, top ? y - 6 : y + 6]], 'gold', 2.4);
    for (let i = 0; i < 9; i++) { const x = (i * PW) / 9, w = PW / 9, a = top ? 6 : PH - EDGE + 12, b = top ? EDGE - 12 : PH - 6, up = (i + (top ? 0 : 1)) % 2; p.line([[x, up ? a : b], [x + 22, up ? b : a]], 'red', 4.5).line([[x + 9, up ? a : b], [x + 31, up ? b : a]], 'blue', 3); const f = beasts[(i * 3 + n * 2 + (top ? 0 : 4)) % beasts.length], s = { sheep: 0.52, lion: 0.36, tree: 0.24, crown: 0.7, bear: 0.36, gourd: 0.75 }[f as 'sheep'] ?? 0.4; draw(p, f, x + w / 2 + 16, f === 'crown' || f === 'gourd' ? (a + b) / 2 + 4 : b - 1, s, i % 2 === 0); }
  }
}
export interface Panel { words: string; back(p: Pen): void; /** The people and animals, for when nobody is playing. */ cast?(p: Pen): void }
const boy = (p: Pen, wear = false) => { draw(p, 'david', 104, 445); if (wear) draw(p, 'armour', 104, 445); p.move(104, 349, 1, () => { p.c.rotate(0.9); draw(p, 'arm', 0, 0); }); };
export const PANELS: Panel[] = [
  { words: '', back(p) { land(p, [['sage', 366, 26, 0.4], ['buff', 420, 10, 2]]); draw(p, 'tree', 90, 418, 1.05); draw(p, 'tree', 776, 424, 1.1, true); draw(p, 'sheep', 250, 444, 1); draw(p, 'sheep', 640, 450, 1.1, true); draw(p, 'david', 350, 446, 1); draw(p, 'sheep', 440, 462, 0.8, true); p.words('Five', 430, 118, 62, 'red').words('Smooth Stones', 430, 188, 76, 'navy').words('the story of David and his sling', 430, 250, 26, 'olive'); } },
  { words: 'Here David keeps the sheep', back(p) { land(p, [['sage', 372, 20, 1], ['buff', 436, 5, 0]]); draw(p, 'tree', 40, 424, 0.62); for (const [x, y] of [[330, 330], [455, 296], [580, 352], [700, 270], [800, 322]]) p.limb([[x, y + 20], [x + 2, 442]], 6, 'brown'); }, cast(p) { boy(p); for (const [x, y] of [[330, 326], [455, 292], [580, 348], [700, 266], [800, 318]]) draw(p, 'gourd', x, y); } },
  { words: 'And turns the ones that stray', back(p) { land(p, [['olive', 360, 26, 3], ['sage', 436, 5, 1]]); draw(p, 'tree', 210, 420, 0.8); p.shape([[826, 436], [842, 424], [870, 430], [870, 504], [818, 504], [834, 470]], 'navy', { turn: 1.4 }); draw(p, 'sheep', 40, 446, 0.9); }, cast(p) { boy(p); draw(p, 'sheep', 330, 446, 1, true); draw(p, 'sheep', 470, 446, 1, true); draw(p, 'sheep', 620, 446); draw(p, 'sheep', 742, 446); } },
  { words: 'There came a lion and took a lamb', back(p) { land(p, [['buff', 350, 34, 2], ['gold', 436, 5, 2]]); draw(p, 'tree', 640, 402, 0.85); draw(p, 'sheep', 44, 450, 0.9); p.shape([[720, 396], [748, 350], [790, 340], [840, 372], [872, 400], [872, 446], [720, 444]], 'iron', { turn: 0.4 }); }, cast(p) { boy(p); draw(p, 'lion', 470, 446); draw(p, 'sheep', 562, 416, 0.5); } },
  { words: 'And a bear', back(p) { land(p, [['olive', 340, 30, 0], ['sage', 436, 5, 3]]); draw(p, 'tree', 700, 398, 1); draw(p, 'tree', 806, 410, 0.85, true); draw(p, 'sheep', 40, 452, 0.9); }, cast(p) { boy(p); draw(p, 'rock', 470, 448); draw(p, 'bear', 670, 446, 1, true); draw(p, 'sheep', 578, 412, 0.5, true); } },
  { words: 'Here Saul gives David his armour', back(p) { land(p, [['buff', 380, 14, 1], ['sage', 436, 5, 4]]); draw(p, 'tent', 520, 436, 1.5); draw(p, 'tent', 800, 430, 1.2); draw(p, 'men', 620, 442, 0.9); draw(p, 'saul', 330, 442, 1, false); }, cast(p) { boy(p, true); } },
  { words: 'He chooses five stones from the brook', back(p) { land(p, [['sage', 262, 16, 2]]); p.shape([[-20, 318], [120, 306], [300, 322], [480, 306], [660, 320], [880, 306], [880, 486], [700, 480], [500, 492], [300, 480], [120, 490], [-20, 482]], 'blue', { turn: 0.05 }); for (let k = 0; k < 5; k++) p.line(Array.from({ length: 30 }, (_, i): P => [-20 + i * 32, 340 + k * 30 + (i % 2 ? 5 : -5)]), k % 2 ? 'wool' : 'navy', 2.4); draw(p, 'tree', 700, 286, 0.7); draw(p, 'tree', 60, 292, 0.66); draw(p, 'david', 380, 312, 0.95); }, cast(p) { ([['smooth', 210, 370], ['rough', 330, 420], ['smooth2', 420, 360], ['smooth', 520, 430], ['rough2', 610, 370], ['smooth2', 690, 440], ['smooth', 120, 440], ['rough', 760, 380]] as [Fig, number, number][]).forEach(([f, x, y]) => draw(p, f, x, y)); } },
  { words: 'Here Goliath comes', back(p) { land(p, [['sage', 356, 40, 1.4], ['buff', 436, 5, 1]]); draw(p, 'men', -40, 398, 0.62); draw(p, 'men', 700, 392, 0.62, false); draw(p, 'tent', 812, 372, 0.5); draw(p, 'tent', 60, 372, 0.46); }, cast(p) { boy(p); draw(p, 'goliath', 610, 446); draw(p, 'spear', 570, 298); draw(p, 'bearer', 500, 446); p.limb([[494, 350], [484, 344]], 8, 'skin'); draw(p, 'shield', 480, 340); } },
  { words: 'The battle is the LORD\u2019s', back(p) { land(p, [['sage', 372, 22, 2], ['buff', 436, 5, 0]]); draw(p, 'men', 60, 440, 0.95); draw(p, 'men', 210, 444, 0.95); draw(p, 'david', 430, 444, 1.06); draw(p, 'sheep', 500, 452, 0.9, true); draw(p, 'men', 560, 442, 0.95); draw(p, 'men', 710, 440, 0.95); } },
];
export function panel(i: number, bare: boolean, scale: number, cast = true): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = PW * scale; c.height = PH * scale; const x = c.getContext('2d')!; x.scale(scale, scale); seed = 31 + i; const p = new Pen(x, bare);
  x.save(); x.beginPath(); x.rect(0, EDGE, PW, PH - EDGE * 2); x.clip(); PANELS[i].back(p); if (cast) PANELS[i].cast?.(p); x.restore(); border(p, i);
  const t = PANELS[i].words; if (t) p.words(t, PW / 2, 92, t.length > 32 ? 32 : 36, i % 2 ? 'navy' : 'red');
  return c;
}
