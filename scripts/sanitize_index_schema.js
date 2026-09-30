const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// Remove aggregateRating and review blocks from index.html
const removePattern = /,\s*"aggregateRating":\s*\{\s*"@type":\s*"AggregateRating"[\s\S]*?"review":\s*\[[\s\S]*?\]\s*(?=,\s*"featureList")/g;

if (removePattern.test(html)) {
    html = html.replace(removePattern, '');
    fs.writeFileSync('index.html', html, 'utf8');
    console.log('Successfully sanitized aggregateRating and review schema from index.html');
} else {
    console.log('Pattern not matched in index.html, check manually');
}

// Validate JSON-LD
const jsonLdRegex = /<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi;
let m;
let count = 0;
while ((m = jsonLdRegex.exec(html)) !== null) {
    try {
        JSON.parse(m[1].trim());
        count++;
    } catch(e) {
        console.error('Invalid JSON-LD in index.html:', e.message);
    }
}
console.log(`Validated ${count} JSON-LD blocks in index.html.`);
