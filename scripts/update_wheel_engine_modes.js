const fs = require('fs');
const path = require('path');

const enginePath = path.resolve(__dirname, '..', 'src', 'js', 'wheel-engine.js');
let code = fs.readFileSync(enginePath, 'utf8');

// 1. Add escapeHtml helper near getCryptoRandom
if (!code.includes('function escapeHtml')) {
    const helperCode = `
/**
 * Safe HTML string escaping to prevent XSS in dynamic modals and DOM nodes.
 */
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
`;
    code = code.replace('class WheelEngine {', `${helperCode}\nclass WheelEngine {`);
}

// 2. Add mysteryMode and accumulationMode state in constructor
if (!code.includes('this.mysteryMode =')) {
    const stateHook = `        this.pointerAngle = 0; // For flapper spring animation\n        this.flapperDeflection = 0;`;
    const newState = `        this.pointerAngle = 0; // For flapper spring animation\n        this.flapperDeflection = 0;\n\n        // Next-Gen Interactive Modes (Parity with Top SERP Competitors)\n        this.mysteryMode = localStorage.getItem('wheel_mystery_mode') === 'true';\n        this.accumulationMode = localStorage.getItem('wheel_accumulation_mode') === 'true';\n        try {\n            this.scores = JSON.parse(localStorage.getItem('wheel_scores') || '{}');\n        } catch(e) {\n            this.scores = {};\n        }`;
    code = code.replace(stateHook, newState);
}

// 3. Update slice text in drawWheel() to support mystery mode
const targetText = `            let text = item.label;\n            if (item.weight > 1) {\n                text += \` (\${item.weight}x)\`;\n            }`;
const replacementText = `            let text = this.mysteryMode ? \`? \${index + 1}\` : item.label;\n            if (!this.mysteryMode && item.weight > 1) {\n                text += \` (\${item.weight}x)\`;\n            }`;

if (code.includes(targetText)) {
    code = code.replace(targetText, replacementText);
}

// 4. Update finishSpin() for accumulation score tracking & mystery reveal
if (!code.includes('// Accumulation Mode Score Tracking')) {
    const historyHook = `        this.currentSpinWinners = pickedWinners;\n        this.lastWinner = pickedWinners[0];`;
    const accumulationLogic = `        this.currentSpinWinners = pickedWinners;\n        this.lastWinner = pickedWinners[0];\n\n        // Accumulation Mode Score Tracking\n        if (this.accumulationMode) {\n            this.scores = this.scores || {};\n            pickedWinners.forEach(w => {\n                this.scores[w] = (this.scores[w] || 0) + 1;\n            });\n            try {\n                localStorage.setItem('wheel_scores', JSON.stringify(this.scores));\n            } catch(e) {}\n            this.renderLeaderboard();\n        }`;
    code = code.replace(historyHook, accumulationLogic);
}

// 5. Update winnerName rendering in finishSpin to include scores and escapeHtml
const winnerNameTarget = `            } else {\n                this.els.winnerName.textContent = this.lastWinner;\n            }`;
const winnerNameReplacement = `            } else {\n                if (this.accumulationMode && this.scores && this.scores[this.lastWinner]) {\n                    const winCount = this.scores[this.lastWinner];\n                    this.els.winnerName.innerHTML = \`\n                        <div class="text-2xl sm:text-3xl font-black text-slate-900">\${escapeHtml(this.lastWinner)}</div>\n                        <div class="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold shadow-2xs">\n                            <span>🏆</span> <span>Leaderboard: \${winCount} \${winCount === 1 ? 'win' : 'wins'}</span>\n                        </div>\n                    \`;\n                } else {\n                    this.els.winnerName.textContent = this.lastWinner;\n                }\n            }`;

if (code.includes(winnerNameTarget)) {
    code = code.replace(winnerNameTarget, winnerNameReplacement);
}

// 6. Update catEl text if mysteryMode is active
if (!code.includes("catEl.textContent = '✨ MYSTERY REVEALED! ✨'")) {
    const catHook = `        const catEl = document.getElementById('winner-category');`;
    const catReplacement = `        const catEl = document.getElementById('winner-category');\n        if (this.mysteryMode && catEl) {\n            catEl.textContent = '✨ MYSTERY REVEALED! ✨';\n        } else`;
    code = code.replace(catHook, catReplacement);
}

// 7. Add setMysteryMode, setAccumulationMode, resetScores, renderLeaderboard methods
if (!code.includes('setMysteryMode(')) {
    const classEndHook = `    setUseImageBackground(enabled) {\n        this.useImageBackground = Boolean(enabled);\n        this.drawWheel();\n    }\n}`;
    const newMethods = `    setUseImageBackground(enabled) {\n        this.useImageBackground = Boolean(enabled);\n        this.drawWheel();\n    }\n\n    setMysteryMode(enabled) {\n        this.mysteryMode = Boolean(enabled);\n        try {\n            localStorage.setItem('wheel_mystery_mode', this.mysteryMode ? 'true' : 'false');\n        } catch(e) {}\n        this.drawWheel();\n    }\n\n    setAccumulationMode(enabled) {\n        this.accumulationMode = Boolean(enabled);\n        try {\n            localStorage.setItem('wheel_accumulation_mode', this.accumulationMode ? 'true' : 'false');\n        } catch(e) {}\n        this.renderLeaderboard();\n    }\n\n    resetScores() {\n        this.scores = {};\n        try {\n            localStorage.removeItem('wheel_scores');\n        } catch(e) {}\n        this.renderLeaderboard();\n    }\n\n    renderLeaderboard() {\n        const container = document.getElementById('accumulation-leaderboard');\n        if (!container) return;\n        if (!this.accumulationMode) {\n            container.classList.add('hidden');\n            return;\n        }\n        container.classList.remove('hidden');\n        const listEl = document.getElementById('accumulation-leaderboard-list');\n        if (!listEl) return;\n        \n        const entries = Object.entries(this.scores || {}).sort((a, b) => b[1] - a[1]);\n        if (entries.length === 0) {\n            listEl.innerHTML = '<div class=\"py-2 text-center text-xs text-slate-400\">No scores yet. Spin the wheel to tally wins!</div>';\n            return;\n        }\n\n        listEl.innerHTML = entries.map(([name, count], idx) => {\n            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : \`#\${idx + 1}\`;\n            return \`\n                <div class=\"flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs\">\n                    <div class=\"flex items-center gap-2 overflow-hidden\">\n                        <span class=\"w-6 text-center font-black \${idx < 3 ? 'text-sm' : 'text-slate-500 font-bold'}\">\${medal}</span>\n                        <span class=\"font-bold text-slate-800 truncate\">\${escapeHtml(name)}</span>\n                    </div>\n                    <span class=\"px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-black text-[11px] shadow-2xs\">\${count} \${count === 1 ? 'win' : 'wins'}</span>\n                </div>\n            \`;\n        }).join('');\n    }\n}`;
    code = code.replace(classEndHook, newMethods);
}

fs.writeFileSync(enginePath, code, 'utf8');
console.log('Successfully upgraded wheel-engine.js with Mystery Mode and Accumulation Mode.');
