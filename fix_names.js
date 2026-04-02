const fs = require('fs');
const path = require('path');

const wheels = [
  { id: 'picker-wheel', names: ['Alice', 'Bob', 'Charlie', 'Dave'] },
  { id: 'team-picker-wheel', names: ['Team 1', 'Team 2', 'Team 3', 'Team 4'] },
  { id: 'yes-no-picker-wheel', names: ['Yes', 'No', 'Maybe', 'Yes', 'No'] },
  { id: 'number-picker-wheel', names: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] },
  { id: 'letter-picker-wheel', names: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] },
  { id: 'country-picker-wheel', names: ['USA', 'Canada', 'UK', 'Australia', 'Germany', 'France', 'Japan'] },
  { id: 'state-picker-wheel', names: ['California', 'Texas', 'Florida', 'New York', 'Illinois', 'Pennsylvania'] },
  { id: 'color-picker-wheel', names: ['Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Purple', 'Pink'] },
  { id: 'image-picker-wheel', names: ['Landscape', 'Portrait', 'Abstract', 'Pop Art', 'Minimalist'] },
  { id: 'date-picker-wheel', names: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
  { id: 'instagram-comment-picker', names: ['@user1', '@user2', '@user3', '@user4', '@user5'] },
  { id: 'mlb-picker-wheel', names: ['Yankees', 'Dodgers', 'Red Sox', 'Cubs', 'Astros', 'Braves'] },
  { id: 'nba-picker-wheel', names: ['Lakers', 'Celtics', 'Warriors', 'Bulls', 'Heat', 'Knicks'] },
  { id: 'nfl-picker-wheel', names: ['Chiefs', '49ers', 'Eagles', 'Patriots', 'Cowboys', 'Packers'] },
  { id: 'flag-quiz-picker-wheel', names: ['🇺🇸 USA', '🇬🇧 UK', '🇨🇦 Canada', '🇯🇵 Japan', '🇧🇷 Brazil'] }
];

for (const wheel of wheels) {
    const file = path.join(__dirname, 'src', 'pages', 'use-cases', wheel.id + ".html");
    let content = fs.readFileSync(file, 'utf8');
    
    // Replace the exact string
    const toFind = 'els.nameInput.value = "Emma\\nLiam\\nOlivia\\nNoah\\nAva\\nWilliam\\nSophia\\nJames";';
    const toReplace = 'els.nameInput.value = "' + wheel.names.join('\\n') + '";';
    content = content.replace(toFind, toReplace);

    fs.writeFileSync(file, content);
}
console.log('Fixed scripts successfully');
