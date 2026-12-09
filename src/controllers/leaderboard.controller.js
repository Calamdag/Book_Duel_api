const { matchedData } = require('express-validator');
const leaderboardService = require('../services/leaderboard.service');
const { envelope } = require('../utils/paginate');

// Only what the table of a game may show: never a school ID, a name or an email (BR-03).
function toJson(row) {
  return {
    rank: row.rank,
    nickname: row.nickname,
    hp: row.hp,
    score: row.score,
    alive: !row.is_eliminated,
  };
}

async function read(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { limit } = matchedData(req, { locations: ['query'] });
  const { rows, total } = await leaderboardService.get(code, { limit });
  res.status(200).json(envelope(rows.map(toJson), total, { page: 1, limit: limit || 10 }));
}

module.exports = { read };