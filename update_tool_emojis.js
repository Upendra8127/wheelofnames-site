const fs = require('fs');
const path = require('path');

const emojiMap = {
    "picker-wheel": "🎡",
    "yes-no-picker-wheel": "⚖️",
    "number-picker-wheel": "🔢",
    "dinner-decider": "🍔",
    "secret-santa": "🎅",
    "team-picker-wheel": "👥",
    "instagram-comment-picker": "📸",
    "color-picker-wheel": "🎨",
    "country-picker-wheel": "🌍",
    "date-picker-wheel": "📅",
    "travel-destination": "✈️",
    "movie-night": "🍿",
    "classroom-picker": "🏫",
    "streamer-giveaways": "🎁",
    "truth-or-dare": "😜",
    "chore-wheel": "🧹",
    "workout-roulette": "🏋️",
    "outfit-planner": "👗",
    "book-club": "📚",
    "music-practice": "🎵",
    "pizza-toppings": "🍕",
    "art-challenges": "🖌️",
    "writing-prompts": "✍️",
    "coding-topics": "💻",
    "improv-prompts": "🎭",
    "team-standups": "🗣️",
    "board-game-starter": "🎲",
    "nba-picker-wheel": "🏀",
    "nfl-picker-wheel": "🏈",
    "mlb-picker-wheel": "⚾",
    "fantasy-draft": "🏆",
    "flag-quiz-picker-wheel": "🚩",
    "letter-picker-wheel": "🔠",
    "state-picker-wheel": "🗺️",
    "image-picker-wheel": "🖼️"
};

function walk(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        if (file === 'node_modules' || file.startsWith('.')) continue;
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            walk(filePath, fileList);
        } else if (filePath.endsWith('.html')) {
            fileList.push(filePath);
        }
    }
    return fileList;
}

const allHtmlFiles = walk(__dirname);
let modifiedCount = 0;

for (const file of allHtmlFiles) {
    let content = fs.readFileSync(file, 'utf8');
    const originalContent = content;

    for (const [slug, emoji] of Object.entries(emojiMap)) {
        // Find anchor tags that point to /tools/slug
        const regex = new RegExp(`(<a[^>]*href=["']/tools/${slug}["'][^>]*>)([\\s\\S]*?)(</a>)`, 'g');
        content = content.replace(regex, (match, p1, p2, p3) => {
            // Only replace 🔧 if it exists
            const newP2 = p2.replace('🔧', emoji);
            return p1 + newP2 + p3;
        });
    }

    if (content !== originalContent) {
        fs.writeFileSync(file, content, 'utf8');
        modifiedCount++;
    }
}

console.log(`Successfully updated tool icons to unique emojis in ${modifiedCount} files.`);
