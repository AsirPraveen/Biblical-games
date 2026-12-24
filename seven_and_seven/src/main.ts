import '@fontsource/federo/latin-400.css';
import '@fontsource/mirza/latin-400.css';
import '@fontsource/mirza/latin-600.css';
import './style.css';
import { begin } from './app';
void begin();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
