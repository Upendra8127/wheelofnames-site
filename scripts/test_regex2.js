const fs = require('fs');
let c = fs.readFileSync('public/index.html', 'utf8');
const navMatch = c.match(/<a href="([^"]*?contact\.html)"[^>]*>Contact<\/a>/);
if(navMatch) {
    console.log("MATCH0 IS:");
    console.log(navMatch[0]);
    console.log("CONTACTPATH IS:");
    console.log(navMatch[1]);
}
