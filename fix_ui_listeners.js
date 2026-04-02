const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

const htmlDirs = [
    path.join(projectRoot, 'public'),
    path.join(projectRoot, 'tools'),
    path.join(projectRoot, 'src', 'pages', 'info')
];

// 1. Scrape the 35 tools from index.html Mega Menu first to populate the mobile menu!
const indexHtml = fs.readFileSync(path.join(projectRoot, 'public', 'index.html'), 'utf8');
const indexRegex = /<a href="\.\.\/tools\/([a-z0-9-]+)\.html"[^>]*><span class="text-lg">(.*?)<\/span> <span>(.*?)<\/span><\/a>/g;
let matches;
const tools = [];
while ((matches = indexRegex.exec(indexHtml)) !== null) {
    tools.push({ id: matches[1], emoji: matches[2], name: matches[3] });
}

// Ensure the main Wheel is there
if(!tools.some(t => t.id === 'index')) {
    tools.unshift({id: '../public/index', emoji: '🎡', name: 'Picker Wheel (Home)'});
}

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

            // Determine routing depth
            let isPublic = fullPath.includes('public\\') || fullPath.includes('public/');
            let isTool = fullPath.includes('tools\\') || fullPath.includes('tools/');
            let isInfo = fullPath.includes('info\\') || fullPath.includes('info/');
            
            let dots = isInfo ? '../../../' : '../';
            if (isPublic) dots = '../';

            // Generate mobile tools list
            const mobileToolsList = tools.map(t => {
                let href = t.id === '../public/index' ? `${dots}public/index.html` : `${dots}tools/${t.id}.html`;
                // Because index.html calls tools from `../tools`
                if(isPublic && t.id !== '../public/index') href = `../tools/${t.id}.html`;
                return `<a href="${href}" class="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md transition" style="text-decoration: none;">${t.emoji} ${t.name}</a>`;
            }).join('\n');

            // 1. Replace the entire mobile-menu block
            const mobileMenuRegex = /<div id="mobile-menu"[\s\S]*?<\/div>\s*<\/header>/i;
            const newMobileMenu = `
      <!-- Mobile Dropdown - Direct Links & Tools -->
      <div id="mobile-menu" class="hidden flex-col bg-white dark:bg-[#0B0628] border-t border-gray-100 dark:border-gray-800 md:hidden p-4 space-y-3 text-sm font-medium w-full absolute left-0 top-full shadow-lg max-h-[70vh] overflow-y-auto">
          <div class="space-y-1 mb-2 border-b border-gray-100 dark:border-gray-700 pb-2">
            <a href="${dots}public/index.html" class="hover:text-brand transition block p-2">Home</a>
            <a href="${dots}src/pages/info/blog.html" class="hover:text-brand transition block p-2">Blog</a>
            <a href="${dots}src/pages/info/faq.html" class="hover:text-brand transition block p-2">FAQ</a>
            <a href="${dots}src/pages/info/contact.html" class="hover:text-brand transition block p-2">Contact</a>
            <a href="${dots}src/pages/info/privacy.html" class="hover:text-brand transition block p-2">Privacy Policy</a>
            <a href="${dots}src/pages/info/terms.html" class="hover:text-brand transition block p-2">Terms</a>
            <a href="${dots}src/pages/info/disclaimer.html" class="hover:text-brand transition block p-2">Disclaimer</a>
          </div>
          <div class="font-bold text-gray-900 dark:text-white px-2 mb-1">All Tools</div>
          <div class="space-y-1">
              ${mobileToolsList}
          </div>
      </div>
    </header>`;
            
            if(mobileMenuRegex.test(content)) {
                content = content.replace(mobileMenuRegex, newMobileMenu);
            }

            // 2. Strip ALL previous UI scripts regarding themes or mobile menu to ensure freshness
            content = content.replace(/<script>\s*document\.addEventListener\('DOMContentLoaded'[\s\S]*?<\/script>/gi, '');
            content = content.replace(/<script>\s*const mobileThemeToggle =[\s\S]*?<\/script>/gi, '');
            content = content.replace(/<script>\s*const toggles = \[document[\s\S]*?<\/script>/gi, '');

            // 3. Inject the clean listener explicitly before </body>
            const freshListeners = `
    <!-- Header UI Listeners -->
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            const menuToggle = document.getElementById('menu-toggle');
            const mobileMenu = document.getElementById('mobile-menu');
            if (menuToggle && mobileMenu) {
                const newToggle = menuToggle.cloneNode(true);
                menuToggle.parentNode.replaceChild(newToggle, menuToggle);
                newToggle.addEventListener('click', (e) => {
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
                        document.documentElement.classList.toggle('dark');
                        const isDark = document.documentElement.classList.contains('dark');
                        localStorage.setItem('theme', isDark ? 'dark' : 'light');
                        document.querySelectorAll('#theme-icon, #theme-icon-mobile').forEach(i => i.textContent = isDark ? '☀️' : '🌙');
                    });
                }
            });

            const isDarkModeActived = document.documentElement.classList.contains('dark');
            document.querySelectorAll('#theme-icon, #theme-icon-mobile').forEach(i => {
                if(i) i.textContent = isDarkModeActived ? '☀️' : '🌙';
            });
        });
    </script>
`;
            if(content.includes('</body>')) {
                content = content.replace(/<\/body>/i, `${freshListeners}\n</body>`);
            } else {
                content += freshListeners;
            }

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Rewrote UI listeners & mobile menu for ${item}`);
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Mobile menu expansion and global UI listener bindings finished.');
