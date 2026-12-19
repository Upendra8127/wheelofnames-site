// ============================================================================
// WHEEL OF NAMES USA - INTERACTIVE COMMUNITY REVIEW & FEEDBACK CONTROLLER
// Version: 3.0.1
// ============================================================================
(function () {
    'use strict';

    if (typeof window === 'undefined') return;

    let selectedRating = 5;
    let hoveredRating = 0;
    let sessionSpinCount = 0;
    let promptCheckTimer = null;

    const MIN_SPINS_FOR_PROMPT = 2; // Prompt on 2nd spin or later in session
    const DISMISS_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days cooldown on dismiss (72h)
    const REVIEWED_SUPPRESSION_MS = 60 * 24 * 60 * 60 * 1000; // 60 days suppression after review

    const RATING_LABELS = {
        en: {
            5: '⭐⭐⭐⭐⭐ Outstanding!',
            4: '⭐⭐⭐⭐ Very Good',
            3: '⭐⭐⭐ Good',
            2: '⭐⭐ Fair',
            1: '⭐ Needs Improvement',
            thankYou: 'Thank you for your review! ⭐⭐⭐⭐⭐',
            subject: '🎡 New Wheel of Names User Review'
        },
        es: {
            5: '⭐⭐⭐⭐⭐ ¡Excelente!',
            4: '⭐⭐⭐⭐ Muy Bueno',
            3: '⭐⭐⭐ Bueno',
            2: '⭐⭐ Regular',
            1: '⭐ Necesita Mejorar',
            thankYou: '¡Muchas gracias por tu valoración! ⭐⭐⭐⭐⭐',
            subject: '🎡 Nueva Valoración de Rueda de Nombres'
        },
        pt: {
            5: '⭐⭐⭐⭐⭐ Excelente!',
            4: '⭐⭐⭐⭐ Muito Bom',
            3: '⭐⭐⭐ Bom',
            2: '⭐⭐ Regular',
            1: '⭐ Precisa Melhorar',
            thankYou: 'Muito obrigado pela sua avaliação! ⭐⭐⭐⭐⭐',
            subject: '🎡 Nova Avaliação de Roleta de Nomes'
        }
    };

    const PROMPT_STRINGS = {
        en: {
            title: 'Enjoying the wheel?',
            subtitle: 'Rate your spin experience:',
            later: 'Maybe later'
        },
        es: {
            title: '¿Disfrutando de la ruleta?',
            subtitle: 'Valora tu experiencia de giro:',
            later: 'Quizás después'
        },
        pt: {
            title: 'Gostando da roleta?',
            subtitle: 'Avalie sua experiência:',
            later: 'Talvez mais tarde'
        }
    };

    function getLang() {
        const path = window.location.pathname || '';
        if (path.startsWith('/es') || document.documentElement.lang === 'es') return 'es';
        if (path.startsWith('/pt') || document.documentElement.lang === 'pt') return 'pt';
        return 'en';
    }

    function openReviewModal(defaultRating) {
        const modal = document.getElementById('review-modal');
        if (!modal) return;

        selectedRating = (typeof defaultRating === 'number' && defaultRating >= 1 && defaultRating <= 5) ? defaultRating : 5;
        hoveredRating = 0;
        updateStarsUI();

        const textarea = document.getElementById('review-feedback-input');
        if (textarea) textarea.value = '';

        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.classList.add('overflow-hidden');
    }

    function closeReviewModal() {
        const modal = document.getElementById('review-modal');
        if (!modal) return;

        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.classList.remove('overflow-hidden');
    }

    function updateStarsUI() {
        const activeRating = hoveredRating || selectedRating;
        const starBtns = document.querySelectorAll('.review-star-btn');
        const labelEl = document.getElementById('review-rating-label');
        const lang = getLang();
        const labels = RATING_LABELS[lang] || RATING_LABELS.en;

        starBtns.forEach(function (btn) {
            const starVal = parseInt(btn.getAttribute('data-star') || '0', 10);
            if (starVal <= activeRating) {
                btn.classList.add('text-amber-400');
                btn.classList.remove('text-slate-200');
            } else {
                btn.classList.add('text-slate-200');
                btn.classList.remove('text-amber-400');
            }
        });

        if (labelEl) {
            labelEl.textContent = labels[activeRating] || labels[5];
        }
    }

    function shouldShowReviewPrompt() {
        try {
            // 1. If user already submitted a review within 60 days
            const reviewedTime = window.localStorage ? parseInt(window.localStorage.getItem('wheel_user_reviewed') || '0', 10) : 0;
            if (reviewedTime > 0) {
                if (Date.now() - reviewedTime < REVIEWED_SUPPRESSION_MS) {
                    return false;
                }
            }

            // 2. If dismissed in the current session
            if (window.sessionStorage && window.sessionStorage.getItem('wheel_prompt_dismissed_session') === 'true') {
                return false;
            }

            // 3. If dismissed recently (3 days cooldown)
            const dismissedTime = window.localStorage ? parseInt(window.localStorage.getItem('wheel_review_prompt_dismissed') || '0', 10) : 0;
            if (dismissedTime > 0) {
                if (Date.now() - dismissedTime < DISMISS_COOLDOWN_MS) {
                    return false;
                }
            }

            // 4. If auto-dismissed without interaction, wait at least 3 spins
            if (lastAutoDismissSpin > 0 && (sessionSpinCount - lastAutoDismissSpin < 3)) {
                return false;
            }

            // 5. Do not show if prompt banner is already on the page
            if (document.getElementById('review-prompt-banner')) {
                return false;
            }

            // 6. Do not show if review modal is already open
            const modal = document.getElementById('review-modal');
            if (modal && !modal.classList.contains('hidden')) {
                return false;
            }

            return true;
        } catch (e) {
            return false;
        }
    }

    const PROMPT_AUTO_DISMISS_MS = 10000; // 10s default timing to disappear
    let promptAutoDismissTimer = null;
    let lastAutoDismissSpin = 0;

    function dismissReviewPrompt(isExplicitDismiss) {
        if (typeof isExplicitDismiss === 'undefined') isExplicitDismiss = true;

        if (promptAutoDismissTimer) {
            clearTimeout(promptAutoDismissTimer);
            promptAutoDismissTimer = null;
        }

        const banner = document.getElementById('review-prompt-banner');
        if (banner) {
            banner.classList.add('opacity-0', 'translate-y-4');
            setTimeout(function () {
                if (banner && banner.parentNode) {
                    banner.parentNode.removeChild(banner);
                }
            }, 300);
        }

        if (isExplicitDismiss) {
            try {
                if (window.localStorage) {
                    window.localStorage.setItem('wheel_review_prompt_dismissed', Date.now().toString());
                }
                if (window.sessionStorage) {
                    window.sessionStorage.setItem('wheel_prompt_dismissed_session', 'true');
                }
            } catch (e) {}
        } else {
            // Auto-disappeared due to timeout: require at least 3 more spins before reconsidering
            lastAutoDismissSpin = sessionSpinCount;
        }
    }

    function showReviewPromptBanner() {
        // Zero-Overlap UX: Review prompt has priority #1. Immediately hide PWA banner if present
        if (typeof window.hidePwaBanner === 'function') {
            window.hidePwaBanner(true);
        }
        const pwaEl = document.getElementById('pwa-install-banner');
        if (pwaEl && pwaEl.parentNode) {
            pwaEl.parentNode.removeChild(pwaEl);
        }

        if (!shouldShowReviewPrompt()) return;

        const lang = getLang();
        const t = PROMPT_STRINGS[lang] || PROMPT_STRINGS.en;

        const banner = document.createElement('div');
        banner.id = 'review-prompt-banner';
        banner.className = 'fixed bottom-4 right-4 sm:right-6 z-[99998] max-w-sm w-[calc(100vw-2rem)] sm:w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 rounded-2xl border border-amber-300 dark:border-amber-600/40 shadow-2xl transition-all duration-300 transform translate-y-8 opacity-0';
        banner.setAttribute('role', 'complementary');
        banner.setAttribute('aria-label', t.title);

        banner.innerHTML = `
            <div class="flex items-start justify-between gap-3 mb-2">
                <div class="flex items-center gap-2">
                    <span class="text-xl">🎡</span>
                    <span class="text-sm font-bold text-slate-900 dark:text-white leading-tight">${t.title}</span>
                </div>
                <button type="button" id="review-prompt-close-btn" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 transition cursor-pointer" aria-label="Close">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 mb-3">${t.subtitle}</p>
            <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5" id="review-prompt-stars">
                    ${[1, 2, 3, 4, 5].map(function (star) {
                        return `<button type="button" class="review-prompt-star-btn text-2xl text-amber-400 hover:text-amber-500 hover:scale-125 transition-transform cursor-pointer focus:outline-none" data-prompt-star="${star}" title="${star} Stars" aria-label="${star} Stars">★</button>`;
                    }).join('')}
                </div>
                <button type="button" id="review-prompt-dismiss-link" class="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition underline underline-offset-2 cursor-pointer">
                    ${t.later}
                </button>
            </div>
        `;

        document.body.appendChild(banner);

        // Auto-disappear timer (10s default) with hover-pause
        function startAutoDismiss(ms) {
            if (promptAutoDismissTimer) clearTimeout(promptAutoDismissTimer);
            promptAutoDismissTimer = setTimeout(function () {
                dismissReviewPrompt(false);
            }, ms || PROMPT_AUTO_DISMISS_MS);
        }
        startAutoDismiss(PROMPT_AUTO_DISMISS_MS);

        banner.addEventListener('mouseenter', function () {
            if (promptAutoDismissTimer) {
                clearTimeout(promptAutoDismissTimer);
                promptAutoDismissTimer = null;
            }
        });
        banner.addEventListener('mouseleave', function () {
            startAutoDismiss(4000); // 4s after cursor leaves
        });
        banner.addEventListener('touchstart', function () {
            if (promptAutoDismissTimer) {
                clearTimeout(promptAutoDismissTimer);
                promptAutoDismissTimer = null;
            }
        }, { passive: true });

        const anim = (typeof window.requestAnimationFrame === 'function') ? window.requestAnimationFrame : function (cb) { setTimeout(cb, 20); };
        anim(function () {
            banner.classList.remove('translate-y-8', 'opacity-0');
            banner.classList.add('translate-y-0', 'opacity-100');
        });
    }

    function handleSpinEnd() {
        sessionSpinCount++;
        try {
            if (window.sessionStorage) {
                const stored = parseInt(window.sessionStorage.getItem('wheel_session_spins') || '0', 10);
                sessionSpinCount = Math.max(sessionSpinCount, stored + 1);
                window.sessionStorage.setItem('wheel_session_spins', sessionSpinCount.toString());
            }
        } catch (e) {}

        if (sessionSpinCount < MIN_SPINS_FOR_PROMPT) {
            return;
        }

        if (!shouldShowReviewPrompt()) {
            return;
        }

        if (promptCheckTimer) {
            clearInterval(promptCheckTimer);
            promptCheckTimer = null;
        }

        let elapsedSeconds = 0;
        const maxWaitSeconds = 12;

        promptCheckTimer = setInterval(function () {
            elapsedSeconds++;
            const winnerModal = document.getElementById('winner-modal');
            const isWinnerModalOpen = winnerModal && !winnerModal.classList.contains('hidden');

            // If winner modal is closed or after 4 seconds of spin, trigger prompt banner
            if ((!isWinnerModalOpen && elapsedSeconds >= 2) || elapsedSeconds >= 4) {
                clearInterval(promptCheckTimer);
                promptCheckTimer = null;
                if (shouldShowReviewPrompt()) {
                    showReviewPromptBanner();
                }
            } else if (elapsedSeconds >= maxWaitSeconds) {
                clearInterval(promptCheckTimer);
                promptCheckTimer = null;
            }
        }, 1000);
    }

    function submitReview() {
        const textarea = document.getElementById('review-feedback-input');
        const feedbackText = textarea ? textarea.value.trim() : '';
        const lang = getLang();
        const labels = RATING_LABELS[lang] || RATING_LABELS.en;

        // 1. Instantly close modal and remove any prompt banner
        closeReviewModal();
        dismissReviewPrompt(false);

        // 2. Celebration confetti & Toast
        if (typeof confetti === 'function') {
            try {
                confetti({
                    particleCount: 80,
                    spread: 70,
                    origin: { y: 0.6 }
                });
            } catch (e) {}
        }

        if (typeof showToast === 'function') {
            showToast(`<span>🎉</span> <span>${labels.thankYou}</span>`);
        }

        // 3. Persist local review state
        try {
            if (window.localStorage) {
                window.localStorage.setItem('wheel_user_reviewed', Date.now().toString());
                window.localStorage.setItem('wheel_user_rating', selectedRating.toString());
            }
        } catch (e) {}

        // 4. Silent Background Email Dispatch to Site Owner
        const emailPayload = {
            _subject: `${labels.subject}: ${selectedRating} Stars (${window.location.pathname || '/'})`,
            _template: 'table',
            rating: `${selectedRating} / 5 Stars`,
            feedback: feedbackText || '(No written text provided)',
            page_url: window.location.href,
            submitted_at: new Date().toLocaleString(),
            device_viewport: `${window.innerWidth}x${window.innerHeight}`
        };

        if (typeof fetch === 'function') {
            fetch('https://formsubmit.co/ajax/ed16538c4fb9239583834f32cdd64c8a', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(emailPayload)
            }).then(function (res) {
                return res.json ? res.json() : null;
            }).catch(function () {
                // Fail-safe: Silent catch ensures user experience is never disturbed
            });
        }
    }

    // Initialize Event Handlers
    function initReviews() {
        // Star buttons interaction in modal
        document.addEventListener('mouseover', function (e) {
            const starBtn = e.target.closest('.review-star-btn');
            if (starBtn) {
                hoveredRating = parseInt(starBtn.getAttribute('data-star') || '5', 10);
                updateStarsUI();
            }
        });

        document.addEventListener('mouseout', function (e) {
            const starsContainer = e.target.closest('#review-stars-container');
            if (starsContainer) {
                hoveredRating = 0;
                updateStarsUI();
            }
        });

        document.addEventListener('click', function (e) {
            // Prompt banner star click
            const promptStarBtn = e.target.closest('.review-prompt-star-btn');
            if (promptStarBtn) {
                const starVal = parseInt(promptStarBtn.getAttribute('data-prompt-star') || '5', 10);
                dismissReviewPrompt(false);
                openReviewModal(starVal);
                return;
            }

            // Prompt banner dismiss buttons
            const promptCloseBtn = e.target.closest('#review-prompt-close-btn, #review-prompt-dismiss-link');
            if (promptCloseBtn) {
                e.preventDefault();
                dismissReviewPrompt(true);
                return;
            }

            // Modal star selection
            const starBtn = e.target.closest('.review-star-btn');
            if (starBtn) {
                selectedRating = parseInt(starBtn.getAttribute('data-star') || '5', 10);
                hoveredRating = 0;
                updateStarsUI();
                return;
            }

            // Quick chips
            const chipBtn = e.target.closest('.review-chip-btn');
            if (chipBtn) {
                const text = chipBtn.getAttribute('data-chip') || chipBtn.textContent.trim();
                const textarea = document.getElementById('review-feedback-input');
                if (textarea) {
                    if (textarea.value.trim().length > 0) {
                        textarea.value += ' ' + text;
                    } else {
                        textarea.value = text;
                    }
                    chipBtn.classList.add('bg-indigo-100', 'text-indigo-800', 'border-indigo-300');
                }
                return;
            }

            // Open review modal triggers
            const trigger = e.target.closest('[data-action="open-review-modal"], .rating-trigger, [data-visible-rating="true"], a[href="#reviews-section"]');
            if (trigger) {
                e.preventDefault();
                openReviewModal();
                return;
            }

            // Close button
            const closeBtn = e.target.closest('#review-close-btn, #review-cancel-btn');
            if (closeBtn) {
                e.preventDefault();
                closeReviewModal();
                return;
            }

            // Backdrop click
            const modal = document.getElementById('review-modal');
            if (modal && e.target === modal) {
                closeReviewModal();
                return;
            }

            // Submit review button
            const submitBtn = e.target.closest('#review-submit-btn');
            if (submitBtn) {
                e.preventDefault();
                submitReview();
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                const modal = document.getElementById('review-modal');
                if (modal && !modal.classList.contains('hidden')) {
                    closeReviewModal();
                }
            }
        });

        // Listen for wheel spin completion
        window.addEventListener('wheel:spin-end', handleSpinEnd);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initReviews);
    } else {
        initReviews();
    }

    // Global exports for tests & programmatic triggers
    window.openReviewModal = openReviewModal;
    window.closeReviewModal = closeReviewModal;
    window.submitReview = submitReview;
    window.showReviewPromptBanner = showReviewPromptBanner;
    window.dismissReviewPrompt = dismissReviewPrompt;
    window.shouldShowReviewPrompt = shouldShowReviewPrompt;
    window.handleSpinEnd = handleSpinEnd;
    window.getLang = getLang;
    window.isReviewPromptActive = function () {
        return Boolean(document.getElementById('review-prompt-banner') || (document.getElementById('review-modal') && !document.getElementById('review-modal').classList.contains('hidden')));
    };
})();
