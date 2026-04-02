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

htmlFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let modified = false;

    const relativeTo = (target) => {
        return path.relative(path.dirname(file), path.join(projectRoot, target)).replace(/\\/g, '/');
    };

    content = content.replace(/href="([^"]+)"/g, (match, href) => {
        let targetHref = null;

        if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:')) {
            return match;
        }

        // Handle specific known absolute patterns
        if (href === '/index.html' || href === '/public/index.html' || href === 'index.html' && !file.endsWith('public\\index.html')) {
            targetHref = relativeTo('public/index.html');
        } else if (href.startsWith('/use-cases/')) {
            targetHref = relativeTo('src/pages' + href);
        } else if (href.startsWith('/info/')) {
            targetHref = relativeTo('src/pages' + href);
        }

        if (targetHref && targetHref !== href) {
            modified = true;
            return `href="${targetHref}"`;
        }
        return match;
    });

    if (modified) {
        fs.writeFileSync(file, content, 'utf8');
        console.log(`Updated absolute paths in ${file.replace(projectRoot, '')}`);
    }
});

console.log('Finished updating HTML files second pass.');
