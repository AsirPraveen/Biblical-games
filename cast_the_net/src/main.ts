import '@fontsource/bellefair/latin-400.css';
import '@fontsource/mulish/latin-400.css';
import '@fontsource/mulish/latin-700.css';
import './style.css';
import { begin_ } from './app';
void begin_();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
