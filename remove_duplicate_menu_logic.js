const fs = require('fs');
const path = require('path');

function walk(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        if (file === 'node_modules' || file.startsWith('.')) continue;
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            walk(filePath, fileList);
        } else if (filePath.endsWith('.html')) {
            fileList.push(filePath);
        }
    }
    return fileList;
}

const allHtmlFiles = walk(__dirname);
let modifiedCount = 0;

const conflictingBlockRegex = /<script>\s*\/\/\s*Header UI Logic\s*document\.getElementById\('menu-toggle'\)\.addEventListener\('click',\s*\(\)\s*=>\s*{\s*const menu = document\.getElementById\('mobile-menu'\);\s*menu\.classList\.toggle\('hidden'\);\s*menu\.classList\.toggle\('flex'\);\s*}\);\s*<\/script>/gi;

for (const file of allHtmlFiles) {
    let content = fs.readFileSync(file, 'utf8');
    const originalContent = content;

    content = content.replace(conflictingBlockRegex, '');

    if (content !== originalContent) {
        fs.writeFileSync(file, content, 'utf8');
        modifiedCount++;
    }
}

console.log(`Successfully removed duplicate conflicting menu toggle logic from ${modifiedCount} files.`);
