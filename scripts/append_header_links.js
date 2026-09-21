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

            const cpMatch = content.match(/<a href="([^"]*?contact\.html)"[^>]*>Contact<\/a>/);
            if (cpMatch) {
                const navMatchString = cpMatch[0];
                const contactPath = cpMatch[1];
                const privacyPath = contactPath.replace('contact.html', 'privacy.html');
                const termsPath = contactPath.replace('contact.html', 'terms.html');
                const disclaimerPath = contactPath.replace('contact.html', 'disclaimer.html');
                
                const replaceStr = `${navMatchString}
                <a href="${privacyPath}" class="hover:text-[#ff2040] transition duration-200">Privacy</a>
                <a href="${termsPath}" class="hover:text-[#ff2040] transition duration-200">Terms</a>
                <a href="${disclaimerPath}" class="hover:text-[#ff2040] transition duration-200">Disclaimer</a>`;

                if (!content.includes(`href="${privacyPath}" class="hover:text-[#ff2040]`)) {
                    content = content.replace(navMatchString, replaceStr);
                    fs.writeFileSync(fullPath, content, 'utf8');
                    console.log(`Injected extra header links natively into: ${item}`);
                }
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Done script.');
