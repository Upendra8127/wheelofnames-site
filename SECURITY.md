# Security Policy

The **Wheel of Names** (`wheelofnames-site`) team takes application security and data integrity seriously. We adhere to the **Open Source Security Foundation (OpenSSF)** Coordinated Vulnerability Disclosure standards.

---

## 🛡️ Supported Versions

| Version | Supported | End of Support | Maintenance Tier |
| :--- | :---: | :--- | :--- |
| **2.3.x (Current)** | ✅ | Active | High-priority security patches & features |
| **2.2.x** | ✅ | December 2026 | Critical security patches only |
| **< 2.2.0** | ❌ | End-of-Life | Unsupported — please upgrade to latest release |

---

## 🚨 Reporting a Vulnerability

If you identify a security issue or vulnerability, please follow our **Coordinated Vulnerability Disclosure (CVD)** process:

### Preferred Channel: GitHub Private Security Advisories
1. Go to the repository's [Security Advisories page](https://github.com/Upendra8127/wheelofnames-site/security/advisories/new).
2. Click **"Report a vulnerability"** to submit a confidential report.

### Alternative Channel: Maintainer Email
- **Email**: [upendrayadav8127@gmail.com](mailto:upendrayadav8127@gmail.com)
- **Subject**: `[SECURITY] Wheel of Names Vulnerability Report`

> [!CAUTION]
> **Please do not open public GitHub issues for security vulnerabilities.**

---

## ⏱️ Response SLA

| Stage | SLA Timeline | Description |
| :--- | :--- | :--- |
| **Initial Acknowledgment** | **< 24 Hours** | We will confirm receipt and assign a tracking ID. |
| **Triage & Validation** | **< 48 Hours** | Maintainers validate the reproduction steps and CVSS severity. |
| **Patch & Remediation** | **< 7 Days** | A targeted security fix is prepared and verified. |
| **Coordinated Disclosure** | **90 Days** | Full public disclosure timeline unless agreed earlier. |

---

## 🔒 Security Architecture Guarantees

1. **Client-Side Execution**: All wheel physics, tournament calculations, and sound generation run locally in the browser runtime.
2. **Zero Telemetry / Zero Tracking**: No names, custom lists, or winner results are transmitted to external servers.
3. **CSPRNG Entropy**: Incorporates `window.crypto.getRandomValues()` for cryptographically strong randomness.
4. **XSS Prevention**: User inputs are escaped and sanitized before rendering into DOM elements.
