const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const htmlFiles = [];

function findHtmlFiles(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            findHtmlFiles(fullPath);
        } else if (fullPath.endsWith('.html')) {
            htmlFiles.push(fullPath);
        }
    }
}

findHtmlFiles(path.join(projectRoot, 'public'));
findHtmlFiles(path.join(projectRoot, 'src', 'pages'));
findHtmlFiles(path.join(projectRoot, 'tools'));

// 1. Extract emoji mapping from public/index.html
const emojiMap = {};
const indexPath = path.join(projectRoot, 'public', 'index.html');
if (fs.existsSync(indexPath)) {
    const indexContent = fs.readFileSync(indexPath, 'utf8');
    const cardRegex = /<span class="text-4xl">([^<]+)<\/span>\s*(?:<h2|<h3)[^>]*>([^<]+)<\/(?:h2|h3)>([\s\S]*?)href="(?:\/tools\/|\.\.\/tools\/)([^"]+?)(?:\.html|)"/g;
    let match;
    while ((match = cardRegex.exec(indexContent)) !== null) {
        const basename = match[4].replace('.html', '').replace(/^\/tools\//, '');
        emojiMap[basename] = match[1];
    }
}

// 2. Generate mega-menu links
const toolFiles = fs.readdirSync(path.join(projectRoot, 'tools')).filter(f => f.endsWith('.html'));
let toolsMenuTemplate = '';
toolFiles.forEach(file => {
    const basename = file.replace('.html', '');
    const title = basename.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const emoji = emojiMap[basename] || '🔧';
    toolsMenuTemplate += `        <a href="%%TOOLS_DIR%%/${file}" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">${emoji} ${title}</a>\n`;
});

// Helper for relative path correctly resolved
const relativeTo = (fromFile, targetAbsPath) => {
    let rel = path.relative(path.dirname(fromFile), targetAbsPath).replace(/\\/g, '/');
    if (!rel.startsWith('.') && !rel.startsWith('/')) rel = './' + rel;
    if (rel === '') rel = './' + path.basename(targetAbsPath);
    return rel;
};

// 3. Process each file
htmlFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // a. Dark mode config
    if (!content.includes("tailwind.config")) {
        content = content.replace(
            '<script src="https://cdn.tailwindcss.com"></script>',
            '<script src="https://cdn.tailwindcss.com"></script>\n    <script>tailwind.config = { darkMode: \'class\' }</script>'
        );
    }

    // Link resolution for this specific file
    const rootRel = (targetName) => relativeTo(file, path.join(projectRoot, targetName));
    
    const links = {
        HOME: rootRel('public/index.html'),
        BLOG: rootRel('src/pages/info/blog.html'),
        FAQ: rootRel('src/pages/info/faq.html'),
        CONTACT: rootRel('src/pages/info/contact.html'),
        PRIVACY: rootRel('src/pages/info/privacy.html'),
        TERMS: rootRel('src/pages/info/terms.html'),
        DISCLAIMER: rootRel('src/pages/info/disclaimer.html'),
        TOOLS_DIR: rootRel('tools').replace(/\/$/, '') // tools folder path
    };

    const headerTemplate = `    <header class="w-full bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto py-3 px-4 flex justify-between items-center">
        <div class="flex items-center gap-8">
            <a href="${links.HOME}" class="text-xl sm:text-2xl font-bold text-indigo-700 dark:text-indigo-400 hover:opacity-80 transition">
              wheelofnames-usa.com
            </a>
            
            <nav class="hidden md:flex items-center gap-5 text-sm font-semibold text-gray-600 dark:text-gray-300">
                <a href="${links.HOME}" class="hover:text-indigo-600 transition">Home</a>
                
                <div class="relative group">
                    <button class="hover:text-indigo-600 transition flex items-center gap-1 font-semibold text-gray-600 dark:text-gray-300">Tools <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg></button>
                    <div class="absolute left-1/2 -translate-x-1/2 mt-2 w-max max-w-[90vw] bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-xl rounded-xl p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
${toolsMenuTemplate.replace(/%%TOOLS_DIR%%/g, links.TOOLS_DIR)}
                    </div>
                </div>

                <a href="${links.BLOG}" class="hover:text-indigo-600 transition">Blog</a>
                <a href="${links.FAQ}" class="hover:text-indigo-600 transition">FAQ</a>
                <a href="${links.CONTACT}" class="hover:text-indigo-600 transition">Contact</a>
                <a href="${links.PRIVACY}" class="hover:text-indigo-600 transition">Privacy</a>
                <a href="${links.TERMS}" class="hover:text-indigo-600 transition">Terms</a>
                <a href="${links.DISCLAIMER}" class="hover:text-indigo-600 transition">Disclaimer</a>
            </nav>
        </div>

        <div class="flex items-center gap-2 md:gap-4">
            <button id="theme-toggle" class="p-2 rounded-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 transition shadow-sm">
                <span id="theme-icon" class="text-lg leading-none">🌙</span>
            </button>
            <button id="menu-toggle" class="md:hidden text-gray-600 dark:text-gray-300 focus:outline-none">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
            </button>
        </div>
      </div>

      <div id="mobile-menu" class="hidden flex-col bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 md:hidden p-4 space-y-3 text-sm font-medium">
          <a href="${links.HOME}" class="hover:text-indigo-600">Home</a>
          <a href="${links.BLOG}" class="hover:text-indigo-600">Blog</a>
          <a href="${links.FAQ}" class="hover:text-indigo-600">FAQ</a>
          <a href="${links.CONTACT}" class="hover:text-indigo-600">Contact Us</a>
          <a href="${links.PRIVACY}" class="hover:text-indigo-600">Privacy Policy</a>
          <a href="${links.TERMS}" class="hover:text-indigo-600">Terms & Conditions</a>
          <a href="${links.DISCLAIMER}" class="hover:text-indigo-600">Disclaimer</a>
      </div>
    </header>`;

    const footerTemplate = `    <footer class="w-full bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 mt-auto py-8 text-center text-sm text-gray-500 dark:text-gray-400">
        <div class="max-w-7xl mx-auto flex flex-col items-center justify-center px-4 gap-4">
            <p>&copy; 2026 wheelofnames-usa.com. All rights reserved.</p>
            <div class="flex flex-wrap justify-center gap-4 mt-4 md:mt-0 font-medium">
                <a href="${links.HOME}" class="hover:text-indigo-600 transition">Home</a>
                <a href="${links.BLOG}" class="hover:text-indigo-600 transition">Blog</a>
                <a href="${links.FAQ}" class="hover:text-indigo-600 transition">FAQ</a>
                <a href="${links.CONTACT}" class="hover:text-indigo-600 transition">Contact</a>
                <a href="${links.PRIVACY}" class="hover:text-indigo-600 transition">Privacy</a>
                <a href="${links.TERMS}" class="hover:text-indigo-600 transition">Terms</a>
                <a href="${links.DISCLAIMER}" class="hover:text-indigo-600 transition">Disclaimer</a>
            </div>
        </div>
    </footer>`;

    // Replace header
    content = content.replace(/<header[\s\S]*?<\/header>/, headerTemplate);
    
    // Replace footer
    content = content.replace(/<footer[\s\S]*?<\/footer>/, footerTemplate);

    // Replace in-body absolute tool links if they exist (from the cards)
    content = content.replace(/href="\/tools\/([^"]+?)(?:\.html|)?"/g, (match, p1) => {
        // Ensure .html extension
        return `href="${links.TOOLS_DIR}/${p1}${p1.endsWith('.html') ? '' : '.html'}"`;
    });

    fs.writeFileSync(file, content, 'utf8');
});

console.log('Successfully updated all HTML files (Header, Footer, Dark Mode, Mega Menu and Links)');

