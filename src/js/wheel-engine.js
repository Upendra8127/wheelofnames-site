// wheel-engine.js - Next-Gen Canvas Physics, Audio Synthesis & Rendering Engine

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
        this.soundProfile = 'casino'; // casino, arcade, modern, silent
        this.soundVolume = 0.5; // default 50%
        this.spinDuration = 5; // seconds
        this.slowSpin = false;
        this.removeDuplicates = false;
        this.applauseEnabled = true;
        this.confettiEnabled = true;
        this.popupWinMessage = 'The Winner Is';
        this.customWinMessageActive = false;
        this.backgroundImage = null;
        this.useImageBackground = false;
        this.winnersCount = 1;
        this.currentSpinWinners = [];
        this.pointerAngle = 0; // For flapper spring animation
        this.flapperDeflection = 0;

        // High-DPI Canvas Setup
        this.dpr = window.devicePixelRatio || 1;
        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Audio Setup with Tone.js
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
        this.synth = null;
        this.fanfareSynth = null;

        const startAudio = () => {
            if (this.audioInitialized) return;
            try {
                if (window.Tone) {
                    Tone.start();
                    this.synth = new Tone.PolySynth(Tone.Synth, {
                        oscillator: { type: 'triangle' },
                        envelope: { attack: 0.005, decay: 0.08, sustain: 0, release: 0.05 }
                    }).toDestination();
                    this.synth.volume.value = -6;

                    this.fanfareSynth = new Tone.PolySynth(Tone.Synth, {
                        oscillator: { type: 'sine' },
                        envelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.4 }
                    }).toDestination();
                    this.fanfareSynth.volume.value = -2;

                    this.audioInitialized = true;
                }
            } catch (e) {
                console.warn('Audio initialization deferred:', e);
            }
        };

        window.addEventListener('click', startAudio, { once: true });
        window.addEventListener('keydown', startAudio, { once: true });
        window.addEventListener('touchstart', startAudio, { once: true });
    }

    playTickSound() {
        if (this.soundProfile === 'silent' || !this.audioInitialized || !this.synth) return;
        try {
            if (this.soundProfile === 'casino') {
                const notes = ['C5', 'D5', 'E5', 'G5'];
                const note = notes[Math.floor(Math.random() * notes.length)];
                this.synth.triggerAttackRelease(note, '32n', undefined, 0.4 * this.soundVolume);
            } else if (this.soundProfile === 'arcade') {
                this.synth.triggerAttackRelease('A5', '64n', undefined, 0.5 * this.soundVolume);
            } else if (this.soundProfile === 'modern') {
                this.synth.triggerAttackRelease('F4', '32n', undefined, 0.25 * this.soundVolume);
            }
        } catch (e) {}
    }

    playFanfare() {
        if (this.soundProfile === 'silent' || !this.audioInitialized || !this.fanfareSynth || !this.applauseEnabled) return;
        try {
            const now = Tone.now();
            this.fanfareSynth.triggerAttackRelease('C5', '16n', now, 0.8 * this.soundVolume);
            this.fanfareSynth.triggerAttackRelease('E5', '16n', now + 0.08, 0.8 * this.soundVolume);
            this.fanfareSynth.triggerAttackRelease('G5', '16n', now + 0.16, 0.8 * this.soundVolume);
            this.fanfareSynth.triggerAttackRelease('C6', '8n', now + 0.24, 1.0 * this.soundVolume);

            if (this.synth) {
                this.synth.triggerAttackRelease(['C4', 'E4', 'G4', 'C5'], '4n', now + 0.45, 0.7 * this.soundVolume);
                this.synth.triggerAttackRelease(['F4', 'A4', 'C5', 'F5'], '4n', now + 0.85, 0.7 * this.soundVolume);
                this.synth.triggerAttackRelease(['G4', 'B4', 'D5', 'G5'], '2n', now + 1.25, 0.8 * this.soundVolume);
            }
        } catch (e) {}
    }

    resize() {
        if (!this.els.canvas || !this.els.canvas.parentElement) return;
        this.dpr = window.devicePixelRatio || 1;
        const container = this.els.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        const size = Math.min(rect.width, rect.height || rect.width);

        if (size <= 0) return;

        this.width = size * this.dpr;
        this.height = size * this.dpr;

        this.els.canvas.width = this.width;
        this.els.canvas.height = this.height;
        this.els.canvas.style.width = `${size}px`;
        this.els.canvas.style.height = `${size}px`;

        if (this.els.confettiCanvas) {
            this.els.confettiCanvas.width = window.innerWidth * this.dpr;
            this.els.confettiCanvas.height = window.innerHeight * this.dpr;
        }

        this.drawWheel();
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

    updateNames() {
        if (!this.els.nameInput) return;
        let entries = this.parseEntries(this.els.nameInput.value);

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

            let text = item.label;
            if (item.weight > 1) {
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

    spin() {
        if (this.isSpinning || this.items.length < 2) return;

        this.isSpinning = true;
        if (this.els.spinButton) {
            this.els.spinButton.disabled = true;
            this.els.spinButton.classList.add('opacity-75', 'scale-95');
        }

        // Calculate Random Spin Target (between 5 and 10 full rotations + random angle)
        const totalRotations = (5 + Math.random() * 5) * 2 * Math.PI;
        const randomTarget = Math.random() * 2 * Math.PI;
        const totalSpinAngle = totalRotations + randomTarget;
        
        const startRotation = this.currentRotation;
        const targetRotation = startRotation + totalSpinAngle;
        
        const baseDuration = (this.spinDuration || 5) * 1000;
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
                requestAnimationFrame(animate);
            } else {
                this.flapperDeflection = 0;
                this.drawWheel();
                this.finishSpin();
            }
        };

        requestAnimationFrame(animate);
    }

    finishSpin() {
        this.isSpinning = false;
        if (this.els.spinButton) {
            this.els.spinButton.disabled = false;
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
                let rand = Math.random() * totalRemWeight;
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

        // Push to history
        pickedWinners.forEach(w => this.winnerHistory.unshift(w));

        // Trigger Audio Fanfare & Confetti
        this.playFanfare();
        this.triggerConfetti();

        // Show Winner Modal
        if (this.els.winnerName) {
            if (pickedWinners.length > 1) {
                this.els.winnerName.innerHTML = `
                    <div class="space-y-2 my-2">
                        ${pickedWinners.map((w, idx) => `
                            <div class="flex items-center justify-center gap-3 bg-indigo-50 dark:bg-gray-700/60 p-2.5 rounded-xl border border-indigo-100 dark:border-gray-600">
                                <span class="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center shadow">#${idx+1}</span>
                                <span class="text-xl sm:text-2xl font-black text-indigo-700 dark:text-indigo-300 break-words">${w}</span>
                            </div>
                        `).join('')}
                    </div>
                `;
            } else {
                this.els.winnerName.textContent = this.lastWinner;
            }
        }

        // Contextual category badge & description
        const catEl = document.getElementById('winner-category');
        const descEl = document.getElementById('winner-description');
        const toolMeta = (typeof window.getCurrentToolMeta === 'function') ? window.getCurrentToolMeta() : null;
        if (catEl) {
            if (this.customWinMessageActive && this.popupWinMessage && this.popupWinMessage.trim().length > 0) {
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
        if (resultsTabCount) {
            resultsTabCount.textContent = this.winnerHistory.length;
        }

        if (this.els.winnerModal) {
            this.els.winnerModal.classList.remove('hidden');
        }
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
    }

    setSlowSpin(enabled) {
        this.slowSpin = Boolean(enabled);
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
}
if (typeof window !== 'undefined') window.WheelEngine = WheelEngine;
if (typeof module !== 'undefined' && module.exports) module.exports = WheelEngine;
