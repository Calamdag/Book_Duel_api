const { body } = require('express-validator');
const { codeParam } = require('./session.validator');

// The player sends WHICH question and WHICH choice (0 to 3). Never the time, never the points.
const submitRules = [
  codeParam,
  body('question_id')
    .exists().withMessage('question_id is required')
    .bail()
    .isInt({ min: 1 }).withMessage('question_id must be a positive whole number')
    .toInt(),
  body('choice_index')
    .exists().withMessage('choice_index is required')
    .bail()
    .isInt({ min: 0, max: 3 }).withMessage('choice_index must be a whole number from 0 to 3')
    .toInt(),
];

module.exports = { submitRules };