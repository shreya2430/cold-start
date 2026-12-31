// Offline copy. New versions win when there is internet. Recordings are kept once you have played them.
const BOX = 'cold-start-1', CORE = ["./", "index.html", "data.js", "videos.js", "leetcode.js", "play.js", "mock.js", "answers.js", "voice.js", "reels.js", "build.js", "words.js", "app.js", "pwa.js", "logo.svg", "manifest.webmanifest", "icons/192.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('cold-start-') && x !== BOX).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), mine = u.origin === location.origin, font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (e.request.method !== 'GET' || !mine && !font) return;
  e.respondWith((async () => {
    const box = await caches.open(BOX), old = await box.match(e.request, { ignoreSearch: mine });
    if (old && (font || /\.mp3$/.test(u.pathname))) return old;
    const net = fetch(e.request).then(r => { if (r.ok) box.put(e.request, r.clone()); return r; });
    if (!old) return net;
    return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(() => ok(old), 3000))]); // slow internet: use the saved copy
  })());
});
