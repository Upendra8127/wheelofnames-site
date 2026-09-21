const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const htmlDirs = [
    path.join(projectRoot, 'public'),
    path.join(projectRoot, 'tools'),
    path.join(projectRoot, 'src', 'pages', 'info')
];

const properConfig = `<script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: { brand: '#ff2040', brandDark: '#cc1933', brandBg: '#0B0628' }
                }
            }
        };
    </script>`;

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

            // 1. Remove ANY existing tailwind.config blocks
            content = content.replace(/<script[^>]*>\s*tailwind\.config[\s\S]*?<\/script>\s*/gi, '');

            // 2. Inject the properConfig STRICTLY BEFORE the CDN link
            const cdnLink = '<script src="https://cdn.tailwindcss.com"></script>';
            if (content.includes(cdnLink)) {
                content = content.replace(cdnLink, `${properConfig}\n    ${cdnLink}`);
            }

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Reordered Tailwind Config in ${item}`);
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Finished restructuring Tailwind Configs.');
