import '@fontsource/yrsa/latin-400.css'; import '@fontsource/yrsa/latin-500.css'; import './style.css'; import { app } from './app';
app(document.getElementById('app')!);
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => undefined));
