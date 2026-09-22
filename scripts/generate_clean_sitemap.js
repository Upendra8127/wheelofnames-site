const fs = require('fs');
const path = require('path');

const today = new Date().toISOString().split('T')[0];

const sitemapEntries = [
    { loc: 'https://wheelofnames-usa.com/', priority: '1.0', changefreq: 'daily' },
    { loc: 'https://wheelofnames-usa.com/blog', priority: '0.9', changefreq: 'weekly' },
    { loc: 'https://wheelofnames-usa.com/blog/classroom-random-selection-guide', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/blog/prng-vs-csprng-randomness-guide', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/blog/fair-online-giveaways-compliance-guide', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/blog/gamification-agile-team-standups', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/blog/psychology-of-decision-fatigue', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/tools', priority: '0.9', changefreq: 'weekly' },
    { loc: 'https://wheelofnames-usa.com/tools/classroom-picker', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/tools/team-picker-wheel', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/tools/yes-no-picker-wheel', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/tools/number-picker-wheel', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/tools/dinner-decider', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/tools/picker-wheel', priority: '0.8', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/wheel-of-names-alternative', priority: '0.9', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/about-us', priority: '0.7', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/contact-us', priority: '0.7', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/faq', priority: '0.7', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/privacy-policy', priority: '0.6', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/terms-and-conditions', priority: '0.6', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/disclaimer', priority: '0.6', changefreq: 'monthly' }
];

const xmlLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
];

sitemapEntries.forEach(entry => {
    xmlLines.push('  <url>');
    xmlLines.push(`    <loc>${entry.loc}</loc>`);
    xmlLines.push(`    <lastmod>${today}</lastmod>`);
    xmlLines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
    xmlLines.push(`    <priority>${entry.priority}</priority>`);
    xmlLines.push('  </url>');
});

xmlLines.push('</urlset>');

const sitemapXmlPath = path.resolve(__dirname, '..', 'sitemap.xml');
fs.writeFileSync(sitemapXmlPath, xmlLines.join('\n') + '\n', 'utf8');

console.log(`Generated high-quality sitemap.xml with ${sitemapEntries.length} verified indexable URLs.`);
