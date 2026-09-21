const fs = require('fs');
const jsdom = require("jsdom");
const { JSDOM } = jsdom;
const path = require('path');

const blogPath = path.join(__dirname, 'src', 'pages', 'info', 'blog.html');

const orderedToolIds = [
    'picker-wheel', 'yes-no-picker-wheel', 'number-picker-wheel', 'dinner-decider',
    'secret-santa', 'team-picker-wheel', 'instagram-comment-picker', 'color-picker-wheel',
    'country-picker-wheel', 'date-picker-wheel', 'travel-destination', 'movie-night',
    'classroom-picker', 'streamer-giveaways', 'truth-or-dare', 'chore-wheel',
    'workout-roulette', 'outfit-planner', 'book-club', 'music-practice',
    'pizza-toppings', 'art-challenges', 'writing-prompts', 'coding-topics',
    'improv-prompts', 'team-standups', 'board-game-starter', 'nba-picker-wheel',
    'nfl-picker-wheel', 'mlb-picker-wheel', 'fantasy-draft', 'flag-quiz-picker-wheel',
    'letter-picker-wheel', 'state-picker-wheel', 'image-picker-wheel'
];

if (fs.existsSync(blogPath)) {
    const htmlInfo = fs.readFileSync(blogPath, 'utf8');
    const dom = new JSDOM(htmlInfo);
    const document = dom.window.document;

    // The container of the blog cards
    // In blog.html, the cards are roughly inside a <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    const gridContainer = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3.gap-8');
    
    if (gridContainer) {
        const cards = Array.from(gridContainer.children).filter(child => child.classList.contains('blog-card'));
        
        console.log(`Found ${cards.length} blog cards before sorting.`);
        
        cards.sort((a, b) => {
            let idA = '';
            let idB = '';
            
            // extract id from href="../../../tools/tool-id.html"
            const matchA = a.href.match(/([^/]+)\.html$/);
            if (matchA) idA = matchA[1];
            
            const matchB = b.href.match(/([^/]+)\.html$/);
            if (matchB) idB = matchB[1];
            
            const indexA = orderedToolIds.indexOf(idA);
            const indexB = orderedToolIds.indexOf(idB);
            
            // if an id is not in the array, push it to the end
            const posA = indexA === -1 ? 999 : indexA;
            const posB = indexB === -1 ? 999 : indexB;
            
            return posA - posB;
        });
        
        // Remove all old cards
        cards.forEach(card => gridContainer.removeChild(card));
        
        // Append all cards back in the new sorted order
        cards.forEach(card => gridContainer.appendChild(card));
        
        // Serialize and save
        fs.writeFileSync(blogPath, dom.serialize(), 'utf8');
        console.log(`Successfully reordered blog cards! New top card is: ${cards[0].href}`);
    } else {
        console.error("Could not find grid container in blog.html");
    }
} else {
    console.error("blog.html not found");
}
