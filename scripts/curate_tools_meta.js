const fs = require('fs');
const path = require('path');

const toolsDir = path.resolve(__dirname, '..', 'tools');
const keepIndexed = new Set([
    'classroom-picker.html',
    'team-picker-wheel.html',
    'yes-no-picker-wheel.html',
    'number-picker-wheel.html',
    'dinner-decider.html',
    'picker-wheel.html',
    'index.html'
]);

const files = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html'));

let noindexCount = 0;
let indexCount = 0;

files.forEach(file => {
    const fullPath = path.join(toolsDir, file);
    let content = fs.readFileSync(fullPath, 'utf8');
    const original = content;

    // Remove any existing robots meta
    content = content.replace(/<meta name="robots"[^>]*>\s*/gi, '');

    const shouldIndex = keepIndexed.has(file);
    const robotsTag = shouldIndex
        ? '<meta name="robots" content="index, follow">\n'
        : '<meta name="robots" content="noindex, follow">\n';

    // Insert after viewport
    content = content.replace(/(<meta name="viewport"[^>]*>)/i, `$1\n    ${robotsTag.trim()}`);

    if (shouldIndex) {
        indexCount++;
    } else {
        noindexCount++;
    }

    fs.writeFileSync(fullPath, content, 'utf8');
});

console.log(`Tools curation complete: ${indexCount} indexed, ${noindexCount} set to noindex, follow.`);
