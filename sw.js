const V = 'zaiko-18';
const SHELL = ['./', 'index.html', 'lab.html', 'platform.js', 'config.js', 'store-local.js', 'store-firebase.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('zaiko-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const keep = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(x => x.put(e.request, c))); } return r; };
  const hit = () => caches.match(e.request, { ignoreSearch: true });
  /* 大きい部品は保存済みを使って通信を減らし、本体は新しいものを優先する */
  if (/\/(firebase-|zxing|reader-wasm|icon-|maskable-)[^/]*$/.test(u.pathname)) e.respondWith(hit().then(r => r || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(() => hit().then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
