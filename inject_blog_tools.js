const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const indexHtml = fs.readFileSync(path.join(projectRoot, 'public', 'index.html'), 'utf8');
const blogHtmlPath = path.join(projectRoot, 'src', 'pages', 'info', 'blog.html');

// 1. Extract tools
// We look for the mega-menu tools pattern
// <a href="../tools/art-challenges.html" ...><span class="text-lg">🎨</span> <span>Art Challenges</span></a>
const regex = /<a href="\.\.\/\.\.\/\.\.\/tools\/([a-z0-9-]+)\.html"[^>]*><span class="text-lg">(.*?)<\/span> <span>(.*?)<\/span><\/a>/g;
// Wait, in `index.html` (public), the tool paths are `../tools/xxx.html`
const indexRegex = /<a href="\.\.\/tools\/([a-z0-9-]+)\.html"[^>]*><span class="text-lg">(.*?)<\/span> <span>(.*?)<\/span><\/a>/g;

let matches;
const tools = [];
while ((matches = indexRegex.exec(indexHtml)) !== null) {
    tools.push({
        id: matches[1],
        emoji: matches[2],
        name: matches[3]
    });
}
// Also capture `index.html` (Picker Wheel) which is listed differently maybe?
// Let's just create a custom manual one for Picker Wheel if it's missing.
let hasPicker = tools.some(t => t.id === 'picker-wheel');

// Construct the HTML for the blog
const cardsHtml = tools.map(t => {
    return `            <a href="../../../tools/${t.id}.html" class="blog-card bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition duration-300 block hover:shadow-md hover:-translate-y-1">
                <span class="text-4xl block mb-4">${t.emoji}</span>
                <h3 class="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">${t.name}</h3>
                <p class="text-sm text-gray-600 dark:text-gray-300">Spin the wheel for an instant randomized result tailored for ${t.name.toLowerCase()}! A fair and fun way to make choices.</p>
            </a>`;
}).join('\n\n');

// 2. Inject into blog.html
if (fs.existsSync(blogHtmlPath)) {
    let blogContent = fs.readFileSync(blogHtmlPath, 'utf8');
    
    // We need to replace everything inside:
    // <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    // ...
    // </div>
    
    const blockRegex = /(<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">)[\s\S]*?(<\/div>\s*<\/main>)/;
    if (blockRegex.test(blogContent)) {
        blogContent = blogContent.replace(blockRegex, `$1\n${cardsHtml}\n        $2`);
        fs.writeFileSync(blogHtmlPath, blogContent, 'utf8');
        console.log(`Successfully injected ${tools.length} tool cards into blog.html!`);
    } else {
        console.log('Failed to match the grid block in blog.html');
    }
}
