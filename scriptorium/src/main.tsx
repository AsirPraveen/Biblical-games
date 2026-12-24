import '@fontsource/uncial-antiqua/latin-400.css';
import '@fontsource/grenze-gotisch/latin-400.css';
import '@fontsource/forum/latin-400.css';
import '@fontsource/almendra/latin-400.css';
import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-600.css';
import './style.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import url from './bible.json?url';
import { HANDS } from './page';
import type { Bible } from './verses';
const root = createRoot(document.getElementById('root')!);
async function open() {
  root.render(<div className="wait"><h1>Scriptorium</h1><p>Mixing the inks</p></div>);
  try { const [r] = await Promise.all([fetch(url), ...Object.values(HANDS).map((h) => document.fonts.load(`40px "${h.font}"`))]); if (!r.ok) throw 0; const bible = (await r.json()) as Bible; root.render(<App bible={bible} />); }
  catch { root.render(<div className="wait"><h1>Scriptorium</h1><p>The Bible could not be opened. Check your connection.</p><button className="gold" onClick={open}>Try again</button></div>); }
}
void open();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
