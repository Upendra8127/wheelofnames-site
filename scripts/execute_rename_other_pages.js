const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const renames = [
    {old: 'terms.html', new: 'terms-and-conditions.html', oldPath: 'terms', newPath: 'terms-and-conditions'},
    {old: 'about.html', new: 'about-us.html', oldPath: 'about', newPath: 'about-us'},
    {old: 'contact.html', new: 'contact-us.html', oldPath: 'contact', newPath: 'contact-us'}
];

// 1. Rename files
renames.forEach(r => {
    const oldFilePath = path.join(projectRoot, r.old);
    const newFilePath = path.join(projectRoot, r.new);
    if (fs.existsSync(oldFilePath)) {
        fs.renameSync(oldFilePath, newFilePath);
        console.log(`Renamed ${r.old} to ${r.new}`);
    } else if (fs.existsSync(newFilePath)) {
        console.log(`${r.new} already exists. Skipping rename.`);
    } else {
        console.log(`Could not find ${r.old} to rename.`);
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

            renames.forEach(r => {
                // Replacing in HTML href attributes, JS strings
                let regexUrl1 = new RegExp(`(['"=])\\/${r.oldPath}(['"])`, 'g');
                content = content.replace(regexUrl1, `$1/${r.newPath}$2`);

                let regexUrl2 = new RegExp(`(['"=])\\/${r.old}(['"])`, 'g');
                content = content.replace(regexUrl2, `$1/${r.new}$2`);
                
                // Matches <loc>https://wheelofnames.com/terms-and-conditions</loc>
                let regexFullUrl1 = new RegExp(`(https?:\\/\\/[^\\/"'<]+\\/)${r.oldPath}(?=[/"'<]|\\s|$)`, 'g');
                content = content.replace(regexFullUrl1, `$1${r.newPath}`);

                let regexFullUrl2 = new RegExp(`(https?:\\/\\/[^\\/"'<]+\\/)${r.old}(?=[/"'<]|\\s|$)`, 'g');
                content = content.replace(regexFullUrl2, `$1${r.new}`);
            });

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated references in ${fullPath.replace(projectRoot, '')}`);
            }
        }
    });
}

replaceInDir(projectRoot);
