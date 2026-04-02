const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'tools');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

const indexPath = path.join(__dirname, 'public', 'index.html');
const indexContent = fs.readFileSync(indexPath, 'utf8');

const extractTag = (html, openTag, closeTag, startOffset = 0) => {
    const start = html.indexOf(openTag, startOffset);
    if(start === -1) return '';
    const end = html.indexOf(closeTag, start) + closeTag.length;
    return html.substring(start, end);
};

const header = extractTag(indexContent, '<header', '</header>');
const footer = extractTag(indexContent, '<footer', '</footer>');
const customStyles = extractTag(indexContent, '<style>', '</style>');

for (const file of files) {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');
    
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

    // Replace Links to use-cases with absolute tools paths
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
            // Because the newlines may differ, fallback extraction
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

    // Make exactly 8 items in the nameInput
    // find els.nameInput.value = "..."
    const inputMatch = content.match(/els\.nameInput\.value\s*=\s*"([^"]*)";/);
    if (inputMatch) {
        let items = inputMatch[1].split('\\\\n');
        // fallback to \n if \\n didn't work (double escaped string issue)
        if (items.length === 1 && inputMatch[1].includes('\\n')) items = inputMatch[1].split('\\n');
        
        // Remove empty strings
        items = items.filter(i => i.trim() !== '');

        while (items.length < 8) items.push('Option ' + (items.length + 1));
        if (items.length > 8) items = items.slice(0, 8);

        const newString = items.join('\\\\n');
        
        // replace using concatenation explicitly to avoid backtick syntax error during API call
        content = content.replace(inputMatch[0], 'els.nameInput.value = "' + newString + '";');
    }

    // Update spin duration to 14000
    content = content.replace(/let duration = 7000;/g, 'let duration = 14000;');

    fs.writeFileSync(path.join(dir, file), content);
    console.log('Processed tool: /tools/' + file);
}
