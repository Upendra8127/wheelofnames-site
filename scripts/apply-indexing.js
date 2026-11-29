#!/usr/bin/env node
/**
 * Quality-gated indexing.
 *
 *   node scripts/apply-indexing.js            -> show which pages would change
 *   node scripts/apply-indexing.js --write    -> update <meta name="robots"> in the files
 *
 * A tool page, blog post or language page is indexable only when it clears the
 * gate defined in scripts/seo-audit.js (enough words, mostly unique sentences).
 * Pages that fail get "noindex, follow" until their content is improved, so
 * thin pages never reach Google. embed.html is always noindex.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { run } = require('./seo-audit');

const ROOT = path.resolve(__dirname, '..');
const WRITE = process.argv.includes('--write');
const FORCE_NOINDEX = new Set(['embed.html']);
const INDEX_TAG = '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">';
const NOINDEX_TAG = '<meta name="robots" content="noindex, follow">';

function setRobots(html, tag) {
    const existing = /<meta\s+name=["']robots["'][^>]*>/i;
    if (existing.test(html)) return html.replace(existing, () => tag);
    const viewport = /(<meta\s+name=["']viewport["'][^>]*>)/i;
    if (viewport.test(html)) return html.replace(viewport, (m) => `${m}\n    ${tag}`);
    throw new Error('No viewport meta tag to attach the robots tag to');
}

function main() {
    const { pages } = run();
    let changes = 0;
    pages.forEach((p) => {
        const forced = FORCE_NOINDEX.has(p.rel);
        if (p.type === 'other' && !forced) return;
        const shouldIndex = !forced && p.passesGate;
        const file = path.join(ROOT, p.rel);
        const before = fs.readFileSync(file, 'utf8');
        const after = setRobots(before, shouldIndex ? INDEX_TAG : NOINDEX_TAG);
        if (after === before) return;
        changes++;
        console.log(`${shouldIndex ? 'INDEX  ' : 'NOINDEX'}  ${p.rel}  (words ${p.words}, unique ${(p.uniqueRatio * 100).toFixed(0)}%)`);
        if (WRITE) fs.writeFileSync(file, after, 'utf8');
    });
    console.log(`\n${changes} page(s) ${WRITE ? 'updated' : 'would change (run with --write to apply)'}.`);
}

if (require.main === module) main();
