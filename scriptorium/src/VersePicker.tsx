import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { type Bible, type Passage, LOVED, lookUp, search, title } from './verses';
const Row = ({ p, pick }: { p: Passage; pick: (p: Passage) => void }) => <li><button className="verse" onClick={() => pick(p)}><b>{p.ref}</b><span>{p.text}</span></button></li>;
export function VersePicker({ bible, pick, close }: { bible: Bible; pick: (p: Passage) => void; close: () => void }) {
  const [q, setQ] = useState(''), late = useDeferredValue(q), [book, setBook] = useState(-1), [ch, setCh] = useState(-1), dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current!; d.showModal(); return () => d.close(); }, []);
  const found = useMemo(() => { const one = lookUp(bible, late); return one ? [one] : search(bible, late); }, [bible, late]), loved = useMemo(() => LOVED.map((r) => lookUp(bible, r)!), [bible]);
  const crumb = book < 0 ? null : <div className="crumb"><button onClick={() => (ch >= 0 && bible[book][1].length > 1 ? setCh(-1) : (setBook(-1), setCh(-1)))}>{'\u2039'} Back</button><b>{bible[book][0]}{ch >= 0 ? ` ${ch + 1}` : ''}</b></div>;
  return <dialog ref={dlg} className="picker" onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === dlg.current) close(); }} aria-label="Choose a verse"><div className="picker-in">
    <header><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="John 3:16, or words like still waters" aria-label="Find a verse by its place or its words" autoComplete="off" spellCheck={false} /><button className="round" onClick={close} aria-label="Close">{'\u00d7'}</button></header>
    <div className="scroll">{late.trim() ? (found.length ? <ul>{found.map((p) => <Row key={p.ref} p={p} pick={pick} />)}</ul> : <p className="none">No verse found. Try fewer words, or a place such as Psalm 23.</p>)
      : book >= 0 ? <>{crumb}{ch < 0 ? <div className="nums">{bible[book][1].map((_, i) => <button key={i} onClick={() => setCh(i)} aria-label={`Chapter ${i + 1}`}>{i + 1}</button>)}</div> : <ul>{bible[book][1][ch].map((t, i) => <Row key={i} p={{ ref: `${title(bible[book][0])} ${ch + 1}:${i + 1}`, text: t }} pick={pick} />)}</ul>}</>
      : <><h3>Well loved</h3><ul className="loved">{loved.map((p) => <Row key={p.ref} p={p} pick={pick} />)}</ul><h3>Every book</h3><div className="books">{bible.map(([n], i) => <button key={n} onClick={() => { setBook(i); setCh(bible[i][1].length === 1 ? 0 : -1); }}>{n}</button>)}</div></>}</div>
  </div></dialog>;
}
