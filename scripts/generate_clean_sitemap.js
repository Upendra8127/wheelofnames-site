const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const toolsDir = path.join(rootDir, 'tools');
const blogDir = path.join(rootDir, 'blog');

const today = new Date().toISOString().split('T')[0];

const sitemapEntries = [
    { loc: 'https://wheelofnames-usa.com/', priority: '1.0', changefreq: 'daily' },
    { loc: 'https://wheelofnames-usa.com/es', priority: '0.9', changefreq: 'daily' },
    { loc: 'https://wheelofnames-usa.com/pt', priority: '0.9', changefreq: 'daily' },
    { loc: 'https://wheelofnames-usa.com/tools', priority: '0.9', changefreq: 'weekly' },
    { loc: 'https://wheelofnames-usa.com/blog', priority: '0.9', changefreq: 'weekly' },
    { loc: 'https://wheelofnames-usa.com/wheel-of-names-alternative', priority: '0.9', changefreq: 'monthly' },
    { loc: 'https://wheelofnames-usa.com/randomness-audit', priority: '0.9', changefreq: 'weekly' }
];

// Dynamically discover all tools in tools/*.html (excluding index.html)
if (fs.existsSync(toolsDir)) {
    const toolFiles = fs.readdirSync(toolsDir)
        .filter(f => f.endsWith('.html') && f !== 'index.html')
        .sort();
    
    toolFiles.forEach(file => {
        const slug = file.replace(/\.html$/, '');
        sitemapEntries.push({
            loc: `https://wheelofnames-usa.com/tools/${slug}`,
            priority: '0.8',
            changefreq: 'weekly'
        });
    });
}

// Dynamically discover all blog posts in blog/*.html (excluding index.html)
if (fs.existsSync(blogDir)) {
    const blogFiles = fs.readdirSync(blogDir)
        .filter(f => f.endsWith('.html') && f !== 'index.html')
        .sort();
    
    blogFiles.forEach(file => {
        const slug = file.replace(/\.html$/, '');
        sitemapEntries.push({
            loc: `https://wheelofnames-usa.com/blog/${slug}`,
            priority: '0.8',
            changefreq: 'monthly'
        });
    });
}

// Standard Informational & Compliance Pages
const infoPages = [
    'about-us',
    'contact-us',
    'faq',
    'privacy-policy',
    'terms-and-conditions',
    'disclaimer'
];

infoPages.forEach(slug => {
    sitemapEntries.push({
        loc: `https://wheelofnames-usa.com/${slug}`,
        priority: slug === 'faq' || slug === 'about-us' ? '0.7' : '0.6',
        changefreq: 'monthly'
    });
});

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

const sitemapXmlPath = path.join(rootDir, 'sitemap.xml');
fs.writeFileSync(sitemapXmlPath, xmlLines.join('\n') + '\n', 'utf8');

console.log(`Successfully generated dynamic sitemap.xml with ${sitemapEntries.length} verified indexable URLs.`);
