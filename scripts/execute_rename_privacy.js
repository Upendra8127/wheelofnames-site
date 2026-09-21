const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const oldPath = path.join(projectRoot, 'privacy.html');
const newPath = path.join(projectRoot, 'privacy-policy.html');

// 1. Rename file
if (fs.existsSync(oldPath)) {
    fs.renameSync(oldPath, newPath);
    console.log('Renamed privacy.html to privacy-policy.html');
} else if (fs.existsSync(newPath)) {
    console.log('privacy-policy.html already exists. Skipping rename.');
} else {
    console.log('Could not find privacy.html to rename.');
}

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

            // Replacing in HTML href attributes, JS strings
            content = content.replace(/(['"=])\/privacy(['"])/g, '$1/privacy-policy$2');
            content = content.replace(/(['"=])\/privacy\.html(['"])/g, '$1/privacy-policy.html$2');
            
            // Just in case there are complete URLs like href="https://wheelofnames.com/privacy-policy"
            content = content.replace(/https?:\/\/[^\/"'<]+\/privacy(?!-)/g, (match) => {
                return match + '-policy';
            });

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated references in ${fullPath.replace(projectRoot, '')}`);
            }
        }
    });
}

replaceInDir(projectRoot);
