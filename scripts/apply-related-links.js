#!/usr/bin/env node
/**
 * Builds the "More wheels you might like" blocks (tool pages) and
 * "Try the wheels mentioned in this guide" lists (blog posts) from
 * content/related.json, so every page gets contextual internal links
 * with descriptive anchor text. Idempotent.
 *
 *   node scripts/apply-related-links.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MAP = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'related.json'), 'utf8'));
const START = '<!-- related:start -->';
const END = '<!-- related:end -->';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

function info(target) {
    // target: "tool-slug" or "/path"
    const href = target.startsWith('/') ? target : '/tools/' + target;
    const rel = target.startsWith('/') ? target.slice(1) + '.html' : `tools/${target}.html`;
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const title = decode((html.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1]).trim();
    const desc = decode((html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [, ''])[1]).trim();
    const name = title.split(' – ')[0];
    const first = desc.split(/(?<=[.!?])\s+/)[0];
    return { href, name, blurb: first.length > 130 ? first.slice(0, 127).replace(/\s+\S*$/, '') + '...' : first };
}

function blogTitle(slug) {
    const html = fs.readFileSync(path.join(ROOT, 'blog', slug + '.html'), 'utf8');
    return decode((html.match(/<title>([\s\S]*?)<\/title>/i) || [, slug])[1]).trim();
}

function toolBlock(entry) {
    const cards = entry.related.map((t) => {
        const i = info(t);
        return `                    <a href="${i.href}" class="block rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-300 hover:shadow-sm transition">
                        <span class="block font-bold text-slate-900">${esc(i.name)}</span>
                        <span class="block text-sm text-slate-600 mt-1">${esc(i.blurb)}</span>
                    </a>`;
    });
    const guides = (entry.guides || []).map((g) => `<a href="/blog/${g}" class="text-indigo-600 hover:underline">${esc(blogTitle(g))}</a>`);
    const further = guides.length ? `\n                <p class="mt-4 text-sm text-slate-600">Further reading: ${guides.join(' &middot; ')}</p>` : '';
    return `${START}
            <div class="mt-10">
                <h3 class="text-xl sm:text-2xl font-bold text-slate-900 mb-4">More wheels you might like</h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
${cards.join('\n')}
                </div>${further}
            </div>
            ${END}`;
}

function blogBlock(targets) {
    const items = targets.map((t) => {
        const i = info(t);
        return `            <li><a href="${i.href}">${esc(i.name)}</a>: ${esc(i.blurb)}</li>`;
    });
    return `${START}
        <h2>Try the Tools Mentioned in This Guide</h2>
        <ul>
${items.join('\n')}
        </ul>
        ${END}`;
}

function place(html, block, anchorRe) {
    const existing = new RegExp(`${START}[\\s\\S]*?${END}`);
    if (existing.test(html)) return html.replace(existing, () => block);
    const m = html.match(anchorRe);
    if (!m) throw new Error('anchor not found');
    return html.replace(anchorRe, (a) => `${block}\n\n            ${a}`);
}

let changed = 0;
const write = (rel, next) => {
    const file = path.join(ROOT, rel);
    const before = fs.readFileSync(file, 'utf8');
    if (next !== before) {
        fs.writeFileSync(file, next, 'utf8');
        changed++;
    }
};

Object.entries(MAP.tools).forEach(([slug, entry]) => {
    const rel = `tools/${slug}.html`;
    write(rel, place(fs.readFileSync(path.join(ROOT, rel), 'utf8'), toolBlock(entry), /<!-- Bottom Action CTA/));
});
Object.entries(MAP.blog).forEach(([slug, targets]) => {
    const rel = `blog/${slug}.html`;
    write(rel, place(fs.readFileSync(path.join(ROOT, rel), 'utf8'), blogBlock(targets), /<\/article>/));
});
console.log(`${changed} page(s) updated with related links.`);
