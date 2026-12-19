const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const rootDir = path.resolve(__dirname, '..');
const srcJsDir = path.join(rootDir, 'src', 'js');

test('Client Runtime & Syntax Integrity', async (t) => {
    await t.test('All JavaScript files in src/js pass strict syntax validation (node -c)', () => {
        const jsFiles = fs.readdirSync(srcJsDir).filter(f => f.endsWith('.js'));
        assert.ok(jsFiles.length >= 5, 'Must have at least 5 core JS files');

        jsFiles.forEach(file => {
            const filePath = path.join(srcJsDir, file);
            assert.doesNotThrow(() => {
                execSync(`node -c "${filePath}"`);
            }, `Syntax error found in ${file}`);
        });
    });

    await t.test('sw.js passes strict syntax validation and uses v3.1.0 cache', () => {
        const swPath = path.join(rootDir, 'sw.js');
        assert.doesNotThrow(() => {
            execSync(`node -c "${swPath}"`);
        }, 'Syntax error found in sw.js');

        const swContent = fs.readFileSync(swPath, 'utf8');
        assert.ok(swContent.includes("wheelofnames-cache-v3.1.0"), 'sw.js must use v3.1.0 cache name');
        assert.ok(swContent.includes("skipWaiting()"), 'sw.js must support instant skipWaiting');
        assert.ok(swContent.includes("caches.delete"), 'sw.js must purge old caches');
    });

    await t.test('sw-register.js has v3.1.0 and proactive cache busting', () => {
        const regPath = path.join(srcJsDir, 'sw-register.js');
        const regContent = fs.readFileSync(regPath, 'utf8');
        assert.ok(regContent.includes("CURRENT_APP_VERSION = '3.1.0'"), 'sw-register must target v3.1.0');
        assert.ok(regContent.includes("caches.delete"), 'sw-register must support cache purge');
        assert.ok(!regContent.includes("window.location.reload()"), 'sw-register must never execute window.location.reload() on controllerchange');
    });

    await t.test('WheelEngine instantiates and executes core methods without errors', () => {
        // Mock minimal DOM Canvas & Context
        const mockContext = {
            clearRect: () => {},
            save: () => {},
            restore: () => {},
            translate: () => {},
            rotate: () => {},
            beginPath: () => {},
            moveTo: () => {},
            lineTo: () => {},
            arc: () => {},
            fill: () => {},
            stroke: () => {},
            fillText: () => {},
            roundRect: () => {},
            closePath: () => {},
            clip: () => {},
            drawImage: () => {},
            measureText: (txt) => ({ width: (txt || '').length * 8 }),
            createLinearGradient: () => ({ addColorStop: () => {} }),
            createRadialGradient: () => ({ addColorStop: () => {} })
        };

        const mockCanvas = {
            getContext: () => mockContext,
            width: 600,
            height: 600,
            style: {},
            parentElement: {
                getBoundingClientRect: () => ({ width: 500, height: 500 })
            },
            addEventListener: () => {},
            removeEventListener: () => {}
        };

        const mockInput = {
            value: 'Alice\nBob\nCharlie\nDiana\nEvan\nFiona\nGeorge\nHannah',
            addEventListener: () => {}
        };

        const mockEntryCount = { textContent: '8' };
        const mockSpinBtn = { disabled: false, addEventListener: () => {}, classList: { add: () => {}, remove: () => {} } };
        const mockWinnerModal = { classList: { add: () => {}, remove: () => {} } };
        const mockWinnerName = { textContent: '', innerHTML: '' };
        const mockHistoryList = { innerHTML: '', appendChild: () => {} };

        // Set global mock window/document if needed
        global.window = global.window || {};
        global.window.devicePixelRatio = 2;
        global.window.AudioContext = class {
            constructor() { this.state = 'running'; this.currentTime = 0; }
            createGain() { return { gain: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {} }; }
            createOscillator() { return { frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {}, start: () => {}, stop: () => {} }; }
            createBiquadFilter() { return { frequency: { setValueAtTime: () => {} }, Q: { setValueAtTime: () => {} }, connect: () => {} }; }
            resume() { return Promise.resolve(); }
        };
        global.window.addEventListener = () => {};
        global.document = global.document || {
            getElementById: () => null,
            createElement: () => ({ appendChild: () => {}, style: {} }),
            addEventListener: () => {}
        };

        const WheelEngine = require(path.join(srcJsDir, 'wheel-engine.js'));
        assert.ok(typeof WheelEngine === 'function', 'WheelEngine must be a class constructor');

        let engine;
        assert.doesNotThrow(() => {
            engine = new WheelEngine(mockCanvas, null, mockInput, mockEntryCount, mockSpinBtn, mockWinnerModal, mockWinnerName, mockHistoryList);
        }, 'WheelEngine construction should not throw');

        assert.ok(engine, 'Engine instance should exist');

        // Verify core feature methods
        assert.doesNotThrow(() => engine.updateNames(), 'updateNames should succeed');
        assert.doesNotThrow(() => engine.drawWheel(), 'drawWheel should succeed');
        assert.doesNotThrow(() => engine.setMysteryMode(true), 'setMysteryMode(true) should succeed');
        assert.doesNotThrow(() => engine.setMysteryMode(false), 'setMysteryMode(false) should succeed');
        assert.doesNotThrow(() => engine.setAccumulationMode(true), 'setAccumulationMode(true) should succeed');
        assert.doesNotThrow(() => engine.resetScores(), 'resetScores should succeed');

        // Verify resize guards against buffer clears and active spin interruption
        let drawWheelCalled = false;
        engine.drawWheel = () => { drawWheelCalled = true; };
        engine.isSpinning = true;
        engine.resize();
        assert.equal(drawWheelCalled, false, 'resize() must not call drawWheel while isSpinning is true');
        engine.isSpinning = false;
    });
});

test('Cache-Busting & Anti-Lag Standards', async (t) => {
    await t.test('.htaccess enforces immutable caching on hashed assets and no-cache on SW/manifest', () => {
        const htaccess = fs.readFileSync(path.join(rootDir, '.htaccess'), 'utf8');
        assert.ok(
            htaccess.includes('max-age=31536000, immutable') &&
            htaccess.includes('service-worker') &&
            htaccess.includes('manifest\\.json'),
            '.htaccess must set immutable caching on versioned JS/CSS and no-store/must-revalidate on SW/manifest'
        );
    });

    await t.test('Netlify _redirects, _headers, and netlify.toml enforce redirects, dev-file blocking, and caching', () => {
        const redirects = fs.readFileSync(path.join(rootDir, '_redirects'), 'utf8');
        const headers = fs.readFileSync(path.join(rootDir, '_headers'), 'utf8');
        const netlifyToml = fs.readFileSync(path.join(rootDir, 'netlify.toml'), 'utf8');

        const activeRules = redirects.split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#'));
        assert.ok(netlifyToml.includes('publish = "."'), 'netlify.toml must publish repo root');
        assert.match(redirects, /^\/index\.html\s+\/\s+301!$/m, '_redirects must 301 /index.html to /');
        assert.match(redirects, /^\/src\/pages\/info\/\*\s+\/contact-us\s+301!$/m, '_redirects must 301 legacy /src/pages/info/* before blocking /src/*');
        const infoIdx = activeRules.findIndex(l => l.startsWith('/src/pages/info/*'));
        const srcBlockIdx = activeRules.findIndex(l => l.startsWith('/src/*'));
        assert.ok(
            infoIdx !== -1 && srcBlockIdx !== -1 && infoIdx < srcBlockIdx,
            'legacy /src/pages/info/* redirect must precede /src/* 404 block'
        );
        assert.equal(
            activeRules.some(l => /:\w+\.html\b/.test(l)),
            false,
            '_redirects must not use unsupported partial-segment :slug.html placeholders on Netlify'
        );
        assert.equal(
            activeRules.some(l => /\s\/(?:tools|blog)\/:slug\b/.test(l)),
            false,
            '_redirects must not redirect to literal :slug targets'
        );
        assert.equal(
            activeRules.some(l => /^\/(?:tools|blog|es|pt)\s+\/(?:tools|blog|es|pt)\/\s+301!/.test(l)),
            false,
            '_redirects must not force 301! on bare directory hubs (Netlify loops on trailing slash normalization)'
        );
        assert.match(redirects, /^\/package\.json\s+\/404\.html\s+404!$/m, '_redirects must block /package.json');
        assert.match(redirects, /^\/scripts\/\*\s+\/404\.html\s+404!$/m, '_redirects must block /scripts/*');
        assert.ok(
            headers.includes('X-Content-Type-Options: nosniff') &&
            headers.includes('max-age=31536000, immutable') &&
            headers.includes('/sw.js') &&
            headers.includes('/manifest.json') &&
            headers.includes('X-Robots-Tag: noindex, follow'),
            '_headers must set security, immutable asset caching, SW/manifest no-cache, and sitemap X-Robots-Tag'
        );
    });

    await t.test('index.html, es, pt, and tools load hashed deferred app.bundle.min.js cleanly', () => {
        ['index.html', 'es/index.html', 'pt/index.html'].forEach(f => {
            const content = fs.readFileSync(path.join(rootDir, f), 'utf8');
            assert.match(content, /<script[^>]*defer[^>]*src="\/assets\/js\/app\.bundle\.min\.js\?v=[0-9a-f]{8}"/, `${f} must load deferred hashed app.bundle.min.js`);
        });

        const toolsDir = path.join(rootDir, 'tools');
        const toolFiles = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html') && f !== 'index.html');
        toolFiles.forEach(f => {
            const content = fs.readFileSync(path.join(toolsDir, f), 'utf8');
            assert.match(content, /<script[^>]*defer[^>]*src="\/assets\/js\/app\.bundle\.min\.js\?v=[0-9a-f]{8}"/, `tools/${f} must load deferred hashed app.bundle.min.js`);
        });
    });
});
