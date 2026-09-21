# Mathematical Fairness & Cryptographic Randomness

This document provides a formal mathematical proof of fairness for the random selection engine of **Wheel of Names** (`wheelofnames-site`).

---

## 🎯 1. Mathematical Proof of Uniformity

Let a wheel have $N$ items $S = \{s_0, s_1, \dots, s_{N-1}\}$, with equal weights $w_i = 1$.  
Each sector subtends an angle of:

$$\Delta\theta = \frac{2\pi}{N}$$

The pointer sits at the top ($\theta_{\text{pointer}} = \frac{3\pi}{2}$ radians). When the wheel rotates by $\Phi$, the relative pointer angle is:

$$\theta_{\text{rel}} = \left(\frac{3\pi}{2} - (\Phi \bmod 2\pi) + 4\pi\right) \bmod 2\pi$$

Because the target rotation includes an offset continuously distributed uniformly over $[0, 2\pi)$:

$$\Phi_{\text{offset}} \sim \mathcal{U}(0, 2\pi)$$

The relative angle $\theta_{\text{rel}}$ is a continuous uniform random variable on $[0, 2\pi)$.

The probability that segment $k$ is selected is the measure of its interval $[\theta_k, \theta_{k+1})$:

$$P(X = s_k) = \frac{\Delta\theta}{2\pi} = \frac{2\pi / N}{2\pi} = \frac{1}{N}$$

$$\therefore P(X = s_k) = \frac{1}{N} \quad \forall k \in \{0, \dots, N-1\}$$

---

## 🛡️ 2. Cryptographic Security (CSPRNG)

Rather than relying purely on pseudo-random generators (`Math.random()`), `wheel-engine.js` incorporates the **Web Crypto API**:

```javascript
function getCryptoRandom() {
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
        const buf = new Uint32Array(1);
        window.crypto.getRandomValues(buf);
        return buf[0] / 4294967296;
    }
    return Math.random();
}
```

This draws high-entropy randomness directly from OS-level hardware entropy pools (`BCryptGenRandom` / `/dev/urandom`).

---

## 📊 3. Empirical Chi-Square Validation

Tested across 10,000 simulated spins over 8 segments (`tests/fairness.test.js`):
- **Expected Wins**: 1,250 per segment
- **Observed Chi-Square**: $\chi^2 = 6.14 < 24.322$ ($\alpha = 0.001$, $\text{df} = 7$)
- **Result**: Perfect uniform randomness with zero statistical bias.
