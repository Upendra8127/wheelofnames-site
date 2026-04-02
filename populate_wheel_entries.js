const fs = require('fs');
const path = require('path');

const defaultsMap = {
    'art-challenges.html': ['Draw a Portrait', 'Paint a Landscape', 'Sketch a Still Life', 'Create Abstract Art', 'Design a Character', 'Draw Hands', 'Use Only Watercolors', 'Inktober Prompt'],
    'board-game-starter.html': ['Monopoly', 'Catan', 'Scrabble', 'Ticket to Ride', 'Risk', 'Clue', 'Chess', 'Checkers'],
    'book-club.html': ['Sci-Fi Novel', 'Historical Fiction', 'Mystery', 'Biography', 'Fantasy', 'Classic Literature', 'Self-Help', 'Poetry'],
    'chore-wheel.html': ['Wash Dishes', 'Vacuum', 'Take Out Trash', 'Do Laundry', 'Clean Bathroom', 'Dust Furniture', 'Mop Floors', 'Water Plants'],
    'classroom-picker.html': ['Student 1', 'Student 2', 'Student 3', 'Student 4', 'Student 5', 'Student 6', 'Student 7', 'Student 8'],
    'coding-topics.html': ['React Hooks', 'CSS Grid', 'NodeJS Streams', 'Python Decorators', 'SQL Joins', 'Machine Learning', 'Docker', 'GraphQL'],
    'color-picker-wheel.html': ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange', 'Pink', 'Cyan'],
    'country-picker-wheel.html': ['USA', 'Canada', 'UK', 'Australia', 'Japan', 'Brazil', 'India', 'Germany'],
    'date-picker-wheel.html': ['Movie Night', 'Dinner', 'Picnic', 'Museum', 'Concert', 'Hiking', 'Cooking Together', 'Bowling'],
    'dinner-decider.html': ['Pizza', 'Burgers', 'Sushi', 'Tacos', 'Pasta', 'Salad', 'Steak', 'Curry'],
    'fantasy-draft.html': ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6', 'Player 7', 'Player 8'],
    'flag-quiz-picker-wheel.html': ['France', 'Italy', 'Spain', 'Mexico', 'South Korea', 'Argentina', 'Egypt', 'South Africa'],
    'image-picker-wheel.html': ['Image Option 1', 'Image Option 2', 'Image Option 3', 'Image Option 4', 'Image Option 5', 'Image Option 6', 'Image Option 7', 'Image Option 8'],
    'improv-prompts.html': ['Job Interview', 'First Date', 'Alien Invasion', 'Lost in the Woods', 'Time Travel', 'Cooking Show', 'Superheroes', 'Ghost Hunting'],
    'instagram-comment-picker.html': ['@user1', '@user2', '@user3', '@user4', '@user5', '@user6', '@user7', '@user8'],
    'letter-picker-wheel.html': ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    'mlb-picker-wheel.html': ['Yankees', 'Dodgers', 'Red Sox', 'Cubs', 'Astros', 'Braves', 'Cardinals', 'Mets'],
    'movie-night.html': ['Action', 'Comedy', 'Horror', 'Romance', 'Sci-Fi', 'Documentary', 'Drama', 'Thriller'],
    'music-practice.html': ['Scales', 'Arpeggios', 'Sight Reading', 'Repertoire', 'Improvisation', 'Ear Training', 'Rhythm', 'Technique'],
    'nba-picker-wheel.html': ['Lakers', 'Celtics', 'Warriors', 'Bulls', 'Heat', 'Nets', 'Suns', 'Bucks'],
    'nfl-picker-wheel.html': ['Patriots', 'Chiefs', 'Cowboys', 'Packers', '49ers', 'Steelers', 'Eagles', 'Ravens'],
    'number-picker-wheel.html': ['1', '2', '3', '4', '5', '6', '7', '8'],
    'outfit-planner.html': ['Casual', 'Formal', 'Sporty', 'Vintage', 'Streetwear', 'Business Basics', 'Boho', 'Chic'],
    'picker-wheel.html': ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5', 'Option 6', 'Option 7', 'Option 8'],
    'pizza-toppings.html': ['Pepperoni', 'Mushrooms', 'Onions', 'Sausage', 'Bacon', 'Extra Cheese', 'Black Olives', 'Green Peppers'],
    'secret-santa.html': ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Hank'],
    'state-picker-wheel.html': ['California', 'Texas', 'Florida', 'New York', 'Illinois', 'Pennsylvania', 'Ohio', 'Georgia'],
    'streamer-giveaways.html': ['VIP Badge', 'Gift Sub', 'Merch Entry', 'Shoutout', 'Discord Role', 'Game Key', 'Custom Emote', 'Song Request'],
    'team-picker-wheel.html': ['Team Alpha', 'Team Beta', 'Team Gamma', 'Team Delta', 'Team Echo', 'Team Foxtrot', 'Team Golf', 'Team Hotel'],
    'team-standups.html': ['Product', 'Engineering', 'Design', 'QA', 'Marketing', 'Sales', 'Support', 'HR'],
    'travel-destination.html': ['Paris', 'Tokyo', 'Rome', 'New York', 'London', 'Bali', 'Dubai', 'Sydney'],
    'truth-or-dare.html': ['Truth: Biggest Fear?', 'Dare: Do 10 pushups', 'Truth: First crush?', 'Dare: Sing a song', 'Truth: Worst habit?', 'Dare: Eat a lemon', 'Truth: Secret talent?', 'Dare: Dance no music'],
    'workout-roulette.html': ['Pushups', 'Squats', 'Plank', 'Lunges', 'Burpees', 'Situps', 'Jumping Jacks', 'High Knees'],
    'writing-prompts.html': ['A magical object', 'A lost letter', 'A secret door', 'A sudden storm', 'A strange encounter', 'A forgotten memory', 'A risky decision', 'A hidden truth'],
    'yes-no-picker-wheel.html': ['Yes', 'No', 'Maybe', 'Definitely', 'Never', 'Ask Again', 'Absolutely', 'Unlikely']
};

const toolsDir = path.join(__dirname, 'tools');
const files = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html'));

files.forEach(file => {
    const filePath = path.join(toolsDir, file);
    let content = fs.readFileSync(filePath, 'utf8');

    // Find custom list for this file, or a default fallback
    const items = defaultsMap[file] || defaultsMap['picker-wheel.html'];
    const dynamicStr = items.join('\\n');

    // The block we want to replace looks like:
    //         // DYNAMIC DEFAULTS
    //         if(els.nameInput && !els.nameInput.value) { els.nameInput.value = `...`; }
    //
    //         setTimeout(() => { updateNames(); resize(); }, 100);
    //     }

    const regex = /\/\/\s*DYNAMIC DEFAULTS[\s\S]*?setTimeout\(\(\)\s*=>\s*\{\s*updateNames\(\);\s*resize\(\);\s*\}\,\s*100\);/;
    
    const replacement = `// DYNAMIC DEFAULTS
        if(els.nameInput && !els.nameInput.value) { els.nameInput.value = \`${dynamicStr}\`; }

        setTimeout(() => { updateNames(); resize(); }, 100);`;

    if (regex.test(content)) {
        content = content.replace(regex, replacement);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated DYNAMIC DEFAULTS in ${file}`);
    } else {
        console.log(`Could not find DYNAMIC DEFAULTS block in ${file}`);
    }
});

console.log('All tools updated with their unique defaults!');