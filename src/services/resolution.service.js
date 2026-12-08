const resolutionRepository = require('../repositories/resolution.repository');
const roundRepository = require('../repositories/round.repository');

const POINTS_PER_CORRECT = 100;   // BR-05
const NORMAL_DAMAGE = 1;          // BR-01: a wrong or missing answer costs 1 HP
const ROULETTE_DAMAGE = 2;        // BR-02: one random wrong player loses 2 HP

// PURE: the rules of a closing round. No database, no clock, no request.
//   players        the players that were ALIVE in this round: { id, hp, score }
//   answers        the answers that were submitted:            { playerId, choiceId }
//   correctChoiceId  the id of the correct choice of the round's question
//   roundNo, totalQuestions   to know if the questions ran out
// random is a function that gives a number from 0 up to (not including) 1; a test can fix it.
function decide({ players, answers, correctChoiceId, roundNo, totalQuestions }, random = Math.random) {
  const submitted = new Map(answers.map((answer) => [answer.playerId, answer.choiceId]));

  const graded = players.map((player) => {
    const hasRow = submitted.has(player.id);
    const choiceId = hasRow ? submitted.get(player.id) : null;
    return { player, hasRow, choiceId, correct: choiceId !== null && choiceId === correctChoiceId };
  });

  const wrong = graded.filter((entry) => !entry.correct);
  const voided = wrong.length === graded.length;          // A3: every alive player is wrong

  const damage = new Map(graded.map((entry) => [entry.player.id, 0]));
  if (!voided) {
    wrong.forEach((entry) => damage.set(entry.player.id, NORMAL_DAMAGE));
    if (wrong.length >= 2) {                              // A2: the roulette
      const unlucky = wrong[Math.floor(random() * wrong.length)];
      damage.set(unlucky.player.id, ROULETTE_DAMAGE);
    }
  }

  const results = graded.map((entry) => {
    const damageTaken = damage.get(entry.player.id);
    const scoreEarned = entry.correct ? POINTS_PER_CORRECT : 0;
    const hp = Math.max(0, entry.player.hp - damageTaken); // BR-04: never below 0
    return {
      playerId: entry.player.id,
      hasRow: entry.hasRow,
      isCorrect: entry.correct,
      damageTaken,
      scoreEarned,
      hp,
      score: entry.player.score + scoreEarned,
      isEliminated: hp === 0,
    };
  });

  // End conditions. Only one player left comes first (A5), then the questions running out (A6).
  const alive = results.filter((result) => !result.isEliminated);
  let end = null;
  if (alive.length <= 1) {
    end = { reason: 'last_player_standing', winnerIds: alive.map((result) => result.playerId) };
  } else if (roundNo >= totalQuestions) {
    const bestHp = Math.max(...alive.map((result) => result.hp));
    const withBestHp = alive.filter((result) => result.hp === bestHp);
    const bestScore = Math.max(...withBestHp.map((result) => result.score));
    end = {
      reason: 'questions_ran_out',
      winnerIds: withBestHp.filter((result) => result.score === bestScore).map((result) => result.playerId),
    };
  }

  return { results, voided, end };
}

// Closes ONE round, once. Answers null when the round was already closed (E4).
function resolveRound(roundId) {
  return resolutionRepository.resolveOnce(roundId, decide);
}

// The server has no timer. If the latest round is still open but its deadline has
// passed, whoever touches the game next closes it first. Answers the latest round
// (fresh, so it shows the closed state), or null when no round was started.
async function closeIfDue(sessionId) {
  const latest = await roundRepository.findLatest(sessionId);
  if (latest && latest.status === 'open' && new Date() >= new Date(latest.deadline_at)) {
    await resolveRound(latest.round_id);
    return roundRepository.findLatest(sessionId);
  }
  return latest;
}

module.exports = { decide, resolveRound, closeIfDue };