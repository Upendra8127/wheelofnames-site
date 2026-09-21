const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

function fixLoadTimes(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            fixLoadTimes(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            
            if (content.includes('src="//translate.google.com/')) {
                content = content.replace(/src="\/\/translate\.google\.com\//g, 'src="https://translate.google.com/');
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Fixed translation URL in ${fullPath.replace(projectRoot, '')}`);
            }
        }
    }
}

fixLoadTimes(path.join(projectRoot, 'public'));
fixLoadTimes(path.join(projectRoot, 'tools'));
fixLoadTimes(path.join(projectRoot, 'src', 'pages'));

console.log('Finished fixing Google Translate URLs!');
