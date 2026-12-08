const sessionService = require('./session.service');
const roundRepository = require('../repositories/round.repository');
const questionRepository = require('../repositories/question.repository');
const playerRepository = require('../repositories/player.repository');
const { forbidden, conflict } = require('../errors/app-error');

const MIN_PLAYERS = 2; // Game Concept: a game needs at least 2 players to start

// Rule: only the host of the game (or an admin) may start a round. The server picks
// the next question and the deadline; the client sends nothing.
async function start(code, user) {
  const session = await sessionService.findOrFail(code); // 404

  if (session.host_id !== user.user_id && user.role !== 'ADMIN') {
    throw forbidden('This game belongs to another host.');
  }
  if (session.status === 'ended') {
    throw conflict('SESSION_ENDED', 'This game has ended.');
  }

  const latest = await roundRepository.findLatest(session.session_id);
  if (latest && latest.status === 'open') {
    throw conflict('ROUND_IN_PROGRESS', 'A round is still open. Wait for it to close.');
  }

  if (session.status === 'waiting') {
    const seats = await playerRepository.countBySession(session.session_id);
    if (seats < MIN_PLAYERS) {
      throw conflict('NOT_ENOUGH_PLAYERS', `A game needs at least ${MIN_PLAYERS} players to start.`);
    }
  }

  const roundNo = latest ? latest.round_no + 1 : 1;
  const question = await questionRepository.findByPosition(session.question_set_id, roundNo);
  if (!question) {
    throw conflict('NO_QUESTIONS_LEFT', 'This game has no more questions.');
  }

  const round = await roundRepository.startRound({ session, question, roundNo });
  return { round, question };
}

module.exports = { start };