const fs = require('fs');
const path = require('path');

const wheels = {
  'picker-wheel': { 
      title: 'Picker Wheel', topic: 'random names, items, or choices', audience: 'friends, families, and professionals', problem: 'making group decisions without bias', 
      b1: 'Universal Text Support', b2: 'Instant Results', b3: 'Group Harmony',
      e1t: 'Restaurant Selection', e1d: 'Stop the endless "Where should we eat?" debate. Just put your favorite spots on the wheel.',
      e2t: 'Chore Assignments', e2d: 'Assign household tasks fairly so no one feels singled out.',
      e3t: 'Topic Selection', e3d: 'Choose conversation topics or meeting agendas randomly to keep things fresh.'
  },
  'team-picker-wheel': { 
      title: 'Team Picker Wheel', topic: 'forming balanced and fair teams', audience: 'coaches, managers, and teachers', problem: 'people picking their friends and creating lopsided teams', 
      b1: 'Fair Skill Distribution', b2: 'Eliminating Favoritism', b3: 'Quick Setup',
      e1t: 'Office Brainstorming', e1d: 'Mix up departments so different minds collaborate on new projects.',
      e2t: 'PE Class Sports', e2d: 'Quickly divide students into two or four teams without the anxiety of being picked last.',
      e3t: 'Trivia Nights', e3d: 'Randomize teams at the pub to ensure no single group dominates the trivia board.'
  },
  'yes-no-picker-wheel': { 
      title: 'Yes No Picker Wheel', topic: 'binary decisions and quick verdicts', audience: 'overthinkers and spontaneous decision-makers', problem: 'experiencing analysis paralysis over small choices', 
      b1: 'Ending Analysis Paralysis', b2: 'Adding Element of Chance', b3: 'Stress Reduction',
      e1t: 'Impulse Purchases', e1d: 'Not sure if you should buy those shoes? Let the wheel decide your fate.',
      e2t: 'Going Out vs Staying In', e2d: 'Torn between a movie night at home or hitting the town? The wheel knows best.',
      e3t: 'Taking that Leap', e3d: 'Need a small push to send that text or apply for that job? Spin for a confident "Yes".'
  },
  'number-picker-wheel': { 
      title: 'Number Picker Wheel', topic: 'generating random digits or sequences', audience: 'gamers, teachers, and lottery players', problem: 'humans are terrible at picking truly random numbers', 
      b1: 'Cryptographic Randomness', b2: 'Custom Number Ranges', b3: 'Visual Excitement',
      e1t: 'Board Game Dice Alternative', e1d: 'Lost the dice? Spin the wheel to get your movement number.',
      e2t: 'Math Quizzes', e2d: 'Generate random numbers for students to multiply or divide on the fly.',
      e3t: 'Giveaway Draws', e3d: 'Assign everyone a number and spin to find the winning ticket.'
  },
  'letter-picker-wheel': { 
      title: 'Letter Picker Wheel', topic: 'random alphabet selection', audience: 'word game enthusiasts and educators', problem: 'always favoring common letters or vowels when guessing', 
      b1: 'Vocabulary Building', b2: 'Unbiased Selection', b3: 'Educational Value',
      e1t: 'Scattergories Starter', e1d: 'Instantly generate the starting letter for your next round of word games.',
      e2t: 'Name Generator', e2d: 'Stuck naming a pet or character? Spin to find a starting letter for inspiration.',
      e3t: 'Spelling Bees', e3d: 'Pick a random letter and challenge students to spell a word starting with it.'
  },
  'country-picker-wheel': { 
      title: 'Country Picker Wheel', topic: 'exploring global nations', audience: 'geography students, travelers, and curious minds', problem: 'getting stuck in a bubble of familiar countries', 
      b1: 'Educational Exploration', b2: 'Travel Inspiration', b3: 'Cultural Variety',
      e1t: 'Next Vacation Spot', e1d: 'Feeling adventurous or planning a hypothetical trip? Let the wheel pick your destination.',
      e2t: 'International Cooking', e2d: 'Challenge yourself to cook a dinner recipe from a randomly selected country.',
      e3t: 'Geography Study', e3d: 'Spin the wheel and test your knowledge of the selected country\'s capital and flag.'
  },
  'state-picker-wheel': { 
      title: 'State Picker Wheel', topic: 'the 50 United States', audience: 'road trippers, trivia buffs, and students', problem: 'forgetting the middle of the country and coastal bias', 
      b1: 'State Capital Practice', b2: 'Road Trip Planning', b3: 'Historical Deep Dives',
      e1t: 'Road Trip Routing', e1d: 'Plan an epic cross-country trip by randomly selecting states to drive through.',
      e2t: 'State Report Assignments', e2d: 'Teachers can use this to fairly assign states to students for historical research.',
      e3t: 'Trivia Challenges', e3d: 'Spin and see who can name the state bird, flower, or capital the fastest.'
  },
  'color-picker-wheel': { 
      title: 'Color Picker Wheel', topic: 'random color palettes and hues', audience: 'artists, designers, and decorators', problem: 'getting stuck using the same familiar color palettes', 
      b1: 'Creative Unblocking', b2: 'Design Inspiration', b3: 'Visual Brainstorming',
      e1t: 'Art Challenges', e1d: 'Challenge yourself to create an entire painting or digital design using only the color rolled.',
      e2t: 'Outfit Planning', e2d: 'Not sure what to wear? Spin the wheel and base your wardrobe around that color.',
      e3t: 'Interior Decorating', e3d: 'Select a bold accent color for a room refresh by letting chance decide.'
  },
  'image-picker-wheel': { 
      title: 'Image Picker Wheel', topic: 'selecting visual themes and concepts', audience: 'photographers, illustrators, and content creators', problem: 'facing a blank canvas without a conceptual starting point', 
      b1: 'Overcoming Blank Canvas Syndrome', b2: 'Portfolio Building', b3: 'Conceptual Variety',
      e1t: 'Daily Drawing Prompts', e1d: 'Use the wheel to decide if today\'s sketch will be a landscape, portrait, or abstract.',
      e2t: 'Photography Expeditions', e2d: 'Go on a walk and only take photos that match the randomly selected theme.',
      e3t: 'Design Sprints', e3d: 'Graphic designers can use this to force themselves to work in a specific aesthetic.'
  },
  'date-picker-wheel': { 
      title: 'Date Picker Wheel', topic: 'days of the week and months', audience: 'planners, organizers, and procrastinators', problem: 'never committing to a specific day to get things done', 
      b1: 'Forced Commitment', b2: 'Scheduling Serendipity', b3: 'Breaking Routines',
      e1t: 'Setting Deadlines', e1d: 'Need to finish a project but keep delaying? Spin to lock in a hard date.',
      e2t: 'Surprise Outings', e2d: 'Pick a random day of the month to take a spontaneous day off or go on a date.',
      e3t: 'Event Planning', e3d: 'Can\'t decide when to host the party? The wheel will settle the debate instantly.'
  },
  'instagram-comment-picker': { 
      title: 'Instagram Comment Picker', topic: 'social media giveaways and raffles', audience: 'influencers, brands, and content creators', problem: 'the impossible task of manually and fairly picking a winner from thousands of comments', 
      b1: 'Absolute Transparency', b2: 'Audience Trust', b3: 'Time Saving',
      e1t: 'Product Giveaways', e1d: 'Load up your top commenters and spin live to show your audience the draw is fair.',
      e2t: 'Follower Shoutouts', e2d: 'Select a random follower to highlight or collaborate with on your page.',
      e3t: 'Q&A Selection', e3d: 'Got hundreds of questions? Let the wheel decide which one you answer on your story.'
  },
  'mlb-picker-wheel': { 
      title: 'MLB Picker Wheel', topic: 'Major League Baseball teams', audience: 'baseball fans and sports bettors', problem: 'deciding which franchise to support or follow this season', 
      b1: 'Sports Randomization', b2: 'Fantasy League Setup', b3: 'Ending Fandom Debates',
      e1t: 'Adopting a Team', e1d: 'New to baseball? Spin the wheel and pledge your loyalty to a random franchise.',
      e2t: 'Fantasy Draft Order', e2d: 'Use MLB teams as a proxy to determine who drafts first in your fantasy league.',
      e3t: 'Game Watching', e3d: 'Not sure which game to tune into on a busy Tuesday night? The wheel decides your viewing schedule.'
  },
  'nba-picker-wheel': { 
      title: 'NBA Picker Wheel', topic: 'National Basketball Association franchises', audience: 'hoops fans and fantasy basketball players', problem: 'bias towards coastal super-teams', 
      b1: 'Exploring Small Markets', b2: 'Fantasy Hoops', b3: 'Betting Challenges',
      e1t: 'NBA 2K Franchise Mode', e1d: 'Spin the wheel to decide which team you will rebuild in your next video game playthrough.',
      e2t: 'Buying Merchandise', e2d: 'Want an obscure, cool basketball jersey? Let the wheel pick the team for you.',
      e3t: 'Playoff Bandwagoning', e3d: 'Your team missed the playoffs? Spin to find out who you are rooting for this post-season.'
  },
  'nfl-picker-wheel': { 
      title: 'NFL Picker Wheel', topic: 'National Football League teams', audience: 'gridiron fans, tailgaters, and armchair quarterbacks', problem: 'the stressful parity of the modern football season', 
      b1: 'Sunday Ticket Decisions', b2: 'Madden Challenges', b3: 'Survivor Pools',
      e1t: 'Survivor Pool Selection', e1d: 'Stuck on who to pick in your weekly survivor pool? Let chance take the wheel.',
      e2t: 'Madden Franchise', e2d: 'Start a new Madden career by letting the wheel dictate which struggling franchise you take over.',
      e3t: 'Jersey Day', e3d: 'Got a massive collection of NFL jerseys? Spin to see which team colors you wear today.'
  },
  'flag-quiz-picker-wheel': { 
      title: 'Flag Quiz Picker Wheel', topic: 'national flags and vexillology', audience: 'geo-guessers, students, and trivia masters', problem: 'memorizing world flags can be tedious and repetitive without gamification', 
      b1: 'Interactive Learning', b2: 'Vexillology Practice', b3: 'Classroom Engagement',
      e1t: 'Pop Quizzes', e1d: 'Show the text and have the student draw the flag, or show a flag and have them guess the country.',
      e2t: 'Trivia Night Rounds', e2d: 'Use the wheel to randomly assign an obscure flag to a team during pub trivia.',
      e3t: 'Geo-Guesser Warmups', e3d: 'Spin for a random country flag to warm up your brain before an intense mapping session.'
  }
};

const generateArticle = (data) => {
    return [
        '<div class="prose max-w-none">',
        '    <p>Every day, individuals and groups are faced with the daunting challenge of making decisions regarding ' + data.topic + '. Whether you are navigating the complexities of a large group dynamic, or simply acting as an individual trying to break free from routine, the burden of choice is a universally recognized psychological hurdle. For ' + data.audience + ', this process can quickly degrade into a frustrating exercise in deliberation, negotiation, and ultimate compromise. We often believe we are making rational choices, but in truth, our selections regarding ' + data.topic + ' are frequently hampered by our own subconscious tendencies and historical preferences. The problem is simple yet profound: ' + data.problem + '.</p>',
        '    <p>Enter the <strong>' + data.title + '</strong>, a state-of-the-art digital randomization mechanism designed specifically to solve this modern predicament. By leveraging cryptographic algorithms within your web browser, this tool ensures absolute neutrality. It strips away the anxiety, the debates, and the inherent friction of choice, replacing it all with a thrilling, gamified experience. Instead of spending twenty minutes arguing in circles, you simply enter your variables, click a button, and watch as fate determines the outcome. This is not just a novelty; it is a fundamental shift in how we approach daily resolutions.</p>',
        '    <h2>The Psychology of the "Quiet Consensus"</h2>',
        '    <p>To understand why the <strong>' + data.title + '</strong> is so profoundly effective, we must delve into the cognitive science behind group dynamics and individual decision-making. Psychologists refer to a phenomenon known as "decision fatigue," a state wherein the quality of our choices deteriorates after a long session of making decisions. When faced with selecting ' + data.topic + ', our brains naturally seek the path of least resistance. This often results in falling back on familiar, safe choices, or conversely, yielding to the loudest, most assertive voice in the room. This dynamic creates a "quiet consensus" where the outcome isn\'t necessarily the best or fairest, but simply the easiest.</p>',
        '    <p>Furthermore, human beings are inherently terrible at generating true randomness. When asked to select a random item, we inadvertently follow patterns dictated by our past experiences. The digital wheel disrupts this flawed human tendency. It introduces a paradigm of "alert accountability" and pure chance. Because the algorithm operates independently of human emotion, ego, and fatigue, the result is accepted by all participants without contention. The sheer unpredictability of where the flapper will stop triggers a small but significant release of dopamine, transforming a mundane administrative task into a captivating micro-event.</p>',
        '    <h2>Why Use a Digital ' + data.title + '?</h2>',
        '    <p>While one could theoretically flip a coin or draw names from a physical hat, the digital implementation of the ' + data.title + ' provides several unparalleled advantages that cater directly to the needs of a modern, fast-paced society. By utilizing a sophisticated physics engine rendering to an HTML5 canvas, the user experience is both seamless and visually engaging.</p>',
        '    <h3>1. ' + data.b1 + '</h3>',
        '    <p>One of the primary benefits of this specific tool is its ability to facilitate ' + data.b1 + '. In scenarios where manual selection methods are prone to accusations of bias or statistical clustering, our algorithmic approach guarantees an impeccably even distribution of probability. Every single slice on the wheel corresponds to an exact arc mathematically derived from the total number of entries. This means that whether you have two options or two hundred, the integrity of the randomized outcome remains mathematically perfect.</p>',
        '    <h3>2. ' + data.b2 + '</h3>',
        '    <p>The ' + data.title + ' also excels in ' + data.b2 + '. Traditional methods of generating randomized results are often slow, cumbersome, and prone to human error—such as losing a slip of paper or forgetting a participant. A digital interface retains all inputs perfectly. You can paste massive lists directly from a spreadsheet, shuffle them instantly, and sort them alphabetically with a single click. The reduction in friction allows for a much smoother, uninterrupted workflow, completely eliminating the setup time usually associated with physical randomization tools.</p>',
        '    <h3>3. ' + data.b3 + '</h3>',
        '    <p>Finally, we cannot overlook the psychological impact of ' + data.b3 + '. When the wheel begins to spin, the accompanying auditory ticking and the rapid cascade of colors command the attention of everyone watching. This shared focal point creates a momentary sense of unity and suspense. When the wheel gradually slows down and the winner is announced with a burst of celebratory confetti, the collective tension is resolved in a highly satisfying manner. This gamification element is proven to increase morale, engagement, and overall satisfaction with the resulting decision.</p>',
        '    <h2>Step-by-Step: Implementing the Wheel in Your Routine</h2>',
        '    <p>Integrating the <strong>' + data.title + '</strong> into your daily operations or personal life does not require any technical expertise. The interface has been meticulously designed to be intuitive and accessible across all devices, from oversized desktop monitors to pocket-sized mobile phones. Follow this comprehensive workflow to maximize your efficiency:</p>',
        '    <ol>',
        '        <li><strong>Prepare your input data:</strong> Gather the list of variables you wish to randomize. This could be plain text, numbers, or specific identifiers related to ' + data.topic + '. Ensure that each distinct entry is placed on its own line within the input area.</li>',
        '        <li><strong>Load and Customize:</strong> Navigate to the web application. You will notice the wheel instantly updates in real-time as you modify the text. Utilize the "Shuffle" button to pre-randomize the order of the slices, adding an extra layer of unpredictable entropy.</li>',
        '        <li><strong>The Grand Spin:</strong> Once your parameters are set, verify that the sound is turned on to experience the full audiovisual effect. Click the massive, centrally located "SPIN!" button. Watch as the high-performance rendering engine simulates realistic momentum and friction.</li>',
        '        <li><strong>Review and Manage History:</strong> Upon completion, a celebratory modal will explicitly state the chosen outcome. You can optionally select "Remove Winner" to delete that specific entry from the pool, ensuring they are not selected twice in quick succession. To view a comprehensive log of past results, simply click the "History" button.</li>',
        '    </ol>',
        '    <h2>Creative Use Cases for the ' + data.title + '</h2>',
        '    <p>While the primary function of the wheel is self-evident, its versatility allows it to be adapted for a multitude of highly specific and creative scenarios. Below are three expertly curated implementations that demonstrate the true potential of this randomized selection tool.</p>',
        '    <h3>1. ' + data.e1t + '</h3>',
        '    <p>' + data.e1d + ' By externalizing the decision-making process to an impartial algorithm, you completely remove the social friction and anxiety normally associated with this task. Everyone agrees to abide by the verdict of the wheel, ensuring a swift and amicable resolution that pleases the group dynamic.</p>',
        '    <h3>2. ' + data.e2t + '</h3>',
        '    <p>' + data.e2d + ' This implementation introduces a layer of gamified excitement to what would otherwise be a tedious or stressful situation. Participants are more likely to accept their assigned task or outcome when they perceive the selection mechanism to be utterly transparent and completely devoid of human manipulation.</p>',
        '    <h3>3. ' + data.e3t + '</h3>',
        '    <p>' + data.e3d + ' Whether used in an educational environment to stimulate unexpected learning paths or in a recreational setting to break through a creative block, the randomized output forces the user to adapt to unforeseen circumstances. It promotes cognitive flexibility and lateral thinking, proving that sometimes the best results come from relinquishing control.</p>',
        '    <h2>Best Practices for Reducing Anxiety and Maximizing Fun</h2>',
        '    <p>Whenever you introduce an element of chance, there is a possibility of inducing mild anxiety, especially if the stakes of the spin are perceived to be high. To optimize the user experience and ensure the ' + data.title + ' remains a source of joy rather than stress, consider implementing a few best practices. Always ensure that every potential outcome placed on the wheel is an acceptable result. Do not put an option on the board if its selection would cause genuine distress. If utilizing the wheel in a corporate or classroom environment, establish clear rules beforehand: the wheel\'s decision is final, but participants always retain a "pass" or "veto" if an outcome fundamentally compromises their well-being. By establishing these psychological safety nets, the spin remains entirely positive.</p>',
        '    <h2>Final Thoughts on Embracing the Unknown</h2>',
        '    <p>In conclusion, the <strong>' + data.title + '</strong> represents a brilliant synthesis of complex mathematical probability and accessible user interface design. It transcends its simple appearance, functioning as a powerful mediator, an administrative assistant, and an engine of spontaneity. In an era where we are constantly bombarded with choices and paralyzed by the burden of constant optimization, there is profound liberation in surrendering to the chaotic beauty of an unbiased spin. The next time you find yourself deadlocked over ' + data.topic + ', step back, take a deep breath, and let the wheel decide.</p>',
        '</div>'
    ].join('\n');
};

for (const key in wheels) {
    const data = wheels[key];
    const file = path.join(__dirname, 'src', 'pages', 'use-cases', key + '.html');
    if (!fs.existsSync(file)) continue;
    let content = fs.readFileSync(file, 'utf8');
    
    // Regex matches from '<div class="prose max-w-none">' up to exactly before the '</div>' that closes it
    const regex = /<div class="prose max-w-none">[\s\S]*?<\/div>(\s*<\/div>\s*<\/main>)/;
    
    if (regex.test(content)) {
        let newArticle = generateArticle(data) + "$1";
        content = content.replace(regex, newArticle);
        
        fs.writeFileSync(file, content);
        console.log(`Successfully updated ${key}.html`);
    } else {
        console.error('Regex failed for ' + key);
    }
}
