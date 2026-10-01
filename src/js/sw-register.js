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
    if ('serviceWorker' in navigator) {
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

        // 4. Smooth Background Service Worker Transition (Zero-Reload Policy)
        // Never reload automatically on first-time installation or during active wheel spins/sessions.
        // Updated cache will naturally take effect on future visits or manual user navigations.
        navigator.serviceWorker.addEventListener('controllerchange', function () {
            console.log('[SW] Service Worker controller updated in background.');
        });
    }

    // ============================================================================
    // 5. Intelligent Cross-Platform PWA Installation Prompt (Mobile & Desktop)
    // ============================================================================
    let deferredPwaPrompt = null;
    window.deferredPwaPrompt = null;

    const isAppStandalone = function () {
        return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
               (window.navigator && window.navigator.standalone === true);
    };

    const isIosDevice = function () {
        return /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    };

    const isPromptDismissedRecently = function () {
        try {
            const dismissed = window.localStorage ? window.localStorage.getItem('pwa_prompt_dismissed') : null;
            if (!dismissed) return false;
            const diff = Date.now() - parseInt(dismissed, 10);
            return diff < (3 * 24 * 60 * 60 * 1000); // 3-day cooldown
        } catch (e) {
            return false;
        }
    };

    const PWA_AUTO_DISMISS_MS = 10000; // 10s default timing to disappear
    let pwaAutoDismissTimer = null;
    let pwaSpinCount = 0;

    const hidePwaBanner = function (immediate = false) {
        if (pwaAutoDismissTimer) {
            clearTimeout(pwaAutoDismissTimer);
            pwaAutoDismissTimer = null;
        }
        const banner = document.getElementById('pwa-install-banner');
        if (banner) {
            if (immediate) {
                if (banner.parentNode) banner.parentNode.removeChild(banner);
            } else {
                banner.classList.add('opacity-0', 'translate-y-4');
                setTimeout(function () {
                    if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
                }, 300);
            }
        }
    };
    window.hidePwaBanner = hidePwaBanner;

    const showPwaBanner = function (force = false) {
        if (isAppStandalone() || document.getElementById('pwa-install-banner')) {
            return;
        }

        // Zero-Overlap & Prioritization Rules:
        // When not explicitly requested by user click, review prompt takes priority #1
        if (!force) {
            if (isPromptDismissedRecently()) return;
            if (document.getElementById('review-prompt-banner')) return;
            const reviewModal = document.getElementById('review-modal');
            if (reviewModal && !reviewModal.classList.contains('hidden')) return;
            if (typeof window.isReviewPromptActive === 'function' && window.isReviewPromptActive()) return;
        } else {
            // If user clicked an install button, dismiss review banner smoothly to prevent overlap
            if (typeof window.dismissReviewPrompt === 'function') {
                window.dismissReviewPrompt(false);
            }
        }

        const banner = document.createElement('div');
        banner.id = 'pwa-install-banner';
        banner.className = 'fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-[99999] bg-white/95 backdrop-blur-md p-4 rounded-3xl border border-indigo-100 shadow-2xl flex flex-col gap-3 transition-all duration-300 transform translate-y-0 opacity-100';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-label', 'Install Wheel of Names App');

        const iosDevice = isIosDevice();

        banner.innerHTML = `
            <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 text-white flex items-center justify-center text-2xl shadow-md flex-shrink-0">
                        🎡
                    </div>
                    <div class="min-w-0">
                        <h3 class="text-xs sm:text-sm font-black text-slate-900 leading-tight truncate">Install Wheel of Names</h3>
                        <p class="text-[11px] text-slate-500 mt-0.5 leading-snug">Fast offline access & fullscreen spinning</p>
                    </div>
                </div>
                <button id="pwa-close-btn" type="button" class="text-slate-400 hover:text-slate-600 text-sm p-1 rounded-lg cursor-pointer flex-shrink-0" title="Close">✕</button>
            </div>
            <div id="pwa-ios-instructions" class="${iosDevice ? '' : 'hidden'} text-[11px] bg-indigo-50 p-2.5 rounded-xl border border-indigo-200 text-indigo-900 leading-relaxed">
                <span>📱 <strong>Install on iOS</strong>: Tap the Share button <span class="font-bold">⎋</span> at the bottom of Safari, then tap <strong class="text-indigo-700">'Add to Home Screen' [+]</strong>.</span>
            </div>
            <div class="flex items-center gap-2 pt-0.5">
                <button id="pwa-install-action-btn" type="button" class="${iosDevice ? 'hidden' : 'flex-1'} py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95">
                    <span>📲</span> <span>Install App</span>
                </button>
                <button id="pwa-later-action-btn" type="button" class="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition cursor-pointer">
                    ${iosDevice ? 'Got It' : 'Not Now'}
                </button>
            </div>
        `;

        document.body.appendChild(banner);

        // Auto-disappear timer (10s default) with hover-pause
        const startPwaAutoDismiss = function (delay) {
            if (pwaAutoDismissTimer) clearTimeout(pwaAutoDismissTimer);
            pwaAutoDismissTimer = setTimeout(function () {
                hidePwaBanner();
            }, delay || PWA_AUTO_DISMISS_MS);
        };
        startPwaAutoDismiss(PWA_AUTO_DISMISS_MS);

        banner.addEventListener('mouseenter', function () {
            if (pwaAutoDismissTimer) {
                clearTimeout(pwaAutoDismissTimer);
                pwaAutoDismissTimer = null;
            }
        });
        banner.addEventListener('mouseleave', function () {
            startPwaAutoDismiss(4000); // Resume 4s countdown after mouse leaves
        });
        banner.addEventListener('touchstart', function () {
            if (pwaAutoDismissTimer) {
                clearTimeout(pwaAutoDismissTimer);
                pwaAutoDismissTimer = null;
            }
        }, { passive: true });

        // Close button & Later button
        const dismissHandler = function () {
            try {
                if (window.localStorage) {
                    window.localStorage.setItem('pwa_prompt_dismissed', Date.now().toString());
                }
            } catch (e) {}
            hidePwaBanner();
        };

        const closeBtn = banner.querySelector('#pwa-close-btn');
        if (closeBtn) closeBtn.onclick = dismissHandler;

        const laterBtn = banner.querySelector('#pwa-later-action-btn');
        if (laterBtn) laterBtn.onclick = dismissHandler;

        // Install action button
        const installBtn = banner.querySelector('#pwa-install-action-btn');
        if (installBtn) {
            installBtn.onclick = function () {
                if (deferredPwaPrompt) {
                    deferredPwaPrompt.prompt();
                    deferredPwaPrompt.userChoice.then(function (choice) {
                        if (choice && choice.outcome === 'accepted') {
                            hidePwaBanner();
                        }
                        deferredPwaPrompt = null;
                        window.deferredPwaPrompt = null;
                    });
                } else if (isIosDevice()) {
                    const iosInstr = banner.querySelector('#pwa-ios-instructions');
                    if (iosInstr) iosInstr.classList.remove('hidden');
                    installBtn.classList.add('hidden');
                } else {
                    // Desktop or other browser
                    if (typeof showToast === 'function') {
                        showToast('<span>💻</span> <span>Click the Install icon (⊕) in your browser address bar</span>');
                    }
                    dismissHandler();
                }
            };
        }
    };
    window.showPwaBanner = showPwaBanner;

    // Capture beforeinstallprompt (stores prompt event for explicit installs)
    window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        deferredPwaPrompt = e;
        window.deferredPwaPrompt = e;
    });

    // Progressive Spin Sequencing (Rule: Priority 1 is Review Prompt, Priority 2 is PWA Prompt on spin 4+)
    window.addEventListener('wheel:spin-end', function () {
        pwaSpinCount++;
        if (pwaSpinCount >= 4) {
            setTimeout(function () {
                if (!isAppStandalone() && !isPromptDismissedRecently() && !document.getElementById('pwa-install-banner')) {
                    const reviewBanner = document.getElementById('review-prompt-banner');
                    const reviewModal = document.getElementById('review-modal');
                    const isReviewActive = reviewBanner || (reviewModal && !reviewModal.classList.contains('hidden'));
                    if (!isReviewActive) {
                        showPwaBanner(false);
                    }
                }
            }, 4000);
        }
    });

    // Listen for successful install
    window.addEventListener('appinstalled', function () {
        hidePwaBanner();
        deferredPwaPrompt = null;
        window.deferredPwaPrompt = null;
        if (typeof showToast === 'function') {
            showToast('<span>🎉</span> <span>Wheel of Names USA app installed successfully!</span>');
        }
    });

    // Expose trigger function globally with force option & native prompt priority
    window.triggerPwaInstall = function (force = true) {
        if (isAppStandalone()) {
            if (typeof showToast === 'function') {
                showToast('<span>✅</span> <span>App is already running in standalone mode!</span>');
            }
            return;
        }

        if (deferredPwaPrompt) {
            deferredPwaPrompt.prompt();
            deferredPwaPrompt.userChoice.then(function (choice) {
                if (choice && choice.outcome === 'accepted') {
                    hidePwaBanner();
                }
                deferredPwaPrompt = null;
                window.deferredPwaPrompt = null;
            });
            return;
        }

        showPwaBanner(force);
    };

    // Global Click Event Delegation for any Install PWA trigger buttons
    document.addEventListener('click', function (e) {
        const installBtn = e.target.closest('[data-action="install-pwa"], #nav-install-pwa-btn, #mobile-install-pwa-btn, #drawer-install-pwa-btn, #badge-install-pwa-btn');
        if (installBtn) {
            e.preventDefault();
            if (typeof window.triggerPwaInstall === 'function') {
                window.triggerPwaInstall(true);
            }
        }
    });

    // Clean standalone UX: hide install buttons when already running as standalone app
    const checkStandaloneUi = function () {
        if (isAppStandalone()) {
            document.querySelectorAll('[data-action="install-pwa"], #nav-install-pwa-btn, #mobile-install-pwa-btn, #drawer-install-pwa-btn, #badge-install-pwa-btn').forEach(function (el) {
                el.style.display = 'none';
            });
        }
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkStandaloneUi);
    } else {
        checkStandaloneUi();
    }
})();
