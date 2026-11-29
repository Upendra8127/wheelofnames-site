# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- **Unique tool-page content**: 15 templated tool pages (letter, country, color, number, NFL, NBA, MLB, state, image, Instagram, date, flag quiz, picker, team, yes/no) now have hand-written, page-specific articles and FAQs (content/tools/*.json) instead of a shared template. FAQ JSON-LD is generated from the same files.
- **Quality-gated indexing**: `scripts/seo-audit.js` measures words, sentence uniqueness, title/description/canonical/schema health, links and ads.txt; `scripts/apply-indexing.js` sets index/noindex from the gate. Covered by `tests/seo-quality.test.js`.
- **Local tooling**: zero-dependency `scripts/dev-server.js` (clean URLs like production), Windows helper .bat files and README-LOCAL.md.
- **Automation**: `scripts/check-live.js` (ads.txt, robots, sitemap and every sitemap URL on the deployed site), SEO Audit workflow (weekly + on content changes).

### Changed
- Sitemap is generated from indexable pages only, with real git-based lastmod dates (previously it listed 29 noindex pages).
- 29 previously noindex pages that already passed the gate are now indexable; embed.html is noindex.
- Shortened over-long titles and descriptions, removed unverifiable claims ("#1", "100% unbiased") and descriptions that did not match page behaviour (image, color, date and Instagram wheels).
- Added real Spanish and Portuguese content to /es and /pt; extended two short blog posts.

### Performance
- Removed unused Tone.js, the dead Google Translate widget and the Tailwind CDN script; static CSS (assets/css/site.css, ~13 KB gzipped), self-hosted Poppins/JetBrains Mono, WebP images with width/height, deferred confetti.
- Removed duplicated modal markup (duplicate element ids) from 35 pages.

### Trust
- Removed fabricated testimonials and hard-coded star ratings/review counts; corrected false claims (Tone.js, "zero tracking/logs", "#1"); corrected unsupported statistics in blog posts. The audit now blocks these patterns.

### Added (SEO)
- Contextual related-link blocks, two new guides (Secret Santa, White Elephant), IndexNow, docs/seo-playbook.md.

### Fixed
- Tests required jsdom but it was not listed in devDependencies; added it and `npm ci` in CI.
- .htaccess now returns 403 for private project folders (content, scripts, tests, reports, docs, .git).

---

## [3.1.0] - 2026-11-29

### Added
- **GDPR / CCPA Consent Banner & Consent Mode v2 (`src/js/consent.js`)**: Zero-dependency banner, cookie preference persistence, footer Cookie Settings modal reopen button, and `gtag('consent', 'default'/'update')` hooks.
- **Lazy Navigation & Mega-Menu Hydrator (`src/js/nav-menu.js`)**: Dynamic on-demand DOM hydration stripping ~30 KB of duplicated navigation HTML per page while keeping single-toggle behavior unified.
- **5 Authoritative Resource Pages**: `/for-teachers`, `/for-streamers`, `/how-it-works`, `/embed-guide`, and `/changelog`.
- **16 Long-Form Guides & 35 Expanded Tool Articles**: Upgraded all 35 tool guides (1,193–1,475 words) and 16 blog guides (2,037–2,481 words) with tables of contents, WebP/OG visuals, external references, FAQs, and 89%–100% sentence uniqueness.
- **Automated Bundler & Asset Generator (`scripts/build-bundle.js`, `scripts/generate-assets.js`)**: Produces deferred hashed bundles (`app.bundle.min.js`, `site-shell.bundle.min.js`, `embed.bundle.min.js`), PWA PNG icons, WebP hero/author visuals, and bespoke 1200x630 JPG OG cards for all 70 pages.

### Security & Performance
- Replaced remaining `Math.random()` shuffles/picks in `wheel-engine.js`, `tournament.js`, `multi-wheel.js`, `app.js`, and `embed.html` with `crypto.getRandomValues()`.
- Escaped dynamic user strings in winner modals, toast notifications, and tournament brackets via `escapeHtml`.
- Consolidated CSS into `src/css/site.css` (Poppins 400/700/900) + isolated `assets/css/fonts-mono.css`, enabled immutable `.js/.css` cache headers and `FileETag MTime Size` in `.htaccess`, and bumped PWA Service Worker cache to `v3.1.0`.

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
