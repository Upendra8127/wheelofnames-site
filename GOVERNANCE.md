# Project Governance

This document outlines the governance model for the **Wheel of Names** (`wheelofnames-site`) open-source project. It adheres to the **Linux Foundation** and **Cloud Native Computing Foundation (CNCF)** stewardship frameworks.

---

## 🎯 Foundational Principles

1. **Provably Fair & Unbiased**: Guarantee mathematical and cryptographic randomness for all users.
2. **High-Performance Architecture**: Maintain 60 FPS hardware-accelerated Canvas rendering and sub-millisecond audio response.
3. **Open & Transparent**: Community-driven development, open roadmaps, and public GitHub Discussions.
4. **Zero Client Telemetry**: Respect user privacy; persist state locally with zero server exfiltration.
5. **Universal Accessibility**: Support educators, learners, and gamers with WCAG 2.1 AA compliance.

---

## 👥 Roles & Responsibilities

- **Project Lead**: Upendra Yadav ([@Upendra8127](https://github.com/Upendra8127))
  - Sets product architecture, release schedules, and project charter.
- **Maintainers**: Review pull requests, oversee automated CI/CD pipelines, and patch security issues.
- **Core Reviewers**: Evaluate physics calculations, Tone.js synthesis envelopes, and tournament algorithms.
- **Contributors**: The global community contributing bug fixes, documentation, and specialized tools.

---

## 🗳️ Decision-Making Process

### Lazy Consensus
For bug fixes, documentation clarifications, performance optimizations, and routine maintenance:
- If a Pull Request receives no objections within **48 hours**, lazy consensus is assumed and the change may be merged.

### Request for Comments (RFC)
For major features (e.g. tournament bracket engine rewrites, audio synthesizer alterations, or new export formats):
- An RFC discussion is opened for a minimum review period of **7 days** before reaching consensus.
