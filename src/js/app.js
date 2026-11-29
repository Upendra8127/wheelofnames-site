var safeStorage = (typeof window !== 'undefined' && window.safeStorage) ? window.safeStorage : {
    getItem(key, fallback = null) {
        try {
            if (typeof window !== 'undefined' && window.localStorage) {
                const val = window.localStorage.getItem(key);
                return val !== null ? val : fallback;
            }
        } catch (e) {}
        return fallback;
    },
    setItem(key, value) {
        try {
            if (typeof window !== 'undefined' && window.localStorage) {
                window.localStorage.setItem(key, value);
            }
        } catch (e) {}
    },
    removeItem(key) {
        try {
            if (typeof window !== 'undefined' && window.localStorage) {
                window.localStorage.removeItem(key);
            }
        } catch (e) {}
    }
};

function showToast(msg) {
    if (typeof document === 'undefined') return;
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
    if (typeof window !== 'undefined') {
        if (window._toastTimeout) clearTimeout(window._toastTimeout);
        window._toastTimeout = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
        }, 3500);
    }
}
if (typeof window !== 'undefined') {
    window.showToast = showToast;
}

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

function renderWinnerCertificate(canvas, winnerName, toolKey) {
    if (!canvas) return;
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    const meta = (toolKey && TOOL_METADATA[toolKey]) ? TOOL_METADATA[toolKey] : (typeof getCurrentToolMeta === 'function' ? getCurrentToolMeta() : null) || {
        name: 'Wheel of Names USA',
        category: 'Universal Selection',
        awardTitle: 'OFFICIAL CERTIFICATE OF VICTORY',
        citation: 'was fairly and cryptographically selected as the certified winner by random wheel spin.'
    };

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
    ctx.fillText(`★ ${(meta.category || 'UNIVERSAL SELECTION').toUpperCase()} ★`, 600, 165);

    ctx.fillStyle = '#B45309';
    ctx.font = '900 32px "Poppins", sans-serif';
    ctx.fillText(meta.awardTitle || 'OFFICIAL CERTIFICATE OF VICTORY', 600, 210);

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
    ctx.fillText(meta.citation || 'was fairly and cryptographically selected as the certified winner.', 600, 485);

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
    const serialNo = `CODE: PRNG-${hash.toString(16).toUpperCase()}-WIN`;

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
}
window.renderWinnerCertificate = renderWinnerCertificate;

function generateWinnerCertificate(winnerName, toolKey) {
    try {
        const canvas = document.createElement('canvas');
        renderWinnerCertificate(canvas, winnerName, toolKey);
        const link = document.createElement('a');
        link.download = `Official-Certificate-${winnerName.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        if (typeof showToast === 'function') showToast('<span>📜</span> <span>Certificate downloaded!</span>');
    } catch (err) {
        console.error('Failed to generate winner certificate:', err);
    }
}
window.generateWinnerCertificate = generateWinnerCertificate;

function openCertificateModal(winnerName, toolKey) {
    window.openCertificateModal = openCertificateModal;
    const certModal = document.getElementById('certificate-modal');
    const certCanvas = document.getElementById('cert-canvas');
    if (!certModal) {
        generateWinnerCertificate(winnerName, toolKey);
        return;
    }
    const canvas = certCanvas || document.createElement('canvas');
    renderWinnerCertificate(canvas, winnerName, toolKey);
    certModal.classList.remove('hidden');

    const downloadBtn = document.getElementById('cert-download-btn');
    if (downloadBtn) {
        downloadBtn.onclick = () => {
            const link = document.createElement('a');
            link.download = `Official-Certificate-${winnerName.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            if (typeof showToast === 'function') showToast('<span>📜</span> <span>Certificate downloaded!</span>');
        };
    }

    const printBtn = document.getElementById('cert-print-btn');
    if (printBtn) {
        printBtn.onclick = () => {
            const imgData = canvas.toDataURL('image/png');
            const printWin = window.open('', '_blank');
            if (printWin) {
                printWin.document.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>Print Official Certificate - ${winnerName}</title>
                        <style>
                            body { margin: 0; padding: 20px; display: flex; align-items: center; justify-content: center; min-height: 90vh; background: #ffffff; }
                            img { max-width: 100%; height: auto; }
                            @media print {
                                body { padding: 0; }
                                img { width: 100%; }
                            }
                        </style>
                    </head>
                    <body>
                        <img src="${imgData}" onload="setTimeout(function(){ window.print(); window.close(); }, 300);" />
                    </body>
                    </html>
                `);
                printWin.document.close();
            }
        };
    }

    const closeBtn = document.getElementById('close-cert-modal-btn');
    if (closeBtn) {
        closeBtn.onclick = () => certModal.classList.add('hidden');
    }
}
window.openCertificateModal = openCertificateModal;

function initApp() {
    // 1. Initialize Wheel Engine
    const els = {
        canvas: document.getElementById('wheel-canvas'),
        confettiCanvas: document.getElementById('confetti-canvas'),
        nameInput: document.getElementById('name-input'),
        entryCount: document.getElementById('entry-count') || document.getElementById('entries-tab-badge') || document.getElementById('entries-tab-count'),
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

        // Immediately sync entries & render initial slices
        if (els.nameInput && els.nameInput.value.trim()) {
            engine.updateNames();
        }
        updateTabCounts();

        // Bind UI Controls
        if (els.nameInput) {
            els.nameInput.addEventListener('input', () => {
                if (window.multiWheelManager && document.getElementById('multi-wheel-container') && !document.getElementById('multi-wheel-container').classList.contains('hidden')) {
                    window.multiWheelManager.handleStudioInputChange();
                } else if (engine) {
                    engine.updateNames();
                }
                updateTabCounts();
            });
        }
        if (els.spinButton) els.spinButton.addEventListener('click', () => engine.spin());
        
        const shuffleBtn = document.getElementById('shuffle-button');
        if (shuffleBtn) {
            shuffleBtn.addEventListener('click', () => {
                if (window.multiWheelManager && document.getElementById('multi-wheel-container') && !document.getElementById('multi-wheel-container').classList.contains('hidden')) {
                    const mw = window.multiWheelManager;
                    const curW = mw.wheels[mw.activeWheelIndex];
                    if (curW) {
                        if (typeof window !== 'undefined' && typeof window.cryptoShuffle === 'function') {
                            window.cryptoShuffle(curW.names);
                        } else {
                            curW.names.sort(() => Math.random() - 0.5);
                        }
                        if (curW.engine) {
                            curW.engine.names = [...curW.names];
                            curW.engine.updateNames();
                        }
                        mw.syncToStudio();
                        mw.saveState();
                    }
                } else if (engine) {
                    if (typeof window !== 'undefined' && typeof window.cryptoShuffle === 'function') {
                        window.cryptoShuffle(engine.names);
                    } else {
                        engine.names.sort(() => Math.random() - 0.5);
                    }
                    els.nameInput.value = engine.names.join('\n'); 
                    engine.updateNames();
                }
            });
        }
        
        const sortBtn = document.getElementById('sort-button');
        if (sortBtn) {
            sortBtn.addEventListener('click', () => {
                if (window.multiWheelManager && document.getElementById('multi-wheel-container') && !document.getElementById('multi-wheel-container').classList.contains('hidden')) {
                    const mw = window.multiWheelManager;
                    const curW = mw.wheels[mw.activeWheelIndex];
                    if (curW) {
                        curW.names.sort((a,b) => a.localeCompare(b));
                        if (curW.engine) {
                            curW.engine.names = [...curW.names];
                            curW.engine.updateNames();
                        }
                        mw.syncToStudio();
                        mw.saveState();
                    }
                } else if (engine) {
                    engine.names.sort((a,b) => a.localeCompare(b)); 
                    els.nameInput.value = engine.names.join('\n'); 
                    engine.updateNames();
                }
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

        // Certificate Modal Trigger
        const downloadCertBtn = document.getElementById('download-cert-button');
        if (downloadCertBtn) {
            downloadCertBtn.addEventListener('click', () => {
                const winnerToAward = engine ? (engine.lastWinner || 'Champion') : 'Champion';
                openCertificateModal(winnerToAward);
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
                engine.setSoundTheme(e.target.value);
            });
        }

        // Multi-Winner Count Selector
        const winnerCountSelect = document.getElementById('winner-count-select');
        if (winnerCountSelect) {
            winnerCountSelect.addEventListener('change', (e) => {
                engine.setWinnersCount(parseInt(e.target.value, 10));
            });
        }

        // -------------------------------------------------------------
        // FULLSCREEN PRESENTER & ZEN MODE CONTROLLER
        // -------------------------------------------------------------
        const injectZenModeStyles = () => {
            if (typeof document === 'undefined' || document.getElementById('zen-mode-dynamic-styles')) return;
            const style = document.createElement('style');
            style.id = 'zen-mode-dynamic-styles';
            style.textContent = `
                :fullscreen, :-webkit-full-screen, :-moz-full-screen, :-ms-fullscreen {
                    overflow-x: hidden !important;
                    overflow-y: auto !important;
                    background-color: #f8fafc !important;
                }
                html:fullscreen, html:-webkit-full-screen, html:-moz-full-screen, html:-ms-fullscreen {
                    overflow-x: hidden !important;
                    overflow-y: auto !important;
                }
                body.zen-mode {
                    overflow-x: hidden !important;
                    overflow-y: auto !important;
                    min-height: 100vh !important;
                }
                body.zen-mode main {
                    overflow: visible !important;
                }
                #winner-modal,
                #certificate-modal,
                #history-modal,
                #wheel-config-modal,
                #embed-modal,
                #import-modal,
                #review-modal,
                #multi-winner-modal,
                #multi-single-winner-modal {
                    z-index: 100000 !important;
                }
                body.zen-mode #quick-fullscreen-btn {
                    background-color: #0f172a !important;
                    color: #ffffff !important;
                    border-color: #0f172a !important;
                }
                #zen-floating-exit-btn {
                    position: fixed;
                    top: 1rem;
                    right: 1rem;
                    z-index: 99999;
                    background: rgba(15, 23, 42, 0.92);
                    color: #ffffff;
                    font-weight: 800;
                    font-size: 13px;
                    padding: 8px 16px;
                    border-radius: 9999px;
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
                    backdrop-filter: blur(8px);
                    border: 1px solid rgba(255, 255, 255, 0.25);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    transition: all 0.2s ease;
                }
                #zen-floating-exit-btn:hover {
                    background: #0f172a;
                    transform: scale(1.04);
                }
            `;
            document.head.appendChild(style);
        };
        injectZenModeStyles();

        const isNativeFullscreenActive = () => {
            return Boolean(
                document.fullscreenElement ||
                document.webkitFullscreenElement ||
                document.mozFullScreenElement ||
                document.msFullscreenElement
            );
        };

        const enterZenPresenter = () => {
            injectZenModeStyles();
            document.body.classList.add('zen-mode');
            const wheelContainer = document.getElementById('wheel-container');
            if (wheelContainer) wheelContainer.classList.add('zen-active');

            let exitBtn = document.getElementById('zen-floating-exit-btn');
            if (!exitBtn) {
                exitBtn = document.createElement('button');
                exitBtn.id = 'zen-floating-exit-btn';
                exitBtn.type = 'button';
                exitBtn.innerHTML = '<span>✕</span> <span>Exit Fullscreen</span> <kbd style="font-family: monospace; font-size: 10px; background: rgba(255,255,255,0.2); padding: 2px 5px; border-radius: 4px; margin-left: 4px;">Esc</kbd>';
                exitBtn.addEventListener('click', () => exitZenPresenter());
                document.body.appendChild(exitBtn);
            }
            exitBtn.style.display = 'flex';

            const quickFsBtn = document.getElementById('quick-fullscreen-btn');
            if (quickFsBtn) {
                quickFsBtn.innerHTML = '<span>✕</span> <span class="hidden xs:inline">Exit Fullscreen</span>';
            }

            // Native fullscreen request with cross-browser prefixes
            if (!isNativeFullscreenActive()) {
                const docEl = document.documentElement;
                const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
                if (typeof req === 'function') {
                    try {
                        const p = req.call(docEl);
                        if (p && typeof p.catch === 'function') p.catch(() => {});
                    } catch (e) {}
                }
            }

            if (engine) {
                engine.resize();
                setTimeout(() => engine.resize(), 100);
                setTimeout(() => engine.resize(), 300);
            }
            showToast('<span>⛶</span> <span>Entered Fullscreen Mode</span>');
        };

        const exitZenPresenter = () => {
            document.body.classList.remove('zen-mode');
            const wheelContainer = document.getElementById('wheel-container');
            if (wheelContainer) wheelContainer.classList.remove('zen-active');

            const exitBtn = document.getElementById('zen-floating-exit-btn');
            if (exitBtn) {
                exitBtn.style.display = 'none';
            }

            const quickFsBtn = document.getElementById('quick-fullscreen-btn');
            if (quickFsBtn) {
                quickFsBtn.innerHTML = '<span>⛶</span> <span class="hidden xs:inline">Fullscreen</span>';
            }

            if (isNativeFullscreenActive()) {
                const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
                if (typeof exit === 'function') {
                    try {
                        const p = exit.call(document);
                        if (p && typeof p.catch === 'function') p.catch(() => {});
                    } catch (e) {}
                }
            }

            if (engine) {
                engine.resize();
                setTimeout(() => engine.resize(), 100);
                setTimeout(() => engine.resize(), 250);
            }
            showToast('<span>⛶</span> <span>Exited Fullscreen Mode</span>');
        };

        const toggleFullscreenMode = () => {
            if (document.body.classList.contains('zen-mode') || isNativeFullscreenActive()) {
                exitZenPresenter();
            } else {
                enterZenPresenter();
            }
        };

        window.enterZenPresenter = enterZenPresenter;
        window.exitZenPresenter = exitZenPresenter;
        window.toggleFullscreenMode = toggleFullscreenMode;

        // Listen for native Fullscreen state change (e.g. user hits Esc or browser exit)
        const handleFullscreenChange = () => {
            if (!isNativeFullscreenActive() && document.body.classList.contains('zen-mode')) {
                exitZenPresenter();
            }
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('mozfullscreenchange', handleFullscreenChange);
        document.addEventListener('MSFullscreenChange', handleFullscreenChange);



        const fullscreenBtn = document.getElementById('fullscreen-btn');
        if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreenMode);

        const quickFullscreenBtn = document.getElementById('quick-fullscreen-btn');
        if (quickFullscreenBtn) quickFullscreenBtn.addEventListener('click', toggleFullscreenMode);

        // Shareable Link Encoder
        const handleShareWheel = () => {
            if (!els.nameInput) return;
            const encoded = encodeURIComponent(els.nameInput.value);
            const url = new URL(window.location.href);
            url.searchParams.delete('list');
            url.hash = `names=${encoded}`;
            navigator.clipboard.writeText(url.toString()).then(() => {
                showToast('<span>🔗</span> <span>Shareable link copied to clipboard!</span>');
            }).catch(() => {
                prompt('Copy this shareable link:', url.toString());
            });
        };

        const shareBtn = document.getElementById('share-btn');
        if (shareBtn) shareBtn.addEventListener('click', handleShareWheel);

        const shareWheelBtn = document.getElementById('share-wheel-btn');
        if (shareWheelBtn) shareWheelBtn.addEventListener('click', handleShareWheel);

        // Embed Code Generator & Modal Handlers
        const handleEmbedWheel = () => {
            const embedModal = document.getElementById('embed-modal');
            const embedTextarea = document.getElementById('embed-code-textarea');
            const copyStatus = document.getElementById('embed-copy-status');
            if (copyStatus) copyStatus.textContent = '';
            
            let embedUrl = 'https://wheelofnames-usa.com/embed';
            if (els.nameInput && els.nameInput.value.trim()) {
                const encoded = encodeURIComponent(els.nameInput.value.trim());
                embedUrl += `#names=${encoded}`;
            }
            const snippet = `<iframe src="${embedUrl}" width="100%" height="540" frameborder="0" scrolling="no" style="border-radius: 16px; border: 1px solid #e2e8f0; max-width: 600px; margin: 0 auto; display: block;" allow="autoplay"></iframe>\n<p style="font-size: 11px; text-align: center; color: #64748b; margin-top: 6px; font-family: sans-serif;">Powered by <a href="https://wheelofnames-usa.com" target="_blank" rel="noopener" style="color: #ff2040; font-weight: bold; text-decoration: none;">Wheel of Names</a></p>`;
            
            if (embedTextarea) embedTextarea.value = snippet;
            if (embedModal) embedModal.classList.remove('hidden');
        };

        const navEmbedBtn = document.getElementById('nav-embed-btn');
        if (navEmbedBtn) navEmbedBtn.addEventListener('click', handleEmbedWheel);

        const embedWheelBtn = document.getElementById('embed-wheel-btn');
        if (embedWheelBtn) embedWheelBtn.addEventListener('click', handleEmbedWheel);

        const closeEmbedModalBtn = document.getElementById('close-embed-modal-btn');
        if (closeEmbedModalBtn) {
            closeEmbedModalBtn.addEventListener('click', () => {
                const m = document.getElementById('embed-modal');
                if (m) m.classList.add('hidden');
            });
        }

        const closeEmbedBottomBtn = document.getElementById('close-embed-bottom-btn');
        if (closeEmbedBottomBtn) {
            closeEmbedBottomBtn.addEventListener('click', () => {
                const m = document.getElementById('embed-modal');
                if (m) m.classList.add('hidden');
            });
        }

        const copyEmbedCodeBtn = document.getElementById('copy-embed-code-btn');
        if (copyEmbedCodeBtn) {
            copyEmbedCodeBtn.addEventListener('click', () => {
                const embedTextarea = document.getElementById('embed-code-textarea');
                const copyStatus = document.getElementById('embed-copy-status');
                if (embedTextarea) {
                    navigator.clipboard.writeText(embedTextarea.value).then(() => {
                        if (copyStatus) copyStatus.textContent = '✓ Copied to clipboard!';
                        showToast('<span>&lt;/&gt;</span> <span>Embed code copied to clipboard!</span>');
                        setTimeout(() => { if (copyStatus) copyStatus.textContent = ''; }, 3000);
                    }).catch(() => {
                        embedTextarea.select();
                        document.execCommand('copy');
                        if (copyStatus) copyStatus.textContent = '✓ Copied!';
                    });
                }
            });
        }

        // Global Keyboard Shortcuts (Ctrl+Enter to spin, Esc to close modals or exit fullscreen)
        const handleGlobalKeyDown = (e) => {
            if (e._handledByApp) return;
            e._handledByApp = true;

            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                if (engine && !engine.isSpinning && engine.names.length >= 2) {
                    engine.spin();
                }
            } else if (e.key === 'Escape') {
                let modalClosed = false;
                if (els.winnerModal && !els.winnerModal.classList.contains('hidden')) {
                    els.winnerModal.classList.add('hidden');
                    if (engine) engine.updateNames();
                    modalClosed = true;
                }
                const histModal = document.getElementById('history-modal');
                if (histModal && !histModal.classList.contains('hidden')) {
                    histModal.classList.add('hidden');
                    modalClosed = true;
                }
                const certModal = document.getElementById('certificate-modal');
                if (certModal && !certModal.classList.contains('hidden')) {
                    certModal.classList.add('hidden');
                    modalClosed = true;
                }
                const embedModal = document.getElementById('embed-modal');
                if (embedModal && !embedModal.classList.contains('hidden')) {
                    embedModal.classList.add('hidden');
                    modalClosed = true;
                }
                const cfgModal = document.getElementById('wheel-config-modal');
                if (cfgModal && !cfgModal.classList.contains('hidden')) {
                    cfgModal.classList.add('hidden');
                    modalClosed = true;
                }
                const importModal = document.getElementById('import-modal');
                if (importModal && !importModal.classList.contains('hidden')) {
                    importModal.classList.add('hidden');
                    modalClosed = true;
                }
                const reviewModal = document.getElementById('review-modal');
                if (reviewModal && !reviewModal.classList.contains('hidden')) {
                    reviewModal.classList.add('hidden');
                    modalClosed = true;
                }
                const multiWinnerModal = document.getElementById('multi-winner-modal');
                if (multiWinnerModal && !multiWinnerModal.classList.contains('hidden')) {
                    multiWinnerModal.classList.add('hidden');
                    modalClosed = true;
                }
                const multiSingleModal = document.getElementById('multi-single-winner-modal');
                if (multiSingleModal && !multiSingleModal.classList.contains('hidden')) {
                    multiSingleModal.classList.add('hidden');
                    modalClosed = true;
                }

                // If no modal was open, and we are in zen-mode / fullscreen, exit zen presenter!
                if (!modalClosed && document.body.classList.contains('zen-mode')) {
                    exitZenPresenter();
                }
            }
        };

        document.addEventListener('keydown', handleGlobalKeyDown);
        window.addEventListener('keydown', handleGlobalKeyDown);

        const historyBtn = document.getElementById('history-button');
        if (historyBtn) {
            historyBtn.addEventListener('click', () => {
                const esc = (typeof window !== 'undefined' && window.escapeHtml) ? window.escapeHtml : (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
                els.historyList.innerHTML = engine.winnerHistory.map((w,i) => 
                    `<li class="border-b dark:border-gray-700 p-2">#${engine.winnerHistory.length-i} ${esc(w)}</li>`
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
                engine.winnerHistoryWithMeta = [];
                document.getElementById('history-modal').classList.add('hidden'); 
                updateTabCounts();
                renderResultsHistory();
            });
        }

        // -------------------------------------------------------------
        // WHEEL QUICK-ACTION BAR CONTROLS
        // -------------------------------------------------------------
        const quickShuffleBtn = document.getElementById('quick-shuffle-btn');
        if (quickShuffleBtn && els.nameInput && engine) {
            quickShuffleBtn.addEventListener('click', () => {
                if (typeof window !== 'undefined' && typeof window.cryptoShuffle === 'function') {
                    window.cryptoShuffle(engine.names);
                } else {
                    engine.names.sort(() => Math.random() - 0.5);
                }
                els.nameInput.value = engine.names.join('\n');
                engine.updateNames();
                updateTabCounts();
                showToast('<span>🔀</span> <span>Entries shuffled!</span>');
            });
        }

        const quickSoundBtn = document.getElementById('quick-sound-btn');
        const quickSoundIcon = document.getElementById('quick-sound-icon');
        const quickSoundLabel = document.getElementById('quick-sound-label');
        const updateSoundBtnUI = () => {
            if (!engine) return;
            const isMuted = engine.isMuted || engine.soundProfile === 'mute';
            if (quickSoundIcon) quickSoundIcon.textContent = isMuted ? '🔇' : '🔊';
            if (quickSoundLabel) quickSoundLabel.textContent = isMuted ? 'Sound OFF' : 'Sound ON';
            if (quickSoundBtn) {
                if (isMuted) {
                    quickSoundBtn.classList.add('bg-rose-50', 'text-rose-600', 'border-rose-200');
                } else {
                    quickSoundBtn.classList.remove('bg-rose-50', 'text-rose-600', 'border-rose-200');
                }
            }
            const themeSelect = document.getElementById('sound-theme-select');
            if (themeSelect) {
                themeSelect.value = isMuted ? 'mute' : (engine.soundProfile || 'casino');
            }
        };

        if (quickSoundBtn && engine) {
            quickSoundBtn.addEventListener('click', () => {
                const nextMute = !(engine.isMuted || engine.soundProfile === 'mute');
                engine.setSoundMuted(nextMute);
                if (nextMute) {
                    engine.setSoundTheme('mute');
                } else {
                    const savedTheme = safeStorage.getItem('wheel_sound_theme_backup') || 'casino';
                    engine.setSoundTheme(savedTheme === 'mute' ? 'casino' : savedTheme);
                }
                updateSoundBtnUI();
                showToast(nextMute ? '<span>🔇</span> <span>Sound muted</span>' : '<span>🔊</span> <span>Sound unmuted</span>');
            });
            updateSoundBtnUI();
        }

        const quickSettingsBtn = document.getElementById('quick-settings-btn');
        if (quickSettingsBtn) {
            quickSettingsBtn.addEventListener('click', () => {
                switchStudioTab('settings');
                const studioCard = document.querySelector('.controls.studio-card');
                if (studioCard && window.innerWidth < 992) {
                    studioCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        }

        // -------------------------------------------------------------
        // UNIFIED 3-TAB STUDIO CARD & CONTROLS
        // -------------------------------------------------------------
        function updateTabCounts() {
            const entriesCount = engine ? engine.names.length : 0;
            const resultsCount = engine ? engine.winnerHistory.length : 0;

            const entriesBadge = document.getElementById('entries-tab-badge');
            const entriesCountEl = document.getElementById('entries-tab-count');
            const resultsBadge = document.getElementById('results-tab-badge');
            const resultsCountEl = document.getElementById('results-tab-count');

            if (entriesBadge) entriesBadge.textContent = entriesCount;
            if (entriesCountEl) entriesCountEl.textContent = entriesCount;
            if (resultsBadge) resultsBadge.textContent = resultsCount;
            if (resultsCountEl) resultsCountEl.textContent = resultsCount;
        }
        window.updateTabCounts = updateTabCounts;

        function renderResultsHistory() {
            const list = document.getElementById('results-history-list');
            const emptyState = document.getElementById('results-empty-state');
            if (!list || !engine) return;

            if (!engine.winnerHistoryWithMeta || engine.winnerHistoryWithMeta.length === 0) {
                if (engine.winnerHistory && engine.winnerHistory.length > 0) {
                    engine.winnerHistoryWithMeta = engine.winnerHistory.map(w => ({
                        name: w,
                        time: 'Earlier'
                    }));
                } else {
                    engine.winnerHistoryWithMeta = [];
                }
            }

            if (engine.winnerHistoryWithMeta.length === 0) {
                list.innerHTML = '';
                if (emptyState) emptyState.classList.remove('hidden');
                return;
            }

            if (emptyState) emptyState.classList.add('hidden');
            const esc = (typeof window !== 'undefined' && window.escapeHtml) ? window.escapeHtml : (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
            list.innerHTML = engine.winnerHistoryWithMeta.map((item, idx) => `
                <li class="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100/80 transition shadow-2xs">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-400 to-amber-500 text-white text-[11px] font-black flex items-center justify-center shadow-2xs flex-shrink-0">🏆</span>
                        <span class="font-black text-slate-800 text-xs sm:text-sm truncate">${esc(item.name)}</span>
                    </div>
                    <div class="flex items-center gap-2 flex-shrink-0">
                        <span class="text-[10px] text-slate-400 font-bold">${esc(item.time || 'Just now')}</span>
                        <span class="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Winner</span>
                    </div>
                </li>
            `).join('');
        }
        window.renderResultsHistory = renderResultsHistory;

        function switchStudioTab(tabKey) {
            const tabs = ['entries', 'results', 'settings'];
            if (!tabs.includes(tabKey)) tabKey = 'entries';

            tabs.forEach(k => {
                const btn = document.getElementById(`studio-tab-btn-${k}`);
                const panel = document.getElementById(`studio-tab-panel-${k}`);
                if (btn) {
                    if (k === tabKey) {
                        btn.className = 'studio-tab-btn active py-2 px-1 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer bg-white text-slate-900 shadow-xs font-black';
                    } else {
                        btn.className = 'studio-tab-btn py-2 px-1 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer text-slate-500 hover:text-slate-800 font-bold';
                    }
                }
                if (panel) {
                    if (k === tabKey) {
                        panel.classList.remove('hidden');
                    } else {
                        panel.classList.add('hidden');
                    }
                }
            });

            if (tabKey === 'results') {
                renderResultsHistory();
                if (engine && typeof engine.renderLeaderboard === 'function') {
                    engine.renderLeaderboard();
                }
            }
        }
        window.switchStudioTab = switchStudioTab;

        const tabBtnEntries = document.getElementById('studio-tab-btn-entries');
        const tabBtnResults = document.getElementById('studio-tab-btn-results');
        const tabBtnSettings = document.getElementById('studio-tab-btn-settings');
        if (tabBtnEntries) tabBtnEntries.addEventListener('click', () => switchStudioTab('entries'));
        if (tabBtnResults) tabBtnResults.addEventListener('click', () => switchStudioTab('results'));
        if (tabBtnSettings) tabBtnSettings.addEventListener('click', () => switchStudioTab('settings'));

        const clearResultsBtn = document.getElementById('clear-results-btn');
        if (clearResultsBtn) {
            clearResultsBtn.addEventListener('click', () => {
                if (engine) {
                    engine.winnerHistory = [];
                    engine.winnerHistoryWithMeta = [];
                    updateTabCounts();
                    renderResultsHistory();
                    showToast('<span>🗑️</span> <span>Results cleared</span>');
                }
            });
        }

        // Tab 1 Actions
        const clearBtn = document.getElementById('clear-button');
        if (clearBtn && els.nameInput) {
            clearBtn.addEventListener('click', () => {
                els.nameInput.value = '';
                if (window.multiWheelManager && document.getElementById('multi-wheel-container') && !document.getElementById('multi-wheel-container').classList.contains('hidden')) {
                    window.multiWheelManager.handleStudioInputChange();
                } else if (engine) {
                    engine.updateNames();
                }
                updateTabCounts();
                showToast('<span>🗑️</span> <span>Entries cleared</span>');
            });
        }

        // Tab 1 Inline Quick-Add Controller (Zero Dialogs / Seamless In-Place Entry)
        const setupInlineAddEntry = () => {
            const addEntryBtn = document.getElementById('add-entry-btn');
            if (!addEntryBtn || !els.nameInput) return;

            let container = document.getElementById('inline-add-container');
            if (!container) {
                container = document.createElement('div');
                container.id = 'inline-add-container';
                container.className = 'hidden transition-all duration-200 mt-2';
                container.innerHTML = `
                    <div class="bg-indigo-50/90 border-2 border-indigo-200 rounded-2xl p-2 shadow-xs flex flex-col gap-1.5 inline-add-animate">
                        <div class="flex items-center gap-1.5">
                            <span class="pl-1 text-sm select-none">✍️</span>
                            <input type="text" id="inline-entry-input" placeholder="Type choice & press Enter ↵" autocomplete="off" class="flex-1 bg-transparent text-slate-900 font-bold text-xs sm:text-sm outline-none placeholder:text-indigo-400/80">
                            <button id="inline-add-submit-btn" type="button" class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer flex items-center gap-1">
                                <span>+</span> <span>Add</span>
                            </button>
                            <button id="inline-add-close-btn" type="button" title="Close (Esc)" class="w-7 h-7 rounded-xl bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-700 text-xs font-bold flex items-center justify-center transition cursor-pointer border border-indigo-100">
                                ✕
                            </button>
                        </div>
                        <div class="flex items-center justify-between text-[10px] text-indigo-500 font-medium px-1">
                            <span>Press <kbd class="px-1 py-0.5 bg-white rounded border border-indigo-200 font-mono font-bold text-indigo-700">Enter ↵</kbd> to add rapidly</span>
                            <span id="inline-add-status" class="font-bold text-emerald-600 transition-opacity"></span>
                        </div>
                    </div>
                `;
                els.nameInput.parentNode.insertBefore(container, els.nameInput.nextSibling);
            }

            const input = document.getElementById('inline-entry-input');
            const submitBtn = document.getElementById('inline-add-submit-btn');
            const closeBtn = document.getElementById('inline-add-close-btn');
            const statusEl = document.getElementById('inline-add-status');

            const openBar = () => {
                container.classList.remove('hidden');
                if (input) {
                    input.focus();
                    input.select();
                }
            };

            const closeBar = () => {
                container.classList.add('hidden');
                if (statusEl) statusEl.textContent = '';
            };

            const handleAdd = () => {
                if (!input) return;
                const newChoice = input.value.trim();
                if (!newChoice) {
                    input.classList.add('border-b-2', 'border-rose-400');
                    setTimeout(() => input.classList.remove('border-b-2', 'border-rose-400'), 1200);
                    return;
                }

                const cur = els.nameInput.value.trim();
                els.nameInput.value = cur ? `${cur}\n${newChoice}` : newChoice;
                if (window.multiWheelManager && document.getElementById('multi-wheel-container') && !document.getElementById('multi-wheel-container').classList.contains('hidden')) {
                    window.multiWheelManager.handleStudioInputChange();
                } else if (engine) {
                    engine.updateNames();
                }
                updateTabCounts();

                // Subtle visual feedback on textarea
                els.nameInput.classList.add('pulse-success');
                setTimeout(() => els.nameInput.classList.remove('pulse-success'), 400);
                els.nameInput.scrollTop = els.nameInput.scrollHeight;

                if (statusEl) {
                    statusEl.textContent = `✓ Added "${newChoice}"`;
                    setTimeout(() => { if (statusEl) statusEl.textContent = ''; }, 1600);
                }
                if (typeof showToast === 'function') {
                    showToast(`<span>+</span> <span>Added "${newChoice}"</span>`);
                }

                // Reset and keep focus for rapid multi-entry!
                input.value = '';
                input.focus();
            };

            addEntryBtn.addEventListener('click', () => {
                if (container.classList.contains('hidden')) {
                    openBar();
                } else {
                    if (input) input.focus();
                }
            });

            if (submitBtn) submitBtn.addEventListener('click', handleAdd);
            if (closeBtn) closeBtn.addEventListener('click', closeBar);

            if (input) {
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAdd();
                    } else if (e.key === 'Escape') {
                        e.preventDefault();
                        closeBar();
                    }
                });
            }
        };
        setupInlineAddEntry();

        const ideasBtn = document.getElementById('ideas-btn');
        if (ideasBtn && els.nameInput) {
            ideasBtn.addEventListener('click', () => {
                const toolMeta = (typeof window.getCurrentToolMeta === 'function') ? window.getCurrentToolMeta() : null;
                const pool = (toolMeta && toolMeta.ideas && toolMeta.ideas.length > 0) ? toolMeta.ideas : [
                    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
                    'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'Austin'
                ];
                const r = (typeof window !== 'undefined' && window.getCryptoRandom) ? window.getCryptoRandom() : Math.random();
                const pickedIdea = pool[Math.floor(r * pool.length)];
                const cur = els.nameInput.value.trim();
                els.nameInput.value = cur ? `${cur}\n${pickedIdea}` : pickedIdea;
                if (engine) engine.updateNames();
                updateTabCounts();
                const esc = (typeof window !== 'undefined' && window.escapeHtml) ? window.escapeHtml : (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
                showToast(`<span>💡</span> <span>Added idea: "${esc(pickedIdea)}"</span>`);
            });
        }

        // Tab 3 Settings Controls
        const soundThemeSelect = document.getElementById('sound-theme-select');
        if (soundThemeSelect && engine) {
            soundThemeSelect.value = engine.soundProfile || 'casino';
            soundThemeSelect.addEventListener('change', (e) => {
                const theme = e.target.value;
                if (theme === 'mute') {
                    engine.setSoundMuted(true);
                    engine.setSoundTheme('mute');
                } else {
                    engine.setSoundMuted(false);
                    engine.setSoundTheme(theme);
                    safeStorage.setItem('wheel_sound_theme_backup', theme);
                    engine.playTickSound();
                }
                updateSoundBtnUI();
            });
        }

        // Web Speech API Voice Announcer Setup
        const voiceToggle = document.getElementById('voice-announcer-toggle');
        const voiceActorSelect = document.getElementById('voice-actor-select');
        const testVoiceBtn = document.getElementById('test-voice-btn');

        const populateVoiceActors = () => {
            if (!voiceActorSelect || !window.speechSynthesis) return;
            const voices = window.speechSynthesis.getVoices();
            if (voices.length === 0) return;

            const savedVoice = safeStorage.getItem('wheel_voice_actor') || '';
            voiceActorSelect.innerHTML = '';

            const sorted = [...voices].sort((a, b) => {
                const aEn = a.lang.startsWith('en');
                const bEn = b.lang.startsWith('en');
                if (aEn && !bEn) return -1;
                if (!aEn && bEn) return 1;
                return a.name.localeCompare(b.name);
            });

            sorted.forEach(v => {
                const opt = document.createElement('option');
                opt.value = v.name;
                opt.textContent = `${v.name} (${v.lang})`;
                if (v.name === savedVoice || (!savedVoice && v.default)) {
                    opt.selected = true;
                }
                voiceActorSelect.appendChild(opt);
            });

            if (engine) {
                engine.voiceActor = voiceActorSelect.value;
            }
        };

        if (window.speechSynthesis) {
            populateVoiceActors();
            if (window.speechSynthesis.onvoiceschanged !== undefined) {
                window.speechSynthesis.onvoiceschanged = populateVoiceActors;
            }
        }

        if (voiceToggle && engine) {
            voiceToggle.checked = engine.voiceAnnouncerEnabled;
            voiceToggle.addEventListener('change', () => {
                engine.setVoiceAnnouncer(voiceToggle.checked, voiceActorSelect ? voiceActorSelect.value : '');
                showToast(voiceToggle.checked ? '<span>🎙️</span> <span>Voice Announcer enabled</span>' : '<span>🔇</span> <span>Voice Announcer disabled</span>');
            });
        }

        if (voiceActorSelect && engine) {
            voiceActorSelect.addEventListener('change', () => {
                engine.voiceActor = voiceActorSelect.value;
                safeStorage.setItem('wheel_voice_actor', voiceActorSelect.value);
            });
        }

        const voiceVolumeSlider = document.getElementById('voice-volume-slider');
        const voiceVolumeVal = document.getElementById('voice-volume-val');
        if (voiceVolumeSlider && engine) {
            voiceVolumeSlider.addEventListener('input', () => {
                const val = voiceVolumeSlider.value;
                if (voiceVolumeVal) voiceVolumeVal.textContent = `${val}%`;
                engine.setVoiceVolume(val / 100);
            });
            const savedVoiceVol = safeStorage.getItem('wheel_voice_volume');
            if (savedVoiceVol !== null) {
                voiceVolumeSlider.value = savedVoiceVol;
                if (voiceVolumeVal) voiceVolumeVal.textContent = `${savedVoiceVol}%`;
                engine.setVoiceVolume(parseFloat(savedVoiceVol) / 100);
            } else {
                voiceVolumeSlider.value = 100;
                if (voiceVolumeVal) voiceVolumeVal.textContent = '100%';
                engine.setVoiceVolume(1.0);
            }
        }

        if (testVoiceBtn && engine) {
            testVoiceBtn.addEventListener('click', () => {
                if (!window.speechSynthesis) {
                    showToast('<span>⚠️</span> <span>Speech synthesis not supported on this browser</span>');
                    return;
                }
                const phrase = "And the official winner is... Champion! Congratulations!";
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(phrase);
                utterance.rate = 1.0;
                utterance.pitch = 1.05;
                utterance.volume = Math.min(1, Math.max(0, typeof engine.voiceVolume === 'number' ? engine.voiceVolume : 1.0));
                if (voiceActorSelect && voiceActorSelect.value) {
                    const voices = window.speechSynthesis.getVoices();
                    const chosen = voices.find(v => v.name === voiceActorSelect.value);
                    if (chosen) utterance.voice = chosen;
                }
                window.speechSynthesis.speak(utterance);
                showToast('<span>🔊</span> <span>Playing sample voice announcement...</span>');
            });
        }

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
            });
            const savedSpin = safeStorage.getItem('wheel_spin_time');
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
                safeStorage.setItem('wheel_volume', val);
            });
            const savedVol = safeStorage.getItem('wheel_volume');
            if (savedVol) {
                volumeSlider.value = savedVol;
                if (volumeVal) volumeVal.textContent = `${savedVol}%`;
                engine.setSoundVolume(savedVol / 100);
            }
        }

        // More Settings -> Wheel Configuration Modal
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
                safeStorage.setItem('wheel_popup_win_msg', popupWinMsgInput.value);
            });
            const savedWinMsg = safeStorage.getItem('wheel_popup_win_msg');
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

        // Mystery Wheel Mode Toggle
        const mysteryToggle = document.getElementById('mystery-mode-toggle');
        if (mysteryToggle && engine) {
            mysteryToggle.checked = Boolean(engine.mysteryMode);
            mysteryToggle.addEventListener('change', () => {
                engine.setMysteryMode(mysteryToggle.checked);
                showToast(mysteryToggle.checked 
                    ? '<span>🎭</span> <span>Mystery Mode ON (Labels Masked)</span>' 
                    : '<span>👁️</span> <span>Mystery Mode OFF</span>');
            });
        }

        // Accumulation Mode Toggle
        const accumulationToggle = document.getElementById('accumulation-mode-toggle');
        if (accumulationToggle && engine) {
            accumulationToggle.checked = Boolean(engine.accumulationMode);
            accumulationToggle.addEventListener('change', () => {
                engine.setAccumulationMode(accumulationToggle.checked);
                showToast(accumulationToggle.checked 
                    ? '<span>🏆</span> <span>Accumulation Mode ON (Score Tracker)</span>' 
                    : '<span>⏹️</span> <span>Accumulation Mode OFF</span>');
            });
        }

        // Reset Scores Button
        const resetScoresBtn = document.getElementById('reset-scores-btn');
        if (resetScoresBtn && engine) {
            resetScoresBtn.addEventListener('click', () => {
                engine.resetScores();
                showToast('<span>🗑️</span> <span>Leaderboard scores reset</span>');
            });
        }

        // Google Sheets & CSV Roster 1-Click Import Controller
        const setupImportModal = () => {
            const importBtn = document.getElementById('import-btn');
            const importModal = document.getElementById('import-modal');
            const closeImportBtn = document.getElementById('close-import-modal-btn');
            const closeImportBottomBtn = document.getElementById('close-import-bottom-btn');
            
            const tabSheetsBtn = document.getElementById('import-tab-sheets-btn');
            const tabFileBtn = document.getElementById('import-tab-file-btn');
            const panelSheets = document.getElementById('import-panel-sheets');
            const panelFile = document.getElementById('import-panel-file');
            
            const sheetUrlInput = document.getElementById('google-sheet-url-input');
            const fetchSheetBtn = document.getElementById('fetch-sheet-btn');
            const sheetsStatus = document.getElementById('import-sheets-status');
            
            const dropzoneArea = document.getElementById('dropzone-area');
            const fileInput = document.getElementById('roster-file-input');
            const fileStatus = document.getElementById('import-file-status');

            if (!importBtn || !importModal) return;

            const openModal = () => {
                importModal.classList.remove('hidden');
                if (sheetUrlInput) sheetUrlInput.focus();
            };
            const closeModal = () => {
                importModal.classList.add('hidden');
                if (sheetsStatus) sheetsStatus.textContent = '';
                if (fileStatus) fileStatus.textContent = '';
            };

            importBtn.addEventListener('click', openModal);
            if (closeImportBtn) closeImportBtn.addEventListener('click', closeModal);
            if (closeImportBottomBtn) closeImportBottomBtn.addEventListener('click', closeModal);

            // Tab switching
            if (tabSheetsBtn && tabFileBtn && panelSheets && panelFile) {
                tabSheetsBtn.addEventListener('click', () => {
                    tabSheetsBtn.className = 'py-2 rounded-xl bg-white text-slate-900 shadow-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5';
                    tabFileBtn.className = 'py-2 rounded-xl text-slate-500 hover:text-slate-900 font-bold transition cursor-pointer flex items-center justify-center gap-1.5';
                    panelSheets.classList.remove('hidden');
                    panelFile.classList.add('hidden');
                });
                tabFileBtn.addEventListener('click', () => {
                    tabFileBtn.className = 'py-2 rounded-xl bg-white text-slate-900 shadow-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5';
                    tabSheetsBtn.className = 'py-2 rounded-xl text-slate-500 hover:text-slate-900 font-bold transition cursor-pointer flex items-center justify-center gap-1.5';
                    panelFile.classList.remove('hidden');
                    panelSheets.classList.add('hidden');
                });
            }

            // Google Sheets Fetch
            if (fetchSheetBtn && sheetUrlInput) {
                fetchSheetBtn.addEventListener('click', async () => {
                    const rawUrl = sheetUrlInput.value.trim();
                    if (!rawUrl) {
                        if (sheetsStatus) {
                            sheetsStatus.className = 'text-xs font-bold text-rose-600';
                            sheetsStatus.textContent = 'Please enter a valid Google Sheet URL';
                        }
                        return;
                    }

                    // Convert standard Google Sheet URL to direct CSV export URL
                    let fetchUrl = rawUrl;
                    const sheetIdMatch = rawUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
                    if (sheetIdMatch && sheetIdMatch[1]) {
                        const sheetId = sheetIdMatch[1];
                        const gidMatch = rawUrl.match(/[#&?]gid=([0-9]+)/);
                        const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
                        fetchUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
                    }

                    if (sheetsStatus) {
                        sheetsStatus.className = 'text-xs font-bold text-indigo-600 animate-pulse';
                        sheetsStatus.textContent = 'Connecting & loading roster...';
                    }

                    try {
                        const res = await fetch(fetchUrl);
                        if (!res.ok) throw new Error(`HTTP ${res.status}`);
                        const text = await res.text();
                        
                        const rows = text.split(/\r?\n/).map(r => r.trim()).filter(Boolean);
                        const extractedNames = [];
                        rows.forEach((row, i) => {
                            let firstCell = row.split(',')[0].replace(/^["']|["']$/g, '').trim();
                            if (i === 0 && /^(name|students?|full name|item|roster|first name)$/i.test(firstCell)) {
                                return;
                            }
                            if (firstCell) extractedNames.push(firstCell);
                        });

                        if (extractedNames.length === 0) {
                            throw new Error('No entries found in sheet');
                        }

                        els.nameInput.value = extractedNames.join('\n');
                        if (engine) engine.updateNames();
                        updateTabCounts();
                        closeModal();
                        showToast(`<span>📊</span> <span>Loaded ${extractedNames.length} names from Google Sheet!</span>`);
                    } catch (err) {
                        console.warn('Google Sheets fetch issue:', err);
                        if (sheetsStatus) {
                            sheetsStatus.className = 'text-xs font-bold text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200 mt-2 block';
                            sheetsStatus.innerHTML = `
                                <p class="font-bold">Direct load blocked by Google permission:</p>
                                <p class="font-normal text-[11px] text-slate-700 mt-1">1. In Sheets: <strong>File → Share → Publish to web</strong> (select CSV) and paste that link here.<br>2. Or simply <strong>copy (Ctrl+C)</strong> names in Sheets and paste directly into Entries box!</p>
                            `;
                        }
                    }
                });
            }

            // File Upload / Dropzone
            const handleFile = (file) => {
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (e) => {
                    const text = e.target.result;
                    const lines = text.split(/\r?\n/)
                        .map(l => l.split(',')[0].replace(/^["']|["']$/g, '').trim())
                        .filter(Boolean);
                    
                    if (lines.length === 0) {
                        if (fileStatus) {
                            fileStatus.className = 'text-xs font-bold text-rose-600';
                            fileStatus.textContent = 'File is empty.';
                        }
                        return;
                    }

                    if (/^(name|students?|full name|item|roster)$/i.test(lines[0])) {
                        lines.shift();
                    }

                    els.nameInput.value = lines.join('\n');
                    if (engine) engine.updateNames();
                    updateTabCounts();
                    closeModal();
                    showToast(`<span>📁</span> <span>Imported ${lines.length} entries from ${file.name}!</span>`);
                };
                reader.readAsText(file);
            };

            if (dropzoneArea && fileInput) {
                dropzoneArea.addEventListener('click', () => fileInput.click());
                fileInput.addEventListener('change', (e) => {
                    if (e.target.files && e.target.files[0]) {
                        handleFile(e.target.files[0]);
                    }
                });

                dropzoneArea.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    dropzoneArea.classList.add('border-emerald-500', 'bg-emerald-50/50');
                });
                dropzoneArea.addEventListener('dragleave', () => {
                    dropzoneArea.classList.remove('border-emerald-500', 'bg-emerald-50/50');
                });
                dropzoneArea.addEventListener('drop', (e) => {
                    e.preventDefault();
                    dropzoneArea.classList.remove('border-emerald-500', 'bg-emerald-50/50');
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleFile(e.dataTransfer.files[0]);
                    }
                });
            }
        };
        setupImportModal();

        // Initial tab count sync
        if (els.nameInput) {
            els.nameInput.addEventListener('input', () => updateTabCounts());
        }
        setTimeout(() => updateTabCounts(), 150);

        // Mode Switcher: Wheel vs Multi-Wheel vs Tournament Bracket
        const wheelContainer = document.getElementById('wheel-container');
        const bracketContainer = document.getElementById('bracket-container');
        const multiWheelContainer = document.getElementById('multi-wheel-container');
        const modeWheelBtn = document.getElementById('mode-wheel');
        const modeMultiWheelBtn = document.getElementById('mode-multiwheel');
        const modeBracketBtn = document.getElementById('mode-bracket');
        
        let tournament = null;
        let multiWheel = null;

        if (multiWheelContainer && typeof MultiWheelManager === 'function') {
            multiWheel = new MultiWheelManager(multiWheelContainer, els);
            window.multiWheelManager = multiWheel;
        }

        if (bracketContainer && typeof TournamentBracket === 'function') {
            tournament = new TournamentBracket(els.nameInput, bracketContainer, engine);
            window.tournamentBracket = tournament;
        }

        const setModeActive = (activeMode) => {
            const modes = [
                { id: 'wheel', btn: modeWheelBtn, container: wheelContainer },
                { id: 'multiwheel', btn: modeMultiWheelBtn, container: multiWheelContainer },
                { id: 'bracket', btn: modeBracketBtn, container: bracketContainer }
            ];

            modes.forEach(m => {
                if (!m.btn) return;
                if (m.id === activeMode) {
                    if (m.container) {
                        m.container.classList.remove('hidden');
                        if (m.id === 'multiwheel') m.container.classList.add('flex');
                    }
                    m.btn.className = 'px-4 sm:px-5 py-2 rounded-full font-black text-xs sm:text-sm bg-white text-indigo-600 shadow-sm transition flex items-center gap-2 cursor-pointer';
                } else {
                    if (m.container) {
                        m.container.classList.add('hidden');
                        if (m.id === 'multiwheel') m.container.classList.remove('flex');
                    }
                    m.btn.className = 'px-4 sm:px-5 py-2 rounded-full font-bold text-xs sm:text-sm text-slate-600 hover:text-indigo-600 transition flex items-center gap-2 cursor-pointer';
                }
            });

            if (multiWheel) {
                multiWheel.showStudioBar(activeMode === 'multiwheel');
                if (activeMode === 'multiwheel') {
                    multiWheel.syncToStudio();
                    multiWheel.resize();
                    setTimeout(() => multiWheel.resize(), 100);
                }
                multiWheel.updateStudioBtn();
            }

            if (activeMode === 'bracket' && tournament) {
                tournament.initBracket();
            } else if (activeMode === 'wheel') {
                if (tournament) tournament.restoreFullList();
                if (engine && els.nameInput) engine.updateNames();
                updateTabCounts();
            }
        };

        if (modeWheelBtn) modeWheelBtn.addEventListener('click', () => setModeActive('wheel'));
        if (modeMultiWheelBtn) {
            modeMultiWheelBtn.addEventListener('click', () => {
                if (multiWheel && els.nameInput && els.nameInput.value.trim()) {
                    multiWheel.syncFromSingleWheel(els.nameInput.value);
                }
                setModeActive('multiwheel');
            });
        }
        if (modeBracketBtn) modeBracketBtn.addEventListener('click', () => setModeActive('bracket'));

        // Studio Card Multi-Wheel Button (+1 Wheel replicate controller)
        const studioMultiWheelBtn = document.getElementById('studio-multi-wheel-btn');
        if (studioMultiWheelBtn) {
            studioMultiWheelBtn.addEventListener('click', () => {
                const isMultiActive = multiWheelContainer && !multiWheelContainer.classList.contains('hidden');
                if (!isMultiActive) {
                    if (multiWheel) {
                        multiWheel.syncFromSingleWheel(els.nameInput ? els.nameInput.value : '');
                    }
                    setModeActive('multiwheel');
                    if (typeof showToast === 'function') {
                        showToast('<span>🎡</span> <span>Added Wheel 2 with replicated entries!</span>');
                    }
                } else {
                    if (multiWheel) {
                        multiWheel.addWheel();
                    }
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
            updateTabCounts();
            setTimeout(() => {
                if (!engine.isSpinning) {
                    engine.resize();
                    updateTabCounts();
                }
            }, 100);
        }

        // -------------------------------------------------------------
        // GLOBAL QUICK-PRESET LOADER & TOAST ENGINE
        // -------------------------------------------------------------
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

        // Wire Use-Case Filter Tabs if present
        const filterTabs = document.querySelectorAll('.use-case-tab');
        const useCaseCards = document.querySelectorAll('.use-case-item');
        if (filterTabs.length > 0) {
            filterTabs.forEach(tab => {
                if (tab._useCaseBound) return;
                tab._useCaseBound = true;
                tab.addEventListener('click', () => {
                    filterTabs.forEach(t => {
                        t.classList.remove('active', 'bg-indigo-600', 'text-white', 'shadow-md', 'border-indigo-600');
                        t.classList.add('bg-white', 'text-slate-700', 'border-slate-200');
                    });
                    tab.classList.remove('bg-white', 'text-slate-700', 'border-slate-200');
                    tab.classList.add('active', 'bg-indigo-600', 'text-white', 'shadow-md', 'border-indigo-600');

                    const filter = tab.getAttribute('data-filter');
                    useCaseCards.forEach(card => {
                        if (filter === 'all' || card.getAttribute('data-category') === filter) {
                            card.style.display = 'flex';
                        } else {
                            card.style.display = 'none';
                        }
                    });
                });
            });
        }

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

    // 2. Header & UI Listeners (deferred to nav-menu.js when loaded)
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuToggle && mobileMenu && !(typeof window !== 'undefined' && window.__navMenuHandled) && menuToggle.dataset.navBound !== '1') {
        menuToggle.dataset.navBound = '1';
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
    if (toolsBtn && toolsMenu && !(typeof window !== 'undefined' && window.__navMenuHandled) && toolsBtn.dataset.navBound !== '1') {
        toolsBtn.dataset.navBound = '1';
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
