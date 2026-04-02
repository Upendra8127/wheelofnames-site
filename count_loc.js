const fs = require('fs');
const path = require('path');

const dirsToScan = ['public', 'tools', 'src'];
const root = __dirname;

let totalLines = 0;
let fileCount = 0;
const extMap = {};

function countLines(dir) {
    if(!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const full = path.join(dir, item);
        const stat = fs.statSync(full);
        if (stat.isDirectory()) {
            countLines(full);
        } else {
            const ext = path.extname(full);
            if (['.html', '.js', '.css'].includes(ext)) {
                const content = fs.readFileSync(full, 'utf8');
                const lines = content.split('\n').length;
                totalLines += lines;
                fileCount++;
                extMap[ext] = (extMap[ext] || 0) + lines;
            }
        }
    }
}

dirsToScan.forEach(d => countLines(path.join(root, d)));

console.log(`Total Files Scanned: ${fileCount}`);
console.log(`Total Lines of Code: ${totalLines}`);
console.log(`Breakdown:`, extMap);
