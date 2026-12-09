const sessionService = require('./session.service');
const resolutionService = require('./resolution.service');
const playerRepository = require('../repositories/player.repository');

// PURE: order players by HP, then score, and give each a rank. Players with the same
// HP and the same score SHARE a rank: 1, 2, 2, 4 (the next rank skips the tied places).
function rank(players) {
  const sorted = [...players].sort(
    (a, b) => b.hp - a.hp || b.score - a.score || a.nickname.localeCompare(b.nickname)
  );
  return sorted.map((player) => {
    const better = sorted.filter(
      (other) => other.hp > player.hp || (other.hp === player.hp && other.score > player.score)
    ).length;
    return { ...player, rank: better + 1 };
  });
}

// Anyone may read it. A round whose deadline passed is closed first, so the HP and
// scores are up to date. Answers the top `limit` rows and the total number of players.
async function get(code, { limit = 10 } = {}) {
  const session = await sessionService.findOrFail(code); // 404
  await resolutionService.closeIfDue(session.session_id);
  const seats = await playerRepository.listBySession(session.session_id);
  const ranked = rank(seats.map((seat) => seat.toJSON()));
  return { rows: ranked.slice(0, limit), total: ranked.length };
}

module.exports = { rank, get };