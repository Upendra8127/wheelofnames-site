const fs = require('fs');
const path = require('path');

const toolsDir = path.resolve(__dirname, '..', 'tools');

// Targeted high-volume keyword optimizations matching search intent & competitor rankings for all 35 tools
const TOOL_OPTIMIZATIONS = {
    'state-picker-wheel.html': {
        title: 'Random State Generator – US State Picker Wheel (All 50 States)',
        h1: 'Random State Generator: Spin the US State Picker Wheel',
        desc: 'Free online random state generator! Spin the US state picker wheel to choose a random US state from all 50 states. Perfect for classroom games, trivia, and road trips.'
    },
    'number-picker-wheel.html': {
        title: 'Number Picker Wheel (1 to 100) – Free Random Number Generator Spinner',
        h1: 'Number Picker Wheel: Random Number Generator (1 to 100)',
        desc: 'Spin the free number picker wheel! Pick a random number between 1 and 100 or customize your own number range. 100% fair RNG spinner for raffles, games, and contests.'
    },
    'letter-picker-wheel.html': {
        title: 'Random Letter Generator Wheel – Alphabet Spinner from A to Z [Free]',
        h1: 'Random Letter Generator: Alphabet Picker Wheel (A to Z)',
        desc: 'Free random letter generator wheel! Spin to pick a random letter from the English alphabet (A to Z). Great for Scattergories, word games, and phonics practice.'
    },
    'country-picker-wheel.html': {
        title: 'Random Country Generator Wheel – World Country Picker [All 195 Countries]',
        h1: 'Random Country Generator: Spin to Pick a World Country',
        desc: 'Spin the free random country generator wheel! Randomly pick from all 195 countries worldwide with sound and confetti. Fun for geography quizzes, games, and travel inspiration.'
    },
    'flag-quiz-picker-wheel.html': {
        title: 'Country Flag Quiz Picker Wheel – Random Flag Guessing Game [Free]',
        h1: 'Country Flag Quiz: Random Flag Wheel Guessing Game',
        desc: 'Play the free country flag quiz picker wheel! Spin to get a random world flag and test your geography knowledge with classmates, friends, or family.'
    },
    'yes-no-picker-wheel.html': {
        title: 'Yes or No Picker Wheel – Instant Decision Maker & Coin Toss Spinner',
        h1: 'Yes No Picker Wheel: Instant Random Decision Maker',
        desc: 'Need to decide? Spin the free Yes or No picker wheel! Instant, 100% unbiased yes/no decision spinner with sound effects and confetti celebration. Spin now!'
    },
    'team-picker-wheel.html': {
        title: 'Random Team Generator Wheel – Fair Group & Team Picker [Free Online]',
        h1: 'Random Team Generator: Fair Group & Team Picker Wheel',
        desc: 'Free random team generator wheel! Split people, students, and coworkers into fair, balanced teams and groups in seconds. Perfect for classrooms, sports, and game nights.'
    },
    'classroom-picker.html': {
        title: 'Classroom Name Picker Wheel – Fair Student Selector for Teachers [Free]',
        h1: 'Classroom Name Picker Wheel: Fair Random Student Selector for Teachers',
        desc: 'The #1 random name picker wheel for teachers! Randomly call on students fairly for reading, turns, and classroom activities. Free, fast, and 100% unbiased.'
    },
    'color-picker-wheel.html': {
        title: 'Random Color Generator Wheel – Spin for Colors & Hex Codes [Free]',
        h1: 'Random Color Generator: Spin for Palette & Hex Colors',
        desc: 'Spin the free random color generator wheel! Pick random colors and discover hex codes for art, web design, creative drawing challenges, and craft projects.'
    },
    'date-picker-wheel.html': {
        title: 'Random Date Generator Wheel – Pick a Random Date or Romantic Date Idea',
        h1: 'Random Date Generator: Spin for Dates & Calendar Choices',
        desc: 'Free random date generator wheel! Pick a random date on the calendar, or spin for fun and romantic date night ideas. Fast, fun, and easy to use.'
    },
    'image-picker-wheel.html': {
        title: 'Random Image Generator Wheel – Spin Custom Photos & Image Prompts',
        h1: 'Random Image Generator: Spin Custom Photos & Prompts',
        desc: 'Spin the custom image picker wheel! Upload and spin photos, logos, and images to make visual random decisions for memes, raffles, and design prompts.'
    },
    'nfl-picker-wheel.html': {
        title: 'Random NFL Team Generator Wheel – Spin All 32 NFL Football Teams [Free]',
        h1: 'Random NFL Team Generator: Spin All 32 NFL Football Teams',
        desc: 'Free random NFL team generator! Spin the wheel to pick any of the 32 NFL football teams for fantasy leagues, watch parties, Madden games, and giveaways.'
    },
    'nba-picker-wheel.html': {
        title: 'Random NBA Team Generator Wheel – Spin All 30 NBA Basketball Teams [Free]',
        h1: 'Random NBA Team Generator: Spin All 30 NBA Basketball Teams',
        desc: 'Free random NBA team generator wheel! Spin to randomly pick between all 30 NBA basketball teams for 2K tournaments, fantasy drafts, and fan challenges.'
    },
    'mlb-picker-wheel.html': {
        title: 'Random MLB Team Generator Wheel – Spin All 30 MLB Baseball Teams [Free]',
        h1: 'Random MLB Team Generator: Spin All 30 MLB Baseball Teams',
        desc: 'Free random MLB team generator wheel! Pick from all 30 Major League Baseball teams for brackets, fantasy baseball drafts, and watch parties.'
    },
    'fantasy-draft.html': {
        title: 'Fantasy Draft Order Wheel – Fair Random Pick Order Generator [Live]',
        h1: 'Fantasy Draft Order Wheel: Fair & Transparent Pick Generator',
        desc: 'Generate your fantasy football, basketball, or baseball draft order fairly! Spin the live fantasy draft wheel to determine your league draft slots with total transparency.'
    },
    'picker-wheel.html': {
        title: 'Picker Wheel – Free Online Random Decision Maker & Choice Spinner',
        h1: 'Picker Wheel: Free Online Random Decision Maker & Choice Spinner',
        desc: 'Spin the ultimate free Picker Wheel! Fast, fair, and customizable random choice spinner with sound effects and confetti. Make decisions easily without sign-up.'
    },
    'art-challenges.html': {
        title: 'Random Art Challenge Generator – Drawing Prompts Picker Wheel [Free]',
        h1: 'Random Art Challenge Generator: Spin for Drawing Prompts & Creative Ideas',
        desc: 'Free random art challenge generator wheel! Spin to get inspiring drawing prompts, creative exercises, and art ideas to overcome creative block instantly.'
    },
    'board-game-starter.html': {
        title: 'Who Goes First Picker Wheel – Fair Board Game Turn Decider [Free]',
        h1: 'Who Goes First Wheel: Fair Turn Decider for Board Games',
        desc: 'Stop arguing about who starts! Spin the Who Goes First picker wheel to fairly and randomly choose the starting player for any board game or card match.'
    },
    'book-club.html': {
        title: 'Book Club Picker Wheel – Random Book Selection Spinner [Free]',
        h1: 'Book Club Picker Wheel: Fair & Random Book Selection Generator',
        desc: 'Can\'t decide what book to read next? Spin the free Book Club picker wheel to fairly pick your group\'s next novel, classic, or bestseller without debate.'
    },
    'chore-wheel.html': {
        title: 'Random Chore Wheel – Fair Household Chore Picker for Kids & Roommates',
        h1: 'Random Chore Wheel: Fair Household Task & Chore Picker',
        desc: 'Make chores fun and 100% fair! Spin the random chore wheel to assign cleaning tasks and household duties to kids, roommates, and family members.'
    },
    'coding-topics.html': {
        title: 'Random Coding Project Generator Wheel – Programming Ideas & Topics [Free]',
        h1: 'Random Coding Project Generator: Spin for Hackathon & Coding Ideas',
        desc: 'Beat tutorial hell with the free coding project generator wheel! Spin for creative programming ideas, hackathon topics, and portfolio project inspiration.'
    },
    'dinner-decider.html': {
        title: 'Dinner Decider Wheel – What Should We Eat Tonight? [Spin to Decide]',
        h1: 'Dinner Decider Wheel: Instant "What Should We Eat Tonight?" Picker',
        desc: 'Can\'t agree on dinner? Spin the Dinner Decider wheel to pick pizza, sushi, tacos, burgers, or takeout instantly. 100% unbiased meal decision maker.'
    },
    'improv-prompts.html': {
        title: 'Random Improv Prompt Generator Wheel – Acting & Theater Prompts [Free]',
        h1: 'Random Improv Prompt Generator: Spin for Acting & Comedy Prompts',
        desc: 'Free random improv prompt generator! Spin to get spontaneous acting scenarios, comedy setups, and theater warm-ups for drama classes and rehearsals.'
    },
    'instagram-comment-picker.html': {
        title: 'Instagram Giveaway Picker Wheel – Free Random Comment Winner Selector',
        h1: 'Instagram Giveaway Picker Wheel: Fair Random Winner Generator',
        desc: 'Choose giveaway winners fairly! Spin the Instagram giveaway picker wheel to select random winners transparently with celebratory confetti and sound.'
    },
    'movie-night.html': {
        title: 'Movie Night Picker Wheel – What Movie Should We Watch? [Free Spinner]',
        h1: 'Movie Night Picker Wheel: Spin to Pick What Movie to Watch',
        desc: 'End the scrolling paralysis! Spin the Movie Night picker wheel to choose a random movie across genres, Netflix, or your personal watchlist.'
    },
    'music-practice.html': {
        title: 'Music Practice Wheel – Random Scales, Arpeggios & Etudes Picker [Free]',
        h1: 'Music Practice Wheel: Random Scales, Warm-ups & Etude Generator',
        desc: 'Gamify your music practice! Spin the music practice wheel for random scales, arpeggios, tempo drills, and warmup exercises for any instrument.'
    },
    'outfit-planner.html': {
        title: 'Random Outfit Generator Wheel – Spin for Daily Clothes & Style Ideas',
        h1: 'Random Outfit Generator: Spin to Pick Today\'s Outfit & Style',
        desc: 'Tired of staring at your closet? Spin the random outfit generator wheel to assemble fresh style combinations and eliminate daily wardrobe fatigue.'
    },
    'pizza-toppings.html': {
        title: 'Random Pizza Topping Wheel – Pizza Roulette & Recipe Generator [Free]',
        h1: 'Random Pizza Topping Wheel: Spin for Pizza Roulette & Flavors',
        desc: 'Turn pizza night into an adventure! Spin the random pizza topping wheel for fun ingredient combinations, secret recipes, and family dinner games.'
    },
    'secret-santa.html': {
        title: 'Secret Santa Wheel – Random Holiday Gift Exchange Name Picker [Fair]',
        h1: 'Secret Santa Wheel: Fair Holiday Gift Exchange Generator',
        desc: 'Organize your holiday gift exchange effortlessly! Spin the Secret Santa wheel to assign random gift partners for families, offices, and friend groups.'
    },
    'streamer-giveaways.html': {
        title: 'Streamer Giveaway Wheel – Live Twitch & YouTube Chat Winner Picker [Free]',
        h1: 'Streamer Giveaway Wheel: Live Stream Raffle & Chat Winner Selector',
        desc: 'Engage your Twitch and YouTube viewers! Spin the live streamer giveaway wheel to pick raffle winners with fullscreen presentation and excitement.'
    },
    'team-standups.html': {
        title: 'Scrum Standup Order Wheel – Fair Agile Meeting Speaker Picker [Free]',
        h1: 'Scrum Standup Order Wheel: Fair Daily Agile Meeting Speaker Selector',
        desc: 'Make daily standups faster and more engaging! Spin the Scrum standup wheel to fairly determine the speaking order for your agile engineering team.'
    },
    'travel-destination.html': {
        title: 'Random Travel Destination Wheel – Vacation & Road Trip Trip Decider [Free]',
        h1: 'Random Travel Destination Wheel: Spin to Pick Your Next Vacation',
        desc: 'Where should you travel next? Spin the random travel destination wheel to discover exciting vacation spots, weekend getaways, and road trip routes.'
    },
    'truth-or-dare.html': {
        title: 'Truth or Dare Wheel – Fun Online Party Game Spinner [Free Questions]',
        h1: 'Truth or Dare Wheel: Ultimate Online Party Game Generator',
        desc: 'Play Truth or Dare online! Spin the free Truth or Dare wheel for hilarious questions and exciting dares. Perfect for sleepovers, parties, and icebreakers.'
    },
    'workout-roulette.html': {
        title: 'Workout Roulette Wheel – Random Exercise & HIIT Fitness Spinner [Free]',
        h1: 'Workout Roulette Wheel: Random Exercise & Fitness Challenge Generator',
        desc: 'Break workout monotony! Spin the workout roulette wheel for random bodyweight exercises, HIIT intervals, and fitness challenges with no equipment needed.'
    },
    'writing-prompts.html': {
        title: 'Random Writing Prompt Generator Wheel – Creative Story Starters [Free]',
        h1: 'Random Writing Prompt Generator: Spin for Creative Story Starters',
        desc: 'Overcome writer\'s block instantly! Spin the random writing prompt generator wheel for creative story ideas, character concepts, and plot twists.'
    }
};

let updatedCount = 0;
let breadcrumbFixedCount = 0;

const allToolFiles = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html') && f !== 'index.html');

allToolFiles.forEach(file => {
    const filePath = path.join(toolsDir, file);
    let html = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // 1. Fix HTML Breadcrumb link to /tools (remove /#tools)
    if (html.includes('<a href="/#tools"')) {
        html = html.split('<a href="/#tools"').join('<a href="/tools"');
        breadcrumbFixedCount++;
        changed = true;
    }

    // 2. Apply targeted SEO titles, H1s, and descriptions
    if (TOOL_OPTIMIZATIONS[file]) {
        const opt = TOOL_OPTIMIZATIONS[file];

        // Replace <title>
        const titleRegex = /<title[^>]*>[\s\S]*?<\/title>/i;
        if (titleRegex.test(html)) {
            html = html.replace(titleRegex, `<title>${opt.title}</title>`);
        }

        // Replace meta description
        const descRegex = /<meta\s+name=["']description["']\s+content=["'][^"']*["']/i;
        if (descRegex.test(html)) {
            html = html.replace(descRegex, `<meta name="description" content="${opt.desc}">`);
        }

        // Replace OpenGraph title
        const ogTitleRegex = /<meta\s+property=["']og:title["']\s+content=["'][^"']*["']/i;
        if (ogTitleRegex.test(html)) {
            html = html.replace(ogTitleRegex, `<meta property="og:title" content="${opt.title}">`);
        }

        // Replace Twitter title
        const twitterTitleRegex = /<meta\s+name=["']twitter:title["']\s+content=["'][^"']*["']/i;
        if (twitterTitleRegex.test(html)) {
            html = html.replace(twitterTitleRegex, `<meta name="twitter:title" content="${opt.title}">`);
        }

        // Replace OpenGraph description
        const ogDescRegex = /<meta\s+property=["']og:description["']\s+content=["'][^"']*["']/i;
        if (ogDescRegex.test(html)) {
            html = html.replace(ogDescRegex, `<meta property="og:description" content="${opt.desc}">`);
        }

        // Replace Twitter description
        const twitterDescRegex = /<meta\s+name=["']twitter:description["']\s+content=["'][^"']*["']/i;
        if (twitterDescRegex.test(html)) {
            html = html.replace(twitterDescRegex, `<meta name="twitter:description" content="${opt.desc}">`);
        }

        // Replace H1 tag
        const h1Regex = /<h1[^>]*>[\s\S]*?<\/h1>/i;
        if (h1Regex.test(html)) {
            html = html.replace(h1Regex, `<h1 class="text-3xl md:text-4xl font-bold leading-tight">${opt.h1}</h1>`);
        }

        updatedCount++;
        changed = true;
    }

    if (changed) {
        fs.writeFileSync(filePath, html, 'utf8');
    }
});

console.log(`Phase 2 Execution Complete:`);
console.log(`- Fixed HTML breadcrumb links to /tools across ${breadcrumbFixedCount} files.`);
console.log(`- Fully optimized targeted Titles, Meta Descriptions, and H1s across ${updatedCount} tools (all 35 tools).`);
