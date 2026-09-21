const fs = require('fs');
let c = fs.readFileSync('public/index.html', 'utf8');
const navMatch = c.match(/<a href="([^"]*?contact\.html)"[^>]*>Contact<\/a>/);
console.log(navMatch ? 'Matched!' : 'Failed!');
