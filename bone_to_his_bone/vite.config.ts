import { createHash } from 'node:crypto'; import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Writes a small service worker that keeps the whole game on the device. */
const offline = (): Plugin => ({
  name: 'offline',
  apply: 'build',
  generateBundle(_, bundle) {
    const files = [...readdirSync('public/art').map((f) => `art/${f}`), './', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', ...Object.keys(bundle).filter((f) => !/\.(html|woff)$/.test(f))];
    const hash = createHash('sha256'); for (const f of readdirSync('public/art')) hash.update(readFileSync(`public/art/${f}`));
    for (const f of Object.values(bundle)) hash.update(f.fileName).update(f.type === 'chunk' ? f.code : f.source);
    this.emitFile({
      type: 'asset', fileName: 'sw.js', source: `const NAME = 'bone-to-his-bone-${hash.digest('hex').slice(0, 10)}';
const FILES = ${JSON.stringify(files)};
// Only ever look in this version's own copy.
const kept = (what) => caches.open(NAME).then((c) => c.match(what, { ignoreSearch: true }));
addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('bone-to-his-bone-') && k !== NAME).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Pages: newest first, the kept copy when offline. Everything else has its version in its name.
  e.respondWith(e.request.mode === 'navigate'
    ? fetch(e.request).catch(() => kept('./'))
    : kept(e.request).then((hit) => hit || fetch(e.request)));
});
` });
  },
});
export default defineConfig({ base: './', plugins: [offline()], build: { target: 'es2020' } });
