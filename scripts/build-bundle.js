#!/usr/bin/env node
/**
 * Bundles and compacts vanilla JS modules into assets/js/ without external deps.
 * Verifies every output bundle with `node -c` before writing.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const os = require('os');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src', 'js');
const OUT = path.join(ROOT, 'assets', 'js');

const BUNDLES = {
    'app.bundle.min.js': [
        'palettes.js',
        'lists.js',
        'wheel-engine.js',
        'tournament.js',
        'multi-wheel.js',
        'reviews.js',
        'consent.js',
        'nav-menu.js',
        'app.js',
        'sw-register.js'
    ],
    'site-shell.bundle.min.js': [
        'consent.js',
        'nav-menu.js',
        'sw-register.js'
    ],
    'embed.bundle.min.js': [
        'palettes.js',
        'lists.js',
        'wheel-engine.js'
    ]
};

function compactJs(code) {
    // Line-safe compaction: removes full-line comments and trims leading/trailing line whitespace,
    // without touching URLs inside string literals or template literals.
    return code
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s+/, '').replace(/\s+$/, ''))
        .filter((line) => line.length > 0 && !line.startsWith('//'))
        .join('\n');
}

function buildAll() {
    fs.mkdirSync(OUT, { recursive: true });
    const hashes = {};

    for (const [bundleName, files] of Object.entries(BUNDLES)) {
        const parts = files.map((file) => {
            const full = path.join(SRC, file);
            const raw = fs.readFileSync(full, 'utf8');
            // Check individual source syntax first
            execFileSync(process.execPath, ['-c', full], { stdio: 'pipe' });
            return `/* ${file} */\n;(function(){})();\n${compactJs(raw)};`;
        });
        const combined = parts.join('\n') + '\n';
        const tmpFile = path.join(os.tmpdir(), `${bundleName}.${process.pid}.js`);
        fs.writeFileSync(tmpFile, combined, 'utf8');
        try {
            execFileSync(process.execPath, ['-c', tmpFile], { stdio: 'pipe' });
        } finally {
            if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
        }
        const outPath = path.join(OUT, bundleName);
        fs.writeFileSync(outPath, combined, 'utf8');
        const hash = crypto.createHash('sha1').update(combined).digest('hex').slice(0, 8);
        hashes[bundleName] = hash;
        console.log(`Built assets/js/${bundleName} (${(combined.length / 1024).toFixed(1)} KB, v=${hash})`);
    }
    return hashes;
}

if (require.main === module) buildAll();
module.exports = { buildAll, BUNDLES };
