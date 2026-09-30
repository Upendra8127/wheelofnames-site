const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const files = ['wheel-of-names-alternative.html', 'about-us.html', 'faq.html', 'disclaimer.html'];

files.forEach(file => {
    const filePath = path.join(rootDir, file);
    if (!fs.existsSync(filePath)) return;

    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes('/randomness-audit')) return;

    const target = '<li><a href="/about-us"';
    const replacement = '<li><a href="/randomness-audit" class="hover:text-[#ff4365] transition text-emerald-400 font-bold">🔬 Cryptographic Fairness Audit (Live)</a></li>\n                    <li><a href="/about-us"';

    if (content.includes(target)) {
        content = content.replace(target, replacement);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Linked in ${file}`);
    }
});
