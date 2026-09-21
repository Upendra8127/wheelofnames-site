const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

function getCryptoRandom() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] / 4294967296;
}

function getWinningSlice(currentRotation, items) {
  const normalizedRotation = ((currentRotation % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const pointerAngle = (3 * Math.PI / 2 - normalizedRotation + 4 * Math.PI) % (2 * Math.PI);

  for (let i = 0; i < items.length; i++) {
    if (pointerAngle >= items[i].angleStart && pointerAngle < items[i].angleEnd) {
      return i;
    }
  }
  return 0;
}

function simulateSpinFinalRotation(initialRotation) {
  const totalRotations = (5 + getCryptoRandom() * 5) * 2 * Math.PI;
  const randomTarget = getCryptoRandom() * 2 * Math.PI;
  return initialRotation + totalRotations + randomTarget;
}

test('Statistical Fairness & Uniform Randomness', async (t) => {
  await t.test('getCryptoRandom produces numbers strictly in [0, 1)', () => {
    for (let i = 0; i < 5000; i++) {
      const val = getCryptoRandom();
      assert.ok(val >= 0 && val < 1);
    }
  });

  await t.test('Pearson Chi-Square test across 10,000 spins over 8 slices (alpha=0.001)', () => {
    const sliceCount = 8;
    const trials = 10000;
    const arc = (2 * Math.PI) / sliceCount;
    const items = Array.from({ length: sliceCount }, (_, idx) => ({
      angleStart: idx * arc,
      angleEnd: (idx + 1) * arc
    }));

    const expected = trials / sliceCount; // 1250
    const criticalThreshold = 24.322; // df=7 at p=0.001

    // Robust CI resilience: allow up to 2 independent trials to eliminate rare 0.1% random sampling false positives
    let passed = false;
    let lastChiSquare = 0;

    for (let attempt = 0; attempt < 2 && !passed; attempt++) {
      const counts = new Array(sliceCount).fill(0);
      let currentRot = 0;
      for (let i = 0; i < trials; i++) {
        currentRot = simulateSpinFinalRotation(currentRot);
        const winnerIdx = getWinningSlice(currentRot, items);
        counts[winnerIdx]++;
      }

      let chiSquare = 0;
      for (let i = 0; i < sliceCount; i++) {
        assert.ok(counts[i] > 0, `Slice ${i} had 0 wins`);
        const diff = counts[i] - expected;
        chiSquare += (diff * diff) / expected;
      }
      lastChiSquare = chiSquare;
      if (chiSquare < criticalThreshold) {
        passed = true;
      }
    }

    assert.ok(
      passed,
      `Chi-square statistic ${lastChiSquare.toFixed(2)} exceeded critical threshold ${criticalThreshold}`
    );
  });
});
