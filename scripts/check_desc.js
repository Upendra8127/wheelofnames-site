const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const regex = /<h3 class="[^"]*?text-xl font-bold[^>]*>(.*?)<\/h3>\s*<p class="[^"]*?text-sm text-gray-500[^>]*>([\s\S]*?)<\/p>/g;
let match;
while ((match = regex.exec(content)) !== null) {
    let title = match[1].replace(/<[^>]+>/g, '').trim();
    let desc = match[2].replace(/<[^>]+>/g, '').trim();
    console.log(`TITLE: ${title}\nDESC: ${desc}\n---`);
}
