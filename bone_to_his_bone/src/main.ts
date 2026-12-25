import '@fontsource/goudy-bookletter-1911/latin.css'; import '@fontsource/fanwood-text/latin.css'; import '@fontsource/fanwood-text/latin-italic.css'; import './style.css'; import { start } from './app';
start(document.getElementById('app')!); if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
