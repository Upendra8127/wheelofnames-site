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

            // 1. REVERSE TAILWIND CONFIG TO PRE-EXECUTION MEMORY (BEFORE CDN)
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
        };
    </script>
`;
            if (content.includes(cdnLink)) {
                // Ensure there is only one CDN block
                content = content.split(cdnLink).join('');
                // Place BEFORE
                content = content.replace(/<\/head>/i, `${properConfig}\n    ${cdnLink}\n</head>`);
            }

            // 2. SIMPLIFY AND STABILIZE UI LISTENERS
            const badListenersRegex = /<!-- Header UI Listeners -->[\s\S]*?<\/script>/gi;
            content = content.replace(badListenersRegex, '');

            const stableListeners = `
    <!-- Header UI Listeners -->
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            const menuToggle = document.getElementById('menu-toggle');
            const mobileMenu = document.getElementById('mobile-menu');
            if (menuToggle && mobileMenu) {
                // Direct bind, no node detachments
                menuToggle.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    mobileMenu.classList.toggle('hidden');
                    mobileMenu.classList.toggle('flex');
                });
            }

            const toggles = [document.getElementById('theme-toggle'), document.getElementById('theme-toggle-mobile')];
            toggles.forEach(toggle => {
                if(toggle) {
                    toggle.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        // Toggle class on root
                        document.documentElement.classList.toggle('dark');
                        const isDark = document.documentElement.classList.contains('dark');
                        // Save memory
                        localStorage.setItem('theme', isDark ? 'dark' : 'light');
                        // Sync Icons
                        document.querySelectorAll('#theme-icon, #theme-icon-mobile').forEach(i => i.textContent = isDark ? '☀️' : '🌙');
                    });
                }
            });

            // Initial memory alignment check
            const isDarkModeActived = document.documentElement.classList.contains('dark');
            document.querySelectorAll('#theme-icon, #theme-icon-mobile').forEach(i => {
                if(i) i.textContent = isDarkModeActived ? '☀️' : '🌙';
            });
        });
    </script>
`;
            if(content.includes('</body>')) {
                content = content.replace(/<\/body>/i, `${stableListeners}\n</body>`);
            } else {
                content += stableListeners;
            }

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Executed absolute functional stabilization on ${item}`);
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Final synchronization pass absolute success.');
