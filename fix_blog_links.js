const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

function fixLinks(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            fixLinks(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            const relativeTo = (targetAbsPath) => {
                let rel = path.relative(path.dirname(fullPath), targetAbsPath).replace(/\\/g, '/');
                if (!rel.startsWith('.') && !rel.startsWith('/')) rel = './' + rel;
                if (rel === '') rel = './' + path.basename(targetAbsPath);
                return rel;
            };

            content = content.replace(/href="[^"]*?use-cases\/([^"]+?)(?:\.html|)?"/g, (match, p1) => {
                modified = true;
                const toolPath = path.join(projectRoot, 'tools', p1 + '.html');
                return `href="${relativeTo(toolPath)}"`;
            });

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Fixed broken use-cases links in ${fullPath.replace(projectRoot, '')}`);
            }
        }
    }
}

fixLinks(path.join(projectRoot, 'public'));
fixLinks(path.join(projectRoot, 'tools'));
fixLinks(path.join(projectRoot, 'src', 'pages'));

console.log('Finished fixing use-cases links!');
