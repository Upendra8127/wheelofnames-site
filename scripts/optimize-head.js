#!/usr/bin/env node
/**
 * Keeps every HTML page fast, consistent, and compliant. Idempotent.
 *
 *   node scripts/optimize-head.js           -> rewrite pages
 *   node scripts/optimize-head.js --check   -> exit 1 if any page needs changes
 *
 * What it enforces
 *  - removes legacy AdSense auto/verification tags cleanly before re-approval (keeps ads.txt)
 *  - removes dead dark-mode head scripts, Cache-Control meta tags, Tone.js, Google Translate,
 *    Google Fonts links, Tailwind CDN, and non-homepage Google site verification tags
 *  - extracts duplicated inline <style> blocks (preserving page-specific embed/print styles)
 *  - injects resource hints, font preloads, CSS preload, fonts-mono.css (where needed),
 *    theme-color (#ff2040), apple-touch-icon, rich robots directives, and Consent Mode v2 GA4
 *  - ensures unique per-page OG/Twitter images with width/height metadata
 *  - shrinks HTML weight by replacing hardcoded 35-tool mega-menu & mobile drawer grids
 *    with lazy hydration targets populated by src/js/nav-menu.js
 *  - bundles JS into deferred, hash-busted assets/js/*.bundle.min.js files and adds
 *    Cookie Settings trigger inside footers
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://wheelofnames-usa.com';
const CHECK = process.argv.includes('--check');

const CSS_PATH = path.join(ROOT, 'assets', 'css', 'site.css');
const MONO_CSS_PATH = path.join(ROOT, 'assets', 'css', 'fonts-mono.css');
const JS_DIR = path.join(ROOT, 'assets', 'js');

const PRELOAD_FONTS = ['poppins-latin-400-normal.woff2', 'poppins-latin-700-normal.woff2'];
const MONO_PAGES = new Set(['randomness-audit.html', 'how-it-works.html', 'embed-guide.html']);
const NOINDEX_PAGES = new Set(['embed.html']);

const OG_MAP = {
    'index.html': '/assets/images/og/home.jpg',
    'about-us.html': '/assets/images/og/about.jpg',
    'contact-us.html': '/assets/images/og/contact.jpg',
    'privacy-policy.html': '/assets/images/og/privacy.jpg',
    'terms-and-conditions.html': '/assets/images/og/terms.jpg',
    'disclaimer.html': '/assets/images/og/disclaimer.jpg',
    'faq.html': '/assets/images/og/faq.jpg',
    'wheel-of-names-alternative.html': '/assets/images/og/alternative.jpg',
    'randomness-audit.html': '/assets/images/og/randomness-audit.jpg',
    'for-teachers.html': '/assets/images/og/for-teachers.jpg',
    'for-streamers.html': '/assets/images/og/for-streamers.jpg',
    'how-it-works.html': '/assets/images/og/how-it-works.jpg',
    'embed-guide.html': '/assets/images/og/embed-guide.jpg',
    'changelog.html': '/assets/images/og/changelog.jpg',
    'tools/index.html': '/assets/images/og/tools-hub.jpg',
    'blog/index.html': '/assets/images/og/blog-hub.jpg',
    'es/index.html': '/assets/images/og/es.jpg',
    'pt/index.html': '/assets/images/og/pt.jpg',
    'embed.html': '/assets/images/og/home.jpg'
};

function fileHash(p) {
    if (!fs.existsSync(p)) return '';
    return crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
}

function pages() {
    const out = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
    ['tools', 'blog', 'es', 'pt'].forEach((d) => {
        const dir = path.join(ROOT, d);
        if (fs.existsSync(dir)) {
            fs.readdirSync(dir)
                .filter((f) => f.endsWith('.html'))
                .forEach((f) => out.push(`${d}/${f}`));
        }
    });
    return out.sort();
}

function ogPathFor(rel) {
    if (OG_MAP[rel]) return OG_MAP[rel];
    if (rel.startsWith('tools/') && rel !== 'tools/index.html') {
        const slug = rel.slice('tools/'.length, -'.html'.length);
        const candidate = `/assets/images/tools/${slug}-og.jpg`;
        if (fs.existsSync(path.join(ROOT, candidate))) return candidate;
    }
    if (rel.startsWith('blog/') && rel !== 'blog/index.html') {
        const slug = rel.slice('blog/'.length, -'.html'.length);
        const candidate = `/assets/images/blog/${slug}-og.jpg`;
        if (fs.existsSync(path.join(ROOT, candidate))) return candidate;
    }
    return null;
}

function replaceBalancedDiv(html, openRe, replacementBuilder) {
    const m = openRe.exec(html);
    if (!m) return html;
    const openStart = m.index;
    const openEnd = openStart + m[0].length;
    const tagRe = /<(\/?)div\b[^>]*>/gi;
    tagRe.lastIndex = openEnd;
    let depth = 1;
    let tm;
    while ((tm = tagRe.exec(html)) !== null) {
        depth += tm[1] === '/' ? -1 : 1;
        if (depth === 0) {
            return html.slice(0, openStart) + replacementBuilder(m[0], html.slice(openEnd, tm.index)) + html.slice(tm.index + tm[0].length);
        }
    }
    return html;
}

function transform(html, rel, hashes) {
    if (!/<\/head>/i.test(html)) return html;
    let out = html;

    // 1. Strip removed widgets, CDN Tailwind, Google Fonts, AdSense tags, dead theme scripts & cache metas
    out = out.replace(/^[ \t]*<!--\s*(?:Pure Luxury Light Theme Alignment|Google AdSense Verification|Google Analytics|Resource Hints|Preconnect Fonts)\s*-->[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<script>\s*document\.documentElement\.classList\.remove\(['"]dark['"]\)[\s\S]*?<\/script>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<meta[^>]*name=["']google-adsense-account["'][^>]*>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<script[^>]*pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js[^>]*><\/script>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<meta[^>]*http-equiv=["'](?:Cache-Control|Pragma|Expires)["'][^>]*>[ \t]*\r?\n?/gim, '');
    if (rel !== 'index.html') {
        out = out.replace(/^[ \t]*<meta[^>]*name=["']google-site-verification["'][^>]*>[ \t]*\r?\n?/gim, '');
    }

    out = out.replace(/^[ \t]*<script[^>]*\/ajax\/libs\/tone\/[^>]*><\/script>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<script[^>]*translate\.google\.com\/translate_a\/element\.js[^>]*><\/script>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<div id="google_translate_element"[^>]*><\/div>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<link[^>]*fonts\.googleapis\.com\/css2[^>]*>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<link[^>]*(?:preconnect|dns-prefetch)[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<link[^>]*href=["']https:\/\/fonts\.gstatic\.com["'][^>]*>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<link[^>]*(?:preconnect|dns-prefetch)[^>]*href=["']https:\/\/(?:www\.googletagmanager\.com|cdn\.jsdelivr\.net)["'][^>]*>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<script[^>]*src=["']https:\/\/cdn\.tailwindcss\.com[^>]*><\/script>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<script>\s*tailwind\.config\s*=[\s\S]*?<\/script>[ \t]*\r?\n?/gim, '');
    out = out.replace(/<script\s+src=["'](https:\/\/cdn\.jsdelivr\.net\/npm\/canvas-confetti[^"']*)["']><\/script>/gi, '<script defer src="$1"></script>');

    // 2. Strip old GA tags so Consent Mode v2 + deferred gtag is uniform across non-embed pages
    out = out.replace(/^[ \t]*<script[^>]*googletagmanager\.com\/gtag\/js\?id=G-2SVWNYX7NG[^>]*><\/script>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<script>[\s\S]*?G-2SVWNYX7NG[\s\S]*?<\/script>[ \t]*\r?\n?/gim, '');

    // 3. Remove duplicated generic inline styles while keeping page-specific print/embed styles
    out = out.replace(/^[ \t]*<style data-font-override>[\s\S]*?<\/style>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<style id=["']custom-theme-overrides["']>[\s\S]*?<\/style>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<style>([\s\S]*?)<\/style>[ \t]*\r?\n?/gim, (full, inner) => {
        if (/@media print|overflow:\s*hidden/i.test(inner)) return full;
        if (/Poppins|wheel-pointer|#tools-mega-menu|\.prose/i.test(inner)) return '';
        return full;
    });

    // 4. Refresh asset links, theme color, apple-touch-icon & robots
    out = out.replace(/^[ \t]*<link[^>]*assets\/css\/site\.css[^>]*>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<link[^>]*assets\/css\/fonts-mono\.css[^>]*>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<link[^>]*rel=["']preload["'][^>]*assets\/(?:fonts|css)\/[^>]*>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<link[^>]*rel=["']apple-touch-icon["'][^>]*>[ \t]*\r?\n?/gim, '');

    if (/<meta[^>]*name=["']theme-color["'][^>]*>/i.test(out)) {
        out = out.replace(/<meta[^>]*name=["']theme-color["'][^>]*>/i, '<meta name="theme-color" content="#ff2040">');
    } else {
        out = out.replace(/<\/head>/i, '    <meta name="theme-color" content="#ff2040">\n</head>');
    }

    const wantRobots = NOINDEX_PAGES.has(rel)
        ? '<meta name="robots" content="noindex, follow">'
        : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">';
    if (/<meta[^>]*name=["']robots["'][^>]*>/i.test(out)) {
        out = out.replace(/<meta[^>]*name=["']robots["'][^>]*>/i, (m) => {
            if (/noindex/i.test(m) && !NOINDEX_PAGES.has(rel)) return wantRobots;
            return /noindex/i.test(m) ? m : wantRobots;
        });
    } else {
        out = out.replace(/(<meta[^>]*name=["']viewport["'][^>]*>\r?\n?)/i, `$1    ${wantRobots}\n`);
    }

    // 5. Ensure unique OG / Twitter image & 1200x630 dimensions
    const ogRel = ogPathFor(rel);
    if (ogRel && !NOINDEX_PAGES.has(rel)) {
        const fullOg = `${SITE}${ogRel}`;
        out = out.replace(/(<meta[^>]*property=["']og:image["'][^>]*content=["'])[^"']*(["'][^>]*>)/i, `$1${fullOg}$2`);
        out = out.replace(/(<meta[^>]*name=["']twitter:image["'][^>]*content=["'])[^"']*(["'][^>]*>)/i, `$1${fullOg}$2`);
        if (/<meta[^>]*property=["']og:image["'][^>]*>/i.test(out)) {
            out = out.replace(/^[ \t]*<meta[^>]*property=["']og:image:(?:width|height)["'][^>]*>[ \t]*\r?\n?/gim, '');
            out = out.replace(
                /([ \t]*<meta[^>]*property=["']og:image["'][^>]*>\r?\n?)/i,
                '$1    <meta property="og:image:width" content="1200">\n    <meta property="og:image:height" content="630">\n'
            );
        }
    }

    // 6. Build unified head block before </head>
    const headAdditions = [];
    headAdditions.push('    <link rel="apple-touch-icon" sizes="180x180" href="/assets/icons/apple-touch-icon.png">');
    headAdditions.push('    <link rel="preconnect" href="https://www.googletagmanager.com" crossorigin>');
    headAdditions.push('    <link rel="dns-prefetch" href="https://cdn.jsdelivr.net">');
    if (!NOINDEX_PAGES.has(rel)) {
        headAdditions.push(
            '    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag(\'consent\',\'default\',{ad_storage:\'denied\',ad_user_data:\'denied\',ad_personalization:\'denied\',analytics_storage:\'denied\',functionality_storage:\'granted\',security_storage:\'granted\',wait_for_update:500,region:[\'AT\',\'BE\',\'BG\',\'HR\',\'CY\',\'CZ\',\'DK\',\'EE\',\'FI\',\'FR\',\'DE\',\'GR\',\'HU\',\'IS\',\'IE\',\'IT\',\'LV\',\'LI\',\'LT\',\'LU\',\'MT\',\'NL\',\'NO\',\'PL\',\'PT\',\'RO\',\'SK\',\'SI\',\'ES\',\'SE\',\'GB\',\'CH\']});gtag(\'consent\',\'default\',{ad_storage:\'denied\',ad_user_data:\'denied\',ad_personalization:\'denied\',analytics_storage:\'granted\',functionality_storage:\'granted\',security_storage:\'granted\'});gtag(\'js\',new Date());gtag(\'config\',\'G-2SVWNYX7NG\');</script>',
            '    <script defer src="https://www.googletagmanager.com/gtag/js?id=G-2SVWNYX7NG"></script>'
        );
    }
    PRELOAD_FONTS.forEach((f) => {
        headAdditions.push(`    <link rel="preload" href="/assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`);
    });
    headAdditions.push(`    <link rel="preload" href="/assets/css/site.css?v=${hashes.css}" as="style">`);
    headAdditions.push(`    <link rel="stylesheet" href="/assets/css/site.css?v=${hashes.css}">`);
    if (MONO_PAGES.has(rel) && hashes.mono) {
        headAdditions.push(`    <link rel="stylesheet" href="/assets/css/fonts-mono.css?v=${hashes.mono}">`);
    }

    out = out.replace(/[ \t]*<\/head>/i, () => headAdditions.join('\n') + '\n</head>');

    // 7. Normalize trailing slashes on directory hubs (/blog/, /tools/, /es/, /pt/) & clean tool CTA/typos
    out = out.replace(/(https:\/\/wheelofnames-usa\.com\/(?:blog|tools|es|pt))(?=["'<#])/g, '$1/');
    out = out.replace(/(href=["']\/(?:blog|tools|es|pt))(?=["'#])/g, '$1/');

    if (rel.startsWith('tools/')) {
        out = out.replace(/\bHow to Use the Nba\b/g, 'How to Use the NBA');
        out = out.replace(/\bHow to Use the Nfl\b/g, 'How to Use the NFL');
        out = out.replace(/\bHow to Use the Mlb\b/g, 'How to Use the MLB');
        if (rel !== 'tools/index.html') {
            out = out.replace(
                /<a\s+href="\/\?list=[^"]+"\s+rel="nofollow"(\s+class="[^"]*")>\s*🚀\s*Open Fullscreen Wheel\s*<\/a>/g,
                '<a href="#wheel-container"$1>\n                    🚀 Spin This Wheel Now\n                </a>'
            );
        }
    }

    // 8. Slim down mega-menu & mobile-menu 35-tool grids for lazy JS hydration
    out = replaceBalancedDiv(
        out,
        /<div\b[^>]*\bid=["']tools-mega-menu["'][^>]*>/i,
        (openTag) => `${openTag}<!-- hydrated lazily by nav-menu.js --></div>`
    );

    out = replaceBalancedDiv(
        out,
        /<div\b[^>]*\bid=["']mobile-menu["'][^>]*>/i,
        (openTag, inner) => {
            const shrunk = replaceBalancedDiv(
                inner,
                /<div\b[^>]*class=["']grid grid-cols-1 sm:grid-cols-2 gap-1\.5[^"']*["'][^>]*>/i,
                (gridOpen, gridInner) => {
                    if (/id=["']mobile-tools-grid["']/i.test(gridOpen) || !/\/tools\//.test(gridInner)) {
                        return `${gridOpen}${gridInner}</div>`;
                    }
                    return '<div id="mobile-tools-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[45vh] overflow-y-auto pr-1"></div>';
                }
            );
            return `${openTag}${shrunk}</div>`;
        }
    );

    // Strip standalone inline menu-toggle scripts so nav-menu.js owns navigation without double toggling
    out = out.replace(/^[ \t]*<script>\s*(?:document\.addEventListener\(['"]DOMContentLoaded['"],\s*\(\)\s*=>\s*\{\s*)?const menuToggle = document\.getElementById\(['"]menu-toggle['"]\);[\s\S]*?<\/script>[ \t]*\r?\n?/gim, (full) => {
        if (/tool-search|wheel-canvas/i.test(full)) return full;
        return '';
    });

    // 9. Inject Cookie Settings trigger in footers (once)
    if (!NOINDEX_PAGES.has(rel) && !/data-open-cookie-preferences/.test(out)) {
        out = out.replace(/(<footer\b[\s\S]*?<\/footer>)/i, (footer) => {
            const hover = /hover:text-rose-400/.test(footer) ? 'hover:text-rose-400' : 'hover:text-[#ff4365]';
            return footer.replace(
                /(<li>\s*<a[^>]*href=["']\/privacy-policy["'][^>]*>[^<]*<\/a>\s*<\/li>)/i,
                `$1\n                    <li><button type="button" data-open-cookie-preferences class="${hover} transition text-left cursor-pointer">Cookie Settings</button></li>`
            );
        });
    }

    // 10. Replace individual /src/js/* (or relative ../src/js/*) scripts with deferred hashed bundles
    out = out.replace(/^[ \t]*<script[^>]*src=["'](?:\.\.?\/|\/)?src\/js\/[^"']+["'][^>]*><\/script>[ \t]*\r?\n?/gim, '');
    out = out.replace(/^[ \t]*<script[^>]*src=["']\/assets\/js\/(?:app|site-shell|embed)\.bundle\.min\.js[^"']*["'][^>]*><\/script>[ \t]*\r?\n?/gim, '');

    const isWheelPage =
        rel === 'index.html' ||
        rel === 'es/index.html' ||
        rel === 'pt/index.html' ||
        (rel.startsWith('tools/') && rel !== 'tools/index.html');

    let bundleTag = '';
    if (NOINDEX_PAGES.has(rel) && hashes.embed) {
        bundleTag = `<script defer src="/assets/js/embed.bundle.min.js?v=${hashes.embed}"></script>`;
    } else if (isWheelPage && hashes.app) {
        bundleTag = `<script defer src="/assets/js/app.bundle.min.js?v=${hashes.app}"></script>`;
    } else if (hashes.shell) {
        bundleTag = `<script defer src="/assets/js/site-shell.bundle.min.js?v=${hashes.shell}"></script>`;
    }

    if (bundleTag && /<\/body>/i.test(out)) {
        out = out.replace(/[ \t]*<\/body>/i, `${bundleTag}\n</body>`);
    }

    return out;
}

function main() {
    const hashes = {
        css: fileHash(CSS_PATH),
        mono: fileHash(MONO_CSS_PATH),
        app: fileHash(path.join(JS_DIR, 'app.bundle.min.js')),
        shell: fileHash(path.join(JS_DIR, 'site-shell.bundle.min.js')),
        embed: fileHash(path.join(JS_DIR, 'embed.bundle.min.js'))
    };
    if (!hashes.css) {
        console.error('assets/css/site.css not found; run build:css first.');
        process.exit(1);
    }
    const stale = [];
    for (const rel of pages()) {
        const file = path.join(ROOT, rel);
        const before = fs.readFileSync(file, 'utf8');
        const after = transform(before, rel, hashes);
        if (after !== before) {
            stale.push(rel);
            if (!CHECK) fs.writeFileSync(file, after, 'utf8');
        }
    }
    if (CHECK) {
        if (stale.length) {
            console.error(`${stale.length} page(s) need head/bundle optimization: ${stale.slice(0, 8).join(', ')}`);
            process.exit(1);
        }
        console.log('0 page(s) need head/bundle optimization.');
    } else {
        console.log(`Updated ${stale.length} page(s) (css v=${hashes.css}, app v=${hashes.app}, shell v=${hashes.shell}).`);
    }
}

if (require.main === module) main();
module.exports = { transform, pages };
