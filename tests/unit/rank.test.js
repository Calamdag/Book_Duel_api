// UNIT tests for rankPlayers (Hub Contract rule 7): ties share a rank, the next rank skips.
// rankPlayers is a pure function, so these tests need no database and no mocks.
const { rankPlayers } = require('../../src/services/results.service');

const player = (nickname, score, completed = true) => ({ nickname, score, completed });
const ranksOf = (ranked) => ranked.map((p) => [p.nickname, p.rank]);

test('equal scores share a rank and the next rank skips', () => {
  // Two players tied for 2nd: ranks are 1, 2, 2, 4 (not 1, 2, 2, 3).
  const ranked = rankPlayers([
    player('Ann', 100),
    player('PixelPilot', 200),
    player('CodeComet', 300),
    player('BugHunter', 200),
  ]);
  expect(ranksOf(ranked)).toEqual([
    ['CodeComet', 1],
    ['BugHunter', 2],
    ['PixelPilot', 2],
    ['Ann', 4],
  ]);

  // Edge: a three-way tie at the top gives 1, 1, 1 and then 4.
  const topTie = rankPlayers([player('Cara', 90), player('Ann', 90), player('Bob', 90), player('Dan', 10)]);
  expect(ranksOf(topTie)).toEqual([
    ['Ann', 1],
    ['Bob', 1],
    ['Cara', 1],
    ['Dan', 4],
  ]);

  // Edge: an empty list gives an empty list.
  expect(rankPlayers([])).toEqual([]);
});

test('a player who did not complete the game has no rank and does not use one up', () => {
  // Bob has the highest score but did not complete, so he has no rank.
  const ranked = rankPlayers([player('Bob', 9000, false), player('CodeComet', 100)]);
  expect(ranked.find((p) => p.nickname === 'Bob').rank).toBeNull();
  expect(ranked.find((p) => p.nickname === 'CodeComet').rank).toBe(1);

  // Edge: a non-completed player between two completed ones does not shift the ranks.
  const between = rankPlayers([player('Ann', 300), player('Bob', 250, false), player('Cara', 200)]);
  expect(ranksOf(between)).toEqual([
    ['Ann', 1],
    ['Bob', null],
    ['Cara', 2],
  ]);

  // The list that was passed in is not changed.
  const input = [player('Ann', 100), player('Bob', 300)];
  rankPlayers(input);
  expect(input.map((p) => p.nickname)).toEqual(['Ann', 'Bob']);
  expect(input[0]).not.toHaveProperty('rank');
});
