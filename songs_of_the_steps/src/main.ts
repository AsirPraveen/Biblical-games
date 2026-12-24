import '@fontsource/grenze-gotisch/latin-500.css';
import '@fontsource/grenze/latin-400.css';
import './style.css';
import './app';
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
