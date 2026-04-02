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
            let modified = false;

            const searchStr = `            const mobileThemeToggle = document.getElementById('theme-toggle-mobile');
            if (mobileThemeToggle) {
                mobileThemeToggle.addEventListener('click', () => {
                    document.documentElement.classList.toggle('dark');
                    const isDark = document.documentElement.classList.contains('dark');
                    localStorage.setItem('theme', isDark ? 'dark' : 'light');
                    document.querySelectorAll('#theme-icon, #theme-icon-mobile').forEach(i => i.textContent = isDark ? '☀️' : '🌙');
                });
            }`;

            const replaceStr = `            const toggles = [document.getElementById('theme-toggle'), document.getElementById('theme-toggle-mobile')];
            toggles.forEach(toggle => {
                if (toggle) {
                    toggle.addEventListener('click', () => {
                        document.documentElement.classList.toggle('dark');
                        const isDark = document.documentElement.classList.contains('dark');
                        localStorage.setItem('theme', isDark ? 'dark' : 'light');
                        document.querySelectorAll('#theme-icon, #theme-icon-mobile').forEach(i => i.textContent = isDark ? '☀️' : '🌙');
                    });
                }
            });`;

            if (content.includes(searchStr)) {
                content = content.replace(searchStr, replaceStr);
                fs.writeFileSync(fullPath, content, 'utf8');
                modified = true;
                console.log(`Bound unified logic toggle to ${item}`);
            } else if (content.includes('toggles.forEach(toggle => {')) {
                // Already processed
            } else {
                // Let's use Regex if the strict string match fails due to whitespace
                const rgx = /const mobileThemeToggle[^}]*mobileThemeToggle\.addEventListener\('click'[^}]*classList\.toggle\('dark'\);[^}]*localStorage\.setItem\('theme'[^}]*forEach[^}]*}\);?\s*}\s*/im;
                if(rgx.test(content)) {
                    content = content.replace(rgx, replaceStr);
                    fs.writeFileSync(fullPath, content, 'utf8');
                    modified = true;
                    console.log(`REGEX Bound unified logic toggle to ${item}`);
                }
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Update Complete.');
