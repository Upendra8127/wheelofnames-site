// ============================================================================
// WHEEL OF NAMES USA - INSTANT SERVICE WORKER AUTO-UPDATE REGISTRATION
// ============================================================================
(function () {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
        return;
    }

    // Register Service Worker with zero HTTP cache lock
    window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
            .then(function (registration) {
                // Immediately check for SW updates on load
                registration.update();

                // Periodic check every 15 minutes
                setInterval(function () {
                    registration.update();
                }, 15 * 60 * 1000);

                // Listen for update found
                registration.onupdatefound = function () {
                    var installingWorker = registration.installing;
                    if (!installingWorker) return;

                    installingWorker.onstatechange = function () {
                        if (installingWorker.state === 'installed') {
                            if (navigator.serviceWorker.controller) {
                                // New update available! Trigger immediate activation
                                console.log('[SW] New version available! Activating instantly...');
                                if (registration.waiting) {
                                    registration.waiting.postMessage({ action: 'skipWaiting' });
                                }
                            }
                        }
                    };
                };
            })
            .catch(function (err) {
                console.warn('[SW] Registration failed:', err);
            });
    });

    // Check for updates whenever user returns to the tab
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible' && navigator.serviceWorker.controller) {
            navigator.serviceWorker.ready.then(function (registration) {
                registration.update();
            });
        }
    });

    // Auto-reload seamlessly when a new service worker claims the page
    var refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!refreshing) {
            refreshing = true;
            console.log('[SW] Controller changed. Refreshing page to load latest version...');
            window.location.reload();
        }
    });
})();
