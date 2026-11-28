#!/usr/bin/env node
/**
 * Checks the DEPLOYED site (default https://wheelofnames-usa.com).
 *
 *   node scripts/check-live.js                       -> check ads.txt, robots.txt, sitemap and every sitemap URL
 *   node scripts/check-live.js --quick               -> ads.txt, robots.txt, sitemap and 5 sample pages
 *   node scripts/check-live.js --base http://localhost:3000
 *
 * It catches the problems AdSense and Google Search Console report late:
 * ads.txt not reachable, sitemap/robots mistakes, noindex pages in the sitemap,
 * wrong canonical tags and broken URLs.
 */
'use strict';

/* global fetch */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const baseArg = argv.indexOf('--base');
const BASE = (baseArg >= 0 ? argv[baseArg + 1] : 'https://wheelofnames-usa.com').replace(/\/$/, '');
const QUICK = argv.includes('--quick');

const results = [];
const add = (level, what, detail) => {
    results.push({ level, what, detail });
    console.log(`${level === 'ok' ? ' ok ' : level === 'warn' ? 'warn' : 'FAIL'}  ${what}${detail ? ' - ' + detail : ''}`);
};

async function get(url) {
    try {
        const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'wheelofnames-live-check/1.0' } });
        return { res, body: await res.text(), error: null };
    } catch (e) {
        return { res: null, body: '', error: e.message };
    }
}

async function checkAds() {
    const { res, body, error } = await get(BASE + '/ads.txt');
    if (error) return add('fail', 'ads.txt', error);
    if (res.status !== 200) return add('fail', 'ads.txt', `HTTP ${res.status} (AdSense will report "Not found")`);
    const type = res.headers.get('content-type') || '';
    if (/html/i.test(type)) return add('fail', 'ads.txt', 'served as HTML (a redirect or error page), not plain text');
    const local = fs.readFileSync(path.join(ROOT, 'ads.txt'), 'utf8').split(/\r?\n/).find((l) => /^google\.com,/i.test(l));
    if (!local || !body.includes(local.trim())) return add('fail', 'ads.txt', 'reachable but the Google line is missing or different');
    const moved = new URL(res.url).pathname !== '/ads.txt' ? ` (redirected to ${res.url})` : '';
    add('ok', 'ads.txt', `reachable, content type ${type || 'unknown'}${moved}`);
}

async function checkRobots() {
    const { res, body, error } = await get(BASE + '/robots.txt');
    if (error || res.status !== 200) return add('fail', 'robots.txt', error || `HTTP ${res.status}`);
    if (!/^Sitemap:\s*\S+\/sitemap\.xml/im.test(body)) add('warn', 'robots.txt', 'no Sitemap: line');
    else add('ok', 'robots.txt', 'reachable and points to the sitemap');
}

async function checkPage(url) {
    const { res, body, error } = await get(url);
    if (error || res.status !== 200) return add('fail', url, error || `HTTP ${res.status}`);
    const problems = [];
    if (/noindex/i.test(res.headers.get('x-robots-tag') || '')) problems.push('X-Robots-Tag noindex header');
    if (/<meta\s+name=["']robots["'][^>]*noindex/i.test(body)) problems.push('meta robots noindex');
    const canon = (body.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i) || [])[1];
    const expected = url.replace(BASE, 'https://wheelofnames-usa.com');
    if (canon && canon !== expected) problems.push(`canonical is ${canon}`);
    if (problems.length) add('fail', url, problems.join(', '));
    else add('ok', url);
}

async function main() {
    console.log(`Checking ${BASE}\n`);
    await checkAds();
    await checkRobots();

    const { res, body, error } = await get(BASE + '/sitemap.xml');
    if (error || res.status !== 200) {
        add('fail', 'sitemap.xml', error || `HTTP ${res.status}`);
    } else {
        const urls = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace('https://wheelofnames-usa.com', BASE));
        add('ok', 'sitemap.xml', `${urls.length} URLs`);
        const sample = QUICK ? urls.filter((u, i) => i < 5) : urls;
        for (let i = 0; i < sample.length; i += 5) await Promise.all(sample.slice(i, i + 5).map(checkPage));
    }

    const fails = results.filter((r) => r.level === 'fail').length;
    const warns = results.filter((r) => r.level === 'warn').length;
    console.log(`\n${results.length - fails - warns} ok, ${warns} warnings, ${fails} failed`);
    process.exit(fails ? 1 : 0);
}

main();
