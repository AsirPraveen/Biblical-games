import '@fontsource/uncial-antiqua/latin-400.css';
import '@fontsource/grenze/latin-400.css';
import '@fontsource/grenze/latin-600.css';
import './style.css';
import Phaser from 'phaser';
import { type Fig, PANELS, PH, PW, SCALE, SIZE, linen, panel, picture } from './art';
import { type Event, type Foe, type Sim, GROUND, HAND, ROCK, begin, canThrow, hold, loose, path, pick, step, sweep, threads } from './rules';
import { ABOUT, PAGES, TAUNTS, WATCH } from './story';
import { keep, open, save } from './store';
import * as audio from './sound';

const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LAST = PAGES.length - 1, DPR = Math.min(devicePixelRatio || 1, 2);
const thread = (n: number, of = 3) => `<span class="threads" role="img" aria-label="${n} of ${of} gold threads">${Array.from({ length: of }, (_, i) => `<svg viewBox="0 0 26 20" class="${i < n ? 'on' : ''}"><path d="M2 14c5-12 8-12 10-4s6 7 12-6"/></svg>`).join('')}</span>`;

class Cloth extends Phaser.Scene {
  at = 0;
  sim: Sim | null = null;
  private bare: Phaser.GameObjects.Image[] = [];
  private sewn: Phaser.GameObjects.Image[] = [];
  private actors = new Map<number, Phaser.GameObjects.Image>();
  private extra: Phaser.GameObjects.Image[] = [];
  private david!: Phaser.GameObjects.Image;
  private arm!: Phaser.GameObjects.Image;
  private mail!: Phaser.GameObjects.Image;
  private spear!: Phaser.GameObjects.Image;
  private pen!: Phaser.GameObjects.Graphics;
  private trails: { p: { x: number; y: number }[]; age: number; live: number }[] = [];
  private bits: { x: number; y: number; vx: number; vy: number; age: number; c: number }[] = [];
  private marks = 0;
  private taunt = 0;
  private shake = 0;
  private plain: Phaser.GameObjects.Image | null = null;
  private under!: Phaser.GameObjects.Graphics;
  private needle!: Phaser.GameObjects.Graphics;
  constructor() { super('cloth'); }

  create() {
    const add = (k: string, c: HTMLCanvasElement) => { if (!this.textures.exists(k)) this.textures.addCanvas(k, c); };
    add('linen', linen(256, 256));
    this.add.tileSprite(PW * PAGES.length / 2, PH / 2, PW * (PAGES.length + 4), PH * 6, 'linen');
    (Object.keys(SIZE) as Fig[]).forEach((f) => add(f, picture(f)));
    const sharp = Math.min(2, Math.max(1, this.zoom()));
    PANELS.forEach((_, i) => {
      add(`bare${i}`, panel(i, true, 1)); add(`sewn${i}`, panel(i, false, sharp));
      this.bare.push(this.add.image(i * PW, 0, `bare${i}`).setOrigin(0)); const full = this.add.image(i * PW, 0, `sewn${i}`).setOrigin(0).setScale(1 / sharp); this.sewn.push(full);
      if (!this.done(i)) full.setCrop(0, 0, 0, 0);
    });
    this.david = this.fig('david', 0, 0).setDepth(5); this.mail = this.fig('armour', 0, 0).setDepth(6); this.arm = this.fig('arm', 0, 0).setDepth(7); this.spear = this.fig('spear', 0, 0).setDepth(6);
    this.pen = this.add.graphics().setDepth(20); this.under = this.add.graphics().setDepth(9); this.needle = this.add.graphics().setDepth(30);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => press(p));
    this.input.on('pointerup', release); this.input.on('pointerupoutside', release); this.input.on('gameout', release);
    this.lay(); ready();
  }
  private fig(f: Fig, x: number, y: number) { const [w, h, ax, ay] = SIZE[f]; return this.add.image(x, y, f).setOrigin(ax / w, ay / h).setScale(1 / SCALE); }
  done(i: number) { return i === 0 || save.threads[i] > 0 || (i === LAST && save.threads[LAST - 1] > 0); }

  /* ---- camera ---- */
  private room() { const card = $('#card').getBoundingClientRect(), bar = $('#bar').getBoundingClientRect().bottom, wide = innerWidth > innerHeight; return { w: innerWidth, top: wide ? 0 : bar, h: Math.max(160, (wide && this.sim ? innerHeight : card.top) - (wide ? 0 : bar)) }; }
  private zoom() { const r = this.room(); return Math.min(r.w / (PW + 8), r.h / PH) * DPR; }
  lay(slide = false) {
    this.scale.resize(innerWidth * DPR, innerHeight * DPR); const cam = this.cameras.main, r = this.room(), z = this.zoom();
    const x = (this.at + 0.5) * PW, y = PH / 2 - ((r.top + r.h / 2 - innerHeight / 2) * DPR) / z;
    document.documentElement.style.setProperty('--foot', `${Math.min(innerHeight - 76, r.top + r.h / 2 + (PH * z) / DPR / 2 + 12)}px`);
    cam.setSize(innerWidth * DPR, innerHeight * DPR);
    if (slide && !calm) { cam.pan(x, y, 900, 'Sine.easeInOut', true); cam.zoomTo(z, 900, 'Sine.easeInOut', true); } else { cam.panEffect.reset(); cam.zoomEffect.reset(); cam.setZoom(z); cam.centerOn(x, y); }
  }
  world(p: Phaser.Input.Pointer) { const w = this.cameras.main.getWorldPoint(p.x, p.y); return { x: w.x - this.at * PW, y: w.y }; }

  /* ---- a scene ---- */
  clear() { this.actors.forEach((a) => a.destroy()); this.actors.clear(); this.extra.forEach((e) => e.destroy()); this.extra = []; this.trails = []; this.bits = []; this.pen.clear(); this.under.clear(); this.plain?.destroy(); this.plain = null; for (const o of [...this.sewn, ...this.bare]) o.setVisible(true); for (const o of [this.david, this.arm, this.mail, this.spear]) o.setVisible(false); }
  stage(s: Sim) {
    this.clear(); this.sim = s; const x0 = this.at * PW; this.taunt = 0;
    // The scene is played on the coloured cloth, so that it can be seen well.
    for (const o of [this.sewn[this.at], this.bare[this.at]]) o.setVisible(false);
    const sharp = Math.min(2, Math.max(1, this.zoom())); if (this.textures.exists('plain')) this.textures.remove('plain'); this.textures.addCanvas('plain', panel(this.at, false, sharp, false));
    this.plain = this.add.image(x0, 0, 'plain').setOrigin(0).setScale(1 / sharp).setDepth(1).setTint(s.level === 'watch' ? 0x8f9cc8 : 0xffffff);
    for (const o of [this.david, this.arm]) o.setVisible(s.level !== 'brook'); this.mail.setVisible(s.level === 'armour');
    this.david.setPosition(x0 + 104, GROUND + 5); this.mail.setPosition(x0 + 104, GROUND + 5); this.arm.setPosition(x0 + 104, GROUND - 91);
    if (s.level === 'watch') for (let i = 0; i < 3; i++) this.extra.push(this.fig('sheep', x0 + 28 + (i % 2) * 14, GROUND + 14 + i * 20).setScale(0.62 / SCALE).setDepth(5 + i));
    if (s.level === 'bear') this.extra.push(this.fig('rock', x0 + ROCK.x, GROUND + 8).setDepth(12));
    if (s.level === 'goliath') this.spear.setVisible(true);
  }
  leave() { this.clear(); this.sim = null; this.sewn.forEach((o, i) => { if (this.done(i)) o.setCrop(); else o.setCrop(0, 0, 0, 0); }); this.lay(true); }
  /** Colour runs across the sketch behind a needle. */
  sew(i: number, then: () => void) {
    const o = this.sewn[i], w = o.width; if (calm) { o.setCrop(); then(); return; } let n = 0;
    this.tweens.addCounter({ from: 0, to: 1, duration: 1900, ease: 'Sine.easeInOut', onUpdate: (t) => { const v = t.getValue() ?? 0, x = i * PW + v * PW, y = PH / 2 + Math.sin(v * 44) * PH * 0.42; o.setCrop(0, 0, v * w, o.height); this.needle.clear().lineStyle(3, 0xd09c35).beginPath().moveTo(x - 60, y - Math.cos(v * 44) * 60).lineTo(x, y).strokePath().lineStyle(5, 0x7c8488).beginPath().moveTo(x, y).lineTo(x + 30, y + Math.cos(v * 44) * 26).strokePath(); if (++n % 7 === 0) audio.play('sew'); }, onComplete: () => { this.needle.clear(); o.setCrop(); then(); } });
  }

  override update(_: number, ms: number) {
    const dt = Math.min(0.05, ms / 1000), s = this.sim; this.marks += dt;
    audio.music(!s ? 'field' : s.level === 'goliath' ? 'valley' : s.level === 'lion' || s.level === 'bear' || s.level === 'watch' ? 'danger' : 'field');
    if (this.shake > 0 && !calm) { this.shake -= dt; this.cameras.main.setFollowOffset(0, 0); this.cameras.main.shake(40, 0.004 * this.shake); }
    if (!s) return;
    if (!paused) step(s, dt);
    for (const e of s.events.splice(0)) this.tell(e, s);
    const x0 = this.at * PW, g = this.pen.clear(); this.under.clear();
    const seen = new Set<number>();
    for (const f of s.foes) { seen.add(f.id); this.pose(f, s, x0); }
    this.actors.forEach((a, id) => { if (!seen.has(id) && id < 1e6) { a.destroy(); this.actors.delete(id); const l = this.actors.get(id + 1e6); l?.destroy(); this.actors.delete(id + 1e6); } });

    // David's arm and the sling, going round and round.
    const heldFor = s.held, spinning = heldFor >= 0;
    if (s.level !== 'brook') {
      const turn = spinning ? heldFor * (1.6 + Math.min(1.4, heldFor * 2)) * (s.level === 'armour' ? 0.55 : 1) : 0;
      this.arm.rotation = spinning ? -1.1 + Math.sin(turn * 6.283) * 0.22 : 0.9; const bob = spinning && !calm ? Math.sin(turn * 6.283) * 1.4 : 0; this.david.y = GROUND + 5 + bob;
      const a = this.arm.rotation - 0.6, hx = x0 + 104 + Math.cos(a) * 37, hy = GROUND - 91 + Math.sin(a) * 37;
      if (spinning) { const r = 40, ang = turn * 6.283, sx = hx + Math.cos(ang) * r, sy = hy - 6 + Math.sin(ang) * r * 0.42; g.lineStyle(2.6, 0x6d4630).beginPath().moveTo(hx, hy).lineTo(sx, sy).moveTo(hx + 2, hy + 2).lineTo(sx + 3, sy + 3).strokePath(); g.fillStyle(0x2b2a33).fillCircle(sx, sy, 8).fillStyle(0xf4ead2).fillCircle(sx, sy, 5.4); if (!paused) audio.whirl(turn % 1); }
      else { g.lineStyle(2.6, 0x6d4630).beginPath().moveTo(hx, hy).lineTo(hx + 5, hy + 34).moveTo(hx + 3, hy).lineTo(hx + 11, hy + 34).strokePath(); audio.whirl(null); }
      if (spinning) { const p = path(s, save.whole ? 1 : s.level === 'gourds' ? 0.8 : 0.55); g.lineStyle(4, 0xb2452d); for (let i = 1; i < p.length - 1; i += 3) { const b = p[i], c = p[Math.min(p.length - 1, i + 1)], dx = c.x - b.x, dy = c.y - b.y, l = Math.hypot(dx, dy) || 1; g.beginPath().moveTo(x0 + b.x, b.y).lineTo(x0 + b.x + (dx / l) * 11, b.y + (dy / l) * 11).strokePath(); } }
    }
    // Every stone leaves a line of running stitch behind it.
    for (const b of s.shots) { let t = this.trails.find((o) => o.live === b.id); if (!t) this.trails.push((t = { p: [{ ...HAND }], age: 0, live: b.id })); const l = t.p[t.p.length - 1]; if (Math.hypot(b.x - l.x, b.y - l.y) > 9) t.p.push({ x: b.x, y: b.y }); t.age = 0; g.fillStyle(0x2b2a33).fillCircle(x0 + b.x, b.y, 8).fillStyle(0xf4ead2).fillCircle(x0 + b.x, b.y, 5.4); }
    for (const t of this.trails) { t.age += dt; g.lineStyle(3.2, 0x2a3b55, Math.max(0, 1 - t.age / 1.6)); for (let i = 0; i + 1 < t.p.length; i += 2) g.beginPath().moveTo(x0 + t.p[i].x, t.p[i].y).lineTo(x0 + t.p[i + 1].x, t.p[i + 1].y).strokePath(); } this.trails = this.trails.filter((t) => t.age < 1.6);
    for (const b of this.bits) { b.age += dt; b.vy += 500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.lineStyle(3, b.c, Math.max(0, 1 - b.age / 0.8)).beginPath().moveTo(b.x, b.y).lineTo(b.x - b.vx * 0.04, b.y - b.vy * 0.04).strokePath(); } this.bits = this.bits.filter((b) => b.age < 0.8);
    if (s.level === 'brook' && picked >= 0) { const f = s.foes.find((o) => o.id === picked); if (f) g.lineStyle(4, 0xb2452d).strokeCircle(x0 + f.x, f.y, 32); }
    if (s.level === 'watch') this.extra.forEach((l, i) => l.setVisible(i < s.lambs));
    status(s);
  }
  private pose(f: Foe, s: Sim, x0: number) {
    const key: Fig = f.kind === 'target' ? 'shield' : f.kind === 'smooth' ? (f.id % 2 ? 'smooth' : 'smooth2') : f.kind === 'rough' ? (f.id % 2 ? 'rough' : 'rough2') : f.kind;
    let a = this.actors.get(f.id); if (!a) { a = this.fig(key, 0, 0).setDepth(f.kind === 'bearer' ? 9 : 8); this.actors.set(f.id, a); }
    const step = calm ? 0 : Math.sin(s.t * 9 + f.id), ground = f.kind === 'gourd' || f.kind === 'smooth' || f.kind === 'rough' || f.kind === 'target' ? f.y : GROUND + 6;
    a.setPosition(x0 + f.x, ground).setRotation(0); const flip = f.kind === 'goliath' || f.kind === 'bearer' || f.kind === 'target' ? false : f.face < 0; const [w, , ax] = SIZE[key]; a.setFlipX(flip).setOrigin(flip ? 1 - ax / w : ax / w, a.originY);
    const lambKey = f.id + 1e6; let lamb = this.actors.get(lambKey);
    if (f.kind === 'gourd' && f.hp <= 0) { a.y = f.y + 500 * f.t * f.t; a.x += f.t * 90; a.rotation = f.t * 6; a.alpha = Math.max(0, 1 - f.t); }
    if (f.kind === 'smooth' || f.kind === 'rough') { a.rotation = Math.sin(s.t * 0.7 + f.id) * 0.25; a.setTint(f.mood ? 0xe0907c : 0xffffff); }
    if (f.kind === 'sheep') { const moving = f.mood !== 'edge' && f.mood !== 'home' && f.t > 0; a.y += moving ? -Math.abs(step) * 4 : 0; if (f.mood === 'edge') a.x += step * 1.4; if (f.mood === 'home') a.setAlpha(1); }
    if (f.kind === 'lion' || f.kind === 'bear') {
      if (f.mood === 'down') { a.rotation = (f.face < 0 ? -1 : 1) * Math.min(1, f.t * 3) * -0.12; a.y += Math.min(1, f.t * 3) * 14; a.alpha = f.t > 0.8 ? Math.max(0, 1 - (f.t - 0.8) * 1.6) : 1; }
      else if (f.mood === 'stunned') a.rotation = Math.sin(f.t * 26) * 0.07; else { a.y -= Math.abs(step) * 5; a.rotation = step * 0.03; } if (f.mood === 'charge') a.rotation += f.face * -0.07; if (f.mood === 'turn') a.rotation = Math.sin(f.t * 9) * 0.05;
      if (f.lamb) { if (!lamb) { lamb = this.fig('sheep', 0, 0).setScale(0.5 / SCALE).setDepth(9); this.actors.set(lambKey, lamb); } lamb.setPosition(a.x + f.face * (f.kind === 'lion' ? 88 : 90), a.y - (f.kind === 'lion' ? 30 : 34)).setRotation(0.5 + step * 0.1); }
      else if (lamb) { lamb.setRotation(0); lamb.y = GROUND + 6 - Math.abs(step) * 6; lamb.setFlipX(true); lamb.x -= 3.4; if (lamb.x < x0 + 60) { lamb.setFlipX(false); lamb.x = x0 + 60; lamb.y = GROUND + 12; } }
    }
    if (f.kind === 'goliath') {
      const lean = calm ? 0 : Math.sin(s.t * 2.2) * 0.018; a.rotation = f.mood === 'down' ? -Math.min(1.52, Math.pow(f.t * 1.25, 2.4)) : lean;
      const c = Math.cos(a.rotation), n = Math.sin(a.rotation), hx = -40, hy = -148; this.spear.setPosition(a.x + hx * c - hy * n, a.y + hx * n + hy * c).setRotation(f.mood === 'down' ? a.rotation * 1.05 : lean * 2 + 0.02);
      if (f.mood !== 'down' && this.marks % 1.6 < 0.8 && s.t < 9) this.pen.lineStyle(2.6, 0xb2452d).strokeCircle(x0 + f.x - 17, 204, 21);
    }
    if (f.kind === 'bearer') { let sh = this.actors.get(lambKey); if (!sh) { sh = this.fig('shield', 0, 0).setDepth(10); this.actors.set(lambKey, sh); } sh.setPosition(x0 + f.x - 8, f.y); const g = s.foes[0]; if (g.mood === 'down') { a.setFlipX(true); a.x += g.t * 160; a.y -= Math.abs(step) * 6; sh.setPosition(x0 + f.x - 8 - g.t * 6, Math.min(GROUND - 8, f.y + g.t * g.t * 400)).setRotation(Math.min(1.4, g.t * 2)); } else { a.y -= Math.abs(Math.sin(s.t * 2.2)) * 3; const sx = x0 + f.x + 3, sy = GROUND - 90, tx = x0 + f.x - 5, ty = f.y + (f.y < sy ? 34 : 0), mx = sx - 14, my = (sy + ty) / 2; for (const [w, c] of [[14, 0x2b2a33], [8.5, 0xc8956a]] as const) this.under.lineStyle(w, c).fillStyle(c).fillCircle(sx, sy, w / 2).fillCircle(mx, my, w / 2).fillCircle(tx, ty, w / 2).beginPath().moveTo(sx, sy).lineTo(mx, my).lineTo(tx, ty).strokePath(); } }
  }
  private burst(x: number, y: number, c: number[], n = 12) { const x0 = this.at * PW; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 190; this.bits.push({ x: x0 + x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 110, age: 0, c: c[i % c.length] }); } }
  private tell(e: Event, s: Sim) {
    const foe = s.foes.find((f) => f.id === e.foe), k = foe?.kind;
    if (e.kind === 'throw') audio.play('throw');
    if (e.kind === 'hit') { audio.play('hit'); this.burst(e.x, e.y, k === 'gourd' ? [0xd09c35, 0xb2452d] : [0xf4ead2, 0xb2452d]); if (k === 'lion') audio.play('roar'); if (k === 'bear') audio.play('growl'); buzz(18); }
    if (e.kind === 'land') { audio.play('land'); this.burst(e.x, e.y, [0xc79f66, 0x83935c], 6); }
    if (e.kind === 'clang' || e.kind === 'shield') { audio.play('clang'); this.burst(e.x, e.y, [0xd09c35, 0xf4ead2], 8); }
    if (e.kind === 'back' || e.kind === 'startle' || e.kind === 'free') audio.play('baa'); if (e.kind === 'startle') note('Too close. That one is frightened.'); if (e.kind === 'edge') note('One has reached the edge. Land a stone just beyond it.');
    if (e.kind === 'free') { this.burst(e.x, e.y, [0xf4ead2, 0xd09c35]); if (s.level !== 'watch') note('The lamb is free. Now he is coming for you.'); }
    if (e.kind === 'charge') audio.play(k === 'bear' ? 'growl' : 'roar'); if (e.kind === 'grab') { audio.play('baa'); note(s.lambs ? `A lamb is taken. ${s.lambs} left.` : 'The last lamb is taken.'); }
    if (e.kind === 'pick') { audio.play('splash'); this.burst(e.x, e.y, [0xf4ead2, 0x2f6470]); picked = -1; } if (e.kind === 'rough') { audio.play('land'); note('That one is rough. Back in the water.'); }
    if (e.kind === 'taunt') { const v = TAUNTS[this.taunt++ % TAUNTS.length]; note(`\u201c${v.text}\u201d`, v.ref); }
    if (e.kind === 'fall') { audio.play('hit'); audio.play('fall'); this.burst(e.x, e.y, [0xf4ead2, 0xd09c35, 0xb2452d], 20); setTimeout(() => { this.shake = 0.5; buzz(60); }, 780); }
    if (e.kind === 'win') setTimeout(() => won(s), s.level === 'goliath' ? 2600 : s.level === 'armour' ? 500 : 1000); if (e.kind === 'lose') setTimeout(() => lost(s), 700);
  }
}
const buzz = (n: number) => { try { if (!calm && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(n); } catch { /* Not every device can. */ } };

/* ---- the page round the cloth ---- */
document.querySelector('#app')!.innerHTML = `<header id="bar"><button id="back" aria-label="Leave this scene" hidden><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div id="count" role="status"></div><button id="menu" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header><div id="note" role="status" aria-live="polite"></div><section id="card"></section><p id="hint"></p><dialog id="box"></dialog>`;
const cloth = new Cloth();
let paused = false, picked = -1, playing = false;
const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'cloth', backgroundColor: '#eadfc4', antialias: true, banner: false, audio: { noAudio: true }, input: { windowEvents: true }, scale: { mode: Phaser.Scale.NONE, width: innerWidth * DPR, height: innerHeight * DPR, zoom: 1 / DPR }, scene: [] });
let noteTimer = 0;
function note(t: string, ref = '') { const n = $('#note'); n.innerHTML = `<p>${t}${ref ? ` <cite>${ref}</cite>` : ''}</p>`; clearTimeout(noteTimer); noteTimer = window.setTimeout(() => { n.innerHTML = ''; }, ref ? 5200 : 3400); }
let shown = '';
function status(s: Sim) {
  const t = s.level === 'goliath' ? `<span class="stones" aria-label="${s.bag} stones left">${Array.from({ length: 5 }, (_, i) => `<i class="${i < s.bag ? 'on' : ''}"></i>`).join('')}</span>` : s.level === 'brook' ? `<span class="stones" aria-label="${s.bag} of 5 stones">${Array.from({ length: 5 }, (_, i) => `<i class="${i < s.bag ? 'on' : ''}"></i>`).join('')}</span>` : s.level === 'watch' ? `${s.score} kept away, ${s.lambs} ${s.lambs === 1 ? 'lamb' : 'lambs'}` : s.level === 'strays' ? `${s.foes.filter((f) => f.hp <= 0).length} of 4 turned back` : s.level === 'gourds' ? `${s.foes.filter((f) => f.hp <= 0).length} of 5 gourds` : s.level === 'armour' ? `${Math.max(0, 3 - s.thrown)} stones left` : `${s.thrown} ${s.thrown === 1 ? 'stone' : 'stones'}`;
  if (t !== shown) { shown = t; $('#count').innerHTML = t; }
}
const verse = (v: { ref: string; text: string }) => `<blockquote>${v.text}<cite>${v.ref}</cite></blockquote>`;
function card(html: string) { $('#card').innerHTML = html; }
function show(i: number, slide = true) {
  playing = false; document.body.classList.remove('play'); $('#back').hidden = true; $('#hint').textContent = ''; shown = ''; $('#count').innerHTML = i === 0 || i === LAST ? '' : `${i} of ${LAST - 1}`;
  cloth.at = i; const p = PAGES[i], can = open(i), sewn = i > 0 && i < LAST && save.threads[i] > 0, allDone = open(LAST);
  const next = PAGES.findIndex((_, k) => k > 0 && k < LAST && !save.threads[k]);
  const main = i === 0 ? `<button class="main" id="go">${next < 0 ? 'See the end' : next === 1 ? 'Begin' : 'Go on'}</button>${open(5) ? '<button id="watch">The long watch</button>' : ''}` : i === LAST ? (can ? '<button class="main" id="pic">Save the tapestry</button><button id="watch">The long watch</button>' : '') : can ? `<button class="main" id="play">${sewn ? 'Play again' : 'Play'}</button>` : '';
  card(`<div class="words">${i ? `<h2>${p.name}</h2>` : ''}${can ? verse(sewn ? p.then : p.verse) : ''}<p>${can ? (sewn ? p.threads : p.say) : 'Finish the scenes before this one first.'}</p>${sewn ? thread(save.threads[i]) : ''}</div>
  <nav><button id="prev" aria-label="Scene before" ${i === 0 ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div>${main}</div><button id="next" aria-label="Next scene" ${i === LAST ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></nav>`);
  void allDone; cloth.leave(); if (!slide) cloth.lay();
  const on = (q: string, f: () => void) => { const b = document.querySelector<HTMLElement>(q); if (b) b.onclick = () => { audio.wake(); audio.play('tap'); f(); }; };
  on('#go', () => show(next < 0 ? LAST : next)); on('#prev', () => show(i - 1)); on('#next', () => show(i + 1)); on('#play', () => play(i)); on('#watch', watch); on('#pic', () => void keepPicture());
}
function ready() { document.body.classList.add('ready'); show(0, false); }
function play(i: number) {
  const p = PAGES[i]; cloth.at = i; start(begin(p.level, (Date.now() % 100000) + 1, save.slow), p.how);
}
function watch() { cloth.at = 1; card(`<div class="words"><h2>${WATCH.name}</h2><p>${WATCH.say}</p>${save.best ? `<p>Your best is ${save.best}.</p>` : ''}</div><nav class="two"><button class="main" id="yes">Keep watch</button><button id="no">Not now</button></nav>`); cloth.leave(); $('#yes').onclick = () => { audio.play('tap'); cloth.at = 2; start(begin('watch', Date.now() % 100000, save.slow), WATCH.how); }; $('#no').onclick = () => show(0); }
function start(s: Sim, how: string) { playing = true; paused = false; picked = -1; document.body.classList.add('play'); card(''); $('#back').hidden = false; $('#hint').textContent = how; cloth.stage(s); cloth.lay(true); audio.wake(); }
function won(s: Sim) {
  if (cloth.sim !== s) return; const i = cloth.at, p = PAGES[i], n = threads(s), before = save.threads[i]; save.threads[i] = Math.max(before, n); keep(); audio.play('win'); audio.whirl(null);
  if (s.level === 'armour') note('You can hardly lift your arm.');
  playing = false; document.body.classList.remove('play'); $('#hint').textContent = ''; $('#back').hidden = true; $('#count').innerHTML = `${i} of ${LAST - 1}`;
  const heading = s.level === 'armour' ? 'Take it off' : s.level === 'goliath' ? 'He falls' : 'Sewn'; const line = s.level === 'brook' ? (s.slips ? `You put back ${s.slips} rough ${s.slips === 1 ? 'one' : 'ones'}.` : 'Every one of them smooth.') : s.level === 'armour' ? 'The armour goes back to the king. What is left is a shepherd\u2019s sling.' : `${s.thrown} ${s.thrown === 1 ? 'stone' : 'stones'}.`;
  card(`<div class="words"><h2>${heading}</h2>${verse(p.then)}<p>${line}</p>${thread(n)}</div><nav class="two"><button class="main" id="on">${i === LAST - 1 ? 'See the end' : 'Next scene'}</button><button id="more">Play again</button></nav>`);
  cloth.clear(); cloth.sim = null; cloth.lay(true); if (before) cloth.leave(); else cloth.sew(i, () => { if (i === LAST - 1 && cloth.at === i) cloth.leave(); });
  $('#on').onclick = () => { audio.play('tap'); show(i + 1); }; $('#more').onclick = () => { audio.play('tap'); play(i); };
}
function lost(s: Sim) {
  if (cloth.sim !== s) return; playing = false; audio.whirl(null); audio.play('lose'); document.body.classList.remove('play'); $('#hint').textContent = ''; const isWatch = s.level === 'watch', best = isWatch && s.score > save.best; if (best) { save.best = s.score; keep(); }
  card(`<div class="words"><h2>${isWatch ? 'Morning comes' : 'Not yet'}</h2><p>${isWatch ? `You kept ${s.score} away from the flock.${best ? ' That is your best watch.' : ` Your best is ${save.best}.`}` : PAGES[cloth.at].lost ?? 'Try again.'}</p>${!isWatch && !save.slow ? '<p class="soft">A slower sling is in the menu, if you would like one.</p>' : ''}</div><nav class="two"><button class="main" id="again">Try again</button><button id="leave">Leave</button></nav>`); cloth.lay(true);
  $('#again').onclick = () => { audio.play('tap'); if (isWatch) start(begin('watch', Date.now() % 100000, save.slow), WATCH.how); else play(cloth.at); }; $('#leave').onclick = () => show(isWatch ? 0 : cloth.at);
}
async function keepPicture() {
  const b = $<HTMLButtonElement>('#pic'); b.disabled = true; b.textContent = 'Sewing the picture'; await new Promise((r) => setTimeout(r, 60));
  const c = document.createElement('canvas'), tag = 0; c.width = PW * PAGES.length; c.height = PH + tag; const x = c.getContext('2d')!; const l = linen(256, 256); x.fillStyle = x.createPattern(l, 'repeat')!; x.fillRect(0, 0, c.width, c.height); PANELS.forEach((_, i) => x.drawImage(panel(i, false, 1), i * PW, 0));
  c.toBlob((f) => { b.disabled = false; b.textContent = 'Save the tapestry'; if (!f) { note('The picture could not be made on this device.'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = 'five-smooth-stones-tapestry.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); note('Saved. Look in your downloads.'); }, 'image/png');
}

/* ---- hands ---- */
function press(p: Phaser.Input.Pointer) { audio.wake(); const s = cloth.sim; if (!s || !playing || paused) return; if (s.level === 'brook') { const w = cloth.world(p); pick(s, w.x, w.y); return; } if (canThrow(s)) { hold(s); $('#hint').classList.add('dim'); } }
function release() { const s = cloth.sim; if (s && playing && !paused) loose(s); }
addEventListener('keydown', (e) => {
  if ($<HTMLDialogElement>('#box').open || e.repeat || e.ctrlKey || e.metaKey) return; const s = cloth.sim;
  if (playing && s) {
    if (e.key === 'Escape') show(s.level === 'watch' ? 0 : cloth.at);
    if (s.level === 'brook') { const l = s.foes.filter((f) => f.x > 10 && f.x < 850).sort((a, b) => a.x - b.x), k = l.findIndex((f) => f.id === picked); if (e.key === 'ArrowRight') picked = l[(k + 1) % l.length].id; if (e.key === 'ArrowLeft') picked = l[(k - 1 + l.length) % l.length].id; if ((e.key === ' ' || e.key === 'Enter') && k >= 0) { e.preventDefault(); pick(s, l[k].x, l[k].y); } return; }
    if (e.key === ' ' && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); audio.wake(); hold(s); }
  } else if (e.key === 'ArrowRight') document.querySelector<HTMLButtonElement>('#next:not(:disabled)')?.click(); else if (e.key === 'ArrowLeft') document.querySelector<HTMLButtonElement>('#prev:not(:disabled)')?.click();
});
addEventListener('keyup', (e) => { if (e.key === ' ') release(); });
$('#back').onclick = () => { audio.play('tap'); audio.whirl(null); show(cloth.sim?.level === 'watch' ? 0 : cloth.at); };
const box = $<HTMLDialogElement>('#box');
function dialog(html: string) { paused = true; audio.whirl(null); if (cloth.sim) cloth.sim.held = -1; box.innerHTML = `${html}<button class="shut">Done</button>`; box.querySelector<HTMLElement>('.shut')!.onclick = () => box.close(); if (!box.open) box.showModal(); }
box.addEventListener('close', () => { paused = false; }); box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
$('#menu').onclick = () => {
  const row = (id: keyof typeof save, l: string, sub = '') => `<label><span>${l}${sub ? `<small>${sub}</small>` : ''}</span><input type="checkbox" data-k="${id}" ${save[id] ? 'checked' : ''}></label>`;
  dialog(`<h2>Five Smooth Stones</h2>${row('sound', 'Sound')}${row('slow', 'Slower sling', 'Everything else is slower too. Starts with the next scene.')}${row('whole', 'Show the whole throw', 'The red stitches go all the way to where the stone lands.')}<button data-m="about">About this game</button><button data-m="new">Unpick everything</button>`);
  box.querySelectorAll<HTMLInputElement>('[data-k]').forEach((c) => { c.onchange = () => { (save as unknown as Record<string, boolean>)[c.dataset.k!] = c.checked; keep(); if (c.dataset.k === 'sound') { audio.mute(!c.checked); if (c.checked) audio.wake(); } }; });
  $('[data-m=about]').onclick = () => dialog(`<h2>About this game</h2>${ABOUT.map((p) => `<p>${p}</p>`).join('')}`);
  $('[data-m=new]').onclick = () => { dialog('<h2>Unpick everything?</h2><p>The scenes go back to sketches and your gold threads are gone.</p><button id="unpick">Unpick</button>'); $('#unpick').onclick = () => { save.threads.fill(0); save.best = 0; keep(); box.close(); show(0); }; };
};
let sizing = 0; addEventListener('resize', () => { clearTimeout(sizing); sizing = window.setTimeout(() => cloth.lay(), 60); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { audio.whirl(null); if (cloth.sim) cloth.sim.held = -1; audio.mute(true); } else if (save.sound) audio.mute(false); });
audio.mute(!save.sound);
void document.fonts.load('40px "Uncial Antiqua"').finally(() => { const go = () => game.scene.add('cloth', cloth, true); if (game.isBooted) go(); else game.events.once('ready', go); });
if (import.meta.env.DEV) Object.assign(window, { game, cloth, save, show, play, sweep });
if ('serviceWorker' in navigator && import.meta.env.PROD) void navigator.serviceWorker.register('./sw.js');
