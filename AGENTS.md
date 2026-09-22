# Repository Agent Guidelines: Wheel of Names Site

## Autonomous Execution & Planning Protocol
1. **Implementation Plan Approval**:
   - When in Planning Mode, provide the user with `implementation_plan.md`.
   - Once the user approves the implementation plan, the agent has full authorization to proceed autonomously through all changes, terminal commands, test executions, and verifications without manual pauses.
2. **Tool Execution**:
   - Run commands and make file modifications consecutively to reach full verification.
   - Automatically execute unit and statistical tests (`node --test tests/*.test.js`) upon code completion.

## Core Architectural Standards
- **Zero-Dependency Vanilla JavaScript**: Pure ES6+, HTML5 Canvas, and Web Audio API. No external runtime frameworks.
- **Cryptographic Fairness (CSPRNG)**: Critical lottery/wheel randomness must always use `crypto.getRandomValues()`.
- **XSS & DOM Safety**: Always use safe DOM APIs (`textContent`, `createElement`) or sanitized templates.
- **Automated Verification**: Keep all unit, statistical, and physics tests passing at 100%.
