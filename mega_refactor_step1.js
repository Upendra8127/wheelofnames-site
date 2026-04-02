const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'public', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

// 1. Delete "How to Use This Spinner"
const howToStart = content.indexOf('<!-- HOW TO USE THIS SPINNER SECTION -->');
if (howToStart !== -1) {
    const nextSectionClose = content.indexOf('</section>', howToStart) + 10;
    content = content.substring(0, howToStart) + content.substring(nextSectionClose);
    console.log("Deleted How To segment.");
}

// 2. Delete "Encyclopedia"
const encyStart = content.indexOf('<!-- MEGA 15,000 WORD CONTENT INJECTION');
if (encyStart !== -1) {
    const mainClose = content.indexOf('</main>', encyStart);
    content = content.substring(0, encyStart) + content.substring(mainClose);
    console.log("Deleted Encyclopedia segment.");
}

// 3. Double Spin Time
content = content.replace('let duration = 7000;', 'let duration = 14000;');

// 4. Update Header Nav to add Tools + Dark Mode + Mega Menu
const navStartRegex = /<nav class="hidden md:flex items-center gap-5 text-sm font-semibold text-gray-600 dark:text-gray-300">[\s\S]*?<\/nav>/;

const megaMenuHTML = `
<div class="relative group">
    <button class="hover:text-indigo-600 transition flex items-center gap-1 font-semibold text-gray-600 dark:text-gray-300">Tools <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg></button>
    <div class="absolute left-1/2 -translate-x-1/2 mt-2 w-max max-w-[90vw] bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-xl rounded-xl p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        <a href="/tools/picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">🎯 Picker Wheel</a>
        <a href="/tools/team-picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">👥 Team Picker</a>
        <a href="/tools/yes-no-picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">⚖️ Yes No Picker</a>
        <a href="/tools/number-picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">🔢 Number Picker</a>
        <a href="/tools/color-picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">🎨 Color Picker</a>
        <a href="/tools/letter-picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">🔠 Letter Picker</a>
        <a href="/tools/country-picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">🌍 Country Picker</a>
        <a href="/tools/state-picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">📍 State Picker</a>
        <a href="/tools/image-picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">🖼️ Image Picker</a>
        <a href="/tools/date-picker-wheel" class="text-xs hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded block whitespace-nowrap">📅 Date Picker</a>
    </div>
</div>
`;

const newNav = `
<nav class="hidden md:flex items-center gap-5 text-sm font-semibold text-gray-600 dark:text-gray-300">
    <a href="/index.html" class="hover:text-indigo-600 transition">Home</a>
    ${megaMenuHTML}
    <a href="/src/pages/info/blog.html" class="hover:text-indigo-600 transition">Blog</a>
    <a href="/src/pages/info/faq.html" class="hover:text-indigo-600 transition">FAQ</a>
    <a href="/src/pages/info/contact.html" class="hover:text-indigo-600 transition">Contact</a>
    <a href="/src/pages/info/privacy.html" class="hover:text-indigo-600 transition">Privacy</a>
    <a href="/src/pages/info/terms.html" class="hover:text-indigo-600 transition">Terms</a>
    <a href="/src/pages/info/disclaimer.html" class="hover:text-indigo-600 transition">Disclaimer</a>
</nav>

<button id="theme-toggle" class="md:ml-4 p-2 rounded-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 transition shadow-sm">
    <span id="theme-icon" class="text-lg leading-none">🌙</span>
</button>
`;
content = content.replace(navStartRegex, newNav);

// 5. Check if it successfully replaced
if (!content.includes('id="theme-toggle"')) {
    // try placing after </nav>
    const navEnd = content.indexOf('</nav>');
    if (navEnd !== -1) {
        content = content.substring(0, navEnd + 6) + `
<button id="theme-toggle" class="md:ml-4 flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition shadow-sm">
    <span id="theme-icon" class="text-lg leading-none pt-0.5">🌙</span>
</button>
        ` + content.substring(navEnd + 6);
    }
}

// 6. Expand Grid Descriptions to stretch over 8 lines
const expandRegex = /<p class="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">\s*([\s\S]*?)\s*<\/p>/g;
content = content.replace(expandRegex, (match, p1) => {
    if (p1.includes("Whether you are a teacher looking")) return match; // don't duplicate
    const filler = " Whether you are a teacher looking to engage your classroom, a manager organizing a team meeting, or a group of friends trying to make a fair and entirely unbiased choice, this dynamic wheel ensures maximum transparency. By eliminating the friction of human decision-making, it promotes a sense of fun and accountability that everyone can agree on immediately without any further lengthy discussion.";
    return `<p class="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">\n    ${p1.trim()}${filler}\n</p>`;
});

// 7. Replace URLs
content = content.replace(/\.\.\/src\/pages\/use-cases\/([^"']+)\.html/g, '/tools/$1');

// 8. Footer Standardize
const footerStart = content.indexOf('<footer');
const footerEnd = content.indexOf('</footer>') + 9;
if (footerStart !== -1 && footerEnd > footerStart) {
    const newFooter = `
    <footer class="w-full bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 mt-auto py-8 text-center text-sm text-gray-500 dark:text-gray-400">
        <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center px-4">
            <p>&copy; 2026 wheelofnames-usa.com. All rights reserved.</p>
            <div class="flex flex-wrap justify-center gap-4 mt-4 md:mt-0 font-medium">
                <a href="/index.html" class="hover:text-indigo-600 transition">Home</a>
                <a href="/index.html" class="hover:text-indigo-600 transition">Tools</a>
                <a href="/src/pages/info/blog.html" class="hover:text-indigo-600 transition">Blog</a>
                <a href="/src/pages/info/faq.html" class="hover:text-indigo-600 transition">FAQ</a>
                <a href="/src/pages/info/contact.html" class="hover:text-indigo-600 transition">Contact</a>
                <a href="/src/pages/info/privacy.html" class="hover:text-indigo-600 transition">Privacy</a>
                <a href="/src/pages/info/terms.html" class="hover:text-indigo-600 transition">Terms</a>
                <a href="/src/pages/info/disclaimer.html" class="hover:text-indigo-600 transition">Disclaimer</a>
            </div>
        </div>
    </footer>`;
    content = content.substring(0, footerStart) + newFooter + content.substring(footerEnd);
}

// 9. Attach global scripts (Dark mode logic + Translate logic)
const globalScripts = `
<script>
// Dark Mode Toggle Logic
document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('theme-toggle');
    const icon = document.getElementById('theme-icon');
    if (!toggle) return;
    
    // Check saved state or OS preference
    const isDark = localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) { document.documentElement.classList.add('dark'); icon.textContent = '☀️'; }
    else { document.documentElement.classList.remove('dark'); icon.textContent = '🌙'; }
    
    toggle.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        if (document.documentElement.classList.contains('dark')) {
            localStorage.setItem('theme', 'dark');
            icon.textContent = '☀️';
        } else {
            localStorage.setItem('theme', 'light');
            icon.textContent = '🌙';
        }
    });
});

// Auto-Translate via Google Translate
function googleTranslateElementInit() {
    new google.translate.TranslateElement({pageLanguage: 'en', autoDisplay: false}, 'google_translate_element');
    
    setTimeout(() => {
        try {
            let userLang = navigator.language || navigator.userLanguage; 
            userLang = userLang.split('-')[0]; // e.g. en-US -> en
            if (userLang && userLang !== 'en') {
                const selectField = document.querySelector('.goog-te-combo');
                if (selectField) {
                    selectField.value = userLang;
                    selectField.dispatchEvent(new Event('change'));
                }
            }
        } catch (e) {}
    }, 1500);
}
</script>
<script type="text/javascript" src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"></script>
`;

if (!content.includes('googleTranslateElementInit')) {
    content = content.replace('</head>', globalScripts + '\\n</head>');
    content = content.replace(/<body[^>]*>/, (match) => `<div id="google_translate_element" style="display:none; height:0; width:0; overflow:hidden;"></div>\n${match}`);
}

fs.writeFileSync(indexPath, content);
console.log("public/index.html updated successfully!");
