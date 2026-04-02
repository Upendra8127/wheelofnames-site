const fs = require('fs');
const path = require('path');

const dir = process.cwd();
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

const indexContent = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');

const extractTag = (html, openTag, closeTag, startOffset = 0) => {
    const start = html.indexOf(openTag, startOffset);
    if(start === -1) return '';
    const end = html.indexOf(closeTag, start) + closeTag.length;
    return html.substring(start, end);
};

const header = extractTag(indexContent, '<header', '</header>');
const footer = extractTag(indexContent, '<footer', '</footer>');
const customStyles = extractTag(indexContent, '<style>', '</style>');

const wheelHtmlStart = indexContent.indexOf('<div class="w-full max-w-7xl mx-auto flex flex-col-reverse');
const spinEnd = indexContent.indexOf('SPIN!</button>', wheelHtmlStart);
const wheelHtmlEnd = indexContent.indexOf('</div>', indexContent.indexOf('</div>', indexContent.indexOf('</div>', spinEnd) + 1) + 1) + 6;
const wheelHtml = indexContent.substring(wheelHtmlStart, wheelHtmlEnd);

const scriptStart = indexContent.lastIndexOf('<script>');
const modalsHtml = indexContent.substring(indexContent.indexOf('<canvas id="confetti-canvas"'), scriptStart);
const wheelScriptTemplate = extractTag(indexContent, '<script>', '</script>', scriptStart);

const namesMap = {
  "classroom-picker.html": "Emma\\nLiam\\nOlivia\\nNoah\\nAva\\nWilliam\\nSophia\\nJames\\nIsabella",
  "dinner-decider.html": "Pizza\\nBurger\\nSushi\\nTacos\\nPasta\\nSalad\\nSteak",
  "streamer-giveaways.html": "Viewer1\\nViewer2\\nViewer3\\nSubscriber_John\\nSpongeBobFan99\\nProGamer123",
  "team-standups.html": "Alice (Frontend)\\nBob (Backend)\\nCharlie (DevOps)\\nDave (Design)\\nEve (PM)",
  "workout-roulette.html": "Push-ups\\nSit-ups\\nJumping Jacks\\nPlank\\nSquats\\nBurpees\\nLunges",
  "movie-night.html": "The Matrix\\nInception\\nInterstellar\\nAvengers\\nSpider-Man\\nJoker",
  "board-game-starter.html": "Monopoly\\nCatan\\nRisk\\nScrabble\\nChess\\nTicket to Ride",
  "chore-wheel.html": "Do the dishes\\nVacuuming\\nDusting\\nTake out trash\\nClean bathroom\\nMow the lawn",
  "secret-santa.html": "John\\nMary\\nPeter\\nSusan\\nBob\\nLinda",
  "travel-destination.html": "Paris\\nTokyo\\nNew York\\nRome\\nLondon\\nBali\\nSydney",
  "improv-prompts.html": "A talking dog\\nTime traveler\\nLost in space\\nAwkward first date\\nJob interview gone wrong",
  "book-club.html": "1984\\nTo Kill a Mockingbird\\nThe Great Gatsby\\nPride and Prejudice\\nDune",
  "fantasy-draft.html": "Team Alpha\\nTeam Beta\\nTeam Gamma\\nTeam Delta\\nTeam Epsilon",
  "art-challenges.html": "Draw a portrait\\nPaint a landscape\\nSketch a sci-fi city\\nDesign a logo\\nCreate a character",
  "coding-topics.html": "React\\nNode.js\\nPython\\nDocker\\nGraphQL\\nMachine Learning",
  "music-practice.html": "Scales\\nArpeggios\\nSight reading\\nRepertoire piece 1\\nRepertoire piece 2",
  "truth-or-dare.html": "Truth\\nDare",
  "writing-prompts.html": "A mysterious letter arrives\\nThe world ends tomorrow\\nYou wake up with a superpower",
  "pizza-toppings.html": "Pepperoni\\nMushrooms\\nOnions\\nSausage\\nBacon\\nExtra Cheese",
  "outfit-planner.html": "Casual\\nFormal\\nSporty\\nVintage\\nStreetwear"
};

const ignored = ['index.html', 'blog.html', 'faq.html', 'contact.html', 'privacy.html', 'terms.html', 'disclaimer.html'];

for (const file of files) {
    if (ignored.includes(file)) continue;

    let content = fs.readFileSync(path.join(dir, file), 'utf8');
    
    const fHStart = content.indexOf('<header');
    if (fHStart !== -1) content = content.substring(0, fHStart) + header + content.substring(content.indexOf('</header>') + 9);

    const fFStart = content.indexOf('<footer');
    if (fFStart !== -1) content = content.substring(0, fFStart) + footer + content.substring(content.indexOf('</footer>') + 9);

    const styleStart = content.indexOf('<style>');
    if (styleStart !== -1) {
        let oldStyleInner = content.substring(styleStart + 7, content.indexOf('</style>'));
        content = content.replace(extractTag(content, '<style>', '</style>'), '<style>\n' + customStyles.substring(7, customStyles.length - 8) + '\n' + oldStyleInner + '\n</style>');
    } else {
        content = content.replace('</head>', '\n' + customStyles + '\n</head>');
    }

    if (!content.includes('Tone.js')) {
        content = content.replace('</head>', '    <script src="https://cdnjs.cloudflare.com/ajax/libs/tone/14.7.77/Tone.js"></script>\n</head>');
    }

    const bodyMatch = content.match(/<body[^>]*>/);
    if (bodyMatch) {
        content = content.replace(bodyMatch[0], '<body class="bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100 flex flex-col min-h-screen">');
    }
    
    const mainMatch = content.match(/<main[^>]*>/);
    if (mainMatch) {
        content = content.replace(mainMatch[0], '<main class="flex-grow flex flex-col items-center justify-start p-4 md:p-8 space-y-8 w-full overflow-hidden">');
    }

    let names = namesMap[file] || "Alice\\nBob\\nCharlie\\nDave";
    const blogDivMatch = content.match(/<div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">/);
    if (blogDivMatch) {
        let placeholderNames = names.replace(/\\n/g, '&#10;');
        let customWheelHtml = wheelHtml.replace('placeholder="Alice&#10;Bob&#10;Charlie&#10;Dave"', `placeholder="${placeholderNames}"`);
        
        content = content.replace(blogDivMatch[0], customWheelHtml + '\n\n<div class="w-full max-w-7xl mx-auto mt-12 mb-12 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">\n');
    }

    let wheelScript = wheelScriptTemplate.replace('els.nameInput.value = "Alice\\nBob\\nCharlie\\nDave\\nEve\\nFrank\\nGrace\\nHeidi";', `els.nameInput.value = "${names}";`);

    const scriptPos = content.lastIndexOf('<script>');
    if (scriptPos !== -1 && scriptPos > content.indexOf('</footer>')) {
        content = content.substring(0, scriptPos) + '\n\n' + modalsHtml + '\n' + wheelScript + '\n</body>\n</html>';
    } else {
        content = content.substring(0, content.indexOf('</body>')) + '\n\n' + modalsHtml + '\n' + wheelScript + '\n</body>\n</html>';
    }

    fs.writeFileSync(path.join(dir, file), content);
    console.log('Processed ' + file);
}
