import '@fontsource/brygada-1918/latin-500.css'; import '@fontsource/brygada-1918/latin-500-italic.css'; import '@fontsource/gloock/latin-400.css'; import './style.css'; import { app } from './app';
app(document.getElementById('app')!);
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => undefined));
