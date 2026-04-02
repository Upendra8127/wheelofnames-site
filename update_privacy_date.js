const fs = require('fs');
const filePath = 'c:\\Users\\Upendra Yadav\\Desktop\\wheel -newupdated\\privacy-policy.html';
let content = fs.readFileSync(filePath, 'utf8');

const regex = /(<h1[^>]*>[\s\S]*?<\/h1>)/;
const dateHtml = `\n        <p class="text-sm text-gray-500 dark:text-gray-400 mb-8 font-medium">Last Updated: April 02, 2026</p>`;

content = content.replace(regex, `$1${dateHtml}`);

fs.writeFileSync(filePath, content);
console.log("Updated privacy-policy.html with last updated date!");
