const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require(path.resolve(__dirname, '../node_modules/jsdom'));

function setupDOMEnvironment(htmlPath) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    const dom = new JSDOM(html, {
        runScripts: 'dangerously',
        url: 'https://wheelofnames-usa.com/'
    });

    const window = dom.window;

    // High-fidelity Canvas 2D Mock Context
    const mockCtx = {
        clearRect: () => {},
        beginPath: () => {},
        moveTo: () => {},
        lineTo: () => {},
        arc: () => {},
        closePath: () => {},
        fill: () => {},
        stroke: () => {},
        save: () => {},
        restore: () => {},
        translate: () => {},
        rotate: () => {},
        fillText: () => {},
        measureText: (txt) => ({ width: (txt || '').length * 8 }),
        setLineDash: () => {},
        createLinearGradient: () => ({ addColorStop: () => {} }),
        createRadialGradient: () => ({ addColorStop: () => {} })
    };

    window.HTMLCanvasElement.prototype.getContext = function(type) {
        if (type === '2d') return mockCtx;
        return null;
    };
    window.HTMLCanvasElement.prototype.getBoundingClientRect = function() {
        return { left: 0, top: 0, width: 600, height: 600, right: 600, bottom: 600 };
    };
    window.Element.prototype.getBoundingClientRect = function() {
        return { left: 0, top: 0, width: 600, height: 600, right: 600, bottom: 600 };
    };

    window.tailwind = { config: {} };

    const palettesCode = fs.readFileSync(path.resolve(__dirname, '../src/js/palettes.js'), 'utf8');
    const listsCode = fs.readFileSync(path.resolve(__dirname, '../src/js/lists.js'), 'utf8');
    const wheelEngineCode = fs.readFileSync(path.resolve(__dirname, '../src/js/wheel-engine.js'), 'utf8');
    const tournamentCode = fs.readFileSync(path.resolve(__dirname, '../src/js/tournament.js'), 'utf8');
    const appCode = fs.readFileSync(path.resolve(__dirname, '../src/js/app.js'), 'utf8');

    const uncaughtErrors = [];
    window.addEventListener('error', (e) => {
        uncaughtErrors.push(e.error || e.message);
    });

    // Execute scripts in natural page order
    window.eval(palettesCode);
    window.eval(listsCode);
    window.eval(wheelEngineCode);
    window.eval(tournamentCode);
    window.eval(appCode);

    // Fire DOMContentLoaded
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    return { window, dom, uncaughtErrors };
}

test('Studio Controls & DOM Interactivity Verification', async (t) => {
    await t.test('index.html initializes wheelEngine and populates entries without runtime errors', () => {
        const { window, uncaughtErrors } = setupDOMEnvironment('index.html');
        assert.equal(uncaughtErrors.length, 0, `Uncaught errors occurred during init: ${uncaughtErrors.join(', ')}`);
        assert.ok(window.wheelEngine, 'window.wheelEngine must be defined');
        assert.ok(window.wheelEngine.names.length >= 2, `Expected at least 2 entries, found ${window.wheelEngine.names.length}`);
        assert.ok(window.wheelEngine.items.length >= 2, `Expected at least 2 slices, found ${window.wheelEngine.items.length}`);

        const tabCountEl = window.document.getElementById('entries-tab-count');
        const tabBadgeEl = window.document.getElementById('entries-tab-badge');
        assert.equal(parseInt(tabCountEl.textContent, 10), window.wheelEngine.names.length);
        assert.equal(parseInt(tabBadgeEl.textContent, 10), window.wheelEngine.names.length);
    });

    await t.test('Studio Controls: Shuffle button shuffles names without loss', () => {
        const { window } = setupDOMEnvironment('index.html');
        const shuffleBtn = window.document.getElementById('shuffle-button');
        assert.ok(shuffleBtn, 'Shuffle button must exist');

        const originalNames = [...window.wheelEngine.names];
        shuffleBtn.click();

        assert.equal(window.wheelEngine.names.length, originalNames.length);
        assert.deepEqual([...window.wheelEngine.names].sort(), [...originalNames].sort());
    });

    await t.test('Studio Controls: Add Entry rapidly adds choice and synchronizes wheel and badge counts', () => {
        const { window } = setupDOMEnvironment('index.html');
        const addEntryBtn = window.document.getElementById('add-entry-btn');
        assert.ok(addEntryBtn, 'Add entry button must exist');

        const initialCount = window.wheelEngine.names.length;
        addEntryBtn.click();

        const input = window.document.getElementById('inline-entry-input');
        const submitBtn = window.document.getElementById('inline-add-submit-btn');
        assert.ok(input, 'Inline entry input must be rendered');
        assert.ok(submitBtn, 'Inline submit button must be rendered');

        input.value = 'Quantum Winner';
        submitBtn.click();

        assert.equal(window.wheelEngine.names.length, initialCount + 1);
        assert.ok(window.wheelEngine.names.includes('Quantum Winner'));

        const tabCountEl = window.document.getElementById('entries-tab-count');
        assert.equal(parseInt(tabCountEl.textContent, 10), initialCount + 1);
    });

    await t.test('Studio Controls: Clear button clears entries and updates count to 0', () => {
        const { window } = setupDOMEnvironment('index.html');
        const clearBtn = window.document.getElementById('clear-button');
        assert.ok(clearBtn, 'Clear button must exist');

        clearBtn.click();

        assert.equal(window.wheelEngine.names.length, 0);
        assert.equal(window.wheelEngine.items.length, 0);

        const tabCountEl = window.document.getElementById('entries-tab-count');
        assert.equal(parseInt(tabCountEl.textContent, 10), 0);
    });

    await t.test('Studio Controls: Quick Sound button toggles audio mute state and UI safely', () => {
        const { window } = setupDOMEnvironment('index.html');
        const quickSoundBtn = window.document.getElementById('quick-sound-btn');
        assert.ok(quickSoundBtn, 'Quick sound button must exist');

        const initialMute = window.wheelEngine.isMuted;
        quickSoundBtn.click();
        assert.equal(window.wheelEngine.isMuted, !initialMute);
        quickSoundBtn.click();
        assert.equal(window.wheelEngine.isMuted, initialMute);
    });

    await t.test('Studio Controls: Tab switching toggles panel visibility', () => {
        const { window } = setupDOMEnvironment('index.html');
        const btnResults = window.document.getElementById('studio-tab-btn-results');
        const panelResults = window.document.getElementById('studio-tab-panel-results');
        const panelEntries = window.document.getElementById('studio-tab-panel-entries');

        assert.ok(btnResults && panelResults && panelEntries);
        btnResults.click();

        assert.ok(!panelResults.classList.contains('hidden'), 'Results panel must be visible');
        assert.ok(panelEntries.classList.contains('hidden'), 'Entries panel must be hidden');
    });

    await t.test('Multi-language: es/index.html initializes properly with Spanish names', () => {
        const { window, uncaughtErrors } = setupDOMEnvironment('es/index.html');
        assert.equal(uncaughtErrors.length, 0, `Errors in es/index.html: ${uncaughtErrors.join(', ')}`);
        assert.ok(window.wheelEngine);
        assert.ok(window.wheelEngine.names.length >= 2);
        assert.ok(window.wheelEngine.names.includes('Carlos') || window.wheelEngine.names.includes('Sofía'));
    });

    await t.test('Multi-language: pt/index.html initializes properly with Portuguese names', () => {
        const { window, uncaughtErrors } = setupDOMEnvironment('pt/index.html');
        assert.equal(uncaughtErrors.length, 0, `Errors in pt/index.html: ${uncaughtErrors.join(', ')}`);
        assert.ok(window.wheelEngine);
        assert.ok(window.wheelEngine.names.length >= 2);
    });

    await t.test('Fullscreen & Zen Presenter: Quick Fullscreen button toggles Zen mode and creates floating exit button', () => {
        const { window } = setupDOMEnvironment('index.html');
        const quickFsBtn = window.document.getElementById('quick-fullscreen-btn');
        assert.ok(quickFsBtn, 'Quick fullscreen button must exist');

        assert.equal(window.document.body.classList.contains('zen-mode'), false);

        // Click to enter fullscreen / zen mode
        quickFsBtn.click();
        assert.equal(window.document.body.classList.contains('zen-mode'), true, 'Body must have zen-mode class');

        const exitBtn = window.document.getElementById('zen-floating-exit-btn');
        assert.ok(exitBtn, 'Floating exit button must be injected into DOM');
        assert.equal(exitBtn.style.display, 'flex');

        // Click floating exit button
        exitBtn.click();
        assert.equal(window.document.body.classList.contains('zen-mode'), false, 'Body must remove zen-mode class on exit');
        assert.equal(exitBtn.style.display, 'none');

        // Test Escape key exit
        quickFsBtn.click();
        assert.equal(window.document.body.classList.contains('zen-mode'), true);
        window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
        assert.equal(window.document.body.classList.contains('zen-mode'), false, 'Escape key must exit zen-mode');
    });
});

