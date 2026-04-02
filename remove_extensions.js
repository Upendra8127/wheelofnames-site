const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const projectRoot = __dirname;

console.log("Regenerating all headers with new configuration...");
execSync('node apply_new_header.js', { stdio: 'inherit' });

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

            const newContent = content.replace(/<a\s+([^>]*?)href="([^"]+?\.html)"([^>]*)>/gi, (match, before, url, after) => {
                // Ignore external links
                if (url.startsWith('http') || url.startsWith('mailto:')) {
                    return match;
                }
                
                let newUrl = url.replace(/\.html$/, '');
                
                // Route /index.html and index.html safely
                if (newUrl.endsWith('/index')) {
                    newUrl = newUrl.slice(0, -5); // Keep the trailing slash
                } else if (newUrl === 'index') {
                    newUrl = './';
                }
                
                modified = true;
                return `<a ${before}href="${newUrl}"${after}>`;
            });

            if (modified) {
                fs.writeFileSync(fullPath, newContent, 'utf8');
                console.log(`Sanitized links in: ${item}`);
            }
        }
    }
}

console.log("\nScrubbing .html extension from all internal body links...");
	
function processSingleFile(fullPath) {
    if (!fs.existsSync(fullPath)) return;
    let content = fs.readFileSync(fullPath, 'utf8');
    let modified = false;

    const newContent = content.replace(/<a\s+([^>]*?)href="([^"]+?\.html)"([^>]*)>/gi, (match, before, url, after) => {
        if (url.startsWith('http') || url.startsWith('mailto:')) {
            return match;
        }
        let newUrl = url.replace(/\.html$/, '');
        if (newUrl.endsWith('/index')) {
            newUrl = newUrl.slice(0, -5); 
        } else if (newUrl === 'index') {
            newUrl = './';
        }
        modified = true;
        return `<a ${before}href="${newUrl}"${after}>`;
    });

    if (modified) {
        fs.writeFileSync(fullPath, newContent, 'utf8');
        console.log(`Sanitized links in: ${path.basename(fullPath)}`);
    }
}

processSingleFile(path.join(projectRoot, 'index.html'));
processSingleFile(path.join(projectRoot, 'index_test.html'));
processHtmlFiles(path.join(projectRoot, 'tools'));
processHtmlFiles(path.join(projectRoot, 'src', 'pages'));

console.log('Successfully completed full site URL sanitization!');
