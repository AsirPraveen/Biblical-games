import { useCallback, useEffect, useRef, useState } from 'react';
import { EMBLEM_NAMES, EMBLEMS, suggest } from './emblems';
import { Leaf } from './leaf';
import { draw, type Hand, HANDS, HEIGHT, type Shape, type Spec } from './page';
import { Sheet } from './Sheet';
import { setSound } from './sound';
import { type Kept, load, save } from './store';
import { type Bible, LOVED, lookUp, type Passage } from './verses';
import { VersePicker } from './VersePicker';

const SHAPES: Record<Shape, { name: string; about: string; out: number }> = { phone: { name: 'Phone', about: 'Wallpaper', out: 1290 }, square: { name: 'Square', about: 'To post', out: 2048 }, card: { name: 'Card', about: 'To print, 5 by 7', out: 1750 } };
const TABS = ['Hand', 'Colours', 'Picture', 'Shape'] as const;
const start = load();
const newSeed = () => Math.floor(Math.random() * 1e9);
export function App({ bible }: { bible: Bible }) {
  const day = Math.floor(Date.now() / 864e5), first = (): Spec => { const p = lookUp(bible, LOVED[day % LOVED.length])!; return { ...p, hand: 'gothic', ink: 0, shape: 'phone', emblem: suggest(p.text), seed: 7 }; };
  const [spec, setSpec] = useState<Spec>(() => start.desk?.spec ?? first()), [gilded, setGilded] = useState(start.desk?.gilded ?? false), [shelf, setShelf] = useState<Kept[]>(start.shelf), [sound, setS] = useState(start.sound), [tab, setTab] = useState<(typeof TABS)[number]>('Hand'), [open, setOpen] = useState<'verse' | 'shelf' | null>(null), [share, setShare] = useState(0), [note, setNote] = useState<{ t: string; undo?: () => void } | null>(null), [busy, setBusy] = useState(false), leaf = useRef<Leaf | null>(null);
  useEffect(() => { setSound(sound); save({ desk: { spec, gilded, end: 0 }, shelf, sound }); }, [spec, gilded, shelf, sound]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), note.undo ? 6000 : 3200); return () => clearTimeout(t); }, [note]);
  const change = (p: Partial<Spec>) => setSpec((s) => ({ ...s, ...p })), hand = HANDS[spec.hand];
  const choose = (p: Passage) => { setSpec((s) => ({ ...s, ...p, emblem: suggest(p.text), seed: newSeed() })); setGilded(false); setOpen(null); };
  const m = spec.ref.match(/^(.*?):(\d+)(?:\u2013(\d+))?$/)!, from = +m[2], to = +(m[3] ?? m[2]), longer = lookUp(bible, `${m[1]}:${from}-${to + 1}`), canAdd = !!longer && longer.ref !== spec.ref;
  const extend = (n: number) => { const p = lookUp(bible, `${m[1]}:${from}-${n}`); if (p) change(p); };
  const finished = useCallback(async () => {
    const l = leaf.current, page = draw(spec, SHAPES[spec.shape].out), full = new Leaf(page, gilded, l?.laid), c = document.createElement('canvas'); c.width = page.w; c.height = page.h; full.paint(c.getContext('2d')!, { x: 0.42, y: 0.3 }); return new Promise<File | null>((r) => c.toBlob((b) => r(b && new File([b], `${spec.ref.replace(/[^\w]+/g, '-').toLowerCase()}-${spec.hand}.png`, { type: 'image/png' })), 'image/png'));
  }, [spec, gilded]);
  const out = async (how: 'save' | 'share') => { setBusy(true); await new Promise((r) => setTimeout(r, 40)); try { const f = await finished(); if (!f) throw 0; if (how === 'share') { await navigator.share({ files: [f], title: spec.ref }); } else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); setNote({ t: 'Saved to your downloads' }); } } catch (e) { if ((e as Error)?.name !== 'AbortError') setNote({ t: 'That did not work. Please try once more.' }); } setBusy(false); };
  const keep = () => { const l = leaf.current; if (!l) return; const w = 220, h = Math.round((w * HEIGHT[spec.shape]) / 1000), c = document.createElement('canvas'); c.width = w; c.height = h; l.paint(c.getContext('2d')!, { x: 0.42, y: 0.3 }, w, h); const next = [{ id: Date.now(), spec, gilded, thumb: c.toDataURL('image/jpeg', 0.82) }, ...shelf]; if (!save({ desk: { spec, gilded, end: 0 }, shelf: next, sound })) { setNote({ t: 'There is no room left on the shelf. Take a page off first.' }); return; } setShelf(next); setNote({ t: 'Placed on your shelf' }); };
  const drop = (k: Kept) => { const before = shelf; setShelf(shelf.filter((x) => x.id !== k.id)); setNote({ t: `${k.spec.ref} taken off the shelf`, undo: () => setShelf(before) }); };
  const canShare = typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }), pct = Math.min(100, Math.round((share / 0.9) * 100)), kept = shelf.some((k) => JSON.stringify(k.spec) === JSON.stringify(spec) && k.gilded === gilded);
  const told = <div className="note" role="status" data-on={!!note}>{note && <><span>{note.t}</span>{note.undo && <button onClick={() => { note.undo!(); setNote(null); }}>Undo</button>}</>}</div>;
  return <div className="app">
    <header className="top"><h1>Scriptorium</h1><div><button className="quiet" onClick={() => setOpen('shelf')}>Shelf{shelf.length ? <i>{shelf.length}</i> : null}</button><button className="round" onClick={() => setS(!sound)} aria-pressed={sound} aria-label={sound ? 'Sound is on' : 'Sound is off'}><svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" />{sound ? <path className="l" d="M15 9q2.500 3 0 6M17.500 6.500q5 5.500 0 11" /> : <path className="l" d="m15.500 9.500 5 5m0-5-5 5" />}</svg></button></div></header>
    <main><Sheet spec={spec} gilded={gilded} onGilded={() => { setGilded(true); setNote({ t: 'The gold is laid' }); }} onShare={setShare} leaf={leaf} />
      <div className="gild" data-done={gilded}>{gilded ? <><button className="gold" onClick={() => out('save')} disabled={busy}>{busy ? 'Working' : 'Save picture'}</button>{canShare && <button className="line" onClick={() => out('share')} disabled={busy}>Share</button>}<button className="line" onClick={keep} disabled={kept}>{kept ? 'On your shelf' : 'Keep'}</button></> : <><div className="tell"><b>{share > 0.02 ? `Gold laid: ${pct}%` : 'Rub the page to lay the gold'}</b><span className="bar"><span style={{ width: `${pct}%` }} /></span></div><button className="line" onClick={() => setGilded(true)}>Lay it all</button></>}</div></main>
    <section className="tools" aria-label="Make the page yours">
      <button className="ref" onClick={() => setOpen('verse')}><span><b>{spec.ref}</b><small>{spec.text}</small></span><em>Change</em></button>
      <div className="extend"><button onClick={() => extend(to + 1)} disabled={!canAdd}>Add the next verse</button><button onClick={() => extend(to - 1)} disabled={to <= from}>Take the last away</button></div>
      <div className="tabs" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
      <div className="panel" role="tabpanel" aria-label={tab}>
        {tab === 'Hand' && <><div className="hands">{(Object.keys(HANDS) as Hand[]).map((h) => <button key={h} aria-pressed={spec.hand === h} onClick={() => change({ hand: h })}><span style={{ fontFamily: `'${HANDS[h].font}'`, background: HANDS[h].page, color: HANDS[h].ink }}>Amen</span><b>{HANDS[h].name}</b><small>{HANDS[h].when}</small></button>)}</div><p>{hand.about}</p></>}
        {tab === 'Colours' && <><div className="inks">{hand.inks.map((k, i) => <button key={k.name} aria-pressed={spec.ink === i} onClick={() => change({ ink: i })}><span>{[k.a, k.b, k.c, k.pale].map((c) => <i key={c} style={{ background: c }} />)}</span><b>{k.name}</b></button>)}</div><button className="line wide" onClick={() => change({ seed: newSeed() })}>Draw the border again</button></>}
        {tab === 'Picture' && (spec.shape === 'square' || (spec.shape === 'card' && spec.text.length > 300) ? <p>{spec.shape === 'square' ? 'The square page has no picture, so that the words have room.' : 'This passage is long, so its card has no picture.'} Choose the phone shape to see one.</p> : <div className="pics">{EMBLEMS.map((e) => <button key={e} aria-pressed={spec.emblem === e} onClick={() => change({ emblem: e })}>{EMBLEM_NAMES[e]}</button>)}</div>)}
        {tab === 'Shape' && <div className="shapes">{(Object.keys(SHAPES) as Shape[]).map((s) => <button key={s} aria-pressed={spec.shape === s} onClick={() => change({ shape: s })}><i style={{ height: 46, width: Math.round(46000 / HEIGHT[s]) }} /><b>{SHAPES[s].name}</b><small>{SHAPES[s].about}</small></button>)}</div>}
      </div></section>
    {open === 'verse' && <VersePicker bible={bible} pick={choose} close={() => setOpen(null)} />}
    {open === 'shelf' && <Shelf shelf={shelf} close={() => setOpen(null)} take={(k) => { setSpec(k.spec); setGilded(k.gilded); setOpen(null); }} drop={drop} told={told} />}
    {open !== 'shelf' && told}
  </div>;
}
function Shelf({ shelf, close, take, drop, told }: { told: React.ReactNode; shelf: Kept[]; close: () => void; take: (k: Kept) => void; drop: (k: Kept) => void }) {
  const dlg = useRef<HTMLDialogElement>(null); useEffect(() => { const d = dlg.current!; d.showModal(); return () => d.close(); }, []);
  return <dialog ref={dlg} className="picker" onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === dlg.current) close(); }} aria-label="Your shelf"><div className="picker-in"><header><h2>Your shelf</h2><button className="round" onClick={close} aria-label="Close">{'\u00d7'}</button></header><div className="scroll">{shelf.length ? <div className="shelf">{shelf.map((k) => <figure key={k.id}><button onClick={() => take(k)} aria-label={`Open ${k.spec.ref}`}><img src={k.thumb} alt="" /></button><figcaption><b>{k.spec.ref}</b><button onClick={() => drop(k)} aria-label={`Take ${k.spec.ref} off the shelf`}>Remove</button></figcaption></figure>)}</div> : <p className="none">Nothing here yet. Lay the gold on a page, then choose Keep.</p>}</div></div>{told}</dialog>;
}
