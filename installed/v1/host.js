/**
 * The host page of an app in Studio, as one function: `index.html` runs
 * it from the network, and `worker.js` writes it into the page it serves,
 * so the browser can open the page with no connection.
 *
 * Its handshake is the root `index.html`'s: it says it's ready, takes the
 * app's HTML and assets once, from a Studio it knows, and becomes the app.
 * It must not refer to anything outside itself.
 */
function agexHost() {
    'use strict';

    // Nothing to host in a tab of its own.
    if (window.parent === window) return;

    // Keep these in step with the root index.html's.
    var APPROVED_PARENT_ORIGINS = [
        'https://agex.studio',
        'https://ashenfad.github.io',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:4173',
        'http://127.0.0.1:4173',
    ];

    var style = document.createElement('style');
    style.textContent = 'html,body{margin:0;height:100%;background:#0d0e11;color:#888;font:.85rem system-ui,sans-serif}' +
        'body{display:flex;align-items:center;justify-content:center}';
    document.head.appendChild(style);
    document.body.textContent = 'Loading app...';

    // Save the page for next time. A browser that won't (private windows,
    // blocked site data) shows the app all the same. No cache of the
    // imported script: an update is seen when the browser looks for one.
    try {
        navigator.serviceWorker.register('/installed/v1/worker.js', { updateViaCache: 'none' }).catch(function () {});
    } catch (e) { /* not offered here */ }

    window.addEventListener('message', function onMessage(event) {
        var data = event.data;
        if (event.source !== window.parent || APPROVED_PARENT_ORIGINS.indexOf(event.origin) === -1) return;
        if (!data || data.type !== 'agex-host-init' || typeof data.html !== 'string') return;
        window.removeEventListener('message', onMessage);

        // Blob URLs made here belong to this window, which document.open()
        // keeps, so they serve the app.
        var urls = (Array.isArray(data.assets) ? data.assets : []).map(function (blob) {
            return blob instanceof Blob ? URL.createObjectURL(blob) : null;
        });
        var html = data.html.replace(/agex-asset:(\d+):/g, function (token, n) {
            return urls[Number(n)] || token;
        });
        // Where the app's injected scripts post to.
        window.__AGEX_PARENT_ORIGIN = event.origin;
        document.open();
        document.write(html);
        document.close();
    });

    // '*': the parent isn't known yet, and this says nothing of the app.
    window.parent.postMessage({ type: 'agex-host-ready', assets: 1 }, '*');
}
