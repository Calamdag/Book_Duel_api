const { Router } = require('express');
const controller = require('../controllers/leaderboard.controller');
const { readRules } = require('../validators/leaderboard.validator');
const validate = require('../middlewares/validate');

// mergeParams: the game's code comes from the parent URL (/sessions/:code/leaderboard).
const router = Router({ mergeParams: true });

// Open to everyone: the Hub screen and every player look at the same table.
router.get('/', readRules, validate, controller.read);

module.exports = router;