// Cafelyn Kasir: simpan file aplikasi di tablet supaya tetap bisa dibuka tanpa internet.
// Naikkan angka VERSI setiap kali file aplikasi diubah.
const VERSI = 'cafelyn-kasir-v2';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png',
  'fonts/Poppins-Regular.ttf', 'fonts/Poppins-Medium.ttf', 'fonts/Poppins-Bold.ttf'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSI).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Sinkron ke Google Sheet tidak pernah disimpan di cache.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Ambil dari cache dulu (cepat dan jalan saat offline), lalu perbarui diam-diam kalau ada internet.
  e.respondWith(caches.open(VERSI).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(res => {
      if (res && res.ok) cache.put(e.request, res.clone());
      return res;
    }).catch(() => null);
    if (cached) { e.waitUntil(fresh); return cached; }
    const res = await fresh;
    return res || cache.match('index.html');
  }));
});
