const { Answer, SessionPlayer } = require('../models');

// Every answer of one round, with the seat that gave it (the host sees all of them).
function findByRound(roundId) {
  return Answer.findAll({
    where: { round_id: roundId },
    include: [SessionPlayer],
    order: [['answer_id', 'ASC']],
  });
}

// The answer of ONE seat in one round (a list with 0 or 1 row): what a player may see.
function findForPlayer(roundId, sessionPlayerId) {
  return Answer.findAll({ where: { round_id: roundId, session_player_id: sessionPlayerId } });
}

// One seat's answer in one round, or null. This one query is the "already answered" rule.
function findOne(roundId, sessionPlayerId) {
  return Answer.findOne({ where: { round_id: roundId, session_player_id: sessionPlayerId } });
}

function countByRound(roundId) {
  return Answer.count({ where: { round_id: roundId } });
}

function create(data) {
  return Answer.create(data);
}

module.exports = { findByRound, findForPlayer, findOne, countByRound, create };