#!/usr/bin/env node
/**
 * SEO & content-quality audit for wheelofnames-usa.com (zero dependencies).
 *
 *   node scripts/seo-audit.js            -> print report, write reports/seo-audit.{json,md}
 *   node scripts/seo-audit.js --strict   -> exit code 1 on warnings as well as errors
 *
 * It measures, per page: editorial word count, share of sentences that are
 * unique to the page, title/description/h1/canonical/JSON-LD health, and
 * whether the page currently allows indexing. It also checks that
 * sitemap.xml, robots.txt and ads.txt agree with the pages.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://wheelofnames-usa.com';
const STRICT = process.argv.includes('--strict');

// A page only deserves to be indexed when it clears this gate.
const GATE = {
    minWords: { tool: 700, blog: 700, lang: 400 },
    minUniqueRatio: 0.7,
    title: [25, 65],
    description: [70, 165]
};

/* ---------- file discovery ---------- */

function listPages() {
    const out = [];
    const add = (rel) => out.push(rel);
    fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort().forEach(add);
    ['tools', 'blog', 'es', 'pt'].forEach((dir) => {
        const d = path.join(ROOT, dir);
        if (fs.existsSync(d)) {
            fs.readdirSync(d).filter((f) => f.endsWith('.html')).sort().forEach((f) => add(dir + '/' + f));
        }
    });
    return out;
}

function urlFor(rel) {
    if (rel === 'index.html') return SITE + '/';
    if (rel.endsWith('/index.html')) return SITE + '/' + rel.replace(/\/index\.html$/, '');
    return SITE + '/' + rel.replace(/\.html$/, '');
}

function pageType(rel) {
    if (rel.startsWith('tools/') && rel !== 'tools/index.html') return 'tool';
    if (rel.startsWith('blog/') && rel !== 'blog/index.html') return 'blog';
    if (/^(es|pt)\//.test(rel)) return 'lang';
    return 'other';
}

/* ---------- html helpers ---------- */

function decode(s) {
    return s
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;|&#x27;/g, "'")
        .replace(/&[a-z]+;/gi, ' ');
}

function strip(html, tags) {
    return tags.reduce((h, t) => h.replace(new RegExp('<' + t + '\\b[\\s\\S]*?</' + t + '>', 'gi'), ' '), html);
}

function toText(html) {
    return decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function tagAttr(tag, name) {
    const m = tag.match(new RegExp('\\b' + name + '=(?:"([^"]*)"|\'([^\']*)\')', 'i'));
    return m ? decode(m[1] !== undefined ? m[1] : m[2]).trim() : null;
}

function metaContent(html, name) {
    for (const t of html.match(/<meta\b[^>]*>/gi) || []) {
        const n = tagAttr(t, 'name');
        if (n && n.toLowerCase() === name) return tagAttr(t, 'content') || '';
    }
    return null;
}

function linkHref(html, rel) {
    for (const t of html.match(/<link\b[^>]*>/gi) || []) {
        const r = tagAttr(t, 'rel');
        if (r && r.toLowerCase() === rel) return tagAttr(t, 'href') || '';
    }
    return null;
}

function getTitle(html) {
    const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    return m ? decode(m[1]).replace(/\s+/g, ' ').trim() : '';
}

function jsonLd(html) {
    const out = [];
    const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = re.exec(html))) {
        try {
            out.push({ ok: true, data: JSON.parse(m[1]) });
        } catch (e) {
            out.push({ ok: false, err: e.message });
        }
    }
    return out;
}

function faqCount(ld) {
    let n = 0;
    const walk = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) return node.forEach(walk);
        if (node['@type'] === 'FAQPage' && Array.isArray(node.mainEntity)) n += node.mainEntity.length;
        Object.values(node).forEach(walk);
    };
    ld.filter((x) => x.ok).forEach((x) => walk(x.data));
    return n;
}

/** Visible editorial text: the article area, without nav, forms, scripts and widgets. */
function editorial(html) {
    let h = html.replace(/<!--[\s\S]*?-->/g, ' ');
    const start = h.search(/<main\b/i);
    const end = h.search(/<\/main>/i);
    const hasMain = start >= 0;
    if (hasMain) h = h.slice(start, end > start ? end : undefined);
    const h1 = h.search(/<h1\b/i);
    if (h1 >= 0) {
        const sec = h.lastIndexOf('<section', h1);
        h = h.slice(sec >= 0 ? sec : h1);
    }
    const drop = ['script', 'style', 'svg', 'noscript', 'nav', 'button', 'select', 'textarea', 'dialog', 'form', 'canvas', 'iframe'];
    if (!hasMain) drop.push('header', 'footer');
    return toText(strip(h, drop));
}

function sentences(text) {
    return text
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.split(' ').length >= 6)
        .map((s) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' '));
}

const wc = (s) => (s ? s.split(' ').length : 0);

/* ---------- link / asset resolution ---------- */

function resolveInternal(href) {
    let p = href.split('#')[0].split('?')[0];
    if (!p) return true;
    if (/^(https?:|mailto:|tel:|javascript:|data:|sms:|whatsapp:)/i.test(p)) {
        if (p.startsWith(SITE)) p = p.slice(SITE.length) || '/';
        else return true;
    }
    if (p.startsWith('//')) return true;
    if (!p.startsWith('/')) return true; // relative links are checked per page elsewhere if needed
    if (p === '/') return fs.existsSync(path.join(ROOT, 'index.html'));
    const clean = p.replace(/^\//, '').replace(/\/$/, '');
    const candidates = [clean, clean + '.html', path.join(clean, 'index.html')];
    return candidates.some((c) => fs.existsSync(path.join(ROOT, c)) && fs.statSync(path.join(ROOT, c)).isFile());
}

/* ---------- audit ---------- */

function run() {
    const issues = [];
    const issue = (level, page, msg) => issues.push({ level, page, msg });

    const pages = listPages().map((rel) => {
        const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        const text = editorial(html);
        const robots = (metaContent(html, 'robots') || 'index, follow').toLowerCase();
        return {
            rel,
            url: urlFor(rel),
            type: pageType(rel),
            html,
            text,
            sents: sentences(text),
            words: wc(text),
            title: getTitle(html),
            desc: metaContent(html, 'description') || '',
            robots,
            indexable: !/noindex/.test(robots),
            canon: linkHref(html, 'canonical'),
            h1s: (html.match(/<h1\b/gi) || []).length,
            ld: jsonLd(html),
            hasAds: /adsbygoogle/.test(html)
        };
    });

    // sentence reuse across English pages
    const freq = new Map();
    pages
        .filter((p) => p.type !== 'lang')
        .forEach((p) => new Set(p.sents).forEach((s) => freq.set(s, (freq.get(s) || 0) + 1)));
    pages.forEach((p) => {
        const total = p.sents.reduce((a, s) => a + wc(s), 0);
        const uniq = p.sents.filter((s) => (freq.get(s) || 1) === 1).reduce((a, s) => a + wc(s), 0);
        p.uniqueRatio = total ? uniq / total : 0;
        p.uniqueWords = uniq;
        p.faqs = faqCount(p.ld);
        const gated = p.type !== 'other';
        const minWords = GATE.minWords[p.type] || 0;
        p.passesGate = !gated || (p.words >= minWords && p.uniqueRatio >= GATE.minUniqueRatio);
    });

    // per-page checks
    const seen = { title: new Map(), desc: new Map(), h1: new Map() };
    pages.forEach((p) => {
        const [tMin, tMax] = GATE.title;
        const [dMin, dMax] = GATE.description;
        if (!p.title) issue('error', p.rel, 'missing <title>');
        else if (p.title.length < tMin || p.title.length > tMax) issue('warn', p.rel, `title length ${p.title.length} (target ${tMin}-${tMax})`);
        if (!p.desc) issue('error', p.rel, 'missing meta description');
        else if (p.desc.length < dMin || p.desc.length > dMax) issue('warn', p.rel, `description length ${p.desc.length} (target ${dMin}-${dMax})`);
        if (p.indexable && p.h1s !== 1) issue('warn', p.rel, `${p.h1s} <h1> tags (want exactly 1)`);
        if (p.indexable) {
            if (!p.canon) issue('error', p.rel, 'indexable page has no canonical link');
            else if (p.canon !== p.url) issue('error', p.rel, `canonical ${p.canon} differs from expected ${p.url}`);
        }
        p.ld.filter((x) => !x.ok).forEach((x) => issue('error', p.rel, 'invalid JSON-LD: ' + x.err));

        // performance guardrails: things that were removed on purpose and must not come back
        const banned = [
            [/cdn\.tailwindcss\.com/, 'Tailwind CDN script (use assets/css/site.css; run: npm run optimize)'],
            [/\/ajax\/libs\/tone\//, 'Tone.js (unused, adds hundreds of KB)'],
            [/translate\.google\.com\/translate_a\/element\.js/, 'Google Translate widget script'],
            [/fonts\.googleapis\.com\/css/, 'Google Fonts stylesheet (fonts are self-hosted)']
        ];
        banned.forEach(([re, why]) => { if (re.test(p.html)) issue('error', p.rel, 'contains ' + why); });
        if (!/assets\/css\/site\.css/.test(p.html)) issue('error', p.rel, 'does not load assets/css/site.css (run: npm run optimize)');
        const ids = p.html.match(/\sid="[^"]+"/g) || [];
        const dupIds = [...new Set(ids.filter((v, i) => ids.indexOf(v) !== i))];
        if (dupIds.length) issue('error', p.rel, 'duplicate element ids: ' + dupIds.slice(0, 4).map((d) => d.trim().slice(4)).join(', '));
        const lazyless = (p.html.match(/<img\b[^>]*>/gi) || []).filter((t) => /src="\/assets\//.test(t) && !/\swidth=/.test(t) && !/\.svg/.test(t)).length;
        if (lazyless) issue('warn', p.rel, lazyless + ' local <img> without width/height (run: npm run images)');

        // trust guardrails: claims that cannot be verified must not be published
        const claims = [
            [/\bVerified User\b/, 'fake-looking "Verified User" label'],
            [/\bRanked #1\b|#1 (Top|Random|Rated)/i, 'unverifiable "#1" claim'],
            [/Zero (Server )?(Tracking|Logs)\b/i, '"zero tracking/logs" claim (the site uses analytics and ads)'],
            [/Tone\.js/, 'mention of Tone.js (not used)'],
            [/\d,\d{3}\+? (Reviews|ratings)/i, 'hard-coded review/rating count']
        ];
        claims.forEach(([re, why]) => { if (re.test(p.text) || re.test(p.html.replace(/<script[\s\S]*?<\/script>/gi, ''))) issue('error', p.rel, 'unverifiable claim: ' + why); });
        if (p.ld.some((x) => x.ok && JSON.stringify(x.data).includes('"aggregateRating"'))) issue('error', p.rel, 'aggregateRating schema needs real, visible, verifiable reviews');
        if (p.indexable && !p.passesGate) {
            issue('error', p.rel, `is indexable but fails quality gate (words ${p.words}, unique ${(p.uniqueRatio * 100).toFixed(0)}%)`);
        }
        if (p.hasAds && p.words < 300 && p.type !== 'other') issue('warn', p.rel, `loads AdSense with only ${p.words} words of content`);
        const key = (m, v) => { if (v) { const k = v.toLowerCase(); (m.get(k) || m.set(k, []).get(k)).push(p.rel); } };
        if (p.indexable) { key(seen.title, p.title); key(seen.desc, p.desc); }
        const h1 = (p.html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1];
        if (p.indexable && h1) key(seen.h1, toText(h1));

        // broken internal links and images without alt (indexable pages only)
        if (p.indexable) {
            const broken = new Set();
            (p.html.match(/<a\b[^>]*>/gi) || []).forEach((t) => {
                const href = tagAttr(t, 'href');
                if (href && !resolveInternal(href)) broken.add(href);
            });
            if (broken.size) issue('error', p.rel, 'broken internal links: ' + [...broken].slice(0, 5).join(', '));
            const noAlt = (p.html.match(/<img\b[^>]*>/gi) || []).filter((t) => tagAttr(t, 'alt') === null).length;
            if (noAlt) issue('warn', p.rel, `${noAlt} <img> without alt text`);
        }
    });
    Object.entries(seen).forEach(([what, map]) =>
        map.forEach((rels) => { if (rels.length > 1) issue('error', rels.join(', '), `duplicate ${what} on indexable pages`); })
    );

    // internal linking: every indexable tool/blog page needs contextual links from other pages
    const canon = (href) => {
        let h = (href || '').split('#')[0].split('?')[0];
        if (!h) return null;
        if (h.startsWith(SITE)) h = h.slice(SITE.length) || '/';
        if (!h.startsWith('/')) return null;
        h = h.replace(/\.html$/, '').replace(/\/index$/, '');
        return SITE + (h === '' ? '/' : h);
    };
    pages.forEach((p) => {
        const body = p.html.replace(/<(nav|footer|header)\b[\s\S]*?<\/\1>/gi, ' ');
        p.ctxLinks = new Set((body.match(/<a\b[^>]*>/gi) || []).map((t) => canon(tagAttr(t, 'href'))).filter(Boolean));
    });
    pages.filter((p) => p.indexable && (p.type === 'tool' || p.type === 'blog')).forEach((p) => {
        const n = pages.filter((q) => q !== p && q.ctxLinks.has(p.url)).length;
        p.inbound = n;
        if (n < 3) issue('error', p.rel, `only ${n} contextual internal links point here (need 3+; add it to content/related.json)`);
    });

    // sitemap consistency
    const smPath = path.join(ROOT, 'sitemap.xml');
    const sitemapUrls = fs.existsSync(smPath) ? [...fs.readFileSync(smPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]) : [];
    if (!sitemapUrls.length) issue('error', 'sitemap.xml', 'missing or empty');
    const byUrl = new Map(pages.map((p) => [p.url, p]));
    sitemapUrls.forEach((u) => {
        const p = byUrl.get(u);
        if (!p) issue('error', 'sitemap.xml', `lists ${u} but no matching file exists`);
        else if (!p.indexable) issue('error', 'sitemap.xml', `lists noindex page ${p.rel}`);
    });
    pages.filter((p) => p.indexable && p.rel !== 'embed.html' && !sitemapUrls.includes(p.url)).forEach((p) => issue('warn', p.rel, 'indexable but missing from sitemap.xml'));

    // ads.txt / robots.txt
    const adsPath = path.join(ROOT, 'ads.txt');
    const clientIds = new Set();
    pages.forEach((p) => { const m = p.html.match(/client=ca-(pub-\d+)/); if (m) clientIds.add(m[1]); });
    if (!fs.existsSync(adsPath)) issue('error', 'ads.txt', 'missing');
    else {
        const lines = fs.readFileSync(adsPath, 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
        const ok = lines.some((l) => /^google\.com,\s*pub-\d+,\s*DIRECT,\s*f08c47fec0942fa0$/i.test(l.trim()));
        if (!ok) issue('error', 'ads.txt', 'no valid google.com DIRECT line (f08c47fec0942fa0)');
        clientIds.forEach((id) => { if (!lines.join('\n').includes(id)) issue('error', 'ads.txt', `publisher ${id} used in pages is not in ads.txt`); });
    }
    const robotsPath = path.join(ROOT, 'robots.txt');
    if (fs.existsSync(robotsPath)) {
        const r = fs.readFileSync(robotsPath, 'utf8');
        if (!/^Sitemap:\s*https:\/\/wheelofnames-usa\.com\/sitemap\.xml/im.test(r)) issue('warn', 'robots.txt', 'no Sitemap: line');
        if (/^Disallow:\s*\/(tools|blog)\b/im.test(r)) issue('error', 'robots.txt', 'blocks /tools or /blog');
    } else issue('error', 'robots.txt', 'missing');

    return { pages, issues, sitemapUrls };
}

/* ---------- output ---------- */

function report({ pages, issues }) {
    const errors = issues.filter((i) => i.level === 'error');
    const warns = issues.filter((i) => i.level === 'warn');
    const rows = pages
        .filter((p) => p.type !== 'other' || /index\.html$|alternative|audit/.test(p.rel))
        .sort((a, b) => a.uniqueRatio - b.uniqueRatio);

    const lines = [];
    lines.push('# SEO audit - ' + new Date().toISOString().slice(0, 10), '');
    lines.push(`Pages: ${pages.length} | indexable: ${pages.filter((p) => p.indexable).length} | errors: ${errors.length} | warnings: ${warns.length}`, '');
    lines.push('| Page | Index | Words | Unique | FAQs | Gate |', '|---|---|---:|---:|---:|---|');
    rows.forEach((p) =>
        lines.push(`| ${p.rel} | ${p.indexable ? 'index' : 'noindex'} | ${p.words} | ${(p.uniqueRatio * 100).toFixed(0)}% | ${p.faqs} | ${p.passesGate ? 'pass' : 'FAIL'} |`)
    );
    lines.push('', '## Errors', ...(errors.length ? errors.map((i) => `- [${i.page}] ${i.msg}`) : ['- none']));
    lines.push('', '## Warnings', ...(warns.length ? warns.map((i) => `- [${i.page}] ${i.msg}`) : ['- none']));
    const eligible = pages.filter((p) => !p.indexable && p.passesGate && p.type !== 'other');
    lines.push('', '## noindex pages that now pass the quality gate (eligible to index)', ...(eligible.length ? eligible.map((p) => `- ${p.rel}`) : ['- none']));
    return lines.join('\n') + '\n';
}

function main() {
    const result = run();
    const md = report(result);
    const dir = path.join(ROOT, 'reports');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'seo-audit.md'), md);
    fs.writeFileSync(
        path.join(dir, 'seo-audit.json'),
        JSON.stringify(
            {
                generated: new Date().toISOString(),
                gate: GATE,
                pages: result.pages.map((p) => ({
                    page: p.rel, type: p.type, indexable: p.indexable, words: p.words, uniqueRatio: +p.uniqueRatio.toFixed(3),
                    faqs: p.faqs, passesGate: p.passesGate
                })),
                issues: result.issues
            },
            null,
            2
        )
    );
    console.log(md);
    const errors = result.issues.filter((i) => i.level === 'error').length;
    const warns = result.issues.filter((i) => i.level === 'warn').length;
    process.exit(errors || (STRICT && warns) ? 1 : 0);
}

if (require.main === module) main();
module.exports = { run, GATE, listPages, urlFor };
