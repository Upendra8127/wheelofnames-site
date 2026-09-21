# System Architecture Specification

This document details the architectural design, 2D Canvas rendering loop, procedural audio synthesis, and tournament state machine of **Wheel of Names** (`wheelofnames-site`).

---

## 🏛️ 5-Layer Architectural Model

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       LAYER 1: PRESENTATION & UI                            │
│  - Responsive HTML5 Canvas (HiDPI / Retina)  - Dark/Light Luxury Themes     │
│  - Tournament Bracket Visualization          - Particle Confetti Explosions │
├─────────────────────────────────────────────────────────────────────────────┤
│                    LAYER 2: ROTATIONAL PHYSICS & MATH                       │
│  - Quartic Ease-Out Inertia Curve            - Dynamic Flapper Spring Bounce│
│  - Top Pointer (3π/2 rad) Mapping            - Continuous Angular Momentum  │
├─────────────────────────────────────────────────────────────────────────────┤
│                    LAYER 3: PROCEDURAL AUDIO SYNTHESIS                      │
│  - Tone.js Oscillator Envelopes              - Velocity-Synced Slice Ticking│
│  - Harmonic Celebratory Fanfares             - Zero Network Audio Assets    │
├─────────────────────────────────────────────────────────────────────────────┤
│                    LAYER 4: TOURNAMENT & STATE PERSISTENCE                  │
│  - Single-Elimination Matchup Engine         - Reactive LocalStorage Bridge │
│  - Multi-Winner Weighted Distribution        - 40+ Tool Presets (lists.js)  │
├─────────────────────────────────────────────────────────────────────────────┤
│                    LAYER 5: PWA & EMBED INFRASTRUCTURE                      │
│  - Cache-First Service Worker Strategy       - Universal Iframe Embed       │
│  - Web App Manifest Standalone App           - Zero Server-Side Logging     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🎨 1. HTML5 2D Canvas Rendering Pipeline

### HiDPI Retina Resolution Scaling
To ensure razor-sharp graphics on 4K desktop displays and high-density mobile screens:
$$\text{canvas.width} = \text{clientWidth} \times \text{window.devicePixelRatio}$$
$$\text{canvas.height} = \text{clientHeight} \times \text{window.devicePixelRatio}$$
$$\text{ctx.scale}(\text{dpr}, \text{dpr})$$

### Zero-Allocation 60 FPS Loop
All calculations in `animate()` reuse pre-allocated variables to eliminate garbage collection pauses:
$$f(t) = 1 - (1 - t)^{\text{easePower}}$$

---

## 🔊 2. Tone.js Procedural Audio Synthesis

Sounds are procedurally synthesized in real time via Web Audio oscillators:
- **Slice Ticking**: Frequency-modulated short clicks synchronized with rotational speed ($>0.75 \times \text{arcAngle}$).
- **Winner Fanfare**: Harmonized multi-oscillator chords with ADSR gain decay.

---

## 🏆 3. Tournament Bracket Elimination Engine

The tournament subsystem manages bracket trees:
- Contenders are paired into binary matchups $M_k = (p_1, p_2)$.
- Winning names advance to the subsequent round while losers are eliminated.
- Auto-handles odd contenders with bye advances.
