#!/usr/bin/env node
/**
 * Tells IndexNow search engines (Bing, Yandex, Seznam, Naver and others) about new or
 * changed URLs, so they crawl them within hours instead of weeks. Google does NOT use
 * IndexNow: for Google, submit sitemap.xml in Search Console (see docs/seo-playbook.md).
 *
 *   node scripts/indexnow.js --changed   -> URLs of indexable pages changed in the last commit
 *   node scripts/indexnow.js --all       -> every URL in sitemap.xml
 *   node scripts/indexnow.js --dry       -> print what would be sent (combine with the above)
 *
 * The key file (<key>.txt in the site root) proves that you own the site. It is public by design.
 */
'use strict';

/* global fetch */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const HOST = 'wheelofnames-usa.com';
const argv = process.argv.slice(2);
const DRY = argv.includes('--dry');

const keyFile = fs.readdirSync(ROOT).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) {
    console.error('No IndexNow key file (32 hex characters + .txt) found in the project root.');
    process.exit(1);
}
const KEY = keyFile.replace(/\.txt$/, '');

const { run, urlFor } = require('./seo-audit');
const indexable = new Map(run().pages.filter((p) => p.indexable && p.rel !== 'embed.html').map((p) => [p.rel, urlFor(p.rel)]));

function changedUrls() {
    let files = [];
    try {
        files = execFileSync('git', ['diff', '--name-only', 'HEAD~1', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
    } catch {
        console.error('Could not read git history; use --all instead.');
        process.exit(1);
    }
    const urls = files.filter((f) => indexable.has(f)).map((f) => indexable.get(f));
    // a changed content file or shared asset affects pages without touching their HTML
    return urls;
}

async function main() {
    const urls = argv.includes('--all') ? [...indexable.values()] : changedUrls();
    if (!urls.length) {
        console.log('No changed indexable pages to submit.');
        return;
    }
    const body = { host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls };
    console.log(`${DRY ? 'Would submit' : 'Submitting'} ${urls.length} URL(s) to IndexNow:\n  ` + urls.join('\n  '));
    if (DRY) return;
    const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(body)
    });
    console.log(`IndexNow responded: HTTP ${res.status} (200/202 = accepted)`);
    if (res.status >= 400) process.exit(1);
}

main().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
