const fs = require('fs');
const path = require('path');

const DIR = __dirname;

const walkSync = function(dir, filelist) {
    const files = fs.readdirSync(dir);
    filelist = filelist || [];
    files.forEach(function(file) {
        if (fs.statSync(dir + '/' + file).isDirectory()) {
            if (file !== 'node_modules' && file !== '.git' && file !== '.gemini') {
                filelist = walkSync(dir + '/' + file, filelist);
            }
        } else {
            if (file.endsWith('.html')) {
                filelist.push(dir + '/' + file);
            }
        }
    });
    return filelist;
};

const files = walkSync(DIR);
let updatedFiles = 0;

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf-8');
    let original = content;

    // Fix names.join('\n')
    content = content.replace(/names\.join\('\r?\n'\)/g, "names.join('\\n')");
    
    // Fix split('\n')
    content = content.replace(/value\.split\('\r?\n'\)/g, "value.split('\\n')");

    // Fix default names
    const brokenDefaults = /els\.nameInput\.value = 'Alice\r?\nBob\r?\nCharlie\r?\nDave\r?\nEve\r?\nFrank\r?\nGrace\r?\nHeidi';/g;
    content = content.replace(brokenDefaults, "els.nameInput.value = 'Alice\\nBob\\nCharlie\\nDave\\nEve\\nFrank\\nGrace\\nHeidi';");

    if (content !== original) {
        fs.writeFileSync(file, content, 'utf-8');
        updatedFiles++;
    }
});

console.log(`Fixed JS newlines in ${updatedFiles} out of ${files.length} HTML files.`);
