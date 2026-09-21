const fs = require('fs');
const path = require('path');

const templatePath = path.join(__dirname, 'src', 'pages', 'use-cases', 'classroom-picker.html');
const template = fs.readFileSync(templatePath, 'utf8');

const wheels = [
  { id: 'picker-wheel', icon: '🎯', title: 'Picker Wheel', h1: 'Picker Wheel: The Ultimate Random Name Generator', desc: 'Use our universal Picker Wheel to randomly select a name, item, or text snippet. It is fast, fair, and fun for all occasions.', names: ['Alice', 'Bob', 'Charlie', 'Dave'] },
  { id: 'team-picker-wheel', icon: '👥', title: 'Team Picker Wheel', h1: 'Team Picker Wheel: Fair and Random Team Generator', desc: 'Divide your friends, class, or coworkers into random teams instantly with our Team Picker Wheel.', names: ['Team 1', 'Team 2', 'Team 3', 'Team 4'] },
  { id: 'yes-no-picker-wheel', icon: '⚖️', title: 'Yes No Picker Wheel', h1: 'Yes No Picker Wheel: Let Chance Decide', desc: 'Cant make a tough decision? Spin the Yes No Picker Wheel for an instant, random verdict.', names: ['Yes', 'No', 'Maybe', 'Yes', 'No'] },
  { id: 'number-picker-wheel', icon: '🔢', title: 'Number Picker Wheel', h1: 'Number Picker Wheel: Generate Random Numbers', desc: 'Need a random number? Spin the Number Picker Wheel to select a digit completely by chance.', names: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] },
  { id: 'letter-picker-wheel', icon: '🔠', title: 'Letter Picker Wheel', h1: 'Letter Picker Wheel: Pick a Random Alphabet Letter', desc: 'Spin the Letter Picker Wheel for games, brainstorming, or naming ideas starting with a random letter.', names: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] },
  { id: 'country-picker-wheel', icon: '🌍', title: 'Country Picker Wheel', h1: 'Country Picker Wheel: Choose a Random Country', desc: 'Looking for a travel destination or studying geography? Spin the Country Picker Wheel.', names: ['USA', 'Canada', 'UK', 'Australia', 'Germany', 'France', 'Japan'] },
  { id: 'state-picker-wheel', icon: '📍', title: 'State Picker Wheel', h1: 'State Picker Wheel: Pick a Random US State', desc: 'Use the State Picker Wheel to randomly select one of the 50 US States for quizzes, travel games, and more.', names: ['California', 'Texas', 'Florida', 'New York', 'Illinois', 'Pennsylvania'] },
  { id: 'color-picker-wheel', icon: '🎨', title: 'Color Picker Wheel', h1: 'Color Picker Wheel: Random Color Generator', desc: 'Need artistic inspiration? Spin the Color Picker Wheel to select a random color palette.', names: ['Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Purple', 'Pink'] },
  { id: 'image-picker-wheel', icon: '🖼️', title: 'Image Picker Wheel', h1: 'Image Picker Wheel: Decide on an Image Concept', desc: 'Select a theme and spin the Image Picker Wheel to decide on your next photo, painting, or design project.', names: ['Landscape', 'Portrait', 'Abstract', 'Pop Art', 'Minimalist'] },
  { id: 'date-picker-wheel', icon: '📅', title: 'Date Picker Wheel', h1: 'Date Picker Wheel: Random Date Selector', desc: 'Spin the Date Picker Wheel to randomly select a day of the week or a month for your upcoming events.', names: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
  { id: 'instagram-comment-picker', icon: '📱', title: 'Instagram Comment Picker', h1: 'Instagram Comment Picker: Random Winner Generator', desc: 'Running a social media giveaway? Our Instagram Comment Picker Wheel helps you fairly select a winner.', names: ['@user1', '@user2', '@user3', '@user4', '@user5'] },
  { id: 'mlb-picker-wheel', icon: '⚾', title: 'MLB Picker Wheel', h1: 'MLB Picker Wheel: Random Baseball Team Generator', desc: 'Cant decide who to root for? Spin the MLB Picker Wheel for a random Major League Baseball team.', names: ['Yankees', 'Dodgers', 'Red Sox', 'Cubs', 'Astros', 'Braves'] },
  { id: 'nba-picker-wheel', icon: '🏀', title: 'NBA Picker Wheel', h1: 'NBA Picker Wheel: Random Basketball Team Selector', desc: 'Pick your next favorite NBA franchise by spinning our random basketball team wheel.', names: ['Lakers', 'Celtics', 'Warriors', 'Bulls', 'Heat', 'Knicks'] },
  { id: 'nfl-picker-wheel', icon: '🏈', title: 'NFL Picker Wheel', h1: 'NFL Picker Wheel: Random Football Team Picker', desc: 'Gearing up for Sunday? Let the NFL Picker Wheel choose a random football team for you.', names: ['Chiefs', '49ers', 'Eagles', 'Patriots', 'Cowboys', 'Packers'] },
  { id: 'flag-quiz-picker-wheel', icon: '🇺🇳', title: 'Flag Quiz Picker Wheel', h1: 'Flag Quiz Picker Wheel: Test Your Country Knowledge', desc: 'Turn learning into a game! Spin the Flag Quiz Picker Wheel and guess the corresponding capital or continent.', names: ['🇺🇸 USA', '🇬🇧 UK', '🇨🇦 Canada', '🇯🇵 Japan', '🇧🇷 Brazil'] }
];

for (const wheel of wheels) {
    let content = template;
    
    // Replace Title
    content = content.replace(/<title>.*?<\/title>/, `<title>${wheel.title} - Wheel of Names USA</title>`);
    
    // Replace Meta Description
    content = content.replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${wheel.desc}" />`);
    
    // Replace Icon
    content = content.replace(/<span class="text-5xl">🏫<\/span>/, `<span class="text-5xl">${wheel.icon}</span>`);
    
    // Replace H1
    content = content.replace(/<h1 class="text-3xl md:text-4xl font-bold leading-tight">.*?<\/h1>/, `<h1 class="text-3xl md:text-4xl font-bold leading-tight">${wheel.h1}</h1>`);
    
    // Replace prose block
    const proseStart = content.indexOf('<div class="prose max-w-none">');
    const proseEnd = content.indexOf('</div>\\n            \\n        </div>\\n    </main>');
    if (proseStart !== -1 && proseEnd !== -1) {
        const replacementProse = `<div class="prose max-w-none">\\n    <p class="text-lg leading-relaxed text-gray-700 dark:text-gray-300">\\n        ${wheel.desc}\\n    </p>\\n    <p class="mt-4 text-gray-600 dark:text-gray-400">\\n        Simply enter your list or use the default options, then spin the wheel to get a 100% random, unbiased result. It\\'s fully customizable and works instantly in your browser!\\n    </p>\\n`;
        content = content.substring(0, proseStart) + replacementProse + content.substring(proseEnd);
    } else {
        // Fallback replacement if exact spacing fails
        const fallbackProseEnd = content.indexOf('</div>', content.indexOf('<div class="prose max-w-none">') + 30);
        if (proseStart !== -1 && fallbackProseEnd !== -1) {
             const replacementProse = `<div class="prose max-w-none">\\n    <p class="text-lg leading-relaxed text-gray-700 dark:text-gray-300">\\n        ${wheel.desc}\\n    </p>\\n    <p class="mt-4 text-gray-600 dark:text-gray-400">\\n        Simply enter your list or use the default options, then spin the wheel to get a 100% random, unbiased result. It\\'s fully customizable and works instantly in your browser!\\n    </p>\\n`;
             content = content.substring(0, proseStart) + replacementProse + content.substring(fallbackProseEnd);
        }
    }
    
    // Replace textarea placeholder
    const placeholderFrom = 'placeholder="Emma&#10;Liam&#10;Olivia&#10;Noah&#10;Ava&#10;William&#10;Sophia&#10;James"';
    const placeholderTo = `placeholder="${wheel.names.join('&#10;')}"`;
    content = content.replace(placeholderFrom, placeholderTo);
    
    // Replace els.nameInput.value
    const jsFrom = 'els.nameInput.value = "Emma\\\\nLiam\\\\nOlivia\\\\nNoah\\\\nAva\\\\nWilliam\\\\nSophia\\\\nJames";';
    const jsTo = `els.nameInput.value = "${wheel.names.join('\\\\n')}";`;
    content = content.replace(jsFrom, jsTo);

    fs.writeFileSync(path.join(__dirname, 'src', 'pages', 'use-cases', `${wheel.id}.html`), content);
}
console.log('Successfully generated 15 wheel pages!');
