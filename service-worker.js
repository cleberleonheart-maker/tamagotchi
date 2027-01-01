const CACHE_NAME = 'tamavida-v56';
const CACHE_PREFIX = 'tamavida-';
const CACHE_VERSION = CACHE_NAME.slice(CACHE_PREFIX.length).replace('v', '');
const CARE_CACHE = 'care-state';
const CARE_STATE_URL = './__care-state__.json';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=56',
  './js/data.js?v=56',
  './js/audio.js?v=56',
  './js/engine.js?v=56',
  './js/i18n.js?v=56',
  './js/sync.js?v=56',
  './js/games.js?v=56',
  './js/ui.js?v=56',
  './js/app.js?v=56',
  './manifest.json?v=56',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => Promise.all(APP_SHELL.map((asset) =>
      // Mantém a instalação resiliente (não aborta por um asset), mas registra
      // a falha para diagnóstico — antes era engolida em silêncio.
      cache.add(asset).catch((err) => { console.error('[sw] falha ao cachear:', asset, err); })
    )))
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
  if (!event.data || typeof event.data !== 'object') return;
  if (event.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data.type === 'CARE_STATE') saveCareState(event.data);
});

let careState = null;

function saveCareState(data) {
  careState = data;
  return caches.open(CARE_CACHE)
    .then((cache) => cache.put(CARE_STATE_URL, new Response(JSON.stringify(data))))
    .catch(() => undefined);
}

function readCareState() {
  if (careState !== null) return Promise.resolve(careState);
  return caches.open(CARE_CACHE)
    .then((cache) => cache.match(CARE_STATE_URL))
    .then((response) => (response ? response.json() : null))
    .catch(() => null);
}

function careNotification(title, body, tag) {
  return self.registration.showNotification(title, {
    body: body,
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: tag || 'tamavida-care',
    actions: [
      { action: 'feed', title: '🍗 Alimentar' },
      { action: 'play', title: '🎮 Brincar' }
    ],
    data: { action: 'feed' }
  });
}

function notifyIfNeedy(title, tag) {
  return readCareState().then((data) => {
    if (!data || !data.enabled) return;
    if (data.critical) {
      return careNotification('🚨 ' + title, 'Seu bichinho está em estado crítico e precisa de um elixir.', tag);
    }
    const alerts = Array.isArray(data.alerts) ? data.alerts : [];
    if (!alerts.length) return;
    return careNotification(title, alerts.slice(0, 3).join(' • '), tag);
  });
}

self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (error) { payload = { body: event.data ? event.data.text() : '' }; }
  event.waitUntil(readCareState().then((data) => {
    if (!data || !data.enabled) return;
    return careNotification(payload.title || '🐾 TamaVida', payload.body || 'Seu bichinho precisa de você!', payload.tag);
  }));
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag !== 'tamavida-care') return;
  event.waitUntil(notifyIfNeedy('⏰ Hora de cuidar do seu bichinho', 'tamavida-periodic'));
});

self.addEventListener('sync', (event) => {
  if (event.tag !== 'tamavida-care') return;
  event.waitUntil(notifyIfNeedy('🐾 TamaVida', 'tamavida-sync'));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const action = event.action || (event.notification.data && event.notification.data.action) || 'feed';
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

function cacheableAsset(response, url) {
  if (!response.ok) return false;
  const type = (response.headers.get('content-type') || '').toLowerCase();
  if (!type.includes('javascript') && !type.includes('text/css') && !type.includes('image') && !type.includes('json')) return false;
  return !(type.includes('text/html') && (url.pathname.endsWith('.js') || url.pathname.endsWith('.css')));
}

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
        .catch(() => caches.match('./index.html').then((cached) => cached || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const currentVersion = url.searchParams.get('v') === CACHE_VERSION;
      if (cached && currentVersion) return cached;
      const network = fetch(request).then((response) => {
        if (cacheableAsset(response, url)) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
        }
        return response;
      });
      if (cached) {
        network.catch(() => undefined);
        return cached;
      }
      return network.catch(() => new Response('', { status: 504, statusText: 'Offline' }));
    })
  );
});
