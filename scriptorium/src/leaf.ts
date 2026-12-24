/** Gold leaf that catches the light. */
import type { Page } from './page';
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let grain: HTMLCanvasElement | null = null;
function crumple() { if (grain) return grain; const c = (grain = canvas(256, 256)), x = c.getContext('2d')!; for (let i = 0; i < 900; i++) { const a = Math.random() * 6.3, l = 6 + Math.random() * 34, px = Math.random() * 256, py = Math.random() * 256; x.strokeStyle = Math.random() > 0.5 ? `rgba(255,248,200,${Math.random() * 0.16})` : `rgba(96,54,0,${Math.random() * 0.14})`; x.lineWidth = 0.5 + Math.random() * 2.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } return c; }
export class Leaf {
  readonly laid: HTMLCanvasElement; private a: HTMLCanvasElement; private bole: HTMLCanvasElement; private edge: HTMLCanvasElement; private spots: number[] = []; private done: Uint8Array;
  constructor(readonly page: Page, all = false, from?: HTMLCanvasElement) {
    const { w, h } = page; this.laid = canvas(w, h); this.a = canvas(w, h); this.bole = canvas(w, h); this.edge = canvas(w, h); const l = this.laid.getContext('2d')!;
    if (all) { l.fillStyle = '#fff'; l.fillRect(0, 0, w, h); } else if (from) l.drawImage(from, 0, 0, w, h);
    const tint = (c: HTMLCanvasElement, col: string) => { const x = c.getContext('2d')!; x.drawImage(page.gold, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); };
    tint(this.bole, '#cf8f78');
    // A raised edge: light above, shade below.
    const d = Math.max(1, w / 900), e = this.edge.getContext('2d')!, t = canvas(w, h); tint(t, '#fff9d8'); e.drawImage(t, -d, -d); tint(t, '#fff'); e.globalCompositeOperation = 'destination-out'; e.drawImage(page.gold, 0, 0); const s = canvas(w, h); tint(s, '#5a3200'); const sx = s.getContext('2d')!; sx.globalCompositeOperation = 'destination-out'; sx.drawImage(page.gold, -d * 1.6, -d * 1.6); e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, w, h); e.globalAlpha = 0.55; e.drawImage(s, 0, 0);
    const n = 150, small = canvas(n, Math.round((n * h) / w)), m = small.getContext('2d', { willReadFrequently: true })!; m.drawImage(page.gold, 0, 0, small.width, small.height); const px = m.getImageData(0, 0, small.width, small.height).data; for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 90) this.spots.push(i / 4); this.done = new Uint8Array(this.spots.length); this.cols = small.width; if (all) this.done.fill(1); else if (from) { m.clearRect(0, 0, small.width, small.height); m.drawImage(from, 0, 0, small.width, small.height); const q = m.getImageData(0, 0, small.width, small.height).data; this.spots.forEach((p, i) => { if (q[p * 4 + 3] > 90) this.done[i] = 1; }); }
  }
  private cols: number;
  /** Press a piece of leaf down. Places are parts of the page, 0 to 1. */
  rub(x0: number, y0: number, x1: number, y1: number, size: number) {
    const { w, h } = this.page, l = this.laid.getContext('2d')!, r = size * w; l.strokeStyle = l.fillStyle = '#fff'; l.lineCap = 'round'; l.lineWidth = r * 2; l.beginPath(); l.moveTo(x0 * w, y0 * h); l.lineTo(x1 * w + 0.01, y1 * h); l.stroke(); for (let i = 0; i < 5; i++) { const a = Math.random() * 6.3; l.beginPath(); l.arc(x1 * w + Math.cos(a) * r, y1 * h + Math.sin(a) * r, r * (0.12 + Math.random() * 0.22), 0, 7); l.fill(); }
    const tall = Math.round((this.cols * h) / w), ax = x0 * this.cols, ay = y0 * tall, bx = x1 * this.cols, by = y1 * tall, R = size * this.cols + 0.6, dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1; this.spots.forEach((p, i) => { if (this.done[i]) return; const px = p % this.cols, py = Math.floor(p / this.cols), t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)); if (Math.hypot(px - ax - dx * t, py - ay - dy * t) < R) this.done[i] = 1; });
  }
  get share() { let n = 0; for (const d of this.done) n += d; return this.spots.length ? n / this.spots.length : 1; }
  fill() { const l = this.laid.getContext('2d')!; l.fillStyle = '#fff'; l.fillRect(0, 0, this.laid.width, this.laid.height); this.done.fill(1); }
  /** light: where the light is, 0 to 1 across and down. */
  paint(c: CanvasRenderingContext2D, light: { x: number; y: number }, w = this.page.w, h = this.page.h) {
    const P = this.page, a = this.a.getContext('2d')!, W = P.w, H = P.h; a.globalCompositeOperation = 'source-over'; const o = (light.x * 0.75 + light.y * 0.5) % 1, g = a.createLinearGradient(-W * 0.3, -H * 0.1, W * 1.1, H * 1.05), stops: [number, string][] = []; for (let k = -1; k < 5; k++) for (const [t, col] of [[0, '#a8701a'], [0.32, '#dca638'], [0.46, '#ffe79a'], [0.52, '#fffbe0'], [0.6, '#f0c552'], [0.86, '#c08a26']] as [number, string][]) stops.push([(k + t + o) / 3.4, col]); for (const [t, col] of stops) if (t >= 0 && t <= 1) g.addColorStop(t, col); a.fillStyle = g; a.fillRect(0, 0, W, H); a.fillStyle = a.createPattern(crumple(), 'repeat')!; a.fillRect(0, 0, W, H); a.drawImage(this.edge, 0, 0); a.globalCompositeOperation = 'destination-in'; a.drawImage(P.gold, 0, 0); a.drawImage(this.laid, 0, 0);
    c.drawImage(P.colour, 0, 0, w, h); c.drawImage(this.bole, 0, 0, w, h); c.drawImage(this.a, 0, 0, w, h); c.drawImage(P.over, 0, 0, w, h);
  }
}
