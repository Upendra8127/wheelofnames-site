const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const toolsDir = path.join(projectRoot, 'tools');

function fixFiles(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            fixFiles(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            // 1. Fix double-escaped newlines in els.nameInput.value
            if (content.match(/els\.nameInput\.value\s*=\s*"([^"]*)";/)) {
                const oldContent = content;
                content = content.replace(/els\.nameInput\.value\s*=\s*"([^"]*)";/g, (match, p1) => {
                    return `els.nameInput.value = "${p1.replace(/\\\\n/g, '\\n')}";`;
                });
                if (content !== oldContent) modified = true;
            }

            // 2. Fix literal \n tags
            if (content.includes('\\n</head>')) {
                content = content.replace(/\\n<\/head>/g, '\n</head>');
                modified = true;
            }
            if (content.includes('>\\n<div id="google_translate_element"')) {
                content = content.replace(/>\\n<div id="google_translate_element"/g, '>\n<div id="google_translate_element"');
                modified = true;
            }

            // 3. Ensure Dark Mode / Translation script exists in the head
            const scriptBlock = `<script>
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
<script type="text/javascript" src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"></script>`;

            if (!content.includes('Dark Mode Toggle Logic')) {
                // Insert it before </head>
                content = content.replace('</head>', `\n${scriptBlock}\n</head>`);
                modified = true;
            }

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Fixed ${fullPath.replace(projectRoot, '')}`);
            }
        }
    }
}

fixFiles(path.join(projectRoot, 'public'));
fixFiles(path.join(projectRoot, 'tools'));

console.log('Finished fixing wheels!');
