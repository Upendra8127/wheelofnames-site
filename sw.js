// ============================================================================
// WHEEL OF NAMES USA - SERVICE WORKER WITH INSTANT AUTO-UPDATE
// Version: 2.2.1
// Strategy: Network-First with Instant Claim & Auto-Purge of Old Caches
// ============================================================================

const CACHE_NAME = 'wheelofnames-cache-v2.2.1';

// Static essential shell files (if network is unavailable)
const PRECACHE_ASSETS = [
    '/',
    '/favicon.svg',
    '/manifest.json'
];

// Install: pre-cache minimal assets & skip waiting immediately
self.addEventListener('install', (event) => {
    self.skipWaiting(); // Force active immediately without waiting for tabs to close
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(PRECACHE_ASSETS).catch((err) => {
                console.warn('[SW] Pre-cache warning:', err);
            });
        })
    );
});

// Activate: purge ALL outdated caches and claim clients immediately
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((existingCacheName) => {
                    if (existingCacheName !== CACHE_NAME) {
                        console.log('[SW] Deleting stale cache:', existingCacheName);
                        return caches.delete(existingCacheName);
                    }
                })
            );
        }).then(() => {
            console.log('[SW] Claiming clients for version:', CACHE_NAME);
            return self.clients.claim(); // Take control of all clients immediately
        })
    );
});

// Fetch: Network-First strategy to ensure fresh content is ALWAYS loaded first
self.addEventListener('fetch', (event) => {
    // Only handle GET requests
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);

    // Skip cross-origin ads, tracking, Google Analytics, Tone CDN
    if (url.origin !== self.location.origin) {
        return;
    }

    // Never cache service worker or manifest
    if (url.pathname.endsWith('sw.js') || url.pathname.endsWith('manifest.json')) {
        event.respondWith(fetch(event.request, { cache: 'no-store' }));
        return;
    }

    // Network-First with cache fallback
    event.respondWith(
        fetch(event.request)
            .then((networkResponse) => {
                // If valid response, update cache in background
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return networkResponse;
            })
            .catch(() => {
                // Offline fallback: serve from cache if available
                return caches.match(event.request).then((cachedResponse) => {
                    if (cachedResponse) {
                        return cachedResponse;
                    }
                    // If navigation request and no cache, return root offline if present
                    if (event.request.mode === 'navigate') {
                        return caches.match('/');
                    }
                });
            })
    );
});

// Listen for skipWaiting messages from client
self.addEventListener('message', (event) => {
    if (event.data && (event.data.action === 'skipWaiting' || event.data === 'skipWaiting')) {
        self.skipWaiting();
    }
});
