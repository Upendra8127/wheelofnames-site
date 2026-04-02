const fs = require('fs');
let s = fs.readFileSync('generate_wheel_scripts.js', 'utf8');
s = s.replace(/\\`/g, '`');
s = s.replace(/\\\$/g, '$');
fs.writeFileSync('generate_wheel_scripts.js', s);
