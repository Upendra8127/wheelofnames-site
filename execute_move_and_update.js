const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const infoDir = path.join(projectRoot, 'src', 'pages', 'info');
const filesToMove = ['faq.html', 'contact.html', 'privacy.html', 'terms.html', 'disclaimer.html'];

// 1. Move files
filesToMove.forEach(file => {
    const srcPath = path.join(infoDir, file);
    const destPath = path.join(projectRoot, file);
    if (fs.existsSync(srcPath)) {
        fs.renameSync(srcPath, destPath);
        console.log(`Moved ${file} to root`);
    } else if (fs.existsSync(destPath)) {
        console.log(`${file} already in root`);
    } else {
        console.log(`Could not find ${file} in ${infoDir}`);
    }
});

// 2. Replace references globally
function replaceInDir(dir) {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file !== 'node_modules' && file !== '.git') {
                replaceInDir(fullPath);
            }
        } else if (file.endsWith('.html') || file.endsWith('.js') || file.endsWith('.xml') || file.endsWith('.json')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let originalContent = content;
            
            const names = ['faq', 'contact', 'privacy', 'terms', 'disclaimer'];
            names.forEach(name => {
                content = content.replace(new RegExp(`(https?:\\/\\/[a-zA-Z0-9.-]+)?(?:\\/*(?:\\.\\.\\/)*)*(?:src\\/)?pages\\/info\\/${name}(?:\\.html)?`, 'g'), (match, domain) => {
                    return (domain || '') + `/${name}`;
                });
            });

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated references in ${fullPath.replace(projectRoot, '')}`);
            }
        }
    });
}

replaceInDir(projectRoot);
