const { sequelize, Round, Question, Choice } = require('../models');

// The most recent round of a game, with its question and the choices (in order),
// or null when no round was started yet.
function findLatest(sessionId) {
  return Round.findOne({
    where: { session_id: sessionId },
    include: [{ model: Question, include: [Choice] }],
    order: [['round_no', 'DESC'], [Question, Choice, 'position', 'ASC']],
  });
}

// A round and the move of the game from "waiting" to "playing" are saved together or not at all.
// The server sets the times: the deadline is now plus the question's time limit.
function startRound({ session, question, roundNo }) {
  return sequelize.transaction(async (t) => {
    const now = new Date();
    if (session.status === 'waiting') {
      await session.update({ status: 'playing', started_at: now }, { transaction: t });
    }
    return Round.create(
      {
        session_id: session.session_id,
        question_id: question.question_id,
        round_no: roundNo,
        status: 'open',
        is_voided: false,
        started_at: now,
        deadline_at: new Date(now.getTime() + question.time_limit_sec * 1000),
      },
      { transaction: t }
    );
  });
}

module.exports = { findLatest, startRound };