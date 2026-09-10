// lists.js - Dynamic, authentic USA everyday presets for all 35 specialized tools
// Formatted with concise, slice-friendly strings for crystal-clear readability

const defaultLists = {
    'art-challenges': [
        'Charcoal Sketch',
        'Watercolor Sunset',
        'Palette Knife Oil',
        'Monochrome Ink',
        'Continuous Line',
        'Cyberpunk Concept',
        'Clay Sculpture',
        'Pastel Landscape'
    ],
    'board-game-starter': [
        'Player 1 First',
        'Player 2 First',
        'Player 3 First',
        'Player 4 First',
        'Player 5 First',
        'Player 6 First'
    ],
    'book-club': [
        'Sci-Fi Epic',
        'Mystery Thriller',
        'Historical Fiction',
        'Memoir & Biography',
        'Psychological Drama',
        'Fantasy World',
        'True Crime',
        'Dystopian Classic'
    ],
    'chore-wheel': [
        'Wash Dishes',
        'Take Out Trash',
        'Vacuum Living Room',
        'Wipe Counters',
        'Mop Kitchen Floor',
        'Clean Bathroom',
        'Fold Laundry',
        'Water Houseplants'
    ],
    'classroom-picker': [
        'Liam',
        'Olivia',
        'Noah',
        'Emma',
        'Oliver',
        'Charlotte',
        'James',
        'Amelia',
        'Lucas',
        'Mia',
        'Benjamin',
        'Evelyn'
    ],
    'coding-topics': [
        'REST APIs',
        'GraphQL Queries',
        'Docker Builds',
        'Tailwind Systems',
        'React Hooks',
        'TypeScript Generics',
        'Postgres Indexing',
        'CI/CD Pipelines'
    ],
    'color-picker-wheel': [
        'Ruby Red',
        'Ocean Blue',
        'Emerald Green',
        'Sunshine Gold',
        'Tangerine Orange',
        'Royal Purple',
        'Bubblegum Pink',
        'Charcoal Black',
        'Teal Cyan',
        'Pure White'
    ],
    'country-picker-wheel': [
        'United States',
        'Canada',
        'United Kingdom',
        'Japan',
        'Germany',
        'France',
        'Australia',
        'Brazil',
        'Italy',
        'Spain',
        'Mexico',
        'South Korea'
    ],
    'date-picker-wheel': [
        'Candlelit Dinner',
        'Mini Golf & Arcade',
        'Sunset Picnic',
        'Cook New Recipe',
        'Art Museum Tour',
        'Drive-In Movie',
        'Coffee & Books',
        'Live Comedy Club'
    ],
    'dinner-decider': [
        'Artisan Pizza',
        'Street Tacos',
        'Smash Burgers',
        'Fresh Sushi',
        'Thai Red Curry',
        'Italian Pasta',
        'BBQ Pulled Pork',
        'Chicken Tikka',
        'Chipotle Bowl'
    ],
    'fantasy-draft': [
        'Gridiron Gurus',
        'Touchdown Titans',
        'Blitz Brigade',
        'Endzone Express',
        'Redzone Raiders',
        'Hail Mary Heroes',
        'Pigskin Prowlers',
        'Sack Attack Squad',
        'Playbook Pros',
        'Gridiron Giants'
    ],
    'flag-quiz-picker-wheel': [
        'United States 🇺🇸',
        'United Kingdom 🇬🇧',
        'Canada 🇨🇦',
        'Japan 🇯🇵',
        'France 🇫🇷',
        'Germany 🇩🇪',
        'Brazil 🇧🇷',
        'Australia 🇦🇺',
        'Italy 🇮🇹',
        'Spain 🇪🇸',
        'Mexico 🇲🇽',
        'South Korea 🇰🇷'
    ],
    'image-picker-wheel': [
        'Golden Gate Vista',
        'Yosemite Peaks',
        'NYC Skyline',
        'Grand Canyon Sunset',
        'Pacific Coast Surf',
        'Yellowstone Geyser',
        'Aspen Autumn',
        'Miami Neon Beach'
    ],
    'improv-prompts': [
        'Mars with a Toaster',
        'Bakery Secret Agent',
        'Ancient Rome Tourist',
        'Last Donut Detective',
        'Alien at Coffee Bar',
        'Knight in Elevator',
        'Haunted GPS Navigator',
        'Superhero Interview'
    ],
    'instagram-comment-picker': [
        '@jessica_travels',
        '@alex_visuals',
        '@fitness_mike',
        '@charlotte_bakes',
        '@tech_dan',
        '@creative_sam',
        '@emma_reads',
        '@david_outdoors'
    ],
    'letter-picker-wheel': [
        'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
        'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'
    ],
    'mlb-picker-wheel': [
        'NY Yankees',
        'LA Dodgers',
        'Boston Red Sox',
        'Chicago Cubs',
        'Atlanta Braves',
        'Houston Astros',
        'SF Giants',
        'St. Louis Cardinals',
        'Philadelphia Phillies',
        'San Diego Padres',
        'Texas Rangers',
        'Baltimore Orioles'
    ],
    'movie-night': [
        'The Matrix',
        'Inception',
        'The Dark Knight',
        'Interstellar',
        'Pulp Fiction',
        'Gladiator',
        'Jurassic Park',
        'Forrest Gump',
        'Spirited Away',
        'Back to the Future'
    ],
    'music-practice': [
        'Major Scales',
        'Arpeggio Drills',
        'Metronome Rhythm',
        'Sight Reading Etude',
        'Improv Jam Session',
        'Chord Inversions',
        'Repertoire Solo',
        'Ear Training Intervals'
    ],
    'nba-picker-wheel': [
        'Boston Celtics',
        'LA Lakers',
        'Golden State Warriors',
        'Chicago Bulls',
        'Miami Heat',
        'Denver Nuggets',
        'Milwaukee Bucks',
        'New York Knicks',
        'Dallas Mavericks',
        'Philadelphia 76ers',
        'Phoenix Suns',
        'Oklahoma City Thunder'
    ],
    'nfl-picker-wheel': [
        'Kansas City Chiefs',
        'San Francisco 49ers',
        'Dallas Cowboys',
        'Philadelphia Eagles',
        'Buffalo Bills',
        'Baltimore Ravens',
        'Detroit Lions',
        'Green Bay Packers',
        'Miami Dolphins',
        'Pittsburgh Steelers',
        'Cincinnati Bengals',
        'Houston Texans'
    ],
    'number-picker-wheel': [
        '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
        '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'
    ],
    'outfit-planner': [
        'Denim & Vintage Tee',
        'Blazer & Chinos',
        'Oversized Hoodie',
        'All-Black Minimalist',
        'Linen Shirt & Shorts',
        'Athleisure Tracksuit',
        'Leather Jacket & Denim',
        'Casual Polo & Khakis'
    ],
    'picker-wheel': [
        'Coffee Shop Run',
        'Movie Marathon',
        'Sunny Beach Day',
        'Mountain Hiking',
        'Board Game Night',
        'Art Museum Visit',
        'Cooking Workshop',
        'Weekend Road Trip'
    ],
    'pizza-toppings': [
        'Pepperoni',
        'Fresh Mushrooms',
        'Italian Sausage',
        'Crispy Bacon',
        'Extra Mozzarella',
        'Black Olives',
        'Bell Peppers',
        'Fresh Basil',
        'Hot Honey Drizzle',
        'Jalapeños',
        'Sweet Pineapple',
        'Roasted Garlic'
    ],
    'secret-santa': [
        'Uncle Bob',
        'Aunt Sarah',
        'Cousin Mike',
        'Jessica (Design)',
        'David (Dev)',
        'Grandma Rose',
        'Kevin (Manager)',
        'Emily (Sales)'
    ],
    'state-picker-wheel': [
        'California',
        'Texas',
        'Florida',
        'New York',
        'Pennsylvania',
        'Illinois',
        'Ohio',
        'Georgia',
        'North Carolina',
        'Michigan',
        'Washington',
        'Colorado',
        'Arizona',
        'Virginia',
        'Massachusetts'
    ],
    'streamer-giveaways': [
        'NeonGamer99',
        'PixelQueen',
        'ShadowSniper',
        'TurboViewer',
        'LootGoblin',
        'CosmicSub',
        'RetroVibe',
        'SuperChatHero'
    ],
    'team-picker-wheel': [
        'Team Red Titans',
        'Team Blue Comets',
        'Team Golden Hawks',
        'Team Emerald Vipers',
        'Team Silver Phantoms',
        'Team Crimson Storm'
    ],
    'team-standups': [
        'Alex (Frontend)',
        'Marcus (Backend)',
        'Sarah (Product)',
        'Casey (Design)',
        'Morgan (QA Lead)',
        'David (DevOps)'
    ],
    'travel-destination': [
        'Maui, Hawaii',
        'Tokyo, Japan',
        'Paris, France',
        'Banff, Canada',
        'Rome, Italy',
        'Reykjavik, Iceland',
        'Grand Canyon, USA',
        'Barcelona, Spain',
        'Sydney, Australia'
    ],
    'truth-or-dare': [
        'Truth: Secret Crush',
        'Dare: 15 Pushups',
        'Truth: Most Awkward Moment',
        'Dare: British Accent',
        'Truth: Wildest Dream',
        'Dare: Dance with No Music',
        'Truth: Biggest Phobia',
        'Dare: Show 5th Photo'
    ],
    'workout-roulette': [
        '45s Core Plank',
        '20 Push-Ups',
        '15 Jump Squats',
        '10 Burpees',
        '25 Mountain Climbers',
        '15 Lunges per Leg',
        '30 Jumping Jacks',
        '20 Bicycle Crunches'
    ],
    'writing-prompts': [
        'The Tomorrow Murder',
        'Knock on the Hatch',
        'Memory-Erasing Books',
        'The Backward Clock',
        'The Unlisted Floor',
        'Message from 2085',
        'The Stolen Reflection',
        'The Day Time Paused'
    ],
    'yes-no-picker-wheel': [
        'YES 🟢',
        'NO 🔴',
        'ABSOLUTELY YES ⭐',
        'DEFINITELY NO ❌',
        'MAYBE 🤔',
        'SPIN AGAIN 🔄'
    ]
};

function getListForTool(toolName) {
    if (defaultLists[toolName]) {
        return defaultLists[toolName];
    }
    return ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5', 'Option 6'];
}

// Attach globally
if (typeof window !== 'undefined') {
    window.defaultLists = defaultLists;
    window.getListForTool = getListForTool;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { defaultLists, getListForTool };
}
