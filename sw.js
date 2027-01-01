const CACHE = 'a-compas-v3';

const QR = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';

self.addEventListener('install', e => {
    e.waitUntil((async () => {
        const c = await caches.open(CACHE);

        await c.addAll([
            './',
            './index.html',
            './manifest.json',
            './icon.png'
        ]);

        await c.add(new Request(QR, {
            mode: 'no-cors'
        }));

        await self.skipWaiting();
    })());
});

self.addEventListener('activate', e => {
    e.waitUntil((async () => {
        const keys = await caches.keys();

        await Promise.all(
            keys
                .filter(key =>
                    key.startsWith('a-compas-') &&
                    key !== CACHE
                )
                .map(key => caches.delete(key))
        );

        await self.clients.claim();
    })());
});

self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;

    e.respondWith((async () => {
        const c = await caches.open(CACHE);

        if (e.request.mode === 'navigate') {
            try {
                const response = await fetch(e.request, {
                    cache: 'no-store'
                });

                if (response.ok) {
                    await c.put(
                        './index.html',
                        response.clone()
                    );
                    return response;
                }

                return await c.match('./index.html')
                    || response;

            } catch {
                return await c.match('./index.html')
                    || Response.error();
            }
        }

        const hit = await c.match(e.request);

        return hit || fetch(e.request);
    })());
});
