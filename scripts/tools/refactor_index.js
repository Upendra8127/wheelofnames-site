const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf-8');

// Replace the large block using a safer regex that doesn't use .* greedily.
// It matches <script> then whitespace then const els = { then anything up to </body>
const regex = /<script>\s*const els = \{[\s\S]*?(?=<\/body>)/;

if (regex.test(content)) {
    content = content.replace(regex, '<script type="module" src="/src/js/app.js"></script>\n');
    fs.writeFileSync(indexPath, content, 'utf-8');
    console.log('Successfully refactored index.html');
} else {
    console.log('Could not find the script block.');
}
