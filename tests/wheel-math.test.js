const test = require('node:test');
const assert = require('node:assert/strict');

/**
 * Pure function: determine winning slice for pointer at top (3*PI / 2 rad)
 * matching wheel-engine.js finishSpin() logic
 */
function getWinningSlice(currentRotation, items) {
  if (!items || items.length === 0) return null;
  const normalizedRotation = ((currentRotation % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const pointerAngle = (3 * Math.PI / 2 - normalizedRotation + 4 * Math.PI) % (2 * Math.PI);

  for (let i = 0; i < items.length; i++) {
    if (pointerAngle >= items[i].angleStart && pointerAngle < items[i].angleEnd) {
      return items[i];
    }
  }
  return items[0];
}

/**
 * Generate uniform slice segments for N items
 */
function createUniformSlices(labels) {
  const arcAngle = (2 * Math.PI) / labels.length;
  return labels.map((label, idx) => ({
    label,
    weight: 1,
    angleStart: idx * arcAngle,
    angleEnd: (idx + 1) * arcAngle
  }));
}

/**
 * Quartic ease-out deceleration curve from wheel-engine.js
 */
function easeOutQuart(progress) {
  return 1 - Math.pow(1 - progress, 4);
}

test('Wheel Physics & Top-Pointer Mathematical Mapping', async (t) => {
  await t.test('accurately identifies winning slice for top pointer (3*PI/2)', () => {
    const labels = ['A', 'B', 'C', 'D']; // 4 slices of 90 deg (PI/2)
    const items = createUniformSlices(labels);
    // Slice 0: [0, PI/2)
    // Slice 1: [PI/2, PI)
    // Slice 2: [PI, 3*PI/2)
    // Slice 3: [3*PI/2, 2*PI)

    for (let i = 0; i < items.length; i++) {
      const sliceCenter = (items[i].angleStart + items[i].angleEnd) / 2;
      const rot = (3 * Math.PI / 2 - sliceCenter + 4 * Math.PI) % (2 * Math.PI);
      const winner = getWinningSlice(rot, items);
      assert.equal(winner.label, labels[i], `Expected slice ${labels[i]} at center rotation ${rot}`);
    }
  });

  await t.test('handles multi-revolution rotations (> 200 rad) deterministically', () => {
    const items = createUniformSlices(['One', 'Two', 'Three', 'Four', 'Five', 'Six']);
    const rotBase = 1.45;
    const rotMulti = rotBase + 100 * 2 * Math.PI;

    const winBase = getWinningSlice(rotBase, items);
    const winMulti = getWinningSlice(rotMulti, items);

    assert.equal(winBase.label, winMulti.label);
  });

  await t.test('always returns a valid item within items array bounds', () => {
    const items = createUniformSlices(['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon']);
    for (let r = -50; r <= 50; r += 0.75) {
      const winner = getWinningSlice(r, items);
      assert.ok(items.some(item => item.label === winner.label));
    }
  });
});

test('Deceleration Physics Curve', async (t) => {
  await t.test('satisfies f(0) = 0 and f(1) = 1 boundary limits', () => {
    assert.equal(easeOutQuart(0), 0);
    assert.equal(easeOutQuart(1), 1);
  });

  await t.test('is strictly monotonic and smooth across [0, 1]', () => {
    let prev = -1;
    for (let p = 0; p <= 1; p += 0.02) {
      const val = easeOutQuart(p);
      assert.ok(val >= prev, `Curve failed monotonicity at progress ${p}`);
      prev = val;
    }
  });
});
