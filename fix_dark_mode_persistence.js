const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const htmlDirs = [
    path.join(projectRoot, 'public'),
    path.join(projectRoot, 'tools'),
    path.join(projectRoot, 'src', 'pages', 'info')
];

const initScript = `
    <!-- Dark Mode Initialization Script -->
    <script>
        if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    </script>
`;

const tailwindConfig = `
    <!-- Tailwind Configuration -->
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: { brand: '#ff2040', brandDark: '#cc1933', brandBg: '#0B0628' }
                }
            }
        };
    </script>
`;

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

            // 1. Inject Dark Mode Persistence Initializer right after <head>
            if (!content.includes('Dark Mode Initialization Script')) {
                 content = content.replace(/<head>/i, `<head>${initScript}`);
            }

            // 2. Ensure tailwind.config has darkMode: 'class'
            if (!content.includes("darkMode: 'class'") && !content.includes('darkMode:"class"')) {
                // Remove any legacy configs if they exist without darkMode
                if(content.includes('tailwind.config = {')) {
                    // Try to regex out the old block
                    content = content.replace(/<script>\s*tailwind\.config[\s\S]*?<\/script>/, tailwindConfig);
                } else {
                    // Inject before <style> or after tailwind script
                    if (content.includes('<style>')) {
                        content = content.replace('<style>', `${tailwindConfig}\n    <style>`);
                    } else {
                        content = content.replace('</head>', `${tailwindConfig}\n</head>`);
                    }
                }
            }

            // 3. Ensure the icon updates on DOM load
            const iconSyncScript = `
            // Sync theme icons
            const isDarkModeActived = document.documentElement.classList.contains('dark');
            document.querySelectorAll('#theme-icon, #theme-icon-mobile').forEach(i => {
                if(i) i.textContent = isDarkModeActived ? '☀️' : '🌙';
            });
            `;
            
            // Check if we already injected the icon sync
            if(!content.includes('// Sync theme icons')) {
                // Put it inside DOMContentLoaded
                const target = `document.addEventListener('DOMContentLoaded', () => {`;
                if(content.includes(target)) {
                    content = content.replace(target, `${target}\n${iconSyncScript}`);
                }
            }

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Successfully fixed Dark Mode Persistence in ${item}`);
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('All persistence scripts injected!');
