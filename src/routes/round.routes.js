const { Router } = require('express');
const controller = require('../controllers/round.controller');
const { codeParam } = require('../validators/session.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

// mergeParams: the game's code comes from the parent URL (/sessions/:code/rounds).
const router = Router({ mergeParams: true });

router.post('/', requireUser('HOST', 'ADMIN'), codeParam, validate, controller.start);
router.get('/current', requireUser(), codeParam, validate, controller.current);

module.exports = router;