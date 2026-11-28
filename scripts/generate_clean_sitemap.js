#!/usr/bin/env node
/**
 * Generates sitemap.xml from the pages themselves.
 *
 *   node scripts/generate_clean_sitemap.js           -> write sitemap.xml
 *   node scripts/generate_clean_sitemap.js --check   -> exit 1 if sitemap.xml lists the wrong URLs
 *
 * Only indexable pages are listed (noindex pages never appear), and <lastmod>
 * is the date the file last changed in git, not the date the script ran.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { run } = require('./seo-audit');

const ROOT = path.resolve(__dirname, '..');
const CHECK = process.argv.includes('--check');
const SITEMAP = path.join(ROOT, 'sitemap.xml');
const today = new Date().toISOString().slice(0, 10);

function git(args) {
    try {
        return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
        return '';
    }
}

function lastmod(rel) {
    if (git(['status', '--porcelain', '--', rel])) return today; // edited but not committed yet
    return git(['log', '-1', '--format=%cs', '--', rel]) || fs.statSync(path.join(ROOT, rel)).mtime.toISOString().slice(0, 10);
}

function describe(p) {
    const r = p.rel;
    if (r === 'index.html') return { group: 0, priority: '1.0', changefreq: 'daily' };
    if (r === 'es/index.html' || r === 'pt/index.html') return { group: 1, priority: '0.9', changefreq: 'daily' };
    if (r === 'tools/index.html' || r === 'blog/index.html') return { group: 2, priority: '0.9', changefreq: 'weekly' };
    if (r === 'wheel-of-names-alternative.html') return { group: 3, priority: '0.9', changefreq: 'monthly' };
    if (r === 'randomness-audit.html') return { group: 3, priority: '0.9', changefreq: 'weekly' };
    if (p.type === 'tool') return { group: 4, priority: '0.8', changefreq: 'weekly' };
    if (p.type === 'blog') return { group: 5, priority: '0.8', changefreq: 'monthly' };
    return { group: 6, priority: r === 'faq.html' || r === 'about-us.html' ? '0.7' : '0.6', changefreq: 'monthly' };
}

function main() {
    const entries = run()
        .pages.filter((p) => p.indexable && p.rel !== 'embed.html')
        .map((p) => ({ ...describe(p), loc: p.url, rel: p.rel }))
        .sort((a, b) => a.group - b.group || a.loc.localeCompare(b.loc));

    if (CHECK) {
        const current = fs.existsSync(SITEMAP) ? [...fs.readFileSync(SITEMAP, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]) : [];
        const expected = entries.map((e) => e.loc);
        const missing = expected.filter((u) => !current.includes(u));
        const extra = current.filter((u) => !expected.includes(u));
        if (missing.length || extra.length) {
            missing.forEach((u) => console.error('missing from sitemap: ' + u));
            extra.forEach((u) => console.error('should not be in sitemap: ' + u));
            console.error('\nRun: npm run sitemap');
            process.exit(1);
        }
        console.log(`sitemap.xml is up to date (${expected.length} URLs).`);
        return;
    }

    const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
    entries.forEach((e) => {
        lines.push('  <url>', `    <loc>${e.loc}</loc>`, `    <lastmod>${lastmod(e.rel)}</lastmod>`);
        lines.push(`    <changefreq>${e.changefreq}</changefreq>`, `    <priority>${e.priority}</priority>`, '  </url>');
    });
    lines.push('</urlset>');
    fs.writeFileSync(SITEMAP, lines.join('\n') + '\n', 'utf8');
    console.log(`sitemap.xml written with ${entries.length} indexable URLs.`);
}

main();
