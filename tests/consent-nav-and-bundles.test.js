const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');

test('Consent Mode v2 & Cookie Banner Behavior', async (t) => {
    const consentSrc = fs.readFileSync(path.join(ROOT, 'src', 'js', 'consent.js'), 'utf8');

    await t.test('Renders banner on first visit and updates consent & localStorage on Accept/Decline', () => {
        const consentCalls = [];
        const dom = new JSDOM('<!DOCTYPE html><html lang="en"><body><footer><button type="button" data-open-cookie-preferences>Cookie Settings</button></footer></body></html>', {
            url: 'https://wheelofnames-usa.com/'
        });
        dom.window.gtag = function () {
            consentCalls.push(Array.from(arguments));
        };
        const fn = new dom.window.Function('window', 'document', consentSrc);
        fn(dom.window, dom.window.document);
        dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

        const banner = dom.window.document.getElementById('cookie-banner');
        assert.ok(banner, 'Cookie banner must be created on first visit');

        const acceptBtn = banner.querySelector('#cookie-accept-btn');
        assert.ok(acceptBtn, 'Accept button (#cookie-accept-btn) must exist');
        acceptBtn.click();

        assert.equal(dom.window.document.getElementById('cookie-banner'), null, 'Banner should remove from DOM after Accept');
        assert.equal(dom.window.localStorage.getItem('wheel_cookie_consent'), 'accepted');
        assert.ok(consentCalls.some(c => c[0] === 'consent' && c[1] === 'update' && c[2].analytics_storage === 'granted'));

        // Re-open via footer Cookie Settings button
        const reopen = dom.window.document.querySelector('[data-open-cookie-preferences]');
        reopen.click();
        const reopened = dom.window.document.getElementById('cookie-banner');
        assert.ok(reopened, 'Banner should reopen when footer Cookie Settings clicked');

        const declineBtn = reopened.querySelector('#cookie-decline-btn');
        assert.ok(declineBtn, 'Decline button (#cookie-decline-btn) must exist');
        declineBtn.click();
        assert.equal(dom.window.localStorage.getItem('wheel_cookie_consent'), 'declined');
        assert.ok(consentCalls.some(c => c[0] === 'consent' && c[1] === 'update' && c[2].analytics_storage === 'denied'));
    });
});

test('Lazy Navigation & Mega-Menu Hydration Behavior', async (t) => {
    const navSrc = fs.readFileSync(path.join(ROOT, 'src', 'js', 'nav-menu.js'), 'utf8');

    await t.test('Hydrates mega-menu and mobile-tools-grid safely on demand', () => {
        const dom = new JSDOM(`<!DOCTYPE html><html><body>
            <button id="menu-toggle" type="button">Menu</button>
            <div id="tools-dropdown-container">
                <button id="tools-dropdown-btn" type="button" aria-expanded="false">All Tools</button>
                <div id="tools-mega-menu"></div>
            </div>
            <div id="mobile-menu" class="hidden"><div id="mobile-tools-grid"></div></div>
        </body></html>`, { url: 'https://wheelofnames-usa.com/' });

        const fn = new dom.window.Function('window', 'document', navSrc);
        fn(dom.window, dom.window.document);
        dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

        assert.equal(dom.window.__navMenuHandled, true, 'nav-menu must declare ownership flag');

        const btn = dom.window.document.getElementById('tools-dropdown-btn');
        const mega = dom.window.document.getElementById('tools-mega-menu');
        assert.equal(mega.querySelectorAll('a').length, 0, 'Mega menu starts empty before interaction');

        btn.click();
        const megaLinks = mega.querySelectorAll('a[href^="/tools"]');
        assert.ok(megaLinks.length >= 35, `Expected 35+ tool links in hydrated mega-menu, found ${megaLinks.length}`);
        assert.equal(mega.classList.contains('active'), true);

        const toggle = dom.window.document.getElementById('menu-toggle');
        const mobileMenu = dom.window.document.getElementById('mobile-menu');
        const mobileGrid = dom.window.document.getElementById('mobile-tools-grid');
        toggle.click();
        assert.equal(mobileMenu.classList.contains('hidden'), false, 'Mobile drawer opens on single click');
        assert.ok(mobileGrid.querySelectorAll('a[href^="/tools/"]').length >= 35, 'Mobile drawer grid hydrates all 35 tools');
    });
});

test('Bundled JS Syntax & Production HTML Hygiene', async (t) => {
    await t.test('Built JS bundles exist and pass node -c syntax check', () => {
        for (const f of ['app.bundle.min.js', 'site-shell.bundle.min.js', 'embed.bundle.min.js']) {
            const full = path.join(ROOT, 'assets', 'js', f);
            assert.ok(fs.existsSync(full), `Missing bundle ${f}`);
            execFileSync(process.execPath, ['-c', full], { stdio: 'pipe' });
        }
    });

    await t.test('No HTML page loads legacy AdSense code while ads.txt remains intact', () => {
        const htmlFiles = [];
        for (const dir of ['.', 'tools', 'blog', 'es', 'pt']) {
            const abs = path.join(ROOT, dir);
            if (!fs.existsSync(abs)) continue;
            fs.readdirSync(abs)
                .filter((f) => f.endsWith('.html'))
                .forEach((f) => htmlFiles.push(path.join(abs, f)));
        }
        assert.ok(htmlFiles.length >= 60, `Expected 60+ HTML pages, got ${htmlFiles.length}`);
        for (const file of htmlFiles) {
            const html = fs.readFileSync(file, 'utf8');
            const rel = path.relative(ROOT, file);
            assert.equal(/adsbygoogle\.js|google-adsense-account/.test(html), false, `${rel} must not contain AdSense scripts/meta pre-approval`);
            assert.equal(/hello@wheelofnames-usa\.com/i.test(html), false, `${rel} must not contain removed placeholder domain email`);
            assert.equal(/upendrayadav8127@gmail\.com/i.test(html), false, `${rel} must not expose personal Gmail address in HTML`);
            assert.equal(/<a\b[^>]*href=["']\/\?list=/i.test(html), false, `${rel} must not link internally to robots-blocked /?list= URLs`);
            assert.equal(/<script[^>]*src=["'][^"']*src\/js\//i.test(html), false, `${rel} must not load unbundled src/js/ scripts alongside the bundle`);
            assert.ok(/<meta[^>]*name=["']robots["']/i.test(html), `${rel} must include a robots meta tag`);
            if (rel !== 'embed.html') {
                assert.ok(/region:\['AT'/.test(html) && /analytics_storage:'granted'/.test(html), `${rel} must configure region-based Consent Mode v2`);
            }
        }
        for (const hub of ['blog/index.html', 'tools/index.html', 'es/index.html', 'pt/index.html']) {
            const html = fs.readFileSync(path.join(ROOT, hub), 'utf8');
            const expected = 'https://wheelofnames-usa.com/' + hub.replace(/index\.html$/, '');
            assert.ok(html.includes(`rel="canonical" href="${expected}"`), `${hub} canonical must use trailing slash ${expected}`);
        }
        for (const f of fs.readdirSync(path.join(ROOT, 'tools')).filter((x) => x.endsWith('.html') && x !== 'index.html')) {
            const html = fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8');
            const h1Idx = html.indexOf('<h1 ');
            const wheelIdx = html.indexOf('<!-- Live Interactive Wheel Component');
            assert.ok(h1Idx > 0 && wheelIdx > 0 && h1Idx < wheelIdx, `tools/${f} must render its unique <h1> above the wheel stage`);
        }
        const adsTxt = fs.readFileSync(path.join(ROOT, 'ads.txt'), 'utf8');
        assert.ok(adsTxt.includes('pub-2762548960215918'), 'ads.txt must retain valid publisher record');
    });
});
