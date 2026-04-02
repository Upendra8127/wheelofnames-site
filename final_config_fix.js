const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const htmlDirs = [
    path.join(projectRoot, 'public'),
    path.join(projectRoot, 'tools'),
    path.join(projectRoot, 'src', 'pages', 'info')
];

// Rebuild the proper full mobile menu list
const indexHtml = fs.readFileSync(path.join(projectRoot, 'public', 'index.html'), 'utf8');
const indexRegex = /<a href="\.\.\/tools\/([a-z0-9-]+)\.html"[^>]*><span class="text-lg">(.*?)<\/span> <span>(.*?)<\/span><\/a>/g;
let matches;
const tools = [];
while ((matches = indexRegex.exec(indexHtml)) !== null) {
    tools.push({ id: matches[1], emoji: matches[2], name: matches[3] });
}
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

            // 1. TAILWIND CONFIG HOISTING FIX
            // Remove ANY stray tailwind.config blocks
            content = content.replace(/<script(?:(?!\n)<\/[^>]+)*>\s*tailwind\.config\s*=\s*\{[\s\S]*?\}[\s]*;?\s*<\/script>/gi, '');
            // Wait, standard match:
            content = content.replace(/<script[^>]*>\s*tailwind\.config[\s\S]*?<\/script>\s*/gi, '');
            
            // Re-inject AFTER the CDN tag!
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
    </script>`;
            if (content.includes(cdnLink)) {
                content = content.replace(cdnLink, `${cdnLink}\n${properConfig}`);
            }

            // 2. MOBILE MENU FORCING REPLACEMENT
            let isPublic = fullPath.includes('public\\') || fullPath.includes('public/');
            let isInfo = fullPath.includes('info\\') || fullPath.includes('info/');
            let dots = isInfo ? '../../../' : '../';
            if (isPublic) dots = '../';

            const mobileToolsList = tools.map(t => {
                let href = t.id === '../public/index' ? `${dots}public/index.html` : `${dots}tools/${t.id}.html`;
                if(isPublic && t.id !== '../public/index') href = `../tools/${t.id}.html`;
                return `<a href="${href}" class="block px-4 py-3 hover:bg-gray-800 border-b border-gray-800 text-gray-200 transition" style="text-decoration: none;">${t.emoji} ${t.name}</a>`;
            }).join('\n');

            const newMobileMenu = `
    <!-- Mobile Menu Overlay -->
    <div id="mobile-menu" class="hidden flex-col bg-[#0B0628] border-t border-white/10 lg:hidden font-bold tracking-widest uppercase text-white absolute w-full shadow-2xl z-[100] left-0 top-[100%] max-h-[75vh] min-h-[50vh] overflow-y-auto">
        <a href="${dots}public/index.html" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">Home</a>
        <a href="${dots}src/pages/info/blog.html" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">Blog</a>
        <a href="${dots}src/pages/info/faq.html" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">FAQ</a>
        <a href="${dots}src/pages/info/contact.html" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">Contact Us</a>
        <div class="px-4 py-3 bg-gray-900 border-b border-gray-800 text-gray-400 text-xs">All Tools Collection</div>
        ${mobileToolsList}
        <div class="p-4 grid grid-cols-3 gap-2 border-t border-white/10 text-xs text-gray-400 text-center">
            <a href="${dots}src/pages/info/privacy.html" class="hover:text-[#ff2040]">Privacy</a>
            <a href="${dots}src/pages/info/terms.html" class="hover:text-[#ff2040] border-l border-r border-gray-700">Terms</a>
            <a href="${dots}src/pages/info/disclaimer.html" class="hover:text-[#ff2040]">Disclaimer</a>
        </div>
    </div>
    `;

            // Aggressive replacement matching the start of mobile-menu until the closing </header>
            const mobileMenuRegex = /<div id="mobile-menu"[\s\S]*?<\/header>/i;
            if(mobileMenuRegex.test(content)) {
                content = content.replace(mobileMenuRegex, newMobileMenu + "\n</header>");
            }

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Rewrote Tailwind order and Mobile Menu for ${item}`);
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Finished Final Configuration Pass.');
