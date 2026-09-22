const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

const pagesToUpdate = [
    'index.html',
    'about-us.html',
    'contact-us.html',
    'faq.html',
    'disclaimer.html',
    'privacy-policy.html',
    'terms-and-conditions.html',
    'wheel-of-names-alternative.html',
    'tools/index.html'
];

let updatedCount = 0;

pagesToUpdate.forEach(relPath => {
    const fullPath = path.join(rootDir, relPath);
    if (!fs.existsSync(fullPath)) return;

    let content = fs.readFileSync(fullPath, 'utf8');
    const original = content;

    // 1. Desktop Nav: Add Guides before About Us if not already present
    if (!content.includes('href="/blog"')) {
        content = content.replace(
            /(<a\s+href="\/about-us"\s+class="[^"]*">About(\s+Us)?<\/a>)/i,
            `<a href="/blog" class="hover:text-[#ff2040] transition duration-200 text-slate-700 font-bold">Guides</a>\n                $1`
        );

        // 2. Mobile menu: Add Guides
        content = content.replace(
            /(<a\s+href="\/about-us"\s+class="[^"]*rounded-xl[^"]*">About Us<\/a>)/i,
            `<a href="/blog" class="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-center hover:bg-rose-100 text-[#ff2040]">Guides</a>\n                $1`
        );

        // 3. Footer: Add link under Transparency or popular columns
        content = content.replace(
            /(<a\s+href="\/about-us"\s+class="hover:text-\[#ff4365\] transition">About (Wheel of Names|Us)<\/a><\/li>)/i,
            `<li><a href="/blog" class="hover:text-[#ff4365] transition text-amber-300 font-bold">📚 Guides & Learning Hub</a></li>\n                    <li>$1`
        );
    }

    if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated navigation for ${relPath}`);
        updatedCount++;
    }
});

console.log(`Global navigation updated in ${updatedCount} pages.`);
