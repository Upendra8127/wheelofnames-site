// ============================================================================
// WHEEL OF NAMES USA - INSTANT SERVICE WORKER & CLIENT CACHE AUTO-UPDATE
// Version: 3.0.1
// ============================================================================
(function () {
    'use strict';

    if (typeof window === 'undefined') return;

    const CURRENT_APP_VERSION = '3.0.1';

    // 1. Proactive Client-Side Version Check & Stale Cache Purge
    try {
        const storedVersion = window.localStorage ? window.localStorage.getItem('wheel_app_version') : null;
        if (storedVersion && storedVersion !== CURRENT_APP_VERSION) {
            console.log(`[CacheBuster] App updated: ${storedVersion} -> ${CURRENT_APP_VERSION}. Purging old cache...`);
            if (window.localStorage) {
                window.localStorage.setItem('wheel_app_version', CURRENT_APP_VERSION);
            }
            if ('caches' in window) {
                caches.keys().then((names) => {
                    return Promise.all(names.map((n) => caches.delete(n)));
                }).then(() => {
                    console.log('[CacheBuster] Caches cleared.');
                });
            }
        } else if (window.localStorage) {
            window.localStorage.setItem('wheel_app_version', CURRENT_APP_VERSION);
        }
    } catch (e) {
        // Restricted storage context (private mode), proceed safely
    }

    // 2. Service Worker Registration with Zero-Cache Policy
    if (!('serviceWorker' in navigator)) {
        return;
    }

    window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
            .then(function (registration) {
                // Immediately check for updates on load
                registration.update();

                // Periodic update check every 10 minutes
                setInterval(function () {
                    registration.update();
                }, 10 * 60 * 1000);

                // When an updated worker is found
                registration.onupdatefound = function () {
                    const installingWorker = registration.installing;
                    if (!installingWorker) return;

                    installingWorker.onstatechange = function () {
                        if (installingWorker.state === 'installed') {
                            if (navigator.serviceWorker.controller) {
                                console.log('[SW] New version ready. Activating immediately...');
                                if (registration.waiting) {
                                    registration.waiting.postMessage({ action: 'skipWaiting' });
                                }
                            }
                        }
                    };
                };
            })
            .catch(function (err) {
                console.warn('[SW] Registration notice:', err);
            });
    });

    // 3. Auto-update on Tab Visibility Return
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible' && navigator.serviceWorker.controller) {
            navigator.serviceWorker.ready.then(function (registration) {
                registration.update();
            });
        }
    });

    // 4. Auto-Reload when New Service Worker Takes Control
    let isRefreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!isRefreshing) {
            isRefreshing = true;
            console.log('[SW] New Service Worker active. Reloading with fresh assets...');
            window.location.reload();
        }
    });
})();
