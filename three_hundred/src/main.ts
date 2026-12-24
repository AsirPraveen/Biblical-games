import '@fontsource/reem-kufi/latin-400.css';
import '@fontsource/reem-kufi/latin-600.css';
import './style.css';
import { start } from './app';
void start();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
