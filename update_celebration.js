const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

function processHtmlFiles(dir) {
    if (!fs.existsSync(dir)) return;
    const items = fs.readdirSync(dir);
    for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            processHtmlFiles(fullPath);
        } else if (fullPath.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            // 1. Synth Init Replacement
            const initRegex = /const audioCtx = new \(window\.AudioContext \|\| window\.webkitAudioContext\)\(\);[\s\S]*?catch\(e\)\s*\{\}/;
            const newInit = `const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        let synth;
        try {
            if (window.Tone) {
                synth = new Tone.PolySynth(Tone.Synth, {
                    oscillator: { type: "triangle" },
                    envelope: { attack: 0.02, decay: 0.2, sustain: 0.2, release: 2.5 }
                }).toDestination();
                synth.volume.value = -3;
            }
        } catch(e) {}`;
            if (initRegex.test(content)) {
                content = content.replace(initRegex, newInit);
                modified = true;
            }

            // 2. Play Celebration Replacement
            const playRegex = /const playCelebration = \(\) => \{[\s\S]*?\};\s*(?=const updateNames)/;
            const newPlay = `const playCelebration = () => {
             if (!window.Tone || !synth) return;
             // Sweet Majestic Triumphant Fanfare
             const now = Tone.now();
             const notes = ["C4", "E4", "G4", "B4", "C5", "E5"];
             notes.forEach((note, i) => {
                 synth.triggerAttackRelease(note, "8n", now + (i * 0.1));
             });
             synth.triggerAttackRelease(["C4", "E4", "G4", "C5", "E5"], "2n", now + (notes.length * 0.1));
        };\n        `;
            if (playRegex.test(content)) {
                content = content.replace(playRegex, newPlay);
                modified = true;
            } else {
                console.log(`Could not match playCelebration regex in ${item}`);
            }

            // 3. Add canvas-confetti
            if (!content.includes('canvas-confetti')) {
                content = content.replace('</head>', '    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js"></script>\n</head>');
                modified = true;
            }

            // 4. Confetti Animation Replacement
            const confettiRegex = /const startConfetti = \(\) => \{[\s\S]*?animateConfetti\(\);\s*\};/;
            const newConfetti = `const startConfetti = () => {
              if (typeof confetti === 'undefined') return;
              var duration = 5 * 1000;
              var animationEnd = Date.now() + duration;
              var skew = 1;
              function randomInRange(min, max) { return Math.random() * (max - min) + min; }
              (function frame() {
                var timeLeft = animationEnd - Date.now();
                var ticks = Math.max(200, 500 * (timeLeft / duration));
                skew = Math.max(0.8, skew - 0.001);
                confetti({
                  particleCount: 2,
                  startVelocity: 0,
                  ticks: ticks,
                  origin: { x: Math.random(), y: (Math.random() * skew) - 0.2 },
                  colors: ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'],
                  shapes: ['circle', 'square'],
                  gravity: randomInRange(0.4, 0.6),
                  scalar: randomInRange(0.4, 1),
                  drift: randomInRange(-0.4, 0.4),
                  zIndex: 2000
                });
                if (timeLeft > 0 && els.winnerModal && !els.winnerModal.classList.contains('hidden')) {
                  requestAnimationFrame(frame);
                }
              }());
          };`;
            if (confettiRegex.test(content)) {
                content = content.replace(confettiRegex, newConfetti);
                modified = true;
            } else {
                 console.log(`Could not match startConfetti regex in ${item}`);
            }

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Patched ${item}`);
            }
        }
    }
}

function processSingleFile(fullPath) {
    if (!fs.existsSync(fullPath)) return;
    let content = fs.readFileSync(fullPath, 'utf8');
    let modified = false;

    // 1. Synth Init Replacement
    const initRegex = /const audioCtx = new \(window\.AudioContext \|\| window\.webkitAudioContext\)\(\);[\s\S]*?catch\(e\)\s*\{\}/;
    const newInit = `const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        let synth;
        try {
            if (window.Tone) {
                synth = new Tone.PolySynth(Tone.Synth, {
                    oscillator: { type: "triangle" },
                    envelope: { attack: 0.02, decay: 0.2, sustain: 0.2, release: 2.5 }
                }).toDestination();
                synth.volume.value = -3;
            }
        } catch(e) {}`;
    if (initRegex.test(content)) {
        content = content.replace(initRegex, newInit);
        modified = true;
    }

    // 2. Play Celebration Replacement
    const playRegex = /const playCelebration = \(\) => \{[\s\S]*?\};\s*(?=const updateNames)/;
    const newPlay = `const playCelebration = () => {
             if (!window.Tone || !synth) return;
             // Sweet Majestic Triumphant Fanfare
             const now = Tone.now();
             const notes = ["C4", "E4", "G4", "B4", "C5", "E5"];
             notes.forEach((note, i) => {
                 synth.triggerAttackRelease(note, "8n", now + (i * 0.1));
             });
             synth.triggerAttackRelease(["C4", "E4", "G4", "C5", "E5"], "2n", now + (notes.length * 0.1));
        };\n        `;
    if (playRegex.test(content)) {
        content = content.replace(playRegex, newPlay);
        modified = true;
    }

    // 3. Add canvas-confetti
    if (!content.includes('canvas-confetti')) {
        content = content.replace('</head>', '    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js"></script>\n</head>');
        modified = true;
    }

    // 4. Confetti Animation Replacement
    const confettiRegex = /const startConfetti = \(\) => \{[\s\S]*?animateConfetti\(\);\s*\};/;
    const newConfetti = `const startConfetti = () => {
              if (typeof confetti === 'undefined') return;
              var duration = 5 * 1000;
              var animationEnd = Date.now() + duration;
              var skew = 1;
              function randomInRange(min, max) { return Math.random() * (max - min) + min; }
              (function frame() {
                var timeLeft = animationEnd - Date.now();
                var ticks = Math.max(200, 500 * (timeLeft / duration));
                skew = Math.max(0.8, skew - 0.001);
                confetti({
                  particleCount: 2,
                  startVelocity: 0,
                  ticks: ticks,
                  origin: { x: Math.random(), y: (Math.random() * skew) - 0.2 },
                  colors: ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'],
                  shapes: ['circle', 'square'],
                  gravity: randomInRange(0.4, 0.6),
                  scalar: randomInRange(0.4, 1),
                  drift: randomInRange(-0.4, 0.4),
                  zIndex: 2000
                });
                if (timeLeft > 0 && els.winnerModal && !els.winnerModal.classList.contains('hidden')) {
                  requestAnimationFrame(frame);
                }
              }());
          };`;
    if (confettiRegex.test(content)) {
        content = content.replace(confettiRegex, newConfetti);
        modified = true;
    }

    if (modified) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Patched ${path.basename(fullPath)}`);
    }
}

processSingleFile(path.join(projectRoot, 'index.html'));
processSingleFile(path.join(projectRoot, 'index_test.html'));
processHtmlFiles(path.join(projectRoot, 'tools'));
