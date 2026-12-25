import '@fontsource/frank-ruhl-libre/hebrew-500.css';
import '@fontsource/bellota-text/latin-400.css';
import '@fontsource/bellota-text/latin-700.css';
import './style.css';
import { begin } from './app';
void begin();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
