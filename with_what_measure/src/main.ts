import '@fontsource/inknut-antiqua/latin-400.css'; import '@fontsource/inknut-antiqua/latin-600.css'; import '@fontsource/faustina/latin-400.css'; import '@fontsource/faustina/latin-600.css'; import './style.css'; import { start } from './app';
start(document.getElementById('app')!); if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
