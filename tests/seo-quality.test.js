'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const { run } = require('../scripts/seo-audit');

const node = (script, args = []) => execFileSync(process.execPath, [path.join('scripts', script), ...args], { cwd: ROOT, encoding: 'utf8' });

test('SEO audit finds no errors (titles, canonicals, schema, links, ads.txt, sitemap)', () => {
    const errors = run().issues.filter((i) => i.level === 'error');
    assert.deepStrictEqual(errors, [], '\n' + errors.map((e) => `[${e.page}] ${e.msg}`).join('\n'));
});

test('every indexable tool, blog and language page clears the content-quality gate', () => {
    const failing = run().pages.filter((p) => p.indexable && p.type !== 'other' && !p.passesGate);
    assert.deepStrictEqual(failing.map((p) => p.rel), []);
});

test('robots meta tags match the quality gate (run: npm run indexing)', () => {
    assert.match(node('apply-indexing.js'), /^0 page\(s\)/m);
});

test('sitemap.xml lists exactly the indexable pages (run: npm run sitemap)', () => {
    assert.match(node('generate_clean_sitemap.js', ['--check']), /up to date/);
});

test('content generator is idempotent (run: npm run content)', () => {
    assert.match(node('apply-tool-content.js', ['--dry']), /\b0 page\(s\) would change/);
});

test('every tool content file has an article and at least four FAQ items', () => {
    const dir = path.join(ROOT, 'content', 'tools');
    fs.readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .forEach((f) => {
            const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
            assert.ok(Array.isArray(c.blocks) && c.blocks.length >= 6, `${f}: article too short`);
            assert.ok(Array.isArray(c.faq) && c.faq.length >= 4, `${f}: needs at least 4 FAQ items`);
            c.faq.forEach((q) => assert.ok(q.q && q.a, `${f}: FAQ item missing question or answer`));
        });
});
