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

htmlFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let modified = false;
    
    const relativeTo = (target) => {
        let rel = path.relative(path.dirname(file), path.join(projectRoot, target)).replace(/\\/g, '/');
        // If it starts with a letter (e.g. index.html), append ./ to make it an explicit relative link although not strictly necessary. 
        // We'll leave it as is, path.relative is fine.
        return rel;
    };

    const links = {
        'Home': relativeTo('public/index.html'),
        'Blog': relativeTo('src/pages/info/blog.html'),
        'FAQ': relativeTo('src/pages/info/faq.html'),
        'Contact Us': relativeTo('src/pages/info/contact.html'),
        'Contact': relativeTo('src/pages/info/contact.html'),
        'Privacy Policy': relativeTo('src/pages/info/privacy.html'),
        'Privacy': relativeTo('src/pages/info/privacy.html'),
        'Terms & Conditions': relativeTo('src/pages/info/terms.html'),
        'Terms': relativeTo('src/pages/info/terms.html'),
        'Disclaimer': relativeTo('src/pages/info/disclaimer.html'),
        'Back to Wheel': relativeTo('public/index.html'),
    };

    content = content.replace(/<a([^>]*)>([\s\S]*?)<\/a>/gi, (match, attributes, text) => {
        const trimmedText = text.trim();
        let targetHref = null;
        
        if (links[trimmedText]) {
            targetHref = links[trimmedText];
        } else if (trimmedText === 'Read Guide →' || trimmedText === 'Read Guide &rarr;') {
            const hrefMatch = attributes.match(/href="([^"]*)"/);
            if (hrefMatch) {
                const basename = hrefMatch[1].substring(hrefMatch[1].lastIndexOf('/') + 1);
                targetHref = relativeTo('src/pages/use-cases/' + basename);
            }
        } else if (trimmedText.includes('wheelofnames-usa.com') || trimmedText.includes('main wheel generator') || trimmedText.includes('wheel of exercises to guide your training')) {
             // For cases where there's inline text with links pointing to index.html
             targetHref = relativeTo('public/index.html');
        }

        if (targetHref) {
            let newAttributes = attributes;
            if (newAttributes.match(/href="[^"]*"/)) {
                newAttributes = newAttributes.replace(/href="[^"]*"/, `href="${targetHref}"`);
            } else {
                newAttributes += ` href="${targetHref}"`;
            }
            if (newAttributes !== attributes) {
                modified = true;
                return `<a${newAttributes}>${text}</a>`;
            }
        }
        return match;
    });

    if (modified) {
        fs.writeFileSync(file, content, 'utf8');
        console.log(`Updated paths in ${file.replace(projectRoot, '')}`);
    }
});

console.log('Finished updating HTML files.');
