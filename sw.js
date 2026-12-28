// Service Worker v2 — يمسح كل cache قديم ويسجّل نفسه من جديد
const CACHE_VERSION = 'mk-v2-' + Date.now();

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(key => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

// لا تخزّن أي شيء — اطلب دائماً من الشبكة
self.addEventListener('fetch', event => {
  const req = event.request;
  // طلبات الدخول والحفظ (POST) وطلبات الخادم الخارجي تمر مباشرة دون تدخل
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).catch(() => caches.match(req).then(r => r || Response.error()))
  );
});

// إشعارات الجوال من منصة مَعَاك
self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { title: 'مَعَاك', body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.title || 'مَعَاك', {
    body: d.body || 'لديك تنبيه جديد', icon: '/icon-192.png', badge: '/icon-192.png', dir: 'rtl', lang: 'ar',
    tag: d.tag || undefined, data: { url: d.url || '/' }
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if (c.url.indexOf(url) >= 0 && 'focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
