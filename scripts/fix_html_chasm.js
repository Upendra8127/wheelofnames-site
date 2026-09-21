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
            let originalContent = content;

            // 1. Remove ANY stray google_translate_elements or uiScripts caught outside the body
            // Notice: The block from `<script>\n// Dark Mode Toggle Logic` down to `<div id="google_translate_element"...`
            // is all sitting outside the body right now on many pages! Let's pull everything between </head> and <body>
            
            const regexChasm = /<\/head>([\s\S]*?)<body([^>]*)>/i;
            const match = content.match(regexChasm);
            
            if (match && match[1].trim() !== '') {
                const chasmContent = match[1];
                const bodyAttrs = match[2];
                // Strip it from the chasm
                content = content.replace(regexChasm, `</head>\n<body${bodyAttrs}>\n${chasmContent}`);
                console.log(`Relocated rogue HTML from <head>/<body> chasm into <body> for ${item}`);
            }

            // 2. Also strip the OLD duplicate "Dark Mode Toggle Logic" script that is conflicting!
            const oldDarkModeScriptRegex = /<script>\s*\/\/\s*Dark Mode Toggle Logic[\s\S]*?<\/script>/i;
            if (oldDarkModeScriptRegex.test(content)) {
                content = content.replace(oldDarkModeScriptRegex, '');
            }

            // 3. And ensuring mobile menu logic replaces cleanly
            const badMenuRegex = /<script>\s*document\.getElementById\('menu-toggle'\)\.addEventListener\('click'[\s\S]*?<\/script>/i;
            if (badMenuRegex.test(content)) {
                 content = content.replace(badMenuRegex, '');
            }

            // 4. In fix_ui_listeners.js, we injected the UI Listeners perfectly before </body>. Ensure no duplicates.
            const uiListenerRegex = /<!-- Header UI Listeners -->[\s\S]*?<\/script>/gi;
            const uiListenerMatch = content.match(uiListenerRegex);
            if (uiListenerMatch && uiListenerMatch.length > 1) {
                // Keep the last one, remove the rest
                let count = 0;
                content = content.replace(uiListenerRegex, () => {
                    count++;
                    return count === uiListenerMatch.length ? uiListenerMatch[0] : '';
                });
            }

            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
            }
        }
    }
}

htmlDirs.forEach(dir => processHtmlFiles(dir));
console.log('Finished sanitizing HTML DOM hierarchal errors.');
