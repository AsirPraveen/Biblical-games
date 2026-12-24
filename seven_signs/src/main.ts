import '@fontsource/forum/latin-400.css';
import '@fontsource/caudex/latin-400.css';
import '@fontsource/caudex/latin-700.css';
import './style.css';
import { begin } from './app';
void begin();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
