/* Kunang service worker
   - Aplikasi tetap terbuka saat offline (panggilan AI tidak pernah di-cache).
   - Ketuk notifikasi → membuka/memfokuskan aplikasi.
   - Periodic Background Sync (Chrome Android, aplikasi terpasang): cek pengingat & streak secara berkala. */
const CACHE = 'eduos-v31';
const V = '?v=31';
const SHELL = [
  './', 'app.html', 'manifest.webmanifest', 'css/style.css' + V, 'css/ui.css' + V,
  ...['config', 'icons', 'avatars', 'avastyles', 'store', 'ai', 'engine', 'art', 'map3d', 'fx', 'notify', 'materials', 'tools', 'convos', 'chatkit', 'app', 'autofill', 'arena', 'koleksi', 'malam', 'fokus', 'bagikan', 'rekom', 'shorts'].map(n => 'js/' + n + '.js' + V),
  'js/vendor/three.module.min.js', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('eduos-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // AI API, CDN, YouTube → jaringan
  e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('app.html'))));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(x => 'focus' in x);
    return c ? c.focus() : self.clients.openWindow('./');
  }));
});

/* Best-effort: browser menentukan kapan ini berjalan (biasanya beberapa jam sekali). */
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'eduos-check') return;
  e.waitUntil((async () => {
    const c = await caches.open('eduos-state');
    const res = await c.match('state.json'); if (!res) return;
    const st = await res.json(), now = new Date();
    const shown = new Set(((await (await c.match('shown.json'))?.json().catch(() => [])) || []));
    const show = (id, title, body) => { if (shown.has(id)) return; shown.add(id); return self.registration.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: id }); };
    for (const r of st.reminders || []) if (new Date(r.at) <= now) await show('rem-' + r.id, 'Pengingat Kunang', r.message);
    const today = now.toISOString().slice(0, 10);
    if (now.getHours() >= 17 && st.lastStudy !== today && st.streak > 0) await show('streak-' + today, 'Streak ' + st.streak + ' hari menunggumu', 'Belajar sebentar hari ini supaya apinya tetap menyala.');
    await c.put('shown.json', new Response(JSON.stringify([...shown].slice(-200))));
  })());
});
