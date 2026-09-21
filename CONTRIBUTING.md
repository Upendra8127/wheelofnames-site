# Contributing to Wheel of Names

First off, thank you for considering contributing to **Wheel of Names**! Projects like this thrive because of open-source contributors like you.

Please take a moment to review this document to understand the development process, code standards, and submission guidelines.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
  - [Reporting Bugs](#reporting-bugs)
  - [Suggesting Enhancements](#suggesting-enhancements)
  - [Pull Requests](#pull-requests)
- [Development Setup](#development-setup)
- [Branching Strategy](#branching-strategy)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Code Style & Standards](#code-style--standards)

---

## Code of Conduct

This project and everyone participating in it is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this standard.

---

## How Can I Contribute?

### Reporting Bugs

Before creating a bug report, please check existing [Issues](https://github.com/Upendra8127/wheelofnames-site/issues) to make sure the problem hasn't already been reported.

When opening a bug report, provide:
- A clear, descriptive title.
- Steps to reproduce the problem.
- Expected behavior vs. actual behavior.
- Screenshots or screen recordings (if applicable).
- Device, OS, and browser versions tested.

### Suggesting Enhancements

Feature requests and improvements are always welcome!
- Use the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md).
- Clearly explain the problem the feature solves or the user experience it improves.
- Consider edge cases, performance impact, and accessibility.

### Pull Requests

1. **Fork the Repository** and clone your fork locally.
2. **Create a Topic Branch** from `main`:
   ```bash
   git checkout -b feat/my-awesome-feature
   ```
3. **Make your changes** following our code style.
4. **Test locally** across multiple browsers and screen sizes.
5. **Commit your changes** following the [Conventional Commits](#commit-message-guidelines) specification.
6. **Push to your fork** and submit a Pull Request against the `main` branch.

---

## Development Setup

The project is built with lightweight, zero-build vanilla web technologies.

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Upendra8127/wheelofnames-site.git
   cd wheelofnames-site
   ```

2. **Serve locally**:
   Using Node.js:
   ```bash
   npx serve .
   ```
   Or using Python:
   ```bash
   python -m http.server 3000
   ```
   Or using VS Code Live Server extension.

3. **Verify JavaScript Syntax**:
   ```bash
   npm run lint
   ```

---

## Branching Strategy

We follow Git Flow / GitHub Flow:
- `main`: Production-ready code.
- `feat/<feature-name>`: New features.
- `fix/<bug-name>`: Bug fixes and patches.
- `docs/<doc-name>`: Documentation improvements.
- `refactor/<cleanup-name>`: Code restructuring without functional change.

---

## Commit Message Guidelines

We enforce the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```text
<type>(<scope>): <short summary>

[optional body]

[optional footer(s)]
```

### Allowed Types:
- `feat`: A new user-facing feature.
- `fix`: A bug fix.
- `docs`: Documentation only changes.
- `style`: Changes that do not affect the meaning of the code (white-space, formatting, etc).
- `refactor`: A code change that neither fixes a bug nor adds a feature.
- `perf`: A code change that improves performance.
- `test`: Adding missing tests or correcting existing tests.
- `chore`: Changes to the build process, scripts, or auxiliary tools.

### Example:
```bash
git commit -m "feat(audio): add ambient celebration chime with Tone.js"
git commit -m "fix(canvas): resolve high-DPI scaling issue on Retina displays"
```

---

## Code Style & Standards

- **Vanilla JavaScript**: Keep dependencies minimal. Prioritize standard Web APIs, modern ES6+, and performance.
- **Accessibility (a11y)**: Ensure keyboard navigability (Spacebar to spin, Tab to navigate) and high contrast ratios.
- **Responsiveness**: Mobile-first design. Always verify touch interactions and viewport scaling.
- **Fairness & Cryptography**: The wheel must maintain mathematical fairness using cryptographic PRNG (`crypto.getRandomValues`) or validated uniform random distribution.

---

Thank you for helping make **Wheel of Names** the best decision maker on the web!
