#!/usr/bin/env node
/**
 * Image optimization (needs the "sharp" dev dependency).
 *
 *   node scripts/optimize-images.js
 *
 * - converts every PNG/JPG used in an <img> tag to a resized WebP next to the original
 * - points the <img> at the WebP and adds width/height (prevents layout shift) and decoding="async"
 * - originals stay in place (og:image, JSON-LD and social cards still use them)
 * Idempotent: running it again changes nothing.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const MAX_WIDTH = 900;
const QUALITY = 78;

function pages() {
    const out = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
    ['tools', 'blog', 'es', 'pt'].forEach((d) => {
        if (fs.existsSync(path.join(ROOT, d))) fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.html')).forEach((f) => out.push(d + '/' + f));
    });
    return out;
}

const attr = (tag, name) => {
    const m = tag.match(new RegExp('\\s' + name + '=(?:"([^"]*)"|\'([^\']*)\')', 'i'));
    return m ? (m[1] !== undefined ? m[1] : m[2]) : null;
};

async function ensureWebp(srcRel) {
    const src = path.join(ROOT, srcRel);
    const dest = src.replace(/\.(png|jpe?g)$/i, '.webp');
    if (!fs.existsSync(dest) || fs.statSync(dest).mtimeMs < fs.statSync(src).mtimeMs) {
        await sharp(src).resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(dest);
    }
    return dest;
}

async function main() {
    let converted = 0;
    let updatedPages = 0;
    for (const rel of pages()) {
        const file = path.join(ROOT, rel);
        const html = fs.readFileSync(file, 'utf8');
        const tags = html.match(/<img\b[^>]*>/gi) || [];
        let out = html;
        for (const tag of tags) {
            const src = attr(tag, 'src');
            if (!src || !src.startsWith('/assets/images/') || /\.svg$/i.test(src)) continue;
            let newSrc = src;
            if (/\.(png|jpe?g)$/i.test(src)) {
                await ensureWebp(src);
                newSrc = src.replace(/\.(png|jpe?g)$/i, '.webp');
                converted++;
            }
            const abs = path.join(ROOT, newSrc);
            if (!fs.existsSync(abs)) continue;
            let next = tag.replace(src, newSrc);
            if (attr(next, 'width') === null || attr(next, 'height') === null) {
                const meta = await sharp(abs).metadata();
                next = next.replace(/^<img\b/i, `<img width="${meta.width}" height="${meta.height}"`);
            }
            if (attr(next, 'decoding') === null) next = next.replace(/^<img\b/i, '<img decoding="async"');
            if (next !== tag) out = out.replace(tag, () => next);
        }
        if (out !== html) {
            fs.writeFileSync(file, out, 'utf8');
            updatedPages++;
        }
    }
    console.log(`${updatedPages} page(s) updated, ${converted} image reference(s) switched to WebP.`);
}

main().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
