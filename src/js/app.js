// ============================================================================
// WHEEL OF NAMES USA - ADVANCED CERTIFICATE & CONTEXTUAL WINNER ENGINE
// ============================================================================

const TOOL_METADATA = {
    'classroom-picker': {
        name: 'Classroom Picker Wheel',
        category: 'Education & Classroom',
        awardTitle: 'CLASSROOM LEADERSHIP & PARTICIPATION AWARD',
        citation: 'has demonstrated active classroom engagement and is officially chosen to lead the session.',
        modalDesc: (name) => `${name} was chosen from the active class roster for student leadership & participation.`
    },
    'dinner-decider': {
        name: 'Dinner Decider Wheel',
        category: 'Food & Dining Decisions',
        awardTitle: 'OFFICIAL CULINARY SELECTION DIRECTIVE',
        citation: 'is irrevocably designated as tonight\'s premier dining choice by unanimous fate of the wheel.',
        modalDesc: (name) => `Tonight's dinner debate is officially settled! ${name} is the winning dining choice.`
    },
    'streamer-giveaways': {
        name: 'Streamer Giveaways Wheel',
        category: 'Live Streaming & Giveaways',
        awardTitle: 'OFFICIAL STREAM GIVEAWAY GRAND PRIZE',
        citation: 'has legitimately triumphed in today\'s verified live broadcast giveaway drawing.',
        modalDesc: (name) => `Verified Giveaway Winner! ${name} won the live stream drawing.`
    },
    'instagram-comment-picker': {
        name: 'Instagram Comment Picker',
        category: 'Social Media Giveaways',
        awardTitle: 'INSTAGRAM OFFICIAL GIVEAWAY WINNER',
        citation: 'was cryptographically chosen from the verified Instagram entrant pool.',
        modalDesc: (name) => `Verified Instagram winner! ${name} was picked fairly from the comment entries.`
    },
    'secret-santa': {
        name: 'Secret Santa Wheel',
        category: 'Holiday & Gift Exchanges',
        awardTitle: 'OFFICIAL SECRET SANTA RECIPIENT DECREE',
        citation: 'has been chosen by holiday destiny for this year\'s official festive gift exchange.',
        modalDesc: (name) => `Holiday destiny has spoken! ${name} is your official Secret Santa match.`
    },
    'chore-wheel': {
        name: 'Chore Wheel',
        category: 'Household Responsibilities',
        awardTitle: 'HOUSEHOLD VALOR & TASK CITATION',
        citation: 'has been honorably summoned to champion this essential household task.',
        modalDesc: (name) => `Fair duty assignment: ${name} is officially selected for this household task.`
    },
    'team-standups': {
        name: 'Team Standups Wheel',
        category: 'Agile & Workplace',
        awardTitle: 'AGILE STANDUP KEYNOTE SPEAKER',
        citation: 'is granted the floor to direct the agile standup discussion with clarity and pace.',
        modalDesc: (name) => `${name} has the floor! Next up to share yesterday's wins and today's blockers.`
    },
    'team-picker-wheel': {
        name: 'Team Picker Wheel',
        category: 'Team Rosters & Grouping',
        awardTitle: 'OFFICIAL TEAM SELECTION HONORS',
        citation: 'is officially drafted to represent their squad in upcoming challenges.',
        modalDesc: (name) => `${name} has been drafted! Team roster slot officially confirmed.`
    },
    'fantasy-draft': {
        name: 'Fantasy Draft Wheel',
        category: 'Fantasy Sports League',
        awardTitle: 'FIRST ROUND FANTASY DRAFT ORDER',
        citation: 'has secured the marquee draft position in this season\'s competitive league.',
        modalDesc: (name) => `Draft clock is ticking! ${name} is on the clock with this draft pick.`
    },
    'movie-night': {
        name: 'Movie Night Wheel',
        category: 'Films & Streaming',
        awardTitle: 'OFFICIAL CINEMA FEATURE DECREE',
        citation: 'has triumphed over all candidates to be tonight\'s official featured screening.',
        modalDesc: (name) => `Popcorn ready! ${name} won tonight's feature film screening selection.`
    },
    'pizza-toppings': {
        name: 'Pizza Toppings Wheel',
        category: 'Culinary Creations',
        awardTitle: 'MASTER PIZZA TOPPING CITATION',
        citation: 'has earned prime real estate on tonight\'s artisan pizza creation.',
        modalDesc: (name) => `Delicious choice! ${name} is selected for tonight's pizza.`
    },
    'art-challenges': {
        name: 'Art Challenges Wheel',
        category: 'Fine Arts & Creativity',
        awardTitle: 'CREATIVE MASTERY CHALLENGE CITATION',
        citation: 'is designated as today\'s artistic inspiration to conquer creative block.',
        modalDesc: (name) => `Creative inspiration strikes! Your art challenge is: ${name}.`
    },
    'book-club': {
        name: 'Book Club Wheel',
        category: 'Literature & Reading',
        awardTitle: 'OFFICIAL BOOK CLUB SELECTION AWARD',
        citation: 'has been chosen as the centerpiece literary journey for upcoming discussion.',
        modalDesc: (name) => `Next read decided! ${name} is selected for the next book club session.`
    },
    'coding-topics': {
        name: 'Coding Topics Wheel',
        category: 'Tech & Software Engineering',
        awardTitle: 'SOFTWARE ENGINEERING DIRECTIVE',
        citation: 'is designated as the focus development topic for deep study and implementation.',
        modalDesc: (name) => `Time to build! Today's engineering focus: ${name}.`
    },
    'workout-roulette': {
        name: 'Workout Roulette Wheel',
        category: 'Fitness & Conditioning',
        awardTitle: 'FITNESS WARRIOR EXERCISE CITATION',
        citation: 'has been selected to ignite athletic performance and functional fitness.',
        modalDesc: (name) => `Push your limits! Today's workout challenge is: ${name}.`
    },
    'truth-or-dare': {
        name: 'Truth Or Dare Wheel',
        category: 'Party & Social Games',
        awardTitle: 'PARTY BRAVERY & TRUTH CITATION',
        citation: 'has been challenged by fate to face the circle with courage and honesty.',
        modalDesc: (name) => `Fate has chosen! You must face: ${name}.`
    },
    'yes-no-picker-wheel': {
        name: 'Yes No Picker Wheel',
        category: 'Binary Decisions',
        awardTitle: 'OFFICIAL BINARY DECISION VERDICT',
        citation: 'stands as the final, irrevocable answer to the question posed.',
        modalDesc: (name) => `The verdict is in: ${name}! Unbiased binary decision confirmed.`
    },
    'number-picker-wheel': {
        name: 'Number Picker Wheel',
        category: 'Raffles & Statistics',
        awardTitle: 'OFFICIAL RANDOM NUMBER DRAWING',
        citation: 'has been generated by certified client-side cryptographically secure PRNG.',
        modalDesc: (name) => `Lucky number drawn: ${name}! Generated via certified PRNG.`
    },
    'letter-picker-wheel': {
        name: 'Letter Picker Wheel',
        category: 'Alphabet & Word Games',
        awardTitle: 'ALPHABET GAME OFFICIAL LETTER',
        citation: 'is the chosen character for this round of competitive word crafting.',
        modalDesc: (name) => `The letter is: ${name}! Quick, think of words starting with this letter.`
    },
    'color-picker-wheel': {
        name: 'Color Picker Wheel',
        category: 'Design & Aesthetics',
        awardTitle: 'PALETTE & COLOR SELECTION CITATION',
        citation: 'has been chosen as the prime hue for this design composition.',
        modalDesc: (name) => `Design palette choice: ${name} is selected.`
    },
    'country-picker-wheel': {
        name: 'Country Picker Wheel',
        category: 'Geography & Travel',
        awardTitle: 'GLOBAL EXPEDITION DESTINATION AWARD',
        citation: 'has been chosen as the focal nation for exploration and study.',
        modalDesc: (name) => `Pack your bags! Destination selected: ${name}.`
    },
    'state-picker-wheel': {
        name: 'State Picker Wheel',
        category: 'USA Geography & Trivia',
        awardTitle: 'UNITED STATES SELECTION CITATION',
        citation: 'represents the chosen state in this round of American geography exploration.',
        modalDesc: (name) => `Next US State: ${name} is selected for study and exploration.`
    },
    'travel-destination': {
        name: 'Travel Destination Wheel',
        category: 'Vacations & Getaways',
        awardTitle: 'DREAM VACATION DIRECTIVE',
        citation: 'has been selected as the premier destination for upcoming adventures.',
        modalDesc: (name) => `Adventure awaits! Your next travel destination is: ${name}.`
    },
    'nfl-picker-wheel': {
        name: 'NFL Picker Wheel',
        category: 'Football & Championship',
        awardTitle: 'OFFICIAL GRIDIRON TEAM SELECTION',
        citation: 'has been selected to carry the franchise banner in today\'s showdown.',
        modalDesc: (name) => `Touchdown! ${name} is selected to represent your pick.`
    },
    'nba-picker-wheel': {
        name: 'NBA Picker Wheel',
        category: 'Basketball & Courtside',
        awardTitle: 'OFFICIAL COURTSIDE SELECTION',
        citation: 'is drafted to lead the hardwood offense in today\'s contest.',
        modalDesc: (name) => `Swish! ${name} is selected for the hardwood showdown.`
    },
    'mlb-picker-wheel': {
        name: 'MLB Picker Wheel',
        category: 'Baseball & Ballpark',
        awardTitle: 'OFFICIAL BALLPARK SELECTION',
        citation: 'steps up to the plate as the chosen Major League franchise.',
        modalDesc: (name) => `Home run! ${name} is selected at the plate.`
    },
    'board-game-starter': {
        name: 'Board Game Starter Wheel',
        category: 'Tabletop & Board Games',
        awardTitle: 'FIRST TURN TURN-ORDER HONORS',
        citation: 'has earned the tactical honor of taking the game\'s opening turn.',
        modalDesc: (name) => `First turn honors: ${name} goes first! Roll the dice.`
    },
    'music-practice': {
        name: 'Music Practice Wheel',
        category: 'Music Education & Repertoire',
        awardTitle: 'MUSICAL PRACTICE FOCUS CITATION',
        citation: 'is designated as today\'s technical and expressive mastery focus.',
        modalDesc: (name) => `Tune up your instrument! Practice focus: ${name}.`
    },
    'outfit-planner': {
        name: 'Outfit Planner Wheel',
        category: 'Fashion & Style',
        awardTitle: 'OFFICIAL WARDROBE STYLING DECREE',
        citation: 'is designated as today\'s standout fashion aesthetic.',
        modalDesc: (name) => `Looking sharp! Your outfit selection is: ${name}.`
    },
    'improv-prompts': {
        name: 'Improv Prompts Wheel',
        category: 'Theater & Comedy',
        awardTitle: 'IMPROVISATIONAL SCENE INITIATION',
        citation: 'is the spark that ignites today\'s spontaneous stage performance.',
        modalDesc: (name) => `3, 2, 1, Action! Scene prompt: ${name}.`
    },
    'writing-prompts': {
        name: 'Writing Prompts Wheel',
        category: 'Creative Writing & Fiction',
        awardTitle: 'LITERARY IMAGINATION CITATION',
        citation: 'is summoned to begin today\'s compelling narrative chapter.',
        modalDesc: (name) => `Write your story! Fiction prompt: ${name}.`
    },
    'flag-quiz-picker-wheel': {
        name: 'Flag Quiz Picker Wheel',
        category: 'World Flags & Trivia',
        awardTitle: 'GLOBAL VEXILLOLOGY CHALLENGE',
        citation: 'is chosen for this round of flag trivia mastery.',
        modalDesc: (name) => `Flag Quiz Round: ${name} is selected for the challenge.`
    },
    'image-picker-wheel': {
        name: 'Image Picker Wheel',
        category: 'Visual Media Selection',
        awardTitle: 'VISUAL ASSET SELECTION AWARD',
        citation: 'has been chosen as the prime visual graphic for presentation.',
        modalDesc: (name) => `Visual match confirmed: ${name} is selected.`
    },
    'date-picker-wheel': {
        name: 'Date Picker Wheel',
        category: 'Event Scheduling',
        awardTitle: 'OFFICIAL CALENDAR APPOINTMENT DECREE',
        citation: 'is officially marked on the calendar for upcoming festivities.',
        modalDesc: (name) => `Calendar marked! Selected date: ${name}.`
    },
    'picker-wheel': {
        name: 'Picker Wheel',
        category: 'Universal Selection',
        awardTitle: 'OFFICIAL RANDOM SELECTION CITATION',
        citation: 'was fairly and cryptographically selected as the certified winner.',
        modalDesc: (name) => `${name} is the official winner selected by certified PRNG.`
    }
};

function getCurrentToolMeta() {
    if (window.activeToolKey && TOOL_METADATA[window.activeToolKey]) {
        return TOOL_METADATA[window.activeToolKey];
    }
    const path = window.location.pathname;
    const match = path.match(/\/tools\/([a-zA-Z0-9_-]+?)(?:\.html)?$/i);
    const key = match ? match[1] : 'picker-wheel';
    return TOOL_METADATA[key] || {
        name: 'Wheel of Names USA',
        category: 'Universal Selection',
        awardTitle: 'OFFICIAL CERTIFICATE OF VICTORY',
        citation: 'was fairly selected as the official WINNER by certified random wheel spin.',
        modalDesc: (name) => `${name} was selected as the official winner using certified client-side PRNG.`
    };
}
window.getCurrentToolMeta = getCurrentToolMeta;

function generateWinnerCertificate(winnerName, toolKey) {
    try {
        const meta = toolKey && TOOL_METADATA[toolKey] ? TOOL_METADATA[toolKey] : getCurrentToolMeta();
        const canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = 800;
        const ctx = canvas.getContext('2d');

        // 1. Luxury Pearlescent Ivory Gradient Background
        const bgGrad = ctx.createLinearGradient(0, 0, 1200, 800);
        bgGrad.addColorStop(0, '#FFFDF9');
        bgGrad.addColorStop(0.5, '#FAF6EE');
        bgGrad.addColorStop(1, '#FFFDF9');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 1200, 800);

        // 2. Ornate Metallic Gold Double Border
        const goldGrad = ctx.createLinearGradient(0, 0, 1200, 800);
        goldGrad.addColorStop(0, '#EAB308');
        goldGrad.addColorStop(0.25, '#B45309');
        goldGrad.addColorStop(0.5, '#FDE047');
        goldGrad.addColorStop(0.75, '#92400E');
        goldGrad.addColorStop(1, '#D97706');

        ctx.lineWidth = 14;
        ctx.strokeStyle = goldGrad;
        ctx.strokeRect(30, 30, 1140, 740);

        ctx.lineWidth = 2;
        ctx.strokeRect(48, 48, 1104, 704);

        // Decorative corner accents
        const drawFlourish = (x, y) => {
            ctx.beginPath();
            ctx.arc(x, y, 14, 0, 2 * Math.PI);
            ctx.fillStyle = goldGrad;
            ctx.fill();
        };
        drawFlourish(48, 48);
        drawFlourish(1152, 48);
        drawFlourish(48, 752);
        drawFlourish(1152, 752);

        // 3. Trophy & Header Category Pill
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '50px "Poppins", sans-serif';
        ctx.fillText('🏆', 600, 115);

        ctx.fillStyle = '#4F46E5';
        ctx.font = 'bold 15px "Poppins", sans-serif';
        ctx.fillText(`★ ${meta.category.toUpperCase()} ★`, 600, 165);

        ctx.fillStyle = '#B45309';
        ctx.font = '900 32px "Poppins", sans-serif';
        ctx.fillText(meta.awardTitle, 600, 210);

        // Divider with center diamond
        ctx.beginPath();
        ctx.moveTo(340, 245);
        ctx.lineTo(860, 245);
        ctx.strokeStyle = goldGrad;
        ctx.lineWidth = 2;
        ctx.stroke();

        // 4. Subtitle
        ctx.fillStyle = '#475569';
        ctx.font = 'italic 20px "Poppins", sans-serif';
        ctx.fillText('This official document solemnly certifies that', 600, 295);

        // 5. Winner Name in Bold Royal Navy with subtle gold glow
        ctx.save();
        ctx.shadowColor = 'rgba(217, 119, 6, 0.35)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#0F172A';
        ctx.font = '900 62px "Poppins", sans-serif';
        ctx.fillText(winnerName, 600, 385);
        ctx.restore();

        // Underline
        ctx.beginPath();
        ctx.moveTo(300, 430);
        ctx.lineTo(900, 430);
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 6. Statement / Citation
        ctx.fillStyle = '#334155';
        ctx.font = '500 19px "Poppins", sans-serif';
        ctx.fillText(meta.citation, 600, 485);

        // 7. Gold Foil Verification Seal (Bottom Center)
        const sealX = 600, sealY = 600, sealR = 52;
        ctx.beginPath();
        ctx.arc(sealX, sealY, sealR, 0, 2 * Math.PI);
        ctx.fillStyle = goldGrad;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sealX, sealY, sealR - 8, 0, 2 * Math.PI);
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#78350F';
        ctx.font = 'bold 9px "Poppins", sans-serif';
        ctx.fillText('★ 100% PRNG VERIFIED ★', sealX, sealY - 14);
        ctx.font = '900 13px "Poppins", sans-serif';
        ctx.fillText('OFFICIAL SEAL', sealX, sealY);
        ctx.font = 'bold 8px "Poppins", sans-serif';
        ctx.fillText('WHEEL OF NAMES USA', sealX, sealY + 14);

        // 8. Security Serial & Metadata
        const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        const hash = Math.abs(winnerName.split('').reduce((acc, char) => ((acc << 5) - acc) + char.charCodeAt(0), 0)) % 900000 + 100000;
        const serialNo = `SERIAL: CERT-2026-${hash.toString(16).toUpperCase()}`;

        ctx.textAlign = 'left';
        ctx.font = '13px "Poppins", sans-serif';
        ctx.fillStyle = '#64748B';
        ctx.fillText('DATE ISSUED:', 80, 680);
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 16px "Poppins", sans-serif';
        ctx.fillText(today, 80, 705);
        ctx.fillStyle = '#6366F1';
        ctx.font = '12px "Poppins", sans-serif';
        ctx.fillText(serialNo, 80, 730);

        ctx.textAlign = 'right';
        ctx.font = '13px "Poppins", sans-serif';
        ctx.fillStyle = '#64748B';
        ctx.fillText('ISSUING ENGINE:', 1120, 680);
        ctx.fillStyle = '#059669';
        ctx.font = 'bold 16px "Poppins", sans-serif';
        ctx.fillText('✓ Client-Side Cryptographic PRNG', 1120, 705);
        ctx.fillStyle = '#0F172A';
        ctx.font = '13px "Poppins", sans-serif';
        ctx.fillText('wheelofnames-usa.com', 1120, 730);

        // Trigger file download
        const link = document.createElement('a');
        link.download = `Official-Certificate-${winnerName.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error('Failed to generate winner certificate:', err);
    }
}
window.generateWinnerCertificate = generateWinnerCertificate;

function initApp() {
    // 1. Initialize Wheel Engine
    const els = {
        canvas: document.getElementById('wheel-canvas'),
        confettiCanvas: document.getElementById('confetti-canvas'),
        nameInput: document.getElementById('name-input'),
        entryCount: document.getElementById('entry-count'),
        spinButton: document.getElementById('spin-button'),
        winnerModal: document.getElementById('winner-modal'),
        winnerName: document.getElementById('winner-name'),
        historyList: document.getElementById('history-list')
    };

    let engine = null;
    if (els.canvas) {
        engine = new WheelEngine(
            els.canvas, 
            els.confettiCanvas, 
            els.nameInput, 
            els.entryCount, 
            els.spinButton, 
            els.winnerModal, 
            els.winnerName, 
            els.historyList
        );
        window.wheelEngine = engine;

        // Bind UI Controls
        if (els.nameInput) els.nameInput.addEventListener('input', () => engine.updateNames());
        if (els.spinButton) els.spinButton.addEventListener('click', () => engine.spin());
        
        const shuffleBtn = document.getElementById('shuffle-button');
        if (shuffleBtn) {
            shuffleBtn.addEventListener('click', () => {
                engine.names.sort(() => Math.random() - 0.5); 
                els.nameInput.value = engine.names.join('\n'); 
                engine.updateNames();
            });
        }
        
        const sortBtn = document.getElementById('sort-button');
        if (sortBtn) {
            sortBtn.addEventListener('click', () => {
                engine.names.sort((a,b) => a.localeCompare(b)); 
                els.nameInput.value = engine.names.join('\n'); 
                engine.updateNames();
            });
        }

        const closeModalBtn = document.getElementById('close-modal-button');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => { 
                els.winnerModal.classList.add('hidden'); 
                engine.updateNames(); 
            });
        }

        const removeWinnerBtn = document.getElementById('remove-winner-button');
        if (removeWinnerBtn) {
            removeWinnerBtn.addEventListener('click', () => { 
                const toRemove = (engine.currentSpinWinners && engine.currentSpinWinners.length > 0)
                    ? engine.currentSpinWinners
                    : [engine.lastWinner];
                engine.names = engine.names.filter(n => !toRemove.includes(n)); 
                els.nameInput.value = engine.names.join('\n'); 
                els.winnerModal.classList.add('hidden'); 
                engine.updateNames(); 
            });
        }

        const copyWinnerBtn = document.getElementById('copy-winner-button');
        if (copyWinnerBtn) {
            copyWinnerBtn.addEventListener('click', () => {
                if (engine) {
                    const winnersToCopy = (engine.currentSpinWinners && engine.currentSpinWinners.length > 0)
                        ? engine.currentSpinWinners.join(', ')
                        : (engine.lastWinner || '');
                    navigator.clipboard.writeText(winnersToCopy).then(() => {
                        const originalText = copyWinnerBtn.textContent;
                        copyWinnerBtn.textContent = '✓ Copied!';
                        copyWinnerBtn.classList.add('bg-green-600', 'text-white');
                        setTimeout(() => {
                            copyWinnerBtn.textContent = originalText;
                            copyWinnerBtn.classList.remove('bg-green-600', 'text-white');
                        }, 2000);
                    }).catch(() => {});
                }
            });
        }

        // Certificate Download
        const downloadCertBtn = document.getElementById('download-cert-button');
        if (downloadCertBtn) {
            downloadCertBtn.addEventListener('click', () => {
                const winnerToAward = engine.lastWinner || 'Champion';
                generateWinnerCertificate(winnerToAward);
            });
        }

        // Theme Palette Switcher
        const paletteSelect = document.getElementById('palette-select');
        if (paletteSelect) {
            paletteSelect.addEventListener('change', (e) => {
                engine.setPalette(e.target.value);
            });
        }

        // Sound Profile Switcher
        const soundSelect = document.getElementById('sound-select');
        if (soundSelect) {
            soundSelect.addEventListener('change', (e) => {
                engine.setSoundProfile(e.target.value);
            });
        }

        // Multi-Winner Count Selector
        const winnerCountSelect = document.getElementById('winner-count-select');
        if (winnerCountSelect) {
            winnerCountSelect.addEventListener('change', (e) => {
                engine.setWinnersCount(parseInt(e.target.value, 10));
            });
        }

        // Fullscreen Presenter Mode
        const fullscreenBtn = document.getElementById('fullscreen-btn');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                } else {
                    if (document.exitFullscreen) document.exitFullscreen();
                }
            });
        }

        // Shareable Link Encoder
        const shareBtn = document.getElementById('share-btn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                if (!els.nameInput) return;
                const encoded = encodeURIComponent(els.nameInput.value);
                const url = new URL(window.location.href);
                url.searchParams.delete('list');
                url.hash = `names=${encoded}`;
                navigator.clipboard.writeText(url.toString()).then(() => {
                    const origHTML = shareBtn.innerHTML;
                    shareBtn.innerHTML = '✓ Copied Link!';
                    shareBtn.classList.add('bg-green-600', 'text-white');
                    setTimeout(() => {
                        shareBtn.innerHTML = origHTML;
                        shareBtn.classList.remove('bg-green-600', 'text-white');
                    }, 2000);
                }).catch(() => {
                    prompt('Copy this shareable link:', url.toString());
                });
            });
        }

        // Global Keyboard Shortcuts (Ctrl+Enter to spin, Esc to close modals)
        window.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                if (engine && !engine.isSpinning && engine.names.length >= 2) {
                    engine.spin();
                }
            } else if (e.key === 'Escape') {
                if (els.winnerModal && !els.winnerModal.classList.contains('hidden')) {
                    els.winnerModal.classList.add('hidden');
                    if (engine) engine.updateNames();
                }
                const histModal = document.getElementById('history-modal');
                if (histModal && !histModal.classList.contains('hidden')) {
                    histModal.classList.add('hidden');
                }
            }
        });

        const historyBtn = document.getElementById('history-button');
        if (historyBtn) {
            historyBtn.addEventListener('click', () => { 
                els.historyList.innerHTML = engine.winnerHistory.map((w,i) => 
                    `<li class="border-b dark:border-gray-700 p-2">#${engine.winnerHistory.length-i} ${w}</li>`
                ).join('') || '<li class="p-2 text-center text-gray-500 dark:text-gray-500">No winners yet</li>'; 
                document.getElementById('history-modal').classList.remove('hidden'); 
            });
        }

        const closeHistoryBtn = document.getElementById('close-history-modal-button');
        if (closeHistoryBtn) closeHistoryBtn.addEventListener('click', () => document.getElementById('history-modal').classList.add('hidden'));

        const clearHistoryBtn = document.getElementById('clear-history-button');
        if (clearHistoryBtn) {
            clearHistoryBtn.addEventListener('click', () => { 
                engine.winnerHistory = []; 
                document.getElementById('history-modal').classList.add('hidden'); 
            });
        }

        // -------------------------------------------------------------
        // NEXT-GEN SETTINGS SUITE & CONFIGURATION MODAL CONTROLS
        // -------------------------------------------------------------
        
        // 1. Hide/Show Settings Panel Toggle
        const toggleSettingsBtn = document.getElementById('toggle-settings-btn');
        const settingsCard = document.getElementById('settings-card');
        if (toggleSettingsBtn && settingsCard) {
            const updateSettingsVisibility = (hide) => {
                if (hide) {
                    settingsCard.classList.add('hidden');
                    toggleSettingsBtn.innerHTML = '<span>Show Settings</span> <span id="toggle-settings-icon">👁️</span>';
                    localStorage.setItem('wheel_settings_hidden', 'true');
                } else {
                    settingsCard.classList.remove('hidden');
                    toggleSettingsBtn.innerHTML = '<span>Hide Settings</span> <span id="toggle-settings-icon">👁️</span>';
                    localStorage.setItem('wheel_settings_hidden', 'false');
                }
            };

            toggleSettingsBtn.addEventListener('click', () => {
                const isHidden = settingsCard.classList.contains('hidden');
                updateSettingsVisibility(!isHidden);
            });

            if (localStorage.getItem('wheel_settings_hidden') === 'true') {
                updateSettingsVisibility(true);
            }
        }

        // 2. Entries vs Results Tab Switcher
        const tabEntriesBtn = document.getElementById('tab-entries-btn');
        const tabResultsBtn = document.getElementById('tab-results-btn');
        const tabEntriesContent = document.getElementById('tab-entries-content');
        const tabResultsContent = document.getElementById('tab-results-content');
        const entriesTabCount = document.getElementById('entries-tab-count');
        const resultsTabCount = document.getElementById('results-tab-count');
        const resultsHistoryList = document.getElementById('results-history-list');
        const clearResultsBtn = document.getElementById('clear-results-btn');
        const entriesQuickActions = document.getElementById('entries-quick-actions');

        const updateTabCounts = () => {
            if (entriesTabCount && engine) {
                entriesTabCount.textContent = engine.names.length;
            }
            if (resultsTabCount && engine) {
                resultsTabCount.textContent = engine.winnerHistory.length;
            }
        };

        const renderResultsHistory = () => {
            if (!resultsHistoryList || !engine) return;
            if (engine.winnerHistory.length === 0) {
                resultsHistoryList.innerHTML = '<li class="p-4 text-center text-slate-400 text-xs italic">No spin results yet. Spin the wheel!</li>';
                return;
            }
            resultsHistoryList.innerHTML = engine.winnerHistory.map((winner, idx) => `
                <li class="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/80">
                    <div class="flex items-center gap-2">
                        <span class="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-black flex items-center justify-center">#${engine.winnerHistory.length - idx}</span>
                        <span class="font-bold text-slate-800 text-xs">${winner}</span>
                    </div>
                    <span class="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Winner</span>
                </li>
            `).join('');
        };

        if (tabEntriesBtn && tabResultsBtn && tabEntriesContent && tabResultsContent) {
            tabEntriesBtn.addEventListener('click', () => {
                tabEntriesContent.classList.remove('hidden');
                tabResultsContent.classList.add('hidden');
                if (entriesQuickActions) entriesQuickActions.classList.remove('hidden');
                tabEntriesBtn.className = 'px-3.5 py-1.5 text-xs font-black rounded-lg bg-slate-100 text-slate-900 border border-slate-200 transition cursor-pointer';
                tabResultsBtn.className = 'px-3.5 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition cursor-pointer';
            });

            tabResultsBtn.addEventListener('click', () => {
                tabEntriesContent.classList.add('hidden');
                tabResultsContent.classList.remove('hidden');
                if (entriesQuickActions) entriesQuickActions.classList.add('hidden');
                tabResultsBtn.className = 'px-3.5 py-1.5 text-xs font-black rounded-lg bg-slate-100 text-slate-900 border border-slate-200 transition cursor-pointer';
                tabEntriesBtn.className = 'px-3.5 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition cursor-pointer';
                renderResultsHistory();
            });

            if (clearResultsBtn) {
                clearResultsBtn.addEventListener('click', () => {
                    if (engine) {
                        engine.winnerHistory = [];
                        updateTabCounts();
                        renderResultsHistory();
                    }
                });
            }
        }

        // 3. Clear Button
        const clearBtn = document.getElementById('clear-button');
        if (clearBtn && els.nameInput) {
            clearBtn.addEventListener('click', () => {
                els.nameInput.value = '';
                if (engine) engine.updateNames();
                updateTabCounts();
            });
        }

        // 4. + Add Entry Button
        const addEntryBtn = document.getElementById('add-entry-btn');
        if (addEntryBtn && els.nameInput) {
            addEntryBtn.addEventListener('click', () => {
                const newChoice = prompt('Enter a new choice / name:');
                if (newChoice && newChoice.trim().length > 0) {
                    const cur = els.nameInput.value.trim();
                    els.nameInput.value = cur ? `${cur}\n${newChoice.trim()}` : newChoice.trim();
                    if (engine) engine.updateNames();
                    updateTabCounts();
                }
            });
        }

        // 5. 💡 Ideas Button
        const ideasBtn = document.getElementById('ideas-btn');
        if (ideasBtn && els.nameInput) {
            ideasBtn.addEventListener('click', () => {
                const toolMeta = (typeof window.getCurrentToolMeta === 'function') ? window.getCurrentToolMeta() : null;
                const pool = (toolMeta && toolMeta.ideas && toolMeta.ideas.length > 0) ? toolMeta.ideas : [
                    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
                    'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'Austin'
                ];
                const pickedIdea = pool[Math.floor(Math.random() * pool.length)];
                const cur = els.nameInput.value.trim();
                els.nameInput.value = cur ? `${cur}\n${pickedIdea}` : pickedIdea;
                if (engine) engine.updateNames();
                updateTabCounts();
            });
        }

        // 6. Quick Settings Toggles & Sliders
        const removeDupToggle = document.getElementById('remove-duplicates-toggle');
        if (removeDupToggle && engine) {
            removeDupToggle.addEventListener('change', () => {
                engine.setRemoveDuplicates(removeDupToggle.checked);
                updateTabCounts();
            });
        }

        const slowSpinToggle = document.getElementById('slow-spin-toggle');
        if (slowSpinToggle && engine) {
            slowSpinToggle.addEventListener('change', () => {
                engine.setSlowSpin(slowSpinToggle.checked);
            });
        }

        const applauseToggle = document.getElementById('applause-toggle');
        if (applauseToggle && engine) {
            applauseToggle.addEventListener('change', () => {
                engine.setApplauseEnabled(applauseToggle.checked);
            });
        }

        const confettiToggle = document.getElementById('confetti-toggle');
        if (confettiToggle && engine) {
            confettiToggle.addEventListener('change', () => {
                engine.setConfettiEnabled(confettiToggle.checked);
            });
        }

        const spinTimeSlider = document.getElementById('spin-time-slider');
        const spinTimeVal = document.getElementById('spin-time-val');
        if (spinTimeSlider && engine) {
            spinTimeSlider.addEventListener('input', () => {
                const val = spinTimeSlider.value;
                if (spinTimeVal) spinTimeVal.textContent = `${val} sec`;
                engine.setSpinDuration(val);
                localStorage.setItem('wheel_spin_time', val);
            });
            const savedSpin = localStorage.getItem('wheel_spin_time');
            if (savedSpin) {
                spinTimeSlider.value = savedSpin;
                if (spinTimeVal) spinTimeVal.textContent = `${savedSpin} sec`;
                engine.setSpinDuration(savedSpin);
            }
        }

        const volumeSlider = document.getElementById('volume-slider');
        const volumeVal = document.getElementById('volume-val');
        if (volumeSlider && engine) {
            volumeSlider.addEventListener('input', () => {
                const val = volumeSlider.value;
                if (volumeVal) volumeVal.textContent = `${val}%`;
                engine.setSoundVolume(val / 100);
                localStorage.setItem('wheel_volume', val);
            });
            const savedVol = localStorage.getItem('wheel_volume');
            if (savedVol) {
                volumeSlider.value = savedVol;
                if (volumeVal) volumeVal.textContent = `${savedVol}%`;
                engine.setSoundVolume(savedVol / 100);
            }
        }

        // 7. More Settings -> Wheel Configuration Modal
        const moreSettingsBtn = document.getElementById('more-settings-btn');
        const wheelConfigModal = document.getElementById('wheel-config-modal');
        const closeWheelConfigBtn = document.getElementById('close-wheel-config-btn');
        const closeWheelConfigBottomBtn = document.getElementById('close-wheel-config-bottom-btn');
        const popupWinMsgInput = document.getElementById('popup-win-msg-input');
        const wheelBgFile = document.getElementById('wheel-bg-file');
        const wheelBgPreview = document.getElementById('wheel-bg-preview');
        const useImageBgToggle = document.getElementById('use-image-bg-toggle');
        const wheelColorsSwatches = document.getElementById('wheel-colors-swatches');
        const addColorBtn = document.getElementById('add-color-btn');
        const removeColorBtn = document.getElementById('remove-color-btn');
        const hiddenColorPicker = document.getElementById('hidden-color-picker');

        const renderColorSwatches = () => {
            if (!wheelColorsSwatches || !engine) return;
            const colors = (engine.customColors && engine.customColors.length > 0) 
                ? engine.customColors 
                : (typeof getSliceColors === 'function' ? getSliceColors(engine.currentPalette, 8).slices : ['#2A9DDF', '#E74C3C', '#F1C40F', '#2ECC71', '#9B59B6', '#E67E22']);
            wheelColorsSwatches.innerHTML = colors.map((col) => `
                <div class="w-8 h-8 rounded-full border-2 border-white shadow-sm transition hover:scale-110 cursor-pointer" style="background-color: ${col};" title="${col}"></div>
            `).join('');
        };

        if (moreSettingsBtn && wheelConfigModal) {
            moreSettingsBtn.addEventListener('click', () => {
                wheelConfigModal.classList.remove('hidden');
                renderColorSwatches();
            });

            const closeConfigModal = () => wheelConfigModal.classList.add('hidden');
            if (closeWheelConfigBtn) closeWheelConfigBtn.addEventListener('click', closeConfigModal);
            if (closeWheelConfigBottomBtn) closeWheelConfigBottomBtn.addEventListener('click', closeConfigModal);
        }

        if (popupWinMsgInput && engine) {
            popupWinMsgInput.addEventListener('input', () => {
                engine.setPopupWinMessage(popupWinMsgInput.value);
                localStorage.setItem('wheel_popup_win_msg', popupWinMsgInput.value);
            });
            const savedWinMsg = localStorage.getItem('wheel_popup_win_msg');
            if (savedWinMsg) {
                popupWinMsgInput.value = savedWinMsg;
                engine.setPopupWinMessage(savedWinMsg);
            }
        }

        if (wheelBgFile && engine) {
            wheelBgFile.addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                        const dataUrl = evt.target.result;
                        if (wheelBgPreview) {
                            wheelBgPreview.innerHTML = `<img src="${dataUrl}" class="w-full h-full object-cover">`;
                        }
                        engine.setBackgroundImage(dataUrl);
                        if (useImageBgToggle) useImageBgToggle.checked = true;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        if (useImageBgToggle && engine) {
            useImageBgToggle.addEventListener('change', () => {
                engine.setUseImageBackground(useImageBgToggle.checked);
            });
        }

        if (addColorBtn && hiddenColorPicker && engine) {
            addColorBtn.addEventListener('click', () => hiddenColorPicker.click());
            hiddenColorPicker.addEventListener('change', (e) => {
                engine.addCustomColor(e.target.value);
                renderColorSwatches();
            });
        }

        if (removeColorBtn && engine) {
            removeColorBtn.addEventListener('click', () => {
                engine.removeCustomColor();
                renderColorSwatches();
            });
        }

        // Initial tab count sync
        if (els.nameInput) {
            els.nameInput.addEventListener('input', () => updateTabCounts());
        }
        setTimeout(() => updateTabCounts(), 150);

        // Tournament Mode Logic
        const wheelContainer = document.getElementById('wheel-container');
        const bracketContainer = document.getElementById('bracket-container');
        const modeWheelBtn = document.getElementById('mode-wheel');
        const modeBracketBtn = document.getElementById('mode-bracket');
        
        let tournament = null;
        
        if (modeWheelBtn && modeBracketBtn && bracketContainer) {
            tournament = new TournamentBracket(els.nameInput, bracketContainer, engine);
            
            modeWheelBtn.addEventListener('click', () => {
                wheelContainer.classList.remove('hidden');
                bracketContainer.classList.add('hidden');
                modeWheelBtn.classList.replace('bg-gray-100', 'bg-white');
                modeWheelBtn.classList.replace('text-gray-500', 'text-indigo-600');
                modeWheelBtn.classList.replace('dark:bg-gray-700', 'dark:bg-gray-600');
                modeBracketBtn.classList.replace('bg-white', 'bg-transparent');
                modeBracketBtn.classList.replace('text-indigo-600', 'text-gray-500');
                if (tournament) {
                    tournament.restoreFullList();
                }
            });
            
            modeBracketBtn.addEventListener('click', () => {
                wheelContainer.classList.add('hidden');
                bracketContainer.classList.remove('hidden');
                modeBracketBtn.classList.add('bg-white', 'dark:bg-gray-600', 'text-indigo-600', 'shadow-sm');
                modeBracketBtn.classList.remove('text-gray-500');
                modeWheelBtn.classList.remove('bg-white', 'dark:bg-gray-600', 'text-indigo-600', 'shadow-sm');
                modeWheelBtn.classList.add('text-gray-500');
                if (tournament) {
                    tournament.initBracket();
                }
            });
        }

        // URL Parameters and Hash Handling
        let initialLoaded = false;
        if (window.location.hash) {
            const hashStr = window.location.hash.substring(1);
            if (hashStr.startsWith('names=')) {
                try {
                    const decoded = decodeURIComponent(hashStr.substring(6));
                    if (decoded && els.nameInput) {
                        els.nameInput.value = decoded;
                        initialLoaded = true;
                    }
                } catch(e) {}
            } else if (hashStr.startsWith('list=')) {
                const listKey = hashStr.substring(5);
                if (typeof getListForTool === 'function' && els.nameInput) {
                    const items = getListForTool(listKey);
                    if (items && items.length > 0) {
                        els.nameInput.value = items.join('\n');
                        initialLoaded = true;
                    }
                }
            }
        }

        if (!initialLoaded) {
            const params = new URLSearchParams(window.location.search);
            const listKey = params.get('list');
            const namesKey = params.get('names');
            if (namesKey && els.nameInput) {
                try {
                    els.nameInput.value = decodeURIComponent(namesKey);
                    initialLoaded = true;
                } catch(e) {}
            } else if (listKey && els.nameInput && typeof getListForTool === 'function') {
                const listItems = getListForTool(listKey);
                if (listItems && listItems.length > 0) {
                    els.nameInput.value = listItems.join('\n');
                    initialLoaded = true;
                }
            }
        }

        if (!initialLoaded) {
            // Automatically detect tool preset from pathname (/tools/picker-wheel or /tools/picker-wheel.html)
            const path = window.location.pathname;
            const toolMatch = path.match(/\/tools\/([a-zA-Z0-9_-]+?)(?:\.html)?$/i);
            if (toolMatch && typeof getListForTool === 'function' && els.nameInput) {
                const toolKey = toolMatch[1];
                const listItems = getListForTool(toolKey);
                if (listItems && listItems.length > 0) {
                    els.nameInput.value = listItems.join('\n');
                    initialLoaded = true;
                }
            }
        }

        if (!initialLoaded && els.nameInput && !els.nameInput.value.trim()) {
            els.nameInput.value = 'Alice\nBob\nCharlie\nDave\nEve\nFrank\nGrace\nHeidi';
        }

        if (engine) {
            engine.updateNames();
            engine.resize();
            setTimeout(() => { engine.updateNames(); engine.resize(); }, 100);
        }

        // -------------------------------------------------------------
        // GLOBAL QUICK-PRESET LOADER & TOAST ENGINE
        // -------------------------------------------------------------
        const showToast = (msg) => {
            let toast = document.getElementById('toast-notification');
            if (!toast) {
                toast = document.createElement('div');
                toast.id = 'toast-notification';
                toast.className = 'fixed bottom-6 right-6 z-50 bg-slate-900/95 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl border border-indigo-500/40 shadow-2xl transition-all duration-300 pointer-events-none flex items-center gap-2.5';
                document.body.appendChild(toast);
            }
            toast.innerHTML = msg;
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
            if (window._toastTimeout) clearTimeout(window._toastTimeout);
            window._toastTimeout = setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(10px)';
            }, 3500);
        };
        window.showToast = showToast;

        window.loadPresetAndSpin = function(presetText, toolName, toolSlug) {
            if (!els.nameInput || !presetText) return;

            if (engine && engine.isSpinning) {
                showToast('<span>⚠️</span> <span>Wheel is currently spinning! Please wait for it to finish.</span>');
                return;
            }

            const cleaned = presetText.replace(/\r\n/g, '\n').replace(/\\n/g, '\n').trim();
            els.nameInput.value = cleaned;
            
            if (toolSlug) {
                window.activeToolKey = toolSlug;
            } else if (toolName) {
                window.activeToolKey = toolName.toLowerCase().replace(/\s+/g, '-');
            }

            // Close modals that might be open
            if (els.winnerModal) els.winnerModal.classList.add('hidden');
            const histModal = document.getElementById('history-modal');
            if (histModal) histModal.classList.add('hidden');

            // Synchronously update WheelEngine items & redraw canvas
            if (engine) {
                engine.updateNames();
            }
            
            // Dispatch input event to sync entry counts & tabs
            els.nameInput.dispatchEvent(new Event('input', { bubbles: true }));
            updateTabCounts();

            // Smoothly scroll to wheel
            const wheelEl = document.getElementById('wheel-container');
            if (wheelEl) {
                wheelEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }

            const displayName = toolName || 'Custom';
            showToast(`<span>🎡</span> <span>Loaded <strong>${displayName}</strong> preset & spinning the wheel!</span>`);

            // Automatically spin the wheel after smooth scroll arrives (~350ms)
            setTimeout(() => {
                if (engine && !engine.isSpinning && engine.names.length >= 2) {
                    engine.spin();
                }
            }, 350);
        };

        // Wire Quick Load Preset buttons if present
        document.querySelectorAll('.quick-load-preset-btn').forEach(btn => {
            if (btn._quickSpinBound) return;
            btn._quickSpinBound = true;
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const preset = btn.getAttribute('data-preset');
                const toolName = btn.getAttribute('data-tool');
                const guideLink = btn.closest('.use-case-item')?.querySelector('a[href^="/tools/"]');
                const toolSlug = guideLink ? guideLink.getAttribute('href').replace(/^\/tools\//, '').replace(/\.html$/, '') : (toolName ? toolName.toLowerCase().replace(/\s+/g, '-') : 'picker-wheel');
                window.loadPresetAndSpin(preset, toolName, toolSlug);
            });
        });

        // Dynamic hash navigation listener (e.g. #list=classroom-picker or #names=...)
        const handleHashChange = () => {
            if (!window.location.hash || !els.nameInput) return;
            const hashStr = window.location.hash.substring(1);
            if (hashStr.startsWith('names=')) {
                try {
                    const decoded = decodeURIComponent(hashStr.substring(6));
                    if (decoded) {
                        els.nameInput.value = decoded;
                        if (engine) engine.updateNames();
                        updateTabCounts();
                    }
                } catch(e) {}
            } else if (hashStr.startsWith('list=')) {
                const listKey = hashStr.substring(5);
                if (typeof getListForTool === 'function') {
                    const items = getListForTool(listKey);
                    if (items && items.length > 0) {
                        els.nameInput.value = items.join('\n');
                        window.activeToolKey = listKey;
                        if (engine) engine.updateNames();
                        updateTabCounts();
                    }
                }
            }
        };
        window.addEventListener('hashchange', handleHashChange);
    }

    // 2. Header & UI Listeners
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            mobileMenu.classList.toggle('hidden');
            mobileMenu.classList.toggle('flex');
        });
    }

    // Tools Mega Menu Click & Outside Click Listener
    const toolsBtn = document.getElementById('tools-dropdown-btn');
    const toolsMenu = document.getElementById('tools-mega-menu');
    if (toolsBtn && toolsMenu) {
        toolsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isHidden = toolsMenu.classList.contains('hidden');
            if (isHidden) {
                toolsMenu.classList.remove('hidden');
                toolsMenu.classList.add('opacity-100', 'visible', 'pointer-events-auto');
            } else {
                toolsMenu.classList.add('hidden');
                toolsMenu.classList.remove('opacity-100', 'visible', 'pointer-events-auto');
            }
        });

        document.addEventListener('click', (e) => {
            if (!toolsMenu.contains(e.target) && !toolsBtn.contains(e.target)) {
                toolsMenu.classList.add('hidden');
                toolsMenu.classList.remove('opacity-100', 'visible', 'pointer-events-auto');
            }
        });
    }

    // FAQ Accordion listener
    document.querySelectorAll('.faq-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const container = btn.closest('.faq-item');
            if (!container) return;
            const content = container.querySelector('.faq-answer');
            const chevron = container.querySelector('.faq-chevron');
            if (content) {
                const isExpanded = !content.classList.contains('hidden');
                content.classList.toggle('hidden');
                if (chevron) {
                    chevron.style.transform = isExpanded ? 'rotate(0deg)' : 'rotate(180deg)';
                }
            }
        });
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
