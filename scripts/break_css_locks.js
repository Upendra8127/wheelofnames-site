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
            let originalContent = content;

            // Remove the hardcoded absolute lock styles
            const badCssRule1 = /#mobile-menu\s*\{\s*display:\s*none;\s*\}/g;
            const badCssRule2 = /#mobile-menu\.active\s*\{\s*display:\s*flex;\s*\}/g;
            
            content = content.replace(badCssRule1, '');
            content = content.replace(badCssRule2, '');

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Unlocked Mobile Menu CSS Specificity on ${item}`);
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Final deployment style locks broken.');
