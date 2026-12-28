/* ==========================================================================
   Safwat Al-Huffaz Academy — PWA Service Worker (sw.js)
   Strategy:
   - Never caches non-GET requests, authenticated requests, Supabase API/Auth/
     Storage/Functions, or third-party dynamic APIs.
   - Network-first for HTML & JS so security/UI updates apply immediately.
   - Stale-while-revalidate for static CSS/icons/manifest.
   ========================================================================== */

const CACHE_VERSION = 'safwat-shell-v2';
const PRECACHE_URLS = [
    './manifest.json',
    './safwat-design-system.css',
    './logo.png',
    './logo-icon-64.png',
    './logo-touch-180.png'
];

const NEVER_CACHE_HOSTS = [
    'supabase.co',
    'supabase.in',
    'green-api.com',
    'api.aladhan.com',
    'api.alquran.cloud',
    'api.quran.com',
    'ipapi.co',
    'ipwho.is',
    'api.db-ip.com'
];

function shouldBypassCache(request) {
    if (request.method !== 'GET') return true;
    if (request.headers.get('authorization') || request.headers.get('apikey')) return true;

    let url;
    try {
        url = new URL(request.url);
    } catch (_) {
        return true;
    }

    if (url.protocol !== 'https:' && url.protocol !== 'http:') return true;
    if (url.origin !== self.location.origin) return true;

    const host = url.hostname.toLowerCase();
    if (NEVER_CACHE_HOSTS.some((h) => host === h || host.endsWith('.' + h))) return true;

    const path = url.pathname.toLowerCase();
    if (
        path.includes('/auth/') ||
        path.includes('/rest/') ||
        path.includes('/rpc/') ||
        path.includes('/functions/') ||
        path.includes('/storage/') ||
        path.endsWith('/sw.js')
    ) {
        return true;
    }

    return false;
}

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE_VERSION)
            .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => undefined))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key.startsWith('safwat-') && key !== CACHE_VERSION)
                        .map((key) => caches.delete(key))
                )
            )
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (shouldBypassCache(request)) return;

    const url = new URL(request.url);
    const isDocumentOrScript =
        request.mode === 'navigate' ||
        request.destination === 'document' ||
        request.destination === 'script' ||
        url.pathname.endsWith('.html') ||
        url.pathname.endsWith('.js');

    if (isDocumentOrScript) {
        // Network-first so updated HTML/JS and security fixes always win
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        const copy = response.clone();
                        caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)).catch(() => undefined);
                    }
                    return response;
                })
                .catch(() => caches.match(request))
        );
        return;
    }

    // Stale-while-revalidate for static stylesheets, images, and manifest
    event.respondWith(
        caches.match(request).then((cached) => {
            const networkFetch = fetch(request)
                .then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        const copy = response.clone();
                        caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)).catch(() => undefined);
                    }
                    return response;
                })
                .catch(() => cached);
            return cached || networkFetch;
        })
    );
});
