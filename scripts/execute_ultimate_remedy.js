const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const htmlDirs = [
    path.join(projectRoot, 'public'),
    path.join(projectRoot, 'tools'),
    path.join(projectRoot, 'src', 'pages', 'info')
];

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

            // 1. DELETE THE DUPLICATE SCRIPT LISTENER FOR MENU-TOGGLE THAT KILLS IT EVERY TIME!
            const duplicateListenerRegex = /document\.getElementById\('menu-toggle'\)\.addEventListener\('click'[\s\S]*?\}\);/i;
            if (duplicateListenerRegex.test(content)) {
                content = content.replace(duplicateListenerRegex, '');
            }

            // 2. TAILWIND ABSOLUTE STRICT PLACEMENT AFTER THE CDN LINK!
            // First destroy all tailwind configs
            content = content.replace(/<script(?:(?!\n)<\/[^>]+)*>\s*tailwind\.config\s*=\s*\{[\s\S]*?\}[\s]*;?\s*<\/script>/gi, '');
            content = content.replace(/<script>\s*tailwind\.config[\s\S]*?<\/script>/gi, '');
            
            const cdnLink = '<script src="https://cdn.tailwindcss.com"></script>';
            const properConfig = `
    <script>
      tailwind.config = {
        darkMode: 'class',
        theme: {
          extend: {
            colors: { brand: '#ff2040', brandDark: '#cc1933', brandBg: '#0B0628' }
          }
        }
      }
    </script>
`;
            if (content.includes(cdnLink)) {
                // Eliminate the CDN link completely to reset it
                content = content.split(cdnLink).join('');
                // Drop it perfectly right before the end of </head>, with CDN first and CONFIG AFTER!
                content = content.replace(/<\/head>/i, `    ${cdnLink}\n${properConfig}\n</head>`);
            }
            
            // 3. One more extremely important thing: let's add class="dark" directly to html if we know the user prefers dark!
            // Wait, we have the script initializing it dynamically at the top of the body. That is fine.

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Successfully purged duplicate menu listener & enforced Tailwind config sequence on ${item}`);
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Final sweep execution perfectly complete.');
