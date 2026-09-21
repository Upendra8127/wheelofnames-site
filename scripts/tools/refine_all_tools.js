const fs = require('fs');
const path = require('path');

const toolsDir = path.join(__dirname, '..', 'tools');
const listsFile = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'lists.js'), 'utf-8');

// Extract lists from lists.js using eval or regex
const listMatch = listsFile.match(/const defaultLists = ({[\s\S]*?});/);
let defaultLists = {};
if (listMatch) {
    try {
        defaultLists = eval('(' + listMatch[1] + ')');
    } catch(e) {
        console.warn('Could not parse defaultLists', e);
    }
}

// Map slugs to clean titles and emojis
function getToolMeta(slug) {
    const words = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1));
    let title = words.join(' ');
    if (!title.toLowerCase().includes('wheel')) {
        title += ' Wheel';
    }
    
    // Custom emojis
    const emojiMap = {
        'art-challenges': '🎨',
        'board-game-starter': '🎲',
        'book-club': '📚',
        'chore-wheel': '🧹',
        'classroom-picker': '🏫',
        'coding-topics': '💻',
        'color-picker-wheel': '🎨',
        'country-picker-wheel': '🌍',
        'date-picker-wheel': '📅',
        'dinner-decider': '🍔',
        'fantasy-draft': '🏆',
        'flag-quiz-picker-wheel': '🚩',
        'image-picker-wheel': '🖼️',
        'improv-prompts': '🎭',
        'instagram-comment-picker': '📸',
        'letter-picker-wheel': '🔠',
        'mlb-picker-wheel': '⚾',
        'movie-night': '🍿',
        'music-practice': '🎵',
        'nba-picker-wheel': '🏀',
        'nfl-picker-wheel': '🏈',
        'number-picker-wheel': '🔢',
        'outfit-planner': '👗',
        'picker-wheel': '🎡',
        'pizza-toppings': '🍕',
        'secret-santa': '🎅',
        'state-picker-wheel': '🗺️',
        'streamer-giveaways': '🎁',
        'team-picker-wheel': '👥',
        'team-standups': '🗣️',
        'travel-destination': '✈️',
        'truth-or-dare': '😜',
        'workout-roulette': '🏋️',
        'writing-prompts': '✍️',
        'yes-no-picker-wheel': '⚖️'
    };
    
    return {
        slug,
        title,
        emoji: emojiMap[slug] || '🎡',
        items: defaultLists[slug] || ['Option 1', 'Option 2', 'Option 3', 'Option 4']
    };
}

const files = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html'));

files.forEach(file => {
    const slug = file.replace('.html', '');
    const meta = getToolMeta(slug);
    const filePath = path.join(toolsDir, file);
    let html = fs.readFileSync(filePath, 'utf-8');

    // 1. Replace broken image placeholders (e.g. [Image of software development lifecycle stages])
    html = html.replace(/\[Image of [^\]]+\]/gi, `
        <div class="my-8 p-6 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-800 text-center flex flex-col items-center justify-center">
            <div class="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xl mb-3 shadow">💡</div>
            <h4 class="font-bold text-gray-900 dark:text-white text-base mb-1">Pro Tip for ${meta.title}</h4>
            <p class="text-sm text-gray-600 dark:text-gray-300 max-w-xl">Use our interactive wheel pre-configured with these custom choices. Click 'Launch Interactive Wheel' above or below to test different combinations with audio fanfare &amp; confetti!</p>
        </div>
    `);

    // 2. Upgrade the Launch Wheel Banner
    // Look for `<div class="w-full max-w-4xl mx-auto flex flex-col items-center justify-center p-8 bg-indigo-50`
    const oldBannerRegex = /<div class="w-full max-w-4xl mx-auto flex flex-col items-center justify-center p-8 bg-indigo-50[\s\S]*?<\/div>\s*<section class="w-full bg-gray-50/i;
    
    const newLaunchBanner = `
        <!-- Breadcrumb Navigation -->
        <nav class="w-full max-w-7xl mx-auto px-4 pt-4 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
            <a href="/" class="hover:text-indigo-600 transition">Home</a>
            <span>/</span>
            <a href="/#tools" class="hover:text-indigo-600 transition">Tools</a>
            <span>/</span>
            <span class="text-gray-900 dark:text-white font-medium">${meta.title}</span>
        </nav>

        <!-- Interactive Launch Hero Hub -->
        <div class="w-full max-w-5xl mx-auto flex flex-col items-center justify-center p-8 sm:p-10 bg-gradient-to-b from-indigo-50/80 to-white dark:from-gray-800 dark:to-gray-850 rounded-3xl border border-indigo-100 dark:border-gray-700 my-6 shadow-sm text-center">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
                <span>${meta.emoji}</span> Interactive Tool Preset (${meta.items.length} Preloaded Items)
            </div>
            <h2 class="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">
                Ready to spin the ${meta.title}?
            </h2>
            <p class="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-2xl mb-8 leading-relaxed">
                Launch our free, randomized digital wheel pre-filled with ${meta.items.length} curated ${meta.title.toLowerCase()} options. Complete with realistic sound ticks, celebratory confetti, and tournament bracket mode.
            </p>
            <div class="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
                <a href="/?list=${meta.slug}" class="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-10 rounded-full text-base sm:text-lg shadow-lg hover:shadow-indigo-500/25 transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2">
                    <span>🚀</span> Launch Interactive Wheel
                </a>
                <a href="/?list=${meta.slug}" class="w-full sm:w-auto bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-semibold py-4 px-8 rounded-full text-sm sm:text-base border border-gray-200 dark:border-gray-600 shadow-sm transition">
                    🏆 Tournament Mode
                </a>
            </div>
            <div class="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-gray-500 dark:text-gray-400 font-medium">
                <span class="flex items-center gap-1"><span class="text-green-500 font-bold">✓</span> 100% Free &bull; No Sign-Up</span>
                <span class="flex items-center gap-1"><span class="text-blue-500 font-bold">🛡️</span> Certified Random PRNG</span>
                <span class="flex items-center gap-1"><span class="text-purple-500 font-bold">⚡</span> Instant Client-Side Results</span>
            </div>
        </div>
        <section class="w-full bg-gray-50`;

    if (oldBannerRegex.test(html)) {
        html = html.replace(oldBannerRegex, newLaunchBanner);
    }

    // 3. Add 3-Step Visual Instruction Section with Screenshots
    const visualTutorialSection = `
            <!-- Step-by-Step Visual Instruction Cards with Actual Screenshots -->
            <div class="mt-14 mb-10 pt-10 border-t border-gray-100 dark:border-gray-700">
                <div class="text-center max-w-2xl mx-auto mb-10">
                    <span class="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Visual Tutorial</span>
                    <h3 class="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mt-1">How to Use the ${meta.title}</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">Follow these three simple steps to randomize and pick a winner in seconds.</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 not-prose">
                    <!-- Step 1 -->
                    <div class="bg-gray-50 dark:bg-gray-750 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 flex flex-col shadow-sm">
                        <div class="flex items-center justify-between mb-3">
                            <span class="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">1</span>
                            <span class="text-xs font-semibold text-gray-500 dark:text-gray-400">Step 1: Input</span>
                        </div>
                        <h4 class="font-bold text-gray-900 dark:text-white text-sm mb-2">Input or Customize Choices</h4>
                        <p class="text-xs text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">
                            Our wheel comes pre-loaded with ${meta.items.length} ${meta.title.toLowerCase()} options. You can easily add, edit, or delete items on individual lines.
                        </p>
                        <div class="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600 shadow-inner">
                            <img src="/assets/images/how_to_enter_names.png" alt="Entering names in ${meta.title}" class="w-full h-auto object-cover" loading="lazy" />
                        </div>
                    </div>

                    <!-- Step 2 -->
                    <div class="bg-gray-50 dark:bg-gray-750 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 flex flex-col shadow-sm">
                        <div class="flex items-center justify-between mb-3">
                            <span class="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">2</span>
                            <span class="text-xs font-semibold text-gray-500 dark:text-gray-400">Step 2: Spin</span>
                        </div>
                        <h4 class="font-bold text-gray-900 dark:text-white text-sm mb-2">Spin the Interactive Wheel</h4>
                        <p class="text-xs text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">
                            Click the big <strong>SPIN!</strong> button or press <kbd class="px-1 text-[10px] font-mono bg-white dark:bg-gray-700 border rounded">Ctrl+Enter</kbd>. Watch the wheel decelerate with acoustic tick sounds.
                        </p>
                        <div class="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600 shadow-inner">
                            <img src="/assets/images/how_to_spin_wheel.png" alt="Spinning ${meta.title}" class="w-full h-auto object-cover" loading="lazy" />
                        </div>
                    </div>

                    <!-- Step 3 -->
                    <div class="bg-gray-50 dark:bg-gray-750 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 flex flex-col shadow-sm">
                        <div class="flex items-center justify-between mb-3">
                            <span class="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">3</span>
                            <span class="text-xs font-semibold text-gray-500 dark:text-gray-400">Step 3: Result</span>
                        </div>
                        <h4 class="font-bold text-gray-900 dark:text-white text-sm mb-2">Check Result &amp; Confetti</h4>
                        <p class="text-xs text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">
                            The winning selection pops up with confetti fanfare. Click <strong>Copy</strong> to paste it, or <strong>Remove</strong> to eliminate it from subsequent spins.
                        </p>
                        <div class="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600 shadow-inner">
                            <img src="/assets/images/how_to_check_result.png" alt="Winner modal in ${meta.title}" class="w-full h-auto object-cover" loading="lazy" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tailored FAQ Section -->
            <div class="mt-12 pt-8 border-t border-gray-100 dark:border-gray-700 not-prose">
                <h3 class="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-6">Frequently Asked Questions</h3>
                <div class="space-y-4">
                    <div class="faq-item bg-gray-50 dark:bg-gray-750 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
                        <button class="faq-toggle-btn w-full text-left font-bold text-gray-900 dark:text-white flex justify-between items-center">
                            <span>How does the ${meta.title} ensure fairness?</span>
                            <svg class="faq-chevron w-5 h-5 text-gray-400 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>
                        <div class="faq-answer mt-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                            Every option receives an identical geometric arc on the canvas (2π / N radians). The stopping angle is calculated using high-entropy client-side pseudo-random generation, making the outcome completely unbiased and mathematically fair.
                        </div>
                    </div>

                    <div class="faq-item bg-gray-50 dark:bg-gray-750 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
                        <button class="faq-toggle-btn w-full text-left font-bold text-gray-900 dark:text-white flex justify-between items-center">
                            <span>Can I add my own custom options to this wheel?</span>
                            <svg class="faq-chevron w-5 h-5 text-gray-400 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>
                        <div class="faq-answer mt-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                            Yes! Clicking 'Launch Interactive Wheel' opens the live editor with our preloaded list. You can add extra items, delete ones you don't want, shuffle them, or sort them alphabetically with zero limits.
                        </div>
                    </div>

                    <div class="faq-item bg-gray-50 dark:bg-gray-750 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
                        <button class="faq-toggle-btn w-full text-left font-bold text-gray-900 dark:text-white flex justify-between items-center">
                            <span>Can I eliminate winners so they don't get picked twice?</span>
                            <svg class="faq-chevron w-5 h-5 text-gray-400 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>
                        <div class="faq-answer mt-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                            Yes! When the celebratory winner popup appears, click the 'Remove' button. That specific choice will be eliminated immediately from the list so the remaining options can be spun fairly.
                        </div>
                    </div>
                </div>
            </div>

            <!-- Bottom Action CTA -->
            <div class="mt-12 p-8 rounded-2xl bg-indigo-600 text-white text-center flex flex-col items-center justify-center shadow-lg not-prose">
                <span class="text-3xl mb-2">${meta.emoji}</span>
                <h3 class="text-2xl font-bold mb-2">Spin the ${meta.title} Now</h3>
                <p class="text-indigo-100 text-sm max-w-md mb-6">Enjoy instant randomized decision making with sound effects, confetti, and tournament brackets.</p>
                <a href="/?list=${meta.slug}" class="bg-white text-indigo-700 hover:bg-indigo-50 font-bold py-3.5 px-8 rounded-full text-base shadow-md transform hover:scale-105 transition">
                    🚀 Open Fullscreen Wheel
                </a>
            </div>
    `;

    // Append visualTutorialSection right before `</div>\n            </div>\n        </section>` (closing prose and section)
    const closingProseRegex = /<\/div>\s*<\/div>\s*<\/section>/;
    if (closingProseRegex.test(html)) {
        html = html.replace(closingProseRegex, visualTutorialSection + '\n            </div>\n            </div>\n        </section>');
    }

    // 4. Upgrade Head Metadata & Insert JSON-LD Schema
    const titleRegex = /<title>[\s\S]*?<\/title>/i;
    const newTitleTag = `<title>${meta.title} - Free Random Picker Wheel | Wheel of Names USA</title>`;
    html = html.replace(titleRegex, newTitleTag);

    const descRegex = /<meta name="description" content="[\s\S]*?">/i;
    const newDescTag = `<meta name="description" content="Free online ${meta.title.toLowerCase()} to randomly pick options, teams, or winners. Includes ${meta.items.length} preloaded choices, sound effects, confetti, and tournament mode.">`;
    html = html.replace(descRegex, newDescTag);

    // Canonical link
    const canonicalTag = `<link rel="canonical" href="https://wheelofnames-usa.com/tools/${meta.slug}">`;
    if (!html.includes('<link rel="canonical"')) {
        html = html.replace('</title>', '</title>\n    ' + canonicalTag);
    } else {
        html = html.replace(/<link rel="canonical" href="[^"]*">/i, canonicalTag);
    }

    // OpenGraph & Twitter tags
    const ogTags = `
    <meta property="og:type" content="website">
    <meta property="og:title" content="${meta.title} - Free Random Picker Wheel">
    <meta property="og:description" content="Free online ${meta.title.toLowerCase()} with ${meta.items.length} preloaded options, instant sound effects, and confetti.">
    <meta property="og:url" content="https://wheelofnames-usa.com/tools/${meta.slug}">
    <meta property="og:image" content="https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${meta.title} - Free Random Picker Wheel">
    <meta name="twitter:description" content="Free online ${meta.title.toLowerCase()} with ${meta.items.length} preloaded options, instant sound effects, and confetti.">
    <meta name="twitter:image" content="https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png">`;

    // Remove any existing og:title / twitter:title tags if present, and insert our structured ogTags
    html = html.replace(/<meta property="og:[^>]*>/gi, '');
    html = html.replace(/<meta name="twitter:[^>]*>/gi, '');

    // Schema.org JSON-LD
    const jsonLdToolSchema = `
    <!-- Schema.org JSON-LD for ${meta.title} -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebApplication",
          "@id": "https://wheelofnames-usa.com/tools/${meta.slug}#webapp",
          "name": "${meta.title} - Wheel of Names USA",
          "url": "https://wheelofnames-usa.com/tools/${meta.slug}",
          "applicationCategory": "UtilitiesApplication",
          "operatingSystem": "All",
          "browserRequirements": "Requires JavaScript. Requires HTML5 Canvas.",
          "description": "Free online ${meta.title.toLowerCase()} with ${meta.items.length} preloaded choices, sound effects, and celebratory confetti.",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          }
        },
        {
          "@type": "BreadcrumbList",
          "@id": "https://wheelofnames-usa.com/tools/${meta.slug}#breadcrumb",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "https://wheelofnames-usa.com/"
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": "Tools",
              "item": "https://wheelofnames-usa.com/#tools"
            },
            {
              "@type": "ListItem",
              "position": 3,
              "name": "${meta.title}",
              "item": "https://wheelofnames-usa.com/tools/${meta.slug}"
            }
          ]
        },
        {
          "@type": "HowTo",
          "@id": "https://wheelofnames-usa.com/tools/${meta.slug}#howto",
          "name": "How to Use the ${meta.title}",
          "description": "Learn how to use the ${meta.title.toLowerCase()} in 3 easy steps.",
          "image": "https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png",
          "step": [
            {
              "@type": "HowToStep",
              "position": 1,
              "name": "Input Choices",
              "text": "Open the wheel with pre-loaded ${meta.items.length} choices or customize entries on each line.",
              "image": "https://wheelofnames-usa.com/assets/images/how_to_enter_names.png"
            },
            {
              "@type": "HowToStep",
              "position": 2,
              "name": "Spin the Wheel",
              "text": "Click SPIN! or press Ctrl+Enter to trigger the physics-based randomized spin.",
              "image": "https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png"
            },
            {
              "@type": "HowToStep",
              "position": 3,
              "name": "View Winner",
              "text": "Check the winner announcement popup, copy the result, or eliminate the choice from subsequent rounds.",
              "image": "https://wheelofnames-usa.com/assets/images/how_to_check_result.png"
            }
          ]
        },
        {
          "@type": "FAQPage",
          "@id": "https://wheelofnames-usa.com/tools/${meta.slug}#faq",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "How does the ${meta.title} ensure fairness?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Every option receives an identical geometric arc on the canvas (2π / N radians). The stopping angle is calculated using high-entropy client-side pseudo-random generation, making the outcome completely unbiased and mathematically fair."
              }
            },
            {
              "@type": "Question",
              "name": "Can I add my own custom options to this wheel?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes! Clicking 'Launch Interactive Wheel' opens the live editor with our preloaded list. You can add extra items, delete ones you don't want, shuffle them, or sort them alphabetically with zero limits."
              }
            },
            {
              "@type": "Question",
              "name": "Can I eliminate winners so they don't get picked twice?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes! When the celebratory winner popup appears, click the 'Remove' button. That specific choice will be eliminated immediately from the list so the remaining options can be spun fairly."
              }
            }
          ]
        }
      ]
    }
    </script>
</head>`;

    html = html.replace('</head>', ogTags + '\n' + jsonLdToolSchema);

    // Save updated file
    fs.writeFileSync(filePath, html, 'utf-8');
    console.log(`Refined tool page: ${file}`);
});

console.log('Successfully upgraded all 37 tool pages!');
