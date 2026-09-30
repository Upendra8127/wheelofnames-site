const fs = require('fs');
const path = require('path');

const toolsDir = path.resolve(__dirname, '..', 'tools');
const toolFiles = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html') && f !== 'index.html');

// Define categorized clusters for rich contextual cross-linking
const TOOL_CLUSTERS = {
    'classroom-picker': ['team-picker-wheel', 'yes-no-picker-wheel', 'number-picker-wheel', 'letter-picker-wheel', 'writing-prompts'],
    'team-picker-wheel': ['classroom-picker', 'fantasy-draft', 'team-standups', 'nba-picker-wheel', 'nfl-picker-wheel'],
    'yes-no-picker-wheel': ['picker-wheel', 'dinner-decider', 'movie-night', 'truth-or-dare', 'number-picker-wheel'],
    'number-picker-wheel': ['letter-picker-wheel', 'yes-no-picker-wheel', 'classroom-picker', 'team-picker-wheel', 'date-picker-wheel'],
    'letter-picker-wheel': ['number-picker-wheel', 'country-picker-wheel', 'writing-prompts', 'coding-topics', 'state-picker-wheel'],
    'country-picker-wheel': ['flag-quiz-picker-wheel', 'state-picker-wheel', 'travel-destination', 'letter-picker-wheel', 'color-picker-wheel'],
    'state-picker-wheel': ['country-picker-wheel', 'flag-quiz-picker-wheel', 'travel-destination', 'letter-picker-wheel', 'nba-picker-wheel'],
    'flag-quiz-picker-wheel': ['country-picker-wheel', 'state-picker-wheel', 'travel-destination', 'color-picker-wheel', 'board-game-starter'],
    'dinner-decider': ['pizza-toppings', 'movie-night', 'yes-no-picker-wheel', 'date-picker-wheel', 'picker-wheel'],
    'pizza-toppings': ['dinner-decider', 'movie-night', 'yes-no-picker-wheel', 'board-game-starter', 'truth-or-dare'],
    'movie-night': ['dinner-decider', 'pizza-toppings', 'date-picker-wheel', 'truth-or-dare', 'book-club'],
    'truth-or-dare': ['movie-night', 'improv-prompts', 'board-game-starter', 'workout-roulette', 'streamer-giveaways'],
    'team-standups': ['team-picker-wheel', 'coding-topics', 'writing-prompts', 'classroom-picker', 'picker-wheel'],
    'coding-topics': ['team-standups', 'writing-prompts', 'art-challenges', 'board-game-starter', 'classroom-picker'],
    'writing-prompts': ['coding-topics', 'art-challenges', 'improv-prompts', 'book-club', 'classroom-picker'],
    'art-challenges': ['writing-prompts', 'improv-prompts', 'color-picker-wheel', 'image-picker-wheel', 'music-practice'],
    'improv-prompts': ['truth-or-dare', 'art-challenges', 'writing-prompts', 'board-game-starter', 'movie-night'],
    'streamer-giveaways': ['instagram-comment-picker', 'secret-santa', 'picker-wheel', 'image-picker-wheel', 'fantasy-draft'],
    'instagram-comment-picker': ['streamer-giveaways', 'secret-santa', 'picker-wheel', 'image-picker-wheel', 'team-picker-wheel'],
    'secret-santa': ['streamer-giveaways', 'board-game-starter', 'dinner-decider', 'movie-night', 'team-picker-wheel'],
    'board-game-starter': ['truth-or-dare', 'secret-santa', 'movie-night', 'fantasy-draft', 'yes-no-picker-wheel'],
    'fantasy-draft': ['nfl-picker-wheel', 'nba-picker-wheel', 'mlb-picker-wheel', 'team-picker-wheel', 'streamer-giveaways'],
    'nba-picker-wheel': ['nfl-picker-wheel', 'mlb-picker-wheel', 'fantasy-draft', 'state-picker-wheel', 'team-picker-wheel'],
    'nfl-picker-wheel': ['nba-picker-wheel', 'mlb-picker-wheel', 'fantasy-draft', 'state-picker-wheel', 'team-picker-wheel'],
    'mlb-picker-wheel': ['nfl-picker-wheel', 'nba-picker-wheel', 'fantasy-draft', 'state-picker-wheel', 'team-picker-wheel'],
    'color-picker-wheel': ['image-picker-wheel', 'art-challenges', 'flag-quiz-picker-wheel', 'picker-wheel', 'outfit-planner'],
    'image-picker-wheel': ['color-picker-wheel', 'art-challenges', 'streamer-giveaways', 'instagram-comment-picker', 'picker-wheel'],
    'date-picker-wheel': ['dinner-decider', 'movie-night', 'travel-destination', 'outfit-planner', 'yes-no-picker-wheel'],
    'travel-destination': ['country-picker-wheel', 'state-picker-wheel', 'date-picker-wheel', 'movie-night', 'dinner-decider'],
    'chore-wheel': ['workout-roulette', 'outfit-planner', 'team-picker-wheel', 'dinner-decider', 'yes-no-picker-wheel'],
    'workout-roulette': ['chore-wheel', 'outfit-planner', 'music-practice', 'truth-or-dare', 'team-picker-wheel'],
    'outfit-planner': ['date-picker-wheel', 'chore-wheel', 'workout-roulette', 'color-picker-wheel', 'dinner-decider'],
    'book-club': ['writing-prompts', 'movie-night', 'coding-topics', 'art-challenges', 'classroom-picker'],
    'music-practice': ['art-challenges', 'workout-roulette', 'book-club', 'improv-prompts', 'classroom-picker'],
    'picker-wheel': ['yes-no-picker-wheel', 'classroom-picker', 'team-picker-wheel', 'number-picker-wheel', 'dinner-decider']
};

const TOOL_TITLES = {
    'classroom-picker': { emoji: '🏫', name: 'Classroom Picker' },
    'team-picker-wheel': { emoji: '👥', name: 'Team Picker' },
    'yes-no-picker-wheel': { emoji: '⚖️', name: 'Yes No Picker' },
    'number-picker-wheel': { emoji: '🔢', name: 'Number Picker' },
    'letter-picker-wheel': { emoji: '🔠', name: 'Letter Picker' },
    'country-picker-wheel': { emoji: '🌍', name: 'Country Picker' },
    'state-picker-wheel': { emoji: '🗺️', name: 'US State Picker' },
    'flag-quiz-picker-wheel': { emoji: '🚩', name: 'Flag Quiz Picker' },
    'dinner-decider': { emoji: '🍔', name: 'Dinner Decider' },
    'pizza-toppings': { emoji: '🍕', name: 'Pizza Toppings' },
    'movie-night': { emoji: '🍿', name: 'Movie Night' },
    'truth-or-dare': { emoji: '😜', name: 'Truth or Dare' },
    'team-standups': { emoji: '🗣️', name: 'Team Standups' },
    'coding-topics': { emoji: '💻', name: 'Coding Topics' },
    'writing-prompts': { emoji: '✍️', name: 'Writing Prompts' },
    'art-challenges': { emoji: '🖌️', name: 'Art Challenges' },
    'improv-prompts': { emoji: '🎭', name: 'Improv Prompts' },
    'streamer-giveaways': { emoji: '🎁', name: 'Streamer Giveaways' },
    'instagram-comment-picker': { emoji: '📸', name: 'Instagram Picker' },
    'secret-santa': { emoji: '🎅', name: 'Secret Santa' },
    'board-game-starter': { emoji: '🎲', name: 'Board Game Starter' },
    'fantasy-draft': { emoji: '🏆', name: 'Fantasy Draft' },
    'nba-picker-wheel': { emoji: '🏀', name: 'NBA Picker' },
    'nfl-picker-wheel': { emoji: '🏈', name: 'NFL Picker' },
    'mlb-picker-wheel': { emoji: '⚾', name: 'MLB Picker' },
    'color-picker-wheel': { emoji: '🎨', name: 'Color Picker' },
    'image-picker-wheel': { emoji: '🖼️', name: 'Image Picker' },
    'date-picker-wheel': { emoji: '📅', name: 'Date Decider' },
    'travel-destination': { emoji: '✈️', name: 'Travel Destination' },
    'chore-wheel': { emoji: '🧹', name: 'Chore Wheel' },
    'workout-roulette': { emoji: '🏋️', name: 'Workout Roulette' },
    'outfit-planner': { emoji: '👗', name: 'Outfit Planner' },
    'book-club': { emoji: '📚', name: 'Book Club' },
    'music-practice': { emoji: '🎵', name: 'Music Practice' },
    'picker-wheel': { emoji: '🎯', name: 'Classic Picker' }
};

let injectedCount = 0;

toolFiles.forEach(file => {
    const slug = file.replace(/\.html$/, '');
    const filePath = path.join(toolsDir, file);
    let html = fs.readFileSync(filePath, 'utf8');

    // Skip if already injected
    if (html.includes('id="related-wheels-chips"')) return;

    const relatedSlugs = TOOL_CLUSTERS[slug] || ['classroom-picker', 'team-picker-wheel', 'yes-no-picker-wheel', 'number-picker-wheel'];
    
    const chipsHtml = relatedSlugs.map(relSlug => {
        const info = TOOL_TITLES[relSlug] || { emoji: '🎡', name: relSlug };
        return `
            <a href="/tools/${relSlug}" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-xs font-bold text-slate-800 hover:text-indigo-700 transition shadow-2xs">
                <span>${info.emoji}</span> <span>${info.name}</span>
            </a>
        `;
    }).join('');

    const componentHtml = `
        <!-- RELATED DECISION WHEELS QUICK-NAVIGATION CHIPS (HIGH-INTENT SILO LINKING) -->
        <div id="related-wheels-chips" class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-4">
            <div class="bg-gradient-to-r from-slate-50 to-indigo-50/40 rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                <div class="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-800 flex-shrink-0">
                    <span class="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
                    <span>Explore Related Wheels:</span>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    ${chipsHtml}
                    <a href="/tools" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-black text-slate-700 transition">
                        <span>All 35 Tools</span> <span>→</span>
                    </a>
                </div>
            </div>
        </div>
    `;

    // Inject right before the prose section
    const proseHook = '<section class="w-full bg-slate-50';
    if (html.includes(proseHook)) {
        html = html.replace(proseHook, `${componentHtml}\n        ${proseHook}`);
        fs.writeFileSync(filePath, html, 'utf8');
        injectedCount++;
    }
});

console.log(`Successfully injected Related Wheels navigation chips into ${injectedCount} tool pages.`);
