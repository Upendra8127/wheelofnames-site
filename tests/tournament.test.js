const test = require('node:test');
const assert = require('node:assert/strict');

/**
 * Pure tournament pairing logic extracted from tournament.js
 */
function createMatchups(contenders) {
  const matches = [];
  for (let i = 0; i < contenders.length; i += 2) {
    if (i + 1 < contenders.length) {
      matches.push({
        p1: contenders[i],
        p2: contenders[i + 1],
        winner: null
      });
    } else {
      // Bye player automatically advances
      matches.push({
        p1: contenders[i],
        p2: null,
        winner: contenders[i]
      });
    }
  }
  return matches;
}

function advanceRound(matches) {
  return matches.map(m => m.winner).filter(Boolean);
}

test('Tournament Bracket Elimination Logic', async (t) => {
  await t.test('pairs 8 contenders into 4 matches', () => {
    const contenders = ['Alice', 'Bob', 'Charlie', 'Diana', 'Evan', 'Fiona', 'George', 'Hannah'];
    const matches = createMatchups(contenders);

    assert.equal(matches.length, 4);
    assert.equal(matches[0].p1, 'Alice');
    assert.equal(matches[0].p2, 'Bob');
  });

  await t.test('handles odd number of contenders with automatic bye advancement', () => {
    const contenders = ['Team A', 'Team B', 'Team C'];
    const matches = createMatchups(contenders);

    assert.equal(matches.length, 2);
    assert.equal(matches[1].p1, 'Team C');
    assert.equal(matches[1].p2, null);
    assert.equal(matches[1].winner, 'Team C'); // Bye advances
  });

  await t.test('simulates full tournament down to final champion', () => {
    let contenders = ['A', 'B', 'C', 'D'];
    let round = 1;

    while (contenders.length > 1) {
      const matches = createMatchups(contenders);
      // Simulate p1 winning every match
      matches.forEach(m => {
        if (!m.winner) m.winner = m.p1;
      });
      contenders = advanceRound(matches);
      round++;
    }

    assert.equal(contenders.length, 1);
    assert.equal(contenders[0], 'A');
    assert.equal(round, 3); // Round 1 (semis), Round 2 (finals) -> Champion
  });
});
