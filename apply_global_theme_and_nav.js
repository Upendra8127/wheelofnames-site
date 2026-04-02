const fs = require('fs');
const path = require('path');

function walk(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        if (file === 'node_modules' || file.startsWith('.')) continue;
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            walk(filePath, fileList);
        } else if (filePath.endsWith('.html')) {
            fileList.push(filePath);
        }
    }
    return fileList;
}

const allHtmlFiles = walk(__dirname);
let modifiedCount = 0;

// 1. Extract Tools Dropdown from index.html
const indexHtmlContent = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const dropdownStartStr = '<!-- Tools Dropdown -->';
const dropdownStart = indexHtmlContent.indexOf(dropdownStartStr);
const dropdownEndStr = '</div>\n                </div>';
const dropdownEnd = indexHtmlContent.indexOf(dropdownEndStr, dropdownStart) + dropdownEndStr.length;
const toolsDropdown = indexHtmlContent.substring(dropdownStart, dropdownEnd);

// 2. Define the exact new Header Nav HTML
const newNavHTML = `<nav class="flex items-center gap-3 xl:gap-5 text-[10px] sm:text-xs xl:text-sm font-bold tracking-[0.15em] uppercase text-white">
                ${toolsDropdown}
                <a href="/" class="hover:text-[#ff2040] transition duration-200">Home</a>
                <a href="/about" class="hover:text-[#ff2040] transition duration-200">About</a>
                <a href="/src/pages/info/faq" class="hover:text-[#ff2040] transition duration-200">FAQ</a>
                <a href="/src/pages/info/contact" class="hover:text-[#ff2040] transition duration-200">Contact</a>
                <a href="/src/pages/info/privacy" class="hover:text-[#ff2040] transition duration-200 md:hidden xl:block">Privacy</a>
                <a href="/src/pages/info/terms" class="hover:text-[#ff2040] transition duration-200 md:hidden xl:block">Terms</a>
                <a href="/src/pages/info/disclaimer" class="hover:text-[#ff2040] transition duration-200 md:hidden xl:block">Disclaimer</a>
            </nav>`;

// 3. Define the exact new Footer HTML
const newFooterHTML = `<footer class="w-full bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 mt-auto py-8 text-center text-sm text-gray-500 dark:text-gray-400">
        <div class="max-w-7xl mx-auto flex flex-col items-center justify-center px-4 gap-4">
            <p>© 2026 wheelofnames-usa.com. All rights reserved.</p>
            <div class="flex flex-wrap justify-center gap-4 mt-4 md:mt-0 font-medium">
                <a href="/" class="hover:text-indigo-600 transition">Tools</a>
                <a href="/" class="hover:text-indigo-600 transition">Home</a>
                <a href="/about" class="hover:text-indigo-600 transition">About</a>
                <a href="/src/pages/info/faq" class="hover:text-indigo-600 transition">FAQ</a>
                <a href="/src/pages/info/contact" class="hover:text-indigo-600 transition">Contact</a>
                <a href="/src/pages/info/privacy" class="hover:text-indigo-600 transition">Privacy</a>
                <a href="/src/pages/info/terms" class="hover:text-indigo-600 transition">Terms</a>
                <a href="/src/pages/info/disclaimer" class="hover:text-indigo-600 transition">Disclaimer</a>
            </div>
        </div>
    </footer>`;

const oldThemeScriptRegex = /<script>\s*if\s*\(localStorage\.getItem\('theme'\)\s*===\s*'dark'[\s\S]*?<\/script>/;
const newThemeScriptHTML = `<script>
        if (localStorage.getItem('theme') === 'light') {
            document.documentElement.classList.remove('dark');
        } else {
            document.documentElement.classList.add('dark');
        }
    </script>`;

for (const file of allHtmlFiles) {
    let content = fs.readFileSync(file, 'utf8');
    const originalContent = content;

    // A. Replace Navigation
    const navStart = content.indexOf('<nav class="flex items-center gap-8');
    const navStart2 = content.indexOf('<nav class="flex items-center gap-3'); // to catch re-runs
    const actualNavStart = navStart !== -1 ? navStart : navStart2;
    if (actualNavStart !== -1) {
        const navEnd = content.indexOf('</nav>', actualNavStart) + 6;
        content = content.substring(0, actualNavStart) + newNavHTML + content.substring(navEnd);
    }

    // B. Replace Footer
    const footerStart = content.indexOf('<footer');
    if (footerStart !== -1) {
        const footerEnd = content.indexOf('</footer>', footerStart) + 9;
        content = content.substring(0, footerStart) + newFooterHTML + content.substring(footerEnd);
    }

    // C. Replace Theme initialization script
    content = content.replace(oldThemeScriptRegex, newThemeScriptHTML);

    if (content !== originalContent) {
        fs.writeFileSync(file, content, 'utf8');
        modifiedCount++;
    }
}

console.log('Successfully updated the Header, Footer, and Default Dark Theme across ' + modifiedCount + ' files.');
