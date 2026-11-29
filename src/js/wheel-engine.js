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

if (typeof window !== 'undefined') {
    window.safeStorage = safeStorage;
}
if (typeof global !== 'undefined') {
    global.safeStorage = safeStorage;
}

// wheel-engine.js - Next-Gen Canvas Physics, Audio Synthesis & Rendering Engine

/**
 * Cryptographically secure pseudo-random float generator in [0, 1).
 * Uses window.crypto.getRandomValues for provably fair, high-entropy randomness,
 * falling back smoothly to Math.random() in non-secure or restricted environments.
 */
function getCryptoRandom() {
    if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function') {
        try {
            const buf = new Uint32Array(1);
            window.crypto.getRandomValues(buf);
            return buf[0] / 4294967296; // 2^32
        } catch (e) {
            // Fallback on restricted security context
        }
    }
    return Math.random();
}

/**
 * Unbiased Fisher-Yates array shuffle backed by getCryptoRandom().
 */
function cryptoShuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(getCryptoRandom() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
    }
    return arr;
}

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

if (typeof window !== 'undefined') {
    window.getCryptoRandom = getCryptoRandom;
    window.cryptoShuffle = cryptoShuffle;
    window.escapeHtml = escapeHtml;
}

class WheelEngine {
    constructor(canvas, confettiCanvas, nameInput, entryCount, spinButton, winnerModal, winnerName, historyList) {
        this.els = { canvas, confettiCanvas, nameInput, entryCount, spinButton, winnerModal, winnerName, historyList };
        
        if (!this.els.canvas) return;
        this.ctx = this.els.canvas.getContext('2d');
        this.confettiCtx = this.els.confettiCanvas ? this.els.confettiCanvas.getContext('2d') : null;

        // Core State
        this.names = [];
        this.items = []; // Expanded with weights { label, weight, angleStart, angleEnd, color }
        this.currentRotation = 0;
        this.isSpinning = false;
        this.spinTimeout = null;
        this.lastWinner = null;
        this.winnerHistory = [];
        this.lastTickAngle = 0;

        // Customization & Settings
        this.currentPalette = 'classic';
        this.customColors = []; // Dynamic custom palette
        this.soundProfile = safeStorage.getItem('wheel_sound_theme') || 'casino'; // casino, arcade, bell, drumroll, wood, mute
        this.soundVolume = safeStorage.getItem('wheel_volume') !== null ? (parseFloat(safeStorage.getItem('wheel_volume')) / 100) : 0.5; // default 50%
        this.isMuted = safeStorage.getItem('wheel_sound_muted') === 'true';
        this.voiceAnnouncerEnabled = safeStorage.getItem('wheel_voice_enabled') !== 'false';
        this.voiceActor = safeStorage.getItem('wheel_voice_actor') || '';
        this.voiceVolume = safeStorage.getItem('wheel_voice_volume') !== null ? (parseFloat(safeStorage.getItem('wheel_voice_volume')) / 100) : 1.0; // default 100%
        this.spinDuration = parseFloat(safeStorage.getItem('wheel_spin_time') || 5); // seconds
        this.slowSpin = false;
        this.removeDuplicates = false;
        this.applauseEnabled = true;
        this.confettiEnabled = true;
        this.suppressConfetti = false;
        this.suppressFanfare = false;
        this.popupWinMessage = 'The Winner Is';
        this.customWinMessageActive = false;
        this.backgroundImage = null;
        this.useImageBackground = false;
        this.winnersCount = 1;
        this.currentSpinWinners = [];
        this.winnerHistoryWithMeta = [];
        this.pointerAngle = 0; // For flapper spring animation
        this.flapperDeflection = 0;

        // Next-Gen Interactive Modes (Parity with Top SERP Competitors)
        this.mysteryMode = safeStorage.getItem('wheel_mystery_mode') === 'true';
        this.accumulationMode = safeStorage.getItem('wheel_accumulation_mode') === 'true';
        try {
            this.scores = JSON.parse(safeStorage.getItem('wheel_scores') || '{}');
        } catch(e) {
            this.scores = {};
        }

        // High-DPI Canvas Setup
        this.dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
        this.resize();

        // Debounced Window Resize with requestAnimationFrame to eliminate layout-shift flashing
        let resizeRaf = null;
        if (typeof window !== 'undefined') {
            window.addEventListener('resize', () => {
                if (resizeRaf) cancelAnimationFrame(resizeRaf);
                resizeRaf = requestAnimationFrame(() => {
                    this.resize();
                });
            });
        }

        // Gracefully redraw sharp Poppins when web font finishes loading without interrupting active spin
        if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                if (!this.isSpinning) {
                    this.drawWheel();
                }
            }).catch(() => {});
        }

        // Web Audio API Setup
        this.initAudio();

        // Listen for canvas clicks on center hub
        this.hubHovered = false;
        this.els.canvas.addEventListener('mousemove', (e) => {
            const rect = this.els.canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) * this.dpr;
            const y = (e.clientY - rect.top) * this.dpr;
            const centerX = this.width / 2;
            const centerY = this.height / 2;
            const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
            
            if (dist <= 50 * this.dpr && !this.isSpinning && this.items.length >= 2) {
                this.els.canvas.style.cursor = 'pointer';
                if (!this.hubHovered) {
                    this.hubHovered = true;
                    this.drawWheel();
                }
            } else {
                this.els.canvas.style.cursor = 'default';
                if (this.hubHovered) {
                    this.hubHovered = false;
                    this.drawWheel();
                }
            }
        });

        this.els.canvas.addEventListener('mouseleave', () => {
            if (this.hubHovered) {
                this.hubHovered = false;
                this.els.canvas.style.cursor = 'default';
                this.drawWheel();
            }
        });

        this.els.canvas.addEventListener('click', (e) => {
            const rect = this.els.canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) * this.dpr;
            const y = (e.clientY - rect.top) * this.dpr;
            const centerX = this.width / 2;
            const centerY = this.height / 2;
            const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
            
            // Clicked inside center hub (radius ~ 50px scaled)
            if (dist <= 50 * this.dpr && !this.isSpinning && this.items.length >= 2) {
                this.spin();
            }
        });
    }

    initAudio() {
        this.audioInitialized = false;
        this.audioCtx = null;

        const startAudio = () => {
            if (this.audioInitialized && this.audioCtx && this.audioCtx.state === 'running') return;
            try {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (AudioContextClass && !this.audioCtx) {
                    this.audioCtx = new AudioContextClass();
                }
                if (this.audioCtx && this.audioCtx.state === 'suspended') {
                    this.audioCtx.resume();
                }
                this.audioInitialized = true;
            } catch (e) {
                console.warn('Web Audio initialization error:', e);
            }
        };

        window.addEventListener('click', startAudio, { once: false });
        window.addEventListener('keydown', startAudio, { once: false });
        window.addEventListener('touchstart', startAudio, { once: false });
    }

    playTickSound() {
        if (this.isMuted || this.soundProfile === 'mute' || this.soundProfile === 'silent') return;
        try {
            if (!this.audioCtx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (AudioContextClass) this.audioCtx = new AudioContextClass();
            }
            if (this.audioCtx && this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
            if (!this.audioCtx) return;

            const ctx = this.audioCtx;
            const now = ctx.currentTime;
            const vol = Math.max(0, Math.min(1, this.soundVolume));
            if (vol <= 0) return;

            const theme = this.soundProfile || 'casino';

            if (theme === 'casino') {
                // Realistic mechanical wheel tick
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                const filter = ctx.createBiquadFilter();

                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(2200, now);
                filter.Q.setValueAtTime(3.5, now);

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(1800, now);
                osc.frequency.exponentialRampToValueAtTime(350, now + 0.015);

                gain.gain.setValueAtTime(vol * 0.75, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now);
                osc.stop(now + 0.02);
            } else if (theme === 'arcade') {
                // 8-bit retro synth chirp
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'square';
                osc.frequency.setValueAtTime(1100, now);
                osc.frequency.exponentialRampToValueAtTime(280, now + 0.035);

                gain.gain.setValueAtTime(vol * 0.45, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now);
                osc.stop(now + 0.04);
            } else if (theme === 'bell') {
                // Game show resonant bell chime
                const osc1 = ctx.createOscillator();
                const osc2 = ctx.createOscillator();
                const gain = ctx.createGain();

                osc1.type = 'sine';
                osc1.frequency.setValueAtTime(880, now); // A5

                osc2.type = 'sine';
                osc2.frequency.setValueAtTime(1760, now); // A6 harmonic

                gain.gain.setValueAtTime(vol * 0.4, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

                osc1.connect(gain);
                osc2.connect(gain);
                gain.connect(ctx.destination);

                osc1.start(now);
                osc2.start(now);
                osc1.stop(now + 0.26);
                osc2.stop(now + 0.26);
            } else if (theme === 'drumroll') {
                // Suspense drumroll / low snare thud
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(190, now);
                osc.frequency.exponentialRampToValueAtTime(55, now + 0.04);

                gain.gain.setValueAtTime(vol * 0.8, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now);
                osc.stop(now + 0.05);
            } else if (theme === 'wood') {
                // Organic wooden clacker tick
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                const filter = ctx.createBiquadFilter();

                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(750, now);
                filter.Q.setValueAtTime(6.0, now);

                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(600, now);
                osc.frequency.exponentialRampToValueAtTime(200, now + 0.015);

                gain.gain.setValueAtTime(vol * 0.85, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now);
                osc.stop(now + 0.02);
            }
        } catch (e) {}
    }

    playFanfare() {
        if (this.isMuted || this.soundProfile === 'mute' || this.soundProfile === 'silent' || !this.applauseEnabled) return;
        try {
            if (!this.audioCtx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (AudioContextClass) this.audioCtx = new AudioContextClass();
            }
            if (this.audioCtx && this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
            if (!this.audioCtx) return;

            const ctx = this.audioCtx;
            const now = ctx.currentTime;
            const vol = Math.max(0, Math.min(1, this.soundVolume));
            if (vol <= 0) return;

            // Fanfare notes: C5 (523.25), E5 (659.25), G5 (783.99), C6 (1046.50)
            const notes = [
                { freq: 523.25, time: 0, dur: 0.12 },
                { freq: 659.25, time: 0.12, dur: 0.12 },
                { freq: 783.99, time: 0.24, dur: 0.16 },
                { freq: 1046.50, time: 0.40, dur: 0.45 }
            ];

            notes.forEach(n => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(n.freq, now + n.time);
                gain.gain.setValueAtTime(vol * 0.6, now + n.time);
                gain.gain.exponentialRampToValueAtTime(0.001, now + n.time + n.dur);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + n.time);
                osc.stop(now + n.time + n.dur);
            });

            // Grand victory chord after arpeggio: C4, E4, G4, C5
            const chordTime = now + 0.85;
            const chordNotes = [261.63, 329.63, 392.00, 523.25];
            chordNotes.forEach(freq => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, chordTime);
                gain.gain.setValueAtTime(vol * 0.35, chordTime);
                gain.gain.exponentialRampToValueAtTime(0.001, chordTime + 1.2);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(chordTime);
                osc.stop(chordTime + 1.25);
            });
        } catch (e) {}
    }

    speakWinner(winnerName) {
        if (!this.voiceAnnouncerEnabled || !window.speechSynthesis || !winnerName) return;
        try {
            window.speechSynthesis.cancel();
            const phrase = `And the official winner is... ${winnerName}! Congratulations!`;
            const utterance = new SpeechSynthesisUtterance(phrase);
            utterance.rate = 1.0;
            utterance.pitch = 1.05;
            utterance.volume = Math.min(1, Math.max(0, typeof this.voiceVolume === 'number' ? this.voiceVolume : 1.0));

            if (this.voiceActor) {
                const voices = window.speechSynthesis.getVoices();
                const match = voices.find(v => v.name === this.voiceActor || v.voiceURI === this.voiceActor);
                if (match) utterance.voice = match;
            }
            window.speechSynthesis.speak(utterance);
        } catch (err) {
            console.warn('Speech synthesis failed:', err);
        }
    }

    resize() {
        if (!this.els.canvas || !this.els.canvas.parentElement) return;
        this.dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
        const container = this.els.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        let size = Math.min(rect.width, rect.height || rect.width);

        if (size <= 0) {
            size = container.clientWidth || container.offsetWidth || 300;
        }
        if (size <= 0) size = 300;

        const targetWidth = Math.round(size * this.dpr);
        const targetHeight = Math.round(size * this.dpr);

        // Only modify canvas buffer dimensions if size has actually changed by > 1px
        // Mutating canvas.width unconditionally wipes the GPU texture, causing a blank blink.
        const widthChanged = Math.abs((this.width || 0) - targetWidth) > 1;
        const heightChanged = Math.abs((this.height || 0) - targetHeight) > 1;

        if (widthChanged || heightChanged || !this.els.canvas.width) {
            this.width = targetWidth;
            this.height = targetHeight;

            this.els.canvas.width = targetWidth;
            this.els.canvas.height = targetHeight;
            this.els.canvas.style.width = `${size}px`;
            this.els.canvas.style.height = `${size}px`;

            if (this.els.confettiCanvas) {
                this.els.confettiCanvas.width = window.innerWidth * this.dpr;
                this.els.confettiCanvas.height = window.innerHeight * this.dpr;
            }
        }

        // Never interrupt or double-render during an active spin (requestAnimationFrame handles spin frames)
        if (!this.isSpinning) {
            this.drawWheel();
        }
    }

    setPalette(paletteKey) {
        this.currentPalette = paletteKey;
        this.updateNames();
    }

    setSoundProfile(profile) {
        this.soundProfile = profile;
    }

    setWinnersCount(count) {
        this.winnersCount = Math.max(1, parseInt(count) || 1);
    }

    // Parse input text supporting weights like: "Alice * 3", "Bob: 2", "Charlie (5x)"
    parseEntries(text) {
        const rawLines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        const parsed = [];

        rawLines.forEach(line => {
            let label = line;
            let weight = 1;

            // Check patterns: "Name * 3", "Name: 3", "Name (3x)", "Name [3]"
            const mulMatch = line.match(/^(.*?)(?:\s*[*:]\s*|\s*[([]\s*x?|\s+x)(\d+)\s*[)\]]?$/i);
            if (mulMatch) {
                label = mulMatch[1].trim();
                weight = Math.max(1, parseInt(mulMatch[2]) || 1);
            }

            parsed.push({ label, weight });
        });

        return parsed;
    }

    updateNames(explicitNames) {
        let rawText = '';
        if (explicitNames && Array.isArray(explicitNames)) {
            rawText = explicitNames.join('\n');
        } else if (typeof explicitNames === 'string') {
            rawText = explicitNames;
        } else if (this.els.nameInput) {
            rawText = this.els.nameInput.value;
        } else if (this.names && this.names.length > 0) {
            rawText = this.names.join('\n');
        } else {
            this.names = [];
            this.items = [];
            this.drawWheel();
            return;
        }

        let entries = this.parseEntries(rawText);

        // Deduplication if removeDuplicates is enabled
        if (this.removeDuplicates) {
            const seen = new Set();
            entries = entries.filter(e => {
                const key = e.label.toLowerCase().trim();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        }

        this.names = entries.map(e => e.label);

        // Calculate total weight and slice angular ranges
        const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);
        let currentAngle = 0;

        let sliceColors;
        let sliceTextColor = '#FFFFFF';
        if (this.customColors && this.customColors.length > 0) {
            sliceColors = this.customColors;
        } else {
            const paletteInfo = typeof getSliceColors === 'function' 
                ? getSliceColors(this.currentPalette, entries.length)
                : { slices: ['#FF2040', '#FF7A00', '#FFB800', '#00C853', '#00B0FF', '#7C4DFF'], textColor: '#FFFFFF' };
            sliceColors = paletteInfo.slices;
            sliceTextColor = paletteInfo.textColor || '#FFFFFF';
        }

        this.items = entries.map((entry, i) => {
            const arc = (entry.weight / totalWeight) * 2 * Math.PI;
            const start = currentAngle;
            const end = currentAngle + arc;
            currentAngle = end;

            return {
                label: entry.label,
                weight: entry.weight,
                angleStart: start,
                angleEnd: end,
                color: sliceColors[i % sliceColors.length],
                textColor: sliceTextColor
            };
        });

        if (this.els.entryCount) {
            this.els.entryCount.textContent = this.names.length;
        }

        if (typeof window !== 'undefined' && typeof window.updateTabCounts === 'function') {
            window.updateTabCounts();
        }

        if (!this.isSpinning && this.els.spinButton) {
            this.els.spinButton.disabled = this.items.length < 2;
        }

        this.drawWheel();
    }

    drawWheel() {
        if (!this.ctx || !this.width) return;

        const ctx = this.ctx;
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const radius = (this.width / 2) - (16 * this.dpr);

        ctx.clearRect(0, 0, this.width, this.height);

        // If less than 2 items, draw empty placeholder
        if (this.items.length === 0) {
            this.drawEmptyWheel(centerX, centerY, radius);
            return;
        }

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(this.currentRotation);

        // 1. Optional Image Background
        if (this.useImageBackground && this.backgroundImage) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, 2 * Math.PI);
            ctx.clip();
            try {
                ctx.drawImage(this.backgroundImage, -radius, -radius, radius * 2, radius * 2);
            } catch (e) {}
            ctx.restore();
        }

        // 2. Draw Slices & Slice Text
        this.items.forEach((item, index) => {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, radius, item.angleStart, item.angleEnd);
            ctx.closePath();

            // Slice Fill (with slight transparency if background image is active)
            ctx.fillStyle = (this.useImageBackground && this.backgroundImage) 
                ? (item.color.length === 7 ? item.color + 'E6' : item.color) 
                : item.color;
            ctx.fill();

            // Slice Border with subtle 3D highlight
            ctx.lineWidth = 1.5 * this.dpr;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.stroke();

            // Text Label
            ctx.save();
            const midAngle = item.angleStart + (item.angleEnd - item.angleStart) / 2;
            ctx.rotate(midAngle);

            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = item.textColor || '#FFFFFF';

            // Available radial length for slice text
            const maxTextWidth = radius * 0.72;

            // Progressive Font Sizing: start from optimal base size based on slice arc angle
            const arcSize = item.angleEnd - item.angleStart;
            let baseFontSize = Math.floor(Math.min(26, Math.max(13, (radius * arcSize) / 3.2))) * this.dpr;
            const minFontSize = Math.floor(9 * this.dpr);

            let currentFontSize = baseFontSize;
            ctx.font = `bold ${currentFontSize}px 'Poppins', sans-serif`;

            let text = this.mysteryMode ? `? ${index + 1}` : item.label;
            if (!this.mysteryMode && item.weight > 1) {
                text += ` (${item.weight}x)`;
            }

            // Phase 1: If text is wider than available slice radius, progressively downscale font size
            while (ctx.measureText(text).width > maxTextWidth && currentFontSize > minFontSize) {
                currentFontSize -= 1 * this.dpr;
                ctx.font = `bold ${currentFontSize}px 'Poppins', sans-serif`;
            }

            // Phase 2: If text STILL exceeds available radial width at minimum font size, truncate and append '...'
            if (ctx.measureText(text).width > maxTextWidth) {
                while (ctx.measureText(text + '...').width > maxTextWidth && text.length > 2) {
                    text = text.slice(0, -1);
                }
                text += '...';
            }

            // Drop shadow on text for high contrast and readability
            ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
            ctx.shadowBlur = 3 * this.dpr;
            ctx.shadowOffsetX = 1 * this.dpr;
            ctx.shadowOffsetY = 1 * this.dpr;

            ctx.fillText(text, radius - (20 * this.dpr), 0);
            ctx.restore();
        });

        ctx.restore();

        // 2. Draw 3D Metallic Outer Bezel & Rim
        this.drawOuterBezel(centerX, centerY, radius);

        // 3. Draw Modern Center Hub
        this.drawCenterHub(centerX, centerY);

        // 4. Draw Top Needle / Flapper with Spring Bounce
        this.drawFlapper(centerX, centerY, radius);
    }

    drawEmptyWheel(centerX, centerY, radius) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(238, 242, 246, 0.8)';
        ctx.fill();
        ctx.lineWidth = 4 * this.dpr;
        ctx.strokeStyle = '#CBD5E1';
        ctx.stroke();

        ctx.fillStyle = '#64748B';
        ctx.font = `bold ${16 * this.dpr}px 'Poppins', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Enter 2+ names to spin', centerX, centerY);
    }

    drawOuterBezel(centerX, centerY, radius) {
        const ctx = this.ctx;

        ctx.save();
        // 1. Outer Dark Rim Track
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius + (6 * this.dpr), 0, 2 * Math.PI);
        ctx.lineWidth = 14 * this.dpr;
        ctx.strokeStyle = '#0B0628';
        ctx.stroke();

        // 2. High-Tech Metallic Bezel
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.lineWidth = 8 * this.dpr;

        const bezelGrad = ctx.createLinearGradient(
            centerX - radius, centerY - radius,
            centerX + radius, centerY + radius
        );
        bezelGrad.addColorStop(0, '#FFFFFF');
        bezelGrad.addColorStop(0.25, '#94A3B8');
        bezelGrad.addColorStop(0.5, '#334155');
        bezelGrad.addColorStop(0.75, '#CBD5E1');
        bezelGrad.addColorStop(1, '#0F172A');
        ctx.strokeStyle = bezelGrad;
        ctx.stroke();

        // 3. Neon Outer Glow Track
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius - (3 * this.dpr), 0, 2 * Math.PI);
        ctx.lineWidth = 2 * this.dpr;
        ctx.shadowColor = '#00F0FF';
        ctx.shadowBlur = 10 * this.dpr;
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.85)';
        ctx.stroke();
        ctx.shadowColor = 'transparent';

        // 4. Perimeter Chrome Stud Pins
        if (this.items.length > 0) {
            const pinRadius = 2.5 * this.dpr;
            this.items.forEach(item => {
                const pinAngle = item.angleStart + this.currentRotation;
                const px = centerX + Math.cos(pinAngle) * (radius - (2 * this.dpr));
                const py = centerY + Math.sin(pinAngle) * (radius - (2 * this.dpr));

                ctx.beginPath();
                ctx.arc(px, py, pinRadius, 0, 2 * Math.PI);
                ctx.fillStyle = '#FFFFFF';
                ctx.fill();
                ctx.lineWidth = 1 * this.dpr;
                ctx.strokeStyle = '#475569';
                ctx.stroke();
            });
        }

        ctx.restore();
    }

    drawCenterHub(centerX, centerY) {
        const ctx = this.ctx;
        const hubRadius = 46 * this.dpr;

        ctx.save();
        // 1. Neon Shadow & Pulse Glow when hovered
        if (this.hubHovered && !this.isSpinning) {
            ctx.shadowColor = '#FF2040';
            ctx.shadowBlur = 24 * this.dpr;
        } else {
            ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
            ctx.shadowBlur = 12 * this.dpr;
            ctx.shadowOffsetY = 4 * this.dpr;
        }

        // 2. Outer Metallic Chrome Ring
        ctx.beginPath();
        ctx.arc(centerX, centerY, hubRadius, 0, 2 * Math.PI);
        const chromeGrad = ctx.createLinearGradient(
            centerX - hubRadius, centerY - hubRadius,
            centerX + hubRadius, centerY + hubRadius
        );
        chromeGrad.addColorStop(0, '#FFFFFF');
        chromeGrad.addColorStop(0.3, '#CBD5E1');
        chromeGrad.addColorStop(0.7, '#475569');
        chromeGrad.addColorStop(1, '#94A3B8');
        ctx.fillStyle = chromeGrad;
        ctx.fill();

        ctx.shadowColor = 'transparent';

        // 3. Neon Accent Ring
        ctx.beginPath();
        ctx.arc(centerX, centerY, hubRadius - (3 * this.dpr), 0, 2 * Math.PI);
        ctx.lineWidth = 2 * this.dpr;
        ctx.strokeStyle = this.hubHovered ? '#FF2040' : '#818CF8';
        ctx.stroke();

        // 4. Inner Hub Radial Core
        ctx.beginPath();
        ctx.arc(centerX, centerY, hubRadius - (5 * this.dpr), 0, 2 * Math.PI);
        const coreGrad = ctx.createRadialGradient(
            centerX - (8 * this.dpr), centerY - (8 * this.dpr), 4 * this.dpr,
            centerX, centerY, hubRadius - (5 * this.dpr)
        );
        if (this.hubHovered && !this.isSpinning) {
            coreGrad.addColorStop(0, '#FF4D6D');
            coreGrad.addColorStop(0.6, '#FF2040');
            coreGrad.addColorStop(1, '#A0001E');
        } else {
            coreGrad.addColorStop(0, '#6366F1');
            coreGrad.addColorStop(0.6, '#4F46E5');
            coreGrad.addColorStop(1, '#1E1B4B');
        }
        ctx.fillStyle = coreGrad;
        ctx.fill();

        // 5. Center Directional Pointer Needle Pip at 12 o'clock
        ctx.beginPath();
        ctx.moveTo(centerX - (6 * this.dpr), centerY - hubRadius + (6 * this.dpr));
        ctx.lineTo(centerX + (6 * this.dpr), centerY - hubRadius + (6 * this.dpr));
        ctx.lineTo(centerX, centerY - hubRadius - (3 * this.dpr));
        ctx.closePath();
        ctx.fillStyle = this.hubHovered ? '#FFFFFF' : '#FFDF73';
        ctx.fill();

        // 6. Center Bold SPIN Text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${14 * this.dpr}px 'Poppins', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 5 * this.dpr;
        ctx.fillText(this.isSpinning ? 'SPIN' : 'SPIN!', centerX, centerY + (1 * this.dpr));

        ctx.restore();
    }

    drawFlapper(centerX, centerY, radius) {
        const ctx = this.ctx;
        const pointerY = centerY - radius - (2 * this.dpr);

        ctx.save();
        ctx.translate(centerX, pointerY);
        ctx.rotate(this.flapperDeflection);

        // Neon Glow Drop Shadow
        ctx.shadowColor = '#FF2040';
        ctx.shadowBlur = 14 * this.dpr;

        // Sleek High-Precision Arrowhead
        ctx.beginPath();
        ctx.moveTo(-(15 * this.dpr), -(18 * this.dpr));
        ctx.lineTo(15 * this.dpr, -(18 * this.dpr));
        ctx.lineTo(0, 26 * this.dpr);
        ctx.closePath();

        const needleGrad = ctx.createLinearGradient(0, -18 * this.dpr, 0, 26 * this.dpr);
        needleGrad.addColorStop(0, '#FF4D6D');
        needleGrad.addColorStop(0.7, '#FF2040');
        needleGrad.addColorStop(1, '#C80020');
        ctx.fillStyle = needleGrad;
        ctx.fill();

        // Outer Metallic Rim
        ctx.lineWidth = 1.5 * this.dpr;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        ctx.shadowColor = 'transparent';

        // Glowing Jewel / Pin Cap
        ctx.beginPath();
        ctx.arc(0, -9 * this.dpr, 4.5 * this.dpr, 0, 2 * Math.PI);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, -9 * this.dpr, 2.5 * this.dpr, 0, 2 * Math.PI);
        ctx.fillStyle = '#00F0FF';
        ctx.fill();

        ctx.restore();
    }

    spin(customDuration) {
        if (this.isSpinning || this.items.length < 2) return;

        this.isSpinning = true;
        if (this.els.spinButton) {
            this.els.spinButton.disabled = true;
            this.els.spinButton.classList.add('spinning');
            this.els.spinButton.classList.add('opacity-75', 'scale-95');
        }

        // Calculate Random Spin Target (between 5 and 10 full rotations + random angle driven by CSPRNG)
        const totalRotations = (5 + getCryptoRandom() * 5) * 2 * Math.PI;
        const randomTarget = getCryptoRandom() * 2 * Math.PI;
        const totalSpinAngle = totalRotations + randomTarget;
        
        const startRotation = this.currentRotation;
        const targetRotation = startRotation + totalSpinAngle;
        
        const baseDuration = (customDuration || this.spinDuration || 5) * 1000;
        const duration = this.slowSpin ? baseDuration * 1.8 : baseDuration;
        const easePower = this.slowSpin ? 2.8 : 4;
        const startTime = performance.now();
        this.lastTickAngle = startRotation;

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-Out Deceleration Curve
            const easeOut = 1 - Math.pow(1 - progress, easePower);
            this.currentRotation = startRotation + (targetRotation - startRotation) * easeOut;

            // Check segment tick collision for audio & flapper bounce
            const angleDelta = this.currentRotation - this.lastTickAngle;
            const currentSliceAngle = (2 * Math.PI) / this.items.length;

            if (angleDelta >= currentSliceAngle * 0.75) {
                this.playTickSound();
                this.lastTickAngle = this.currentRotation;
                // Flapper bounce deflection
                this.flapperDeflection = (Math.random() > 0.5 ? 1 : -1) * (0.2 * (1 - progress));
            } else {
                // Spring back
                this.flapperDeflection *= 0.85;
            }

            this.drawWheel();

            if (progress < 1) {
                const req = (typeof window !== 'undefined' && window.requestAnimationFrame) ? window.requestAnimationFrame : (typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame : (cb => setTimeout(cb, 16)));
                req(animate);
            } else {
                this.flapperDeflection = 0;
                this.drawWheel();
                this.finishSpin();
            }
        };

        const req = (typeof window !== 'undefined' && window.requestAnimationFrame) ? window.requestAnimationFrame : (typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame : (cb => setTimeout(cb, 16)));
        req(animate);
    }

    finishSpin() {
        this.isSpinning = false;
        if (this.els.spinButton) {
            this.els.spinButton.disabled = false;
            this.els.spinButton.classList.remove('spinning');
            this.els.spinButton.classList.remove('opacity-75', 'scale-95');
        }

        // Pointer is at the top (angle = 3π/2 or 270 degrees)
        // Normalize rotation to [0, 2π)
        const normalizedRotation = (this.currentRotation % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        // Relative angle under the top pointer
        const pointerAngle = (3 * Math.PI / 2 - normalizedRotation + 4 * Math.PI) % (2 * Math.PI);

        // Find which slice covers pointerAngle
        let winnerItem = this.items[0];
        for (let i = 0; i < this.items.length; i++) {
            if (pointerAngle >= this.items[i].angleStart && pointerAngle < this.items[i].angleEnd) {
                winnerItem = this.items[i];
                break;
            }
        }

        // Primary winner under pointer
        const pickedWinners = [winnerItem.label];
        const neededCount = Math.min(this.winnersCount, this.items.length);

        if (neededCount > 1) {
            const remaining = this.items.filter(item => item.label !== winnerItem.label);
            while (pickedWinners.length < neededCount && remaining.length > 0) {
                const totalRemWeight = remaining.reduce((sum, it) => sum + it.weight, 0);
                let rand = getCryptoRandom() * totalRemWeight;
                for (let i = 0; i < remaining.length; i++) {
                    rand -= remaining[i].weight;
                    if (rand <= 0 || i === remaining.length - 1) {
                        pickedWinners.push(remaining[i].label);
                        remaining.splice(i, 1);
                        break;
                    }
                }
            }
        }

        this.currentSpinWinners = pickedWinners;
        this.lastWinner = pickedWinners[0];

        // Accumulation Mode Score Tracking
        if (this.accumulationMode) {
            this.scores = this.scores || {};
            pickedWinners.forEach(w => {
                this.scores[w] = (this.scores[w] || 0) + 1;
            });
            try {
                safeStorage.setItem('wheel_scores', JSON.stringify(this.scores));
            } catch(e) {}
            this.renderLeaderboard();
        }

        // Push to history with live timestamp
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        pickedWinners.forEach(w => {
            this.winnerHistory.unshift(w);
            this.winnerHistoryWithMeta.unshift({ name: w, time: timeStr });
        });

        // Trigger Audio Fanfare & Confetti
        if (!this.suppressFanfare) {
            this.playFanfare();
        }
        if (!this.suppressConfetti) {
            this.triggerConfetti();
        }

        // Speak winner via Web Speech API (only if modal is not suppressed and voice announcer is enabled)
        if (!this.suppressWinnerModal && this.voiceAnnouncerEnabled) {
            this.speakWinner(this.lastWinner);
        }

        // Show Winner Modal
        if (this.els.winnerName) {
            if (pickedWinners.length > 1) {
                this.els.winnerName.innerHTML = `
                    <div class="space-y-2 my-2">
                        ${pickedWinners.map((w, idx) => `
                            <div class="flex items-center justify-center gap-3 bg-indigo-50 dark:bg-gray-700/60 p-2.5 rounded-xl border border-indigo-100 dark:border-gray-600">
                                <span class="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center shadow">#${idx+1}</span>
                                <span class="text-xl sm:text-2xl font-black text-indigo-700 dark:text-indigo-300 break-words">${escapeHtml(w)}</span>
                            </div>
                        `).join('')}
                    </div>
                `;
            } else {
                if (this.accumulationMode && this.scores && this.scores[this.lastWinner]) {
                    const winCount = this.scores[this.lastWinner];
                    this.els.winnerName.innerHTML = `
                        <div class="text-2xl sm:text-3xl font-black text-slate-900">${escapeHtml(this.lastWinner)}</div>
                        <div class="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold shadow-2xs">
                            <span>🏆</span> <span>Leaderboard: ${winCount} ${winCount === 1 ? 'win' : 'wins'}</span>
                        </div>
                    `;
                } else {
                    this.els.winnerName.textContent = this.lastWinner;
                }
            }
        }

        // Contextual category badge & description
        const catEl = document.getElementById('winner-category');
        const descEl = document.getElementById('winner-description');
        const toolMeta = (typeof window.getCurrentToolMeta === 'function') ? window.getCurrentToolMeta() : null;
        if (catEl) {
            if (this.mysteryMode) {
                catEl.textContent = '✨ MYSTERY REVEALED! ✨';
            } else if (this.customWinMessageActive && this.popupWinMessage && this.popupWinMessage.trim().length > 0) {
                catEl.textContent = `★ ${this.popupWinMessage.trim().toUpperCase()} ★`;
            } else if (toolMeta && toolMeta.category) {
                catEl.textContent = `★ ${toolMeta.category.toUpperCase()} ★`;
            } else if (this.popupWinMessage && this.popupWinMessage.trim().length > 0) {
                catEl.textContent = `★ ${this.popupWinMessage.trim().toUpperCase()} ★`;
            } else {
                catEl.textContent = '★ OFFICIAL WINNER ★';
            }
        }
        if (descEl) {
            if (pickedWinners.length > 1) {
                descEl.textContent = `Selected ${pickedWinners.length} verified winners using cryptographically secure PRNG.`;
            } else if (toolMeta && typeof toolMeta.modalDesc === 'function') {
                descEl.textContent = toolMeta.modalDesc(this.lastWinner);
            } else {
                descEl.textContent = `Selected fairly with Wheel of Names USA using certified client-side PRNG.`;
            }
        }

        const resultsTabCount = document.getElementById('results-tab-count');
        const resultsTabBadge = document.getElementById('results-tab-badge');
        if (resultsTabCount) resultsTabCount.textContent = this.winnerHistory.length;
        if (resultsTabBadge) resultsTabBadge.textContent = this.winnerHistory.length;

        // Re-render results history if tab is open
        if (typeof window.renderResultsHistory === 'function') {
            window.renderResultsHistory();
        }

        if (typeof this.onSpinComplete === 'function') {
            this.onSpinComplete(this.lastWinner, this.currentSpinWinners);
        }

        if (!this.suppressWinnerModal && this.els.winnerModal) {
            this.els.winnerModal.classList.remove('hidden');
        }

        // Dispatch spin completion event for non-intrusive experience prompt and analytics
        try {
            if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
                window.dispatchEvent(new CustomEvent('wheel:spin-end', {
                    detail: {
                        winner: this.lastWinner,
                        winners: this.currentSpinWinners
                    }
                }));
            }
        } catch (e) {}
    }

    triggerConfetti() {
        if (!this.confettiEnabled) return;
        if (window.confetti) {
            const count = 200;
            const defaults = { origin: { y: 0.65 } };

            const fire = (particleRatio, opts) => {
                window.confetti({
                    ...defaults,
                    ...opts,
                    particleCount: Math.floor(count * particleRatio)
                });
            };

            fire(0.25, { spread: 26, startVelocity: 55 });
            fire(0.2, { spread: 60 });
            fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
            fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
            fire(0.1, { spread: 120, startVelocity: 45 });
        }
    }

    setSpinDuration(sec) {
        this.spinDuration = Math.max(1, Math.min(30, parseFloat(sec) || 5));
        safeStorage.setItem('wheel_spin_time', this.spinDuration);
    }

    setSlowSpin(enabled) {
        this.slowSpin = Boolean(enabled);
    }

    setSoundTheme(theme) {
        this.soundProfile = theme;
        safeStorage.setItem('wheel_sound_theme', theme);
    }

    setSoundMuted(muted) {
        this.isMuted = Boolean(muted);
        safeStorage.setItem('wheel_sound_muted', this.isMuted ? 'true' : 'false');
    }

    setVoiceAnnouncer(enabled, voice) {
        this.voiceAnnouncerEnabled = Boolean(enabled);
        safeStorage.setItem('wheel_voice_enabled', this.voiceAnnouncerEnabled ? 'true' : 'false');
        if (voice !== undefined) {
            this.voiceActor = voice;
            safeStorage.setItem('wheel_voice_actor', voice);
        }
    }

    setVoiceVolume(val) {
        const num = parseFloat(val);
        this.voiceVolume = isNaN(num) ? 1.0 : Math.max(0, Math.min(1, num));
        safeStorage.setItem('wheel_voice_volume', Math.round(this.voiceVolume * 100));
    }

    setRemoveDuplicates(enabled) {
        this.removeDuplicates = Boolean(enabled);
        this.updateNames();
    }

    setApplauseEnabled(enabled) {
        this.applauseEnabled = Boolean(enabled);
    }

    setConfettiEnabled(enabled) {
        this.confettiEnabled = Boolean(enabled);
    }

    setSoundVolume(val) {
        this.soundVolume = Math.max(0, Math.min(1, parseFloat(val) || 0.5));
        if (this.synth) {
            this.synth.volume.value = this.soundVolume <= 0 ? -100 : (this.soundVolume * 30 - 30);
        }
        if (this.fanfareSynth) {
            this.fanfareSynth.volume.value = this.soundVolume <= 0 ? -100 : (this.soundVolume * 30 - 26);
        }
    }

    setPopupWinMessage(msg) {
        this.popupWinMessage = (msg || '').trim();
        this.customWinMessageActive = Boolean(msg && msg.trim().length > 0);
    }

    setCustomColors(colors) {
        this.customColors = Array.isArray(colors) ? colors : [];
        this.updateNames();
    }

    addCustomColor(color) {
        if (!this.customColors || this.customColors.length === 0) {
            const paletteInfo = typeof getSliceColors === 'function' 
                ? getSliceColors(this.currentPalette, 8)
                : { slices: ['#2A9DDF', '#E74C3C', '#F1C40F', '#2ECC71', '#9B59B6', '#E67E22'] };
            this.customColors = [...paletteInfo.slices];
        }
        this.customColors.push(color);
        this.updateNames();
    }

    removeCustomColor() {
        if (this.customColors && this.customColors.length > 2) {
            this.customColors.pop();
            this.updateNames();
        }
    }

    setBackgroundImage(imgElementOrSrc) {
        if (!imgElementOrSrc) {
            this.backgroundImage = null;
            this.useImageBackground = false;
            this.drawWheel();
            return;
        }
        if (typeof imgElementOrSrc === 'string') {
            const img = new Image();
            img.onload = () => {
                this.backgroundImage = img;
                this.useImageBackground = true;
                this.drawWheel();
            };
            img.src = imgElementOrSrc;
        } else {
            this.backgroundImage = imgElementOrSrc;
            this.useImageBackground = true;
            this.drawWheel();
        }
    }

    setUseImageBackground(enabled) {
        this.useImageBackground = Boolean(enabled);
        this.drawWheel();
    }

    setMysteryMode(enabled) {
        this.mysteryMode = Boolean(enabled);
        try {
            safeStorage.setItem('wheel_mystery_mode', this.mysteryMode ? 'true' : 'false');
        } catch(e) {}
        this.drawWheel();
    }

    setAccumulationMode(enabled) {
        this.accumulationMode = Boolean(enabled);
        try {
            safeStorage.setItem('wheel_accumulation_mode', this.accumulationMode ? 'true' : 'false');
        } catch(e) {}
        this.renderLeaderboard();
    }

    resetScores() {
        this.scores = {};
        try {
            safeStorage.removeItem('wheel_scores');
        } catch(e) {}
        this.renderLeaderboard();
    }

    renderLeaderboard() {
        const container = document.getElementById('accumulation-leaderboard');
        if (!container) return;
        if (!this.accumulationMode) {
            container.classList.add('hidden');
            return;
        }
        container.classList.remove('hidden');
        const listEl = document.getElementById('accumulation-leaderboard-list');
        if (!listEl) return;
        
        const entries = Object.entries(this.scores || {}).sort((a, b) => b[1] - a[1]);
        if (entries.length === 0) {
            listEl.innerHTML = '<div class="py-2 text-center text-xs text-slate-400">No scores yet. Spin the wheel to tally wins!</div>';
            return;
        }

        listEl.innerHTML = entries.map(([name, count], idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
            return `
                <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                    <div class="flex items-center gap-2 overflow-hidden">
                        <span class="w-6 text-center font-black ${idx < 3 ? 'text-sm' : 'text-slate-500 font-bold'}">${medal}</span>
                        <span class="font-bold text-slate-800 truncate">${escapeHtml(name)}</span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-black text-[11px] shadow-2xs">${count} ${count === 1 ? 'win' : 'wins'}</span>
                </div>
            `;
        }).join('');
    }
}
if (typeof window !== 'undefined') window.WheelEngine = WheelEngine;
if (typeof module !== 'undefined' && module.exports) module.exports = WheelEngine;
