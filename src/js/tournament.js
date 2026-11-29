// tournament.js - Visual Single-Elimination Tournament Bracket Engine
// Fully self-contained, responsive, and provably fair

class TournamentBracket {
    constructor(nameInput, container, wheelEngine) {
        this.nameInput = nameInput;
        this.container = container;
        this.wheelEngine = wheelEngine;
        
        this.matches = [];
        this.currentRound = 1;
        this.currentContenders = [];
        this.originalListBackup = '';
        this.isMatchSpinning = false;
        
        this.initDOM();
    }

    initDOM() {
        if (!this.container) return;
        
        // Ensure bracket container has base structure
        this.container.innerHTML = `
            <div id="bracket-inner-wrapper" class="w-full flex flex-col gap-4">
                <!-- Tournament Top Bar -->
                <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-xl">🏆</span>
                            <h3 id="tournament-round-title" class="text-lg sm:text-xl font-black text-slate-900">
                                Single-Elimination Bracket
                            </h3>
                            <span id="tournament-round-badge" class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                Round 1
                            </span>
                        </div>
                        <p id="tournament-subtitle" class="text-xs text-slate-500 mt-0.5">
                            Spin head-to-head matchups to advance winners to the finals
                        </p>
                    </div>

                    <div class="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                        <button id="bracket-reseed-btn" class="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition flex items-center gap-1.5 cursor-pointer" title="Reshuffle matchups">
                            <span>🎲</span> <span>Re-Seed</span>
                        </button>
                        <button id="bracket-reset-btn" class="text-xs font-bold px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition flex items-center gap-1.5 cursor-pointer" title="Start brand new tournament">
                            <span>🔄</span> <span>New Bracket</span>
                        </button>
                    </div>
                </div>

                <!-- Match List Container -->
                <div id="bracket-matches" class="w-full flex flex-col gap-3 min-h-[220px]">
                </div>
            </div>
        `;

        this.matchesContainer = this.container.querySelector('#bracket-matches');
        this.roundTitleEl = this.container.querySelector('#tournament-round-title');
        this.roundBadgeEl = this.container.querySelector('#tournament-round-badge');
        this.subtitleEl = this.container.querySelector('#tournament-subtitle');
        
        const reseedBtn = this.container.querySelector('#bracket-reseed-btn');
        if (reseedBtn) {
            reseedBtn.addEventListener('click', () => {
                this.generateBracket(true);
            });
        }

        const resetBtn = this.container.querySelector('#bracket-reset-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.currentRound = 1;
                this.currentContenders = [];
                if (this.originalListBackup && this.nameInput) {
                    this.nameInput.value = this.originalListBackup;
                }
                this.generateBracket(true);
            });
        }
    }

    initBracket() {
        if (!this.matches || this.matches.length === 0) {
            this.generateBracket();
        } else {
            this.renderMatches();
        }
    }

    getParticipants() {
        if (!this.nameInput) return [];
        return this.nameInput.value
            .split('\n')
            .map(n => n.trim())
            .filter(n => n !== '');
    }

    generateBracket(forceNew = false) {
        if (!this.matchesContainer) {
            this.initDOM();
        }

        let names = [];
        if (this.currentRound === 1 || forceNew || this.currentContenders.length === 0) {
            names = this.getParticipants();
            this.originalListBackup = this.nameInput ? this.nameInput.value : '';
            this.currentRound = 1;
            this.currentContenders = [...names];
        } else {
            names = [...this.currentContenders];
        }

        if (names.length < 2) {
            this.renderEmptyState();
            return;
        }

        // Shuffle participants for fair seeding using CSPRNG Fisher-Yates
        const shuffled = [...names];
        if (typeof window !== 'undefined' && typeof window.cryptoShuffle === 'function') {
            window.cryptoShuffle(shuffled);
        } else {
            for (let i = shuffled.length - 1; i > 0; i--) {
                const r = (typeof window !== 'undefined' && window.getCryptoRandom) ? window.getCryptoRandom() : Math.random();
                const j = Math.floor(r * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
        }
        
        this.matches = [];
        for (let i = 0; i < shuffled.length; i += 2) {
            if (i + 1 < shuffled.length) {
                this.matches.push({
                    id: Math.floor(i / 2) + 1,
                    p1: shuffled[i],
                    p2: shuffled[i + 1],
                    winner: null
                });
            } else {
                // Odd participant gets first-round BYE
                this.matches.push({
                    id: Math.floor(i / 2) + 1,
                    p1: shuffled[i],
                    p2: 'BYE',
                    winner: shuffled[i]
                });
            }
        }
        
        this.updateRoundLabels();
        this.renderMatches();
    }

    updateRoundLabels() {
        const total = this.currentContenders.length;
        let roundName = `Round ${this.currentRound}`;
        if (this.matches.length === 1) {
            roundName = 'Championship Finals 🏆';
        } else if (this.matches.length === 2) {
            roundName = 'Semifinals ⚔️';
        } else if (this.matches.length === 4) {
            roundName = 'Quarterfinals 🛡️';
        } else if (this.matches.length === 8) {
            roundName = 'Round of 16 🎯';
        }

        if (this.roundTitleEl) {
            this.roundTitleEl.textContent = roundName;
        }
        if (this.roundBadgeEl) {
            this.roundBadgeEl.textContent = `${total} Contenders`;
        }
        if (this.subtitleEl) {
            this.subtitleEl.textContent = `Matchups in this round: ${this.matches.length} | Click "Spin Match" to battle`;
        }
    }

    renderEmptyState() {
        if (!this.matchesContainer) return;
        this.matchesContainer.innerHTML = `
            <div class="p-8 text-center bg-gray-50 dark:bg-gray-750/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 my-4">
                <div class="text-4xl mb-3">⚔️</div>
                <h4 class="text-base sm:text-lg font-bold text-gray-800 dark:text-gray-100">
                    Need At Least 2 Participants
                </h4>
                <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mt-1 mb-5">
                    Tournament bracket requires 2 or more contenders. Type names into the list box on the left, or load an instant 8-player sample bracket below!
                </p>
                <button id="load-sample-bracket-btn" class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md transition transform hover:scale-105 cursor-pointer">
                    🎲 Load Sample 8-Contender Tournament
                </button>
            </div>
        `;

        const sampleBtn = this.matchesContainer.querySelector('#load-sample-bracket-btn');
        if (sampleBtn) {
            sampleBtn.addEventListener('click', () => {
                const sampleNames = ["Liam", "Emma", "Noah", "Olivia", "Ethan", "Ava", "Lucas", "Sophia"];
                if (this.nameInput) {
                    this.nameInput.value = sampleNames.join('\n');
                    if (this.wheelEngine && typeof this.wheelEngine.updateNames === 'function') {
                        this.wheelEngine.updateNames();
                    }
                }
                this.generateBracket(true);
            });
        }
    }

    renderMatches() {
        if (!this.matchesContainer) return;
        this.matchesContainer.innerHTML = '';
        
        this.updateRoundLabels();

        let allFinished = true;

        this.matches.forEach((match, index) => {
            const el = document.createElement('div');
            const isResolved = match.winner !== null;
            
            el.className = `group flex flex-col sm:flex-row items-center justify-between p-4 rounded-xl border transition-all ${
                isResolved 
                    ? 'bg-slate-50 border-slate-200' 
                    : 'bg-white border-indigo-200 shadow-sm hover:border-indigo-400 hover:shadow-md'
            }`;
            
            const p1Class = match.winner === match.p1 
                ? 'font-bold text-emerald-600' 
                : (isResolved ? 'text-slate-400 line-through' : 'font-semibold text-slate-800');
            
            const p2Class = match.winner === match.p2 
                ? 'font-bold text-emerald-600' 
                : (isResolved ? 'text-slate-400 line-through' : 'font-semibold text-slate-800');
            
            const esc = (typeof window !== 'undefined' && window.escapeHtml) ? window.escapeHtml : (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
            el.innerHTML = `
                <div class="flex items-center gap-3 w-full sm:w-auto mb-2 sm:mb-0">
                    <span class="w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 font-mono text-xs font-bold flex items-center justify-center border border-indigo-200">
                        #${match.id}
                    </span>
                    <div class="flex items-center gap-2 text-sm flex-grow">
                        <span class="${p1Class} truncate max-w-[120px] sm:max-w-[160px]">${esc(match.p1)}</span>
                        <span class="text-xs font-black text-slate-400 px-1">VS</span>
                        <span class="${p2Class} truncate max-w-[120px] sm:max-w-[160px]">${esc(match.p2)}</span>
                    </div>
                </div>
                <div class="w-full sm:w-auto flex justify-end">
                    ${isResolved 
                        ? `<span class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                            🏆 ${esc(match.winner)} (Winner)
                           </span>` 
                        : `<button class="spin-match-btn w-full sm:w-auto text-xs font-bold bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white px-4 py-2 rounded-lg shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer">
                            <span>🎡</span> <span>Spin Match</span>
                           </button>`
                    }
                </div>
            `;
            
            if (!match.winner) {
                allFinished = false;
                const spinBtn = el.querySelector('.spin-match-btn');
                if (spinBtn) {
                    spinBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.resolveMatch(index);
                    });
                }
            }
            
            this.matchesContainer.appendChild(el);
        });

        if (allFinished && this.matches.length > 1) {
            // Next Round Progression Button
            const nextRoundContainer = document.createElement('div');
            nextRoundContainer.className = 'pt-4 border-t border-gray-200 dark:border-gray-700 mt-2';
            
            const nextRoundBtn = document.createElement('button');
            nextRoundBtn.className = 'w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black py-3 px-6 rounded-xl shadow-lg transform hover:scale-[1.01] transition flex items-center justify-center gap-2 text-sm cursor-pointer';
            
            const winnersCount = this.matches.map(m => m.winner).length;
            nextRoundBtn.innerHTML = `<span>⚔️</span> <span>Advance ${winnersCount} Winners to ${winnersCount === 2 ? 'Finals' : 'Next Round'} →</span>`;
            
            nextRoundBtn.addEventListener('click', () => {
                const winners = this.matches.map(m => m.winner);
                this.currentContenders = winners;
                this.currentRound++;
                this.generateBracket(false);
            });
            nextRoundContainer.appendChild(nextRoundBtn);
            this.matchesContainer.appendChild(nextRoundContainer);
        } else if (allFinished && this.matches.length === 1) {
            // Tournament Champion Crowned!
            const championName = this.matches[0].winner;
            const crown = document.createElement('div');
            crown.className = 'mt-4 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-amber-50 via-yellow-50 to-amber-50 border-2 border-amber-300 text-center shadow-lg';
            const esc = (typeof window !== 'undefined' && window.escapeHtml) ? window.escapeHtml : (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
            crown.innerHTML = `
                <div class="text-5xl mb-2 animate-bounce">👑</div>
                <div class="text-xs font-black uppercase tracking-widest text-amber-800">
                    Grand Tournament Champion
                </div>
                <h3 class="text-3xl sm:text-4xl font-black text-slate-900 mt-1 mb-2">
                    ${esc(championName)}
                </h3>
                <p class="text-xs text-slate-600 max-w-sm mx-auto mb-5">
                    Defeated all challengers through every tournament bracket elimination round!
                </p>
                <div class="flex flex-wrap items-center justify-center gap-3">
                    <button id="bracket-champion-cert" class="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold py-2.5 px-5 rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer">
                        <span>🎓</span> <span>Download Certificate</span>
                    </button>
                    <button id="reset-tournament-btn" class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 px-5 rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer">
                        <span>🔄</span> <span>Start New Tournament</span>
                    </button>
                </div>
            `;
            this.matchesContainer.appendChild(crown);

            const certBtn = crown.querySelector('#bracket-champion-cert');
            if (certBtn && typeof window.generateWinnerCertificate === 'function') {
                certBtn.addEventListener('click', () => {
                    window.generateWinnerCertificate(championName);
                });
            }

            const resetBtn = crown.querySelector('#reset-tournament-btn');
            if (resetBtn) {
                resetBtn.addEventListener('click', () => {
                    this.currentRound = 1;
                    this.currentContenders = [];
                    if (this.originalListBackup && this.nameInput) {
                        this.nameInput.value = this.originalListBackup;
                    }
                    this.generateBracket(true);
                });
            }

            // Confetti celebration for Grand Champion!
            if (typeof confetti === 'function') {
                try {
                    confetti({
                        particleCount: 120,
                        spread: 90,
                        origin: { y: 0.6 }
                    });
                } catch(e) {}
            }
        }
    }

    resolveMatch(index) {
        if (this.isMatchSpinning) return;
        const match = this.matches[index];
        if (match.winner) return;

        this.isMatchSpinning = true;

        // Remember current input value so we can restore it
        const originalInputVal = this.nameInput ? this.nameInput.value : '';

        // Switch to Wheel Tab View so user can watch the battle
        const wheelTab = document.getElementById('mode-wheel');
        if (wheelTab) wheelTab.click();
        
        // Setup 2-player head-to-head wheel
        if (this.nameInput) {
            this.nameInput.value = `${match.p1}\n${match.p2}`;
        }
        if (this.wheelEngine) {
            this.wheelEngine.updateNames();
        }
        
        // Show matchup notification toast
        this.showMatchToast(`⚔️ Tournament Match #${match.id}: ${match.p1} vs ${match.p2}`);

        // Intercept finishSpin callback to register tournament winner
        const originalFinish = this.wheelEngine.finishSpin.bind(this.wheelEngine);
        this.wheelEngine.finishSpin = () => {
            originalFinish();
            match.winner = this.wheelEngine.lastWinner;
            this.isMatchSpinning = false;
            
            // Restore original callback
            this.wheelEngine.finishSpin = originalFinish;
            
            // Automatically return to bracket view after short celebration
            setTimeout(() => {
                const winnerModal = document.getElementById('winner-modal');
                if (winnerModal) {
                    winnerModal.classList.add('hidden');
                }
                
                // Return to bracket tab
                const bracketTab = document.getElementById('mode-bracket');
                if (bracketTab) {
                    bracketTab.click();
                }
                
                // Restore name input if needed
                if (this.nameInput && originalInputVal) {
                    this.nameInput.value = originalInputVal;
                }

                this.renderMatches();
            }, 2600);
        };
        
        // Auto-spin with slight delay for dramatic anticipation
        setTimeout(() => {
            if (this.wheelEngine && !this.wheelEngine.isSpinning) {
                this.wheelEngine.spin();
            }
        }, 700);
    }

    showMatchToast(text) {
        let toast = document.getElementById('tournament-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'tournament-toast';
            toast.className = 'fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#0B0628]/95 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full border border-indigo-500/50 shadow-2xl transition-all duration-300 pointer-events-none flex items-center gap-2';
            document.body.appendChild(toast);
        }
        toast.innerHTML = text;
        toast.style.opacity = '1';
        toast.style.transform = 'translate(-50%, 0)';
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translate(-50%, -10px)';
        }, 3000);
    }

    restoreFullList() {
        if (this.originalListBackup && this.nameInput && this.nameInput.value !== this.originalListBackup) {
            this.nameInput.value = this.originalListBackup;
            if (this.wheelEngine) {
                this.wheelEngine.updateNames();
            }
        }
    }
}

if (typeof window !== 'undefined') window.TournamentBracket = TournamentBracket;
if (typeof module !== 'undefined' && module.exports) module.exports = TournamentBracket;
