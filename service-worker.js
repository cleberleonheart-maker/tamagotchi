const CACHE_NAME = 'tamavida-v47';
const CACHE_PREFIX = 'tamavida-';
const CACHE_VERSION = CACHE_NAME.slice(CACHE_PREFIX.length).replace('v', '');
const APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=47',
  './js/data.js?v=47',
  './js/audio.js?v=47',
  './js/engine.js?v=47',
  './js/i18n.js?v=47',
  './js/sync.js?v=47',
  './js/games.js?v=47',
  './js/ui.js?v=47',
  './js/app.js?v=47',
  './manifest.json?v=47',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function careNotification(title, body, tag) {
  return self.registration.showNotification(title, {
    body: body,
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: tag || 'tamavida-care',
    data: { action: 'feed' }
  });
}

self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (error) { payload = { body: event.data ? event.data.text() : '' }; }
  event.waitUntil(careNotification(payload.title || '🐾 TamaVida', payload.body || 'Seu bichinho precisa de você!', payload.tag));
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag !== 'tamavida-care') return;
  event.waitUntil(careNotification('⏰ Hora de cuidar do seu bichinho', 'Alimente, brinque ou dê banho para manter tudo em dia.', 'tamavida-periodic'));
});

self.addEventListener('sync', (event) => {
  if (event.tag !== 'tamavida-care') return;
  event.waitUntil(careNotification('🐾 TamaVida', 'Seu bichinho está esperando por você!', 'tamavida-sync'));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const action = (event.notification.data && event.notification.data.action) || 'feed';
  const target = './index.html?action=' + encodeURIComponent(action);
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) { client.focus(); return client.navigate(target); }
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
      return null;
    })
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          return caches.open(CACHE_NAME)
            .then((cache) => cache.put('./index.html', copy))
            .then(() => response)
            .catch(() => response);
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached && url.searchParams.get('v') === CACHE_VERSION) return cached;
      const fresh = fetch(request).then((response) => {
        if (!response.ok) return response;
        const copy = response.clone();
        return caches.open(CACHE_NAME)
          .then((cache) => cache.put(request, copy))
          .then(() => response)
          .catch(() => response);
      }).catch(() => cached);
      return cached || fresh;
    })
  );
});
