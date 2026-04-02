const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const htmlDirs = [
    path.join(projectRoot, 'public'),
    path.join(projectRoot, 'tools'),
    path.join(projectRoot, 'src', 'pages', 'info')
];
const faviconPathRaw = path.join(projectRoot, 'favicon.svg');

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
            
            // Calculate relative path to favicon.svg
            let relFavicon = path.relative(path.dirname(fullPath), faviconPathRaw).replace(/\\/g, '/');
            
            // Ensure we don't duplicate
            const faviconTagStr = `<link rel="icon" type="image/svg+xml" href="${relFavicon}">`;
            
            // Try to replace existing icon linkage just in case
            content = content.replace(/<link rel="icon"[^>]*>/g, '');
            content = content.replace(/<link rel="shortcut icon"[^>]*>/g, '');
            
            // Inject into <head>
            if (content.includes('</head>')) {
                content = content.replace('</head>', `    ${faviconTagStr}\n</head>`);
            } else {
                 content = content.replace('<body', `<head>\n    ${faviconTagStr}\n</head>\n<body`);
            }
            
            fs.writeFileSync(fullPath, content, 'utf8');
            console.log(`Injected favicon into ${item} via ${relFavicon}`);
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Favicon injection complete.');
