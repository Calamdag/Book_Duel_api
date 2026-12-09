const sessionService = require('./session.service');
const resolutionService = require('./resolution.service');
const roundRepository = require('../repositories/round.repository');
const answerRepository = require('../repositories/answer.repository');
const questionRepository = require('../repositories/question.repository');
const playerRepository = require('../repositories/player.repository');
const { forbidden, notFound, conflict } = require('../errors/app-error');

const MIN_PLAYERS = 2; // Game Concept: a game needs at least 2 players to start

function isHostOf(session, user) {
  return session.host_id === user.user_id || user.role === 'ADMIN';
}

// Rule: only the host of the game (or an admin) may start a round. The server picks
// the next question and the deadline; the client sends nothing.
async function start(code, user) {
  let session = await sessionService.findOrFail(code); // 404

  if (!isHostOf(session, user)) {
    throw forbidden('This game belongs to another host.', 'NOT_YOUR_SESSION');
  }

  // A round whose deadline passed is closed first (it may even end the game).
  const latest = await resolutionService.closeIfDue(session.session_id);
  session = await sessionService.findOrFail(code);

  if (session.status === 'ended') {
    throw conflict('SESSION_ENDED', 'This game has ended.');
  }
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

// Rule: the host (or an admin) and the players SEATED in this game may look. A stranger
// may not. A player gets only their own result; the host gets every player's.
async function current(code, user) {
  const session = await sessionService.findOrFail(code); // 404

  const host = isHostOf(session, user);
  let seat = null;
  if (!host) {
    seat = await playerRepository.findSeat(session.session_id, user.user_id);
    if (!seat) throw forbidden('You have no seat in this game.', 'NOT_YOUR_SESSION');
  }

  // A round whose deadline passed is closed now, so its result can be read.
  const round = await resolutionService.closeIfDue(session.session_id);
  if (!round) throw notFound('ROUND_NOT_FOUND', 'No round has started in this game yet.');

  let answers = [];
  if (round.status === 'closed') {
    answers = host
      ? await answerRepository.findByRound(round.round_id)
      : await answerRepository.findForPlayer(round.round_id, seat.session_player_id);
  }

  // The seat is read again: closing the round may just have changed its HP and score.
  if (seat) seat = await playerRepository.findSeat(session.session_id, user.user_id);

  return { round, question: round.Question, role: host ? 'host' : 'player', seat, answers };
}

module.exports = { start, current };