// The single place that maps URLs to route files.
const { Router } = require('express');
const currentUser = require('../middlewares/current-user');

const router = Router();

// Hub Contract endpoints: open to everyone, so they come before currentUser.
router.use('/health', require('./health.routes'));
router.use('/game-info', require('./game-info.routes'));
router.use('/results', require('./results.routes'));
router.use(require('./docs.routes'));

// From here on, req.user says who is calling (or null).
router.use(currentUser);

// Mount your modules here, one line each.
router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/question-sets', require('./question-set.routes'));
// The game itself. These come BEFORE /sessions so that each /sessions/:code/<thing>
// is matched by its own router.
router.use('/sessions/:code/rounds', require('./round.routes'));
router.use('/sessions/:code/answers', require('./answer.routes'));
router.use('/sessions/:code/leaderboard', require('./leaderboard.routes'));
router.use('/sessions', require('./session.routes'));

module.exports = router;