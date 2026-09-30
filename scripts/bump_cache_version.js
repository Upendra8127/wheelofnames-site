const fs = require('fs');
const path = require('path');

const NEW_VERSION = '3.0.0';

function updateHtmlFiles(dir) {
    let count = 0;
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name !== 'node_modules' && entry.name !== '.git') {
                count += updateHtmlFiles(fullPath);
            }
        } else if (entry.isFile() && entry.name.endsWith('.html')) {
            let html = fs.readFileSync(fullPath, 'utf8');
            let changed = false;

            // Replace any /src/js/<file>.js(?v=...)? with /src/js/<file>.js?v=3.0.0
            const scriptRegex = /\/src\/js\/([a-zA-Z0-9_\-]+)\.js(\?v=[a-zA-Z0-9_\-\.]+)?/g;
            if (scriptRegex.test(html)) {
                html = html.replace(scriptRegex, `/src/js/$1.js?v=${NEW_VERSION}`);
                changed = true;
            }

            if (changed) {
                fs.writeFileSync(fullPath, html, 'utf8');
                count++;
            }
        }
    }
    return count;
}

const rootDir = path.resolve(__dirname, '..');
const updatedFiles = updateHtmlFiles(rootDir);
console.log(`Successfully bumped script cache versions to ?v=${NEW_VERSION} across ${updatedFiles} HTML files.`);
