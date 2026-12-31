// Service Worker: hält das Spiel offline verfügbar. Bei Änderungen VERSION erhöhen.
const VERSION = 'schnaegg-v52-e2174aef6b';
const FILES = [
  'web/start.js', 'web/rahmen.css',
  './', 'index.html', 'styles.css', 'fonts/fredoka-latin.woff2', 'fonts/bagel-fat-one-latin.woff2', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'src/main.js', 'src/engine.js', 'src/render.js', 'src/sprites.js', 'src/config.js', 'src/levels.js',
  'src/meta.js', 'src/garden.js', 'src/audio.js', 'src/tutorial.js', 'src/achievements.js', 'src/weekly.js', 'src/almanac.js', 'src/editor.js',
  'src/ui.js', 'src/store.js', 'src/juice.js', 'src/intro.js', 'src/scene.js', 'src/logo.js', 'src/cards.js', 'src/loadout.js', 'src/tasks.js', 'src/music.js',
  'src/ranks.js', 'src/story.js', 'src/scenes.js', 'src/land.js', 'src/map.js', 'src/film.js', 'src/chatter.js', 'src/idle.js', 'src/snails.js', 'src/quirks.js', 'src/stage.js', 'src/voice.js', 'src/uniform.js', 'src/native.js', 'src/report.js', 'src/legal.js', 'src/postcard.js', 'src/review.js',
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  // Nur eigene Caches: Auf chaschjasse.ch liegt daneben der Cache von «Chasch Jasse?»
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('schnaegg-') && k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => hit)));
});
