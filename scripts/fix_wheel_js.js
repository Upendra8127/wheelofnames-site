const fs = require('fs');
const path = require('path');

const toolsDir = path.join(__dirname, 'tools');
let fixCount = 0;

fs.readdirSync(toolsDir).forEach(file => {
    if (file.endsWith('.html')) {
        const filePath = path.join(toolsDir, file);
        let content = fs.readFileSync(filePath, 'utf8');

        // The issue is: els.nameInput.value = 'Something\nSomething\nSomething';
        // We'll replace it with backticks: els.nameInput.value = `Something\nSomething...`;
        
        let changed = false;

        // A robust fix: find:
        // els.nameInput.value = '
        // ...
        // '; }
        // We can replace the single quotes with backticks.
        content = content.replace(/(els\.nameInput\.value = )'([\s\S]*?)'(; })/g, (match, prefix, inner, suffix) => {
            changed = true;
            return prefix + "`" + inner + "`" + suffix;
        });

        // There might also be string splits that got ruined:
        // names = els.nameInput.value.split('\n') might have become .split('
        // ')
        content = content.replace(/value\.split\('([^']+)'\)/g, (match, sep) => {
            if (sep.includes('\n')) {
                changed = true;
                return "value.split('\\n')";
            }
            return match;
        });

        content = content.replace(/names\.join\('([^']+)'\)/g, (match, sep) => {
            if (sep.includes('\n')) {
                changed = true;
                return "names.join('\\n')";
            }
            return match;
        });

        if (changed) {
            fs.writeFileSync(filePath, content, 'utf8');
            fixCount++;
            console.log("Fixed JS syntax in " + file);
        }
    }
});

console.log("Fixed " + fixCount + " tool pages.");
