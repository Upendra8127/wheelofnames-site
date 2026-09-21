const fs = require('fs');
const path = require('path');

const indexFile = path.join(__dirname, 'public', 'index.html');
let indexContent = fs.readFileSync(indexFile, 'utf8');

const wheels = [
  { id: 'picker-wheel', icon: '🎯', title: 'Picker Wheel', desc: 'Use our universal Picker Wheel to randomly select a name, item, or text snippet. It is fast, fair, and fun for all occasions.', names: ['Alice', 'Bob', 'Charlie', 'Dave'] },
  { id: 'team-picker-wheel', icon: '👥', title: 'Team Picker Wheel', desc: 'Divide your friends, class, or coworkers into random teams instantly with our Team Picker Wheel.', names: ['Team 1', 'Team 2', 'Team 3', 'Team 4'] },
  { id: 'yes-no-picker-wheel', icon: '⚖️', title: 'Yes No Picker Wheel', desc: 'Cant make a tough decision? Spin the Yes No Picker Wheel for an instant, random verdict.', names: ['Yes', 'No', 'Maybe', 'Yes', 'No'] },
  { id: 'number-picker-wheel', icon: '🔢', title: 'Number Picker Wheel', desc: 'Need a random number? Spin the Number Picker Wheel to select a digit completely by chance.', names: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] },
  { id: 'letter-picker-wheel', icon: '🔠', title: 'Letter Picker Wheel', desc: 'Spin the Letter Picker Wheel for games, brainstorming, or naming ideas starting with a random letter.', names: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] },
  { id: 'country-picker-wheel', icon: '🌍', title: 'Country Picker Wheel', desc: 'Looking for a travel destination or studying geography? Spin the Country Picker Wheel.', names: ['USA', 'Canada', 'UK', 'Australia', 'Germany', 'France', 'Japan'] },
  { id: 'state-picker-wheel', icon: '📍', title: 'State Picker Wheel', desc: 'Use the State Picker Wheel to randomly select one of the 50 US States for quizzes, travel games, and more.', names: ['California', 'Texas', 'Florida', 'New York', 'Illinois', 'Pennsylvania'] },
  { id: 'color-picker-wheel', icon: '🎨', title: 'Color Picker Wheel', desc: 'Need artistic inspiration? Spin the Color Picker Wheel to select a random color palette.', names: ['Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Purple', 'Pink'] },
  { id: 'image-picker-wheel', icon: '🖼️', title: 'Image Picker Wheel', desc: 'Select a theme and spin the Image Picker Wheel to decide on your next photo, painting, or design project.', names: ['Landscape', 'Portrait', 'Abstract', 'Pop Art', 'Minimalist'] },
  { id: 'date-picker-wheel', icon: '📅', title: 'Date Picker Wheel', desc: 'Spin the Date Picker Wheel to randomly select a day of the week or a month for your upcoming events.', names: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
  { id: 'instagram-comment-picker', icon: '📱', title: 'Instagram Comment Picker', desc: 'Running a social media giveaway? Our Instagram Comment Picker Wheel helps you fairly select a winner.', names: ['@user1', '@user2', '@user3', '@user4', '@user5'] },
  { id: 'mlb-picker-wheel', icon: '⚾', title: 'MLB Picker Wheel', desc: 'Cant decide who to root for? Spin the MLB Picker Wheel for a random Major League Baseball team.', names: ['Yankees', 'Dodgers', 'Red Sox', 'Cubs', 'Astros', 'Braves'] },
  { id: 'nba-picker-wheel', icon: '🏀', title: 'NBA Picker Wheel', desc: 'Pick your next favorite NBA franchise by spinning our random basketball team wheel.', names: ['Lakers', 'Celtics', 'Warriors', 'Bulls', 'Heat', 'Knicks'] },
  { id: 'nfl-picker-wheel', icon: '🏈', title: 'NFL Picker Wheel', desc: 'Gearing up for Sunday? Let the NFL Picker Wheel choose a random football team for you.', names: ['Chiefs', '49ers', 'Eagles', 'Patriots', 'Cowboys', 'Packers'] },
  { id: 'flag-quiz-picker-wheel', icon: '🇺🇳', title: 'Flag Quiz Picker Wheel', desc: 'Turn learning into a game! Spin the Flag Quiz Picker Wheel and guess the corresponding capital or continent.', names: ['🇺🇸 USA', '🇬🇧 UK', '🇨🇦 Canada', '🇯🇵 Japan', '🇧🇷 Brazil'] }
];

let addedHtml = '';
for (const wheel of wheels) {
    addedHtml += `
                     <div class="use-case-card bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition duration-300 flex flex-col">
                        <div class="flex items-center gap-4 mb-4">
                            <span class="text-4xl">${wheel.icon}</span>
                            <h3 class="text-xl font-bold text-gray-900 dark:text-white">${wheel.title}</h3>
                        </div>
                        <p class="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">
                            ${wheel.desc}
                        </p>
                        <a href="../src/pages/use-cases/${wheel.id}.html" class="text-indigo-600 font-bold hover:underline self-start">Read Guide →</a>
                    </div>
`;
}

// Regex to find insertion point safely at the end of the grid list (after the Outfit Planner block)
const regex = /(<a href="\.\.\/src\/pages\/use-cases\/outfit-planner\.html"[^>]*>Read Guide →<\/a>\s*<\/div>\s*)(<\/div>\s*<\/div>\s*<\/section>)/;
if (indexContent.match(regex)) {
    indexContent = indexContent.replace(regex, "$1" + addedHtml + "\n$2");
    fs.writeFileSync(indexFile, indexContent);
    console.log('Successfully added 15 cards to index.html grid!');
} else {
    console.error('Regex did not match. Ensure index.html has outfit-planner.html at the end of the grid.');
}
