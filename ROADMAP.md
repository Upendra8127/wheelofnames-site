# Project Roadmap

This document outlines the product vision and planned technical evolution for **Wheel of Names** (`wheelofnames-site`).

---

## 🗺️ High-Level Vision

To provide the fastest, most engaging, and feature-rich decision-making and tournament bracket engine on the web.

---

## 🏆 Completed Milestones

### v2.0 - v2.2 (Core Physics, Tournament & PWA)
- [x] Hardware-accelerated HTML5 Canvas 2D rotational physics engine at 60 FPS.
- [x] Procedural Tone.js audio synthesizer with speed-synced ticking and celebratory fanfares.
- [x] Single-elimination Tournament Bracket engine with visual matchups and automated advancement.
- [x] 40+ specialized everyday tools (Chore wheel, Art challenge, Classroom picker, Coding topics).
- [x] Embeddable widget mode (`embed.html`) for iframe integration into LMS, Notion, and blogs.
- [x] Dark/Light luxury themes and custom color palettes.

---

## 🚀 Current Milestone: v3.1.0 (Core Web Vitals, CSPRNG Hardening & Authority Hub)
- [x] **End-to-End CSPRNG Entropy**: Replaced remaining `Math.random()` array shuffles across main wheel, tournament brackets, multi-wheel studio, and embed view with hardware-backed `crypto.getRandomValues()`.
- [x] **GDPR / CCPA Consent Mode v2**: Added interactive cookie preferences banner with Google Consent Mode v2 defaults and updated privacy disclosures.
- [x] **Zero-Regression Bundling & Lazy Nav**: Deferred hashed bundles (`app.bundle.min.js`, `site-shell.bundle.min.js`, `embed.bundle.min.js`) plus on-demand navigation drawer hydration removing ~30 KB/page of repeated markup.
- [x] **35 Deep-Dive Tool Pages & 16 Long-Form Guides**: Comprehensive unique guides, interactive fairness laboratory (`/randomness-audit`), teacher/streamer playbooks, and embed documentation.

### v2.3.0 (Enterprise Open-Source Baseline)
- [x] **CSPRNG Entropy**: Integrated `window.crypto.getRandomValues()` for cryptographically certified fairness.
- [x] **Automated Testing Suite**: 14 unit and statistical tests using Node's native test runner (`node:test` and `node:assert/strict`).
- [x] **Statistical Uniformity Validation**: Pearson Chi-Square Goodness-of-Fit test across 10,000 simulated spins.
- [x] **Enterprise Governance**: CNCF/Linux Foundation `GOVERNANCE.md`, `CODE_OF_CONDUCT.md` v2.1, and DCO 1.1 sign-offs.
- [x] **OpenSSF Security Compliance**: Elevated `SECURITY.md` with SLA timelines and Private Vulnerability Reporting.
- [x] **CI/CD Automation**: Multi-version Node testing, CodeQL Static Security Analysis, OpenSSF Scorecards, and Lighthouse CI.
- [x] **Modern Issue Forms**: Interactive YAML forms replacing legacy markdown templates.

---

## 🔮 Next Horizon: v2.5.0 (Community & Collaboration)
- [ ] Multi-bracket tournament types (Double elimination, Round-Robin).
- [ ] Custom audio sample uploads via Web Audio `AudioBuffer`.
- [ ] Vector SVG wheel export for high-res printing and presentations.
- [ ] Multi-language internationalization (i18n) support.
