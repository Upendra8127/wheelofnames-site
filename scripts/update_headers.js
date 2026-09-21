const fs = require('fs');
const path = require('path');

const dir = process.cwd();
const filesToUpdate = ['blog.html', 'faq.html', 'contact.html', 'privacy.html', 'terms.html', 'disclaimer.html'];

const indexContent = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');

const extractTag = (html, openTag, closeTag) => {
    const start = html.indexOf(openTag);
    if(start === -1) return '';
    const end = html.indexOf(closeTag, start) + closeTag.length;
    return html.substring(start, end);
};

const header = extractTag(indexContent, '<header', '</header>');

for (const file of filesToUpdate) {
    if (!fs.existsSync(path.join(dir, file))) continue;
    let content = fs.readFileSync(path.join(dir, file), 'utf8');
    
    // Replace Header
    const fHStart = content.indexOf('<header');
    const fHEnd = content.indexOf('</header>');
    if (fHStart !== -1 && fHEnd !== -1) {
        content = content.substring(0, fHStart) + header + content.substring(fHEnd + 9);
        fs.writeFileSync(path.join(dir, file), content);
        console.log('Processed ' + file);
    }
}
