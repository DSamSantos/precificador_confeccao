/* ============================================================
   PRECIFICADOR DA DANIELLE — SERVICE WORKER
   Offline-first, cache-first strategy para PWA
   Version: 1.5.0
   ============================================================ */

const CACHE_NAME = 'precificador-v1.5.0';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/styles/main.css',
  '/styles/tokens.css',
  '/styles/components.css',
  '/styles/layout.css',
  '/styles/tokens-raizes-vivas.css',
  '/scripts/app.js',
  '/scripts/state.js',
  '/scripts/router.js',
  '/scripts/wizard.js',
  '/scripts/components.js',
  '/scripts/pricing.js',
  '/scripts/domain.js',
  '/scripts/cadastros.js',
  '/scripts/historico.js',
  '/logo.jpg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

const CACHE_STRATEGIES = {
  // Cache-first: assets estáticos (CSS, JS, imagens, fontes)
  cacheFirst: ['/styles/', '/scripts/', '/icons/', '/fonts/'],
  // Network-first: HTML, manifest, APIs
  networkFirst: ['/index.html', '/manifest.json'],
  // Stale-while-revalidate: dados dinâmicos (futuro: sync com servidor)
  staleWhileRevalidate: [],
};

// Install: cache static assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => self.skipWaiting())
      .catch((err) => console.error('[SW] Install failed:', err))
  );
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => {
              console.log('[SW] Deleting old cache:', name);
              return caches.delete(name);
            })
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch: apply cache strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // DEV MODE: bypass cache entirely when ?dev=1 is present
  // Usage: http://localhost:3000/?dev=1
  const isDevMode = url.searchParams.has('dev');
  if (isDevMode) {
    console.log('[SW] Dev mode active — bypassing cache for:', request.url);
    return event.respondWith(fetch(request));
  }

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Skip cross-origin (fonts.googleapis.com, etc) - use network only
  if (url.origin !== location.origin) {
    // Allow font requests to pass through
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
      return;
    }
    return;
  }

  // Determine strategy
  let strategy = 'networkFirst';
  if (CACHE_STRATEGIES.cacheFirst.some(path => url.pathname.startsWith(path))) {
    strategy = 'cacheFirst';
  } else if (CACHE_STRATEGIES.networkFirst.some(path => url.pathname === path)) {
    strategy = 'networkFirst';
  }

  event.respondWith(handleRequest(request, strategy));
});

async function handleRequest(request, strategy) {
  const cache = await caches.open(CACHE_NAME);

  if (strategy === 'cacheFirst') {
    // Cache-first: try cache, fallback to network
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
    try {
      const response = await fetch(request);
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    } catch (err) {
      console.error('[SW] Cache-first fetch failed:', err);
      return new Response('Offline', { status: 503 });
    }
  }

  if (strategy === 'networkFirst') {
    // Network-first: try network, fallback to cache
    try {
      const response = await fetch(request);
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    } catch (err) {
      console.log('[SW] Network failed, trying cache:', request.url);
      const cached = await cache.match(request);
      if (cached) {
        return cached;
      }
      // Fallback to offline page
      if (request.mode === 'navigate') {
        const offline = await cache.match('/');
        if (offline) return offline;
      }
      return new Response('Offline', { status: 503 });
    }
  }

  // Default: network only
  return fetch(request);
}

// Background sync (futuro: quando houver API)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-precos') {
    event.waitUntil(syncPrecos());
  }
});

async function syncPrecos() {
  console.log('[SW] Background sync triggered');
  // Implementar quando houver backend
}

// Push notifications (futuro)
self.addEventListener('push', (event) => {
  if (!event.data) return;
  const data = event.data.json();
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-72.png',
      vibrate: [100, 50, 100],
      data: data.url,
      actions: [{ action: 'open', title: 'Abrir' }]
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'open' || !event.action) {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then((clientList) => {
          for (const client of clientList) {
            if (client.url === event.notification.data && 'focus' in client) {
              return client.focus();
            }
          }
          return clients.openWindow(event.notification.data || '/');
        })
    );
  }
});

// Message from main thread
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
  if (event.data === 'getVersion') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
});

console.log('[SW] Service Worker loaded');