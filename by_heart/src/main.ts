import '@fontsource/andada-pro/latin-400.css';
import '@fontsource/andada-pro/latin-600.css';
import './style.css';
import { begin } from './app';
begin();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
