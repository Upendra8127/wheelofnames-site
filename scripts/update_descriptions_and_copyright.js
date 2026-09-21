const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const DIR = __dirname;

const descriptions = {
    "Classroom Picker": "Teachers can use this random picker to select students for answering questions or organizing groups without bias. It ensures fair participation and keeps classrooms engaged.",
    "Dinner Decider": "Deciding what to eat shouldn't be a debate. Add your favorite local restaurants to the wheel and let fate decide your next delicious meal.",
    "Streamer Giveaways": "Perfect for Twitch and YouTube creators wanting to randomly select subscribers for giveaways. It guarantees a provably fair selection process for your community.",
    "Team Standups": "Say goodbye to awkward pauses and confusion about who should speak next in your daily Zoom or online meetings. Randomize the speaking order instantly.",
    "Workout Roulette": "Add excitement and variety to your routine by using a wheel of exercises to guide your training sessions. Never have a boring workout again.",
    "Movie Night": "Stop endlessly scrolling through streaming platforms. Input your movie watchlist and spin to instantly settle on tonight's feature presentation.",
    "Board Game Starter": "Every board game night starts better when the first turn is decided fairly. Spin the wheel to determine who goes first without any arguments.",
    "Chore Wheel": "Turn everyday household chores into a fun and fair game. Assign tasks to roommates or family members completely by chance.",
    "Secret Santa": "Planning a holiday gift exchange is now effortless. Let the randomizer assign gift targets fairly for your group festivities.",
    "Travel Destination": "Feeling adventurous and ready to turn your next vacation into a surprise? Let the wheel pick your next exotic getaway or weekend road trip.",
    "Improv Prompts": "Actors and theatre students can use the wheel to instantly generate unpredictable scenarios. Keep your scenes fresh and dynamic.",
    "Book Club Picks": "Resolve your book club's reading debates immediately. Spin to randomly select the next novel from your group's recommendation list.",
    "Fantasy Draft": "The draft order plays a crucial role in shaping the outcome of your fantasy sports league. Randomize the picking order with absolute fairness.",
    "Art Challenges": "Overcome creative blocks by spinning the wheel to discover your next drawing prompt or art style challenge.",
    "Coding Topics": "Can't decide what framework or language to learn next? Let the wheel pick your next side project or study topic.",
    "Music Practice": "Break out of the habit of playing the same familiar pieces. Spin to randomly select scales, songs, or techniques for your practice session.",
    "Truth or Dare": "Take the classic party game to the next level by randomly assigning questions, dares, or players. It adds an unpredictable twist to your gathering.",
    "Writing Prompts": "Face the blank page with confidence. Generate random starting sentences, character traits, or plot twists to ignite your creativity.",
    "Pizza Toppings": "Planning a build-your-own pizza night? Turn it into a fun an unpredictable culinary experience by randomly selecting unconventional toppings.",
    "Outfit Planner": "If your wardrobe is full but you still feel like you have nothing to wear, let the wheel randomly assemble your outfit for the day.",
    "Picker Wheel": "Our universal randomized wheel is perfect for any occasion. Quickly input names, choices, or items to make a fair and unbiased decision.",
    "Team Picker Wheel": "Divide your friends, classmates, or coworkers into perfectly random teams instantly. No more complaints about unfair team stacking.",
    "Yes No Picker Wheel": "Can't make a tough binary decision? Spin the wheel for an instant, random verdict without tossing a coin.",
    "Number Picker Wheel": "Need a random number for a raffle or game? Spin the wheel to generate a digit entirely by chance.",
    "Letter Picker Wheel": "Ideal for word games, brainstorming, or naming ideas starting with a random letter. Let chance decide your next starting character.",
    "Country Picker Wheel": "Looking for a random country for geography study, travel inspiration, or trivia? Spin the wheel and explore the globe.",
    "State Picker Wheel": "Randomly select one of the 50 US States for quizzes, travel games, and educational purposes.",
    "Color Picker Wheel": "Need artistic inspiration for your next design? Spin to randomly select a color palette for your artwork or project.",
    "Image Picker Wheel": "Upload or select a theme and spin to randomly pick an image. Great for photo contests or visual design inspiration.",
    "Date Picker Wheel": "Randomly select a day of the week, a specific date, or a month for your upcoming spontaneous events and plans.",
    "Instagram Comment Picker": "Running a social media giveaway or contest? Fairly and randomly select a winner from your engaged commenters.",
    "MLB Picker Wheel": "Can't decide who to root for this season? Spin for a random Major League Baseball franchise to support.",
    "NBA Picker Wheel": "Pick your next favorite basketball team to follow by spinning our randomized NBA franchise wheel.",
    "NFL Picker Wheel": "Gearing up for Sunday? Let the wheel randomly select an NFL team for you to cheer on.",
    "Flag Quiz Picker Wheel": "Turn learning into a game! Spin to randomly select a country's flag and test your geographic knowledge."
};

function updateIndexHtml() {
    const indexPath = path.join(DIR, 'index.html');
    if (!fs.existsSync(indexPath)) {
        console.log("index.html not found!");
        return;
    }

    let html = fs.readFileSync(indexPath, 'utf-8');
    const dom = new JSDOM(html);
    const document = dom.window.document;

    const cards = document.querySelectorAll('.use-case-card');
    let updatedCount = 0;

    cards.forEach(card => {
        const titleEl = card.querySelector('h3');
        if (!titleEl) return;
        
        let title = titleEl.textContent.trim();
        // The original titles in the HTML might be slightly different than keys in our map.
        // e.g., "Book Club Picks" vs "Book Club", so let's check
        // Also handling things like "MLB Picker Wheel", "Mlb Picker Wheel", etc.
        const key = Object.keys(descriptions).find(k => k.toLowerCase() === title.toLowerCase() || title.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(title.toLowerCase()));

        if (key) {
            const p = card.querySelector('p');
            if (p) {
                p.textContent = descriptions[key];
                updatedCount++;
            }
        } else {
            console.log("No matching description found for:", title);
        }
    });

    console.log(`Updated ${updatedCount} card descriptions in index.html.`);
    
    // Write back the modified HTML. To avoid jsdom formatting issues, 
    // we'll serialize and restore the doctype
    const updatedHtml = "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
    fs.writeFileSync(indexPath, updatedHtml, 'utf-8');
}

function updateCopyrightYears() {
    console.log("Updating copyright years in HTML files...");
    const walkSync = function(dir, filelist) {
        const files = fs.readdirSync(dir);
        filelist = filelist || [];
        files.forEach(function(file) {
            if (fs.statSync(dir + '/' + file).isDirectory()) {
                if (file !== 'node_modules' && file !== '.git' && file !== '.gemini') {
                    filelist = walkSync(dir + '/' + file, filelist);
                }
            }
            else {
                if (file.endsWith('.html') || file.endsWith('.js')) {
                    filelist.push(dir + '/' + file);
                }
            }
        });
        return filelist;
    };

    const files = walkSync(DIR);
    let updatedFiles = 0;
    
    files.forEach(file => {
        let content = fs.readFileSync(file, 'utf-8');
        let changed = false;

        // Replace any "2024" or "2025" near copyright to "2026"
        // Also looking for &copy; 2026 -> &copy; 2026
        // Let's just do a regex that finds 2024 and 2025 in typical footer strings like Copyright 2026, &copy; 2026
        
        const copyrightRegex1 = /(&copy;\s*)(2024|2025)/gi;
        if (copyrightRegex1.test(content)) {
            content = content.replace(copyrightRegex1, '$12026');
            changed = true;
        }

        const copyrightRegex2 = /(Copyright\s*)(2024|2025)/gi;
        if (copyrightRegex2.test(content)) {
            content = content.replace(copyrightRegex2, '$12026');
            changed = true;
        }

        if (changed) {
            fs.writeFileSync(file, content, 'utf-8');
            console.log(`Updated copyright in: ${path.relative(DIR, file)}`);
            updatedFiles++;
        }
    });
    console.log(`Done updating copyrights in ${updatedFiles} files.`);
}

updateIndexHtml();
updateCopyrightYears();
