// UNIT tests for the pure decide() rule of a closing round.
// No database, no clock, no request: a fixed random makes the roulette deterministic.
const { decide } = require('../../src/services/resolution.service');

const randomFirst = () => 0; // roulette always picks wrong[0]

test('one wrong: correct player scores 100, wrong player loses 1 HP', () => {
  const players = [
    { id: 1, hp: 5, score: 0 },
    { id: 2, hp: 5, score: 0 },
  ];
  const { results, voided, end } = decide(
    { players, answers: [{ playerId: 1, choiceId: 0 }], correctChoiceId: 0, roundNo: 1, totalQuestions: 3 },
    randomFirst,
  );
  expect(voided).toBe(false);
  const p1 = results.find((r) => r.playerId === 1);
  expect(p1.isCorrect).toBe(true);
  expect(p1.scoreEarned).toBe(100);
  expect(p1.hp).toBe(5);
  const p2 = results.find((r) => r.playerId === 2);
  expect(p2.isCorrect).toBe(false);
  expect(p2.damageTaken).toBe(1);
  expect(p2.hp).toBe(4);
  expect(end).toBeNull();
});

test('two wrong with a fixed random: roulette picks one player to lose 2 HP', () => {
  const players = [
    { id: 1, hp: 5, score: 0 },
    { id: 2, hp: 5, score: 0 },
    { id: 3, hp: 5, score: 0 },
  ];
  // player 3 is correct, so the round is NOT voided even though two are wrong
  const { results } = decide(
    {
      players,
      answers: [{ playerId: 1, choiceId: 0 }, { playerId: 2, choiceId: 1 }, { playerId: 3, choiceId: 2 }],
      correctChoiceId: 2,
      roundNo: 1,
      totalQuestions: 3,
    },
    randomFirst,
  );
  const p1 = results.find((r) => r.playerId === 1);
  expect(p1.damageTaken).toBe(2);
  expect(p1.hp).toBe(3);
  const p2 = results.find((r) => r.playerId === 2);
  expect(p2.damageTaken).toBe(1);
  expect(p2.hp).toBe(4);
  const p3 = results.find((r) => r.playerId === 3);
  expect(p3.damageTaken).toBe(0);
});

test('all wrong: the round is voided, nobody takes damage', () => {
  const players = [
    { id: 1, hp: 5, score: 0 },
    { id: 2, hp: 5, score: 0 },
  ];
  const { results, voided } = decide(
    {
      players,
      answers: [{ playerId: 1, choiceId: 0 }, { playerId: 2, choiceId: 1 }],
      correctChoiceId: 2,
      roundNo: 1,
      totalQuestions: 3,
    },
    randomFirst,
  );
  expect(voided).toBe(true);
  results.forEach((r) => {
    expect(r.damageTaken).toBe(0);
    expect(r.hp).toBe(5);
  });
});

test('elimination: an hp-1 wrong player reaches 0 HP and is eliminated', () => {
  const players = [{ id: 1, hp: 1, score: 0 }, { id: 2, hp: 5, score: 0 }];
  // player 2 answers correctly, so the round is NOT voided
  const { results } = decide(
    {
      players,
      answers: [{ playerId: 1, choiceId: 0 }, { playerId: 2, choiceId: 1 }],
      correctChoiceId: 1,
      roundNo: 1,
      totalQuestions: 3,
    },
    randomFirst,
  );
  const p1 = results.find((r) => r.playerId === 1);
  expect(p1.isCorrect).toBe(false);
  expect(p1.isEliminated).toBe(true);
  expect(p1.hp).toBe(0);
});

test('last player standing: end reason when only one is alive', () => {
  const players = [{ id: 1, hp: 1, score: 0 }, { id: 2, hp: 5, score: 0 }];
  const { end } = decide(
    {
      players,
      answers: [{ playerId: 1, choiceId: 0 }, { playerId: 2, choiceId: 1 }],
      correctChoiceId: 1,
      roundNo: 1,
      totalQuestions: 3,
    },
    randomFirst,
  );
  expect(end.reason).toBe('last_player_standing');
  expect(end.winnerIds).toEqual([2]);
});

test('questions ran out: best HP wins, score breaks ties, shared win on a full tie', () => {
  const { end } = decide(
    {
      players: [
        { id: 1, hp: 5, score: 100 },
        { id: 2, hp: 5, score: 200 },
      ],
      answers: [{ playerId: 1, choiceId: 0 }, { playerId: 2, choiceId: 0 }],
      correctChoiceId: 0,
      roundNo: 2,
      totalQuestions: 2,
    },
    randomFirst,
  );
  expect(end.reason).toBe('questions_ran_out');
  expect(end.winnerIds).toEqual([2]);

  const { end: tie } = decide(
    {
      players: [
        { id: 1, hp: 5, score: 200 },
        { id: 2, hp: 5, score: 200 },
      ],
      answers: [{ playerId: 1, choiceId: 0 }, { playerId: 2, choiceId: 0 }],
      correctChoiceId: 0,
      roundNo: 2,
      totalQuestions: 2,
    },
    randomFirst,
  );
  expect(tie.reason).toBe('questions_ran_out');
  expect(tie.winnerIds.sort()).toEqual([1, 2]);
});
