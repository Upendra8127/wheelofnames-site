# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.3.0] - 2026-09-21

### Added
- **CSPRNG Cryptographic Entropy**: Added `getCryptoRandom()` in `wheel-engine.js` using `window.crypto.getRandomValues()` for provably fair, cryptographically strong randomness.
- **Automated Unit Testing Suite**: Integrated 14 automated tests using Node.js's native test runner (`node:test` and `node:assert`):
  - `tests/wheel-math.test.js`: Sector mapping, top pointer angles, and quartic ease-out deceleration curves.
  - `tests/fairness.test.js`: Pearson Chi-Square Goodness-of-Fit tests across 10,000+ simulated spins.
  - `tests/tournament.test.js`: Single-elimination bracket matchups and winner advancement.
- **Enterprise Governance Suite**:
  - `GOVERNANCE.md`: CNCF/Linux Foundation governance model defining roles and Lazy Consensus.
  - `SUPPORT.md`: Microsoft-standard multi-tier support policy and self-service diagnostics.
  - `ROADMAP.md`: Living product roadmap covering v2.2 through v3.0 horizons.
  - `CITATION.cff`: Citation File Format 1.2.0 metadata for academic and scientific attribution.
  - `.github/CODEOWNERS`: Formal code review ownership mappings.
- **Modern GitHub Automation Ecosystem**:
  - Structured YAML Issue Forms: Bug Reports, Feature Requests, Documentation, Performance Issues.
  - GitHub Discussions templates for Ideas and Q&A.
  - Dependabot automated weekly updates.
  - GitHub Actions CI/CD workflows: Multi-version Node matrix CI (`ci.yml`), CodeQL SAST (`codeql.yml`), OpenSSF Scorecards (`scorecard.yml`), Lighthouse CI (`lighthouse.yml`), Microsoft Stale Bot (`stale.yml`), and Contributor Greeting (`welcome.yml`).
- **Developer Tooling**:
  - `.editorconfig`, `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, and updated `package.json`.
- **Technical Whitepapers**:
  - `docs/ARCHITECTURE.md`: Exhaustive 5-layer system design document.
  - `docs/FAIRNESS_AND_RANDOMNESS.md`: Mathematical proofs and statistical validation whitepaper.
  - `docs/ACCESSIBILITY.md`: WCAG 2.1 AA accessibility conformance report.

### Changed
- Elevated `README.md` with enterprise badge matrix, system architecture diagrams, mathematical proofs, and benchmarks.
- Upgraded `CONTRIBUTING.md` with Developer Certificate of Origin (DCO 1.1) and Conventional Commits 1.0.0.
- Elevated `CODE_OF_CONDUCT.md` to Contributor Covenant v2.1.
- Enhanced `SECURITY.md` with OpenSSF Coordinated Vulnerability Disclosure SLA.

---

## [2.2.1] - 2026-04-12
- Optimized Tone.js synthesis envelopes and speed-synced slice ticking.
- Improved dark mode theme persistence and mobile drawer responsiveness.

---

## [2.0.0] - 2026-01-20
- Major release introducing Tournament Bracket mode and 40+ specialized tools.
