const { Router } = require('express');
const controller = require('../controllers/answer.controller');
const { submitRules } = require('../validators/answer.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

// mergeParams: the game's code comes from the parent URL (/sessions/:code/answers).
const router = Router({ mergeParams: true });

// Any signed-in account may try: the service checks that it has a seat in THIS game.
router.post('/', requireUser(), submitRules, validate, controller.submit);

module.exports = router;