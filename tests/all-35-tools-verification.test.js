const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require(path.resolve(__dirname, '../node_modules/jsdom'));

const palettesCode = fs.readFileSync(path.resolve(__dirname, '../src/js/palettes.js'), 'utf8');
const listsCode = fs.readFileSync(path.resolve(__dirname, '../src/js/lists.js'), 'utf8');
const wheelEngineCode = fs.readFileSync(path.resolve(__dirname, '../src/js/wheel-engine.js'), 'utf8');
const tournamentCode = fs.readFileSync(path.resolve(__dirname, '../src/js/tournament.js'), 'utf8');
const multiWheelCode = fs.readFileSync(path.resolve(__dirname, '../src/js/multi-wheel.js'), 'utf8');
const appCode = fs.readFileSync(path.resolve(__dirname, '../src/js/app.js'), 'utf8');

function createDOMForPage(relativePath) {
    const fullPath = path.resolve(__dirname, '..', relativePath);
    const html = fs.readFileSync(fullPath, 'utf8');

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

    const uncaughtErrors = [];

    const dom = new JSDOM(html, {
        runScripts: 'dangerously',
        url: `https://wheelofnames-usa.com/${relativePath.replace(/\\/g, '/')}`,
        beforeParse(window) {
            window.tailwind = { config: {} };
            global.requestAnimationFrame = window.requestAnimationFrame = (cb) => setTimeout(cb, 16);
            global.cancelAnimationFrame = window.cancelAnimationFrame = (id) => clearTimeout(id);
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
            window.addEventListener('error', (e) => {
                uncaughtErrors.push(e.error || e.message);
            });
        }
    });

    const window = dom.window;

    // Execute scripts in natural sequence
    window.eval(palettesCode);
    window.eval(listsCode);
    window.eval(wheelEngineCode);
    window.eval(tournamentCode);
    window.eval(multiWheelCode);
    window.eval(appCode);

    // Trigger DOM ready
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    return { window, uncaughtErrors };
}

test('Comprehensive 35-Tool & Multi-Page Functional Test Suite', async (t) => {
    const toolsDir = path.resolve(__dirname, '../tools');
    const toolFiles = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html') && f !== 'index.html');

    assert.equal(toolFiles.length, 35, `Must have exactly 35 interactive tool wheels, found ${toolFiles.length}`);

    // First test Tools Hub directory
    await t.test('Audit & Verify Directory Catalog: tools/index.html', () => {
        const { window, uncaughtErrors } = createDOMForPage('tools/index.html');
        assert.equal(uncaughtErrors.length, 0, `tools/index.html threw uncaught errors: ${uncaughtErrors.join('; ')}`);
        assert.ok(window.document.title.includes('35 Random Picker Wheels'), 'Title should reference 35 tools');
        const toolLinks = window.document.querySelectorAll('a[href^="/tools/"]');
        assert.ok(toolLinks.length >= 35, `Directory must link to at least 35 tools, found ${toolLinks.length}`);
    });

    const allSpinnerPages = [
        'index.html',
        'es/index.html',
        'pt/index.html',
        ...toolFiles.map(f => `tools/${f}`)
    ];

    for (const pagePath of allSpinnerPages) {
        await t.test(`Interactive Functional Verification: ${pagePath}`, async () => {
            const { window, uncaughtErrors } = createDOMForPage(pagePath);

            // 1. Zero Uncaught Exceptions during load
            assert.equal(uncaughtErrors.length, 0, `Page ${pagePath} threw uncaught errors: ${uncaughtErrors.join('; ')}`);

            // 2. WheelEngine must be initialized
            assert.ok(window.wheelEngine, `window.wheelEngine must exist on ${pagePath}`);
            const engine = window.wheelEngine;

            // 3. Entries must be populated and slices drawn
            assert.ok(engine.names.length >= 2, `Expected >= 2 entries on ${pagePath}, found ${engine.names.length}`);
            assert.ok(engine.items.length >= 2, `Expected >= 2 slices on ${pagePath}, found ${engine.items.length}`);

            // 4. Spin Button must exist and be enabled
            const spinBtn = window.document.getElementById('spin-button');
            assert.ok(spinBtn, `Spin button must exist on ${pagePath}`);
            assert.equal(spinBtn.disabled, false, `Spin button should not be disabled with valid names`);

            // 5. Test Shuffle Button
            const shuffleBtn = window.document.getElementById('shuffle-button');
            if (shuffleBtn) {
                const initialCount = engine.names.length;
                shuffleBtn.click();
                assert.equal(engine.names.length, initialCount, `Shuffle changed entry count on ${pagePath}`);
                assert.equal(engine.items.length, initialCount, `Shuffle changed slice count on ${pagePath}`);
            }

            // 6. Test Quick Shuffle Button
            const quickShuffleBtn = window.document.getElementById('quick-shuffle-btn');
            if (quickShuffleBtn) {
                quickShuffleBtn.click();
                assert.ok(engine.names.length >= 2);
            }

            // 7. Test Quick Sound Toggle Button
            const quickSoundBtn = window.document.getElementById('quick-sound-btn');
            if (quickSoundBtn) {
                const currentMute = engine.isMuted;
                quickSoundBtn.click();
                assert.equal(engine.isMuted, !currentMute, `Quick sound button failed to toggle mute on ${pagePath}`);
                quickSoundBtn.click();
                assert.equal(engine.isMuted, currentMute);
            }

            // 8. Test Import Roster Button & Modal
            const importBtn = window.document.getElementById('import-btn');
            const importModal = window.document.getElementById('import-modal');
            assert.ok(importBtn, `Import button must exist on ${pagePath}`);
            assert.ok(importModal, `Import modal must exist on ${pagePath}`);
            importBtn.click();
            assert.ok(!importModal.classList.contains('hidden'), `Import modal must open on ${pagePath}`);
            const closeImportBtn = window.document.getElementById('close-import-bottom-btn');
            if (closeImportBtn) closeImportBtn.click();
            assert.ok(importModal.classList.contains('hidden'), `Import modal must close on ${pagePath}`);

            // 8b. Test Embed Wheel Button & Modal
            const embedBtn = window.document.getElementById('embed-wheel-btn');
            const embedModal = window.document.getElementById('embed-modal');
            assert.ok(embedBtn, `Embed button must exist on ${pagePath}`);
            assert.ok(embedModal, `Embed modal must exist on ${pagePath}`);
            embedBtn.click();
            assert.ok(!embedModal.classList.contains('hidden'), `Embed modal must open on ${pagePath}`);
            const closeEmbedBtn = window.document.getElementById('close-embed-bottom-btn');
            if (closeEmbedBtn) closeEmbedBtn.click();
            assert.ok(embedModal.classList.contains('hidden'), `Embed modal must close on ${pagePath}`);

            // 8c. Test Multi-Wheel Mode Switcher & Container
            const modeMultiBtn = window.document.getElementById('mode-multiwheel');
            const multiContainer = window.document.getElementById('multi-wheel-container');
            const studioMultiBtn = window.document.getElementById('studio-multi-wheel-btn');
            assert.ok(modeMultiBtn, `mode-multiwheel button must exist on ${pagePath}`);
            assert.ok(multiContainer, `multi-wheel-container must exist on ${pagePath}`);
            assert.ok(studioMultiBtn, `studio-multi-wheel-btn must exist on ${pagePath}`);
            assert.ok(window.multiWheelManager, `multiWheelManager must be initialized on ${pagePath}`);

            // 8d. Test Universal PWA Install Buttons
            const navInstallBtn = window.document.getElementById('nav-install-pwa-btn');
            const mobileInstallBtn = window.document.getElementById('mobile-install-pwa-btn');
            const drawerInstallBtn = window.document.getElementById('drawer-install-pwa-btn');
            assert.ok(navInstallBtn, `nav-install-pwa-btn must exist on ${pagePath}`);
            assert.ok(mobileInstallBtn, `mobile-install-pwa-btn must exist on ${pagePath}`);
            assert.ok(drawerInstallBtn, `drawer-install-pwa-btn must exist on ${pagePath}`);

            // 9. Test Add Entry Button & Inline Bar
            const addEntryBtn = window.document.getElementById('add-entry-btn');
            if (addEntryBtn) {
                addEntryBtn.click();
                const inlineInput = window.document.getElementById('inline-entry-input');
                const inlineSubmit = window.document.getElementById('inline-add-submit-btn');
                if (inlineInput && inlineSubmit) {
                    const beforeAdd = engine.names.length;
                    inlineInput.value = 'Universal Test Choice';
                    inlineSubmit.click();
                    assert.equal(engine.names.length, beforeAdd + 1, `Inline add failed on ${pagePath}`);
                    assert.ok(engine.names.includes('Universal Test Choice'));
                }
            }

            // 10. Test Studio Tab Switching (if present)
            const tabBtnResults = window.document.getElementById('studio-tab-btn-results');
            const tabBtnEntries = window.document.getElementById('studio-tab-btn-entries');
            const panelResults = window.document.getElementById('studio-tab-panel-results');
            const panelEntries = window.document.getElementById('studio-tab-panel-entries');
            if (tabBtnResults && tabBtnEntries && panelResults && panelEntries) {
                tabBtnResults.click();
                assert.ok(!panelResults.classList.contains('hidden'), `Results panel did not open on ${pagePath}`);
                tabBtnEntries.click();
                assert.ok(!panelEntries.classList.contains('hidden'), `Entries panel did not open on ${pagePath}`);
            }

            // 11. Test Winner Modal & Remove Winner Flow
            const winnerModal = window.document.getElementById('winner-modal');
            const winnerName = window.document.getElementById('winner-name');
            const removeWinnerBtn = window.document.getElementById('remove-winner-button');
            const closeModalBtn = window.document.getElementById('close-modal-button');
            if (winnerModal && winnerName && engine.names.length > 0) {
                const testWinner = engine.names[0];
                engine.lastWinner = testWinner;
                winnerName.textContent = testWinner;
                winnerModal.classList.remove('hidden');

                if (removeWinnerBtn) {
                    const countBeforeRemove = engine.names.length;
                    removeWinnerBtn.click();
                    assert.ok(!engine.names.includes(testWinner), `Remove winner failed on ${pagePath}`);
                    assert.equal(engine.names.length, countBeforeRemove - 1);
                }

                if (closeModalBtn) {
                    closeModalBtn.click();
                    assert.ok(winnerModal.classList.contains('hidden'), `Close modal button failed on ${pagePath}`);
                }
            }

            // 12. Test Clear Button
            const clearBtn = window.document.getElementById('clear-button');
            if (clearBtn) {
                clearBtn.click();
                assert.equal(engine.names.length, 0, `Clear button failed to clear names on ${pagePath}`);
                assert.equal(engine.items.length, 0, `Clear button failed to clear slices on ${pagePath}`);
            }
        });
    }
});
