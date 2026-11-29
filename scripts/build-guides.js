#!/usr/bin/env node
/**
 * Builds blog guides from content/guides/<slug>.json using content/guides/_template.html,
 * and keeps the guide cards on blog/index.html up to date. Idempotent.
 *
 *   node scripts/build-guides.js
 *
 * Guide file:
 *   { "title": "<title tag>", "description": "...", "h1": "...", "dek": "...", "tag": "Holiday Guide",
 *     "read": "9 Min Read", "published": "2026-11-28", "updated": "2026-11-28",
 *     "breadcrumb": "short name", "cta": { "title": "...", "text": "...", "href": "/tools/x", "label": "..." },
 *     "author": { "name": "...", "jobTitle": "...", "url": "..." },      // optional; default is the editorial team
 *     "blocks": [ {"p": ""}, {"h2": ""}, {"h3": ""}, {"ul": []}, {"ol": []}, {"quote": ""} ] }
 * Inline markup: **bold** and [label](/internal/path).
 * After building, add the guide to content/related.json ("blog") and run: npm run build:seo
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'content', 'guides');
const SITE = 'https://wheelofnames-usa.com';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) =>
    esc(s)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2" class="text-rose-600 font-bold hover:underline">$1</a>');

function blocksHtml(blocks) {
    return blocks
        .map((b) => {
            if (b.h2) return `        <h2>${inline(b.h2)}</h2>`;
            if (b.h3) return `        <h3>${inline(b.h3)}</h3>`;
            if (b.p) return `        <p>\n            ${inline(b.p)}\n        </p>`;
            if (b.quote) return `        <blockquote>\n            ${inline(b.quote)}\n        </blockquote>`;
            if (b.ul || b.ol) {
                const tag = b.ul ? 'ul' : 'ol';
                return `        <${tag}>\n${(b.ul || b.ol).map((i) => `            <li>${inline(i)}</li>`).join('\n')}\n        </${tag}>`;
            }
            throw new Error('Unknown block ' + JSON.stringify(b).slice(0, 60));
        })
        .join('\n\n');
}

const monthLabel = (iso) => new Date(iso + 'T00:00:00Z').toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function jsonLd(slug, g) {
    const url = `${SITE}/blog/${slug}`;
    const author = g.author
        ? { '@type': 'Person', name: g.author.name, jobTitle: g.author.jobTitle, url: g.author.url || `${SITE}/about-us` }
        : { '@type': 'Organization', name: 'Wheel of Names', url: `${SITE}/about-us` };
    const data = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Article',
                '@id': `${url}#article`,
                headline: g.h1,
                description: g.description,
                image: `${SITE}/assets/images/how_to_spin_wheel.png`,
                author,
                publisher: { '@type': 'Organization', name: 'Wheel of Names', logo: { '@type': 'ImageObject', url: `${SITE}/favicon.svg` } },
                datePublished: g.published,
                dateModified: g.updated || g.published,
                mainEntityOfPage: url
            },
            {
                '@type': 'BreadcrumbList',
                '@id': `${url}#breadcrumb`,
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
                    { '@type': 'ListItem', position: 2, name: 'Guides Hub', item: `${SITE}/blog` },
                    { '@type': 'ListItem', position: 3, name: g.breadcrumb, item: url }
                ]
            }
        ]
    };
    return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
}

function header(g) {
    const by = g.author ? `By ${esc(g.author.name)}` : 'By the Wheel of Names editorial team';
    return `<header class="mb-10 text-left border-b border-slate-200 pb-8">
        <div class="flex items-center gap-3 mb-4">
            <span class="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black uppercase tracking-wider">${esc(g.tag)}</span>
            <span class="text-xs text-slate-400 font-semibold">${esc(g.read)}</span>
            <span class="text-xs text-slate-400">• Updated ${monthLabel(g.updated || g.published)}</span>
        </div>
        <h1 class="text-3xl sm:text-4.5xl font-black text-slate-900 tracking-tight leading-tight mb-4">
            ${esc(g.h1)}
        </h1>
        <p class="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            ${esc(g.dek)}
        </p>
        <p class="mt-4 text-xs text-slate-500">${by} · <a href="/about-us" class="hover:underline">About us</a></p>
    </header>`;
}

function cta(c) {
    return `<!-- Post Article CTA -->
    <div class="mt-12 p-8 bg-rose-50 border border-rose-200 rounded-3xl text-left flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
            <h3 class="text-lg font-black text-slate-900">${esc(c.title)}</h3>
            <p class="text-xs sm:text-sm text-slate-600 mt-1">${esc(c.text)}</p>
        </div>
        <a href="${esc(c.href)}" class="px-6 py-3 bg-[#ff2040] hover:bg-[#e61c39] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition flex-shrink-0">
            ${esc(c.label)}
        </a>
    </div>`;
}

function card(slug, g) {
    const by = g.author ? `By ${esc(g.author.name)}` : 'By the Wheel of Names team';
    return `        <article class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between text-left">
            <div class="space-y-3">
                <div class="flex items-center justify-between">
                    <span class="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black uppercase tracking-wider">${esc(g.tag)}</span>
                    <span class="text-xs text-slate-400 font-semibold">${esc(g.read)}</span>
                </div>
                <h3 class="text-xl font-bold text-slate-900 leading-snug">
                    <a href="/blog/${slug}" class="hover:text-rose-600 transition">
                        ${esc(g.h1)}
                    </a>
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    ${esc(g.dek)}
                </p>
            </div>
            <div class="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                <span class="text-xs text-slate-500 font-medium">${by}</span>
                <a href="/blog/${slug}" class="text-xs font-black text-rose-600 hover:text-rose-800 transition">Read Article →</a>
            </div>
        </article>`;
}

function main() {
    const template = fs.readFileSync(path.join(DIR, '_template.html'), 'utf8');
    const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
    const cards = [];
    let changed = 0;
    files.forEach((f) => {
        const slug = f.replace(/\.json$/, '');
        const g = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
        const fill = {
            TITLE: esc(g.title),
            DESCRIPTION: esc(g.description),
            SLUG: slug,
            JSONLD: jsonLd(slug, g),
            BREADCRUMB: esc(g.breadcrumb),
            ARTICLE_HEADER: header(g),
            ARTICLE: `<article class="prose max-w-none text-left">\n${blocksHtml(g.blocks)}\n\n            </article>`,
            CTA: cta(g.cta)
        };
        let html = template.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => (k in fill ? fill[k] : m));
        const file = path.join(ROOT, 'blog', slug + '.html');
        // keep generated blocks owned by other scripts (related links, head optimization) intact
        if (fs.existsSync(file)) {
            const old = fs.readFileSync(file, 'utf8');
            const rel = old.match(/[ \t]*<!-- related:start -->[\s\S]*?<!-- related:end -->/);
            if (rel) html = html.replace(/<\/article>/, () => `${rel[0]}\n\n            </article>`);
            const css = old.match(/[ \t]*<link rel="stylesheet" href="\/assets\/css\/site\.css[^>]*>/);
            if (css) html = html.replace(/[ \t]*<link rel="stylesheet" href="\/assets\/css\/site\.css[^>]*>/, () => css[0]);
        }
        if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== html) {
            fs.writeFileSync(file, html, 'utf8');
            changed++;
        }
        cards.push({ published: g.published, html: card(slug, g) });
    });

    const indexFile = path.join(ROOT, 'blog', 'index.html');
    let index = fs.readFileSync(indexFile, 'utf8');
    const block = `<!-- guides:start -->\n${cards.sort((a, b) => b.published.localeCompare(a.published)).map((c) => c.html).join('\n\n')}\n        <!-- guides:end -->`;
    if (/<!-- guides:start -->/.test(index)) index = index.replace(/<!-- guides:start -->[\s\S]*?<!-- guides:end -->/, () => block);
    else index = index.replace(/(<div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">\n)/, (m) => `${m}        ${block}\n\n`);
    if (index !== fs.readFileSync(indexFile, 'utf8')) {
        fs.writeFileSync(indexFile, index, 'utf8');
        changed++;
    }
    console.log(`${changed} file(s) updated from ${files.length} guide file(s).`);
}

if (require.main === module) main();
