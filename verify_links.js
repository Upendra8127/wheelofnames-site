const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const htmlFiles = [];

function findHtmlFiles(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            findHtmlFiles(fullPath);
        } else if (fullPath.endsWith('.html')) {
            htmlFiles.push(fullPath);
        }
    }
}

findHtmlFiles(path.join(projectRoot, 'public'));
findHtmlFiles(path.join(projectRoot, 'src', 'pages'));

let brokenLinks = 0;
let checkedLinks = 0;

htmlFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    
    // Find all href="..."
    const regex = /href="([^"]+)"/g;
    let match;
    while ((match = regex.exec(content)) !== null) {
        const href = match[1];
        // Ignore external links
        if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:')) {
            continue;
        }
        
        // Resolve internal link relative to current file
        const targetPath = path.resolve(path.dirname(file), href);
        checkedLinks++;
        
        if (!fs.existsSync(targetPath)) {
            console.error(`BROKEN LINK in ${file.replace(projectRoot, '')}: ${href}`);
            brokenLinks++;
        }
    }
});

console.log(`Verified ${checkedLinks} internal links across ${htmlFiles.length} files.`);
if (brokenLinks === 0) {
    console.log('SUCCESS: All internal links resolve to existing files!');
} else {
    console.error(`FAILED: Found ${brokenLinks} broken links.`);
}
