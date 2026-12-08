const { sequelize, Round, Session, SessionPlayer, Question, Choice, Answer } = require('../models');

// Closes a round, all or nothing (BR-06). `decide` is the rule function of the service.
// The round row is locked first, so two callers (the last answer and the deadline) can
// never both resolve it: the second one finds it closed and does nothing (E4).
// If anything fails, the transaction rolls back and the round stays open (E5).
function resolveOnce(roundId, decide) {
  return sequelize.transaction(async (t) => {
    const round = await Round.findByPk(roundId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!round || round.status === 'closed') return null;

    const session = await Session.findByPk(round.session_id, { transaction: t, lock: t.LOCK.UPDATE });
    const question = await Question.findByPk(round.question_id, { include: [Choice], transaction: t });
    const totalQuestions = await Question.count({
      where: { question_set_id: session.question_set_id },
      transaction: t,
    });
    const players = await SessionPlayer.findAll({
      where: { session_id: round.session_id, is_eliminated: false },
      order: [['session_player_id', 'ASC']],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    const answers = await Answer.findAll({ where: { round_id: roundId }, transaction: t });
    const correct = question.Choices.find((choice) => choice.is_correct);

    const outcome = decide({
      players: players.map((p) => ({ id: p.session_player_id, hp: p.hp, score: p.score })),
      answers: answers.map((a) => ({ playerId: a.session_player_id, choiceId: a.choice_id })),
      correctChoiceId: correct ? correct.choice_id : null,
      roundNo: round.round_no,
      totalQuestions,
    });

    const now = new Date();
    for (const result of outcome.results) {
      const existing = answers.find((a) => a.session_player_id === result.playerId);
      if (existing) {
        await existing.update(
          { is_correct: result.isCorrect, damage_taken: result.damageTaken, score_earned: result.scoreEarned },
          { transaction: t }
        );
      } else {
        // A missing answer is recorded as wrong: no choice, no answered_at.
        await Answer.create(
          {
            session_player_id: result.playerId,
            round_id: roundId,
            choice_id: null,
            is_correct: false,
            damage_taken: result.damageTaken,
            score_earned: 0,
            answered_at: null,
          },
          { transaction: t }
        );
      }
      const player = players.find((p) => p.session_player_id === result.playerId);
      await player.update(
        { hp: result.hp, score: result.score, is_eliminated: result.isEliminated },
        { transaction: t }
      );
    }

    await round.update({ status: 'closed', is_voided: outcome.voided, closed_at: now }, { transaction: t });

    if (outcome.end) {
      await session.update(
        { status: 'ended', ended_at: now, end_reason: outcome.end.reason },
        { transaction: t }
      );
      await SessionPlayer.update(
        { is_winner: true },
        { where: { session_player_id: outcome.end.winnerIds }, transaction: t }
      );
    }

    return outcome;
  });
}

module.exports = { resolveOnce };