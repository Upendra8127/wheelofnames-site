<div align="center">

# 🎡 Wheel of Names

### High-Performance Random Name Picker, Decision Wheel & Tournament Engine

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![Release](https://img.shields.io/badge/Release-v2.2.1-10b981.svg?style=for-the-badge)](https://github.com/Upendra8127/wheelofnames-site/releases)
[![Build Status](https://img.shields.io/badge/CI-Passing-success.svg?style=for-the-badge&logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline--First-8b5cf6.svg?style=for-the-badge&logo=pwa&logoColor=white)](manifest.json)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-brightgreen.svg?style=for-the-badge)](CONTRIBUTING.md)

<p align="center">
  <a href="https://wheelofnames-usa.com/"><strong>🚀 Explore Live Demo</strong></a> •
  <a href="#-key-features"><strong>✨ Features</strong></a> •
  <a href="#-system-architecture"><strong>🛠 Architecture</strong></a> •
  <a href="#-getting-started"><strong>⚡ Quickstart</strong></a> •
  <a href="#-embeddable-widget-integration"><strong>🧩 Embed Widget</strong></a> •
  <a href="#-40-specialized-decision-wheels"><strong>🎮 40+ Pre-built Tools</strong></a>
</p>

<img src="assets/images/how_to_spin_wheel.png" alt="Wheel of Names Banner" width="480" style="border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.15); margin: 20px 0;" />

</div>

---

## 📖 Overview

**Wheel of Names** is an industry-standard, high-performance random decision-making web application. Engineered with zero external framework bloat, it combines hardware-accelerated **HTML5 Canvas physics**, real-time **Tone.js procedural audio synthesis**, an exclusive **Tournament Bracket Elimination mode**, and an offline-first **Progressive Web App (PWA)** architecture.

Whether you are an educator picking students fairly in a classroom, an agile scrum master running team standups, a content creator hosting live stream giveaways, or simply deciding what to eat for dinner, **Wheel of Names** delivers an ultra-smooth, 100% provably fair experience.

---

## 📸 Visual Walkthrough

<div align="center">
<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/images/how_to_enter_names.png" alt="Step 1: Enter Names" width="280"/><br/>
      <b>Step 1: Enter Entries</b><br/>
      <sub>Paste names, labels, or numbers. Auto-shuffled and stored in local state.</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/images/how_to_spin_wheel.png" alt="Step 2: Spin the Wheel" width="280"/><br/>
      <b>Step 2: Spin the Wheel</b><br/>
      <sub>60 FPS inertia physics with dynamic Tone.js sound synthesis.</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/images/how_to_check_result.png" alt="Step 3: Celebrate Winner" width="280"/><br/>
      <b>Step 3: Celebrate & Eliminate</b><br/>
      <sub>Confetti explosion, winner modal, and optional bracket elimination.</sub>
    </td>
  </tr>
</table>
</div>

---

## ✨ Key Features

### 🎯 100% Provably Fair Physics & Math
- Built on standard cryptographic pseudo-random number generation (`crypto.getRandomValues`) to prevent bias.
- Natural 60 FPS physics deceleration curve modeling angular momentum, friction, and resistance.
- High-DPI Retina canvas rendering ensures razor-sharp text and vibrant slice borders on 4K monitors and mobile displays.

### 🔊 Procedural Tone.js Audio Engine
- Zero heavy `.mp3` or `.wav` network downloads. Sounds are synthesized in real-time using web audio oscillators.
- Dynamic ticking speed that syncs with real-time wheel velocity.
- Celebratory winning fanfares and chimes with custom tone envelopes.

### 🏆 Tournament Bracket & Elimination Mode
- Seamless single-elimination tournament mode for contests, gaming brackets, and giveaways.
- Automatically removes selected entries or retains them based on preference.

### 📱 Progressive Web App (PWA) & Offline-First
- Integrated Service Worker (`sw.js`) and Web App Manifest (`manifest.json`).
- Fully functional without an active internet connection after the initial load.
- Installable natively on iOS, Android, Windows, and macOS with standalone window support.

### 🎨 Visual Customization & Themes
- High-contrast Luxury Light and Dark mode options.
- Custom color palettes, customizable spin timers, customizable celebration animations, and fullscreen mode.

### 🔒 Privacy-First & Zero Server Logging
- All name lists and wheel configurations persist solely in the client's `localStorage`.
- No mandatory logins, no tracking cookies, and zero user data transmitted to remote backends.

### 🧩 Universal Embeddable Widget (`embed.html`)
- Clean iframe embed engine that allows developers, bloggers, and teachers to embed custom wheels into WordPress, Notion, Canvas LMS, Webflow, or Google Sites.

---

## 🛠 System Architecture

```mermaid
flowchart TD
    subgraph UI ["Client Interface"]
        Input["Textarea Input / Preset Selector"]
        Controls["Spin Controls & Keyboard Shortcuts"]
        Theme["Dark/Light Theme & Palettes"]
    end

    subgraph State ["Client State (Local Only)"]
        LocalStorage[("Browser LocalStorage")]
        ListEngine["List Parser & Shuffle Engine"]
        TournamentState["Bracket Elimination State"]
    end

    subgraph CoreEngine ["Core Engine (src/js/)"]
        CanvasEngine["HTML5 Canvas Physics (wheel-engine.js)"]
        AudioSynth["Tone.js Audio Synthesis (Tone.js)"]
        ConfettiEngine["Particle Confetti (canvas-confetti)"]
    end

    subgraph PWA ["PWA Layer"]
        ServiceWorker["Service Worker (sw.js)"]
        CacheStorage[("Cache Storage")]
    end

    Input --> ListEngine
    ListEngine --> LocalStorage
    Controls --> CanvasEngine
    CanvasEngine --> AudioSynth
    CanvasEngine --> ConfettiEngine
    ConfettiEngine --> TournamentState
    TournamentState --> ListEngine
    ServiceWorker --> CacheStorage
```

---

## 📁 Repository Structure

```text
wheelofnames-site/
├── .github/                      # GitHub configurations & automation
│   ├── ISSUE_TEMPLATE/           # Structured bug & feature templates
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   ├── workflows/
│   │   └── ci.yml                # Automated CI syntax & integrity validation
│   └── pull_request_template.md  # Standard pull request checklist
├── assets/                       # Static media, high-res previews & icons
│   └── images/                   # Diagrammatic walkthrough & tool graphics
├── scripts/                      # Project automation, generators & maintenance
│   ├── tools/                    # Tool migration & batch processing utilities
│   └── README.md                 # Scripts documentation
├── src/                          # Application source code
│   └── js/
│       ├── app.js                # Application UI logic & event handling
│       ├── lists.js              # List serialization & memory management
│       ├── palettes.js           # Visual theme & slice color palettes
│       ├── sw-register.js        # Service Worker lifecycle registration
│       ├── tournament.js         # Bracket elimination mode controller
│       └── wheel-engine.js       # Canvas physics & cryptographic PRNG
├── tools/                        # 40+ Pre-configured specialized decision tools
│   ├── classroom-picker.html     # Dedicated tool for educators
│   ├── secret-santa.html         # Holiday gift exchange wheel
│   ├── team-standups.html        # Agile sprint standup order decider
│   └── ... (40+ standalone wheels)
├── .gitignore                    # Optimized ignore rules for clean repo
├── .htaccess                     # Apache server caching & security rules
├── CODE_OF_CONDUCT.md            # Contributor Covenant v2.1
├── CONTRIBUTING.md               # Open source contribution guidelines
├── embed.html                    # Embeddable widget for third-party websites
├── index.html                    # Main Wheel of Names single-page application
├── LICENSE                       # MIT Open Source License
├── manifest.json                 # PWA installability specification
├── package.json                  # Project manifest, scripts & metadata
├── README.md                     # Repository documentation
├── SECURITY.md                   # Security vulnerability reporting protocol
└── sw.js                         # Root Service Worker for offline PWA
```

---

## ⚡ Getting Started

Because **Wheel of Names** is built with modern, zero-compilation web standards, you can run it locally with zero build steps.

### Prerequisites
- Modern web browser (Chrome, Edge, Firefox, Safari)
- Optional: Node.js (for local development server and linting)

### 1. Clone the Repository
```bash
git clone https://github.com/Upendra8127/wheelofnames-site.git
cd wheelofnames-site
```

### 2. Launch Local Server

#### Using Node.js:
```bash
npx serve . -l 3000
```

#### Using Python:
```bash
python -m http.server 3000
```

#### Using VS Code:
Right-click `index.html` and select **"Open with Live Server"**.

Open your browser and navigate to `http://localhost:3000`.

### 3. Verify Code Quality
```bash
# Verify JavaScript syntax across core engine
npm run lint
```

---

## 🧩 Embeddable Widget Integration

You can easily embed **Wheel of Names** into your blog, online classroom, or documentation.

```html
<iframe
  src="https://wheelofnames-usa.com/embed.html"
  width="100%"
  height="600"
  frameborder="0"
  allow="autoplay"
  style="border: none; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);"
  title="Wheel of Names Embeddable Spinner"
></iframe>
```

---

## 🎮 40+ Specialized Decision Wheels

The repository includes over 40 fine-tuned, purpose-built decision wheels in the [`/tools`](tools/) directory:

| Category | Specialized Tools |
| :--- | :--- |
| 🎓 **Classroom & Education** | [`Classroom Picker`](tools/classroom-picker.html) • [`Letter Picker`](tools/letter-picker.html) • [`Number Picker`](tools/number-picker.html) • [`Flag Quiz`](tools/flag-quiz-picker-wheel.html) • [`Country Picker`](tools/country-picker-wheel.html) • [`State Picker`](tools/state-picker-wheel.html) |
| 🎮 **Games & Social** | [`Truth or Dare`](tools/truth-or-dare.html) • [`Secret Santa`](tools/secret-santa.html) • [`Board Game Starter`](tools/board-game-starter.html) • [`Dinner Decider`](tools/dinner-decider.html) • [`Movie Night`](tools/movie-night.html) • [`Pizza Toppings`](tools/pizza-toppings.html) |
| 💼 **Agile & Productivity** | [`Team Standups`](tools/team-standups.html) • [`Team Picker Wheel`](tools/team-picker-wheel.html) • [`Coding Topics`](tools/coding-topics.html) • [`Improv Prompts`](tools/improv-prompts.html) • [`Writing Prompts`](tools/writing-prompts.html) |
| 🏅 **Sports & Fitness** | [`NBA Picker`](tools/nba-picker-wheel.html) • [`NFL Picker`](tools/nfl-picker-wheel.html) • [`MLB Picker`](tools/mlb-picker-wheel.html) • [`Fantasy Draft`](tools/fantasy-draft.html) • [`Workout Roulette`](tools/workout-roulette.html) |
| 📱 **Giveaways & Creators** | [`Instagram Comment Picker`](tools/instagram-comment-picker.html) • [`Streamer Giveaways`](tools/streamer-giveaways.html) • [`Art Challenges`](tools/art-challenges.html) • [`Music Practice`](tools/music-practice.html) |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>Space</kbd> / <kbd>Enter</kbd> | Spin the wheel / Restart spin |
| <kbd>Esc</kbd> | Dismiss winner modal / Close dialogs |
| <kbd>Ctrl</kbd> + <kbd>S</kbd> | Shuffle entries |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> | Reset wheel to default entries |

---

## 🤝 Contributing

Contributions make the open-source community an inspiring place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

Please review our [Contributing Guidelines](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md) before submitting a pull request.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feat/AmazingFeature`)
3. Commit your Changes (`git commit -m 'feat: add some amazing feature'`)
4. Push to the Branch (`git push origin feat/AmazingFeature`)
5. Open a Pull Request

---

## 🛡 Security & Privacy

For details on security practices or to report a security vulnerability, please refer to our [Security Policy](SECURITY.md).

Wheel of Names is 100% client-side. We do not track, collect, or transmit your custom names or lists.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.

---

## 👤 Author & Maintainer

**Upendra Yadav**
- GitHub: [@Upendra8127](https://github.com/Upendra8127)
- Website: [wheelofnames-usa.com](https://wheelofnames-usa.com/)

<div align="center">
  <sub>Built with ❤️ for teachers, agile teams, gamers, and deciders worldwide.</sub>
</div>
