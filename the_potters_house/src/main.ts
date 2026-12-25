import '@fontsource/gilda-display/latin-400.css'; import '@fontsource/figtree/latin-400.css'; import '@fontsource/figtree/latin-600.css'; import './style.css'; import { open } from './app';
void open(); if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
