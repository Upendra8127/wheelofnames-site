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

// Regex to flexibly match the blog link tags:
// <a href="/src/pages/info/blog"...>Blog</a>
// <a href="./blog"...>Blog</a>
// We match <a ... href="something containing blog" ... >Blog</a>
const blogRegex = /<a[^>]*href=["'][^"'>]*blog(\.html)?["'][^>]*>\s*Blog\s*<\/a>\s*/gi;

let modifiedCount = 0;

for (const file of allHtmlFiles) {
    let content = fs.readFileSync(file, 'utf8');
    const originalContent = content;
    
    // Replace all matching blog link tags
    content = content.replace(blogRegex, '');
    
    if (content !== originalContent) {
        fs.writeFileSync(file, content, 'utf8');
        modifiedCount++;
    }
}

console.log(`Successfully removed blog links from ${modifiedCount} files.`);

// Delete the actual blog page if it exists
const blogPagePath = path.join(__dirname, 'src', 'pages', 'info', 'blog.html');
if (fs.existsSync(blogPagePath)) {
    fs.unlinkSync(blogPagePath);
    console.log('Disabled/deleted src/pages/info/blog.html entirely.');
}
