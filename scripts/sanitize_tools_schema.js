const fs = require('fs');
const path = require('path');

const toolsDir = path.resolve(__dirname, '..', 'tools');
const toolFiles = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html') && f !== 'index.html');

let fixedBreadcrumbs = 0;
let sanitizedRatings = 0;

toolFiles.forEach(file => {
    const filePath = path.join(toolsDir, file);
    let html = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // 1. Fix Breadcrumbs Anchor: replace "https://wheelofnames-usa.com/#tools" with "https://wheelofnames-usa.com/tools"
    if (html.includes('https://wheelofnames-usa.com/#tools')) {
        html = html.split('https://wheelofnames-usa.com/#tools').join('https://wheelofnames-usa.com/tools');
        fixedBreadcrumbs++;
        changed = true;
    }

    // 2. Remove aggregateRating block cleanly from WebApplication schema in tools
    // Pattern: ,\s*"aggregateRating":\s*\{[\s\S]*?\}\s*(?=\})
    const aggRatingRegex = /,\s*"aggregateRating":\s*\{\s*"@type":\s*"AggregateRating"[\s\S]*?\}\s*(?=\n\s*\})/g;
    if (aggRatingRegex.test(html)) {
        html = html.replace(aggRatingRegex, '');
        sanitizedRatings++;
        changed = true;
    }

    if (changed) {
        fs.writeFileSync(filePath, html, 'utf8');
    }
});

console.log(`Updated ${fixedBreadcrumbs} tools files with canonical /tools breadcrumbs.`);
console.log(`Sanitized ${sanitizedRatings} tools files removing self-serving aggregateRating.`);

// Also test validity of JSON-LD scripts in all tool files
let validJsonCount = 0;
toolFiles.forEach(file => {
    const filePath = path.join(toolsDir, file);
    const html = fs.readFileSync(filePath, 'utf8');
    const jsonLdRegex = /<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = jsonLdRegex.exec(html)) !== null) {
        try {
            JSON.parse(m[1].trim());
            validJsonCount++;
        } catch(e) {
            console.error(`Invalid JSON-LD in ${file}:`, e.message);
        }
    }
});
console.log(`Validated ${validJsonCount} JSON-LD blocks across all tools.`);
