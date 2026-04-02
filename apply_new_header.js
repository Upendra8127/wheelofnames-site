const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const toolsDir = path.join(projectRoot, 'tools');

function titleCase(str) {
    return str.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

const orderedToolIds = [
    'picker-wheel', 'yes-no-picker-wheel', 'number-picker-wheel', 'dinner-decider',
    'secret-santa', 'team-picker-wheel', 'instagram-comment-picker', 'color-picker-wheel',
    'country-picker-wheel', 'date-picker-wheel', 'travel-destination', 'movie-night',
    'classroom-picker', 'streamer-giveaways', 'truth-or-dare', 'chore-wheel',
    'workout-roulette', 'outfit-planner', 'book-club', 'music-practice',
    'pizza-toppings', 'art-challenges', 'writing-prompts', 'coding-topics',
    'improv-prompts', 'team-standups', 'board-game-starter', 'nba-picker-wheel',
    'nfl-picker-wheel', 'mlb-picker-wheel', 'fantasy-draft', 'flag-quiz-picker-wheel',
    'letter-picker-wheel', 'state-picker-wheel', 'image-picker-wheel'
];

let megaMenuLinks = '';
let mobileMenuLinks = '';

const indexPath = path.join(projectRoot, 'public', 'index.html');
let emojis = {};
if (fs.existsSync(indexPath)) {
    const indexHtml = fs.readFileSync(indexPath, 'utf8');
    const cardRegex = /<span class="text-4xl">([^<]+)<\/span>\s*(?:<h2|<h3)[^>]*>([^<]+)<\/(?:h2|h3)>([\s\S]*?)href="(?:\/tools\/|\.\.\/tools\/|\.\/tools\/)([^"]+?)(?:\.html|)"/g;
    let match;
    while ((match = cardRegex.exec(indexHtml)) !== null) {
        emojis[match[4].trim()] = match[1].trim();
    }
}

orderedToolIds.forEach(toolId => {
    const toolFile = toolId;
    const emoji = emojis[toolId] || '🔧'; 
    const title = titleCase(toolId);

    // Desktop Mega Menu Item
    megaMenuLinks += `        <a href="%%TOOLS_DIR%%/${toolFile}" class="text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 p-2.5 rounded-md block whitespace-nowrap transition-colors flex items-center gap-2"><span class="text-lg">${emoji}</span> <span>${title}</span></a>\n`;

    // Mobile Menu Item
    mobileMenuLinks += `<a href="%%TOOLS_DIR%%/${toolFile}" class="block px-4 py-3 hover:bg-gray-800 border-b border-gray-800 text-gray-200 transition" style="text-decoration: none;">${emoji} ${title}</a>\n`;
});

const headerTemplate = `<header class="w-full bg-[#0B0628] shadow-lg sticky top-0 z-50">
    <div class="max-w-7xl mx-auto py-3 px-4 sm:px-6 lg:px-8 flex justify-between items-center h-20">
        
        <!-- Logo -->
        <a href="%%HOME%%" class="flex items-center gap-3 hover:opacity-90 transition transform hover:scale-105">
            <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#1e0a6e] flex items-center justify-center relative shadow-inner overflow-hidden border-2 border-[#ff2040]/30">
                <span class="text-[#ff2040] font-black text-2xl sm:text-3xl italic tracking-tighter" style="text-shadow: 2px 2px 0px #0B0628;">W</span>
            </div>
            <div class="flex flex-col text-white font-sans justify-center">
                <span class="text-[0.6rem] sm:text-[0.65rem] tracking-[0.2em] mb-0.5 font-medium text-gray-300 uppercase">wheel of names</span>
                <span class="text-lg sm:text-2xl font-black tracking-widest leading-none">USA</span>
            </div>
        </a>

        <!-- Desktop Navigation & Actions -->
        <div class="hidden lg:flex flex-1 justify-end items-center gap-8">
            <!-- Nav Links -->
            <nav class="flex items-center gap-8 text-sm font-bold tracking-widest uppercase text-white">
                <a href="%%HOME%%" class="hover:text-[#ff2040] transition duration-200">Home</a>
                
                <!-- Tools Dropdown -->
                <div class="relative group cursor-pointer py-6">
                    <div class="flex items-center gap-1 hover:text-[#ff2040] transition duration-200">
                        Tools 
                        <svg class="w-4 h-4 stroke-[3]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                    <div class="fixed left-1/2 -translate-x-1/2 top-[72px] mt-0 w-[95vw] max-w-6xl bg-white dark:bg-gray-800 border-t-4 border-[#ff2040] shadow-2xl rounded-b-xl p-5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 pointer-events-none group-hover:pointer-events-auto">
                        <div class="col-span-full mb-3 pb-2 border-b border-gray-100 dark:border-gray-700">
                            <h3 class="text-gray-400 dark:text-gray-500 font-bold text-xs uppercase tracking-widest w-full text-center">Select a Tool</h3>
                        </div>
${megaMenuLinks}
                    </div>
                </div>

                <a href="%%BLOG%%" class="hover:text-[#ff2040] transition duration-200">Blog</a>
                <a href="%%FAQ%%" class="hover:text-[#ff2040] transition duration-200">FAQ</a>
                <a href="%%CONTACT%%" class="hover:text-[#ff2040] transition duration-200">Contact</a>
            </nav>

            <!-- Actions Container -->
            <div class="flex items-center gap-5 ml-4 border-l border-white/20 pl-8">
                <!-- Theme Toggle -->
                <button id="theme-toggle" class="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white transition duration-200" title="Toggle Dark Mode">
                    <span id="theme-icon" class="text-lg leading-none">🌙</span>
                </button>
                
                <!-- CTA Button -->
                <a href="%%HOME%%" class="bg-[#ff2040] hover:bg-[#e61c39] text-white font-bold tracking-widest uppercase text-sm py-3 px-8 rounded-full transition duration-300 shadow-[0_0_15px_rgba(255,32,64,0.4)] hover:shadow-[0_0_25px_rgba(255,32,64,0.6)] transform hover:-translate-y-0.5">
                    Spin Now
                </a>
            </div>
        </div>

        <!-- Mobile Layout Actions (Visible < lg) -->
        <div class="flex lg:hidden items-center gap-4">
            <button id="theme-toggle-mobile" class="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white">
                <span id="theme-icon-mobile" class="text-lg leading-none">🌙</span>
            </button>
            <button id="menu-toggle" class="text-white hover:text-[#ff2040] focus:outline-none p-2 transition">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16m-16 6h16"></path></svg>
            </button>
        </div>
    </div>

    <!-- Mobile Menu Overlay -->
    <div id="mobile-menu" class="hidden flex-col bg-[#0B0628] border-t border-white/10 lg:hidden font-bold tracking-widest uppercase text-white absolute w-full shadow-2xl z-[100] left-0 top-[100%] max-h-[75vh] min-h-[50vh] overflow-y-auto">
        <a href="%%HOME%%" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">Home</a>
        <a href="%%BLOG%%" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">Blog</a>
        <a href="%%FAQ%%" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">FAQ</a>
        <a href="%%CONTACT%%" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">Contact Us</a>
        <div class="px-4 py-3 bg-gray-900 border-b border-gray-800 text-gray-400 text-xs">All Tools Collection</div>
${mobileMenuLinks}
        <div class="p-4 grid grid-cols-3 gap-2 border-t border-white/10 text-xs text-gray-400 text-center">
            <a href="%%PRIVACY%%" class="hover:text-[#ff2040]">Privacy</a>
            <a href="%%TERMS%%" class="hover:text-[#ff2040] border-l border-r border-gray-700">Terms</a>
            <a href="%%DISCLAIMER%%" class="hover:text-[#ff2040]">Disclaimer</a>
        </div>
    </div>
</header>`;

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

            const links = {
                HOME: '/',
                TOOLS_DIR: '/tools',
                BLOG: '/src/pages/info/blog',
                FAQ: '/src/pages/info/faq',
                CONTACT: '/src/pages/info/contact',
                PRIVACY: '/src/pages/info/privacy',
                TERMS: '/src/pages/info/terms',
                DISCLAIMER: '/src/pages/info/disclaimer'
            };

            let finalHeader = headerTemplate
                .replace(/%%HOME%%/g, links.HOME)
                .replace(/%%TOOLS_DIR%%/g, links.TOOLS_DIR)
                .replace(/%%BLOG%%/g, links.BLOG)
                .replace(/%%FAQ%%/g, links.FAQ)
                .replace(/%%CONTACT%%/g, links.CONTACT)
                .replace(/%%PRIVACY%%/g, links.PRIVACY)
                .replace(/%%TERMS%%/g, links.TERMS)
                .replace(/%%DISCLAIMER%%/g, links.DISCLAIMER);

            content = content.replace(/<header[\s\S]*?<\/header>/, finalHeader);

            content = content.replace(/<script>\s*\/\/ Header UI Logic[\s\S]*?<\/script>/, `<script>
        // Header UI Logic
        document.getElementById('menu-toggle').addEventListener('click', () => {
            const menu = document.getElementById('mobile-menu');
            menu.classList.toggle('hidden');
            menu.classList.toggle('flex');
        });
</script>`);

            fs.writeFileSync(fullPath, content, 'utf8');
        }
    }
}

// Process root files and specific directories
function processRootHtml() {
    ['index.html', 'index_test.html'].forEach(file => {
        const fullPath = path.join(projectRoot, file);
        if (fs.existsSync(fullPath)) {
            // To reuse logic, we can just run the loop body inside a pseudo array
            const dummyDir = projectRoot;
            // Let's just create a modified copy of processHtmlFiles for single files or rewrite processHtmlFiles to accept files.
            // Actually, the easiest way is just to temporarily put them in an array and loop.
        }
    });
}

function processSingleFile(fullPath) {
    if (!fs.existsSync(fullPath)) return;
    let content = fs.readFileSync(fullPath, 'utf8');

    const links = {
        HOME: '/',
        TOOLS_DIR: '/tools',
        BLOG: '/src/pages/info/blog',
        FAQ: '/src/pages/info/faq',
        CONTACT: '/src/pages/info/contact',
        PRIVACY: '/src/pages/info/privacy',
        TERMS: '/src/pages/info/terms',
        DISCLAIMER: '/src/pages/info/disclaimer'
    };

    let finalHeader = headerTemplate
        .replace(/%%HOME%%/g, links.HOME)
        .replace(/%%TOOLS_DIR%%/g, links.TOOLS_DIR)
        .replace(/%%BLOG%%/g, links.BLOG)
        .replace(/%%FAQ%%/g, links.FAQ)
        .replace(/%%CONTACT%%/g, links.CONTACT)
        .replace(/%%PRIVACY%%/g, links.PRIVACY)
        .replace(/%%TERMS%%/g, links.TERMS)
        .replace(/%%DISCLAIMER%%/g, links.DISCLAIMER);

    content = content.replace(/<header[\s\S]*?<\/header>/, finalHeader);

    content = content.replace(/<script>\s*\/\/ Header UI Logic[\s\S]*?<\/script>/, `<script>
        // Header UI Logic
        document.getElementById('menu-toggle').addEventListener('click', () => {
            const menu = document.getElementById('mobile-menu');
            menu.classList.toggle('hidden');
            menu.classList.toggle('flex');
        });
</script>`);

    fs.writeFileSync(fullPath, content, 'utf8');
}

processHtmlFiles(path.join(projectRoot, 'tools'));
processHtmlFiles(path.join(projectRoot, 'src', 'pages'));
processSingleFile(path.join(projectRoot, 'index.html'));
processSingleFile(path.join(projectRoot, 'index_test.html'));
console.log('Successfully redesigned and reordered header!');
