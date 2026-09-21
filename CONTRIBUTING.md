# Contributing to Wheel of Names

Thank you for contributing to **Wheel of Names** (`wheelofnames-site`)! 🎉  
We follow open-source engineering standards established by **Google Open Source**, **Microsoft Open Source**, and the **Linux Foundation**.

---

## 📜 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Developer Certificate of Origin (DCO 1.1)](#developer-certificate-of-origin-dco-11)
- [Development Workflow](#development-workflow)
- [Conventional Commits Specification](#conventional-commits-specification)
- [Coding Standards & Style Guide](#coding-standards--style-guide)
- [Automated Testing](#automated-testing)
- [Submitting a Pull Request](#submitting-a-pull-request)

---

## Code of Conduct

All contributors are expected to uphold our [Code of Conduct](CODE_OF_CONDUCT.md) (Contributor Covenant v2.1).

---

## Developer Certificate of Origin (DCO 1.1)

To ensure clear intellectual property provenance conforming to Linux Foundation standards, all commits must include a **Signed-off-by** trailer certifying that you wrote or have the right to submit the code under the project's [MIT License](LICENSE):

```bash
git commit -s -m "feat(tournament): add double-elimination bracket preview"
```

---

## Development Workflow

### Quickstart Local Development
No complex build steps are required:

```bash
# 1. Clone the repository
git clone https://github.com/Upendra8127/wheelofnames-site.git
cd wheelofnames-site

# 2. Run local server
npx serve -s . -l 3000
# or
python -m http.server 8000
```
Open `http://localhost:3000` in your web browser.

---

## Conventional Commits Specification

We adhere to the [Conventional Commits 1.0.0](https://www.conventionalcommits.org/) format:

```text
<type>(<scope>): <description>

[optional body]

Signed-off-by: Name <email>
```

### Common Types:
- `feat`: New wheel feature, tool preset, or customization option
- `fix`: Bug fix in physics, audio, or bracket logic
- `perf`: Performance optimization (framerate, memory, latency)
- `docs`: Documentation updates
- `test`: Automated unit or statistical tests
- `chore`: CI workflow or dev tooling maintenance

---

## Coding Standards & Style Guide

- **Pure Web Standards**: HTML5 Canvas, Web Audio API / Tone.js, and ES6+ JavaScript.
- **Safe DOM Manipulation**: Avoid unchecked `.innerHTML` insertion for user-supplied entries. Use `.textContent` or safe sanitization.
- **60 FPS Animation Rule**: Avoid memory allocations or object creation within `requestAnimationFrame` loops.
- **Accessibility (WCAG 2.1 AA)**: Maintain keyboard accessibility (`Space`, `Enter`, `Tab`) and screen reader compatibility.

---

## Automated Testing

Before submitting your PR, ensure all local checks pass:

```bash
# Run unit and statistical tests
npm test

# Validate syntax across all modules
npm run validate
```
