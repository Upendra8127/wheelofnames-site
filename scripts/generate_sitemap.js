const fs = require('fs');
const path = require('path');

const baseUrl = 'https://wheelofnames-usa.com';
const rootDir = __dirname;
let urls = [];

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file !== 'node_modules' && file !== '.git' && file !== 'assets' && file !== 'src') {
                walkDir(fullPath);
            }
        } else {
            if (fullPath.endsWith('.html')) {
                // Get relative path
                let relativePath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
                
                // Remove .html
                relativePath = relativePath.slice(0, -5);
                
                // Handle index.html
                if (relativePath === 'index') {
                    urls.push(`${baseUrl}/`);
                } else {
                    urls.push(`${baseUrl}/${relativePath}`);
                }
            }
        }
    }
}

walkDir(rootDir);

const today = new Date().toISOString().split('T')[0];

let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
sitemapXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

urls.forEach(url => {
    sitemapXml += `  <url>\n`;
    sitemapXml += `    <loc>${url}</loc>\n`;
    sitemapXml += `    <lastmod>${today}</lastmod>\n`;
    let priority = url === `${baseUrl}/` ? '1.0' : url.includes('/tools/') ? '0.8' : '0.6';
    sitemapXml += `    <priority>${priority}</priority>\n`;
    sitemapXml += `  </url>\n`;
});

sitemapXml += `</urlset>`;

fs.writeFileSync(path.join(rootDir, 'sitemap.xml'), sitemapXml);
console.log(`Generated sitemap.xml with ${urls.length} pages.`);
