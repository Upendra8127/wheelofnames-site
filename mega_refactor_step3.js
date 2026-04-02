const fs = require('fs');
const path = require('path');

const extractTag = (html, openTag, closeTag, startOffset = 0) => {
    const start = html.indexOf(openTag, startOffset);
    if(start === -1) return '';
    const end = html.indexOf(closeTag, start) + closeTag.length;
    return html.substring(start, end);
};

const indexPath = path.join(__dirname, 'public', 'index.html');
const indexContent = fs.readFileSync(indexPath, 'utf8');
const header = extractTag(indexContent, '<header', '</header>');
const footer = extractTag(indexContent, '<footer', '</footer>');

// Fix duration in tools/
const toolsDir = path.join(__dirname, 'tools');
const toolFiles = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html'));
for (const file of toolFiles) {
    let content = fs.readFileSync(path.join(toolsDir, file), 'utf8');
    content = content.replace(/duration = 7000/g, 'duration = 14000');
    fs.writeFileSync(path.join(toolsDir, file), content);
}

// Update Info Files
const infoDir = path.join(__dirname, 'src', 'pages', 'info');
const infoFiles = fs.readdirSync(infoDir).filter(f => f.endsWith('.html'));

for (const file of infoFiles) {
    let content = fs.readFileSync(path.join(infoDir, file), 'utf8');
    
    // Replace Header
    const fHStart = content.indexOf('<header');
    if (fHStart !== -1) {
        content = content.substring(0, fHStart) + header + content.substring(content.indexOf('</header>') + 9);
    }

    // Replace Footer
    const fFStart = content.indexOf('<footer');
    if (fFStart !== -1) {
        content = content.substring(0, fFStart) + footer + content.substring(content.indexOf('</footer>') + 9);
    }

    // Replace Links
    content = content.replace(/\.\.\/src\/pages\/use-cases\/([^"']+)\.html/g, '/tools/$1');
    content = content.replace(/\.\.\/\.\.\/\.\.\/public\/index\.html/g, '/index.html');
    content = content.replace(/\.\.\/\.\.\/info\//g, '/src/pages/info/');

    // Inject Dark Mode / Translate logic into head and body
    if (!content.includes('googleTranslateElementInit')) {
        const dsIndex = indexContent.lastIndexOf('<script>\\n// Dark Mode');
        const endDsIndex = indexContent.indexOf('</script>\\n<script type="text/javascript" src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"></script>') + 128;
        
        let scriptExtract = "";
        if (dsIndex !== -1 && endDsIndex > dsIndex) {
            scriptExtract = indexContent.substring(dsIndex, endDsIndex);
        } else {
            const blockStart = indexContent.indexOf('<script>\\n// Dark Mode Toggle Logic');
            const blockEnd = indexContent.indexOf('cb=googleTranslateElementInit"></script>') + 39;
            if (blockStart !== -1) scriptExtract = indexContent.substring(blockStart, blockEnd);
        }
        
        if (scriptExtract.length > 50) {
            content = content.replace('</head>', '\\n' + scriptExtract + '\\n</head>');
        }
    }
    
    if (!content.includes('google_translate_element')) {
        content = content.replace(/<body([^>]*)>/, '<body$1>\\n<div id="google_translate_element" style="display:none; height:0; width:0; overflow:hidden;"></div>');
    }

    fs.writeFileSync(path.join(infoDir, file), content);
    console.log('Processed info page: /src/pages/info/' + file);
}
