// multi-wheel.js - Next-Gen Multi-Wheel Manager (2 to 4 Synchronized Decision Wheels)
// Provably fair cryptographic randomness, synchronized animations, full Studio Card integration
// Pure Vanilla JavaScript (ES6+), HTML5 Canvas, Web Audio API

const MULTI_WHEEL_PRESETS = {
    classroom: [
        { id: 'w1', title: 'Student Names', names: ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Lucas'], palette: 'classic' },
        { id: 'w2', title: 'Classroom Roles', names: ['Line Leader', 'Board Cleaner', 'Paper Pass', 'Door Holder', 'Tech Helper', 'Librarian'], palette: 'emerald' }
    ],
    giveaway: [
        { id: 'w1', title: 'Contestants', names: ['Alex_99', 'Sara_B', 'GameMaster', 'LuckyStar', 'NeonRider', 'PixelQueen'], palette: 'sunset' },
        { id: 'w2', title: 'Prizes', names: ['$100 Gift Card', 'Free Merch', 'VIP Badge', '500 Points', 'Mystery Box', '$25 Voucher'], palette: 'neon' }
    ],
    party: [
        { id: 'w1', title: 'Players', names: ['David', 'Chloe', 'Marcus', 'Elena', 'Ryan', 'Maya'], palette: 'vibrant' },
        { id: 'w2', title: 'Truth or Dare', names: ['Tell Secret Truth', 'Sing a Song', 'Do 10 Pushups', 'Show Last Photo', 'Dance 30s', 'Imitate Celebrity'], palette: 'candy' },
        { id: 'w3', title: 'Bonus Points', names: ['10 Points', '20 Points', 'Double Score!', 'Zero Points', '50 JackPot!'], palette: 'ocean' }
    ],
    decision: [
        { id: 'w1', title: 'What to Eat', names: ['Pizza', 'Sushi', 'Burgers', 'Tacos', 'Pasta', 'Salad', 'BBQ', 'Thai Curry'], palette: 'pastel' },
        { id: 'w2', title: 'Where / How', names: ['Order Delivery', 'Dine In Restaurant', 'Cook at Home', 'Takeout', 'Food Truck'], palette: 'forest' }
    ]
};

class MultiWheelManager {
    constructor(container, studioEls) {
        this.container = container;
        this.studioEls = studioEls || {};
        this.wheels = [];
        this.activeWheelIndex = 0;
        this.isSpinningAll = false;
        this.latestResults = [];

        this.loadState();
        this.initDOM();
    }

    getStudioNames() {
        if (this.studioEls && this.studioEls.nameInput && this.studioEls.nameInput.value.trim()) {
            const parsed = this.studioEls.nameInput.value.split('\n').map(s => s.trim()).filter(Boolean);
            if (parsed.length >= 2) return parsed;
        }
        return ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Lucas'];
    }

    loadState() {
        const saved = safeStorage.getItem('wheel_multi_state');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length >= 2) {
                    this.wheels = parsed;
                    return;
                }
            } catch (e) {}
        }
        // Initialize Wheel 1 and replicated Wheel 2 from current Studio entries
        const names = this.getStudioNames();
        this.wheels = [
            { id: 'w1', title: 'Wheel 1', names: [...names], palette: 'classic' },
            { id: 'w2', title: 'Wheel 2', names: [...names], palette: 'sunset' }
        ];
    }

    saveState() {
        const cleanState = this.wheels.map(w => ({
            id: w.id,
            title: w.title,
            names: w.names || [],
            palette: w.palette || 'classic'
        }));
        safeStorage.setItem('wheel_multi_state', JSON.stringify(cleanState));
    }

    initDOM() {
        if (!this.container) return;

        this.container.innerHTML = `
            <div id="multi-wheel-wrapper" class="w-full flex flex-col items-center gap-5">
                <!-- Multi-Wheel Master Action & Option Header -->
                <div class="w-full max-w-5xl bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                    
                    <!-- Left: Title, Wheel Count & Presets -->
                    <div class="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
                        <div class="flex items-center gap-1.5">
                            <span class="text-xl">🎡🎡</span>
                            <span class="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider">Multi-Wheel Stage</span>
                            <span id="multi-wheel-count-badge" class="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-200">
                                ${this.wheels.length} Wheels
                            </span>
                        </div>

                        <!-- Presets Selector -->
                        <div class="flex items-center gap-1 text-xs">
                            <label for="multi-preset-select" class="text-slate-500 font-bold hidden md:inline">Preset:</label>
                            <select id="multi-preset-select" class="bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold py-1.5 px-2.5 rounded-xl border border-slate-200 outline-none cursor-pointer">
                                <option value="">⚡ Quick Presets</option>
                                <option value="classroom">🏫 Classroom: Names + Roles</option>
                                <option value="giveaway">🎁 Giveaway: Players + Prizes</option>
                                <option value="party">🎉 Party: Players + Dare + Pts</option>
                                <option value="decision">🍽️ Decision: Food + Where</option>
                            </select>
                        </div>
                    </div>

                    <!-- Right: Master Actions -->
                    <div class="flex items-center gap-2 flex-wrap justify-center sm:justify-end w-full sm:w-auto">
                        <button id="multi-add-wheel-btn" type="button" class="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs border border-slate-200 shadow-2xs transition flex items-center gap-1.5 cursor-pointer active:scale-95" title="Add another wheel (up to 4)">
                            <span>➕</span> <span>Add Wheel</span>
                        </button>
                        <button id="multi-shuffle-all-btn" type="button" class="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs border border-slate-200 shadow-2xs transition flex items-center gap-1.5 cursor-pointer active:scale-95" title="Shuffle all active wheels">
                            <span>🔀</span> <span>Shuffle All</span>
                        </button>
                        <button id="multi-spin-all-btn" type="button" class="py-2 px-5 rounded-xl bg-gradient-to-r from-[#ff2040] via-rose-500 to-[#e61c39] hover:from-[#ff3855] hover:to-[#ff2040] text-white font-black text-xs sm:text-sm tracking-wider uppercase shadow-md hover:shadow-lg transition transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 cursor-pointer" title="Spin all wheels simultaneously!">
                            <span class="text-base animate-spin" style="animation-duration: 4s;">🎡</span> <span>Spin All Wheels</span>
                        </button>
                    </div>
                </div>

                <!-- Multi-Wheel Grid Stage -->
                <div id="multi-wheel-grid" class="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                </div>
            </div>
        `;

        this.bindHeaderEvents();
        this.renderGrid();
        this.initStudioIntegration();
        this.updateStudioBtn();
    }

    bindHeaderEvents() {
        const spinAllBtn = this.container.querySelector('#multi-spin-all-btn');
        if (spinAllBtn) {
            spinAllBtn.addEventListener('click', () => this.spinAll());
        }

        const addWheelBtn = this.container.querySelector('#multi-add-wheel-btn');
        if (addWheelBtn) {
            addWheelBtn.addEventListener('click', () => {
                this.addWheel();
            });
        }

        const shuffleAllBtn = this.container.querySelector('#multi-shuffle-all-btn');
        if (shuffleAllBtn) {
            shuffleAllBtn.addEventListener('click', () => this.shuffleAll());
        }

        const presetSelect = this.container.querySelector('#multi-preset-select');
        if (presetSelect) {
            presetSelect.addEventListener('change', (e) => {
                const key = e.target.value;
                if (key && MULTI_WHEEL_PRESETS[key]) {
                    this.loadPreset(key);
                    presetSelect.value = '';
                }
            });
        }
    }

    updateCountBadge() {
        const badge = this.container.querySelector('#multi-wheel-count-badge');
        if (badge) badge.textContent = `${this.wheels.length} Wheels`;
    }

    renderGrid() {
        const grid = this.container.querySelector('#multi-wheel-grid');
        if (!grid) return;

        // Dynamic grid classes: 2 wheels -> 2 cols; 3 or 4 wheels -> 2 cols
        grid.className = `w-full max-w-5xl grid grid-cols-1 ${this.wheels.length >= 2 ? 'md:grid-cols-2' : ''} gap-5 sm:gap-6`;

        grid.innerHTML = this.wheels.map((w, idx) => `
            <div id="multi-wheel-card-${idx}" class="multi-wheel-card bg-white rounded-3xl p-4 sm:p-5 border-2 ${idx === this.activeWheelIndex ? 'border-indigo-500 shadow-md ring-2 ring-indigo-200' : 'border-slate-200 shadow-sm'} transition-all flex flex-col items-center justify-between gap-3 relative">
                
                <!-- Card Header -->
                <div class="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="w-6 h-6 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black flex items-center justify-center border border-indigo-200 flex-shrink-0">
                            ${idx + 1}
                        </span>
                        <input type="text" id="multi-title-input-${idx}" value="${escapeHtml(w.title)}" class="font-black text-slate-800 text-xs sm:text-sm bg-transparent border-b border-dashed border-slate-300 hover:border-indigo-500 focus:border-indigo-600 outline-none truncate max-w-[140px] sm:max-w-[180px]" title="Click to rename this wheel">
                        <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold border border-slate-200 flex-shrink-0" id="multi-badge-${idx}">
                            ${w.names.length} items
                        </span>
                    </div>

                    <div class="flex items-center gap-1.5 flex-shrink-0">
                        <button type="button" class="multi-select-wheel-btn text-[11px] font-bold px-2.5 py-1 rounded-lg ${idx === this.activeWheelIndex ? 'bg-indigo-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'} border border-slate-200 transition cursor-pointer" data-index="${idx}" title="Edit entries for this wheel in the Studio Card">
                            ${idx === this.activeWheelIndex ? 'Editing' : 'Edit'}
                        </button>
                        ${this.wheels.length > 2 ? `
                            <button type="button" class="multi-remove-wheel-btn text-[11px] font-bold p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer" data-index="${idx}" title="Remove this wheel">
                                ✕
                            </button>
                        ` : ''}
                    </div>
                </div>

                <!-- Wheel Canvas Stage -->
                <div class="wheel-stage-wrapper relative flex items-center justify-center w-full aspect-square max-w-[280px] sm:max-w-[320px] my-1">
                    <canvas id="multi-canvas-${idx}" class="w-full h-full block rounded-full"></canvas>
                    <button id="multi-spin-btn-${idx}" type="button" class="spin-button absolute z-20 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-rose-600 via-rose-500 to-rose-400 text-white font-black text-xs sm:text-sm shadow-xl border-2 sm:border-4 border-white flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95 select-none" aria-label="Spin this wheel">
                        <span class="tracking-wider uppercase drop-shadow-md">SPIN</span>
                    </button>
                </div>

                <!-- Winner Callout Footer -->
                <div class="w-full pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span class="text-slate-400 font-bold text-[11px]">Last Result:</span>
                    <span id="multi-last-winner-${idx}" class="font-black text-indigo-700 truncate max-w-[200px]">
                        ${w.lastWinner ? `🏆 ${escapeHtml(w.lastWinner)}` : 'Ready to spin'}
                    </span>
                </div>
            </div>
        `).join('');

        this.bindGridEvents();
        this.initWheelEngines();
    }

    bindGridEvents() {
        // Rename wheel handlers
        this.wheels.forEach((w, idx) => {
            const input = this.container.querySelector(`#multi-title-input-${idx}`);
            if (input) {
                input.addEventListener('change', () => {
                    const newTitle = input.value.trim() || `Wheel ${idx + 1}`;
                    this.wheels[idx].title = newTitle;
                    this.saveState();
                    this.updateStudioSelector();
                });
            }
        });

        // Select for editing handlers
        this.container.querySelectorAll('.multi-select-wheel-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                this.selectWheel(idx);
            });
        });

        // Remove wheel handlers
        this.container.querySelectorAll('.multi-remove-wheel-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                this.removeWheel(idx);
            });
        });
    }

    initWheelEngines() {
        this.wheels.forEach((w, idx) => {
            const canvas = this.container.querySelector(`#multi-canvas-${idx}`);
            const spinBtn = this.container.querySelector(`#multi-spin-btn-${idx}`);
            if (!canvas) return;

            // Instantiate WheelEngine with dedicated canvas
            const engine = new WheelEngine(canvas, null, null, null, spinBtn, null, null, null);
            engine.names = [...w.names];
            engine.currentPalette = w.palette || (idx % 2 === 0 ? 'classic' : 'sunset');
            engine.suppressWinnerModal = true;
            // Enable voice announcer and confetti for individual runs matching single wheel
            engine.voiceAnnouncerEnabled = safeStorage.getItem('wheel_voice_enabled') !== 'false';
            engine.suppressConfetti = false;
            engine.updateNames(w.names);
            engine.resize();
            
            // On spin complete
            engine.onSpinComplete = (winner) => {
                this.wheels[idx].lastWinner = winner;
                const winnerEl = this.container.querySelector(`#multi-last-winner-${idx}`);
                if (winnerEl) {
                    winnerEl.innerHTML = `🏆 <span class="text-emerald-600">${escapeHtml(winner)}</span>`;
                }

                // When spinning an individual wheel, provide full single-wheel parity (voice announcement & rich modal)
                if (!this.isSpinningAll) {
                    if (engine.voiceAnnouncerEnabled && typeof engine.speakWinner === 'function') {
                        engine.speakWinner(winner);
                    }
                    this.showSingleWinnerModal(w, winner);
                }
            };

            if (spinBtn) {
                spinBtn.onclick = () => {
                    if (!engine.isSpinning) {
                        engine.spin();
                    }
                };
            }

            w.engine = engine;
        });

        // Staggered resize to guarantee crisp canvas dimensions
        setTimeout(() => this.resize(), 50);
        setTimeout(() => this.resize(), 200);
    }

    selectWheel(index) {
        if (index < 0 || index >= this.wheels.length) return;
        this.activeWheelIndex = index;

        // Highlight active card
        this.wheels.forEach((_, idx) => {
            const card = this.container.querySelector(`#multi-wheel-card-${idx}`);
            const btn = card ? card.querySelector('.multi-select-wheel-btn') : null;
            if (card) {
                if (idx === index) {
                    card.classList.add('border-indigo-500', 'shadow-md', 'ring-2', 'ring-indigo-200');
                    card.classList.remove('border-slate-200');
                } else {
                    card.classList.remove('border-indigo-500', 'shadow-md', 'ring-2', 'ring-indigo-200');
                    card.classList.add('border-slate-200');
                }
            }
            if (btn) {
                if (idx === index) {
                    btn.className = 'multi-select-wheel-btn text-[11px] font-bold px-2.5 py-1 rounded-lg bg-indigo-600 text-white border border-slate-200 transition cursor-pointer';
                    btn.textContent = 'Editing';
                } else {
                    btn.className = 'multi-select-wheel-btn text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer';
                    btn.textContent = 'Edit';
                }
            }
        });

        // Synchronize with Studio Card inputs
        this.syncToStudio();
    }

    addWheel(explicitNames) {
        if (this.wheels.length >= 4) {
            if (typeof showToast === 'function') {
                showToast('<span>⚠️</span> <span>Maximum of 4 wheels supported</span>');
            }
            return false;
        }

        // Replicate entries from active wheel or current studio textarea
        let sourceNames = [];
        if (explicitNames && Array.isArray(explicitNames) && explicitNames.length > 0) {
            sourceNames = [...explicitNames];
        } else if (this.wheels[this.activeWheelIndex] && this.wheels[this.activeWheelIndex].names && this.wheels[this.activeWheelIndex].names.length > 0) {
            sourceNames = [...this.wheels[this.activeWheelIndex].names];
        } else if (this.wheels[0] && this.wheels[0].names && this.wheels[0].names.length > 0) {
            sourceNames = [...this.wheels[0].names];
        } else {
            sourceNames = this.getStudioNames();
        }

        const newIdx = this.wheels.length + 1;
        const palettes = ['classic', 'sunset', 'candy', 'ocean', 'emerald', 'neon'];
        const palette = palettes[(newIdx - 1) % palettes.length];

        this.wheels.push({
            id: `w${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            title: `Wheel ${newIdx}`,
            names: [...sourceNames],
            palette: palette
        });

        this.saveState();
        this.renderGrid();
        this.updateCountBadge();
        this.initStudioIntegration();
        this.updateStudioBtn();
        if (typeof showToast === 'function') {
            showToast(`<span>🎡</span> <span>Added Wheel ${newIdx} (${sourceNames.length} replicated entries)</span>`);
        }
        return true;
    }

    syncFromSingleWheel(rawText) {
        let names = [];
        if (typeof rawText === 'string' && rawText.trim()) {
            names = rawText.split('\n').map(s => s.trim()).filter(Boolean);
        } else if (Array.isArray(rawText) && rawText.length > 0) {
            names = [...rawText];
        } else if (this.studioEls.nameInput && this.studioEls.nameInput.value.trim()) {
            names = this.studioEls.nameInput.value.split('\n').map(s => s.trim()).filter(Boolean);
        }
        if (!names || names.length === 0) {
            names = this.getStudioNames();
        }

        this.wheels = [
            { id: 'w1', title: 'Wheel 1', names: [...names], palette: 'classic' },
            { id: 'w2', title: 'Wheel 2', names: [...names], palette: 'sunset' }
        ];
        this.activeWheelIndex = 0;
        this.saveState();
        this.renderGrid();
        this.updateCountBadge();
        this.initStudioIntegration();
        this.updateStudioBtn();
    }

    updateStudioBtn() {
        const textSpan = document.getElementById('studio-multi-wheel-btn-text');
        const btn = document.getElementById('studio-multi-wheel-btn');
        if (!btn) return;

        const multiContainer = document.getElementById('multi-wheel-container');
        const isMultiActive = multiContainer && !multiContainer.classList.contains('hidden');

        if (!isMultiActive) {
            if (textSpan) textSpan.textContent = 'Multi-Wheel Mode (+1 Wheel)';
            btn.title = 'Add another wheel and spin multiple wheels together';
        } else {
            if (this.wheels.length < 4) {
                if (textSpan) textSpan.textContent = `➕ Add Wheel (${this.wheels.length + 1}/4)`;
                btn.title = `Add Wheel ${this.wheels.length + 1} (replicated entries)`;
            } else {
                if (textSpan) textSpan.textContent = '🎡 4 Wheels Active (Maximum)';
                btn.title = 'Maximum of 4 wheels reached';
            }
        }
    }

    removeWheel(index) {
        if (this.wheels.length <= 2) {
            if (typeof showToast === 'function') {
                showToast('<span>⚠️</span> <span>Minimum of 2 wheels required</span>');
            }
            return;
        }
        const removedTitle = this.wheels[index].title;
        this.wheels.splice(index, 1);
        if (this.activeWheelIndex >= this.wheels.length) {
            this.activeWheelIndex = this.wheels.length - 1;
        }
        this.saveState();
        this.renderGrid();
        this.updateCountBadge();
        this.initStudioIntegration();
        this.updateStudioBtn();
        if (typeof showToast === 'function') {
            showToast(`<span>🗑️</span> <span>Removed ${escapeHtml(removedTitle)}</span>`);
        }
    }

    shuffleAll() {
        this.wheels.forEach((w, idx) => {
            if (typeof window !== 'undefined' && typeof window.cryptoShuffle === 'function') {
                window.cryptoShuffle(w.names);
            } else {
                for (let i = w.names.length - 1; i > 0; i--) {
                    const r = (typeof window !== 'undefined' && window.getCryptoRandom) ? window.getCryptoRandom() : Math.random();
                    const j = Math.floor(r * (i + 1));
                    [w.names[i], w.names[j]] = [w.names[j], w.names[i]];
                }
            }
            if (w.engine) {
                w.engine.names = [...w.names];
                w.engine.updateNames();
            }
            const badge = this.container.querySelector(`#multi-badge-${idx}`);
            if (badge) badge.textContent = `${w.names.length} items`;
        });
        this.saveState();
        this.syncToStudio();
        if (typeof showToast === 'function') {
            showToast('<span>🔀</span> <span>All wheels shuffled!</span>');
        }
    }

    loadPreset(presetKey) {
        if (!MULTI_WHEEL_PRESETS[presetKey]) return;
        this.wheels = JSON.parse(JSON.stringify(MULTI_WHEEL_PRESETS[presetKey]));
        this.activeWheelIndex = 0;
        this.saveState();
        this.renderGrid();
        this.updateCountBadge();
        this.initStudioIntegration();
        if (typeof showToast === 'function') {
            showToast(`<span>⚡</span> <span>Loaded ${presetKey.toUpperCase()} preset!</span>`);
        }
    }

    spinAll() {
        if (this.isSpinningAll) return;
        
        // Validate each wheel has at least 2 entries
        const invalid = this.wheels.find(w => !w.names || w.names.length < 2);
        if (invalid) {
            if (typeof showToast === 'function') {
                showToast(`<span>⚠️</span> <span>${invalid.title} needs at least 2 entries</span>`);
            }
            return;
        }

        this.isSpinningAll = true;
        const spinAllBtn = this.container.querySelector('#multi-spin-all-btn');
        if (spinAllBtn) {
            spinAllBtn.disabled = true;
            spinAllBtn.classList.add('opacity-75', 'cursor-not-allowed');
        }

        // Suppress individual sub-wheel fanfare, confetti & voice announcements during spin-all
        this.wheels.forEach(w => {
            if (w.engine) {
                w.engine.suppressFanfare = true;
                w.engine.suppressConfetti = true;
                w.engine.voiceAnnouncerEnabled = false;
            }
        });

        let completedCount = 0;
        const total = this.wheels.length;
        const results = [];

        this.wheels.forEach((w, idx) => {
            // Stagger durations: 4.8s, 5.2s, 5.6s, 6.0s for dramatic cascade
            const duration = 4.8 + (idx * 0.45);
            
            // Hook completion
            const origOnSpinComplete = w.engine.onSpinComplete;
            w.engine.onSpinComplete = (winner) => {
                if (origOnSpinComplete) origOnSpinComplete(winner);
                results[idx] = { title: w.title, winner, wheelIndex: idx };
                completedCount++;

                if (completedCount === total) {
                    this.isSpinningAll = false;
                    // Restore sub-wheels properties for subsequent individual spins
                    this.wheels.forEach(subW => {
                        if (subW.engine) {
                            subW.engine.suppressFanfare = false;
                            subW.engine.suppressConfetti = false;
                            subW.engine.voiceAnnouncerEnabled = safeStorage.getItem('wheel_voice_enabled') !== 'false';
                        }
                    });

                    // Play celebratory fanfare ONCE for all wheels
                    if (this.wheels[0] && this.wheels[0].engine && typeof this.wheels[0].engine.playFanfare === 'function') {
                        this.wheels[0].engine.playFanfare();
                    }

                    if (spinAllBtn) {
                        spinAllBtn.disabled = false;
                        spinAllBtn.classList.remove('opacity-75', 'cursor-not-allowed');
                    }
                    this.showMultiWinnerModal(results);
                }
            };

            w.engine.spin(duration);
        });
    }

    showSingleWinnerModal(wheelObj, winner) {
        let modal = document.getElementById('multi-single-winner-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'multi-single-winner-modal';
            modal.className = 'fixed inset-0 z-[100000] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 transition-all duration-300';
            document.body.appendChild(modal);
        }

        const wheelTitle = typeof wheelObj === 'string' ? wheelObj : (wheelObj ? wheelObj.title : 'Wheel');
        let wheelIdx = -1;
        if (typeof wheelObj === 'object' && wheelObj) {
            wheelIdx = this.wheels.indexOf(wheelObj);
        } else if (typeof wheelObj === 'string') {
            wheelIdx = this.wheels.findIndex(w => w.title === wheelObj);
        }

        modal.innerHTML = `
            <div class="modal-animate bg-white rounded-3xl shadow-2xl p-6 sm:p-8 text-center max-w-lg w-full relative border border-slate-200">
                <div class="w-16 h-16 rounded-full bg-amber-50 text-amber-500 border border-amber-200 text-3xl flex items-center justify-center mx-auto mb-3 shadow-sm">
                    🏆
                </div>
                <div class="inline-block px-3.5 py-1 rounded-full bg-slate-900 text-amber-300 text-xs font-black uppercase tracking-wider mb-2 border border-slate-700">
                    ★ ${escapeHtml(wheelTitle.toUpperCase())} WINNER ★
                </div>
                <h2 class="text-3xl sm:text-5xl font-black text-slate-900 break-words my-3">
                    ${escapeHtml(winner)}
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 mb-5 max-w-md mx-auto leading-relaxed">
                    Selected fairly and cryptographically using client-side PRNG.
                </p>
                
                <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
                    <button id="multi-single-copy-btn" class="bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1 shadow-md cursor-pointer active:scale-95">
                        <span>📋</span> <span>Copy</span>
                    </button>
                    <button id="multi-single-cert-btn" class="bg-amber-500 hover:bg-amber-600 text-white py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1 shadow-md hover:scale-105 cursor-pointer active:scale-95">
                        <span>📜</span> <span>Certificate</span>
                    </button>
                    <button id="multi-single-remove-btn" class="bg-rose-500 hover:bg-rose-600 text-white py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1 shadow-md cursor-pointer active:scale-95">
                        <span>🗑️</span> <span>Remove</span>
                    </button>
                    <button id="multi-single-close-btn" class="bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 px-3 rounded-xl transition border border-slate-200 cursor-pointer active:scale-95">
                        Close
                    </button>
                </div>
            </div>
        `;

        modal.classList.remove('hidden');

        // Confetti burst
        if (typeof confetti === 'function') {
            try { confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } }); } catch(e) {}
        }

        // Copy button
        const copyBtn = modal.querySelector('#multi-single-copy-btn');
        if (copyBtn) {
            copyBtn.onclick = () => {
                navigator.clipboard.writeText(`${wheelTitle}: ${winner}`).then(() => {
                    copyBtn.textContent = '✓ Copied!';
                    setTimeout(() => { copyBtn.innerHTML = '<span>📋</span> <span>Copy</span>'; }, 2000);
                    if (typeof showToast === 'function') showToast(`<span>📋</span> <span>Copied "${escapeHtml(winner)}" to clipboard!</span>`);
                }).catch(() => {});
            };
        }

        // Certificate button
        const certBtn = modal.querySelector('#multi-single-cert-btn');
        if (certBtn) {
            certBtn.onclick = () => {
                modal.classList.add('hidden');
                if (typeof window.openCertificateModal === 'function') {
                    window.openCertificateModal(winner, wheelTitle);
                } else if (typeof window.generateWinnerCertificate === 'function') {
                    window.generateWinnerCertificate(winner, wheelTitle);
                }
            };
        }

        // Remove button
        const removeBtn = modal.querySelector('#multi-single-remove-btn');
        if (removeBtn) {
            removeBtn.onclick = () => {
                let target = null;
                if (wheelIdx >= 0) target = this.wheels[wheelIdx];
                else if (typeof wheelObj === 'object') target = wheelObj;

                if (target) {
                    target.names = target.names.filter(n => n !== winner);
                    if (target.engine) {
                        target.engine.names = [...target.names];
                        target.engine.updateNames(target.names);
                    }
                    const badge = this.container.querySelector(`#multi-badge-${wheelIdx >= 0 ? wheelIdx : 0}`);
                    if (badge) badge.textContent = `${target.names.length} items`;
                    this.saveState();
                    this.syncToStudio();
                }
                modal.classList.add('hidden');
                if (typeof showToast === 'function') {
                    showToast(`<span>🗑️</span> <span>Removed "${escapeHtml(winner)}" from ${escapeHtml(wheelTitle)}</span>`);
                }
            };
        }

        // Close button
        const closeBtn = modal.querySelector('#multi-single-close-btn');
        if (closeBtn) {
            closeBtn.onclick = () => modal.classList.add('hidden');
        }
        modal.onclick = (e) => {
            if (e.target === modal) modal.classList.add('hidden');
        };
    }

    showMultiWinnerModal(results) {
        let modal = document.getElementById('multi-winner-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'multi-winner-modal';
            modal.className = 'fixed inset-0 z-[100000] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 transition-all duration-300';
            document.body.appendChild(modal);
        }

        modal.innerHTML = `
            <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 text-center flex flex-col items-center gap-5 relative animate-in fade-in zoom-in-95 duration-200">
                
                <!-- Confetti & Celebration Header -->
                <div class="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-600 text-white flex items-center justify-center text-3xl shadow-lg">
                    🏆
                </div>

                <div>
                    <span class="text-xs font-black uppercase tracking-widest text-[#ff2040]">Synchronized Result</span>
                    <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                        Multi-Wheel Winners
                    </h2>
                    <p class="text-xs text-slate-500 mt-1">Provably fair cryptographic outcome across all ${results.length} wheels</p>
                </div>

                <!-- Individual Winner Cards with individual Remove button -->
                <div class="w-full flex flex-col gap-2.5">
                    ${results.map((r, i) => `
                        <div class="flex items-center justify-between p-3 sm:p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs hover:bg-slate-100/70 transition gap-2" id="multi-result-row-${i}">
                            <div class="flex items-center gap-2.5 min-w-0 text-left">
                                <span class="w-7 h-7 rounded-xl bg-indigo-100 text-indigo-700 text-xs font-black flex items-center justify-center flex-shrink-0">
                                    ${i + 1}
                                </span>
                                <div class="min-w-0">
                                    <div class="text-[11px] font-bold text-slate-400 truncate">${escapeHtml(r.title)}</div>
                                    <div class="text-base sm:text-lg font-black text-slate-900 truncate">${escapeHtml(r.winner)}</div>
                                </div>
                            </div>
                            <div class="flex items-center gap-2 flex-shrink-0">
                                <button type="button" class="multi-row-remove-btn py-1.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition flex items-center gap-1 cursor-pointer active:scale-95" data-wheel-idx="${r.wheelIndex !== undefined ? r.wheelIndex : i}" data-winner="${escapeHtml(r.winner)}" title="Remove ${escapeHtml(r.winner)} from ${escapeHtml(r.title)}">
                                    <span>🗑️</span> <span>Remove</span>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <!-- Action Buttons: Copy All, Remove All Winners, Spin Again -->
                <div class="w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                    <button id="multi-copy-results-btn" type="button" class="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs transition cursor-pointer active:scale-95 flex items-center justify-center gap-1.5">
                        <span>📋</span> <span>Copy All</span>
                    </button>
                    <button id="multi-remove-all-winners-btn" type="button" class="py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-black text-xs transition cursor-pointer active:scale-95 flex items-center justify-center gap-1.5">
                        <span>🗑️</span> <span>Remove All</span>
                    </button>
                    <button id="multi-modal-close-btn" type="button" class="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs transition cursor-pointer active:scale-95 flex items-center justify-center gap-1.5">
                        <span>🎡</span> <span>Spin Again</span>
                    </button>
                </div>
            </div>
        `;

        modal.classList.remove('hidden');

        // Confetti burst ONCE at the end of spin-all
        if (typeof confetti === 'function') {
            try {
                confetti({ particleCount: 160, spread: 75, origin: { y: 0.6 } });
            } catch(e) {}
        }

        // Copy button
        const copyBtn = modal.querySelector('#multi-copy-results-btn');
        if (copyBtn) {
            copyBtn.onclick = () => {
                const text = results.map(r => `${r.title}: ${r.winner}`).join(' | ');
                navigator.clipboard.writeText(text).then(() => {
                    copyBtn.textContent = '✓ Copied!';
                    setTimeout(() => { copyBtn.innerHTML = '<span>📋</span> <span>Copy All</span>'; }, 2000);
                    if (typeof showToast === 'function') showToast('<span>📋</span> <span>Copied all results!</span>');
                }).catch(() => {});
            };
        }

        // Individual Row Remove buttons
        modal.querySelectorAll('.multi-row-remove-btn').forEach(btn => {
            btn.onclick = () => {
                const wIdx = parseInt(btn.getAttribute('data-wheel-idx'), 10);
                const wName = btn.getAttribute('data-winner');
                const targetW = this.wheels[wIdx];
                if (targetW) {
                    targetW.names = targetW.names.filter(n => n !== wName);
                    if (targetW.engine) {
                        targetW.engine.names = [...targetW.names];
                        targetW.engine.updateNames(targetW.names);
                    }
                    const badge = this.container.querySelector(`#multi-badge-${wIdx}`);
                    if (badge) badge.textContent = `${targetW.names.length} items`;
                    this.saveState();
                    this.syncToStudio();

                    btn.disabled = true;
                    btn.className = 'py-1.5 px-3 rounded-xl bg-slate-100 text-slate-400 border border-slate-200 text-xs font-bold cursor-not-allowed';
                    btn.innerHTML = '<span>✓</span> <span>Removed</span>';

                    if (typeof showToast === 'function') {
                        showToast(`<span>🗑️</span> <span>Removed "${wName}" from ${targetW.title}</span>`);
                    }
                }
            };
        });

        // Remove All Winners button
        const removeAllBtn = modal.querySelector('#multi-remove-all-winners-btn');
        if (removeAllBtn) {
            removeAllBtn.onclick = () => {
                results.forEach(r => {
                    const wIdx = r.wheelIndex !== undefined ? r.wheelIndex : results.indexOf(r);
                    const targetW = this.wheels[wIdx];
                    if (targetW) {
                        targetW.names = targetW.names.filter(n => n !== r.winner);
                        if (targetW.engine) {
                            targetW.engine.names = [...targetW.names];
                            targetW.engine.updateNames(targetW.names);
                        }
                        const badge = this.container.querySelector(`#multi-badge-${wIdx}`);
                        if (badge) badge.textContent = `${targetW.names.length} items`;
                    }
                });
                this.saveState();
                this.syncToStudio();

                modal.querySelectorAll('.multi-row-remove-btn').forEach(btn => {
                    btn.disabled = true;
                    btn.className = 'py-1.5 px-3 rounded-xl bg-slate-100 text-slate-400 border border-slate-200 text-xs font-bold cursor-not-allowed';
                    btn.innerHTML = '<span>✓</span> <span>Removed</span>';
                });

                removeAllBtn.disabled = true;
                removeAllBtn.className = 'py-2.5 px-3 rounded-xl bg-slate-100 text-slate-400 border border-slate-200 font-black text-xs cursor-not-allowed';
                removeAllBtn.innerHTML = '<span>✓</span> <span>All Winners Removed</span>';

                if (typeof showToast === 'function') {
                    showToast('<span>🗑️</span> <span>All winners removed from wheels</span>');
                }
            };
        }

        // Close button
        const closeBtn = modal.querySelector('#multi-modal-close-btn');
        if (closeBtn) {
            closeBtn.onclick = () => modal.classList.add('hidden');
        }
        modal.onclick = (e) => {
            if (e.target === modal) modal.classList.add('hidden');
        };
    }

    // -------------------------------------------------------------
    // STUDIO CARD INTEGRATION
    // -------------------------------------------------------------
    initStudioIntegration() {
        const entriesPanel = document.getElementById('studio-tab-panel-entries');
        if (!entriesPanel) return;

        let selectorBar = document.getElementById('multi-wheel-selector-bar');
        if (!selectorBar) {
            selectorBar = document.createElement('div');
            selectorBar.id = 'multi-wheel-selector-bar';
            selectorBar.className = 'w-full hidden flex-col gap-1.5 pb-2 border-b border-slate-100';
            entriesPanel.insertBefore(selectorBar, entriesPanel.firstChild);
        }

        this.updateStudioSelector();
    }

    updateStudioSelector() {
        const selectorBar = document.getElementById('multi-wheel-selector-bar');
        if (!selectorBar) return;

        selectorBar.innerHTML = `
            <div class="flex items-center justify-between pb-1">
                <span class="text-[11px] font-black uppercase tracking-wider text-indigo-700 flex items-center gap-1">
                    <span>🎡🎡</span> <span>Active Wheel in Studio:</span>
                </span>
                <span class="text-[10px] text-slate-400 font-bold">Click to edit</span>
            </div>
            <div class="grid grid-cols-2 gap-1.5 pt-0.5">
                ${this.wheels.map((w, idx) => `
                    <button type="button" class="studio-wheel-tab-btn py-1.5 px-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-between gap-1 border ${idx === this.activeWheelIndex ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'}" data-index="${idx}" title="Edit ${escapeHtml(w.title)}">
                        <span class="truncate text-[11px]">🎡 ${escapeHtml(w.title)}</span>
                        <span class="text-[10px] px-1.5 py-0.2 rounded-full font-bold flex-shrink-0 ${idx === this.activeWheelIndex ? 'bg-indigo-700 text-white' : 'bg-slate-200 text-slate-700'}">${w.names.length}</span>
                    </button>
                `).join('')}
            </div>
        `;

        selectorBar.querySelectorAll('.studio-wheel-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                this.selectWheel(idx);
            });
        });
    }

    showStudioBar(visible) {
        const selectorBar = document.getElementById('multi-wheel-selector-bar');
        if (selectorBar) {
            if (visible) {
                selectorBar.classList.remove('hidden');
                selectorBar.classList.add('flex');
            } else {
                selectorBar.classList.add('hidden');
                selectorBar.classList.remove('flex');
            }
        }
    }

    syncToStudio() {
        const nameInput = document.getElementById('name-input');
        const entriesCount = document.getElementById('entries-tab-count');
        const entriesBadge = document.getElementById('entries-tab-badge');
        
        if (nameInput && this.wheels[this.activeWheelIndex]) {
            const currentWheel = this.wheels[this.activeWheelIndex];
            nameInput.value = currentWheel.names.join('\n');
            if (entriesCount) entriesCount.textContent = currentWheel.names.length;
            if (entriesBadge) entriesBadge.textContent = currentWheel.names.length;
        }
        this.updateStudioSelector();
    }

    handleStudioInputChange() {
        const nameInput = document.getElementById('name-input');
        if (!nameInput || !this.wheels[this.activeWheelIndex]) return;

        const lines = nameInput.value
            .split('\n')
            .map(l => l.trim())
            .filter(l => l.length > 0);

        this.wheels[this.activeWheelIndex].names = lines;
        
        if (this.wheels[this.activeWheelIndex].engine) {
            this.wheels[this.activeWheelIndex].engine.names = [...lines];
            this.wheels[this.activeWheelIndex].engine.updateNames();
        }

        const badge = this.container.querySelector(`#multi-badge-${this.activeWheelIndex}`);
        if (badge) badge.textContent = `${lines.length} items`;

        this.saveState();
    }

    resize() {
        this.wheels.forEach(w => {
            if (w.engine) {
                w.engine.resize();
            }
        });
    }
}

if (typeof window !== 'undefined') {
    window.MultiWheelManager = MultiWheelManager;
    window.MULTI_WHEEL_PRESETS = MULTI_WHEEL_PRESETS;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MultiWheelManager, MULTI_WHEEL_PRESETS };
}
