const CACHE_NAME = 'relationship-support-v1';
const ASSETS = [
    './',
    './index.html',
    './manifest.json'
];

// Установка
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS))
            .then(() => self.skipWaiting())
    );
});

// Активация
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// Запросы
self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request)
            .then(cached => {
                if (cached) return cached;
                
                return fetch(e.request)
                    .then(response => {
                        if (!response || response.status !== 200) {
                            return response;
                        }
                        
                        const responseClone = response.clone();
                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(e.request, responseClone));
                        
                        return response;
                    })
                    .catch(() => {
                        // Офлайн fallback
                        if (e.request.destination === 'document') {
                            return caches.match('./index.html');
                        }
                    });
            })
    );
});
