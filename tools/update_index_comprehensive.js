const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf-8');

// 1. Upgrade Head Metadata & Insert JSON-LD Schemas
const oldTitle = '<title>Wheel of Names USA - Spin the Wheel of Fortune</title>';
const newTitle = '<title>Wheel of Names USA - Free Random Picker Wheel | Spin to Decide</title>';
html = html.replace(oldTitle, newTitle);

const oldDesc = '<meta name="description" content="Spin the Wheel of Names USA! Create your own spinning wheel for fun, raffles, classroom games, or giveaways.">';
const newDesc = '<meta name="description" content="Free online wheel spinner to pick random names, raffle winners, teams, or choices. Enjoy instant sound effects, confetti, tournament bracket mode, and 100% fair random results.">';
html = html.replace(oldDesc, newDesc);

// Replace og:image and twitter:image with actual high-res screenshot
html = html.replace('<meta property="og:image" content="https://wheelofnames-usa.com/favicon.png">', '<meta property="og:image" content="https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png">');
html = html.replace('<meta name="twitter:image" content="https://wheelofnames-usa.com/favicon.png">', '<meta name="twitter:image" content="https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png">');

// Insert Schema.org JSON-LD before </head>
const jsonLdSchema = `
    <!-- Comprehensive Schema.org Structured Data -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebApplication",
          "@id": "https://wheelofnames-usa.com/#webapp",
          "name": "Wheel of Names USA",
          "url": "https://wheelofnames-usa.com/",
          "applicationCategory": "UtilitiesApplication",
          "operatingSystem": "All",
          "browserRequirements": "Requires JavaScript. Requires HTML5 Canvas.",
          "description": "Free online random picker wheel to decide winners, raffle names, teams, and choices fairly with sound and confetti.",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          },
          "featureList": [
            "100% Client-Side Random Number Generation",
            "Tournament Elimination Bracket Mode",
            "Custom Sound Synthesis with Tone.js",
            "Fullscreen Confetti Celebrations",
            "Persistent Winner History & Removal",
            "Responsive Touch and Keyboard Controls"
          ]
        },
        {
          "@type": "HowTo",
          "@id": "https://wheelofnames-usa.com/#howto",
          "name": "How to Use Wheel of Names USA to Pick a Random Winner",
          "description": "Follow these simple 4 steps to create a custom wheel, spin for a winner, and track results.",
          "image": "https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png",
          "step": [
            {
              "@type": "HowToStep",
              "position": 1,
              "name": "Enter Choices or Names",
              "text": "Type or paste your list of participants, choices, or items into the text box with one entry per line.",
              "image": "https://wheelofnames-usa.com/assets/images/how_to_enter_names.png"
            },
            {
              "@type": "HowToStep",
              "position": 2,
              "name": "Organize and Customize",
              "text": "Optionally click Shuffle to randomize entry order, Sort to arrange alphabetically, or switch to Tournament Bracket mode."
            },
            {
              "@type": "HowToStep",
              "position": 3,
              "name": "Spin the Wheel",
              "text": "Click the big SPIN! button or press Ctrl + Enter on your keyboard to start the randomized spin.",
              "image": "https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png"
            },
            {
              "@type": "HowToStep",
              "position": 4,
              "name": "Review Winner and Track History",
              "text": "View the celebratory winner announcement modal, copy the result, remove the winner from future spins, or check winner history.",
              "image": "https://wheelofnames-usa.com/assets/images/how_to_check_result.png"
            }
          ]
        },
        {
          "@type": "FAQPage",
          "@id": "https://wheelofnames-usa.com/#faq",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "Is Wheel of Names USA truly random and fair?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes. The wheel uses a high-entropy pseudo-random number generator (PRNG) executed directly in your browser. Every slice has an identical, mathematically uniform probability of winning (P = 1/N)."
              }
            },
            {
              "@type": "Question",
              "name": "Can I remove a winner after they are picked?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes! When the winner popup modal appears, click the 'Remove' button. That name will be immediately eliminated from the list so they cannot win twice."
              }
            },
            {
              "@type": "Question",
              "name": "Is there a limit on how many names I can enter?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "You can comfortably enter hundreds of names. The canvas automatically scales slice angles and label typography dynamically to ensure clear visibility."
              }
            },
            {
              "@type": "Question",
              "name": "Are my lists and names stored on a server?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "No. Wheel of Names USA processes everything 100% client-side in your web browser. Your lists are never uploaded to our servers, ensuring total privacy."
              }
            },
            {
              "@type": "Question",
              "name": "Can I use keyboard shortcuts to spin?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes! Press Ctrl + Enter (or Cmd + Enter on Mac) to start spinning, and press Escape to dismiss the winner modal instantly."
              }
            },
            {
              "@type": "Question",
              "name": "What is Tournament Bracket Mode?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Tournament Mode converts your list of participants into an interactive single-elimination tournament bracket. Clicking each matchup spins a 2-person head-to-head wheel to advance winners toward the championship."
              }
            },
            {
              "@type": "Question",
              "name": "Can I use this wheel for commercial livestreams or classroom games?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Absolutely. Wheel of Names USA is 100% free for educators, streamers on Twitch and YouTube, corporate sprint standups, and family game nights without restriction."
              }
            },
            {
              "@type": "Question",
              "name": "Does the wheel work on mobile phones and tablets?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes. The interface is fully responsive with high-DPI canvas retina rendering and touch-optimized controls for iOS and Android devices."
              }
            }
          ]
        },
        {
          "@type": "BreadcrumbList",
          "@id": "https://wheelofnames-usa.com/#breadcrumb",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "https://wheelofnames-usa.com/"
            }
          ]
        }
      ]
    }
    </script>
</head>`;

html = html.replace('</head>', jsonLdSchema);

// 2. Add Keyboard Shortcut & Trust Badges Below Spin Button
const targetSpinBtn = `<button id="spin-button" class="mt-6 sm:mt-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 sm:py-4 sm:px-12 rounded-full text-lg sm:text-2xl shadow-lg transform hover:scale-105 active:scale-100 transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none">SPIN!</button>`;

const replacementSpinWithBadges = `${targetSpinBtn}
                    <!-- Quick Controls & Trust Badges -->
                    <div class="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                        <span class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
                            <kbd class="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-gray-100 dark:bg-gray-700 rounded border border-gray-300 dark:border-gray-600 text-indigo-600 dark:text-indigo-400">Ctrl</kbd> + <kbd class="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-gray-100 dark:bg-gray-700 rounded border border-gray-300 dark:border-gray-600 text-indigo-600 dark:text-indigo-400">Enter</kbd> to Spin
                        </span>
                        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
                            <span class="text-green-500 font-bold">✓</span> 100% Fair Random PRNG
                        </span>
                        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
                            <span class="text-blue-500 font-bold">🔒</span> Zero Server Tracking
                        </span>
                    </div>`;

html = html.replace(targetSpinBtn, replacementSpinWithBadges);

// 3. Add Copy Result Button to Winner Modal
const targetModalButtons = `<div class="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                <button id="remove-winner-button" class="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg hover:scale-105 transition">Remove</button>
                <button id="close-modal-button" class="bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 text-gray-800 dark:text-white font-semibold py-2 px-6 rounded-lg hover:scale-105 transition">Close</button>
            </div>`;

const replacementModalButtons = `<div class="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <button id="copy-winner-button" class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-5 rounded-lg hover:scale-105 transition flex items-center justify-center gap-1.5 text-sm"><span>📋</span> Copy Result</button>
                <button id="remove-winner-button" class="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-5 rounded-lg hover:scale-105 transition text-sm">Remove</button>
                <button id="close-modal-button" class="bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 text-gray-800 dark:text-white font-semibold py-2 px-5 rounded-lg hover:scale-105 transition text-sm">Close</button>
            </div>`;

html = html.replace(targetModalButtons, replacementModalButtons);

// 4. Insert Comprehensive "How to Use" Guide, Feature Matrix, Mathematics, and FAQ Accordion
// We insert this right before `<section class="w-full bg-gray-50 dark:bg-gray-900 py-12 px-4">`
const comprehensiveGuideSection = `
        <!-- ================================================================= -->
        <!-- 1. COMPREHENSIVE HOW TO USE SECTION (WITH ACTUAL SCREENSHOTS)     -->
        <!-- ================================================================= -->
        <section class="w-full max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-12">
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-3">
                    📖 Step-by-Step Tutorial
                </div>
                <h2 class="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
                    How to Use Wheel of Names USA
                </h2>
                <p class="mt-4 text-base sm:text-lg text-gray-600 dark:text-gray-300">
                    Making fair, unbiased decisions takes just seconds. Follow our visual guide to customize your entries, spin the wheel, and celebrate your results.
                </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <!-- Step 1 Card -->
                <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col hover:shadow-md transition">
                    <div class="flex items-center justify-between mb-4">
                        <span class="w-8 h-8 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center text-sm shadow">1</span>
                        <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300">Input</span>
                    </div>
                    <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Input Your Choices</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">
                        Type or paste your names, raffle numbers, or decision choices directly into the text box. Enter one item per line. The wheel updates live with every keystroke.
                    </p>
                    <div class="rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-inner bg-gray-50 dark:bg-gray-900">
                        <img src="/assets/images/how_to_enter_names.png" alt="Entering choices into Wheel of Names USA input box" class="w-full h-auto object-cover transform hover:scale-105 transition duration-300" loading="lazy" />
                    </div>
                </div>

                <!-- Step 2 Card -->
                <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col hover:shadow-md transition">
                    <div class="flex items-center justify-between mb-4">
                        <span class="w-8 h-8 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center text-sm shadow">2</span>
                        <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300">Organize</span>
                    </div>
                    <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Shuffle &amp; Organize</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">
                        Use the <strong>Shuffle</strong> button to scramble segment positions, or click <strong>Sort</strong> to arrange entries alphabetically. Toggle <strong>Tournament</strong> mode for bracket elimination.
                    </p>
                    <div class="rounded-xl p-4 border border-dashed border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/20 text-center flex flex-col justify-center items-center h-48 sm:h-52">
                        <div class="text-3xl mb-2">🔀 📶 🏆</div>
                        <span class="text-xs font-bold text-indigo-700 dark:text-indigo-300">Instant List Organization</span>
                        <p class="text-[11px] text-gray-500 dark:text-gray-400 mt-1">Smart segment color balancing ensures no adjacent slices share identical tones.</p>
                    </div>
                </div>

                <!-- Step 3 Card -->
                <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col hover:shadow-md transition">
                    <div class="flex items-center justify-between mb-4">
                        <span class="w-8 h-8 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center text-sm shadow">3</span>
                        <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300">Spin</span>
                    </div>
                    <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Spin the Wheel</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">
                        Click the prominent <strong>SPIN!</strong> button or press <kbd class="px-1.5 py-0.5 text-xs font-mono bg-gray-100 dark:bg-gray-700 rounded border">Ctrl+Enter</kbd>. Realistic sound ticks play dynamically as the dial decelerates smoothly.
                    </p>
                    <div class="rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-inner bg-gray-50 dark:bg-gray-900">
                        <img src="/assets/images/how_to_spin_wheel.png" alt="Spinning the Wheel of Names USA" class="w-full h-auto object-cover transform hover:scale-105 transition duration-300" loading="lazy" />
                    </div>
                </div>

                <!-- Step 4 Card -->
                <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col hover:shadow-md transition">
                    <div class="flex items-center justify-between mb-4">
                        <span class="w-8 h-8 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center text-sm shadow">4</span>
                        <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300">Results</span>
                    </div>
                    <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Celebrate &amp; Track</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow leading-relaxed">
                        Enjoy victorious sound fanfare and confetti bursts! Copy the result, eliminate the winner so they cannot repeat, or browse the <strong>History</strong> log anytime.
                    </p>
                    <div class="rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 shadow-inner bg-gray-50 dark:bg-gray-900">
                        <img src="/assets/images/how_to_check_result.png" alt="Wheel of Names USA winner announcement modal" class="w-full h-auto object-cover transform hover:scale-105 transition duration-300" loading="lazy" />
                    </div>
                </div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- 2. MATHEMATICAL FAIRNESS & PRNG ALGORITHM EXPLAINED (E-E-A-T)     -->
        <!-- ================================================================= -->
        <section class="w-full bg-indigo-900 text-white py-14 px-4 sm:px-6 lg:px-8">
            <div class="max-w-6xl mx-auto">
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div class="lg:col-span-7">
                        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-800 text-indigo-200 text-xs font-bold uppercase tracking-wider mb-4">
                            🛡️ Mathematical Integrity
                        </div>
                        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white mb-4">
                            How Randomness &amp; Fairness Are Guaranteed
                        </h2>
                        <p class="text-indigo-200 text-base leading-relaxed mb-4">
                            Unlike analog physical wheels that suffer from mechanical friction bias, worn pivots, or uneven weight distribution, <strong>Wheel of Names USA</strong> utilizes a rigorous digital randomization engine based on uniform probability geometry.
                        </p>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                            <div class="bg-indigo-800/60 p-4 rounded-xl border border-indigo-700/50">
                                <h4 class="font-bold text-white text-sm mb-1 flex items-center gap-1.5">
                                    <span>⚖️</span> Equal Slice Probability
                                </h4>
                                <p class="text-xs text-indigo-200 leading-relaxed">
                                    For any wheel containing <span class="font-mono text-white">N</span> choices, every slice receives an arc of exactly <span class="font-mono text-white">2π / N</span> radians, ensuring an identical theoretical win probability of <span class="font-mono text-white">P = 1/N</span>.
                                </p>
                            </div>
                            <div class="bg-indigo-800/60 p-4 rounded-xl border border-indigo-700/50">
                                <h4 class="font-bold text-white text-sm mb-1 flex items-center gap-1.5">
                                    <span>🔒</span> Pure Client-Side Privacy
                                </h4>
                                <p class="text-xs text-indigo-200 leading-relaxed">
                                    All spinning physics, sound synthesis, and result calculations occur strictly within your browser memory. No names or results are ever dispatched to external servers.
                                </p>
                            </div>
                        </div>
                    </div>
                    <div class="lg:col-span-5 bg-indigo-950/80 p-6 rounded-2xl border border-indigo-800 shadow-2xl">
                        <h3 class="text-lg font-bold text-white mb-3 flex items-center gap-2">
                            <span>⚙️</span> Deceleration Physics
                        </h3>
                        <p class="text-xs text-indigo-300 leading-relaxed mb-4">
                            Every spin applies an unpredictable initial momentum combined with a 4th-order polynomial ease-out deceleration curve:
                        </p>
                        <div class="p-3 bg-black/40 rounded-lg font-mono text-xs text-indigo-300 border border-indigo-900 mb-4 overflow-x-auto">
                            progress = 1 - Math.pow(1 - elapsed / duration, 4)<br/>
                            rotation = startRotation + (progress * spinAmount)
                        </div>
                        <ul class="text-xs text-indigo-200 space-y-2">
                            <li class="flex items-center gap-2">
                                <span class="text-green-400">✓</span> High-frequency tick acoustic feedback
                            </li>
                            <li class="flex items-center gap-2">
                                <span class="text-green-400">✓</span> Anti-tamper deterministic pointer collision
                            </li>
                            <li class="flex items-center gap-2">
                                <span class="text-green-400">✓</span> Retains exact historical ledger for auditing
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>

        <!-- ================================================================= -->
        <!-- 3. FEATURE MATRIX & CAPABILITIES                                  -->
        <!-- ================================================================= -->
        <section class="w-full max-w-7xl mx-auto py-14 px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-12">
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-3">
                    ⚡ Cutting-Edge Capabilities
                </div>
                <h2 class="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
                    Engineered for Precision, Fun &amp; Efficiency
                </h2>
                <p class="mt-4 text-base sm:text-lg text-gray-600 dark:text-gray-300">
                    Discover why educators, agile tech leads, event hosts, and streamers rely on Wheel of Names USA.
                </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                <!-- Feature 1 -->
                <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition">
                    <div class="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-2xl mb-4">
                        🏆
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Tournament Bracket Mode</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        Instantly transform any name roster into a visual, single-elimination tournament bracket. Spin 2-person head-to-head match wheels to decide each matchup until a grand champion is crowned.
                    </p>
                </div>

                <!-- Feature 2 -->
                <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition">
                    <div class="w-12 h-12 rounded-xl bg-pink-50 dark:bg-pink-900/40 text-pink-600 dark:text-pink-400 flex items-center justify-center text-2xl mb-4">
                        🎵
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Dynamic Audio Synthesizer</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        Powered by Tone.js synthesizer technology, enjoy real-time acoustic tick feedback as the wheel slows down, followed by a triumphant fanfare melody upon landing on the winning segment.
                    </p>
                </div>

                <!-- Feature 3 -->
                <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition">
                    <div class="w-12 h-12 rounded-xl bg-yellow-50 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400 flex items-center justify-center text-2xl mb-4">
                        🎉
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Fullscreen Confetti Physics</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        High-performance particle engine triggers colorful confetti explosions across your viewport when a winner is declared, creating memorable excitement during classroom and livestream moments.
                    </p>
                </div>

                <!-- Feature 4 -->
                <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition">
                    <div class="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-900/40 text-green-600 dark:text-green-400 flex items-center justify-center text-2xl mb-4">
                        🔗
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">URL Presets &amp; Deep-Linking</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        Instantly load pre-built lists (like NFL teams, NBA franchises, food menus, or letters) by sharing customized links using our <code class="text-xs bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded">?list=</code> parameters.
                    </p>
                </div>

                <!-- Feature 5 -->
                <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition">
                    <div class="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 flex items-center justify-center text-2xl mb-4">
                        📱
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Mobile Touch Responsive</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        Optimized for touchscreens with retina resolution scaling. Spin on iPhones, iPads, Android smartphones, or interactive classroom smartboards without blurriness or lag.
                    </p>
                </div>

                <!-- Feature 6 -->
                <div class="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition">
                    <div class="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center text-2xl mb-4">
                        🌙
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Dark &amp; Light Themes</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        Protect your eyesight during nighttime sessions with our native high-contrast dark theme. Toggle instantly with local storage persistence that remembers your visual preference.
                    </p>
                </div>
            </div>
        </section>
`;

html = html.replace('<section class="w-full bg-gray-50 dark:bg-gray-900 py-12 px-4">', comprehensiveGuideSection + '\n        <section class="w-full bg-gray-50 dark:bg-gray-900 py-12 px-4">');

// 5. Insert Interactive FAQ Accordion Right After The Use Case Cards Grid
const faqAccordionSection = `
        <!-- ================================================================= -->
        <!-- 5. COMPREHENSIVE INTERACTIVE FAQ ACCORDION (WITH SCHEMA)          -->
        <!-- ================================================================= -->
        <section class="w-full max-w-5xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-12">
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-3">
                    ❓ Help &amp; Support
                </div>
                <h2 class="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
                    Frequently Asked Questions
                </h2>
                <p class="mt-4 text-base sm:text-lg text-gray-600 dark:text-gray-300">
                    Find answers to common questions about randomness, fairness, customization, and commercial rights.
                </p>
            </div>

            <div class="space-y-4">
                <!-- FAQ 1 -->
                <div class="faq-item bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <button class="faq-toggle-btn w-full px-6 py-4 text-left font-bold text-gray-900 dark:text-white flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                        <span>Is Wheel of Names USA truly random and unbiased?</span>
                        <svg class="faq-chevron w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div class="faq-answer px-6 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                        Yes, 100%. Our algorithm uses client-side high-entropy random number generators combined with realistic physics simulation. Every item on the wheel is assigned an identical angular segment, ensuring each option has an equal mathematical probability of being selected.
                    </div>
                </div>

                <!-- FAQ 2 -->
                <div class="faq-item bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <button class="faq-toggle-btn w-full px-6 py-4 text-left font-bold text-gray-900 dark:text-white flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                        <span>Can I eliminate or remove a winner after they are chosen?</span>
                        <svg class="faq-chevron w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div class="faq-answer px-6 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                        Yes! When the celebratory winner popup appears, simply click the <strong>"Remove"</strong> button. The winning name will be automatically deleted from your list and the wheel will re-balance its remaining segments instantly.
                    </div>
                </div>

                <!-- FAQ 3 -->
                <div class="faq-item bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <button class="faq-toggle-btn w-full px-6 py-4 text-left font-bold text-gray-900 dark:text-white flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                        <span>How many names or choices can I put on the wheel?</span>
                        <svg class="faq-chevron w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div class="faq-answer px-6 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                        There is virtually no hard limit! You can enter hundreds of names. The HTML5 Canvas engine dynamically recalculates font sizes, text truncation, and slice geometry to ensure the wheel continues spinning smoothly without lagging your device.
                    </div>
                </div>

                <!-- FAQ 4 -->
                <div class="faq-item bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <button class="faq-toggle-btn w-full px-6 py-4 text-left font-bold text-gray-900 dark:text-white flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                        <span>Are my names or lists saved or tracked on your servers?</span>
                        <svg class="faq-chevron w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div class="faq-answer px-6 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                        No. We prioritize your privacy above all else. All calculations, data inputs, and winner history remain strictly within your browser's local memory session. Nothing is ever sent to or logged on external servers.
                    </div>
                </div>

                <!-- FAQ 5 -->
                <div class="faq-item bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <button class="faq-toggle-btn w-full px-6 py-4 text-left font-bold text-gray-900 dark:text-white flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                        <span>What keyboard shortcuts are available?</span>
                        <svg class="faq-chevron w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div class="faq-answer px-6 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                        You can press <kbd class="px-1.5 py-0.5 text-xs font-mono bg-gray-100 dark:bg-gray-700 rounded border">Ctrl + Enter</kbd> (or <kbd class="px-1.5 py-0.5 text-xs font-mono bg-gray-100 dark:bg-gray-700 rounded border">Cmd + Enter</kbd> on Mac) from anywhere on the page to spin immediately. Press <kbd class="px-1.5 py-0.5 text-xs font-mono bg-gray-100 dark:bg-gray-700 rounded border">Escape</kbd> to close any open modal window.
                    </div>
                </div>

                <!-- FAQ 6 -->
                <div class="faq-item bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <button class="faq-toggle-btn w-full px-6 py-4 text-left font-bold text-gray-900 dark:text-white flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                        <span>Can I use this tool during YouTube, Twitch, or Kick livestreams?</span>
                        <svg class="faq-chevron w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div class="faq-answer px-6 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                        Yes! Wheel of Names USA is popular among content creators and streamers for viewer giveaways, donor raffles, and subscriber challenges. The visual transparency, sound ticks, and confetti effects create maximum engagement for your audience.
                    </div>
                </div>

                <!-- FAQ 7 -->
                <div class="faq-item bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <button class="faq-toggle-btn w-full px-6 py-4 text-left font-bold text-gray-900 dark:text-white flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                        <span>How does the Tournament Bracket generator work?</span>
                        <svg class="faq-chevron w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div class="faq-answer px-6 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                        Click the <strong>"Tournament"</strong> mode toggle above the input box and click "Generate Bracket". The app pairs up your players into single-elimination rounds. Clicking each matchup sets up a 2-segment head-to-head spin to advance winners toward the finals!
                    </div>
                </div>

                <!-- FAQ 8 -->
                <div class="faq-item bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <button class="faq-toggle-btn w-full px-6 py-4 text-left font-bold text-gray-900 dark:text-white flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                        <span>Is Wheel of Names USA free to use forever?</span>
                        <svg class="faq-chevron w-5 h-5 text-gray-500 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div class="faq-answer px-6 pb-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed hidden">
                        Yes! All features, sound effects, presets, tournament modes, and history tools are 100% free with no account creation, subscription, or credit card required.
                    </div>
                </div>
            </div>
        </section>
`;

// Insert the FAQ section right before </main>
html = html.replace('</main>', faqAccordionSection + '\n</main>');

fs.writeFileSync(indexPath, html, 'utf-8');
console.log('Successfully upgraded index.html with comprehensive PickerWheel standard content, screenshots, and schemas!');
