const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

const darkProseCSS = `
        /* Dark Mode overrides for prose typography */
        html.dark .prose p { color: #d1d5db; }
        html.dark .prose ul { color: #d1d5db; }
        html.dark .prose ol { color: #d1d5db; }
        html.dark .prose h2 { color: #f9fafb; }
        html.dark .prose h3 { color: #f3f4f6; }
        html.dark .prose strong { color: #f9fafb; }
`;

function fixDarkProse(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            fixDarkProse(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            // Only insert if it actually has .prose definitions
            if (content.includes('.prose p {') && !content.includes('html.dark .prose p {')) {
                // Find </style> and inject right before it
                content = content.replace(/<\/style>/, darkProseCSS + '</style>');
                modified = true;
            }

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Added dark mode prose CSS to ${fullPath.replace(projectRoot, '')}`);
            }
        }
    }
}

fixDarkProse(path.join(projectRoot, 'public'));
fixDarkProse(path.join(projectRoot, 'tools'));
fixDarkProse(path.join(projectRoot, 'src', 'pages'));

console.log('Finished fixing dark prose!');
