import { useEffect, useRef, useState } from 'react';
import { Leaf } from './leaf';
import { draw, HEIGHT, type Spec } from './page';
import { chime, rub } from './sound';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const BRUSH = 0.066, ENOUGH = 0.9;
/** The page on the desk. Rub it to lay the gold; move or tilt to see it shine. */
export function Sheet({ spec, gilded, onGilded, onShare, leaf }: { spec: Spec; gilded: boolean; onGilded: () => void; onShare: (n: number) => void; leaf: React.MutableRefObject<Leaf | null> }) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), light = useRef({ x: 0.35, y: 0.3 }), want = useRef({ x: 0.35, y: 0.3 }), last = useRef<{ x: number; y: number } | null>(null), dirty = useRef(true), touched = useRef(0), sweep = useRef(0), told = useRef({ onGilded, onShare, gilded });
  const [size, setSize] = useState({ w: 0, h: 0 }); told.current = { onGilded, onShare, gilded };
  useEffect(() => { const el = box.current!, fit = () => { const r = el.getBoundingClientRect(), k = HEIGHT[spec.shape] / 1000, w = Math.floor(Math.min(r.width, r.height / k)); setSize({ w, h: Math.floor(w * k) }); }, o = new ResizeObserver(fit); o.observe(el); fit(); return () => o.disconnect(); }, [spec.shape]);
  const was = useRef('');
  useEffect(() => {
    if (!size.w) return; const px = Math.min(1100, Math.round(size.w * Math.min(2.5, devicePixelRatio || 1))), id = `${spec.ref}|${spec.shape}|${spec.text.length}`, old = was.current === id ? leaf.current?.laid : undefined, page = draw(spec, px), l = new Leaf(page, gilded, old); was.current = id; leaf.current = l; const c = cv.current!; c.width = page.w; c.height = page.h; dirty.current = true; told.current.onShare(l.share);
  }, [spec, size.w, size.h]);
  useEffect(() => { const l = leaf.current; if (!l) return; if (gilded) { if (l.share < 1) sweep.current = 1; l.fill(); } dirty.current = true; told.current.onShare(l.share); }, [gilded]);
  useEffect(() => {
    let raf = 0, prev = 0; const tick = (t: number) => { raf = requestAnimationFrame(tick); if (t - prev < 30 || document.hidden) return; const dt = Math.min(0.1, (t - prev) / 1000); prev = t; const l = leaf.current, c = cv.current; if (!l || !c) return;
      if (sweep.current > 0) { sweep.current = Math.max(0, sweep.current - dt / 1.6); if (!calm.matches) { want.current = { x: 1.7 - sweep.current * 1.4, y: 0.3 }; dirty.current = true; } } else if (!calm.matches && t - touched.current > 2500) want.current = { x: 0.5 + Math.sin(t / 2600) * 0.34, y: 0.4 + Math.cos(t / 3400) * 0.25 };
      const a = light.current, b = want.current, dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) + Math.abs(dy) > 0.002) { a.x += dx * 0.16; a.y += dy * 0.16; dirty.current = true; } if (dirty.current) { dirty.current = false; l.paint(c.getContext('2d')!, a); } };
    raf = requestAnimationFrame(tick); const tilt = (e: DeviceOrientationEvent) => { if (e.gamma === null || e.beta === null || calm.matches) return; touched.current = performance.now(); want.current = { x: 0.5 + e.gamma / 60, y: 0.5 + (e.beta - 45) / 80 }; }; addEventListener('deviceorientation', tilt); return () => { cancelAnimationFrame(raf); removeEventListener('deviceorientation', tilt); };
  }, []);
  const at = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  const lay = (p: { x: number; y: number }) => { const l = leaf.current, f = last.current ?? p; if (!l || told.current.gilded) return; l.rub(f.x, f.y, p.x, p.y, BRUSH); rub(Math.hypot(p.x - f.x, p.y - f.y)); last.current = p; dirty.current = true; const s = l.share; told.current.onShare(s); if (s >= ENOUGH) { last.current = null; chime(); told.current.onGilded(); } };
  return <div className="stage" ref={box}><canvas ref={cv} className="sheet" style={{ width: size.w, height: size.h, touchAction: gilded ? 'auto' : 'none', cursor: gilded ? 'default' : 'crosshair' }} role="img" aria-label={`An illuminated page. ${spec.text} ${spec.ref}. ${gilded ? 'Its gold is laid.' : 'Its gold is not laid yet.'}`}
    onPointerDown={(e) => { if (gilded) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } last.current = null; lay(at(e)); last.current = at(e); }}
    onPointerMove={(e) => { const p = at(e); if (!calm.matches) { touched.current = performance.now(); want.current = p; } if (last.current && !gilded) lay(p); }} onPointerUp={() => (last.current = null)} onPointerCancel={() => (last.current = null)} /></div>;
}
