import '@fontsource/el-messiri/latin-600.css';
import '@fontsource/markazi-text/latin-400.css';
import '@fontsource/markazi-text/latin-600.css';
import './style.css';
import { DEFS, ground } from './art';
import { mount } from './app';
document.body.insertAdjacentHTML('afterbegin', DEFS); document.documentElement.style.setProperty('--ground', ground); mount();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
