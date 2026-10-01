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

    await t.test('index.html, es, pt, and tools all have #review-modal and reviews.js script', () => {
        const pagesToCheck = ['index.html', 'es/index.html', 'pt/index.html', 'tools/classroom-picker.html'];
        for (const p of pagesToCheck) {
            const html = fs.readFileSync(path.resolve(__dirname, '..', p), 'utf8');
            assert.ok(html.includes('id="review-modal"'), `Page ${p} missing #review-modal`);
            assert.ok(html.includes('reviews.js?v=3.0.1'), `Page ${p} missing reviews.js script tag`);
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
        assert.equal(call.url, 'https://formsubmit.co/ajax/hello@wheelofnames-usa.com', 'Must target formsubmit endpoint for hello@wheelofnames-usa.com');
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
});
