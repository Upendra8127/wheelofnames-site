#!/usr/bin/env node
/**
 * Builds blog guides from content/guides/<slug>.json using content/guides/_template.html,
 * and keeps the guide cards on blog/index.html up to date. Idempotent.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'content', 'guides');
const SITE = 'https://wheelofnames-usa.com';

const esc = (s) =>
    String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

const inline = (s) =>
    esc(s)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2" class="text-rose-600 font-bold hover:underline">$1</a>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-indigo-600 font-semibold hover:underline">$1</a>');

const plain = (s) =>
    String(s)
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)\s]+)\)/g, '$1');

const slugifyHeading = (txt) =>
    String(txt)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'section';

function extractToc(blocks) {
    const headings = [];
    const seen = new Set();
    blocks.forEach((b) => {
        if (!b.h2) return;
        let id = slugifyHeading(b.h2);
        let n = 2;
        while (seen.has(id)) {
            id = `${slugifyHeading(b.h2)}-${n++}`;
        }
        seen.add(id);
        b._id = id;
        headings.push({ id, text: b.h2 });
    });
    return headings;
}

function tocHtml(headings) {
    if (!headings.length) return '';
    const items = headings
        .map((h) => `            <li><a href="#${h.id}" class="text-slate-700 hover:text-rose-600 font-medium hover:underline transition">${esc(h.text)}</a></li>`)
        .join('\n');
    return `<nav id="toc" aria-label="Table of Contents" class="mb-8 p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-left">
        <p class="text-xs font-black uppercase tracking-widest text-rose-600 mb-3">Table of Contents</p>
        <ol class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm list-decimal pl-5">
${items}
        </ol>
    </nav>`;
}

function faqHtml(faq) {
    if (!Array.isArray(faq) || !faq.length) return '';
    const items = faq
        .map(
            (f) => `        <details class="bg-white rounded-2xl border border-slate-200/80 p-5 group">
            <summary class="font-bold text-slate-900 cursor-pointer list-none flex items-center justify-between gap-4">
                <span>${esc(f.q)}</span>
                <span class="text-rose-600 font-black text-lg">+</span>
            </summary>
            <p class="mt-3 text-sm text-slate-600 leading-relaxed mb-0">${inline(f.a)}</p>
        </details>`
        )
        .join('\n');
    return `\n        <section class="mt-10 pt-8 border-t border-slate-200 not-prose">
            <h2 class="text-2xl font-black text-slate-900 mb-5">Frequently Asked Questions</h2>
            <div class="space-y-3">
${items}
            </div>
        </section>`;
}

function referencesHtml(refs) {
    if (!Array.isArray(refs) || !refs.length) return '';
    const items = refs
        .map(
            (r) =>
                `            <li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="text-indigo-600 font-semibold hover:underline">${esc(r.label)}</a>${r.note ? ' — ' + esc(r.note) : ''}</li>`
        )
        .join('\n');
    return `\n        <h2 id="references">References &amp; Further Reading</h2>\n        <ul>\n${items}\n        </ul>`;
}

function blocksHtml(blocks, headings, g) {
    const body = blocks
        .map((b) => {
            if (b.h2) return `        <h2 id="${b._id || slugifyHeading(b.h2)}">${inline(b.h2)}</h2>`;
            if (b.h3) return `        <h3>${inline(b.h3)}</h3>`;
            if (b.p) return `        <p>\n            ${inline(b.p)}\n        </p>`;
            if (b.quote) return `        <blockquote>\n            ${inline(b.quote)}\n        </blockquote>`;
            if (b.pre) return `        <pre><code>${esc(b.pre)}</code></pre>`;
            if (b.table && Array.isArray(b.table.headers) && Array.isArray(b.table.rows)) {
                const ths = b.table.headers.map((h) => `<th class="p-3 border-b text-left">${inline(h)}</th>`).join('');
                const trs = b.table.rows
                    .map((row) => `<tr>${row.map((cell, ci) => `<td class="p-3 ${ci === 0 ? 'font-bold text-slate-900' : 'text-slate-600'}">${inline(cell)}</td>`).join('')}</tr>`)
                    .join('\n');
                return `        <div class="overflow-x-auto my-6 not-prose"><table class="min-w-full text-xs sm:text-sm text-left border border-slate-200 rounded-xl overflow-hidden bg-white"><thead class="bg-slate-100 text-slate-800 font-black uppercase text-[11px] tracking-wider"><tr>${ths}</tr></thead><tbody class="divide-y divide-slate-100">${trs}</tbody></table></div>`;
            }
            if (b.ul || b.ol) {
                const tag = b.ul ? 'ul' : 'ol';
                return `        <${tag}>\n${(b.ul || b.ol).map((i) => `            <li>${inline(i)}</li>`).join('\n')}\n        </${tag}>`;
            }
            throw new Error('Unknown block ' + JSON.stringify(b).slice(0, 60));
        })
        .join('\n\n');
    return body + referencesHtml(g.references) + faqHtml(g.faq);
}

const monthLabel = (iso) => new Date(iso + 'T00:00:00Z').toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function jsonLd(slug, g) {
    const url = `${SITE}/blog/${slug}`;
    const authorObj = {
        '@type': 'Person',
        '@id': `${SITE}/about-us#upendra-yadav`,
        name: (g.author && g.author.name) || 'Upendra Yadav',
        jobTitle: (g.author && g.author.jobTitle) || 'Founder & Full-Stack Developer',
        url: `${SITE}/about-us`,
        image: `${SITE}/assets/images/author-upendra-yadav.jpg`,
        sameAs: ['https://github.com/Upendra8127']
    };
    const graph = [
        {
            '@type': 'Article',
            '@id': `${url}#article`,
            headline: g.h1,
            description: g.description,
            image: `${SITE}/assets/images/blog/${slug}-og.jpg`,
            author: authorObj,
            publisher: {
                '@type': 'Organization',
                name: 'Wheel of Names',
                url: SITE,
                logo: { '@type': 'ImageObject', url: `${SITE}/assets/icons/icon-512.png` }
            },
            datePublished: g.published,
            dateModified: g.updated || g.published,
            mainEntityOfPage: url
        },
        authorObj,
        {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
                { '@type': 'ListItem', position: 2, name: 'Guides Hub', item: `${SITE}/blog` },
                { '@type': 'ListItem', position: 3, name: g.breadcrumb, item: url }
            ]
        }
    ];
    if (Array.isArray(g.faq) && g.faq.length > 0) {
        graph.push({
            '@type': 'FAQPage',
            '@id': `${url}#faq`,
            mainEntity: g.faq.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: plain(f.a) }
            }))
        });
    }
    return `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)}\n</script>`;
}

function header(g) {
    const authorName = (g.author && g.author.name) || 'Upendra Yadav';
    const authorRole = (g.author && g.author.jobTitle) || 'Founder & Developer';
    return `<header class="mb-8 text-left border-b border-slate-200 pb-8">
        <div class="flex flex-wrap items-center gap-3 mb-4">
            <span class="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black uppercase tracking-wider">${esc(g.tag)}</span>
            <span class="text-xs text-slate-500 font-semibold">${esc(g.read)}</span>
            <span class="text-xs text-slate-500">• Updated ${monthLabel(g.updated || g.published)}</span>
        </div>
        <h1 class="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight mb-4">
            ${esc(g.h1)}
        </h1>
        <p class="text-base sm:text-lg text-slate-600 leading-relaxed font-normal mb-5">
            ${esc(g.dek)}
        </p>
        <div class="flex items-center gap-3">
            <img src="/assets/images/author-upendra-yadav.webp" alt="${esc(authorName)}, ${esc(authorRole)}" width="44" height="44" class="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0" decoding="async">
            <div class="text-xs">
                <p class="font-bold text-slate-900">${esc(authorName)} <span class="text-slate-400 font-normal">• ${esc(authorRole)}</span></p>
                <p class="text-slate-500"><a href="/about-us" class="text-indigo-600 hover:underline font-semibold">About the author</a> · <a href="/randomness-audit" class="text-emerald-700 hover:underline font-semibold">Verified CSPRNG Methodology</a></p>
            </div>
        </div>
    </header>`;
}

function featuredImageHtml(slug, g) {
    return `<figure class="mb-8">
        <img src="/assets/images/blog/${slug}.webp" alt="${esc(g.h1)} editorial illustration" width="960" height="504" class="w-full h-auto rounded-2xl border border-slate-200 shadow-sm object-cover" decoding="async">
    </figure>`;
}

function authorBioBox(g) {
    const authorName = (g.author && g.author.name) || 'Upendra Yadav';
    return `<aside class="mt-10 p-6 sm:p-7 bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-5 text-left">
        <img src="/assets/images/author-upendra-yadav.webp" alt="${esc(authorName)}" width="72" height="72" loading="lazy" decoding="async" class="w-18 h-18 rounded-2xl object-cover border border-slate-200 shrink-0">
        <div class="space-y-1.5">
            <p class="text-xs font-black uppercase tracking-wider text-indigo-600">Written by</p>
            <h3 class="text-base font-black text-slate-900">${esc(authorName)} — Founder &amp; Software Developer</h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Upendra Yadav builds <a href="/" class="text-rose-600 font-semibold hover:underline">wheelofnames-usa.com</a>, an open-source, browser-first randomization utility powered by HTML5 Canvas, Web Audio synthesis, and the Web Crypto API. Explore our <a href="/randomness-audit" class="text-indigo-600 font-semibold hover:underline">10,000-spin fairness audit</a> or connect on <a href="https://github.com/Upendra8127" target="_blank" rel="noopener noreferrer" class="text-indigo-600 font-semibold hover:underline">GitHub</a>.
            </p>
        </div>
    </aside>`;
}

function cta(c) {
    return `<!-- Post Article CTA -->
    <div class="mt-10 p-8 bg-rose-50 border border-rose-200 rounded-3xl text-left flex flex-col sm:flex-row items-center justify-between gap-6">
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
    const by = g.author ? `By ${esc(g.author.name)}` : 'By Upendra Yadav';
    return `        <article class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between text-left">
            <div class="space-y-3">
                <a href="/blog/${slug}" class="block rounded-2xl overflow-hidden border border-slate-100 mb-3">
                    <img src="/assets/images/blog/${slug}.webp" alt="${esc(g.h1)}" width="960" height="504" loading="lazy" decoding="async" class="w-full h-44 object-cover">
                </a>
                <div class="flex items-center justify-between">
                    <span class="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black uppercase tracking-wider">${esc(g.tag)}</span>
                    <span class="text-xs text-slate-500 font-semibold">${esc(g.read)}</span>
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
                <div class="flex items-center gap-2">
                    <img src="/assets/images/author-upendra-yadav.webp" alt="Upendra Yadav" width="24" height="24" loading="lazy" decoding="async" class="w-6 h-6 rounded-full object-cover">
                    <span class="text-xs text-slate-500 font-medium">${by}</span>
                </div>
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
        const headings = extractToc(g.blocks);
        const fill = {
            TITLE: esc(g.title),
            DESCRIPTION: esc(g.description),
            SLUG: slug,
            H1: esc(g.h1),
            JSONLD: jsonLd(slug, g),
            BREADCRUMB: esc(g.breadcrumb),
            ARTICLE_HEADER: header(g),
            FEATURED_IMAGE: featuredImageHtml(slug, g),
            TOC: tocHtml(headings),
            ARTICLE: `<article class="prose max-w-none text-left">\n${blocksHtml(g.blocks, headings, g)}\n\n            </article>`,
            AUTHOR_BIO: authorBioBox(g),
            CTA: cta(g.cta)
        };
        let html = template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (m, k) => (k in fill ? fill[k] : m));
        const file = path.join(ROOT, 'blog', slug + '.html');
        if (fs.existsSync(file)) {
            const old = fs.readFileSync(file, 'utf8');
            const rel = old.match(/[ \t]*<!-- related:start -->[\s\S]*?<!-- related:end -->/);
            if (rel) html = html.replace(/<\/article>/, () => `${rel[0]}\n\n            </article>`);
        }
        if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== html) {
            fs.writeFileSync(file, html, 'utf8');
            changed++;
        }
        cards.push({ published: g.published, slug, html: card(slug, g) });
    });

    const indexFile = path.join(ROOT, 'blog', 'index.html');
    let index = fs.readFileSync(indexFile, 'utf8');
    const block = `<!-- guides:start -->\n${cards.sort((a, b) => b.published.localeCompare(a.published)).map((c) => c.html).join('\n\n')}\n        <!-- guides:end -->`;
    if (/<!-- guides:start -->/.test(index)) index = index.replace(/<!-- guides:start -->[\s\S]*?<!-- guides:end -->/, () => block);
    if (index !== fs.readFileSync(indexFile, 'utf8')) {
        fs.writeFileSync(indexFile, index, 'utf8');
        changed++;
    }
    console.log(`${changed} file(s) updated from ${files.length} guide file(s).`);
}

if (require.main === module) main();
module.exports = { main };
