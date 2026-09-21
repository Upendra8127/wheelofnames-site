const fs = require('fs');

const blog = 'src/pages/info/blog.html';
let content = fs.readFileSync(blog, 'utf8');

content = content.replace(/<\/p>\s*<\/a>/g, '</p>\n                <div class="text-indigo-600 font-bold mt-4 mb-2 group-hover:underline self-start">Open Tool →</div>\n            </a>');

fs.writeFileSync(blog, content, 'utf8');

console.log("Updated blog.html");
