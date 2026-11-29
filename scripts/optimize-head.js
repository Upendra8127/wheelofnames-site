#!/usr/bin/env node
/**
 * Keeps the <head> of every page fast. Idempotent: safe to run any number of times.
 *
 *   node scripts/optimize-head.js           -> rewrite pages
 *   node scripts/optimize-head.js --check   -> exit 1 if any page still needs changes
 *
 * What it does
 *  - removes Tone.js (never used; sound is plain Web Audio) and the Google Translate
 *    widget (its init callback does not exist on any page)
 *  - removes the in-browser Tailwind CDN script and its inline config
 *  - removes Google Fonts links (fonts are self-hosted, see src/css/site.css)
 *  - loads the compiled stylesheet assets/css/site.css (cache-busted by content hash)
 *  - defers canvas-confetti (it only runs when a winner is shown)
 * Run `npm run build:css` first so the stylesheet hash is current.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const CHECK = process.argv.includes('--check');
const CSS = path.join(ROOT, 'assets', 'css', 'site.css');
const PRELOAD_FONTS = ['poppins-latin-400-normal.woff2', 'poppins-latin-700-normal.woff2'];

function pages() {
    const out = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
    ['tools', 'blog', 'es', 'pt'].forEach((d) => {
        if (fs.existsSync(path.join(ROOT, d))) fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.html')).forEach((f) => out.push(d + '/' + f));
    });
    return out;
}

const dropLine = (html, re) => html.replace(re, '');

function transform(html, rel, hash) {
    let out = html;
    out = dropLine(out, /^[ \t]*<script[^>]*\/ajax\/libs\/tone\/[^>]*><\/script>[ \t]*\r?\n/gim);
    out = dropLine(out, /^[ \t]*<script[^>]*translate\.google\.com\/translate_a\/element\.js[^>]*><\/script>[ \t]*\r?\n/gim);
    out = dropLine(out, /^[ \t]*<div id="google_translate_element"[^>]*><\/div>[ \t]*\r?\n/gim);
    out = dropLine(out, /^[ \t]*<link[^>]*fonts\.googleapis\.com\/css2[^>]*>[ \t]*\r?\n/gim);
    out = dropLine(out, /^[ \t]*<link[^>]*(preconnect|dns-prefetch)[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>[ \t]*\r?\n/gim);
    out = dropLine(out, /^[ \t]*<link[^>]*href="https:\/\/fonts\.gstatic\.com"[^>]*>[ \t]*\r?\n/gim);
    out = dropLine(out, /^[ \t]*<script[^>]*src=["']https:\/\/cdn\.tailwindcss\.com[^>]*><\/script>[ \t]*\r?\n/gim);
    out = dropLine(out, /^[ \t]*<script>\s*tailwind\.config\s*=[\s\S]*?<\/script>[ \t]*\r?\n/gim);
    out = out.replace(/<script src="(https:\/\/cdn\.jsdelivr\.net\/npm\/canvas-confetti[^"]*)"><\/script>/g, '<script defer src="$1"></script>');

    // refresh our own tags, then add them once, just before </head> (Tailwind came last before, too)
    out = dropLine(out, /^[ \t]*<link[^>]*assets\/css\/site\.css[^>]*>[ \t]*\r?\n/gim);
    out = dropLine(out, /^[ \t]*<link[^>]*rel="preload"[^>]*assets\/fonts\/[^>]*>[ \t]*\r?\n/gim);
    out = dropLine(out, /^[ \t]*<style data-font-override>[\s\S]*?<\/style>[ \t]*\r?\n/gim);
    const tags = PRELOAD_FONTS.map((f) => `    <link rel="preload" href="/assets/fonts/${f}" as="font" type="font/woff2" crossorigin>\n`).join('');
    let block = `${tags}    <link rel="stylesheet" href="/assets/css/site.css?v=${hash}">\n`;
    if (rel === 'randomness-audit.html') {
        block += "    <style data-font-override>html{font-family:'Poppins',ui-sans-serif,system-ui,sans-serif}.font-mono{font-family:'JetBrains Mono',ui-monospace,monospace}</style>\n";
    }
    if (!/<\/head>/i.test(out)) return html;
    return out.replace(/[ \t]*<\/head>/i, (m) => block + m.replace(/^[ \t]*/, ''));
}

function main() {
    if (!fs.existsSync(CSS)) {
        console.error('assets/css/site.css is missing. Run: npm run build:css');
        process.exit(1);
    }
    const hash = crypto.createHash('sha1').update(fs.readFileSync(CSS)).digest('hex').slice(0, 8);
    let changed = 0;
    pages().forEach((rel) => {
        const file = path.join(ROOT, rel);
        const before = fs.readFileSync(file, 'utf8');
        const after = transform(before, rel, hash);
        if (after === before) return;
        changed++;
        if (!CHECK) fs.writeFileSync(file, after, 'utf8');
    });
    console.log(`${changed} page(s) ${CHECK ? 'need changes (run: npm run optimize)' : 'updated'}.`);
    if (CHECK && changed) process.exit(1);
}

if (require.main === module) main();
module.exports = { transform };
