import '@fontsource/jost/latin-500.css'; import '@fontsource/jost/latin-700.css'; import './style.css'; import { open_ } from './app';
void open_(); if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
