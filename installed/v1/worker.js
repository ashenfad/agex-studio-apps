/**
 * Serves the host page, with or without a connection. The browser keeps
 * the scripts a worker imports with the worker, and that is where the
 * page is saved: never in CacheStorage, which any app here can write.
 */
importScripts('/installed/v1/host.js');

var PAGE = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Agex Studio App Sandbox</title></head><body><script>(' + agexHost + ')()</script></body></html>';

// It answers one address, so a new version can take over at once.
self.addEventListener('install', function () { self.skipWaiting(); });

// Everything an app itself asks for goes to the network, untouched.
self.addEventListener('fetch', function (event) {
    if (event.request.mode !== 'navigate') return;
    if (new URL(event.request.url).pathname !== '/installed/v1/') return;
    event.respondWith(new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
});
