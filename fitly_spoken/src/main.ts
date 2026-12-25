import '@fontsource/castoro/400.css'; import '@fontsource/castoro/400-italic.css'; import '@fontsource/sen/500.css'; import '@fontsource/sen/700.css'; import './style.css'; import { start } from './app';
Promise.all([document.fonts.load('30px Castoro'), document.fonts.load('italic 30px Castoro')]).catch(() => 0).then(start);
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => 0);
