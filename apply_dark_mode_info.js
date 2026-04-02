const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const infoDir = path.join(projectRoot, 'src', 'pages', 'info');

if (fs.existsSync(infoDir)) {
    const files = fs.readdirSync(infoDir).filter(f => f.endsWith('.html'));
    
    for (const file of files) {
        const fullPath = path.join(infoDir, file);
        let content = fs.readFileSync(fullPath, 'utf8');
        
        // We will carefully replace styling attributes missing the dark: prefix.
        // Wait, not only info pages, let's just do it for info pages first because tools are handled by the dark prose injector.
        
        const replacements = [
            { rx: /bg-white(?!\s+dark:)/g, rep: 'bg-white dark:bg-gray-800' },
            { rx: /text-gray-900(?!\s+dark:)/g, rep: 'text-gray-900 dark:text-gray-100' },
            { rx: /text-gray-800(?!\s+dark:)/g, rep: 'text-gray-800 dark:text-gray-200' },
            { rx: /text-gray-600(?!\s+dark:)/g, rep: 'text-gray-600 dark:text-gray-300' },
            { rx: /text-gray-500(?!\s+dark:)/g, rep: 'text-gray-500 dark:text-gray-400' },
            { rx: /border-gray-100(?!\s+dark:)/g, rep: 'border-gray-100 dark:border-gray-700' },
            { rx: /border-gray-200(?!\s+dark:)/g, rep: 'border-gray-200 dark:border-gray-700' },
            { rx: /border-gray-300(?!\s+dark:)/g, rep: 'border-gray-300 dark:border-gray-600' }
        ];

        let modified = false;
        let originalContent = content;

        for (const { rx, rep } of replacements) {
            content = content.replace(rx, rep);
        }

        if (content !== originalContent) {
            fs.writeFileSync(fullPath, content, 'utf8');
            console.log(`Applied exhaustive dark mode to ${file}`);
        }
    }
}
