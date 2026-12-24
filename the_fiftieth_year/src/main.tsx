import '@fontsource/forum/latin-400.css';
import '@fontsource/alegreya-sans/latin-500.css';
import './style.css';
import { render } from 'solid-js/web';
import App from './App';
render(() => <App />, document.getElementById('app')!);
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
