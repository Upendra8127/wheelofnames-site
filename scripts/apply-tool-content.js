#!/usr/bin/env node
/**
 * Applies hand-written, page-specific content to tool pages.
 *
 *   node scripts/apply-tool-content.js          -> write changes
 *   node scripts/apply-tool-content.js --dry    -> show what would change
 *
 * Sources
 *   content/tools/<slug>.json   article blocks + FAQ (+ optional h1/title/description)
 *   content/meta.json           { "tools/x.html": { "title": "...", "description": "..." } }
 *
 * A content file looks like:
 *   {
 *     "h1": "optional new H1",
 *     "title": "optional <title>",
 *     "description": "optional meta description",
 *     "blocks": [ {"p": "..."}, {"h2": "..."}, {"h3": "..."}, {"ul": ["..."]}, {"ol": ["..."]} ],
 *     "faq": [ {"q": "...", "a": "..."} ]
 *   }
 * Inline markup inside text: **bold** and [label](/internal/path).
 * The script is idempotent: running it twice gives the same files.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TOOLS_CONTENT = path.join(ROOT, 'content', 'tools');
const META_FILE = path.join(ROOT, 'content', 'meta.json');
const DRY = process.argv.includes('--dry');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const inline = (s) =>
    esc(s)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2" class="text-indigo-600 hover:underline font-medium">$1</a>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-indigo-600 hover:underline font-medium">$1</a>');

const plain = (s) =>
    String(s)
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)\s]+)\)/g, '$1');

function blocksHtml(blocks, references) {
    const body = blocks
        .map((b) => {
            if (b.h2) return `    <h2>${inline(b.h2)}</h2>`;
            if (b.h3) return `    <h3>${inline(b.h3)}</h3>`;
            if (b.p) return `    <p>${inline(b.p)}</p>`;
            if (b.quote) return `    <blockquote>${inline(b.quote)}</blockquote>`;
            if (b.ul || b.ol) {
                const tag = b.ul ? 'ul' : 'ol';
                const items = (b.ul || b.ol).map((i) => `        <li>${inline(i)}</li>`).join('\n');
                return `    <${tag}>\n${items}\n    </${tag}>`;
            }
            throw new Error('Unknown block: ' + JSON.stringify(b).slice(0, 80));
        })
        .join('\n');
    if (Array.isArray(references) && references.length > 0) {
        const refItems = references
            .map((r) => `        <li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="text-indigo-600 hover:underline font-medium">${esc(r.label)}</a>${r.note ? ' — ' + esc(r.note) : ''}</li>`)
            .join('\n');
        return `${body}\n    <h2>References &amp; Further Reading</h2>\n    <ul>\n${refItems}\n    </ul>`;
    }
    return body;
}

function setMeta(html, attr, key, value) {
    const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
    return re.test(html) ? html.replace(re, (m, a, b) => a + esc(value) + b) : html;
}

function transform(html, c, page) {
    let out = html;

    if (c.h1) out = out.replace(/(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/, (m, a, b) => a + esc(c.h1) + b);

    if (c.title) {
        out = out.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(c.title)}</title>`);
        out = setMeta(out, 'property', 'og:title', c.title);
        out = setMeta(out, 'name', 'twitter:title', c.title);
    }
    if (c.description) {
        out = setMeta(out, 'name', 'description', c.description);
        out = setMeta(out, 'property', 'og:description', c.description);
        out = setMeta(out, 'name', 'twitter:description', c.description);
    }

    if (c.blocks) {
        if ((out.match(/class="prose max-w-none"/g) || []).length !== 1) throw new Error(`${page}: expected exactly one prose block`);
        const re = /(<div class="prose max-w-none">)[\s\S]*?(<\/div>\s*(?:<!-- Contextual Educational Research Banner|<!-- Step-by-Step Visual Instruction Cards))/;
        if (!re.test(out)) throw new Error(`${page}: article block not found`);
        out = out.replace(re, (m, a, b) => `${a}\n${blocksHtml(c.blocks, c.references)}\n${b}`);
    }

    if (c.faq) {
        const chevron = (out.match(/<svg class="faq-chevron[\s\S]*?<\/svg>/) || [])[0];
        if (!chevron) throw new Error(`${page}: FAQ chevron icon not found`);
        const re = /(<!-- Tailored FAQ Section -->[\s\S]*?<div class="space-y-4">)[\s\S]*?(\s*<\/div>\s*<\/div>\s*(?:<!-- related:start -->[\s\S]*?<!-- related:end -->\s*)?(?:<!-- author:start -->[\s\S]*?<!-- author:end -->\s*)?<!-- Bottom Action CTA)/;
        if (!re.test(out)) throw new Error(`${page}: FAQ block not found`);
        const items = c.faq
            .map(
                (f) => `
                    <div class="faq-item bg-slate-50  rounded-xl p-5 border border-slate-200 ">
                        <button class="faq-toggle-btn w-full text-left font-bold text-slate-900  flex justify-between items-center">
                            <span>${esc(f.q)}</span>
                            ${chevron}
                        </button>
                        <div class="faq-answer mt-3 text-sm text-slate-600  leading-relaxed hidden">
                            ${inline(f.a)}
                        </div>
                    </div>`
            )
            .join('');
        out = out.replace(re, (m, a, b) => a + items + b.replace(/^\s*/, '\n                '));

        out = out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, a, json, b) => {
            if (!json.includes('"FAQPage"')) return m;
            const data = JSON.parse(json);
            const node = (data['@graph'] || []).find((n) => n['@type'] === 'FAQPage');
            if (!node) return m;
            node.mainEntity = c.faq.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: plain(f.a) }
            }));
            const body = JSON.stringify(data, null, 2)
                .split('\n')
                .map((l) => '    ' + l)
                .join('\n');
            return `${a}\n${body}\n    ${b}`;
        });
    }
    if (page.startsWith('tools/') && page !== 'tools/index.html') {
        const authorCard = [
            '<!-- author:start -->',
            '            <div class="mt-8 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 not-prose">',
            '                <img src="/assets/images/author-upendra-yadav.webp" alt="Upendra Yadav" width="36" height="36" class="w-9 h-9 shrink-0 rounded-full border border-slate-200 object-cover" loading="lazy" decoding="async">',
            '                <p>Built &amp; maintained by <a href="/about-us" class="font-bold text-slate-900 hover:text-indigo-600 hover:underline">Upendra Yadav</a> &middot; <a href="/randomness-audit" class="text-emerald-700 hover:underline">CSPRNG Audit</a></p>',
            '            </div>',
            '            <!-- author:end -->'
        ].join('\n');
        if (/<!-- author:start -->[\s\S]*?<!-- author:end -->/.test(out)) {
            out = out.replace(/<!-- author:start -->[\s\S]*?<!-- author:end -->/, authorCard);
        } else if (out.includes('<!-- Bottom Action CTA -->')) {
            out = out.replace('<!-- Bottom Action CTA -->', `${authorCard}\n\n            <!-- Bottom Action CTA -->`);
        }
    }
    return out;
}

function loadJobs() {
    const jobs = new Map();
    if (fs.existsSync(TOOLS_CONTENT)) {
        fs.readdirSync(TOOLS_CONTENT)
            .filter((f) => f.endsWith('.json'))
            .sort()
            .forEach((f) => {
                const slug = f.replace(/\.json$/, '');
                jobs.set(`tools/${slug}.html`, JSON.parse(fs.readFileSync(path.join(TOOLS_CONTENT, f), 'utf8')));
            });
    }
    if (fs.existsSync(META_FILE)) {
        const meta = JSON.parse(fs.readFileSync(META_FILE, 'utf8'));
        Object.entries(meta).forEach(([page, m]) => jobs.set(page, { ...m, ...(jobs.get(page) || {}) }));
    }
    return jobs;
}

function main() {
    const jobs = loadJobs();
    let changed = 0;
    jobs.forEach((c, page) => {
        const file = path.join(ROOT, page);
        if (!fs.existsSync(file)) {
            console.warn(`skip ${page}: file not found`);
            return;
        }
        const before = fs.readFileSync(file, 'utf8');
        const after = transform(before, c, page);
        if (after !== before) {
            changed++;
            if (!DRY) fs.writeFileSync(file, after, 'utf8');
            console.log(`${DRY ? 'would update' : 'updated'}  ${page}`);
        }
    });
    console.log(`\n${changed} page(s) ${DRY ? 'would change' : 'changed'} out of ${jobs.size} content file(s).`);
}

if (require.main === module) main();
module.exports = { transform };
