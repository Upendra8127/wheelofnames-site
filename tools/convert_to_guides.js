const fs = require('fs');
const path = require('path');

const toolsDir = path.join(__dirname, '..', 'tools');
const files = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html'));

files.forEach(file => {
    const filePath = path.join(toolsDir, file);
    let content = fs.readFileSync(filePath, 'utf-8');
    const toolName = file.replace('.html', '');
    
    // 1. Remove the inline script blocks at the bottom, just like we did for index.html
    // Match from <canvas id="confetti-canvas" ... to </body>
    const scriptRegex = /<canvas id="confetti-canvas"[\s\S]*?<\/body>/;
    if (scriptRegex.test(content)) {
        content = content.replace(scriptRegex, '<script type="module" src="../src/js/app.js"></script>\n</body>');
    }
    
    // 2. Remove the actual wheel container and replace it with a Launch button
    // It starts at <div class="w-full max-w-7xl mx-auto flex flex-col-reverse ...
    // and ends before <section class="w-full bg-gray-50 dark:bg-gray-900 py-12 px-4">
    const wheelContainerRegex = /<div class="w-full max-w-7xl mx-auto flex flex-col-reverse lg:flex-row gap-8 items-center lg:items-start">[\s\S]*?<section class="w-full bg-gray-50 dark:bg-gray-900 py-12 px-4">/;
    
    if (wheelContainerRegex.test(content)) {
        const ctaHTML = `
        <div class="w-full max-w-4xl mx-auto flex flex-col items-center justify-center p-8 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800 my-8 shadow-sm">
            <h2 class="text-2xl font-bold text-indigo-700 dark:text-indigo-400 mb-4 text-center">Ready to spin the ${toolName.replace(/-/g, ' ')}?</h2>
            <p class="text-gray-600 dark:text-gray-300 text-center mb-6">Launch our interactive, free digital wheel to get started immediately.</p>
            <a href="/?list=${toolName}" class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-10 rounded-full text-lg shadow-lg transform hover:scale-105 transition-all duration-200">
                🚀 Launch Interactive Wheel
            </a>
        </div>
        <section class="w-full bg-gray-50 dark:bg-gray-900 py-12 px-4">
        `;
        content = content.replace(wheelContainerRegex, ctaHTML);
    }
    
    // 3. The "Explore Ways to Use the Wheel" grid is useless on a specific tool page, 
    // it's better to just leave the article text.
    // The grid is inside <div class="text-center mb-10"> ... <div class="w-full max-w-7xl mx-auto mt-12 mb-12
    // Actually, looking at board-game-starter, there is no grid! It just goes straight into the article:
    // <div class="w-full max-w-7xl mx-auto mt-12 mb-12 bg-white dark:bg-gray-800 p-8 ...
    // Wait, let's look at lines 284-287 of board-game-starter:
    // <div class="text-center mb-10"> <h2 class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">Explore Ways to Use the Wheel</h2> <p class="text-gray-500 dark:text-gray-400">Creative ideas for teachers, teams, and fun.</p> </div>
    // I should remove this generic "Explore Ways..." header if there are no cards.
    const exploreHeaderRegex = /<div class="text-center mb-10">[\s\S]*?<\/div>/;
    if (exploreHeaderRegex.test(content)) {
        content = content.replace(exploreHeaderRegex, '');
    }

    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`Converted ${file}`);
});

console.log('Finished converting all tool pages into guides.');
