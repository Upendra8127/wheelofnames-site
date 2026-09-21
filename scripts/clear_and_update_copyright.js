const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
let updatedCount = 0;

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        if (fs.statSync(dirPath).isDirectory()) {
            if (f !== 'node_modules' && f !== '.git') {
                walkDir(dirPath, callback);
            }
        } else if (dirPath.endsWith('.html')) {
            callback(dirPath);
        }
    });
}

// 1. Clear blog.html
const blogPath = path.join(rootDir, 'src', 'pages', 'info', 'blog.html');
if (fs.existsSync(blogPath)) {
    let content = fs.readFileSync(blogPath, 'utf8');
    // We want to replace everything between <main... and </main> with an empty main block
    const mainRegex = /<main([^>]*)>[\s\S]*?<\/main>/;
    content = content.replace(mainRegex, '<main$1>\n        <div class="text-center py-20">\n            <h1 class="text-3xl text-gray-400">Blog Content Coming Soon!</h1>\n        </div>\n    </main>');
    fs.writeFileSync(blogPath, content, 'utf8');
    console.log("Cleared blog.html content.");
}

// 2. Update 2024 to 2026 globally in HTML files
walkDir(rootDir, (filePath) => {
    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes('2024 wheelofnames-usa.com')) {
        let newContent = content.replace(/2024 wheelofnames-usa.com/g, '2026 wheelofnames-usa.com');
        fs.writeFileSync(filePath, newContent, 'utf8');
        updatedCount++;
    }
});

console.log("Replaced 2024 with 2026 in " + updatedCount + " files.");
