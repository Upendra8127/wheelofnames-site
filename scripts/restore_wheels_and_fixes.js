const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const toolsDir = path.join(projectRoot, 'tools');
const backupToolsDir = path.join('C:\\Users\\Upendra Yadav\\Desktop\\wheel - Copy', 'tools');

// Restore Wheel Logic
const filesToRestore = [];
if (fs.existsSync(toolsDir)) {
    fs.readdirSync(toolsDir).filter(f => f.endsWith('.html')).forEach(tool => {
        filesToRestore.push({
            live: path.join(toolsDir, tool),
            backup: path.join('C:\\Users\\Upendra Yadav\\Desktop\\wheel - Copy', 'tools', tool)
        });
    });
}
filesToRestore.push({
    live: path.join(projectRoot, 'public', 'index.html'),
    backup: path.join('C:\\Users\\Upendra Yadav\\Desktop\\wheel - Copy', 'public', 'index.html')
});

for (const filePair of filesToRestore) {
    if (fs.existsSync(filePair.live) && fs.existsSync(filePair.backup)) {
        let liveContent = fs.readFileSync(filePair.live, 'utf8');
        const backupContent = fs.readFileSync(filePair.backup, 'utf8');
        
        const scriptMatch = backupContent.match(/<script>([\s\S]*?wheelCanvas\.addEventListener[\s\S]*?)<\/script>\s*<\/body>/);
        if (scriptMatch) {
            let wheelScript = scriptMatch[1];
            const elsMatch = wheelScript.match(/const els = {[\s\S]*/);
            if (elsMatch) {
                const cleanWheelScript = `<script>
        ${elsMatch[0]}
    </script>
</body>`;
                if (!liveContent.includes('wheelCanvas.addEventListener')) {
                    liveContent = liveContent.replace(/<\/body>/, cleanWheelScript);
                    fs.writeFileSync(filePair.live, liveContent, 'utf8');
                    console.log(`Restored wheel logic for ${path.basename(filePair.live)}`);
                }
            }
        }
    }
}

// Fix stray "\n" and body dark classes everywhere
function fixMisc(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            fixMisc(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            // Stray literal \n at start of body
            if (content.includes('\\n<div id="google_translate_element"')) {
                content = content.replace(/\\n<div id="google_translate_element"/g, '\n<div id="google_translate_element"');
                modified = true;
            }

            // Also check for literal \n right after <body...>
            // Like: <body class="...">\n<div...
            // the Regex /<body[^>]*>\\n/g will catch that.
            if (/<body[^>]*>\\n/g.test(content)) {
                content = content.replace(/(<body[^>]*>)\\n/g, '$1\n');
                modified = true;
            }

            // Ensure dark classes are on the body element.
            // Look for body class tag.
            const bodyMatch = content.match(/<body class="([^"]*)"/);
            if (bodyMatch) {
                let classes = bodyMatch[1];
                let changedClasses = false;
                if (!classes.includes('dark:bg-gray-900')) {
                    classes += ' dark:bg-gray-900';
                    changedClasses = true;
                }
                if (!classes.includes('dark:text-gray-100') && !classes.includes('dark:text-white')) {
                    classes += ' dark:text-gray-100';
                    changedClasses = true;
                }
                if (changedClasses) {
                    content = content.replace(/<body class="[^"]*"/, `<body class="${classes}"`);
                    modified = true;
                }
            }

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Fixed misc UI issues in ${fullPath.replace(projectRoot, '')}`);
            }
        }
    }
}

fixMisc(path.join(projectRoot, 'public'));
fixMisc(path.join(projectRoot, 'tools'));
fixMisc(path.join(projectRoot, 'src', 'pages'));

console.log('Restoration complete.');
