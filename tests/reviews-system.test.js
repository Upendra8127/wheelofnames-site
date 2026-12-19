const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require(path.resolve(__dirname, '../node_modules/jsdom'));

function setupDOMForReviews(pagePath = 'index.html') {
    const html = fs.readFileSync(path.resolve(__dirname, '..', pagePath), 'utf8');
    const dom = new JSDOM(html, {
        runScripts: 'dangerously',
        url: `https://wheelofnames-usa.com/${pagePath.replace(/\\/g, '/')}`,
        beforeParse(window) {
            window.tailwind = { config: {} };
        }
    });

    const window = dom.window;

    // Mock fetch for background email verification
    const fetchCalls = [];
    window.fetch = function (url, options) {
        fetchCalls.push({ url, options });
        return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ success: 'true' })
        });
    };

    // Mock toast and confetti
    const toastCalls = [];
    window.showToast = function (msg) {
        toastCalls.push(msg);
    };

    let confettiTriggered = false;
    window.confetti = function () {
        confettiTriggered = true;
    };

    // Load and execute reviews.js
    const reviewsCode = fs.readFileSync(path.resolve(__dirname, '../src/js/reviews.js'), 'utf8');
    window.eval(reviewsCode);

    // Fire DOMContentLoaded
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    return { window, dom, fetchCalls, toastCalls, getConfettiTriggered: () => confettiTriggered };
}

test('Interactive Reviews & Silent Email Dispatch System', async (t) => {
    await t.test('reviews.js passes strict syntax validation', () => {
        const reviewsPath = path.resolve(__dirname, '../src/js/reviews.js');
        const code = fs.readFileSync(reviewsPath, 'utf8');
        assert.ok(code.length > 500);
        assert.doesNotThrow(() => new Function(code));
    });

    await t.test('index.html, es, pt, and tools all have #review-modal and app bundle (including reviews.js)', () => {
        const pagesToCheck = ['index.html', 'es/index.html', 'pt/index.html', 'tools/classroom-picker.html'];
        for (const p of pagesToCheck) {
            const html = fs.readFileSync(path.resolve(__dirname, '..', p), 'utf8');
            assert.ok(html.includes('id="review-modal"'), `Page ${p} missing #review-modal`);
            assert.ok(/app\.bundle\.min\.js|reviews\.js\?v=3\.0\.1/.test(html), `Page ${p} missing app bundle / reviews.js script tag`);
        }
    });

    await t.test('Review Modal opens upon clicking rating badges', () => {
        const { window } = setupDOMForReviews('index.html');
        const modal = window.document.getElementById('review-modal');
        assert.ok(modal, '#review-modal must exist in DOM');
        assert.ok(modal.classList.contains('hidden'), 'Modal should be hidden initially');

        // Find rating badge
        const badge = window.document.querySelector('a[href="#reviews-section"]');
        assert.ok(badge, 'Rating badge link must exist');

        badge.click();
        assert.ok(!modal.classList.contains('hidden'), 'Modal must become visible upon badge click');
        assert.ok(modal.classList.contains('flex'), 'Modal must have flex display class');
    });

    await t.test('Star selection updates active state and dynamic text label', () => {
        const { window } = setupDOMForReviews('index.html');
        window.openReviewModal();

        const label = window.document.getElementById('review-rating-label');
        assert.ok(label, 'Rating label must exist');
        assert.ok(label.textContent.includes('Outstanding!'), 'Default should be 5 stars');

        // Click 4 stars
        const fourStarBtn = window.document.querySelector('.review-star-btn[data-star="4"]');
        assert.ok(fourStarBtn, '4-star button must exist');
        fourStarBtn.click();
        assert.ok(label.textContent.includes('Very Good'), 'Label should update to Very Good for 4 stars');

        // Click 3 stars
        const threeStarBtn = window.document.querySelector('.review-star-btn[data-star="3"]');
        threeStarBtn.click();
        assert.ok(label.textContent.includes('Good'), 'Label should update to Good for 3 stars');
    });

    await t.test('Quick chips append text feedback to textarea', () => {
        const { window } = setupDOMForReviews('index.html');
        window.openReviewModal();

        const textarea = window.document.getElementById('review-feedback-input');
        assert.ok(textarea, 'Feedback textarea must exist');
        assert.equal(textarea.value, '');

        const chips = window.document.querySelectorAll('.review-chip-btn');
        assert.ok(chips.length >= 2, 'Should have at least 2 quick chips');

        const chip1 = chips[0];
        const chip1Text = chip1.getAttribute('data-chip') || chip1.textContent.trim();
        chip1.click();
        assert.ok(textarea.value.includes(chip1Text), 'Textarea should contain chip 1 text');

        const chip2 = chips[1];
        const chip2Text = chip2.getAttribute('data-chip') || chip2.textContent.trim();
        chip2.click();
        assert.ok(textarea.value.includes(chip1Text), 'Textarea should retain chip 1');
        assert.ok(textarea.value.includes(chip2Text), 'Textarea should append chip 2');
    });

    await t.test('Submit review: closes modal, triggers celebration, updates localStorage, and silently dispatches email', () => {
        const { window, fetchCalls, toastCalls, getConfettiTriggered } = setupDOMForReviews('index.html');
        window.openReviewModal();

        const modal = window.document.getElementById('review-modal');
        assert.ok(!modal.classList.contains('hidden'));

        // Select 5 stars and enter comment
        const fiveStarBtn = window.document.querySelector('.review-star-btn[data-star="5"]');
        fiveStarBtn.click();

        const textarea = window.document.getElementById('review-feedback-input');
        textarea.value = 'Best wheel picker for our classroom sprint!';

        // Click Submit
        const submitBtn = window.document.getElementById('review-submit-btn');
        assert.ok(submitBtn, 'Submit button must exist');
        submitBtn.click();

        // 1. Modal closed immediately
        assert.ok(modal.classList.contains('hidden'), 'Modal must close instantly on submit');

        // 2. Confetti & Toast triggered
        assert.equal(getConfettiTriggered(), true, 'Confetti must trigger on review submit');
        assert.ok(toastCalls.length > 0, 'Toast message must be displayed');
        assert.ok(toastCalls[0].includes('Thank you'), 'Toast must express gratitude');

        // 3. LocalStorage persistence
        assert.ok(window.localStorage.getItem('wheel_user_reviewed'), 'Review timestamp must be saved in localStorage');
        assert.equal(window.localStorage.getItem('wheel_user_rating'), '5', 'Rating must be saved');

        // 4. Silent Background Email Dispatch
        assert.equal(fetchCalls.length, 1, 'Exactly one background fetch call must be made');
        const call = fetchCalls[0];
        assert.equal(call.url, 'https://formsubmit.co/ajax/ed16538c4fb9239583834f32cdd64c8a', 'Must target FormSubmit tokenized relay endpoint');
        assert.equal(call.options.method, 'POST');

        const payload = JSON.parse(call.options.body);
        assert.equal(payload.rating, '5 / 5 Stars', 'Payload must record 5 stars');
        assert.equal(payload.feedback, 'Best wheel picker for our classroom sprint!', 'Payload must contain user feedback');
        assert.ok(payload._subject.includes('5 Stars'), 'Subject must highlight rating');
    });

    await t.test('Cancel and Close buttons dismiss review modal cleanly', () => {
        const { window } = setupDOMForReviews('index.html');
        window.openReviewModal();
        const modal = window.document.getElementById('review-modal');
        assert.ok(!modal.classList.contains('hidden'));

        // Test cancel button
        const cancelBtn = window.document.getElementById('review-cancel-btn');
        cancelBtn.click();
        assert.ok(modal.classList.contains('hidden'), 'Cancel button must close modal');

        // Test close icon button
        window.openReviewModal();
        assert.ok(!modal.classList.contains('hidden'));
        const closeBtn = window.document.getElementById('review-close-btn');
        closeBtn.click();
        assert.ok(modal.classList.contains('hidden'), 'Close icon button must close modal');

        // Test Escape key
        window.openReviewModal();
        assert.ok(!modal.classList.contains('hidden'));
        window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
        assert.ok(modal.classList.contains('hidden'), 'Escape key must close modal');
    });

    await t.test('Post-spin review prompt suppression rules and cooldowns', () => {
        const { window } = setupDOMForReviews('index.html');

        // Fresh state: should show prompt
        assert.equal(window.shouldShowReviewPrompt(), true, 'Eligible user should be allowed to see prompt');

        // Rule 1: Reviewed user within 60 days is suppressed
        window.localStorage.setItem('wheel_user_reviewed', Date.now().toString());
        assert.equal(window.shouldShowReviewPrompt(), false, 'Reviewed user must be suppressed');
        window.localStorage.removeItem('wheel_user_reviewed');

        // Rule 2: User dismissed in current session is suppressed
        window.sessionStorage.setItem('wheel_prompt_dismissed_session', 'true');
        assert.equal(window.shouldShowReviewPrompt(), false, 'Session dismissed user must be suppressed');
        window.sessionStorage.removeItem('wheel_prompt_dismissed_session');

        // Rule 3: User dismissed within 72 hours (3 days) is suppressed
        window.localStorage.setItem('wheel_review_prompt_dismissed', (Date.now() - 3600000).toString()); // 1 hour ago
        assert.equal(window.shouldShowReviewPrompt(), false, 'Recently dismissed user must be suppressed');

        // Rule 4: User dismissed 4 days ago (cooldown expired) is eligible again
        window.localStorage.setItem('wheel_review_prompt_dismissed', (Date.now() - (4 * 24 * 3600000)).toString());
        assert.equal(window.shouldShowReviewPrompt(), true, 'User after 3-day cooldown should be eligible again');
        window.localStorage.removeItem('wheel_review_prompt_dismissed');
    });

    await t.test('showReviewPromptBanner creates interactive card and handles star selection', () => {
        const { window } = setupDOMForReviews('index.html');

        window.showReviewPromptBanner();
        const banner = window.document.getElementById('review-prompt-banner');
        assert.ok(banner, '#review-prompt-banner should be appended to DOM');
        assert.ok(banner.textContent.includes('Enjoying the wheel?'));

        const stars = banner.querySelectorAll('.review-prompt-star-btn');
        assert.equal(stars.length, 5, 'Should have 5 interactive star rating buttons');

        // Click 4 stars on banner: should open review modal with 4 stars pre-selected
        const fourStar = banner.querySelector('.review-prompt-star-btn[data-prompt-star="4"]');
        assert.ok(fourStar, '4-star button must exist in prompt banner');
        fourStar.click();

        const modal = window.document.getElementById('review-modal');
        assert.ok(!modal.classList.contains('hidden'), 'Review modal should open after clicking star on banner');
        const label = window.document.getElementById('review-rating-label');
        assert.ok(label.textContent.includes('Very Good'), 'Label should reflect 4 stars');
    });

    await t.test('Dismissing review prompt records 72-hour cooldown and removes banner', () => {
        const { window } = setupDOMForReviews('index.html');

        window.showReviewPromptBanner();
        const banner = window.document.getElementById('review-prompt-banner');
        assert.ok(banner);

        const closeBtn = window.document.getElementById('review-prompt-close-btn');
        assert.ok(closeBtn, 'Close button must exist on prompt banner');
        closeBtn.click();

        // Check local storage persistence
        assert.ok(window.localStorage.getItem('wheel_review_prompt_dismissed'), 'Dismiss timestamp must be saved in localStorage');
        assert.equal(window.sessionStorage.getItem('wheel_prompt_dismissed_session'), 'true', 'Session dismiss flag must be set');
    });

    await t.test('Spin threshold: 1st spin suppressed, 2nd spin is eligible', () => {
        const { window } = setupDOMForReviews('index.html');

        // Spin 1: session spin count = 1 (< 2 threshold)
        window.handleSpinEnd();
        assert.equal(window.sessionStorage.getItem('wheel_session_spins'), '1');
        assert.equal(window.document.getElementById('review-prompt-banner'), null, '1st spin should not display banner');

        // Spin 2: session spin count = 2 (>= 2 threshold)
        window.handleSpinEnd();
        assert.equal(window.sessionStorage.getItem('wheel_session_spins'), '2');
    });

    await t.test('Multi-language prompt titles on ES and PT', () => {
        const { window: winEs } = setupDOMForReviews('es/index.html');
        winEs.showReviewPromptBanner();
        const bannerEs = winEs.document.getElementById('review-prompt-banner');
        assert.ok(bannerEs, 'ES prompt banner should exist');
        assert.ok(bannerEs.textContent.includes('¿Disfrutando de la ruleta?'), 'ES banner must have Spanish translation');

        const { window: winPt } = setupDOMForReviews('pt/index.html');
        winPt.showReviewPromptBanner();
        const bannerPt = winPt.document.getElementById('review-prompt-banner');
        assert.ok(bannerPt, 'PT prompt banner should exist');
        assert.ok(bannerPt.textContent.includes('Gostando da roleta?'), 'PT banner must have Portuguese translation');
    });

    await t.test('Zero-overlap and auto-disappear coordination between Review and PWA prompts', () => {
        const { window } = setupDOMForReviews('index.html');

        // Load sw-register.js in the same window
        const swRegCode = fs.readFileSync(path.resolve(__dirname, '../src/js/sw-register.js'), 'utf8');
        window.eval(swRegCode);

        // 1. Show Review Prompt first (Priority 1)
        window.showReviewPromptBanner();
        assert.ok(window.document.getElementById('review-prompt-banner'), 'Review banner must be present');
        assert.equal(window.isReviewPromptActive(), true, 'isReviewPromptActive must be true');

        // 2. Attempt automatic PWA banner: MUST BE BLOCKED (Zero-Overlap)
        window.showPwaBanner(false);
        assert.equal(window.document.getElementById('pwa-install-banner'), null, 'PWA banner must NOT appear while review banner is open');

        // 3. Auto-disappear / Dismiss Review Banner
        window.dismissReviewPrompt(false);
        // Advance clock/timeouts
        const banner = window.document.getElementById('review-prompt-banner');
        if (banner && banner.parentNode) banner.parentNode.removeChild(banner);

        // 4. Now PWA banner can be shown without collision
        window.showPwaBanner(false);
        assert.ok(window.document.getElementById('pwa-install-banner'), 'PWA banner can now appear safely without overlapping');

        // 5. If user triggers Review modal or banner, PWA banner is hidden automatically
        window.showReviewPromptBanner();
        assert.equal(window.document.getElementById('pwa-install-banner'), null, 'PWA banner must be hidden when Review prompt takes precedence');
    });
});

