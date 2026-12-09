// UNIT tests for rankPlayers (Hub Contract rule 7): 1, 2, 2, 4.
const { rankPlayers } = require('../../src/services/results.service');

test('equal scores share a rank and the next rank skips', () => {
  const ranked = rankPlayers([
    { nickname: 'A', score: 100, completed: true },
    { nickname: 'B', score: 80, completed: true },
    { nickname: 'C', score: 80, completed: true },
    { nickname: 'D', score: 50, completed: true },
  ]);
  expect(ranked.map((r) => [r.nickname, r.rank])).toEqual([
    ['A', 1],
    ['B', 2],
    ['C', 2],
    ['D', 4],
  ]);
});

test('a player who did not complete the game has no rank', () => {
  const ranked = rankPlayers([
    { nickname: 'Rina', score: 100, completed: true },
    { nickname: 'Lia', score: 9000, completed: false },
  ]);
  expect(ranked.find((r) => r.nickname === 'Lia').rank).toBeNull();
  expect(ranked.find((r) => r.nickname === 'Rina').rank).toBe(1);
});
