import '@fontsource/marcellus/latin-400.css';
import '@fontsource/alata/latin-400.css';
import './style.css';
import { createApp } from 'vue';
import App from './App.vue';
createApp(App).mount('#app');
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js');
