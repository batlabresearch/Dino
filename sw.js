// Keeps the whole app on the tablet so it opens without internet. Change V when files change.
const V = 'dino-helper-6';
const FILES = ['./', 'index.html', 'style.css', 'manifest.json', 'icon-192.png', 'icon-512.png', 'fonts/en.ttf', 'fonts/ko.ttf', 'fonts/zh.ttf', 'js/vendor/three.js', 'dino/dinos.json', 'dino/dinos.bin', 'voice/index.json', 'voice/all.mp3', 'voice/more.json', 'voice/more.mp3', 'sound/fx.json', 'sound/fx.mp3',
  ...['actors', 'album', 'bedtime', 'cards', 'critters', 'data', 'dig', 'dinner', 'dino', 'eggs', 'flyers', 'guide', 'home', 'hub', 'icons', 'land', 'looks', 'main', 'maker', 'own', 'parent', 'park', 'players', 'props', 'sfx', 'shape', 'share', 'hops', 'path', 'stages', 'stones', 'store', 'visit', 'voice', 'volcano', 'wild', 'world'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dino-helper-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r ?? fetch(e.request))); });
