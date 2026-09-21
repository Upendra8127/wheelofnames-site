const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

function processSingleFile(fullPath) {
    if (!fs.existsSync(fullPath)) return;
    let content = fs.readFileSync(fullPath, 'utf8');
    let modified = false;

    // We know exactly what the domains internally are: `tools`, `src/pages/info`, and `/` for home.
    // Replace all relative iterations with absolute root paths.
    const replacements = [
        { regex: /href="(\.\.\/|\.\.\/\.\.\/|\.\/)*tools\/([^"]+)"/gi, replace: 'href="/tools/$2"' },
        { regex: /href="(\.\.\/|\.\.\/\.\.\/|\.\/)*src\/pages\/info\/([^"]+)"/gi, replace: 'href="/src/pages/info/$2"' },
        { regex: /href="(\.\.\/)*public\/?"/gi, replace: 'href="/"' },
        { regex: /href="(\.\.\/)+"(\s*)(class|>)/gi, replace: 'href="/"$2$3' },
        { regex: /href="\.\/"(\s*)(class|>)/gi, replace: 'href="/"$2$3' },
        // Handle asset/image links as well
        { regex: /href="(\.\.\/|\.\.\/\.\.\/|\.\/)*favicon\.svg"/gi, replace: 'href="/favicon.svg"' },
        { regex: /href="(\.\.\/|\.\.\/\.\.\/|\.\/)*favicon\.ico"/gi, replace: 'href="/favicon.ico"' },
        { regex: /src="(\.\.\/|\.\.\/\.\.\/|\.\/)*assets\/([^"]+)"/gi, replace: 'src="/assets/$2"' }
    ];

    replacements.forEach(({ regex, replace }) => {
        if (regex.test(content)) {
            content = content.replace(regex, replace);
            modified = true;
        }
    });

    if (modified) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Made paths absolute in: ${path.basename(fullPath)}`);
    }
}

function walkDir(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            walkDir(fullPath);
        } else if (fullPath.endsWith('.html')) {
            processSingleFile(fullPath);
        }
    }
}

processSingleFile(path.join(projectRoot, 'index.html'));
processSingleFile(path.join(projectRoot, 'index_test.html'));
walkDir(path.join(projectRoot, 'tools'));
walkDir(path.join(projectRoot, 'src', 'pages'));
console.log('Successfully enforced Absolute Paths across all HTML pages!');
