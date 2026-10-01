// ============================================================================
// WHEEL OF NAMES USA - INTERACTIVE COMMUNITY REVIEW & FEEDBACK CONTROLLER
// Version: 3.0.1
// ============================================================================
(function () {
    'use strict';

    if (typeof window === 'undefined') return;

    let selectedRating = 5;
    let hoveredRating = 0;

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

    function getLang() {
        const path = window.location.pathname || '';
        if (path.startsWith('/es') || document.documentElement.lang === 'es') return 'es';
        if (path.startsWith('/pt') || document.documentElement.lang === 'pt') return 'pt';
        return 'en';
    }

    function openReviewModal() {
        const modal = document.getElementById('review-modal');
        if (!modal) return;

        selectedRating = 5;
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

    function submitReview() {
        const textarea = document.getElementById('review-feedback-input');
        const feedbackText = textarea ? textarea.value.trim() : '';
        const lang = getLang();
        const labels = RATING_LABELS[lang] || RATING_LABELS.en;

        // 1. Instantly close modal (zero wait time for user)
        closeReviewModal();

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
            fetch('https://formsubmit.co/ajax/hello@wheelofnames-usa.com', {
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
        // Star buttons interaction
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
            // Star selection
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
})();
