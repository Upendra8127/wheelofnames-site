const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const htmlDirs = [
    path.join(projectRoot, 'public'),
    path.join(projectRoot, 'tools'),
    path.join(projectRoot, 'src', 'pages', 'info')
];

function processHtmlFiles(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            processHtmlFiles(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;
            let originalContent = content;

            const replacements = [
                { rx: /bg-white(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'bg-white dark:bg-gray-800' },
                { rx: /bg-gray-50(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'bg-gray-50 dark:bg-gray-900' },
                { rx: /text-gray-900(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'text-gray-900 dark:text-gray-100' },
                { rx: /text-gray-800(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'text-gray-800 dark:text-gray-200' },
                { rx: /text-gray-700(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'text-gray-700 dark:text-gray-300' },
                { rx: /text-gray-600(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'text-gray-600 dark:text-gray-400' },
                { rx: /text-gray-500(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'text-gray-500 dark:text-gray-500' },
                { rx: /border-gray-100(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'border-gray-100 dark:border-gray-700' },
                { rx: /border-gray-200(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'border-gray-200 dark:border-gray-600' },
                { rx: /border-gray-300(?!\s+dark:)(?!(\/|\]|[\w-]))/g, rep: 'border-gray-300 dark:border-gray-600' }
            ];

            for (const { rx, rep } of replacements) {
                content = content.replace(rx, rep);
            }

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Applied exhaustive dark mode to ${item}`);
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Done scanning all pages.');
