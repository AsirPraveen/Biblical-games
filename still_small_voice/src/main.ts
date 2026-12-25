import '@fontsource/klee-one/latin-600.css'; import '@fontsource/zen-antique/latin-400.css'; import './style.css'; import { app } from './app';
const go = () => app(document.getElementById('app')!); Promise.race([Promise.all([document.fonts.load('600 20px "Klee One"'), document.fonts.load('400 40px "Zen Antique"')]), new Promise((r) => setTimeout(r, 2500))]).then(go, go);
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => undefined));
