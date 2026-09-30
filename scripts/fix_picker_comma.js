const fs = require('fs');
let content = fs.readFileSync('tools/picker-wheel.html', 'utf8');
content = content.replace(/,\s*,/g, ',');
fs.writeFileSync('tools/picker-wheel.html', content, 'utf8');
console.log('Fixed picker-wheel.html commas');
