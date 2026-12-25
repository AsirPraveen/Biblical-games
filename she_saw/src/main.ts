import '@fontsource/bricolage-grotesque/latin-400.css'; import '@fontsource/bricolage-grotesque/latin-700.css'; import '@fontsource/young-serif/latin-400.css'; import './style.css'; import { start } from './app';
start(document.getElementById('app')!); if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
