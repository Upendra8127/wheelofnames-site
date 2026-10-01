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
    global.requestAnimationFrame = window.requestAnimationFrame = (cb) => setTimeout(cb, 16);
    global.cancelAnimationFrame = window.cancelAnimationFrame = (id) => clearTimeout(id);

    const palettesCode = fs.readFileSync(path.resolve(__dirname, '../src/js/palettes.js'), 'utf8');
    const listsCode = fs.readFileSync(path.resolve(__dirname, '../src/js/lists.js'), 'utf8');
    const wheelEngineCode = fs.readFileSync(path.resolve(__dirname, '../src/js/wheel-engine.js'), 'utf8');
    const tournamentCode = fs.readFileSync(path.resolve(__dirname, '../src/js/tournament.js'), 'utf8');
    const multiWheelCode = fs.readFileSync(path.resolve(__dirname, '../src/js/multi-wheel.js'), 'utf8');
    const appCode = fs.readFileSync(path.resolve(__dirname, '../src/js/app.js'), 'utf8');
    const swRegisterCode = fs.readFileSync(path.resolve(__dirname, '../src/js/sw-register.js'), 'utf8');

    const uncaughtErrors = [];
    window.addEventListener('error', (e) => {
        uncaughtErrors.push(e.error || e.message);
    });

    // Execute scripts in natural page order
    window.eval(palettesCode);
    window.eval(listsCode);
    window.eval(wheelEngineCode);
    window.eval(tournamentCode);
    window.eval(multiWheelCode);
    window.eval(appCode);
    window.eval(swRegisterCode);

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

        // Test Winner Modal display during fullscreen mode
        quickFsBtn.click();
        assert.equal(window.document.body.classList.contains('zen-mode'), true);
        const winnerModal = window.document.getElementById('winner-modal');
        assert.ok(winnerModal, 'Winner modal must exist');
        assert.ok(winnerModal.classList.contains('z-[100000]'), 'Winner modal must have elevated z-[100000] class');

        // Complete spin in fullscreen mode
        window.wheelEngine.finishSpin();
        assert.equal(winnerModal.classList.contains('hidden'), false, 'Winner modal must be visible after spin in fullscreen mode');

        // Escape key closes open winner modal first without abruptly dropping fullscreen
        window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
        assert.equal(winnerModal.classList.contains('hidden'), true, 'Winner modal must be dismissed on first Escape');
        assert.equal(window.document.body.classList.contains('zen-mode'), true, 'Fullscreen mode must remain active after dismissing modal');

        // Second Escape key exits fullscreen mode
        window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
        assert.equal(window.document.body.classList.contains('zen-mode'), false, 'Second Escape key must exit zen-mode');

        // Verify dynamic styles allow vertical scrolling and elevate modal z-index
        const dynamicStyles = window.document.getElementById('zen-mode-dynamic-styles');
        assert.ok(dynamicStyles, 'Dynamic styles element must exist');
        assert.ok(dynamicStyles.textContent.includes('overflow-y: auto !important'), 'Styles must preserve vertical scrolling');
        assert.ok(dynamicStyles.textContent.includes('100000 !important'), 'Styles must elevate modal z-index to 100000');
    });

    await t.test('Multi-Wheel Mode: Mode switcher activates multi-wheel stage and synchronizes studio controls', () => {
        const { window, uncaughtErrors } = setupDOMEnvironment('index.html');
        assert.equal(uncaughtErrors.length, 0, `Errors during setup: ${uncaughtErrors.join(', ')}`);

        const modeMultiWheelBtn = window.document.getElementById('mode-multiwheel');
        const modeWheelBtn = window.document.getElementById('mode-wheel');
        const multiWheelContainer = window.document.getElementById('multi-wheel-container');
        const wheelContainer = window.document.getElementById('wheel-container');

        assert.ok(modeMultiWheelBtn, 'mode-multiwheel button must exist');
        assert.ok(multiWheelContainer, 'multi-wheel-container must exist');

        // Switch to Multi-Wheel Mode
        modeMultiWheelBtn.click();
        assert.ok(!multiWheelContainer.classList.contains('hidden'), 'multi-wheel-container must be visible');
        assert.ok(wheelContainer.classList.contains('hidden'), 'single wheel container must be hidden');
        assert.ok(window.multiWheelManager, 'window.multiWheelManager must be initialized');
        assert.ok(window.multiWheelManager.wheels.length >= 2, 'Must have at least 2 wheels initialized');

        // Verify Studio Selector Bar is visible
        const selectorBar = window.document.getElementById('multi-wheel-selector-bar');
        assert.ok(selectorBar && !selectorBar.classList.contains('hidden'), 'multi-wheel-selector-bar must be visible in Studio');

        // Verify Add Wheel button functionality
        const initialCount = window.multiWheelManager.wheels.length;
        const addWheelBtn = window.document.getElementById('multi-add-wheel-btn');
        assert.ok(addWheelBtn, 'multi-add-wheel-btn must exist');
        addWheelBtn.click();
        assert.equal(window.multiWheelManager.wheels.length, initialCount + 1, 'Should increment wheels count');

        // Verify Studio Card synchronization on input
        const nameInput = window.document.getElementById('name-input');
        assert.ok(nameInput, 'name-input must exist');
        nameInput.value = 'Item 1\nItem 2\nItem 3\nItem 4';
        nameInput.dispatchEvent(new window.Event('input'));
        assert.equal(window.multiWheelManager.wheels[window.multiWheelManager.activeWheelIndex].names.length, 4);

        // Verify Shuffle All
        const shuffleAllBtn = window.document.getElementById('multi-shuffle-all-btn');
        assert.ok(shuffleAllBtn, 'multi-shuffle-all-btn must exist');
        shuffleAllBtn.click();
        assert.equal(window.multiWheelManager.wheels[window.multiWheelManager.activeWheelIndex].names.length, 4);

        // Switch back to single wheel
        modeWheelBtn.click();
        assert.ok(multiWheelContainer.classList.contains('hidden'), 'multi-wheel-container must be hidden when switching back');
        assert.ok(!wheelContainer.classList.contains('hidden'), 'single wheel-container must be visible again');
        assert.ok(selectorBar.classList.contains('hidden'), 'multi-wheel-selector-bar must be hidden in single wheel mode');

        // Test Studio Multi-Wheel Button (+1 Wheel replicate controller)
        const studioMultiWheelBtn = window.document.getElementById('studio-multi-wheel-btn');
        assert.ok(studioMultiWheelBtn, 'studio-multi-wheel-btn must exist in Studio controls');
        
        // Put specific custom names in textarea
        nameInput.value = 'Pizza\nSushi\nTacos\nBurgers';
        nameInput.dispatchEvent(new window.Event('input'));

        // Click studio-multi-wheel-btn to transition into Multi-Wheel
        studioMultiWheelBtn.click();
        assert.ok(!multiWheelContainer.classList.contains('hidden'), 'multi-wheel-container should be visible after studio button click');
        assert.equal(window.multiWheelManager.wheels.length, 2, 'Should have 2 wheels initialized');
        assert.equal(window.multiWheelManager.wheels[0].names.join(','), 'Pizza,Sushi,Tacos,Burgers', 'Wheel 1 should contain current entries');
        assert.equal(window.multiWheelManager.wheels[1].names.join(','), 'Pizza,Sushi,Tacos,Burgers', 'Wheel 2 should replicate entries');

        // Click studioMultiWheelBtn again to add Wheel 3 (replicating entries)
        studioMultiWheelBtn.click();
        assert.equal(window.multiWheelManager.wheels.length, 3, 'Should add strictly 1 wheel (total 3)');
        assert.equal(window.multiWheelManager.wheels[2].names.join(','), 'Pizza,Sushi,Tacos,Burgers', 'Wheel 3 should replicate entries');

        // Verify Voice Announcer is enabled for individual runs matching single wheel
        window.multiWheelManager.wheels.forEach(w => {
            if (w.engine) {
                assert.equal(w.engine.voiceAnnouncerEnabled, true, 'Voice announcer should be active for individual runs');
            }
        });

        // Verify Individual Wheel Winner Modal with full Single Wheel Parity (Copy, Certificate, Remove, Close)
        const firstWheel = window.multiWheelManager.wheels[0];
        window.multiWheelManager.showSingleWinnerModal(firstWheel, 'Pizza');
        const singleModal = window.document.getElementById('multi-single-winner-modal');
        assert.ok(singleModal && !singleModal.classList.contains('hidden'), 'multi-single-winner-modal must be displayed on screen');
        assert.ok(singleModal.textContent.includes('Pizza'), 'Modal must show the winner');
        assert.ok(singleModal.textContent.includes(firstWheel.title.toUpperCase()), 'Modal must show the wheel title');

        const singleCertBtn = singleModal.querySelector('#multi-single-cert-btn');
        assert.ok(singleCertBtn, 'Certificate button must exist');
        const singleRemoveBtn = singleModal.querySelector('#multi-single-remove-btn');
        assert.ok(singleRemoveBtn, 'Remove button must exist');

        // Test removing winner from individual wheel
        singleRemoveBtn.click();
        assert.equal(firstWheel.names.includes('Pizza'), false, 'Pizza should be removed from Wheel 1');
        assert.ok(singleModal.classList.contains('hidden'), 'Modal should close after remove');

        // Test Multi-Wheel Winner Modal with Row Remove and Remove All Winners buttons
        const multiResults = [
            { title: 'Wheel 2', winner: 'Sushi', wheelIndex: 1 },
            { title: 'Wheel 3', winner: 'Tacos', wheelIndex: 2 }
        ];
        window.multiWheelManager.showMultiWinnerModal(multiResults);
        const multiModal = window.document.getElementById('multi-winner-modal');
        assert.ok(multiModal && !multiModal.classList.contains('hidden'), 'multi-winner-modal must be displayed');

        const rowRemoveBtns = multiModal.querySelectorAll('.multi-row-remove-btn');
        assert.equal(rowRemoveBtns.length, 2, 'Should have 2 individual remove buttons');

        // Click row remove on first result (Sushi from Wheel 2)
        rowRemoveBtns[0].click();
        assert.equal(window.multiWheelManager.wheels[1].names.includes('Sushi'), false, 'Sushi should be removed from Wheel 2');
        assert.ok(rowRemoveBtns[0].textContent.includes('Removed'), 'Button text should update to Removed');

        // Click Remove All Winners
        const removeAllBtn = multiModal.querySelector('#multi-remove-all-winners-btn');
        assert.ok(removeAllBtn, 'Remove All Winners button must exist');
        removeAllBtn.click();
        assert.equal(window.multiWheelManager.wheels[2].names.includes('Tacos'), false, 'Tacos should be removed from Wheel 3');
    });

    await t.test('Multi-Wheel Sound & PWA Installation Controller Verification', () => {
        const { window, uncaughtErrors } = setupDOMEnvironment('index.html');
        assert.equal(uncaughtErrors.length, 0);

        // 1. Verify Multi-Wheel Single Fanfare and Confetti suppression during spinAll
        const mw = window.multiWheelManager;
        assert.ok(mw, 'multiWheelManager must exist');

        mw.spinAll();
        assert.equal(mw.isSpinningAll, true);
        mw.wheels.forEach(w => {
            if (w.engine) {
                assert.equal(w.engine.suppressFanfare, true, 'Sub-wheels must suppress fanfare during spinAll');
                assert.equal(w.engine.suppressConfetti, true, 'Sub-wheels must suppress confetti during spinAll');
            }
        });

        // 2. Verify Cross-Platform PWA Installation Banner & Universal Buttons
        assert.ok(typeof window.triggerPwaInstall === 'function', 'triggerPwaInstall must be exported globally');

        const navInstallBtn = window.document.getElementById('nav-install-pwa-btn');
        const mobileInstallBtn = window.document.getElementById('mobile-install-pwa-btn');
        const drawerInstallBtn = window.document.getElementById('drawer-install-pwa-btn');
        const badgeInstallBtn = window.document.getElementById('badge-install-pwa-btn');
        assert.ok(navInstallBtn, 'nav-install-pwa-btn must exist in desktop header');
        assert.ok(mobileInstallBtn, 'mobile-install-pwa-btn must exist in mobile header');
        assert.ok(drawerInstallBtn, 'drawer-install-pwa-btn must exist in mobile drawer');
        assert.ok(badgeInstallBtn, 'badge-install-pwa-btn must exist in under-wheel badges');

        // Test clicking nav install button triggers PWA banner via delegation
        navInstallBtn.click();
        const banner = window.document.getElementById('pwa-install-banner');
        assert.ok(banner, 'pwa-install-banner must be rendered on screen after clicking install button');
        assert.ok(banner.textContent.includes('Install Wheel of Names'), 'Banner must display app title');
        assert.ok(banner.querySelector('#pwa-install-action-btn'), 'Install button must exist');
        assert.ok(banner.querySelector('#pwa-close-btn'), 'Close button must exist');
    });

    await t.test('Roster Import Modal: CSV and TXT 50-entry file parsing', () => {
        const { window, uncaughtErrors } = setupDOMEnvironment('index.html');
        assert.equal(uncaughtErrors.length, 0);

        const importBtn = window.document.getElementById('import-btn');
        const importModal = window.document.getElementById('import-modal');
        assert.ok(importBtn, 'Import button must exist');
        assert.ok(importModal, 'Import modal must exist');

        importBtn.click();
        assert.ok(!importModal.classList.contains('hidden'), 'Modal must open on click');

        // Test CSV content parsing
        const csvPath = path.resolve(__dirname, '../dummy_names_50.csv');
        const csvContent = fs.readFileSync(csvPath, 'utf8');
        const csvLines = csvContent.split(/\r?\n/)
            .map(l => l.split(',')[0].replace(/^["']|["']$/g, '').trim())
            .filter(Boolean);
        if (/^(name|students?|full name|item|roster)$/i.test(csvLines[0])) {
            csvLines.shift();
        }
        assert.equal(csvLines.length, 50, 'CSV should parse into exactly 50 entries');
        assert.equal(csvLines[0], 'Liam Smith');
        assert.equal(csvLines[49], 'Zoey Carter');

        // Test TXT content parsing
        const txtPath = path.resolve(__dirname, '../dummy_names_50.txt');
        const txtContent = fs.readFileSync(txtPath, 'utf8');
        const txtLines = txtContent.split(/\r?\n/)
            .map(l => l.split(',')[0].replace(/^["']|["']$/g, '').trim())
            .filter(Boolean);
        assert.equal(txtLines.length, 50, 'TXT should parse into exactly 50 entries');
        assert.equal(txtLines[0], 'Alex Rivera');
        assert.equal(txtLines[49], 'Felix Sterling');

        // Apply imported names to textarea and engine
        const nameInput = window.document.getElementById('name-input');
        nameInput.value = csvLines.join('\n');
        window.wheelEngine.updateNames();
        assert.equal(window.wheelEngine.names.length, 50);
        assert.equal(window.wheelEngine.items.length, 50);
    });
});


