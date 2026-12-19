// ============================================================================
// WHEEL OF NAMES USA - LAZY NAVIGATION & MEGA-MENU HYDRATOR
// Removes ~30 KB of duplicated nav boilerplate from HTML pages while preserving
// full interactive access to all 35 specialized wheels on hover/click.
// ============================================================================
(function () {
    'use strict';

    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    window.__navMenuHandled = true;

    const CATEGORIES = [
        {
            title: 'Classroom & Edu',
            emoji: '🏫',
            boxClass: 'bg-emerald-50/40 p-4 rounded-2xl border border-emerald-100',
            hdrClass: 'text-emerald-900',
            badgeClass: 'bg-emerald-100 text-emerald-700',
            hoverClass: 'hover:text-emerald-700',
            items: [
                ['/tools/classroom-picker', '🧑‍🏫', 'Classroom Picker'],
                ['/tools/team-picker-wheel', '👥', 'Team Picker Wheel'],
                ['/tools/yes-no-picker-wheel', '⚖️', 'Yes No Picker'],
                ['/tools/number-picker-wheel', '🔢', 'Number Picker'],
                ['/tools/letter-picker-wheel', '🔠', 'Letter Picker'],
                ['/tools/country-picker-wheel', '🌍', 'Country Picker'],
                ['/tools/state-picker-wheel', '🗺️', 'US State Picker'],
                ['/tools/flag-quiz-picker-wheel', '🚩', 'Flag Quiz Picker'],
                ['/tools/writing-prompts', '✍️', 'Writing Prompts']
            ]
        },
        {
            title: 'Teams & Office',
            emoji: '💼',
            boxClass: 'bg-indigo-50/40 p-4 rounded-2xl border border-indigo-100',
            hdrClass: 'text-indigo-900',
            badgeClass: 'bg-indigo-100 text-indigo-700',
            hoverClass: 'hover:text-indigo-700',
            items: [
                ['/tools/team-standups', '🗣️', 'Team Standups'],
                ['/tools/picker-wheel', '🎯', 'Classic Picker'],
                ['/tools/secret-santa', '🎅', 'Secret Santa'],
                ['/tools/coding-topics', '💻', 'Coding Topics'],
                ['/tools/fantasy-draft', '🏆', 'Fantasy Draft'],
                ['/tools/board-game-starter', '🎲', 'Board Game Starter'],
                ['/tools/date-picker-wheel', '📅', 'Date Decider'],
                ['/tools/improv-prompts', '🎭', 'Improv Prompts'],
                ['/tools/image-picker-wheel', '🖼️', 'Image Picker']
            ]
        },
        {
            title: 'Gaming & Streams',
            emoji: '🎮',
            boxClass: 'bg-purple-50/40 p-4 rounded-2xl border border-purple-100',
            hdrClass: 'text-purple-900',
            badgeClass: 'bg-purple-100 text-purple-700',
            hoverClass: 'hover:text-purple-700',
            items: [
                ['/tools/streamer-giveaways', '🎁', 'Streamer Giveaways'],
                ['/tools/instagram-comment-picker', '📸', 'Instagram Picker'],
                ['/tools/truth-or-dare', '😜', 'Truth or Dare'],
                ['/tools/nba-picker-wheel', '🏀', 'NBA Picker'],
                ['/tools/nfl-picker-wheel', '🏈', 'NFL Picker'],
                ['/tools/mlb-picker-wheel', '⚾', 'MLB Picker'],
                ['/tools/color-picker-wheel', '🎨', 'Color Picker'],
                ['/tools/art-challenges', '🖌️', 'Art Challenges'],
                ['/tools/travel-destination', '✈️', 'Travel Destination']
            ]
        },
        {
            title: 'Everyday & Food',
            emoji: '🍽️',
            boxClass: 'bg-amber-50/40 p-4 rounded-2xl border border-amber-100',
            hdrClass: 'text-amber-900',
            badgeClass: 'bg-amber-100 text-amber-800',
            hoverClass: 'hover:text-amber-800',
            items: [
                ['/tools/dinner-decider', '🍔', 'Dinner Decider'],
                ['/tools/movie-night', '🍿', 'Movie Night'],
                ['/tools/pizza-toppings', '🍕', 'Pizza Toppings'],
                ['/tools/chore-wheel', '🧹', 'Chore Wheel'],
                ['/tools/workout-roulette', '🏋️', 'Workout Roulette'],
                ['/tools/outfit-planner', '👗', 'Outfit Planner'],
                ['/tools/book-club', '📚', 'Book Club'],
                ['/tools/music-practice', '🎵', 'Music Practice']
            ]
        }
    ];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function hydrateMegaMenu(mega) {
        if (!mega || mega.dataset.hydrated === '1' || mega.children.length > 0) {
            if (mega) mega.dataset.hydrated = '1';
            return;
        }
        mega.dataset.hydrated = '1';

        const topBar = el('div', 'flex items-center justify-between pb-4 mb-5 border-b border-slate-100');
        const leftStatus = el('div', 'flex items-center gap-2.5');
        leftStatus.appendChild(el('span', 'w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse'));
        leftStatus.appendChild(el('span', 'text-xs font-black uppercase tracking-widest text-slate-800', '35 Free Specialized Decision Wheels • 100% Client-Side Random'));
        topBar.appendChild(leftStatus);

        const allLink = el('a', 'text-xs font-black text-[#ff2040] hover:text-rose-700 flex items-center gap-1 transition');
        allLink.href = '/tools/';
        allLink.appendChild(el('span', '', 'Explore All 35 Tools Directory'));
        allLink.appendChild(el('span', '', '→'));
        topBar.appendChild(allLink);
        mega.appendChild(topBar);

        const grid = el('div', 'grid grid-cols-4 gap-6 text-left');
        CATEGORIES.forEach(function (cat) {
            const col = el('div', cat.boxClass);
            const hdr = el('div', 'flex items-center gap-2 text-xs font-black uppercase tracking-wider mb-3 px-1 ' + cat.hdrClass);
            hdr.appendChild(el('span', 'w-6 h-6 rounded-lg flex items-center justify-center text-sm shadow-sm ' + cat.badgeClass, cat.emoji));
            hdr.appendChild(el('span', '', cat.title));
            col.appendChild(hdr);

            const list = el('div', 'space-y-1');
            cat.items.forEach(function (entry) {
                const a = el('a', 'group/item flex items-center gap-2.5 p-2 rounded-xl text-xs font-bold text-slate-800 hover:bg-white hover:shadow-sm transition ' + cat.hoverClass);
                a.href = entry[0];
                a.appendChild(el('span', 'text-base group-hover/item:scale-110 transition', entry[1]));
                a.appendChild(el('span', '', entry[2]));
                list.appendChild(a);
            });
            col.appendChild(list);
            grid.appendChild(col);
        });
        mega.appendChild(grid);

        const footerBar = el('div', 'mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/80 rounded-2xl p-4');
        const tip = el('div', 'flex items-center gap-2 text-xs text-slate-700');
        tip.appendChild(el('span', 'text-amber-500 text-sm', '⚡'));
        const tipText = el('span');
        tipText.appendChild(el('strong', '', 'Need a custom list?'));
        tipText.appendChild(document.createTextNode(' Edit any wheel in seconds and share with your team.'));
        tip.appendChild(tipText);
        footerBar.appendChild(tip);

        const badges = el('div', 'flex items-center gap-3 text-xs font-bold text-slate-600');
        badges.appendChild(el('span', 'text-emerald-600', '✓ No Login Required'));
        badges.appendChild(el('span', 'text-emerald-600', '✓ 100% Free Forever'));
        footerBar.appendChild(badges);
        mega.appendChild(footerBar);
    }

    function hydrateMobileGrid(grid) {
        if (!grid || grid.dataset.hydrated === '1' || grid.children.length > 0) {
            if (grid) grid.dataset.hydrated = '1';
            return;
        }
        grid.dataset.hydrated = '1';
        CATEGORIES.forEach(function (cat) {
            cat.items.forEach(function (entry) {
                const a = el('a', 'p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-bold flex items-center gap-2 text-slate-800');
                a.href = entry[0];
                a.appendChild(el('span', '', entry[1]));
                a.appendChild(document.createTextNode(' ' + entry[2]));
                grid.appendChild(a);
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        const menuToggle = document.getElementById('menu-toggle');
        const mobileMenu = document.getElementById('mobile-menu');
        const mobileToolsGrid = document.getElementById('mobile-tools-grid');

        if (menuToggle && mobileMenu) {
            menuToggle.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                hydrateMobileGrid(mobileToolsGrid);
                mobileMenu.classList.toggle('hidden');
                mobileMenu.classList.toggle('flex');
            });
        }

        const toolsContainer = document.getElementById('tools-dropdown-container');
        const toolsBtn = document.getElementById('tools-dropdown-btn');
        const toolsMega = document.getElementById('tools-mega-menu');
        if (toolsBtn && toolsMega) {
            const ensureHydrated = function () { hydrateMegaMenu(toolsMega); };
            if (toolsContainer) {
                toolsContainer.addEventListener('mouseenter', ensureHydrated, { once: true });
                toolsContainer.addEventListener('focusin', ensureHydrated, { once: true });
            }
            toolsBtn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                ensureHydrated();
                const isOpen = toolsMega.classList.contains('active');
                if (isOpen) {
                    toolsMega.classList.remove('active');
                    toolsBtn.setAttribute('aria-expanded', 'false');
                } else {
                    toolsMega.classList.add('active');
                    toolsBtn.setAttribute('aria-expanded', 'true');
                }
            });
            document.addEventListener('click', function (e) {
                if (!toolsMega.contains(e.target) && !toolsBtn.contains(e.target)) {
                    toolsMega.classList.remove('active');
                    toolsBtn.setAttribute('aria-expanded', 'false');
                }
            });
        }
    });
})();
