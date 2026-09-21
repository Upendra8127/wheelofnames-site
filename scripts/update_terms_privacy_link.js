const fs = require('fs');
const filePath = 'c:\\Users\\Upendra Yadav\\Desktop\\wheel -newupdated\\terms-and-conditions.html';
let content = fs.readFileSync(filePath, 'utf8');

const regex = /(For more detailed information about how we handle privacy, please refer to our\s*)Privacy Policy(, which is incorporated into these Terms by reference\.)/g;

content = content.replace(regex, `$1<a href="/privacy-policy" class="text-[#ff2040] hover:underline">Privacy Policy</a>$2`);

fs.writeFileSync(filePath, content);
console.log("Updated terms-and-conditions.html");
