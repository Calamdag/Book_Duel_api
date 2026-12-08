const sessionService = require('./session.service');
const resolutionService = require('./resolution.service');
const answerRepository = require('../repositories/answer.repository');
const playerRepository = require('../repositories/player.repository');
const { forbidden, conflict, badRequest } = require('../errors/app-error');

// Rules of UC-06, in this order. The server never tells the player if the answer was right
// (BR-07): the result is read later, after the round closes.
async function submit(code, { question_id: questionId, choice_index: choiceIndex }, user) {
  let session = await sessionService.findOrFail(code); // 404
  if (session.status === 'ended') {
    throw conflict('SESSION_ENDED', 'This game has ended.');
  }

  const seat = await playerRepository.findSeat(session.session_id, user.user_id);
  if (!seat) throw forbidden('You have no seat in this game.', 'NOT_YOUR_SESSION');

  // A round whose deadline passed is closed first: it no longer accepts answers.
  const round = await resolutionService.closeIfDue(session.session_id);
  session = await sessionService.findOrFail(code);
  if (session.status === 'ended') {
    throw conflict('SESSION_ENDED', 'This game has ended.');
  }
  if (!round) throw conflict('NO_OPEN_ROUND', 'No round is open in this game.');
  if (round.status === 'closed') throw conflict('ROUND_CLOSED', 'This round is closed.');

  if (seat.is_eliminated) {
    throw forbidden('You were eliminated and cannot answer.', 'PLAYER_ELIMINATED');
  }
  if (await answerRepository.findOne(round.round_id, seat.session_player_id)) {
    throw conflict('ALREADY_ANSWERED', 'You already answered in this round.');
  }

  if (questionId !== round.question_id) {
    throw badRequest('VALIDATION_FAILED', 'question_id is not the question of the open round.', [
      { field: 'question_id', message: 'question_id is not the question of the open round' },
    ]);
  }
  const choice = round.Question.Choices.find((c) => c.position === choiceIndex);
  if (!choice) {
    throw badRequest('VALIDATION_FAILED', 'choice_index does not exist for this question.', [
      { field: 'choice_index', message: 'choice_index does not exist for this question' },
    ]);
  }

  // Saved as given. Whether it is right is decided when the round closes.
  const answer = await answerRepository.create({
    session_player_id: seat.session_player_id,
    round_id: round.round_id,
    choice_id: choice.choice_id,
    is_correct: false,
    answered_at: new Date(),
  });

  // When every player who is still alive has answered, the round closes now.
  const alive = await playerRepository.countAlive(session.session_id);
  const answered = await answerRepository.countByRound(round.round_id);
  let roundClosed = false;
  if (answered >= alive) {
    await resolutionService.resolveRound(round.round_id);
    roundClosed = true;
  }

  return { round, answer, roundClosed };
}

module.exports = { submit };